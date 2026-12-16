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
} from '../exportModel';

/**
 * Export textbook document to Markdown format.
 *
 * Renders ExportElements to Markdown with appropriate formatting.
 * Handles all element types, with graceful fallback for unsupported types.
 *
 * Content completeness: unsupported elements are rendered as commented warnings
 * so users can inspect and manually add them to the document.
 */
export function exportDocumentToMarkdown(document: ExportDocument): string {
  const lines: string[] = [`# ${document.title}`, ''];

  for (const unit of document.units) {
    lines.push(`## ${unit.title}`, '');

    for (const page of unit.pages) {
      if (page.title) {
        lines.push(`### ${page.title}`, '');
      }

      renderElements(page.elements, lines);
    }
  }

  return lines.join('\n');
}

function renderElements(elements: ExportElement[], lines: string[]): void {
  for (const element of elements) {
    switch (element.kind) {
      case 'heading': {
        const heading = element as ExportHeading;
        const hashes = '#'.repeat(heading.level + 2);
        lines.push(`${hashes} ${heading.text}`, '');
        break;
      }

      case 'paragraph': {
        const paragraph = element as ExportParagraph;
        const indentPrefix = paragraph.indent ? '  ' : '';
        const stylePrefix = paragraph.style && paragraph.style !== 'body' ? `[${paragraph.style}] ` : '';
        lines.push(`${indentPrefix}${stylePrefix}${paragraph.text}`, '');
        break;
      }

      case 'table': {
        const table = element as ExportTable;
        if (table.headers.length > 0) {
          lines.push(`| ${table.headers.join(' | ')} |`);
          lines.push(`| ${table.headers.map(() => '---').join(' | ')} |`);
          for (const row of table.rows) {
            lines.push(`| ${row.join(' | ')} |`);
          }
          if (table.variant && table.variant !== 'standard') {
            lines.push(`*[Table variant: ${table.variant}]*`);
          }
          lines.push('');
        }
        break;
      }

      case 'list': {
        const list = element as ExportList;
        const isNumbered = list.variant === 'numbered';
        for (let i = 0; i < list.items.length; i++) {
          lines.push(`${isNumbered ? `${i + 1}. ` : '- '}${list.items[i]}`);
        }
        if (list.blankLineCount && list.blankLineCount > 0) {
          lines.push(`*[${list.blankLineCount} blank lines for writing]*`);
        }
        if (list.variant && !['numbered', 'bulleted'].includes(list.variant)) {
          lines.push(`*[List variant: ${list.variant}]*`);
        }
        lines.push('');
        break;
      }

      case 'dialogue': {
        const dialogue = element as ExportDialogue;
        if (dialogue.contextNote) {
          lines.push(`> ${dialogue.contextNote}`, '');
        }
        for (const line of dialogue.lines) {
          const phonetic = line.phonetic ? ` (${line.phonetic})` : '';
          lines.push(`**${line.speaker}:** ${line.text}${phonetic}`);
        }
        if (dialogue.trackCode) {
          lines.push(`*[Audio: ${dialogue.trackCode}]*`);
        }
        lines.push('');
        break;
      }

      case 'writing-lines': {
        const writing = element as ExportWritingLines;
        if (writing.prompt) {
          lines.push(`*${writing.prompt}*`, '');
        }
        for (let i = 0; i < writing.count; i++) {
          lines.push('_____________________________________________');
        }
        if (writing.teacherSolution) {
          lines.push('', `*[Teacher solution: ${writing.teacherSolution}]*`);
        }
        lines.push('');
        break;
      }

      case 'columns': {
        const columns = element as ExportColumns;
        lines.push(`> **[Columns: ${columns.ratio}]**`, '', '**Left column:**', '');
        renderElements(columns.leftElements, lines);
        lines.push('**Right column:**', '');
        renderElements(columns.rightElements, lines);
        lines.push('');
        break;
      }

      case 'vocab-grid': {
        const vocab = element as ExportVocabGrid;
        lines.push(`*[Vocabulary grid: ${vocab.columns} columns]*`);
        for (const word of vocab.words) {
          lines.push(`- ${word}`);
        }
        lines.push('');
        break;
      }

      case 'image-grid': {
        const grid = element as ExportImageGrid;
        lines.push(`*[Image grid: ${grid.columns} columns]*`);
        for (const tile of grid.tiles) {
          lines.push(`- ${tile.label}`);
        }
        lines.push('');
        break;
      }

      case 'image': {
        const image = element as ExportImage;
        lines.push(`![${image.caption || image.altText || 'Image'}](${image.imageId || image.customImageId || 'unknown'})`, '');
        break;
      }

      case 'unsupported': {
        const unsupported = element as ExportUnsupported;
        lines.push(`<!-- UNSUPPORTED: ${unsupported.blockType} - ${unsupported.reason} -->`, '');
        break;
      }

      default:
        break;
    }
  }
}
