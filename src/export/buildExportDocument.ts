import type {
  Book,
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
  ExportDocument,
  ExportElement,
  ExportHeading,
  ExportParagraph,
  ExportTable,
  ExportList,
  ExportDialogue,
  ExportWritingLines,
  ExportColumns,
  ExportVocabGrid,
  ExportImageGrid,
  ExportImage,
  ExportUnsupported,
  DialogueLine,
  ImageGridTile,
} from './exportModel';
import { ensurePageHasBlocks } from '../utils/blockMigration';

/**
 * Map TextBlock styles to ExportHeading levels.
 * Lower heading levels for more prominent styles.
 */
function getHeadingLevel(
  style:
    | 'unit-banner'
    | 'section-heading'
    | 'activity-heading'
    | 'activity-subheading'
    | 'activity-subsubheading'
): 1 | 2 | 3 | 4 {
  switch (style) {
    case 'unit-banner':
      return 1;
    case 'section-heading':
      return 2;
    case 'activity-heading':
      return 3;
    case 'activity-subheading':
    case 'activity-subsubheading':
      return 4;
    default:
      return 2;
  }
}

/**
 * Extract elements from a block array, recursively handling nested columns.
 */
function extractPageElements(blocks: PageBlock[] = []): ExportElement[] {
  return blocks.map((block) => extractBlockElement(block)).filter(Boolean) as ExportElement[];
}

/**
 * Convert a single PageBlock to an ExportElement.
 */
function extractBlockElement(block: PageBlock): ExportElement {
  switch (block.type) {
    case 'text':
      return extractTextBlock(block as TextBlock);

    case 'list':
      return extractListBlock(block as ListBlock);

    case 'dialogue':
      return extractDialogueBlock(block as DialogueBlock);

    case 'writing-lines':
      return extractWritingLinesBlock(block as WritingLinesBlock);

    case 'columns':
      return extractColumnsBlock(block as ColumnsBlock);

    case 'table':
      return extractTableBlock(block as TableBlock);

    case 'vocab-grid':
      return extractVocabGridBlock(block as VocabGridBlock);

    case 'image-grid':
      return extractImageGridBlock(block as ImageGridBlock);

    case 'image':
      return extractImageBlock(block as ImageBlock);

    default:
      return {
        kind: 'unsupported',
        blockType: (block as any).type || 'unknown',
        reason: `Block type "${(block as any).type}" is not yet supported`,
      } satisfies ExportUnsupported;
  }
}

/**
 * Extract TextBlock to ExportHeading or ExportParagraph.
 */
function extractTextBlock(block: TextBlock): ExportHeading | ExportParagraph {
  const isHeadingStyle = [
    'unit-banner',
    'section-heading',
    'activity-heading',
    'activity-subheading',
    'activity-subsubheading',
  ].includes(block.style);

  if (isHeadingStyle) {
    return {
      kind: 'heading',
      level: getHeadingLevel(block.style as any),
      text: block.text,
    } satisfies ExportHeading;
  }

  return {
    kind: 'paragraph',
    text: block.text,
    style: block.style as 'body' | 'callout' | 'instructions' | undefined,
    indent: block.indent,
  } satisfies ExportParagraph;
}

/**
 * Extract ListBlock to ExportList.
 */
function extractListBlock(block: ListBlock): ExportList {
  return {
    kind: 'list',
    variant: block.variant,
    items: block.items,
    blankLineCount: block.blankLineCount,
  } satisfies ExportList;
}

/**
 * Extract DialogueBlock to ExportDialogue.
 */
function extractDialogueBlock(block: DialogueBlock): ExportDialogue {
  const lines: DialogueLine[] = (block.lines || []).map((line) => ({
    speaker: line.speaker,
    text: line.text,
  }));

  return {
    kind: 'dialogue',
    lines,
    trackCode: block.trackCode,
    contextNote: block.contextNote,
  } satisfies ExportDialogue;
}

/**
 * Extract WritingLinesBlock to ExportWritingLines.
 */
function extractWritingLinesBlock(block: WritingLinesBlock): ExportWritingLines {
  return {
    kind: 'writing-lines',
    variant: block.variant,
    count: block.count,
    prompt: block.prompt,
    teacherSolution: block.teacherSolution,
  } satisfies ExportWritingLines;
}

/**
 * Extract ColumnsBlock to ExportColumns (recursive).
 */
function extractColumnsBlock(block: ColumnsBlock): ExportColumns {
  return {
    kind: 'columns',
    ratio: block.ratio,
    leftElements: extractPageElements(block.leftBlocks || []),
    rightElements: extractPageElements(block.rightBlocks || []),
  } satisfies ExportColumns;
}

/**
 * Extract TableBlock to ExportTable.
 */
function extractTableBlock(block: TableBlock): ExportTable {
  return {
    kind: 'table',
    headers: block.headers || [],
    rows: block.rows || [],
    variant: block.variant,
    numbered: block.numbered,
    highlightFirstRow: block.highlightFirstRow,
    teacherOnlyColumns: block.teacherOnlyColumns,
    studentFallbackByCol: block.studentFallbackByCol,
  } satisfies ExportTable;
}

/**
 * Extract VocabGridBlock to ExportVocabGrid.
 */
function extractVocabGridBlock(block: VocabGridBlock): ExportVocabGrid {
  return {
    kind: 'vocab-grid',
    columns: block.columns,
    words: block.words || [],
  } satisfies ExportVocabGrid;
}

/**
 * Extract ImageGridBlock to ExportImageGrid.
 */
function extractImageGridBlock(block: ImageGridBlock): ExportImageGrid {
  const tiles: ImageGridTile[] = (block.tiles || []).map((tile) => ({
    label: tile.label,
    imageId: tile.customImageId,
    builtInIndex: tile.builtInIndex,
  }));

  return {
    kind: 'image-grid',
    columns: block.columns,
    tiles,
  } satisfies ExportImageGrid;
}

/**
 * Extract ImageBlock to ExportImage.
 */
function extractImageBlock(block: ImageBlock): ExportImage {
  return {
    kind: 'image',
    imageId: block.customImageId,
    caption: block.caption,
    size: block.size,
    customImageId: block.customImageId,
  } satisfies ExportImage;
}

/**
 * Build a complete export document from a Book.
 *
 * Uses page.blocks as the primary source of content.
 * Falls back to page.content via ensurePageHasBlocks() if blocks are missing.
 * Preserves all semantic styles and teacher-only information.
 */
export function buildExportDocument(book: Book): ExportDocument {
  return {
    title: book.title,
    units: book.units.map((unit) => ({
      title: unit.title,
      pages: unit.pages.map((page) => {
        // Ensure page has blocks (fallback to content migration if needed)
        const pageWithBlocks = ensurePageHasBlocks(page);

        return {
          title: page.title,
          templateType: pageWithBlocks.templateType,
          runningHeader: pageWithBlocks.runningHeader,
          elements: extractPageElements(pageWithBlocks.blocks),
        };
      }),
    })),
  };
}