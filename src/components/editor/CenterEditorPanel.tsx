import React, { useState } from 'react';
import { BookmarkPlus, Check, X } from 'lucide-react';
import type { AudioMetadata, BookPage, Unit } from '../../types/book';
import { ensurePageHasBlocks } from '../../utils/blockMigration';
import { BlockPageEditor } from './BlockPageEditor';
import { PagePolishDrawer } from './PagePolishDrawer';
import { UnitMetaEditor } from './UnitMetaEditor';

interface CenterEditorPanelProps {
  activePage: BookPage | null;
  activePageNumber: number | null;
  activeBlockId: string | null;
  activeUnitForMeta: Unit | null;
  unitAudioMetadata?: AudioMetadata;
  overflowMm: number;
  fullWidth?: boolean;
  onSelectBlock: (blockId: string | null) => void;
  onUpdatePage: (nextPage: BookPage) => void;
  onUpdateUnit: (nextUnit: Unit) => void;
  onSaveBlueprint: (name: string, description: string, page: BookPage) => void;
}

export const CenterEditorPanel: React.FC<CenterEditorPanelProps> = ({
  activePage,
  activePageNumber,
  activeBlockId,
  activeUnitForMeta,
  unitAudioMetadata,
  overflowMm,
  fullWidth = false,
  onSelectBlock,
  onUpdatePage,
  onUpdateUnit,
  onSaveBlueprint,
}) => {
  const [polishOpen, setPolishOpen] = useState(false);
  const [savingBp, setSavingBp] = useState(false);
  const [bpName, setBpName] = useState('');
  const [bpDesc, setBpDesc] = useState('');

  const widthClasses = fullWidth
    ? 'flex-1 min-w-0 bg-white flex flex-col h-full overflow-hidden'
    : 'w-[320px] lg:w-[375px] xl:w-[435px] shrink-0 bg-white border-r border-slate-200 flex flex-col h-full overflow-hidden';

  if (activeUnitForMeta) {
    return (
      <main aria-label="Unit Data Editor" className={widthClasses}>
        <UnitMetaEditor unit={activeUnitForMeta} onChange={onUpdateUnit} />
      </main>
    );
  }

  if (!activePage) {
    return (
      <main
        aria-label="Block Page Editor"
        className={`${widthClasses} items-center justify-center p-8 text-center`}
      >
        <p className="text-sm font-semibold text-slate-700">No Page Selected</p>
        <p className="text-xs text-slate-500 mt-1">
          Select a page from the Book Structure tree or add a new page to start authoring.
        </p>
      </main>
    );
  }

  const normalizedPage = ensurePageHasBlocks(activePage);
  const blocks = normalizedPage.blocks ?? [];

  const handleConfirmBlueprint = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = bpName.trim();
    if (!cleanName) return;
    onSaveBlueprint(cleanName, bpDesc.trim(), normalizedPage);
    setBpName('');
    setBpDesc('');
    setSavingBp(false);
  };

  return (
    <main aria-label="Block Page Editor" className={widthClasses}>
      {/* Top Page Metadata Strip */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 space-y-2 shrink-0">
        <div className="flex items-start justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
            <span className="font-semibold text-slate-800 whitespace-nowrap">Block Editor</span>
            {activePageNumber !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular whitespace-nowrap">
                  Page {activePageNumber} ({activePageNumber % 2 === 0 ? 'Verso' : 'Recto'})
                </span>
              </>
            )}
            {overflowMm > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-red-600 font-semibold font-mono-tabular whitespace-nowrap">
                  Overflow +{overflowMm} mm
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setBpName(activePage.title);
              setBpDesc(`${blocks.length} blocks`);
              setSavingBp((prev) => !prev);
            }}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkPlus className="w-3 h-3" aria-hidden="true" />
            Save Blueprint
          </button>
        </div>

        {savingBp && (
          <form
            onSubmit={handleConfirmBlueprint}
            className="p-2.5 rounded-md border border-blue-200 bg-blue-50/60 space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-blue-900">
                Save Page Layout as Reusable Blueprint
              </span>
              <button
                type="button"
                onClick={() => setSavingBp(false)}
                aria-label="Cancel saving blueprint"
                className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              type="text"
              required
              value={bpName}
              onChange={(e) => setBpName(e.target.value)}
              placeholder="Blueprint name (e.g., Lecture + Fact or Myth)"
              aria-label="Blueprint name"
              className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
            />
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={bpDesc}
                onChange={(e) => setBpDesc(e.target.value)}
                placeholder="Short description (optional)"
                aria-label="Blueprint description"
                className="flex-1 text-xs border border-slate-300 rounded px-2 py-1 bg-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded whitespace-nowrap cursor-pointer"
              >
                <Check className="w-3 h-3" /> Save
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="page-nav-title"
              className="block text-[10px] font-semibold text-slate-500 mb-0.5"
            >
              Navigation Title
            </label>
            <input
              id="page-nav-title"
              type="text"
              value={activePage.title}
              onChange={(e) => onUpdatePage({ ...normalizedPage, title: e.target.value })}
              className="w-full text-xs font-semibold border border-slate-300 rounded px-2 py-1 bg-white text-slate-900"
            />
          </div>
          <div>
            <label
              htmlFor="page-running-header"
              className="block text-[10px] font-semibold text-slate-500 mb-0.5"
            >
              Recto Running Header
            </label>
            <input
              id="page-running-header"
              type="text"
              value={activePage.runningHeader}
              onChange={(e) => onUpdatePage({ ...normalizedPage, runningHeader: e.target.value })}
              className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Scrollable WordPress-Style Block Stack */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3">
        <BlockPageEditor
          pageId={normalizedPage.id}
          blocks={blocks}
          activeBlockId={activeBlockId}
          unitAudioMetadata={unitAudioMetadata}
          onSelectBlock={onSelectBlock}
          onChangeBlocks={(nextBlocks) =>
            onUpdatePage({
              ...normalizedPage,
              blocks: nextBlocks,
            })
          }
        />
      </div>

      {/* Collapsible Per-Page Polish Drawer */}
      <PagePolishDrawer
        polish={activePage.polish}
        isOpen={polishOpen}
        overflowMm={overflowMm}
        onToggleOpen={() => setPolishOpen((prev) => !prev)}
        onChange={(polish) => onUpdatePage({ ...normalizedPage, polish })}
      />
    </main>
  );
};
