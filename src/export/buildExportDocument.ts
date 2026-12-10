import type { ExportDebug } from './exportModel';
import type { Book } from '../types/book';
import type { ExportDocument } from './exportModel';
import type { PageBlock } from '../types/book';
import type {
  ExportParagraph,
  ExportHeading,
  ExportTable,
} from './exportModel';


function extractPageElements(blocks: PageBlock[] = []) {
  return blocks.map((block) => {
    if (block.type === 'text') {
      if (
        block.style === 'unit-banner' ||
        block.style === 'section-heading' ||
        block.style === 'activity-heading'
      ) {
        return {
          kind: 'heading',
          level: 2,
          text: block.text,
        } satisfies ExportHeading;
      }

      return {
        kind: 'paragraph',
        text: block.text,
      } satisfies ExportParagraph;
    }

    if (block.type === 'table') {
      return {
        kind: 'table',
        headers: block.headers,
        rows: block.rows,
      } satisfies ExportTable;
    }

    return {
      kind: 'debug' as const,
      text: block.type,
    };
  });
}

export function buildExportDocument(book: Book): ExportDocument {
  return {
    title: book.title,
    units: book.units.map((unit) => ({
      title: unit.title,
      pages: unit.pages.map((page) => ({
        pageNumber: page.pageNumber,
        title: page.title,
        elements: extractPageElements(page.blocks),
      })),
    })),
  };
}