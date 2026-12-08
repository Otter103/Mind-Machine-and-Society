import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import type { BookStyles, PageSize } from '../../types/book';
import { DEFAULT_BOOK_STYLES, headerTintPercentToHex } from '../../utils/bookValidation';

interface BookStylesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  styles: BookStyles;
  pageSize: PageSize;
  insideMarginMm: number;
  outsideMarginMm: number;
  onStylesChange: (next: BookStyles) => void;
  onLayoutChange: (patch: {
    pageSize?: PageSize;
    insideMarginMm?: number;
    outsideMarginMm?: number;
  }) => void;
}

const FONT_OPTIONS = [
  { label: 'Source Serif 4 (Academic Print Serif)', value: "'Source Serif 4', Georgia, serif" },
  { label: 'Public Sans (Clean Technical Sans)', value: "'Public Sans', system-ui, sans-serif" },
  { label: 'Georgia (Classic Textbook Serif)', value: 'Georgia, serif' },
];

export const BookStylesDrawer: React.FC<BookStylesDrawerProps> = ({
  isOpen,
  onClose,
  styles,
  pageSize,
  insideMarginMm,
  outsideMarginMm,
  onStylesChange,
  onLayoutChange,
}) => {
  if (!isOpen) return null;

  const update = <K extends keyof BookStyles>(key: K, value: BookStyles[K]) => {
    onStylesChange({ ...styles, [key]: value });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/25" role="dialog" aria-modal="true" aria-label="Book Styles">
      <div className="w-full max-w-[380px] bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Book Styles</h2>
            <p className="text-xs text-slate-500">Global CSS custom properties cascading to all pages</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Book Styles"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Typography */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5">
              Typography &amp; Leading
            </h3>

            <div className="space-y-1.5">
              <label htmlFor="book-body-font" className="block text-xs font-medium text-slate-700">
                Body Font Family (--body-font)
              </label>
              <select
                id="book-body-font"
                value={styles.bodyFont}
                onChange={(e) => update('bodyFont', e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {FONT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-base-font-size" className="font-medium text-slate-700">
                  Base Font Size
                </label>
                <span className="font-mono-tabular text-slate-900 font-semibold">
                  {styles.baseFontSizePt.toFixed(2)} pt
                </span>
              </div>
              <input
                id="slider-base-font-size"
                type="range"
                min={8.5}
                max={11.5}
                step={0.25}
                value={styles.baseFontSizePt}
                onChange={(e) => update('baseFontSizePt', parseFloat(e.target.value))}
                className="w-full accent-blue-700"
              />
              <div className="flex justify-between text-[11px] font-mono-tabular text-slate-400">
                <span>8.5 pt</span>
                <span>11.5 pt</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-line-height" className="font-medium text-slate-700">
                  Line Height / Leading
                </label>
                <span className="font-mono-tabular text-slate-900 font-semibold">
                  {styles.lineHeight.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-line-height"
                type="range"
                min={1.2}
                max={1.6}
                step={0.02}
                value={styles.lineHeight}
                onChange={(e) => update('lineHeight', parseFloat(e.target.value))}
                className="w-full accent-blue-700"
              />
              <div className="flex justify-between text-[11px] font-mono-tabular text-slate-400">
                <span>1.20</span>
                <span>1.60</span>
              </div>
            </div>
          </section>

          {/* Tables & Shading */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5">
              Tables &amp; Grayscale Shading
            </h3>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-table-padding" className="font-medium text-slate-700">
                  Table Cell Vertical Padding
                </label>
                <span className="font-mono-tabular text-slate-900 font-semibold">
                  {styles.tableCellPaddingPx} px
                </span>
              </div>
              <input
                id="slider-table-padding"
                type="range"
                min={4}
                max={14}
                step={1}
                value={styles.tableCellPaddingPx}
                onChange={(e) => update('tableCellPaddingPx', parseInt(e.target.value, 10))}
                className="w-full accent-blue-700"
              />
              <div className="flex justify-between text-[11px] font-mono-tabular text-slate-400">
                <span>4 px (tight)</span>
                <span>14 px (handwriting)</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-header-tint" className="font-medium text-slate-700">
                  Table Header Tint
                </label>
                <span className="font-mono-tabular text-slate-900 font-semibold">
                  {styles.headerTintPct}% gray ({headerTintPercentToHex(styles.headerTintPct)})
                </span>
              </div>
              <input
                id="slider-header-tint"
                type="range"
                min={0}
                max={15}
                step={1}
                value={styles.headerTintPct}
                onChange={(e) => update('headerTintPct', parseInt(e.target.value, 10))}
                className="w-full accent-blue-700"
              />
              <div className="flex justify-between text-[11px] font-mono-tabular text-slate-400">
                <span>0% white</span>
                <span>15% gray</span>
              </div>
            </div>
          </section>

          {/* Cloze Blanks */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5">
              Cloze Blanks (@@word@@)
            </h3>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-cloze-width" className="font-medium text-slate-700">
                  Cloze Blank Minimum Width
                </label>
                <span className="font-mono-tabular text-slate-900 font-semibold">
                  {styles.clozeMinWidthPx} px
                </span>
              </div>
              <input
                id="slider-cloze-width"
                type="range"
                min={30}
                max={90}
                step={2}
                value={styles.clozeMinWidthPx}
                onChange={(e) => update('clozeMinWidthPx', parseInt(e.target.value, 10))}
                className="w-full accent-blue-700"
              />
              <div className="flex justify-between text-[11px] font-mono-tabular text-slate-400">
                <span>30 px</span>
                <span>90 px</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-cloze-stroke" className="font-medium text-slate-700">
                  Underline Stroke Thickness
                </label>
                <span className="font-mono-tabular text-slate-900 font-semibold">
                  {styles.clozeStrokePx.toFixed(2)} px
                </span>
              </div>
              <input
                id="slider-cloze-stroke"
                type="range"
                min={1}
                max={2}
                step={0.25}
                value={styles.clozeStrokePx}
                onChange={(e) => update('clozeStrokePx', parseFloat(e.target.value))}
                className="w-full accent-blue-700"
              />
              <div className="flex justify-between text-[11px] font-mono-tabular text-slate-400">
                <span>1.0 px</span>
                <span>2.0 px</span>
              </div>
            </div>
          </section>

          {/* Trim Size & Mirrored Margins */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5">
              Trim Size &amp; Mirrored Margins
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onLayoutChange({ pageSize: 'A4' })}
                className={`py-2 px-3 text-xs font-semibold rounded-md border cursor-pointer ${
                  pageSize === 'A4'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                A4 (210 × 297 mm)
              </button>
              <button
                type="button"
                onClick={() => onLayoutChange({ pageSize: 'B5' })}
                className={`py-2 px-3 text-xs font-semibold rounded-md border cursor-pointer ${
                  pageSize === 'B5'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                B5 (176 × 250 mm)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="inside-margin-mm" className="block text-xs font-medium text-slate-700">
                  Inside Gutter (mm)
                </label>
                <input
                  id="inside-margin-mm"
                  type="number"
                  min={10}
                  max={35}
                  value={insideMarginMm}
                  onChange={(e) =>
                    onLayoutChange({ insideMarginMm: Math.max(10, Math.min(35, Number(e.target.value) || 20)) })
                  }
                  className="w-full text-xs font-mono-tabular border border-slate-300 rounded-md px-2.5 py-1.5"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="outside-margin-mm" className="block text-xs font-medium text-slate-700">
                  Outside Trim (mm)
                </label>
                <input
                  id="outside-margin-mm"
                  type="number"
                  min={8}
                  max={30}
                  value={outsideMarginMm}
                  onChange={(e) =>
                    onLayoutChange({ outsideMarginMm: Math.max(8, Math.min(30, Number(e.target.value) || 15)) })
                  }
                  className="w-full text-xs font-mono-tabular border border-slate-300 rounded-md px-2.5 py-1.5"
                />
              </div>
            </div>
          </section>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-between bg-slate-50">
          <button
            type="button"
            onClick={() => onStylesChange({ ...DEFAULT_BOOK_STYLES })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
