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
import { headerTintPercentToHex, sanitizeBookStyles, validateBookJson } from './bookValidation';
import {
  cloneUnitPagesForTargetUnit,
  createDefaultBlock,
  deleteBlockById,
  duplicateBlockAt,
  insertBlockAt,
  moveBlock,
  updateBlockById,
} from './blockMigration';
import { createSampleBook, createUnitBlueprintPages } from '../data/sampleBook';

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

test('buildFacingSpreads imposes 15-page Unit 1 starting on Recto p.11 with exact facing spreads', () => {
  const book = createSampleBook();
  const flat = flattenBookPages(book);
  assert.equal(flat.length, 16); // 15 Unit 1 pages + 1 Back Matter Listening Script

  const { imposedPages, spreads } = buildFacingSpreads(book, 11);
  assert.equal(imposedPages.length, 16);
  // Page 11: Unit 1A Opener on Recto (right)
  assert.equal(imposedPages[0].pageNumber, 11);
  assert.equal(imposedPages[0].side, 'right');
  // Page 12-13: Reading (Verso) + Lecture & Fact or Myth (Recto)
  assert.equal(imposedPages[1].pageNumber, 12);
  assert.equal(imposedPages[1].side, 'left');
  assert.equal(imposedPages[2].pageNumber, 13);
  assert.equal(imposedPages[2].side, 'right');
  // Page 24-25: Reading Exchange (Verso) + Telling Stories (Recto)
  assert.equal(imposedPages[13].pageNumber, 24);
  assert.equal(imposedPages[14].pageNumber, 25);
  // Page 26: Back Matter Listening Script on Verso (left)
  assert.equal(imposedPages[15].pageNumber, 26);
  assert.equal(imposedPages[15].side, 'left');
  assert.equal(spreads.length, 9); // [null|11], [12|13]..[24|25], [26|null]
  assert.equal(findSpreadIndexForPage(spreads, 'bm-listening-u1'), 8);

  // Force Reading (index 1) to start on Right (Recto) -> inserts blank Verso at p.12, puts Reading at p.13
  book.units[0].pages[1].polish.startSide = 'right';
  const forced = buildFacingSpreads(book, 11);
  assert.equal(forced.imposedPages[1].kind, 'blank');
  assert.equal(forced.imposedPages[1].pageNumber, 12);
  assert.equal(forced.imposedPages[2].kind, 'page');
  assert.equal(forced.imposedPages[2].page?.id, 'u1-p02-reading');
  assert.equal(forced.imposedPages[2].pageNumber, 13);
  assert.equal(forced.imposedPages[2].side, 'right');
});

test('Describe It presets cover all 3 modes with 3 stages and 3 Target Grammar rules each', () => {
  assert.equal(DESCRIBE_IT_PRESETS['physical-object'].stages.length, 3);
  assert.equal(DESCRIBE_IT_PRESETS['technical-process'].stages.length, 3);
  assert.equal(DESCRIBE_IT_PRESETS['lab-experiment'].stages.length, 3);
  assert.equal(DESCRIBE_IT_PRESETS['physical-object'].grammarRows.length, 3);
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

test('createUnitBlueprintPages scaffolds all 15 unique Unit A/B pages for any unit', () => {
  const pages = createUnitBlueprintPages(2, 'Materials & Structures');
  assert.equal(pages.length, 15);
  assert.equal(pages[0].templateType, 'unit-opener');
  assert.equal(pages[0].polish.startSide, 'right');
  assert.equal(pages[7].templateType, 'presentation-prep');
  assert.equal(pages[14].templateType, 'stories-review');
  const uniqueIds = new Set(pages.map((p) => p.id));
  assert.equal(uniqueIds.size, 15);
});

test('sanitizeBookStyles provides defaults and clamps master template style bounds', () => {
  const defaults = sanitizeBookStyles(undefined);
  assert.equal(defaults.vocabGlossHeightMm, 4);
  assert.equal(defaults.vocabGlossGuide, 'dotted');
  assert.equal(defaults.sectionHeadingPt, 12);
  assert.equal(defaults.activityHeadingPt, 10.5);
  assert.equal(defaults.activitySubheadingPt, 9.5);
  assert.equal(defaults.activitySubsubheadingPt, 9);
  assert.equal(defaults.instructionFontPt, 9);
  assert.equal(defaults.writingRowHeightMm, 10);

  const clamped = sanitizeBookStyles({
    vocabGlossHeightMm: 99,
    vocabGlossGuide: 'none',
    sectionHeadingPt: 2,
    activityHeadingPt: 40,
    activitySubheadingPt: 1,
    activitySubsubheadingPt: 99,
    instructionFontPt: 2,
    writingRowHeightMm: 1,
  });
  assert.equal(clamped.vocabGlossHeightMm, 10);
  assert.equal(clamped.vocabGlossGuide, 'none');
  assert.equal(clamped.sectionHeadingPt, 10);
  assert.equal(clamped.activityHeadingPt, 15);
  assert.equal(clamped.activitySubheadingPt, 8.5);
  assert.equal(clamped.activitySubsubheadingPt, 12);
  assert.equal(clamped.instructionFontPt, 8);
  assert.equal(clamped.writingRowHeightMm, 6);
});

test('createSampleBook auto-migrates all 16 pages into editable blocks with consistent Reading & Lecture headings', () => {
  const book = createSampleBook();
  const allPages = [
    ...book.units.flatMap((u) => u.pages),
    ...book.backMatter.flatMap((bm) => bm.pages),
  ];
  assert.equal(allPages.length, 16);
  for (const page of allPages) {
    assert.ok(Array.isArray(page.blocks) && page.blocks.length > 0, `Expected blocks on ${page.id}`);
  }

  // Verify Page 12 Reading and Page 13 Lecture both use activity-heading style
  const page12 = book.units[0].pages[1];
  const page13 = book.units[0].pages[2];
  const p12Heading = page12.blocks?.find(
    (b) => b.type === 'text' && b.style === 'activity-heading' && b.text.includes('Reading'),
  );
  const p13Heading = page13.blocks?.find(
    (b) => b.type === 'text' && b.style === 'activity-heading' && b.text.includes('Lecture'),
  );
  assert.ok(p12Heading, 'Page 12 Reading should have activity-heading block');
  assert.ok(p13Heading, 'Page 13 Lecture should have activity-heading block');

  // Verify Page 11 Opener has a vocab-grid block and Page 13 has a 6-data-row (+1 header) dynamic table
  const page11 = book.units[0].pages[0];
  assert.ok(page11.blocks?.some((b) => b.type === 'vocab-grid'));
  const p13Table = page13.blocks?.find((b) => b.type === 'table');
  assert.ok(
    p13Table && p13Table.type === 'table' && p13Table.headers.length === 3 && p13Table.rows.length === 6,
  );
});

test('block manipulation helpers insert, move, duplicate, update, delete, and clone units immutably', () => {
  const b1 = createDefaultBlock('text');
  const b2 = createDefaultBlock('table');
  const b3 = createDefaultBlock('vocab-grid');

  let list = insertBlockAt([], b1, 0);
  list = insertBlockAt(list, b2, 1);
  list = insertBlockAt(list, b3, 2);
  assert.equal(list.length, 3);

  const moved = moveBlock(list, 2, 0);
  assert.equal(moved[0].id, b3.id);
  assert.equal(moved[1].id, b1.id);

  const { blocks: duped, newBlockId } = duplicateBlockAt(moved, 1);
  assert.equal(duped.length, 4);
  assert.ok(newBlockId && newBlockId !== duped[1].id);
  assert.equal(duped[2].id, newBlockId);
  assert.equal(duped[1].type, duped[2].type);

  const updated = updateBlockById(duped, b1.id, (blk) =>
    blk.type === 'text' ? { ...blk, text: 'Updated Heading', style: 'activity-subheading' } : blk,
  );
  const found = updated.find((b) => b.id === b1.id);
  assert.ok(
    found &&
      found.type === 'text' &&
      found.text === 'Updated Heading' &&
      found.style === 'activity-subheading',
  );

  const deleted = deleteBlockById(updated, b2.id);
  assert.equal(deleted.some((b) => b.id === b2.id), false);

  const sample = createSampleBook();
  const unit2Pages = cloneUnitPagesForTargetUnit(
    sample.units[0].pages,
    1,
    2,
    'Materials & Structures',
  );
  assert.equal(unit2Pages.length, sample.units[0].pages.length);
  assert.notEqual(unit2Pages[0].id, sample.units[0].pages[0].id);
  assert.ok(unit2Pages[0].runningHeader.includes('Unit 2'));
});
