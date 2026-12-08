import type { Book, BookPage, ImposedPage, PageLocation, SpreadPair } from '../types/book';

export interface FlattenedBookEntry {
  page: BookPage;
  location: PageLocation;
  versoHeader: string;
  rectoHeader: string;
}

/**
 * Flattens all units (in order) and back-matter sections into a single ordered print list.
 */
export function flattenBookPages(book: Book): FlattenedBookEntry[] {
  const entries: FlattenedBookEntry[] = [];

  for (const unit of book.units) {
    const unitLabel = `Unit ${unit.unitNumber}: ${unit.title}`;
    unit.pages.forEach((page, pageIndex) => {
      entries.push({
        page,
        location: {
          containerType: 'unit',
          containerId: unit.id,
          containerLabel: unitLabel,
          unitNumber: unit.unitNumber,
          pageIndex,
        },
        versoHeader: `${book.title}  /  ${unitLabel}`,
        rectoHeader: page.runningHeader || page.title,
      });
    });
  }

  for (const section of book.backMatter) {
    section.pages.forEach((page, pageIndex) => {
      entries.push({
        page,
        location: {
          containerType: 'back-matter',
          containerId: section.id,
          containerLabel: section.title,
          pageIndex,
        },
        versoHeader: `${book.title}  /  ${section.title}`,
        rectoHeader: page.runningHeader || page.title,
      });
    });
  }

  return entries;
}

/**
 * Imposes flattened pages into facing-page 2-page spreads (Verso Left = even page number,
 * Recto Right = odd page number), honoring each page's `polish.startSide` ('auto' | 'left' | 'right').
 * Starts at page 2 (Verso) so the opening spread presents a true facing pair immediately.
 */
export function buildFacingSpreads(book: Book, startPageNumber = 2): {
  imposedPages: ImposedPage[];
  spreads: SpreadPair[];
} {
  const entries = flattenBookPages(book);
  const imposedPages: ImposedPage[] = [];
  let currentNumber = startPageNumber;

  const sideForNumber = (num: number): 'left' | 'right' => (num % 2 === 0 ? 'left' : 'right');

  for (const entry of entries) {
    const desiredSide = entry.page.polish.startSide;
    const naturalSide = sideForNumber(currentNumber);

    if (desiredSide !== 'auto' && desiredSide !== naturalSide) {
      imposedPages.push({
        kind: 'blank',
        pageNumber: currentNumber,
        side: naturalSide,
        versoHeader: book.title,
        rectoHeader: '',
      });
      currentNumber += 1;
    }

    imposedPages.push({
      kind: 'page',
      pageNumber: currentNumber,
      side: sideForNumber(currentNumber),
      page: entry.page,
      location: entry.location,
      versoHeader: entry.versoHeader,
      rectoHeader: entry.rectoHeader,
    });
    currentNumber += 1;
  }

  const spreads: SpreadPair[] = [];
  let i = 0;
  let spreadIndex = 0;

  while (i < imposedPages.length) {
    const first = imposedPages[i];
    if (first.side === 'right') {
      spreads.push({ spreadIndex, left: null, right: first });
      i += 1;
    } else {
      const next = imposedPages[i + 1];
      if (next && next.side === 'right') {
        spreads.push({ spreadIndex, left: first, right: next });
        i += 2;
      } else {
        spreads.push({ spreadIndex, left: first, right: null });
        i += 1;
      }
    }
    spreadIndex += 1;
  }

  return { imposedPages, spreads };
}

/**
 * Finds the spread index containing a given page ID.
 */
export function findSpreadIndexForPage(spreads: SpreadPair[], pageId: string): number {
  const idx = spreads.findIndex(
    (s) => s.left?.page?.id === pageId || s.right?.page?.id === pageId,
  );
  return idx >= 0 ? idx : 0;
}
