import type {
  ExportDocument,
  ExportHeading,
  ExportParagraph,
  ExportTable,
} from '../exportModel';

export function exportDocumentToMarkdown(
  document: ExportDocument,
): string {
  const lines: string[] = [];

  lines.push(`# ${document.title}`);
  lines.push('');

  for (const unit of document.units) {
    lines.push(`## ${unit.title}`);
    lines.push('');

    for (const page of unit.pages) {
      if (page.title) {
        lines.push(`### ${page.title}`);
        lines.push('');
      }

      for (const element of page.elements) {
        switch (element.kind) {
          case 'heading': {
            const heading = element as ExportHeading;
            lines.push(`#### ${heading.text}`);
            lines.push('');
            break;
          }

          case 'paragraph': {
            const paragraph = element as ExportParagraph;
            lines.push(paragraph.text);
            lines.push('');
            break;
          }

          case 'table': {
            const table = element as ExportTable;

            if (table.headers.length > 0) {
              lines.push(
                `| ${table.headers.join(' | ')} |`
              );

              lines.push(
                `| ${table.headers.map(() => '---').join(' | ')} |`
              );

              for (const row of table.rows) {
                lines.push(`| ${row.join(' | ')} |`);
              }

              lines.push('');
            }

            break;
          }

          default:
            break;
        }
      }
    }
  }

  return lines.join('\n');
}