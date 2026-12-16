/**
 * Export model for textbook content
 *
 * This model preserves content from PageBlock types and semantic styling information.
 * It supports:
 * - Semantic text styles (unit-banner, section-heading, activity-heading, instructions, body, callout)
 * - Lists (numbered, bulleted, checklist, pronunciation, mystery-strip)
 * - Dialogue with speaker attribution
 * - Writing lines (ruled, workbox, verdict)
 * - Columns (35-65, 50-50, 65-35 ratios)
 * - Vocabulary grids
 * - Image grids
 * - Tables with variants and row/cell metadata
 * - Page metadata (template type, running headers)
 *
 * Backward compatibility: existing exporters (Markdown) can safely ignore
 * unsupported fields and use fallback handlers for unknown element types.
 *
 * Content completeness: exporters can inspect element.kind to report
 * unsupported or omitted content rather than silently discarding it.
 */

export interface ExportDocument {
  title: string;
  units: ExportUnit[];
}

export interface ExportUnit {
  title: string;
  pages: ExportPage[];
}

/**
 * ExportPage represents a textbook page with optional template metadata.
 *
 * Fields:
 * - pageNumber: physical page number (may differ from position in array)
 * - title: page-level title or heading
 * - templateType: original page template (reading, lecture, conversation, etc.) - optional
 * - runningHeader: header text for pages (optional, for future use)
 * - elements: content elements extracted from page.blocks
 */
export interface ExportPage {
  pageNumber?: number;
  title?: string;
  templateType?: string;
  runningHeader?: string;
  elements: ExportElement[];
}

/**
 * ExportElement is a union of all supported content types.
 *
 * Base types (backward compatible):
 * - ExportHeading, ExportParagraph, ExportTable, ExportImage, ExportDebug
 *
 * Extended types (new):
 * - ExportList, ExportDialogue, ExportWritingLines, ExportColumns
 * - ExportVocabGrid, ExportImageGrid
 *
 * Unknown block types that cannot be rendered fall back to ExportUnsupported,
 * which allows exporters to report rather than silently omit content.
 */
export type ExportElement =
  | ExportHeading
  | ExportParagraph
  | ExportTable
  | ExportImage
  | ExportList
  | ExportDialogue
  | ExportWritingLines
  | ExportColumns
  | ExportVocabGrid
  | ExportImageGrid
  | ExportUnsupported
  | ExportDebug;

/**
 * ExportUnsupported represents content that cannot be rendered by the exporter.
 *
 * This allows exporters to report what was omitted rather than silently
 * discarding content. Used for content-completeness diagnostics.
 */
export interface ExportUnsupported {
  kind: 'unsupported';
  blockType: string;
  reason: string;
}

/**
 * ExportDebug represents content that was encountered but not recognized.
 *
 * This should only appear if there is a logic error in extractPageElements().
 * It indicates an unexpected PageBlock type.
 */
export interface ExportDebug {
  kind: 'debug';
  text: string;
}

/**
 * ExportHeading represents a semantic heading with level.
 *
 * Maps to TextBlock with style: 'unit-banner' | 'section-heading' |
 * 'activity-heading' | 'activity-subheading' | 'activity-subsubheading'
 *
 * Level: 1 (unit-banner) → 2 (section-heading) → 3 (activity-heading) →
 *        4 (activity-subheading, activity-subsubheading, instructions)
 */
export interface ExportHeading {
  kind: 'heading';
  level: 1 | 2 | 3 | 4;
  text: string;
  wordStyle?: string;
}

/**
 * ExportParagraph represents a semantic paragraph with optional style.
 *
 * Maps to TextBlock with style: 'body' | 'callout'
 *
 * Fields:
 * - text: paragraph content
 * - style: semantic style (body, callout, instructions) for Word paragraph style
 * - indent: whether this paragraph should be indented
 * - wordStyle: optional Word paragraph style name (overrides default mapping)
 */
export interface ExportParagraph {
  kind: 'paragraph';
  text: string;
  style?: 'body' | 'callout' | 'instructions';
  indent?: boolean;
  wordStyle?: string;
}

/**
 * ExportTable represents tabular data with metadata.
 *
 * Fields:
 * - headers: column headers (may be empty for tables without headers)
 * - rows: array of rows, each row is array of cell strings
 * - variant: 'standard' | 'compact' | 'handwriting' | 'opinion'
 * - numbered: whether to prepend row numbers
 * - highlightFirstRow: whether to highlight header row (shading)
 * - wordStyle: optional Word table style name
 * - teacherOnlyColumns: indices of columns that are teacher-only (preserved for filtering at DOCX stage)
 * - studentFallbackByCol: map of column index to student alternative text (preserved for student edition)
 */
export interface ExportTable {
  kind: 'table';
  headers: string[];
  rows: string[][];
  variant?: 'standard' | 'compact' | 'handwriting' | 'opinion';
  numbered?: boolean;
  highlightFirstRow?: boolean;
  wordStyle?: string;
  teacherOnlyColumns?: number[];
  studentFallbackByCol?: Record<string, string>;
}

/**
 * ExportImage represents a single image with caption.
 *
 * Fields:
 * - imageId: reference to image asset (from ImageBlock.customImageId)
 * - caption: image caption text
 * - size: 'compact' | 'standard' | 'wide' (for layout sizing)
 * - altText: accessibility text for screen readers
 * - customImageId: ID of custom/imported image for media lookup during DOCX generation
 */
export interface ExportImage {
  kind: 'image';
  imageId?: string;
  caption?: string;
  size?: 'compact' | 'standard' | 'wide';
  altText?: string;
  customImageId?: string;
}

/**
 * ExportList represents an ordered or unordered list.
 *
 * Maps to ListBlock with variant and items.
 *
 * Fields:
 * - variant: 'numbered' | 'bulleted' | 'checklist' | 'pronunciation' | 'mystery-strip'
 * - items: list items (strings, may contain formatting hints)
 * - blankLineCount: number of blank lines after list (for workbooks)
 * - wordStyle: optional Word list style name
 */
export interface ExportList {
  kind: 'list';
  variant: 'numbered' | 'bulleted' | 'checklist' | 'pronunciation' | 'mystery-strip';
  items: string[];
  blankLineCount?: number;
  wordStyle?: string;
}

/**
 * ExportDialogue represents dialogue/conversation between speakers.
 *
 * Maps to DialogueBlock with lines (ScriptLine[]).
 *
 * Fields:
 * - lines: array of dialogue lines with speaker, text, and phonetics
 * - trackCode: audio track reference
 * - contextNote: contextual notes about the dialogue
 */
export interface DialogueLine {
  speaker: string;
  text: string;
  phonetic?: string;
}

export interface ExportDialogue {
  kind: 'dialogue';
  lines: DialogueLine[];
  trackCode?: string;
  contextNote?: string;
  wordStyle?: string;
}

/**
 * ExportWritingLines represents blank lines for student writing.
 *
 * Maps to WritingLinesBlock with variant and count.
 *
 * Fields:
 * - variant: 'ruled' | 'workbox' | 'verdict'
 * - count: number of lines
 * - prompt: optional prompt text above lines
 * - teacherSolution: optional solution text (teacher edition only)
 */
export interface ExportWritingLines {
  kind: 'writing-lines';
  variant: 'ruled' | 'workbox' | 'verdict';
  count: number;
  prompt?: string;
  teacherSolution?: string;
}

/**
 * ExportColumns represents side-by-side column layout.
 *
 * Maps to ColumnsBlock with ratio and nested content.
 *
 * Fields:
 * - ratio: '35-65' | '50-50' | '65-35' column width ratio
 * - leftElements: content elements in left column
 * - rightElements: content elements in right column
 */
export interface ExportColumns {
  kind: 'columns';
  ratio: '35-65' | '50-50' | '65-35';
  leftElements: ExportElement[];
  rightElements: ExportElement[];
}

/**
 * ExportVocabGrid represents a vocabulary grid.
 *
 * Maps to VocabGridBlock with words arranged in columns.
 *
 * Fields:
 * - columns: number of columns (typically 2-4)
 * - words: vocabulary words to display
 */
export interface ExportVocabGrid {
  kind: 'vocab-grid';
  columns: number;
  words: string[];
}

/**
 * ExportImageGrid represents a grid of images/icons with labels.
 *
 * Maps to ImageGridBlock with tiles.
 *
 * Fields:
 * - columns: 2 | 3 | 4 columns
 * - tiles: array of grid tiles with label and optional image ID
 */
export interface ImageGridTile {
  label: string;
  imageId?: string;
  builtInIndex?: number;
}

export interface ExportImageGrid {
  kind: 'image-grid';
  columns: 2 | 3 | 4;
  tiles: ImageGridTile[];
}