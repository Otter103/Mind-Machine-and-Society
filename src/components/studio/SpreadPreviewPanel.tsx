import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import type { EditionMode, PageSize, SpreadPair, VocabItem } from '../../types/book';
import { PrintSheet } from '../print/PrintSheet';

interface SpreadPreviewPanelProps {
  spreads: SpreadPair[];
  activeSpreadIndex: number;
  selectedPageId: string | null;
  activeBlockId: string | null;
  pageSize: PageSize;
  edition: EditionMode;
  styleVersionKey: string;
  vocabGlossHeightMm: number;
  unitVocabById: Record<string, VocabItem[]>;
  onChangeSpreadIndex: (index: number) => void;
  onChangePageSize: (size: PageSize) => void;
  onSelectPage: (pageId: string) => void;
  onSelectBlock: (pageId: string, blockId: string) => void;
  onOverflowChange: (pageId: string, overflowMm: number) => void;
}

type ZoomOption = 'fit' | '0.42' | '0.55' | '0.7' | '0.9';

export const SpreadPreviewPanel: React.FC<SpreadPreviewPanelProps> = ({
  spreads,
  activeSpreadIndex,
  selectedPageId,
  activeBlockId,
  pageSize,
  edition,
  styleVersionKey,
  vocabGlossHeightMm,
  unitVocabById,
  onChangeSpreadIndex,
  onChangePageSize,
  onSelectPage,
  onSelectBlock,
  onOverflowChange,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [zoomMode, setZoomMode] = useState<ZoomOption>('fit');
  const [showAllSpreads, setShowAllSpreads] = useState(false);

  // Dynamically compute fit scale and set --preview-scale on :root (zero inline styles)
  useEffect(() => {
    const updateScale = () => {
      if (zoomMode !== 'fit') {
        document.documentElement.style.setProperty('--preview-scale', zoomMode);
        return;
      }
      const container = viewportRef.current;
      if (!container) return;

      // 1mm = 3.7795275591 CSS px
      const spreadWidthPx = (pageSize === 'A4' ? 420 : 352) * 3.7795275591;
      const spreadHeightPx = (pageSize === 'A4' ? 297 : 250) * 3.7795275591;
      const availWidth = Math.max(220, container.clientWidth - 28);
      const availHeight = Math.max(260, container.clientHeight - 68);

      const fitW = availWidth / spreadWidthPx;
      const fitH = availHeight / spreadHeightPx;
      const computed = Math.max(0.16, Math.min(0.85, Math.min(fitW, fitH)));
      document.documentElement.style.setProperty('--preview-scale', computed.toFixed(4));
    };

    updateScale();
    if (!viewportRef.current || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateScale);
    ro.observe(viewportRef.current);
    return () => ro.disconnect();
  }, [zoomMode, pageSize]);

  const safeIndex = Math.min(activeSpreadIndex, Math.max(0, spreads.length - 1));
  const visibleSpreads = showAllSpreads
    ? spreads
    : spreads[safeIndex]
      ? [spreads[safeIndex]]
      : [];

  const frameSizeClass = pageSize === 'A4' ? 'tb-spread-frame--a4' : 'tb-spread-frame--b5';
  const emptySlotClass =
    pageSize === 'A4' ? 'tb-spread-slot-empty--a4' : 'tb-spread-slot-empty--b5';

  const currentSpread = spreads[safeIndex];
  const spreadPagesLabel = currentSpread
    ? [
        currentSpread.left ? `p.${currentSpread.left.pageNumber}` : '—',
        currentSpread.right ? `p.${currentSpread.right.pageNumber}` : '—',
      ].join('–')
    : 'No pages';

  return (
    <section
      aria-label="Live Facing-Page Print Preview"
      className="flex-1 min-w-0 bg-[#E8EAEE] flex flex-col h-full overflow-hidden"
    >
      {/* Preview Toolbar */}
      <div className="min-h-10 shrink-0 bg-white border-b border-slate-200 px-3 py-1 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className="flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200"
            role="group"
            aria-label="Page Size"
          >
            <button
              type="button"
              onClick={() => onChangePageSize('A4')}
              aria-pressed={pageSize === 'A4'}
              className={`px-2 py-0.5 text-[11px] font-semibold rounded cursor-pointer ${
                pageSize === 'A4' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
              }`}
            >
              A4
            </button>
            <button
              type="button"
              onClick={() => onChangePageSize('B5')}
              aria-pressed={pageSize === 'B5'}
              className={`px-2 py-0.5 text-[11px] font-semibold rounded cursor-pointer ${
                pageSize === 'B5' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
              }`}
            >
              B5
            </button>
          </div>

          <span className="hidden lg:inline text-[11px] text-slate-500 font-mono-tabular whitespace-nowrap">
            {pageSize === 'A4' ? '210×297 mm' : '176×250 mm'}
          </span>
        </div>

        {/* Spread Navigation */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safeIndex <= 0}
            onClick={() => {
              setShowAllSpreads(false);
              onChangeSpreadIndex(Math.max(0, safeIndex - 1));
            }}
            aria-label="Previous Spread"
            className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-medium text-slate-700 font-mono-tabular whitespace-nowrap">
            Spread {spreads.length > 0 ? safeIndex + 1 : 0} / {spreads.length} ({spreadPagesLabel})
          </span>
          <button
            type="button"
            disabled={safeIndex >= spreads.length - 1}
            onClick={() => {
              setShowAllSpreads(false);
              onChangeSpreadIndex(Math.min(spreads.length - 1, safeIndex + 1));
            }}
            aria-label="Next Spread"
            className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* View Mode & Zoom */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAllSpreads((prev) => !prev)}
            className={`px-2 py-1 text-[11px] font-semibold rounded border whitespace-nowrap cursor-pointer ${
              showAllSpreads
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {showAllSpreads ? 'Single Spread' : 'All Spreads'}
          </button>

          <div className="flex items-center gap-1">
            <ZoomIn className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <select
              aria-label="Preview Zoom"
              value={zoomMode}
              onChange={(e) => setZoomMode(e.target.value as ZoomOption)}
              className="text-[11px] font-mono-tabular border border-slate-200 rounded px-1.5 py-1 bg-white text-slate-700"
            >
              <option value="fit">Fit</option>
              <option value="0.42">42%</option>
              <option value="0.55">55%</option>
              <option value="0.7">70%</option>
              <option value="0.9">90%</option>
            </select>
          </div>
        </div>
      </div>

      {/* Scrollable Facing-Page Stage */}
      <div ref={viewportRef} className="flex-1 overflow-auto">
        <div className="tb-spread-stage">
          {visibleSpreads.length === 0 ? (
            <div className="mt-16 text-center text-sm text-slate-500">
              No pages in this textbook yet. Click “Add Page” in the left navigation tree to start authoring.
            </div>
          ) : (
            visibleSpreads.map((spread) => (
              <div key={spread.spreadIndex} className="tb-spread-block">
                <div className="flex items-center justify-between w-full max-w-[720px] px-1 text-[11px] font-mono-tabular text-slate-500">
                  <span>
                    Verso (Left) {spread.left ? `· p.${spread.left.pageNumber}` : '· —'}
                  </span>
                  <span>
                    Recto (Right) {spread.right ? `· p.${spread.right.pageNumber}` : '· —'}
                  </span>
                </div>

                <div className={`tb-spread-frame ${frameSizeClass}`}>
                  <div className="tb-spread-pair">
                    {spread.left ? (
                      <PrintSheet
                        imposed={spread.left}
                        pageSize={pageSize}
                        edition={edition}
                        isActive={spread.left.page?.id === selectedPageId}
                        activeBlockId={activeBlockId}
                        onSelectPage={onSelectPage}
                        onSelectBlock={onSelectBlock}
                        onOverflowChange={onOverflowChange}
                        styleVersionKey={styleVersionKey}
                        vocabGlossHeightMm={vocabGlossHeightMm}
                        unitVocabBank={
                          spread.left.location?.containerType === 'unit'
                            ? unitVocabById[spread.left.location.containerId]
                            : undefined
                        }
                      />
                    ) : (
                      <div className={`tb-spread-slot-empty ${emptySlotClass}`}>
                        <span>Inside Cover / Empty Verso</span>
                      </div>
                    )}

                    {spread.right ? (
                      <PrintSheet
                        imposed={spread.right}
                        pageSize={pageSize}
                        edition={edition}
                        isActive={spread.right.page?.id === selectedPageId}
                        activeBlockId={activeBlockId}
                        onSelectPage={onSelectPage}
                        onSelectBlock={onSelectBlock}
                        onOverflowChange={onOverflowChange}
                        styleVersionKey={styleVersionKey}
                        vocabGlossHeightMm={vocabGlossHeightMm}
                        unitVocabBank={
                          spread.right.location?.containerType === 'unit'
                            ? unitVocabById[spread.right.location.containerId]
                            : undefined
                        }
                      />
                    ) : (
                      <div className={`tb-spread-slot-empty ${emptySlotClass}`}>
                        <span>End of Section / Empty Recto</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};
