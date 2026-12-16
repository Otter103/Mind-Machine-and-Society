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
  ExportUnsupported,
  DialogueLine,
} from '../exportModel';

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
 * Images are represented with descriptive placeholders.
 * Unsupported content is reported in a diagnostic section.
 */
export async function exportDocumentToDocx(doc: ExportDocument): Promise<Uint8Array> {
  const sections: (Paragraph | Table)[] = [];
  const unsupportedElements: { location: string; reason: string }[] = [];

  // Document title as cover-like section
  sections.push(
    new Paragraph({
      text: doc.title,
      style: 'Heading1',
      spacing: { after: 400 },
    })
  );

  // Process units
  for (const unit of doc.units) {
    // Unit title
    sections.push(
      new Paragraph({
        text: unit.title,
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
            text: page.title,
            style: 'Heading2',
            spacing: { before: 200, after: 100 },
          })
        );
      }

      // Process elements on page
      for (const element of page.elements) {
        const { paragraphs: elemParagraphs, unsupported: elemUnsupported } = elementToDocxParagraphs(
          element,
          `Unit "${unit.title}", Page "${page.title || '(untitled)'}"`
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
  return Packer.toBuffer(docDefinition);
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
  location: string
): { paragraphs: (Paragraph | Table)[]; unsupported: Array<{ location: string; reason: string }> } {
  const paragraphs: (Paragraph | Table)[] = [];
  const unsupported: Array<{ location: string; reason: string }> = [];

  switch (element.kind) {
    case 'heading':
      paragraphs.push(...headingToDocx(element as ExportHeading));
      break;

    case 'paragraph':
      paragraphs.push(...paragraphToDocx(element as ExportParagraph));
      break;

    case 'table':
      paragraphs.push(...tableToDocx(element as ExportTable));
      break;

    case 'list':
      paragraphs.push(...listToDocx(element as ExportList));
      break;

    case 'dialogue':
      paragraphs.push(...dialogueToDocx(element as ExportDialogue));
      break;

    case 'writing-lines':
      paragraphs.push(...writingLinesToDocx(element as ExportWritingLines));
      break;

    case 'columns':
      paragraphs.push(...columnsToDocx(element as ExportColumns, location));
      break;

    case 'vocab-grid':
      paragraphs.push(...vocabGridToDocx(element as ExportVocabGrid));
      break;

    case 'image-grid':
      paragraphs.push(...imageGridToDocx(element as ExportImageGrid));
      break;

    case 'image':
      paragraphs.push(...imageToDocx(element));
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

/**
 * Convert ExportHeading to Paragraph with proper style.
 */
function headingToDocx(heading: ExportHeading): Paragraph[] {
  const styles: Record<number, string> = {
    1: 'Heading1',
    2: 'Heading2',
    3: 'Heading3',
    4: 'Heading4',
  };

  return [
    new Paragraph({
      text: heading.text,
      style: heading.wordStyle || styles[heading.level] || 'Heading1',
      spacing: { before: 100, after: 100 },
    }),
  ];
}

/**
 * Convert ExportParagraph to Paragraph with optional style and character formatting.
 * Supports bold, italic, and underline character formatting.
 */
function paragraphToDocx(para: ExportParagraph): Paragraph[] {
  // Map semantic styles to Word styles
  const styleMap: Record<string, string> = {
    body: 'BodyText',
    instructions: 'Instruction',
    callout: 'Callout',
  };

  const wordStyle = para.wordStyle || (para.style && styleMap[para.style]) || 'Normal';

  // Parse simple formatting markers in text: **bold**, *italic*, __underline__
  const children = parseTextWithFormatting(para.text);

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
function parseTextWithFormatting(text: string): TextRun[] {
  const runs: TextRun[] = [];
  let remaining = text;

  // Pattern to match formatting: **bold**, *italic*, __underline__
  const formatPattern = /\*\*(.*?)\*\*|\*([^*]+)\*|__(.*?)__/g;
  let lastIndex = 0;
  let match;

  while ((match = formatPattern.exec(remaining)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      runs.push(
        new TextRun({
          text: remaining.substring(lastIndex, match.index),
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
        })
      );
    } else if (match[2]) {
      // Italic
      runs.push(
        new TextRun({
          text: match[2],
          italics: true,
        })
      );
    } else if (match[3]) {
      // Underline
      runs.push(
        new TextRun({
          text: match[3],
          underline: {},
        })
      );
    }

    lastIndex = formatPattern.lastIndex;
  }

  // Add remaining text
  if (lastIndex < remaining.length) {
    runs.push(
      new TextRun({
        text: remaining.substring(lastIndex),
      })
    );
  }

  return runs;
}

/**
 * Convert ExportTable to Word Table.
 */
function tableToDocx(table: ExportTable): (Paragraph | Table)[] {
  // Build table rows
  const rows: TableRow[] = [];

  // Add header row if present
  if (table.headers && table.headers.length > 0) {
    const headerCells = table.headers.map(
      (header) =>
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: header,
                  bold: true,
                }),
              ],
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
    );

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
            children: [
              new TextRun({
                text: cellText,
                italics: isTeacherOnly, // Mark teacher-only cells with italics
              }),
            ],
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

    rows.push(new TableRow({ children: cells }));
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
function listToDocx(list: ExportList): (Paragraph | Table)[] {
  const result: (Paragraph | Table)[] = [];

  // Add each list item as a paragraph
  for (let idx = 0; idx < list.items.length; idx++) {
    const item = list.items[idx];
    const children = parseTextWithFormatting(item);

    // Determine bullet/numbering prefix
    let prefix = '';
    let numId: number | undefined;
    let ilvl: number | undefined;

    if (list.variant === 'numbered') {
      prefix = `${idx + 1}. `;
    } else if (list.variant === 'checklist') {
      prefix = `☐ `;
    } else {
      prefix = `• `;
    }

    result.push(
      new Paragraph({
        children: [new TextRun(prefix), ...children],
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
function dialogueToDocx(dialogue: ExportDialogue): Paragraph[] {
  const paragraphs: Paragraph[] = [];

  // Add context note if present
  if (dialogue.contextNote) {
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: dialogue.contextNote,
            italics: true,
          }),
        ],
        spacing: { after: 100 },
      })
    );
  }

  // Add dialogue lines
  for (const line of dialogue.lines) {
    const speakerRun = new TextRun({
      text: line.speaker + ':',
      bold: true,
    });

    const textRun = new TextRun({
      text: ' ' + line.text,
    });

    // Add phonetic if present
    let children: TextRun[] = [speakerRun, textRun];
    if (line.phonetic) {
      children.push(
        new TextRun({
          text: `\n(${line.phonetic})`,
          italics: true,
        })
      );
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
          new TextRun({
            text: `[Audio track: ${dialogue.trackCode}]`,
            italics: true,
          }),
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
function writingLinesToDocx(writingLines: ExportWritingLines): Paragraph[] {
  const paragraphs: Paragraph[] = [];

  // Add prompt if present
  if (writingLines.prompt) {
    paragraphs.push(
      new Paragraph({
        text: writingLines.prompt,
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
          new TextRun({
            text: '[Teacher solution: ' + writingLines.teacherSolution + ']',
            italics: true,
          }),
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
function columnsToDocx(columns: ExportColumns, location: string): (Paragraph | Table)[] {
  const paragraphs: (Paragraph | Table)[] = [];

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
      const { paragraphs: leftParas } = elementToDocxParagraphs(leftElem, location);
      paragraphs.push(...leftParas);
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
      const { paragraphs: rightParas } = elementToDocxParagraphs(rightElem, location);
      paragraphs.push(...rightParas);
    }
  }

  return paragraphs;
}

/**
 * Convert ExportVocabGrid to Word paragraphs arranged in columns.
 */
function vocabGridToDocx(grid: ExportVocabGrid): (Paragraph | Table)[] {
  // Create a simple table layout for vocabulary grid
  const colsPerTable = grid.columns;
  const rows: TableRow[] = [];

  for (let i = 0; i < grid.words.length; i += colsPerTable) {
    const rowWords = grid.words.slice(i, i + colsPerTable);
    const cells = rowWords.map(
      (word) =>
        new TableCell({
          children: [new Paragraph(word)],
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
function imageGridToDocx(grid: ExportImageGrid): Paragraph[] {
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
        text: `• ${tile.label}${tile.imageId ? ` [image: ${tile.imageId}]` : ''}`,
        spacing: { after: 50 },
      })
    );
  }

  return paragraphs;
}

/**
 * Convert ExportImage to Word paragraph with placeholder.
 */
function imageToDocx(image: ExportElement): Paragraph[] {
  const paragraphs: Paragraph[] = [];

  // Type guard: check that image is actually an ExportImage
  if (image.kind !== 'image') {
    return paragraphs;
  }

  const img = image as any;

  let imageRef = '[Image';
  if (img.imageId) {
    imageRef += `: ${img.imageId}`;
  } else if (img.customImageId) {
    imageRef += `: ${img.customImageId}`;
  }
  imageRef += ']';

  paragraphs.push(
    new Paragraph({
      children: [
        new TextRun({
          text: imageRef,
          italics: true,
        }),
      ],
      spacing: { after: 100 },
    })
  );

  if (img.caption) {
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'Caption: ' + img.caption,
            italics: true,
          }),
        ],
        spacing: { after: 100 },
      })
    );
  }

  if (img.altText) {
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'Alt text: ' + img.altText,
            italics: true,
          }),
        ],
        spacing: { after: 100 },
      })
    );
  }

  return paragraphs;
}
