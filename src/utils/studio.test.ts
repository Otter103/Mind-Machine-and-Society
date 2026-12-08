import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPhoneticOverrides,
  buildAudioProductionBlocks,
  formatTtsExportText,
  parseClozeSegments,
  stripClozeTags,
} from './cloze';
import { buildFacingSpreads, findSpreadIndexForPage, flattenBookPages } from './spreads';
import { DESCRIBE_IT_PRESETS } from './describeItPresets';
import { headerTintPercentToHex, validateBookJson } from './bookValidation';
import { createSampleBook } from '../data/sampleBook';

test('parseClozeSegments parses multiple @@word@@ tokens cleanly', () => {
  const segments = parseClozeSegments('Build a @@prototype@@ with @@precision@@.');
  assert.deepEqual(segments, [
    { type: 'text', value: 'Build a ' },
    { type: 'cloze', value: 'prototype' },
    { type: 'text', value: ' with ' },
    { type: 'cloze', value: 'precision' },
    { type: 'text', value: '.' },
  ]);
});

test('stripClozeTags removes @@ delimiters while preserving words', () => {
  assert.equal(
    stripClozeTags('They built @@calibrated@@, @@sustainable@@ systems.'),
    'They built calibrated, sustainable systems.',
  );
});

test('applyPhoneticOverrides substitutes STEM terms accurately for TTS', () => {
  const result = applyPhoneticOverrides(
    'Early CDs used 44.1 kHz and 16-bit PCM audio.',
    [
      { id: '1', printTerm: '44.1 kHz', ttsText: 'forty-four point one kilohertz' },
      { id: '2', printTerm: '16-bit PCM', ttsText: 'sixteen bit pulse code modulation' },
    ],
  );
  assert.equal(
    result,
    'Early CDs used forty-four point one kilohertz and sixteen bit pulse code modulation audio.',
  );
});

test('formatTtsExportText strips cloze tags and formats multi-speaker blocks', () => {
  const output = formatTtsExportText(
    [
      { id: '1', speaker: 'David', text: 'Look at this @@prototype@@ running at 44.1 kHz.' },
      { id: '2', speaker: 'Sarah', text: 'Its @@precision@@ is impressive!' },
    ],
    [{ id: 'ov1', printTerm: '44.1 kHz', ttsText: 'forty-four point one kilohertz' }],
  );
  assert.equal(
    output,
    'David: Look at this prototype running at forty-four point one kilohertz.\n\nSarah: Its precision is impressive!',
  );

  const blocks = buildAudioProductionBlocks(
    [{ id: '1', speaker: 'David', text: 'Sampling at 44.1 kHz avoids @@distortion@@.' }],
    [{ id: 'ov1', printTerm: '44.1 kHz', ttsText: 'forty-four point one kilohertz' }],
  );
  assert.equal(blocks[0].appliedOverrides.length, 1);
});

test('buildFacingSpreads enforces Verso/Recto alternation and startSide overrides', () => {
  const book = createSampleBook();
  const flat = flattenBookPages(book);
  assert.equal(flat.length, 3);

  // Sample book: Reading 1 (p2 left), Describe It (p3 right), Listening Script (startSide: left -> p4 left)
  const { imposedPages, spreads } = buildFacingSpreads(book, 2);
  assert.equal(imposedPages.length, 3);
  assert.equal(imposedPages[0].pageNumber, 2);
  assert.equal(imposedPages[0].side, 'left');
  assert.equal(imposedPages[1].pageNumber, 3);
  assert.equal(imposedPages[1].side, 'right');
  assert.equal(imposedPages[2].pageNumber, 4);
  assert.equal(imposedPages[2].side, 'left');
  assert.equal(spreads.length, 2);
  assert.equal(findSpreadIndexForPage(spreads, 'bm-listening-u1'), 1);

  // Force Describe It to start on Left (Verso) -> inserts a blank Recto at p3, places Describe It at p4 Left
  book.units[0].pages[1].polish.startSide = 'left';
  const forced = buildFacingSpreads(book, 2);
  assert.equal(forced.imposedPages[1].kind, 'blank');
  assert.equal(forced.imposedPages[1].pageNumber, 3);
  assert.equal(forced.imposedPages[2].kind, 'page');
  assert.equal(forced.imposedPages[2].page?.id, 'u1-describe-it');
  assert.equal(forced.imposedPages[2].pageNumber, 4);
  assert.equal(forced.imposedPages[2].side, 'left');
});

test('Describe It presets cover all 3 modes with 3 stages each', () => {
  assert.equal(DESCRIBE_IT_PRESETS['physical-object'].stages.length, 3);
  assert.equal(DESCRIBE_IT_PRESETS['technical-process'].stages.length, 3);
  assert.equal(DESCRIBE_IT_PRESETS['lab-experiment'].stages.length, 3);
  assert.notEqual(
    DESCRIBE_IT_PRESETS['physical-object'].stages[0].label,
    DESCRIBE_IT_PRESETS['technical-process'].stages[0].label,
  );
});

test('validateBookJson accepts valid book JSON and rejects malformed input', () => {
  const sample = createSampleBook();
  const res = validateBookJson(JSON.parse(JSON.stringify(sample)));
  assert.equal(res.ok, true);
  assert.equal(res.book?.units[0].vocabBank.length, 35);

  const bad = validateBookJson({ subtitle: 'no title' });
  assert.equal(bad.ok, false);
});

test('headerTintPercentToHex maps 0% to white and 15% to 15% gray', () => {
  assert.equal(headerTintPercentToHex(0), '#ffffff');
  assert.equal(headerTintPercentToHex(15), '#d9d9d9');
});
