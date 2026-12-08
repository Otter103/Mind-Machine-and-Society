import React from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Sliders } from 'lucide-react';
import type { PagePolish, StartSide } from '../../types/book';
import { DEFAULT_PAGE_POLISH } from '../../utils/bookValidation';

interface PagePolishDrawerProps {
  polish: PagePolish;
  isOpen: boolean;
  overflowMm: number;
  onToggleOpen: () => void;
  onChange: (next: PagePolish) => void;
}

const START_SIDE_OPTIONS: { value: StartSide; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'left', label: 'Force Left (Verso)' },
  { value: 'right', label: 'Force Right (Recto)' },
];

export const PagePolishDrawer: React.FC<PagePolishDrawerProps> = ({
  polish,
  isOpen,
  overflowMm,
  onToggleOpen,
  onChange,
}) => {
  const update = <K extends keyof PagePolish>(key: K, value: PagePolish[K]) => {
    onChange({ ...polish, [key]: value });
  };

  const hasOverrides =
    polish.fontSizePt !== 0 ||
    polish.lineHeight !== 0 ||
    polish.sectionGapMm !== DEFAULT_PAGE_POLISH.sectionGapMm ||
    polish.clozePaddingPx !== DEFAULT_PAGE_POLISH.clozePaddingPx ||
    polish.startSide !== 'auto';

  return (
    <div className="shrink-0 border-t border-slate-200 bg-slate-50">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-slate-100 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Sliders className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
          <span className="text-xs font-bold text-slate-900">Page Polish</span>
          {hasOverrides && (
            <span className="text-[11px] text-blue-700 font-medium">· Custom overrides</span>
          )}
          {overflowMm > 0 && (
            <span className="text-[11px] text-red-600 font-semibold">
              · Overflow +{overflowMm} mm
            </span>
          )}
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronUp className="w-4 h-4 text-slate-500" />
        )}
      </button>

      {isOpen && (
        <div className="px-4 pb-4 pt-2 border-t border-slate-200 bg-white space-y-3.5">
          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <label htmlFor="polish-font-delta" className="font-medium text-slate-700">
                  Font Size Override
                </label>
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {polish.fontSizePt >= 0 ? `+${polish.fontSizePt.toFixed(1)}` : polish.fontSizePt.toFixed(1)} pt
                </span>
              </div>
              <input
                id="polish-font-delta"
                type="range"
                min={-1.0}
                max={1.0}
                step={0.1}
                value={polish.fontSizePt}
                onChange={(e) => update('fontSizePt', parseFloat(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <label htmlFor="polish-line-delta" className="font-medium text-slate-700">
                  Line Height Override
                </label>
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {polish.lineHeight >= 0 ? `+${polish.lineHeight.toFixed(2)}` : polish.lineHeight.toFixed(2)}
                </span>
              </div>
              <input
                id="polish-line-delta"
                type="range"
                min={-0.2}
                max={0.2}
                step={0.02}
                value={polish.lineHeight}
                onChange={(e) => update('lineHeight', parseFloat(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <label htmlFor="polish-section-gap" className="font-medium text-slate-700">
                  Section Vertical Gap
                </label>
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {polish.sectionGapMm.toFixed(1)} mm
                </span>
              </div>
              <input
                id="polish-section-gap"
                type="range"
                min={2}
                max={10}
                step={0.5}
                value={polish.sectionGapMm}
                onChange={(e) => update('sectionGapMm', parseFloat(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <label htmlFor="polish-cloze-pad" className="font-medium text-slate-700">
                  Cloze Side Padding
                </label>
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {polish.clozePaddingPx} px
                </span>
              </div>
              <input
                id="polish-cloze-pad"
                type="range"
                min={0}
                max={16}
                step={1}
                value={polish.clozePaddingPx}
                onChange={(e) => update('clozePaddingPx', parseInt(e.target.value, 10))}
                className="w-full accent-blue-700"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-medium text-slate-700">Spread Pairing</span>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Spread Pairing">
              {START_SIDE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => update('startSide', opt.value)}
                  aria-pressed={polish.startSide === opt.value}
                  className={`py-1.5 px-2 text-[11px] font-semibold rounded border transition-colors cursor-pointer ${
                    polish.startSide === opt.value
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_PAGE_POLISH })}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              Reset Page Polish
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
