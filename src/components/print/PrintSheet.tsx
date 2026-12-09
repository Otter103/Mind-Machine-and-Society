import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { EditionMode, ImposedPage, PageSize, VocabItem } from '../../types/book';
import { PageTemplateRenderer } from './PageTemplateRenderer';

interface PrintSheetProps {
  imposed: ImposedPage;
  pageSize: PageSize;
  edition: EditionMode;
  isActive: boolean;
  activeBlockId?: string | null;
  onSelectPage?: (pageId: string) => void;
  onSelectBlock?: (pageId: string, blockId: string) => void;
  onOverflowChange?: (pageId: string, overflowMm: number) => void;
  measureOverflow?: boolean;
  styleVersionKey?: string;
  vocabGlossHeightMm?: number;
  unitVocabBank?: VocabItem[];
}

/**
 * Physical A4 / B5 page sheet with mirrored margins, alternating Verso/Recto running headers,
 * dynamic folio numbering, and live physical-height overflow detection.
 * Contains ZERO inline style="" attributes.
 */
export const PrintSheet: React.FC<PrintSheetProps> = ({
  imposed,
  pageSize,
  edition,
  isActive,
  activeBlockId,
  onSelectPage,
  onSelectBlock,
  onOverflowChange,
  measureOverflow = true,
  styleVersionKey,
  vocabGlossHeightMm,
  unitVocabBank,
}) => {
  const sheetRef = useRef<HTMLElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const [overflowMm, setOverflowMm] = useState(0);

  const checkOverflow = () => {
    if (!measureOverflow || !bodyRef.current || !sheetRef.current || imposed.kind === 'blank') {
      setOverflowMm(0);
      return;
    }

    const bodyEl = bodyRef.current;
    // Measure unscaled layout pixels (scrollHeight vs clientHeight on the flex body area)
    const diffPx = bodyEl.scrollHeight - bodyEl.clientHeight;
    if (diffPx > 2) {
      const sheetHeightPx = sheetRef.current.clientHeight || 1;
      const physicalHeightMm = pageSize === 'A4' ? 297 : 250;
      const mmPerPx = physicalHeightMm / sheetHeightPx;
      const computedMm = Math.max(1, Math.round(diffPx * mmPerPx));
      setOverflowMm(computedMm);
      if (imposed.page) {
        onOverflowChange?.(imposed.page.id, computedMm);
      }
    } else {
      setOverflowMm(0);
      if (imposed.page) {
        onOverflowChange?.(imposed.page.id, 0);
      }
    }
  };

  useLayoutEffect(() => {
    checkOverflow();
    // Re-check after web fonts settle
    const timer = window.setTimeout(checkOverflow, 120);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imposed, pageSize, edition, styleVersionKey]);

  useEffect(() => {
    if (!measureOverflow || !bodyRef.current || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      checkOverflow();
    });
    observer.observe(bodyRef.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measureOverflow, imposed.page?.id, pageSize]);

  const sizeClass = pageSize === 'A4' ? 'tb-sheet--a4' : 'tb-sheet--b5';
  const sideClass = imposed.side === 'left' ? 'tb-sheet--verso' : 'tb-sheet--recto';
  const headerSideClass =
    imposed.side === 'left' ? 'tb-running-header--verso' : 'tb-running-header--recto';
  const footerSideClass =
    imposed.side === 'left' ? 'tb-page-footer--verso' : 'tb-page-footer--recto';

  if (imposed.kind === 'blank' || !imposed.page) {
    return (
      <article
        className={`tb-sheet ${sizeClass} ${sideClass} tb-sheet--blank`}
        aria-label={`Blank ${imposed.side} page ${imposed.pageNumber}`}
      >
        <div className="tb-blank-note">Intentionally Blank (Spread Pairing)</div>
        <footer className={`tb-page-footer ${footerSideClass}`}>
          <span className="tb-page-number">{imposed.pageNumber}</span>
        </footer>
      </article>
    );
  }

  const page = imposed.page;
  const activeClass = isActive ? 'tb-sheet--active' : '';
  const overflowClass = overflowMm > 0 ? 'tb-sheet--overflow' : '';

  return (
    <article
      ref={sheetRef}
      data-page-id={page.id}
      data-testid={`print-sheet-${page.id}`}
      data-overflow={overflowMm > 0 ? 'true' : 'false'}
      className={`tb-sheet ${sizeClass} ${sideClass} ${activeClass} ${overflowClass}`}
      onClick={() => onSelectPage?.(page.id)}
      aria-label={`Page ${imposed.pageNumber} ${imposed.side === 'left' ? 'Verso' : 'Recto'}: ${page.title}`}
    >
      {overflowMm > 0 && (
        <span className="tb-overflow-badge" role="status" data-testid={`overflow-badge-${page.id}`}>
          Overflow +{overflowMm} mm
        </span>
      )}

      <div className={`tb-running-header ${headerSideClass}`}>
        <span>{imposed.side === 'left' ? imposed.versoHeader : imposed.rectoHeader}</span>
      </div>

      <div ref={bodyRef} className="tb-page-body">
        <PageTemplateRenderer
          page={page}
          edition={edition}
          activeBlockId={isActive ? activeBlockId : null}
          onSelectBlock={onSelectBlock}
          vocabGlossHeightMm={vocabGlossHeightMm}
          unitVocabBank={unitVocabBank}
        />
      </div>

      <footer className={`tb-page-footer ${footerSideClass}`}>
        <span className="tb-page-number">{imposed.pageNumber}</span>
      </footer>
    </article>
  );
};
