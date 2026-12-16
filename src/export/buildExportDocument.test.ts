import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExportDocument } from './buildExportDocument';
import type {
  Book,
  Unit,
  BookPage,
  PageBlock,
  TextBlock,
  ListBlock,
  DialogueBlock,
  WritingLinesBlock,
  ColumnsBlock,
  TableBlock,
  VocabGridBlock,
  ImageGridBlock,
  ImageBlock,
} from '../types/book';
import type {
  ExportElement,
  ExportHeading,
  ExportParagraph,
  ExportList,
  ExportDialogue,
  ExportWritingLines,
  ExportColumns,
  ExportTable,
  ExportUnsupported,
  DialogueLine,
} from './exportModel';

/**
 * Helper to create a minimal book with pages containing blocks
 */
function createTestBook(title: string, blocks: PageBlock[]): Book {
  const page: BookPage = {
    id: 'unit-1-page-1',
    title: 'Test Page',
    templateType: 'block-page',
    runningHeader: 'Test Header',
    polish: {
      fontSizePt: 0,
      lineHeight: 0,
      sectionGapMm: 0,
      clozePaddingPx: 0,
      startSide: 'auto',
    },
    blocks,
  };

  const unit: Unit = {
    id: 'unit-1',
    unitNumber: 1,
    title: 'Test Unit',
    vocabBank: [],
    audioMetadata: {
      lecturerVoice: 'default',
      davidVoice: 'default',
      sarahVoice: 'default',
    },
    giftQuestions: [],
    pages: [page],
  };

  return {
    id: 'book-1',
    schemaVersion: 1,
    title,
    subtitle: 'Test Subtitle',
    pageSize: 'A4',
    insideMarginMm: 20,
    outsideMarginMm: 15,
    units: [unit],
    backMatter: [],
    styles: {
      bodyFont: 'Arial',
      baseFontSizePt: 10,
      lineHeight: 1.5,
      tableCellPaddingPx: 8,
      headerTintPct: 10,
      clozeMinWidthPx: 40,
      clozeStrokePx: 1,
      vocabGlossHeightMm: 5,
      vocabGlossGuide: 'dotted',
      sectionHeadingPt: 14,
      activityHeadingPt: 12,
      activitySubheadingPt: 11,
      activitySubsubheadingPt: 10,
      instructionFontPt: 9,
      writingRowHeightMm: 8,
    },
  };
}

// ============================================================================
// TEXTBLOCK TESTS
// ============================================================================

test('ExportDocument extracts TextBlock with unit-banner style as heading level 1', () => {
  const blocks: TextBlock[] = [
    {
      id: 'text-1',
      type: 'text',
      style: 'unit-banner',
      text: 'Unit 1: Introduction',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const page = doc.units[0].pages[0];
  const heading = page.elements[0] as ExportHeading;

  assert.equal(heading.kind, 'heading');
  assert.equal(heading.level, 1);
  assert.equal(heading.text, 'Unit 1: Introduction');
});

test('ExportDocument extracts TextBlock with section-heading style as heading level 2', () => {
  const blocks: TextBlock[] = [
    {
      id: 'text-1',
      type: 'text',
      style: 'section-heading',
      text: 'Part A: Overview',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const heading = doc.units[0].pages[0].elements[0] as ExportHeading;

  assert.equal(heading.level, 2);
  assert.equal(heading.text, 'Part A: Overview');
});

test('ExportDocument extracts TextBlock with activity-heading style as heading level 3', () => {
  const blocks: TextBlock[] = [
    {
      id: 'text-1',
      type: 'text',
      style: 'activity-heading',
      text: 'Activity 1',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const heading = doc.units[0].pages[0].elements[0] as ExportHeading;

  assert.equal(heading.level, 3);
  assert.equal(heading.text, 'Activity 1');
});

test('ExportDocument extracts TextBlock with activity-subheading as heading level 4', () => {
  const blocks: TextBlock[] = [
    {
      id: 'text-1',
      type: 'text',
      style: 'activity-subheading',
      text: 'Step 1',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const heading = doc.units[0].pages[0].elements[0] as ExportHeading;

  assert.equal(heading.level, 4);
  assert.equal(heading.text, 'Step 1');
});

test('ExportDocument extracts TextBlock with body style as paragraph', () => {
  const blocks: TextBlock[] = [
    {
      id: 'text-1',
      type: 'text',
      style: 'body',
      text: 'This is body text.',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const para = doc.units[0].pages[0].elements[0] as ExportParagraph;

  assert.equal(para.kind, 'paragraph');
  assert.equal(para.style, 'body');
  assert.equal(para.text, 'This is body text.');
});

test('ExportDocument extracts TextBlock with instructions style as paragraph with style', () => {
  const blocks: TextBlock[] = [
    {
      id: 'text-1',
      type: 'text',
      style: 'instructions',
      text: 'Answer all questions.',
      indent: true,
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const para = doc.units[0].pages[0].elements[0] as ExportParagraph;

  assert.equal(para.kind, 'paragraph');
  assert.equal(para.style, 'instructions');
  assert.equal(para.indent, true);
  assert.equal(para.text, 'Answer all questions.');
});

test('ExportDocument extracts TextBlock with callout style as paragraph', () => {
  const blocks: TextBlock[] = [
    {
      id: 'text-1',
      type: 'text',
      style: 'callout',
      text: 'Important note here',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const para = doc.units[0].pages[0].elements[0] as ExportParagraph;

  assert.equal(para.kind, 'paragraph');
  assert.equal(para.style, 'callout');
  assert.equal(para.text, 'Important note here');
});

// ============================================================================
// LISTBLOCK TESTS
// ============================================================================

test('ExportDocument extracts ListBlock with numbered variant', () => {
  const blocks: ListBlock[] = [
    {
      id: 'list-1',
      type: 'list',
      variant: 'numbered',
      items: ['First item', 'Second item', 'Third item'],
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const list = doc.units[0].pages[0].elements[0] as ExportList;

  assert.equal(list.kind, 'list');
  assert.equal(list.variant, 'numbered');
  assert.deepEqual(list.items, ['First item', 'Second item', 'Third item']);
});

test('ExportDocument extracts ListBlock with bulleted variant', () => {
  const blocks: ListBlock[] = [
    {
      id: 'list-1',
      type: 'list',
      variant: 'bulleted',
      items: ['Option A', 'Option B'],
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const list = doc.units[0].pages[0].elements[0] as ExportList;

  assert.equal(list.variant, 'bulleted');
  assert.deepEqual(list.items, ['Option A', 'Option B']);
});

test('ExportDocument preserves ListBlock blankLineCount', () => {
  const blocks: ListBlock[] = [
    {
      id: 'list-1',
      type: 'list',
      variant: 'checklist',
      items: ['Task 1', 'Task 2'],
      blankLineCount: 3,
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const list = doc.units[0].pages[0].elements[0] as ExportList;

  assert.equal(list.variant, 'checklist');
  assert.equal(list.blankLineCount, 3);
});

test('ExportDocument handles all ListBlock variants', () => {
  const variants = ['numbered', 'bulleted', 'checklist', 'pronunciation', 'mystery-strip'] as const;

  for (const variant of variants) {
    const blocks: ListBlock[] = [
      {
        id: 'list-1',
        type: 'list',
        variant,
        items: ['item'],
      },
    ];

    const doc = buildExportDocument(createTestBook('Test', blocks));
    const list = doc.units[0].pages[0].elements[0] as ExportList;

    assert.equal(list.variant, variant, `variant ${variant} not preserved`);
  }
});

// ============================================================================
// DIALOGUEBLOCK TESTS
// ============================================================================

test('ExportDocument extracts DialogueBlock with speaker attribution', () => {
  const blocks: DialogueBlock[] = [
    {
      id: 'dialogue-1',
      type: 'dialogue',
      lines: [
        { id: 'line-1', speaker: 'Sarah', text: 'Hello, how are you?' },
        { id: 'line-2', speaker: 'David', text: 'I am well, thank you.' },
      ],
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const dialogue = doc.units[0].pages[0].elements[0] as ExportDialogue;

  assert.equal(dialogue.kind, 'dialogue');
  assert.equal(dialogue.lines.length, 2);
  assert.equal(dialogue.lines[0].speaker, 'Sarah');
  assert.equal(dialogue.lines[0].text, 'Hello, how are you?');
  assert.equal(dialogue.lines[1].speaker, 'David');
  assert.equal(dialogue.lines[1].text, 'I am well, thank you.');
});

test('ExportDocument preserves DialogueBlock trackCode', () => {
  const blocks: DialogueBlock[] = [
    {
      id: 'dialogue-1',
      type: 'dialogue',
      lines: [{ id: 'line-1', speaker: 'Speaker', text: 'Text' }],
      trackCode: 'track-01',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const dialogue = doc.units[0].pages[0].elements[0] as ExportDialogue;

  assert.equal(dialogue.trackCode, 'track-01');
});

test('ExportDocument preserves DialogueBlock contextNote', () => {
  const blocks: DialogueBlock[] = [
    {
      id: 'dialogue-1',
      type: 'dialogue',
      lines: [{ id: 'line-1', speaker: 'Speaker', text: 'Text' }],
      contextNote: 'Two friends at a cafe',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const dialogue = doc.units[0].pages[0].elements[0] as ExportDialogue;

  assert.equal(dialogue.contextNote, 'Two friends at a cafe');
});

// ============================================================================
// WRITINGLINESBLOCK TESTS
// ============================================================================

test('ExportDocument extracts WritingLinesBlock with ruled variant', () => {
  const blocks: WritingLinesBlock[] = [
    {
      id: 'writing-1',
      type: 'writing-lines',
      variant: 'ruled',
      count: 5,
      prompt: 'Write your answer below:',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const writing = doc.units[0].pages[0].elements[0] as ExportWritingLines;

  assert.equal(writing.kind, 'writing-lines');
  assert.equal(writing.variant, 'ruled');
  assert.equal(writing.count, 5);
  assert.equal(writing.prompt, 'Write your answer below:');
});

test('ExportDocument preserves WritingLinesBlock teacherSolution', () => {
  const blocks: WritingLinesBlock[] = [
    {
      id: 'writing-1',
      type: 'writing-lines',
      variant: 'workbox',
      count: 3,
      teacherSolution: 'The answer is X',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const writing = doc.units[0].pages[0].elements[0] as ExportWritingLines;

  assert.equal(writing.teacherSolution, 'The answer is X');
});

test('ExportDocument handles all WritingLinesBlock variants', () => {
  const variants = ['ruled', 'workbox', 'verdict'] as const;

  for (const variant of variants) {
    const blocks: WritingLinesBlock[] = [
      {
        id: 'writing-1',
        type: 'writing-lines',
        variant,
        count: 2,
      },
    ];

    const doc = buildExportDocument(createTestBook('Test', blocks));
    const writing = doc.units[0].pages[0].elements[0] as ExportWritingLines;

    assert.equal(writing.variant, variant, `variant ${variant} not preserved`);
  }
});

// ============================================================================
// TABLEBLOCK TESTS
// ============================================================================

test('ExportDocument extracts TableBlock with headers and rows', () => {
  const blocks: TableBlock[] = [
    {
      id: 'table-1',
      type: 'table',
      headers: ['Name', 'Age', 'Country'],
      rows: [
        ['Alice', '25', 'USA'],
        ['Bob', '30', 'Canada'],
      ],
      variant: 'standard',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const table = doc.units[0].pages[0].elements[0] as ExportTable;

  assert.equal(table.kind, 'table');
  assert.deepEqual(table.headers, ['Name', 'Age', 'Country']);
  assert.equal(table.rows.length, 2);
  assert.deepEqual(table.rows[0], ['Alice', '25', 'USA']);
});

test('ExportDocument preserves TableBlock variant', () => {
  const variants = ['standard', 'compact', 'handwriting', 'opinion'] as const;

  for (const variant of variants) {
    const blocks: TableBlock[] = [
      {
        id: 'table-1',
        type: 'table',
        headers: ['H1'],
        rows: [['R1']],
        variant,
      },
    ];

    const doc = buildExportDocument(createTestBook('Test', blocks));
    const table = doc.units[0].pages[0].elements[0] as ExportTable;

    assert.equal(table.variant, variant, `variant ${variant} not preserved`);
  }
});

test('ExportDocument preserves TableBlock numbered flag', () => {
  const blocks: TableBlock[] = [
    {
      id: 'table-1',
      type: 'table',
      headers: ['Item'],
      rows: [['A'], ['B']],
      variant: 'standard',
      numbered: true,
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const table = doc.units[0].pages[0].elements[0] as ExportTable;

  assert.equal(table.numbered, true);
});

test('ExportDocument preserves TableBlock highlightFirstRow flag', () => {
  const blocks: TableBlock[] = [
    {
      id: 'table-1',
      type: 'table',
      headers: ['H1', 'H2'],
      rows: [['R1', 'R2']],
      variant: 'standard',
      highlightFirstRow: true,
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const table = doc.units[0].pages[0].elements[0] as ExportTable;

  assert.equal(table.highlightFirstRow, true);
});

// ============================================================================
// COLUMNSBLOCK TESTS (RECURSIVE NESTING)
// ============================================================================

test('ExportDocument extracts ColumnsBlock with nested content', () => {
  const leftBlocks: TextBlock[] = [
    {
      id: 'text-1',
      type: 'text',
      style: 'body',
      text: 'Left column text',
    },
  ];

  const rightBlocks: TextBlock[] = [
    {
      id: 'text-2',
      type: 'text',
      style: 'body',
      text: 'Right column text',
    },
  ];

  const blocks: ColumnsBlock[] = [
    {
      id: 'cols-1',
      type: 'columns',
      ratio: '50-50',
      leftBlocks,
      rightBlocks,
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const columns = doc.units[0].pages[0].elements[0] as ExportColumns;

  assert.equal(columns.kind, 'columns');
  assert.equal(columns.ratio, '50-50');
  assert.equal(columns.leftElements.length, 1);
  assert.equal(columns.rightElements.length, 1);

  const leftPara = columns.leftElements[0] as ExportParagraph;
  const rightPara = columns.rightElements[0] as ExportParagraph;

  assert.equal(leftPara.text, 'Left column text');
  assert.equal(rightPara.text, 'Right column text');
});

test('ExportDocument preserves ColumnsBlock ratio', () => {
  const ratios = ['35-65', '50-50', '65-35'] as const;

  for (const ratio of ratios) {
    const blocks: ColumnsBlock[] = [
      {
        id: 'cols-1',
        type: 'columns',
        ratio,
        leftBlocks: [],
        rightBlocks: [],
      },
    ];

    const doc = buildExportDocument(createTestBook('Test', blocks));
    const columns = doc.units[0].pages[0].elements[0] as ExportColumns;

    assert.equal(columns.ratio, ratio, `ratio ${ratio} not preserved`);
  }
});

test('ExportDocument handles deeply nested ColumnsBlock content', () => {
  const innerLeftBlocks: TextBlock[] = [
    {
      id: 'text-1',
      type: 'text',
      style: 'body',
      text: 'Inner left',
    },
  ];

  const innerRightBlocks: TextBlock[] = [
    {
      id: 'text-2',
      type: 'text',
      style: 'body',
      text: 'Inner right',
    },
  ];

  const outerLeftBlocks: ColumnsBlock[] = [
    {
      id: 'cols-inner',
      type: 'columns',
      ratio: '50-50',
      leftBlocks: innerLeftBlocks,
      rightBlocks: innerRightBlocks,
    },
  ];

  const blocks: ColumnsBlock[] = [
    {
      id: 'cols-outer',
      type: 'columns',
      ratio: '35-65',
      leftBlocks: outerLeftBlocks,
      rightBlocks: [],
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const outerColumns = doc.units[0].pages[0].elements[0] as ExportColumns;

  // Left side should have nested columns
  assert.equal(outerColumns.leftElements.length, 1);
  const nestedColumns = outerColumns.leftElements[0] as ExportColumns;
  assert.equal(nestedColumns.kind, 'columns');
  assert.equal(nestedColumns.ratio, '50-50');
});

// ============================================================================
// VOCABGRID & IMAGEGRID TESTS
// ============================================================================

test('ExportDocument extracts VocabGridBlock', () => {
  const blocks: VocabGridBlock[] = [
    {
      id: 'vocab-1',
      type: 'vocab-grid',
      columns: 3,
      words: ['word1', 'word2', 'word3', 'word4'],
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const vocab = doc.units[0].pages[0].elements[0];

  assert.equal(vocab.kind, 'vocab-grid');
  assert.equal((vocab as any).columns, 3);
  assert.deepEqual((vocab as any).words, ['word1', 'word2', 'word3', 'word4']);
});

test('ExportDocument extracts ImageGridBlock with tiles', () => {
  const blocks: ImageGridBlock[] = [
    {
      id: 'grid-1',
      type: 'image-grid',
      columns: 2,
      tiles: [
        { id: 'tile-1', label: 'Image A', builtInIndex: 0 },
        { id: 'tile-2', label: 'Image B', customImageId: 'custom-123' },
      ],
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const grid = doc.units[0].pages[0].elements[0];

  assert.equal(grid.kind, 'image-grid');
  assert.equal((grid as any).columns, 2);
  assert.equal((grid as any).tiles.length, 2);
  assert.equal((grid as any).tiles[0].label, 'Image A');
  assert.equal((grid as any).tiles[1].label, 'Image B');
  assert.equal((grid as any).tiles[1].imageId, 'custom-123');
});

test('ExportDocument extracts ImageBlock with caption and image ID', () => {
  const blocks: ImageBlock[] = [
    {
      id: 'img-1',
      type: 'image',
      caption: 'Test Image Caption',
      size: 'standard',
      customImageId: 'my-image-123',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const image = doc.units[0].pages[0].elements[0] as any;

  assert.equal(image.kind, 'image');
  assert.equal(image.imageId, 'my-image-123');
  assert.equal(image.caption, 'Test Image Caption');
  assert.equal(image.size, 'standard');
  assert.equal(image.customImageId, 'my-image-123');
});

test('ExportDocument preserves ImageBlock customImageId for media lookup', () => {
  const blocks: ImageBlock[] = [
    {
      id: 'img-2',
      type: 'image',
      caption: 'Custom Image',
      size: 'wide',
      customImageId: 'imported-image-456',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const image = doc.units[0].pages[0].elements[0] as any;

  assert.equal(image.kind, 'image');
  assert.equal(image.imageId, 'imported-image-456');
  assert.equal(image.customImageId, 'imported-image-456');
  assert.equal(image.caption, 'Custom Image');
  assert.equal(image.size, 'wide');
});

// ============================================================================
// UNSUPPORTED CONTENT TESTS
// ============================================================================

test('ExportDocument marks unknown block types as ExportUnsupported', () => {
  const blocks = [
    {
      id: 'unknown-1',
      type: 'future-block-type',
    },
  ] as unknown as PageBlock[];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const element = doc.units[0].pages[0].elements[0] as ExportUnsupported;

  assert.equal(element.kind, 'unsupported');
  assert.equal(element.blockType, 'future-block-type');
  assert.match(element.reason, /not yet supported/);
});

test('ExportDocument reports all unsupported blocks in a page', () => {
  const blocks = [
    { id: 'unknown-1', type: 'future-type-1' },
    { id: 'text-1', type: 'text', style: 'body', text: 'Valid text' },
    { id: 'unknown-2', type: 'future-type-2' },
  ] as unknown as PageBlock[];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const elements = doc.units[0].pages[0].elements;

  // Should have 3 elements: unsupported, paragraph, unsupported
  assert.equal(elements.length, 3);
  assert.equal(elements[0].kind, 'unsupported');
  assert.equal(elements[1].kind, 'paragraph');
  assert.equal(elements[2].kind, 'unsupported');
});

// ============================================================================
// PAGE METADATA TESTS
// ============================================================================

test('ExportDocument preserves page templateType', () => {
  const page: BookPage = {
    id: 'unit-1-page-1',
    title: 'Test Page',
    templateType: 'reading',
    runningHeader: 'Chapter 1',
    polish: {
      fontSizePt: 0,
      lineHeight: 0,
      sectionGapMm: 0,
      clozePaddingPx: 0,
      startSide: 'auto',
    },
    blocks: [],
  };

  const unit: Unit = {
    id: 'unit-1',
    unitNumber: 1,
    title: 'Test Unit',
    vocabBank: [],
    audioMetadata: {
      lecturerVoice: 'default',
      davidVoice: 'default',
      sarahVoice: 'default',
    },
    giftQuestions: [],
    pages: [page],
  };

  const book: Book = {
    id: 'book-1',
    schemaVersion: 1,
    title: 'Test Book',
    subtitle: 'Test Subtitle',
    pageSize: 'A4',
    insideMarginMm: 20,
    outsideMarginMm: 15,
    units: [unit],
    backMatter: [],
    styles: {
      bodyFont: 'Arial',
      baseFontSizePt: 10,
      lineHeight: 1.5,
      tableCellPaddingPx: 8,
      headerTintPct: 10,
      clozeMinWidthPx: 40,
      clozeStrokePx: 1,
      vocabGlossHeightMm: 5,
      vocabGlossGuide: 'dotted',
      sectionHeadingPt: 14,
      activityHeadingPt: 12,
      activitySubheadingPt: 11,
      activitySubsubheadingPt: 10,
      instructionFontPt: 9,
      writingRowHeightMm: 8,
    },
  };

  const doc = buildExportDocument(book);
  const exportPage = doc.units[0].pages[0];

  assert.equal(exportPage.templateType, 'reading');
  assert.equal(exportPage.runningHeader, 'Chapter 1');
  assert.equal(exportPage.title, 'Test Page');
});

// ============================================================================
// MIXED CONTENT TESTS
// ============================================================================

test('ExportDocument handles page with mixed content types', () => {
  const blocks: PageBlock[] = [
    {
      id: 'heading-1',
      type: 'text',
      style: 'activity-heading',
      text: 'Activity Title',
    },
    {
      id: 'para-1',
      type: 'text',
      style: 'instructions',
      text: 'Read the following list:',
    },
    {
      id: 'list-1',
      type: 'list',
      variant: 'numbered',
      items: ['First', 'Second', 'Third'],
    },
    {
      id: 'para-2',
      type: 'text',
      style: 'body',
      text: 'Now answer the question below.',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const elements = doc.units[0].pages[0].elements;

  assert.equal(elements.length, 4);
  assert.equal(elements[0].kind, 'heading');
  assert.equal(elements[1].kind, 'paragraph');
  assert.equal(elements[2].kind, 'list');
  assert.equal(elements[3].kind, 'paragraph');
});

test('ExportDocument handles page with no blocks', () => {
  const doc = buildExportDocument(createTestBook('Test', []));
  const page = doc.units[0].pages[0];

  assert.equal(page.elements.length, 0);
});

// ============================================================================
// CONTENT FIELD OMISSION TESTS
// ============================================================================

test('ExportDocument uses blocks field, not content field', () => {
  const blocks: TextBlock[] = [
    {
      id: 'text-1',
      type: 'text',
      style: 'body',
      text: 'Text from blocks field',
    },
  ];

  const book = createTestBook('Test', blocks);
  // Simulate content field having different data (should be ignored)
  book.units[0].pages[0].content = {
    type: 'UnitOpenerContent',
    unitBanner: 'Text from content field',
  } as any;

  const doc = buildExportDocument(book);
  const para = doc.units[0].pages[0].elements[0] as ExportParagraph;

  // Should use blocks, not content
  assert.equal(para.text, 'Text from blocks field');
});

test('ExportDocument preserves teacherOnlyColumns for filtering at DOCX stage', () => {
  const blocks: TableBlock[] = [
    {
      id: 'table-1',
      type: 'table',
      headers: ['Student Col', 'Teacher Note'],
      rows: [['Alice', 'Good work']],
      variant: 'standard',
      teacherOnlyColumns: [1], // Column 1 is teacher-only
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const table = doc.units[0].pages[0].elements[0] as ExportTable;

  // teacherOnlyColumns should be preserved for student/teacher edition filtering
  assert.deepEqual(table.teacherOnlyColumns, [1]);
  // Data itself is included; filtering happens during DOCX generation
  assert.equal(table.headers.length, 2);
  assert.equal(table.rows[0].length, 2);
});

test('ExportDocument preserves studentFallbackByCol for student edition generation', () => {
  const blocks: TableBlock[] = [
    {
      id: 'table-1',
      type: 'table',
      headers: ['H1'],
      rows: [['R1']],
      variant: 'standard',
      studentFallbackByCol: { '0': 'Student version' },
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const table = doc.units[0].pages[0].elements[0] as ExportTable;

  // studentFallbackByCol should be preserved for use during student edition generation
  assert.deepEqual(table.studentFallbackByCol, { '0': 'Student version' });
});

test('ExportDocument preserves teacherSolution in WritingLinesBlock for answer key', () => {
  const blocks: WritingLinesBlock[] = [
    {
      id: 'writing-1',
      type: 'writing-lines',
      variant: 'ruled',
      count: 4,
      prompt: 'Write your answer below:',
      teacherSolution: 'The correct answer is XYZ because...',
    },
  ];

  const doc = buildExportDocument(createTestBook('Test', blocks));
  const writing = doc.units[0].pages[0].elements[0] as ExportWritingLines;

  // Teacher solution should be preserved for teacher edition and answer key generation
  assert.equal(writing.teacherSolution, 'The correct answer is XYZ because...');
  assert.equal(writing.prompt, 'Write your answer below:');
});
