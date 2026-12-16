import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import type { ExportDocument, ExportElement } from './exportModel';
import { exportDocumentToDocx } from './exporters/docxExport';
import { exportDocumentToMarkdown } from './exporters/markdownExport';
import { getDefinedHeadingStyles } from './comprehensiveValidation';
import { checkDocumentContent } from './validateDocxExport';

function createExportDocument(elements: ExportElement[]): ExportDocument {
  return {
    title: 'Regression Book',
    units: [{
      title: 'Unit 1',
      pages: [{ title: 'Regression Page', elements }],
    }],
  };
}

async function getDocxXml(
  elements: ExportElement[],
  options?: Parameters<typeof exportDocumentToDocx>[1],
): Promise<{ documentXml: string; numberingXml: string }> {
  const buffer = await exportDocumentToDocx(createExportDocument(elements), options);
  const zip = await JSZip.loadAsync(buffer);
  const documentXml = await zip.file('word/document.xml')!.async('text');
  const numberingXml = await zip.file('word/numbering.xml')?.async('text') ?? '';
  return { documentXml, numberingXml };
}

function getTableRows(documentXml: string): string[][] {
  const tableXml = documentXml.match(/<w:tbl>[\s\S]*?<\/w:tbl>/)?.[0] ?? '';
  return [...tableXml.matchAll(/<w:tr>([\s\S]*?)<\/w:tr>/g)].map((rowMatch) =>
    [...rowMatch[1].matchAll(/<w:tc>([\s\S]*?)<\/w:tc>/g)].map((cellMatch) =>
      [...cellMatch[1].matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)]
        .map((textMatch) => textMatch[1])
        .join(''),
    ),
  );
}

test('DOCX cloze text has explicit student blanks and teacher answers while literal blanks remain', async () => {
  const element: ExportElement = {
    kind: 'paragraph',
    text: 'Answer: ____. Fill @@answer@@.',
  };

  const student = await getDocxXml([element]);
  assert.match(student.documentXml, /Answer: ____\. Fill /);
  assert.match(student.documentXml, /<w:t(?:\s[^>]*)?>______<\/w:t>/);
  assert.doesNotMatch(student.documentXml, /@@answer@@/);

  const teacher = await getDocxXml([element], { clozeMode: 'teacher' });
  assert.match(teacher.documentXml, /<w:t(?:\s[^>]*)?>answer<\/w:t>/);
  assert.match(teacher.documentXml, /<w:b\/>/);
  assert.match(teacher.documentXml, /<w:u w:val="single"\/>/);
});

test('DOCX cloze policy is applied in lists, tables, and dialogue', async () => {
  const { documentXml } = await getDocxXml([
    { kind: 'list', variant: 'bulleted', items: ['@@list-answer@@'] },
    { kind: 'table', headers: ['@@table-header@@'], rows: [['@@table-answer@@']] },
    {
      kind: 'dialogue',
      lines: [{ speaker: 'Speaker', text: 'Say @@dialogue-answer@@.' }],
    },
  ], { clozeMode: 'teacher' });

  assert.doesNotMatch(documentXml, /@@/);
  assert.match(documentXml, /list-answer/);
  assert.match(documentXml, /table-header/);
  assert.match(documentXml, /table-answer/);
  assert.match(documentXml, /dialogue-answer/);
});

test('DOCX blank parser leaves standalone and extra-adjacent underscores literal', async () => {
  const { documentXml } = await getDocxXml([{
    kind: 'paragraph',
    text: 'Answer: ____. Keep ___triple___ and ____ unchanged.',
  }]);

  assert.match(documentXml, /Answer: ____\. Keep ___triple___ and ____ unchanged\./);
  assert.doesNotMatch(documentXml, /w:u/);
});

test('DOCX numbered tables prepend a matching number header and row cells', async () => {
  const { documentXml } = await getDocxXml([{
    kind: 'table',
    headers: ['Question'],
    rows: [['What is 2 + 2?'], ['What is 3 + 3?']],
    numbered: true,
  }]);

  assert.deepEqual(getTableRows(documentXml), [
    ['#', 'Question'],
    ['1', 'What is 2 + 2?'],
    ['2', 'What is 3 + 3?'],
  ]);
});

test('DOCX lists use native numbering definitions instead of literal prefixes', async () => {
  const { documentXml, numberingXml } = await getDocxXml([
    { kind: 'list', variant: 'numbered', items: ['First', 'Second'] },
    { kind: 'list', variant: 'bulleted', items: ['Third'] },
    { kind: 'list', variant: 'checklist', items: ['Fourth'] },
  ]);

  assert.equal((documentXml.match(/<w:numPr>/g) ?? []).length, 4);
  assert.match(numberingXml, /w:numFmt w:val="decimal"/);
  assert.match(numberingXml, /w:numFmt w:val="bullet"/);
  assert.doesNotMatch(documentXml, /<w:t>(?:1\. |2\. |• |☐ )/);
});

test('DOCX vocabulary grids normalize invalid column counts before iterating', async () => {
  const { documentXml } = await getDocxXml([
    { kind: 'vocab-grid', columns: 0, words: ['one', 'two', 'three'] },
    { kind: 'vocab-grid', columns: -4, words: ['four', 'five'] },
  ]);

  assert.deepEqual(
    [...documentXml.matchAll(/<w:tr>([\s\S]*?)<\/w:tr>/g)].map(
      (rowMatch) => (rowMatch[1].match(/<w:tc>/g) ?? []).length,
    ),
    [5, 2],
  );
});

test('DOCX recursively renders nested column content and reports unsupported descendants', async () => {
  const { documentXml } = await getDocxXml([{
    kind: 'columns',
    ratio: '50-50',
    leftElements: [{
      kind: 'columns',
      ratio: '35-65',
      leftElements: [{ kind: 'list', variant: 'numbered', items: ['Nested list item'] }],
      rightElements: [{ kind: 'unsupported', blockType: 'future-block', reason: 'not supported' }],
    }],
    rightElements: [
      { kind: 'table', headers: ['Nested header'], rows: [['Nested table cell']] },
      { kind: 'image', imageId: 'nested-image-id' },
      { kind: 'image-grid', columns: 2, tiles: [{ label: 'Nested image tile', imageId: 'tile-image-id' }] },
    ],
  }]);

  assert.match(documentXml, /Nested list item/);
  assert.match(documentXml, /Nested header/);
  assert.match(documentXml, /Nested table cell/);
  assert.match(documentXml, /nested-image-id/);
  assert.match(documentXml, /Nested image tile/);
  assert.match(documentXml, /UNSUPPORTED CONTENT REPORT/);
  assert.match(documentXml, /future-block: not supported/);
  assert.match(documentXml, /Left column, Right column/);
});

test('Markdown recursively renders nested element types and captionless image references', () => {
  const markdown = exportDocumentToMarkdown(createExportDocument([{
    kind: 'columns',
    ratio: '50-50',
    leftElements: [{
      kind: 'columns',
      ratio: '35-65',
      leftElements: [
        { kind: 'list', variant: 'bulleted', items: ['Nested list item'] },
        { kind: 'unsupported', blockType: 'future-block', reason: 'not supported' },
      ],
      rightElements: [{ kind: 'table', headers: ['Nested header'], rows: [['Nested table cell']] }],
    }],
    rightElements: [
      { kind: 'image-grid', columns: 2, tiles: [{ label: 'Nested tile' }] },
      { kind: 'image', customImageId: 'captionless-image-id' },
    ],
  }]));

  assert.match(markdown, /Nested list item/);
  assert.match(markdown, /Nested header/);
  assert.match(markdown, /Nested table cell/);
  assert.match(markdown, /Nested tile/);
  assert.match(markdown, /<!-- UNSUPPORTED: future-block - not supported -->/);
  assert.match(markdown, /!\[Image\]\(captionless-image-id\)/);
});

test('comprehensive validation counts heading styles actually defined in styles XML', () => {
  assert.deepEqual(
    getDefinedHeadingStyles(
      '<w:styles><w:style w:type="paragraph" w:styleId="Heading1"></w:style><w:style w:styleId="Heading3"></w:style></w:styles>',
    ),
    ['Heading1', 'Heading3'],
  );
  assert.deepEqual(getDefinedHeadingStyles('<w:styles></w:styles>'), []);
});

test('DOCX required-content checks fail missing content but retain optional table warnings', () => {
  const missing = checkDocumentContent('<w:body/>', 'Regression Book', ['Unit 1']);
  assert.ok(missing.requiredFailures.includes('Paragraphs'));
  assert.ok(missing.requiredFailures.includes('Document title'));
  assert.ok(missing.requiredFailures.includes('Heading styles'));
  assert.deepEqual(missing.optionalMissing, ['Tables']);

  const valid = checkDocumentContent(
    '<w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Regression &amp; Book</w:t></w:r><w:r><w:t>Energy &amp; Systems</w:t></w:r></w:p></w:body>',
    'Regression & Book',
    ['Energy & Systems'],
  );
  assert.deepEqual(valid.requiredFailures, []);
  assert.deepEqual(valid.optionalMissing, ['Tables']);
});
