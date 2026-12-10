import type { Book } from '../../types/book';
import { buildExportDocument } from '../buildExportDocument';
import { exportDocumentToMarkdown } from './markdownExport';

export function exportBookToMarkdown(book: Book): string {
  const document = buildExportDocument(book);
  return exportDocumentToMarkdown(document);
}