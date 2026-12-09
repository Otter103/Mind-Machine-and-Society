import type { Book, BookStyles, PageBlueprint, PageBlock, PagePolish } from '../types/book';
import { ensureBookHasBlocks } from './blockMigration';

export const DEFAULT_BOOK_STYLES: BookStyles = {
  bodyFont: "'Source Serif 4', Georgia, serif",
  baseFontSizePt: 9.5,
  lineHeight: 1.34,
  tableCellPaddingPx: 5,
  headerTintPct: 8,
  clozeMinWidthPx: 52,
  clozeStrokePx: 1.25,
  vocabGlossHeightMm: 4,
  vocabGlossGuide: 'dotted',
  sectionHeadingPt: 12,
  activityHeadingPt: 10.5,
  activitySubheadingPt: 9.5,
  activitySubsubheadingPt: 9,
  instructionFontPt: 9,
  writingRowHeightMm: 10,
};

export const DEFAULT_PAGE_POLISH: PagePolish = {
  fontSizePt: 0,
  lineHeight: 0,
  sectionGapMm: 3,
  clozePaddingPx: 4,
  startSide: 'auto',
};

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Sanitizes and clamps BookStyles to enforce blueprint & Firestore rule constraints.
 */
export function sanitizeBookStyles(raw: Partial<BookStyles> | undefined): BookStyles {
  return {
    bodyFont:
      typeof raw?.bodyFont === 'string' && raw.bodyFont.trim().length > 0
        ? raw.bodyFont.trim().slice(0, 120)
        : DEFAULT_BOOK_STYLES.bodyFont,
    baseFontSizePt: clamp(Number(raw?.baseFontSizePt ?? DEFAULT_BOOK_STYLES.baseFontSizePt), 8.5, 11.5),
    lineHeight: clamp(Number(raw?.lineHeight ?? DEFAULT_BOOK_STYLES.lineHeight), 1.2, 1.6),
    tableCellPaddingPx: clamp(
      Number(raw?.tableCellPaddingPx ?? DEFAULT_BOOK_STYLES.tableCellPaddingPx),
      4,
      14,
    ),
    headerTintPct: clamp(Number(raw?.headerTintPct ?? DEFAULT_BOOK_STYLES.headerTintPct), 0, 15),
    clozeMinWidthPx: clamp(
      Number(raw?.clozeMinWidthPx ?? DEFAULT_BOOK_STYLES.clozeMinWidthPx),
      30,
      90,
    ),
    clozeStrokePx: clamp(Number(raw?.clozeStrokePx ?? DEFAULT_BOOK_STYLES.clozeStrokePx), 1, 2),
    vocabGlossHeightMm: clamp(
      Number(raw?.vocabGlossHeightMm ?? DEFAULT_BOOK_STYLES.vocabGlossHeightMm),
      0,
      10,
    ),
    vocabGlossGuide: raw?.vocabGlossGuide === 'none' ? 'none' : 'dotted',
    sectionHeadingPt: clamp(
      Number(raw?.sectionHeadingPt ?? DEFAULT_BOOK_STYLES.sectionHeadingPt),
      10,
      16,
    ),
    activityHeadingPt: clamp(
      Number(raw?.activityHeadingPt ?? DEFAULT_BOOK_STYLES.activityHeadingPt),
      9,
      15,
    ),
    activitySubheadingPt: clamp(
      Number(raw?.activitySubheadingPt ?? DEFAULT_BOOK_STYLES.activitySubheadingPt),
      8.5,
      13,
    ),
    activitySubsubheadingPt: clamp(
      Number(raw?.activitySubsubheadingPt ?? DEFAULT_BOOK_STYLES.activitySubsubheadingPt),
      8,
      12,
    ),
    instructionFontPt: clamp(
      Number(raw?.instructionFontPt ?? DEFAULT_BOOK_STYLES.instructionFontPt),
      8,
      11.5,
    ),
    writingRowHeightMm: clamp(
      Number(raw?.writingRowHeightMm ?? DEFAULT_BOOK_STYLES.writingRowHeightMm),
      6,
      18,
    ),
  };
}

export function sanitizePagePolish(raw: Partial<PagePolish> | undefined): PagePolish {
  const side = raw?.startSide;
  return {
    fontSizePt: clamp(Number(raw?.fontSizePt ?? 0), -1.0, 1.0),
    lineHeight: clamp(Number(raw?.lineHeight ?? 0), -0.2, 0.2),
    sectionGapMm: clamp(Number(raw?.sectionGapMm ?? 4.5), 2, 10),
    clozePaddingPx: clamp(Number(raw?.clozePaddingPx ?? 4), 0, 16),
    startSide: side === 'left' || side === 'right' || side === 'auto' ? side : 'auto',
  };
}

export interface ValidationResult {
  ok: boolean;
  book?: Book;
  error?: string;
}

/**
 * Validates and normalizes an imported or loaded JSON textbook payload.
 */
export function validateBookJson(input: unknown): ValidationResult {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'JSON root must be an object.' };
  }

  const candidate = input as Record<string, unknown>;
  if (typeof candidate.title !== 'string' || candidate.title.trim().length === 0) {
    return { ok: false, error: 'Book JSON is missing a valid "title" string.' };
  }

  if (!Array.isArray(candidate.units)) {
    return { ok: false, error: 'Book JSON must contain a "units" array.' };
  }

  const pageSize = candidate.pageSize === 'B5' ? 'B5' : 'A4';
  const units = candidate.units.slice(0, 20).map((u, idx) => {
    const unitObj = (u && typeof u === 'object' ? u : {}) as Record<string, unknown>;
    const rawPages = Array.isArray(unitObj.pages) ? unitObj.pages : [];
    return {
      id: typeof unitObj.id === 'string' && unitObj.id.trim() ? unitObj.id.trim() : `unit-${idx + 1}`,
      unitNumber: typeof unitObj.unitNumber === 'number' ? unitObj.unitNumber : idx + 1,
      title: typeof unitObj.title === 'string' && unitObj.title.trim() ? unitObj.title.trim() : `Unit ${idx + 1}`,
      vocabBank: Array.isArray(unitObj.vocabBank) ? unitObj.vocabBank : [],
      audioMetadata:
        unitObj.audioMetadata && typeof unitObj.audioMetadata === 'object'
          ? {
              lecturerVoice: String((unitObj.audioMetadata as Record<string, unknown>).lecturerVoice || 'Charon'),
              davidVoice: String((unitObj.audioMetadata as Record<string, unknown>).davidVoice || 'Puck'),
              sarahVoice: String((unitObj.audioMetadata as Record<string, unknown>).sarahVoice || 'Kore'),
            }
          : { lecturerVoice: 'Charon', davidVoice: 'Puck', sarahVoice: 'Kore' },
      giftQuestions: Array.isArray(unitObj.giftQuestions) ? unitObj.giftQuestions : [],
      pages: rawPages.map((p, pIdx) => {
        const pageObj = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
        return {
          id: typeof pageObj.id === 'string' && pageObj.id.trim() ? pageObj.id.trim() : `u${idx + 1}-p${pIdx + 1}`,
          title: typeof pageObj.title === 'string' && pageObj.title.trim() ? pageObj.title.trim() : `Page ${pIdx + 1}`,
          subSection: pageObj.subSection === 'B' ? 'B' : 'A',
          templateType: (pageObj.templateType as Book['units'][0]['pages'][0]['templateType']) || 'block-page',
          runningHeader: typeof pageObj.runningHeader === 'string' ? pageObj.runningHeader : '',
          polish: sanitizePagePolish(pageObj.polish as Partial<PagePolish>),
          ...(Array.isArray(pageObj.blocks) ? { blocks: pageObj.blocks as PageBlock[] } : {}),
          ...(pageObj.content && typeof pageObj.content === 'object'
            ? { content: pageObj.content as Book['units'][0]['pages'][0]['content'] }
            : {}),
        };
      }),
    };
  });

  const rawBackMatter = Array.isArray(candidate.backMatter) ? candidate.backMatter : [];
  const backMatter = rawBackMatter.slice(0, 10).map((bm, idx) => {
    const bmObj = (bm && typeof bm === 'object' ? bm : {}) as Record<string, unknown>;
    const rawPages = Array.isArray(bmObj.pages) ? bmObj.pages : [];
    const category =
      bmObj.category === 'student-b' ||
      bmObj.category === 'listening-scripts' ||
      bmObj.category === 'review-quizzes'
        ? bmObj.category
        : 'listening-scripts';

    return {
      id: typeof bmObj.id === 'string' && bmObj.id.trim() ? bmObj.id.trim() : `bm-${idx + 1}`,
      title: typeof bmObj.title === 'string' && bmObj.title.trim() ? bmObj.title.trim() : 'Back Matter',
      category,
      pages: rawPages.map((p, pIdx) => {
        const pageObj = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
        return {
          id: typeof pageObj.id === 'string' && pageObj.id.trim() ? pageObj.id.trim() : `bm${idx + 1}-p${pIdx + 1}`,
          title: typeof pageObj.title === 'string' && pageObj.title.trim() ? pageObj.title.trim() : `Page ${pIdx + 1}`,
          templateType: (pageObj.templateType as Book['units'][0]['pages'][0]['templateType']) || 'block-page',
          runningHeader: typeof pageObj.runningHeader === 'string' ? pageObj.runningHeader : '',
          polish: sanitizePagePolish(pageObj.polish as Partial<PagePolish>),
          ...(Array.isArray(pageObj.blocks) ? { blocks: pageObj.blocks as PageBlock[] } : {}),
          ...(pageObj.content && typeof pageObj.content === 'object'
            ? { content: pageObj.content as Book['units'][0]['pages'][0]['content'] }
            : {}),
        };
      }),
    };
  });

  const rawBlueprints = Array.isArray(candidate.blueprints) ? candidate.blueprints : [];
  const blueprints: PageBlueprint[] = rawBlueprints
    .slice(0, 30)
    .filter((bp): bp is Record<string, unknown> => Boolean(bp && typeof bp === 'object'))
    .map((bp, idx) => ({
      id: typeof bp.id === 'string' && bp.id.trim() ? bp.id.trim() : `bp-${idx + 1}`,
      name: typeof bp.name === 'string' && bp.name.trim() ? bp.name.trim().slice(0, 120) : `Blueprint ${idx + 1}`,
      description: typeof bp.description === 'string' ? bp.description.trim().slice(0, 240) : '',
      subSection: bp.subSection === 'B' ? 'B' : bp.subSection === 'A' ? 'A' : undefined,
      blocks: Array.isArray(bp.blocks) ? (bp.blocks as PageBlock[]) : [],
    }));

  const normalized: Book = ensureBookHasBlocks({
    id:
      typeof candidate.id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(candidate.id)
        ? candidate.id
        : 'mind-machine-society-main',
    schemaVersion: typeof candidate.schemaVersion === 'number' ? clamp(candidate.schemaVersion, 1, 100) : 3,
    title: candidate.title.trim().slice(0, 200),
    subtitle: typeof candidate.subtitle === 'string' ? candidate.subtitle.trim().slice(0, 300) : '',
    pageSize,
    insideMarginMm: clamp(Number(candidate.insideMarginMm ?? 20), 5, 45),
    outsideMarginMm: clamp(Number(candidate.outsideMarginMm ?? 15), 5, 45),
    styles: sanitizeBookStyles(candidate.styles as Partial<BookStyles>),
    units: units as Book['units'],
    backMatter: backMatter as Book['backMatter'],
    blueprints,
  });

  return { ok: true, book: normalized };
}

/**
 * Generates CSS Custom Property tint hex string for header shading (0% = #ffffff, 15% = #d9d9d9).
 */
export function headerTintPercentToHex(pct: number): string {
  const clamped = clamp(pct, 0, 15);
  const channel = Math.round(255 * (1 - clamped / 100));
  const hex = channel.toString(16).padStart(2, '0');
  return `#${hex}${hex}${hex}`;
}
