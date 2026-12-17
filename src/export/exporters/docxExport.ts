import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  BorderStyle,
  ShadingType,
  WidthType,
  VerticalAlign,
  convertInchesToTwip,
  IPageMarginAttributes,
  ImageRun,
} from 'docx';
import {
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
} from '../exportModel';
import { parseClozeSegments } from '../../utils/cloze';
import { parseImageDataUrl, generateMediaFilename, getImageBinaryData, type MediaMap } from '../imageEmbedding';

export type DocxClozeMode = 'student' | 'teacher';

interface DocxRenderContext {
  clozeMode: DocxClozeMode;
  numberingConfigs: Array<{
    reference: string;
    levels: Array<{
      level: number;
      format: 'decimal' | 'bullet';
      text: string;
      alignment: 'left';
    }>;
  }>;
  nextListId: number;
  mediaAssets?: MediaMap;
  mediaRelationships: Map<string, { mediaId: number; filename: string }>;
}

/**
 * Exports an ExportDocument to Microsoft Word DOCX format.
 *
 * Maps semantic elements to Word paragraph and character styles:
 * - Heading levels (1-4) → Heading 1, Heading 2, Heading 3, Heading 4
 * - Paragraph styles (body, instructions, callout) → custom Word styles
 * - Lists (numbered, bulleted, checklist) → native Word list styles
 * - Tables with optional shading and borders
 *
 * Custom paragraph styles:
 * - "BodyText": Normal text with standard formatting
 * - "Instruction": Instructions with slightly larger font
 * - "Callout": Emphasized callout text with background
 *
 * Character formatting (bold, italic, underline) is preserved via TextRun properties.
 * Complex layouts (columns) are flattened into sequential content.
 * Images can be embedded if media assets are provided, otherwise shown as text placeholders.
 * Unsupported content is reported in a diagnostic section.
 *
 * @param doc - Export document to convert
 * @param options - Export options
 * @param options.clozeMode - 'student' (blanks) or 'teacher' (answers), defaults to 'student'
 * @param options.mediaAssets - Map of imageId → {dataUrl, name} for image embedding
 */
export async function exportDocumentToDocx(
  doc: ExportDocument,
  options: { clozeMode?: DocxClozeMode; mediaAssets?: MediaMap } = {},
): Promise<ArrayBuffer> {
  const sections: (Paragraph | Table)[] = [];
  const unsupportedElements: { location: string; reason: string }[] = [];
  const context: DocxRenderContext = {
    clozeMode: options.clozeMode ?? 'student',
    numberingConfigs: [],
    nextListId: 0,
    mediaAssets: options.mediaAssets,
    mediaRelationships: new Map(),
  };

  // Document title as cover-like section
  sections.push(
    new Paragraph({
      children: parseTextWithFormatting(doc.title, context.clozeMode),
      style: 'Heading1',
      spacing: { after: 400 },
    })
  );

  // Process units
  for (const unit of doc.units) {
    // Unit title
    sections.push(
      new Paragraph({
        children: parseTextWithFormatting(unit.title, context.clozeMode),
        style: 'Heading1',
        spacing: { before: 400, after: 200 },
        pageBreakBefore: false,
      })
    );

    // Process pages in unit
    for (const page of unit.pages) {
      // Page title if present
      if (page.title) {
        sections.push(
          new Paragraph({
            children: parseTextWithFormatting(page.title, context.clozeMode),
            style: 'Heading2',
            spacing: { before: 200, after: 100 },
          })
        );
      }

      // Process elements on page
      for (const element of page.elements) {
        const { paragraphs: elemParagraphs, unsupported: elemUnsupported } = elementToDocxParagraphs(
          element,
          `Unit "${unit.title}", Page "${page.title || '(untitled)'}"`,
          context,
        );
        sections.push(...elemParagraphs);
        unsupportedElements.push(...elemUnsupported);
      }
    }
  }

  // Add unsupported content report if any
  if (unsupportedElements.length > 0) {
    sections.push(new Paragraph({ text: '', spacing: { before: 400 } }));
    sections.push(
      new Paragraph({
        text: 'UNSUPPORTED CONTENT REPORT',
        style: 'Heading2',
        spacing: { before: 200, after: 100 },
      })
    );

    sections.push(
      new Paragraph({
        text: `${unsupportedElements.length} unsupported elements encountered during export:`,
        spacing: { after: 100 },
      })
    );

    for (const item of unsupportedElements) {
      sections.push(
        new Paragraph({
          text: `${item.location}: ${item.reason}`,
          spacing: { after: 50 },
          indent: { left: 400 },
        })
      );
    }
  }

  // Create document with custom styles and sections
  const docDefinition = new Document({
    styles: createCustomStyles(),
    numbering: { config: context.numberingConfigs },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1),
            } as IPageMarginAttributes,
          },
        },
        children: sections,
      },
    ],
  });

  // Pack document to binary
  return Packer.toArrayBuffer(docDefinition);
}

/**
 * Create custom Word styles for semantic paragraph types.
 * These styles are essential for proper document structure and navigation in Word.
 */
function createCustomStyles() {
  return {
    paragraphStyles: [
      // Body Text style
      {
        id: 'BodyText',
        name: 'Body Text',
        basedOn: 'Normal',
        next: 'BodyText',
        paragraph: {
          spacing: { after: 100 },
        },
        run: {
          font: 'Calibri',
          size: 22, // 11pt
        },
      },

      // Instruction style
      {
        id: 'Instruction',
        name: 'Instruction',
        basedOn: 'Normal',
        next: 'Instruction',
        paragraph: {
          spacing: { after: 100 },
          indent: { left: 400 },
        },
        run: {
          font: 'Calibri',
          size: 20, // 10pt
        },
      },

      // Callout style
      {
        id: 'Callout',
        name: 'Callout',
        basedOn: 'Normal',
        next: 'Callout',
        paragraph: {
          spacing: { after: 100, before: 100 },
          border: {
            top: {
              color: '4472C4',
              space: 1,
              style: BorderStyle.SINGLE,
              size: 6,
            },
            bottom: {
              color: '4472C4',
              space: 1,
              style: BorderStyle.SINGLE,
              size: 6,
            },
          },
          shading: {
            type: ShadingType.CLEAR,
            color: 'E7E6E6', // Light gray background
          },
        },
        run: {
          font: 'Calibri',
          size: 22,
          italics: true,
        },
      },
    ] as any[],
  };
}

/**
 * Convert a single ExportElement to DOCX paragraph(s).
 * Returns array of Paragraph objects and list of unsupported elements.
 */
function elementToDocxParagraphs(
  element: ExportElement,
  location: string,
  context: DocxRenderContext,
): { paragraphs: (Paragraph | Table)[]; unsupported: Array<{ location: string; reason: string }> } {
  const paragraphs: (Paragraph | Table)[] = [];
  const unsupported: Array<{ location: string; reason: string }> = [];

  switch (element.kind) {
    case 'heading':
      paragraphs.push(...headingToDocx(element as ExportHeading, context.clozeMode));
      break;

    case 'paragraph':
      paragraphs.push(...paragraphToDocx(element as ExportParagraph, context.clozeMode));
      break;

    case 'table':
      paragraphs.push(...tableToDocx(element as ExportTable, context.clozeMode));
      break;

    case 'list':
      paragraphs.push(...listToDocx(element as ExportList, context));
      break;

    case 'dialogue':
      paragraphs.push(...dialogueToDocx(element as ExportDialogue, context.clozeMode));
      break;

    case 'writing-lines':
      paragraphs.push(...writingLinesToDocx(element as ExportWritingLines, context.clozeMode));
      break;

    case 'columns': {
      const nested = columnsToDocx(element as ExportColumns, location, context);
      paragraphs.push(...nested.paragraphs);
      unsupported.push(...nested.unsupported);
      break;
    }

/**
 * Convert a single ExportElement to DOCX paragraph(s) and/or table(s).
 * Returns array of Paragraph/Table objects and list of unsupported elements.
 */
function elementToDocxParagraphs(
  element: ExportElement,
  location: string,
  context: DocxRenderContext,
): { paragraphs: (Paragraph | Table)[]; unsupported: Array<{ location: string; reason: string }> } {
  const paragraphs: (Paragraph | Table)[] = [];
  const unsupported: Array<{ location: string; reason: string }> = [];

  switch (element.kind) {
    case 'heading':
      paragraphs.push(...headingToDocx(element as ExportHeading, context.clozeMode));
      break;

    case 'paragraph':
      paragraphs.push(...paragraphToDocx(element as ExportParagraph, context.clozeMode));
      break;

    case 'table':
      paragraphs.push(...tableToDocx(element as ExportTable, context.clozeMode));
      break;

    case 'list':
      paragraphs.push(...listToDocx(element as ExportList, context));
      break;

    case 'dialogue':
      paragraphs.push(...dialogueToDocx(element as ExportDialogue, context.clozeMode));
      break;

    case 'writing-lines':
      paragraphs.push(...writingLinesToDocx(element as ExportWritingLines, context.clozeMode));
      break;

    case 'columns': {
      const nested = columnsToDocx(element as ExportColumns, location, context);
      paragraphs.push(...nested.paragraphs);
      unsupported.push(...nested.unsupported);
      break;
    }

    case 'vocab-grid':
      paragraphs.push(...vocabGridToDocx(element as ExportVocabGrid, context.clozeMode));
      break;

    case 'image-grid':
      paragraphs.push(...imageGridToDocx(element as ExportImageGrid, context.clozeMode));
      break;

    case 'image':
      paragraphs.push(...imageToDocx(element, context));
      break;

    case 'unsupported':
      unsupported.push({
        location,
        reason: `${(element as ExportUnsupported).blockType}: ${(element as ExportUnsupported).reason}`,
      });
      break;

    case 'debug':
      unsupported.push({
        location,
        reason: 'Debug element (unexpected): ' + (element as any).text,
      });
      break;

    default:
      unsupported.push({
        location,
        reason: 'Unknown element type',
      });
  }

  return { paragraphs, unsupported };
}

    case 'unsupported':
      unsupported.push({
        location,
        reason: `${(element as ExportUnsupported).blockType}: ${(element as ExportUnsupported).reason}`,
      });
      break;

    case 'debug':
      unsupported.push({
        location,
        reason: 'Debug element (unexpected): ' + (element as any).text,
      });
      break;

    default:
      unsupported.push({
        location,
        reason: 'Unknown element type',
      });
  }

  return { paragraphs, unsupported };
}

/**
 * Convert ExportHeading to Paragraph with proper style.
 */
function headingToDocx(heading: ExportHeading, clozeMode: DocxClozeMode): Paragraph[] {
  const styles: Record<number, string> = {
    1: 'Heading1',
    2: 'Heading2',
    3: 'Heading3',
    4: 'Heading4',
  };

  return [
    new Paragraph({
      children: parseTextWithFormatting(heading.text, clozeMode),
      style: heading.wordStyle || styles[heading.level] || 'Heading1',
      spacing: { before: 100, after: 100 },
    }),
  ];
}

/**
 * Convert ExportParagraph to Paragraph with optional style and character formatting.
 * Supports bold, italic, and underline character formatting.
 */
function paragraphToDocx(para: ExportParagraph, clozeMode: DocxClozeMode): Paragraph[] {
  // Map semantic styles to Word styles
  const styleMap: Record<string, string> = {
    body: 'BodyText',
    instructions: 'Instruction',
    callout: 'Callout',
  };

  const wordStyle = para.wordStyle || (para.style && styleMap[para.style]) || 'Normal';

  // Parse simple formatting markers in text: **bold**, *italic*, __underline__
  const children = parseTextWithFormatting(para.text, clozeMode);

  return [
    new Paragraph({
      children: children.length > 0 ? children : [new TextRun(para.text)],
      style: wordStyle,
      indent: para.indent ? { left: 400 } : undefined,
      spacing: { after: 100 },
    }),
  ];
}

/**
 * Parse text with simple formatting markers and return TextRun array.
 * Supports:
 * - **text** for bold
 * - *text* for italic
 * - __text__ for underline
 */
function parseTextWithFormatting(
  text: string,
  clozeMode: DocxClozeMode = 'student',
  runProperties: { bold?: boolean; italics?: boolean } = {},
): TextRun[] {
  const runs: TextRun[] = [];
  for (const segment of parseClozeSegments(text)) {
    if (segment.type === 'cloze') {
      const clozeText = clozeMode === 'student'
        ? '_'.repeat(Math.max(4, Math.min(24, segment.value.length)))
        : segment.value;
      runs.push(new TextRun({
        text: clozeText,
        bold: clozeMode === 'teacher' || runProperties.bold,
        italics: runProperties.italics,
        underline: {},
      }));
    } else {
      runs.push(...parseFormattingMarkers(segment.value, runProperties));
    }
  }
  return runs;
}

function parseFormattingMarkers(
  text: string,
  runProperties: { bold?: boolean; italics?: boolean } = {},
): TextRun[] {
  const runs: TextRun[] = [];

  // Pattern to match formatting: **bold**, *italic*, __underline__
  const formatPattern = /\*\*(.*?)\*\*|\*([^*]+)\*|(?<!_)__(?!_)(.+?)(?<!_)__(?!_)/g;
  let lastIndex = 0;
  let match;

  while ((match = formatPattern.exec(text)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      runs.push(
        new TextRun({
          text: text.substring(lastIndex, match.index),
          bold: runProperties.bold,
          italics: runProperties.italics,
        })
      );
    }

    // Add formatted text
    if (match[1]) {
      // Bold
      runs.push(
        new TextRun({
          text: match[1],
          bold: true,
          italics: runProperties.italics,
        })
      );
    } else if (match[2]) {
      // Italic
      runs.push(
        new TextRun({
          text: match[2],
          bold: runProperties.bold,
          italics: true,
        })
      );
    } else if (match[3]) {
      // Underline
      runs.push(
        new TextRun({
          text: match[3],
          bold: runProperties.bold,
          italics: runProperties.italics,
          underline: {},
        })
      );
    }

    lastIndex = formatPattern.lastIndex;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    runs.push(
      new TextRun({
        text: text.substring(lastIndex),
        bold: runProperties.bold,
        italics: runProperties.italics,
      })
    );
  }

  return runs;
}

/**
 * Convert ExportTable to Word Table.
 */
function tableToDocx(table: ExportTable, clozeMode: DocxClozeMode): (Paragraph | Table)[] {
  // Build table rows
  const rows: TableRow[] = [];

  // Add header row if present
  if ((table.headers && table.headers.length > 0) || table.numbered) {
    const headerCells = [
      ...(table.numbered
        ? [new TableCell({ children: [new Paragraph('#')] })]
        : []),
      ...table.headers.map(
      (header) =>
        new TableCell({
          children: [
            new Paragraph({
              children: parseTextWithFormatting(header, clozeMode, { bold: true }),
            }),
          ],
          shading: table.highlightFirstRow
            ? {
                type: ShadingType.CLEAR,
                color: 'D3D3D3', // Light gray
              }
            : undefined,
          verticalAlign: VerticalAlign.CENTER,
        })
      ),
    ];

    rows.push(new TableRow({ children: headerCells }));
  }

  // Add data rows
  for (let rowIdx = 0; rowIdx < table.rows.length; rowIdx++) {
    const row = table.rows[rowIdx];
    const cells = row.map((cellText, colIdx) => {
      // Check if this is a teacher-only column
      const isTeacherOnly =
        table.teacherOnlyColumns && table.teacherOnlyColumns.includes(colIdx);

      return new TableCell({
        children: [
          new Paragraph({
            children: parseTextWithFormatting(cellText, clozeMode, {
              italics: isTeacherOnly,
            }),
          }),
        ],
        shading: isTeacherOnly
          ? {
              type: ShadingType.CLEAR,
              color: 'F5F5F5', // Very light gray for teacher-only
            }
          : undefined,
      });
    });

    rows.push(new TableRow({
      children: [
        ...(table.numbered
          ? [new TableCell({ children: [new Paragraph(String(rowIdx + 1))] })]
          : []),
        ...cells,
      ],
    }));
  }

  // Create table with borders
  const wordTable = new Table({
    rows,
    width: {
      size: 100,
      type: WidthType.PERCENTAGE,
    },
  });

  return [wordTable, new Paragraph({ text: '', spacing: { after: 100 } })];
}

/**
 * Convert ExportList to Word paragraphs with proper formatting.
 * Uses Word's native bullet/numbering for semantic clarity.
 */
function listToDocx(list: ExportList, context: DocxRenderContext): (Paragraph | Table)[] {
  const result: (Paragraph | Table)[] = [];
  const reference = `export-list-${context.nextListId++}`;
  const isNumbered = list.variant === 'numbered';
  context.numberingConfigs.push({
    reference,
    levels: [{
      level: 0,
      format: isNumbered ? 'decimal' : 'bullet',
      text: isNumbered ? '%1.' : list.variant === 'checklist' ? '☐' : '•',
      alignment: 'left',
    }],
  });

  // Add each list item as a paragraph
  for (const item of list.items) {
    result.push(
      new Paragraph({
        children: parseTextWithFormatting(item, context.clozeMode),
        numbering: { reference, level: 0 },
        indent: { left: 400 },
        spacing: { after: 50 },
      })
    );
  }

  // Add spacing after list
  result.push(new Paragraph({ text: '', spacing: { after: 100 } }));

  // Add blank lines if requested (for workbook layouts)
  if (list.blankLineCount && list.blankLineCount > 0) {
    for (let i = 0; i < list.blankLineCount; i++) {
      result.push(
        new Paragraph({
          text: '_________________________________________________________________',
          spacing: { after: 100 },
        })
      );
    }
  }

  return result;
}

/**
 * Convert ExportDialogue to Word paragraphs with speaker attribution.
 */
function dialogueToDocx(dialogue: ExportDialogue, clozeMode: DocxClozeMode): Paragraph[] {
  const paragraphs: Paragraph[] = [];

  // Add context note if present
  if (dialogue.contextNote) {
    paragraphs.push(
      new Paragraph({
        children: parseTextWithFormatting(dialogue.contextNote, clozeMode, { italics: true }),
        spacing: { after: 100 },
      })
    );
  }

  // Add dialogue lines
  for (const line of dialogue.lines) {
    const children: TextRun[] = [
      ...parseTextWithFormatting(`${line.speaker}:`, clozeMode, { bold: true }),
      new TextRun({ text: ' ' }),
      ...parseTextWithFormatting(line.text, clozeMode),
    ];
    if (line.phonetic) {
      children.push(...parseTextWithFormatting(`\n(${line.phonetic})`, clozeMode, { italics: true }));
    }

    paragraphs.push(
      new Paragraph({
        children,
        spacing: { after: 50 },
        indent: { left: 200 },
      })
    );
  }

  // Add track code if present
  if (dialogue.trackCode) {
    paragraphs.push(
      new Paragraph({
        children: [
          ...parseTextWithFormatting(`[Audio track: ${dialogue.trackCode}]`, clozeMode, { italics: true }),
        ],
        spacing: { after: 100 },
      })
    );
  }

  return paragraphs;
}

/**
 * Convert ExportWritingLines to Word paragraphs with blank lines.
 */
function writingLinesToDocx(
  writingLines: ExportWritingLines,
  clozeMode: DocxClozeMode,
): Paragraph[] {
  const paragraphs: Paragraph[] = [];

  // Add prompt if present
  if (writingLines.prompt) {
    paragraphs.push(
      new Paragraph({
        children: parseTextWithFormatting(writingLines.prompt, clozeMode),
        spacing: { after: 100 },
      })
    );
  }

  // Add blank lines
  for (let i = 0; i < writingLines.count; i++) {
    paragraphs.push(
      new Paragraph({
        text: '_________________________________________________________________',
        spacing: { after: 100 },
      })
    );
  }

  // Add teacher solution if present
  if (writingLines.teacherSolution) {
    paragraphs.push(
      new Paragraph({
        children: [
          ...parseTextWithFormatting(
            '[Teacher solution: ' + writingLines.teacherSolution + ']',
            clozeMode,
            { italics: true },
          ),
        ],
        spacing: { after: 100 },
      })
    );
  }

  return paragraphs;
}

/**
 * Convert ExportColumns to sequential paragraphs.
 * Flattens left/right layout into readable sequence: left content → right content.
 */
function columnsToDocx(
  columns: ExportColumns,
  location: string,
  context: DocxRenderContext,
): { paragraphs: (Paragraph | Table)[]; unsupported: Array<{ location: string; reason: string }> } {
  const paragraphs: (Paragraph | Table)[] = [];
  const unsupported: Array<{ location: string; reason: string }> = [];

  // Add a visual indicator of column layout
  paragraphs.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `[Column layout: ${columns.ratio}]`,
          italics: true,
        }),
      ],
      spacing: { after: 100 },
    })
  );

  // Process left column elements
  if (columns.leftElements && columns.leftElements.length > 0) {
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `[Left column (${columns.ratio.split('-')[0]}%)]`,
            italics: true,
          }),
        ],
        spacing: { before: 100, after: 100 },
      })
    );

    for (const leftElem of columns.leftElements) {
      const { paragraphs: leftParas, unsupported: leftUnsupported } = elementToDocxParagraphs(
        leftElem,
        `${location}, Left column`,
        context,
      );
      paragraphs.push(...leftParas);
      unsupported.push(...leftUnsupported);
    }
  }

  // Process right column elements
  if (columns.rightElements && columns.rightElements.length > 0) {
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `[Right column (${columns.ratio.split('-')[1]}%)]`,
            italics: true,
          }),
        ],
        spacing: { before: 100, after: 100 },
      })
    );

    for (const rightElem of columns.rightElements) {
      const { paragraphs: rightParas, unsupported: rightUnsupported } = elementToDocxParagraphs(
        rightElem,
        `${location}, Right column`,
        context,
      );
      paragraphs.push(...rightParas);
      unsupported.push(...rightUnsupported);
    }
  }

  return { paragraphs, unsupported };
}

/**
 * Convert ExportVocabGrid to Word paragraphs arranged in columns.
 */
function vocabGridToDocx(
  grid: ExportVocabGrid,
  clozeMode: DocxClozeMode,
): (Paragraph | Table)[] {
  // Create a simple table layout for vocabulary grid
  const rawColumns = Number.isFinite(grid.columns) && grid.columns ? grid.columns : 5;
  const colsPerTable = Math.max(2, Math.min(6, Math.floor(rawColumns)));
  const rows: TableRow[] = [];

  for (let i = 0; i < grid.words.length; i += colsPerTable) {
    const rowWords = grid.words.slice(i, i + colsPerTable);
    const cells = rowWords.map(
      (word) =>
        new TableCell({
          children: [new Paragraph({ children: parseTextWithFormatting(word, clozeMode) })],
        })
    );

    // Pad with empty cells if last row is incomplete
    while (cells.length < colsPerTable) {
      cells.push(
        new TableCell({
          children: [new Paragraph('')],
        })
      );
    }

    rows.push(new TableRow({ children: cells }));
  }

  const table = new Table({
    rows,
    width: {
      size: 100,
      type: WidthType.PERCENTAGE,
    },
  });

  return [table, new Paragraph({ text: '', spacing: { after: 100 } })];
}

/**
 * Convert ExportImageGrid to Word paragraphs with placeholders.
 */
function imageGridToDocx(grid: ExportImageGrid, clozeMode: DocxClozeMode): Paragraph[] {
  const paragraphs: Paragraph[] = [];

  paragraphs.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `[Image grid: ${grid.columns} columns]`,
          italics: true,
        }),
      ],
      spacing: { after: 100 },
    })
  );

  for (const tile of grid.tiles) {
    paragraphs.push(
      new Paragraph({
        children: [
          ...parseTextWithFormatting(tile.label, clozeMode),
          ...(tile.imageId ? parseTextWithFormatting(` [image: ${tile.imageId}]`, clozeMode) : []),
        ],
        spacing: { after: 50 },
      })
    );
  }

  return paragraphs;
}

/**
 * Convert ExportImage to Word elements with embedded image if available.
 *
 * If media asset is available:
 * - Embed image in document as ImageRun within a Paragraph
 * - Add caption below if present
 *
 * If media asset is not available:
 * - Show placeholder text
 * - Include caption and altText as fallback
 */
function imageToDocx(image: ExportElement, context: DocxRenderContext): (Paragraph | Table)[] {
  const result: (Paragraph | Table)[] = [];

  // Type guard: check that image is actually an ExportImage
  if (image.kind !== 'image') {
    return result;
  }

  const img = image as ExportImage;
  const imageId = img.customImageId || img.imageId;

  // Try to get media asset
  let mediaAsset = null;
  if (imageId && context.mediaAssets && context.mediaAssets[imageId]) {
    mediaAsset = context.mediaAssets[imageId];
  }

  // Try to embed image
  if (mediaAsset && mediaAsset.dataUrl) {
    const imageBinary = getImageBinaryData(mediaAsset.dataUrl);
    if (imageBinary && imageBinary.data.length > 0) {
      try {
        // 96 pixels per inch at standard screen resolution
        // 4 inches * 96 DPI = 384 pixels
        // 3 inches * 96 DPI = 288 pixels
        const imageRun = new ImageRun({
          data: imageBinary.data,
          type: imageBinary.format === 'png' ? 'png' : 'jpg',
          transformation: {
            width: 384,  // 4 inches at 96 DPI
            height: 288, // 3 inches at 96 DPI
          },
        });

        result.push(
          new Paragraph({
            children: [imageRun],
            spacing: { after: 100 },
          })
        );
      } catch {
        // If ImageRun creation fails, fall through to placeholder
      }
    }
  }

  // If no image embedded, show placeholder
  if (result.length === 0) {
    let imageRef = '[Image';
    if (imageId) {
      imageRef += `: ${imageId}`;
    } else if (mediaAsset && mediaAsset.name) {
      imageRef += `: ${mediaAsset.name}`;
    }
    imageRef += ']';

    result.push(
      new Paragraph({
        children: [
          ...parseTextWithFormatting(imageRef, context.clozeMode, { italics: true }),
        ],
        spacing: { after: 100 },
      })
    );
  }

  // Add caption if present
  if (img.caption) {
    result.push(
      new Paragraph({
        children: [
          ...parseTextWithFormatting('Caption: ' + img.caption, context.clozeMode, { italics: true }),
        ],
        spacing: { after: 100 },
      })
    );
  }

  // Add alt text if present
  if (img.altText) {
    result.push(
      new Paragraph({
        children: [
          ...parseTextWithFormatting('Alt text: ' + img.altText, context.clozeMode, { italics: true }),
        ],
        spacing: { after: 100 },
      })
    );
  }

  return result;
}
