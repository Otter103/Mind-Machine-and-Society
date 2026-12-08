import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  AudioMetadata,
  BookPage,
  DescribeItContent,
  GenericActivityContent,
  ListeningScriptContent,
  ReadingContent,
  Unit,
} from '../../types/book';
import { DescribeItEditor } from './DescribeItEditor';
import { ListeningScriptEditor } from './ListeningScriptEditor';
import { PagePolishDrawer } from './PagePolishDrawer';
import { ReadingEditor } from './ReadingEditor';
import { UnitMetaEditor } from './UnitMetaEditor';

interface CenterEditorPanelProps {
  activePage: BookPage | null;
  activePageNumber: number | null;
  activeUnitForMeta: Unit | null;
  unitAudioMetadata?: AudioMetadata;
  overflowMm: number;
  fullWidth?: boolean;
  onUpdatePage: (nextPage: BookPage) => void;
  onUpdateUnit: (nextUnit: Unit) => void;
}

export const CenterEditorPanel: React.FC<CenterEditorPanelProps> = ({
  activePage,
  activePageNumber,
  activeUnitForMeta,
  unitAudioMetadata,
  overflowMm,
  fullWidth = false,
  onUpdatePage,
  onUpdateUnit,
}) => {
  const [polishOpen, setPolishOpen] = useState(false);

  const widthClasses = fullWidth
    ? 'flex-1 min-w-0 bg-white flex flex-col h-full overflow-hidden'
    : 'w-[310px] lg:w-[360px] xl:w-[420px] shrink-0 bg-white border-r border-slate-200 flex flex-col h-full overflow-hidden';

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
        aria-label="Structured Page Editor"
        className={`${widthClasses} items-center justify-center p-8 text-center`}
      >
        <p className="text-sm font-semibold text-slate-700">No Page Selected</p>
        <p className="text-xs text-slate-500 mt-1">
          Select a page from the Book Structure tree or add a new page to start authoring.
        </p>
      </main>
    );
  }

  const renderGenericEditor = (content: GenericActivityContent) => {
    const updateBlock = (idx: number, field: 'heading' | 'body', value: string) => {
      const nextBlocks = content.blocks.map((b, i) =>
        i === idx ? { ...b, [field]: value } : b,
      );
      onUpdatePage({ ...activePage, content: { ...content, blocks: nextBlocks } });
    };

    const addBlock = () => {
      onUpdatePage({
        ...activePage,
        content: {
          ...content,
          blocks: [
            ...content.blocks,
            {
              id: `blk-${Date.now().toString(36)}`,
              heading: `Part ${String.fromCharCode(65 + content.blocks.length)}`,
              body: 'Write activity prompt here.',
            },
          ],
        },
      });
    };

    const removeBlock = (idx: number) => {
      onUpdatePage({
        ...activePage,
        content: {
          ...content,
          blocks: content.blocks.filter((_, i) => i !== idx),
        },
      });
    };

    return (
      <div className="space-y-4">
        <div className="space-y-2.5">
          <div>
            <label htmlFor="gen-unit-label" className="block text-[11px] font-medium text-slate-600 mb-1">
              Unit / Section Kicker
            </label>
            <input
              id="gen-unit-label"
              type="text"
              value={content.unitLabel}
              onChange={(e) =>
                onUpdatePage({ ...activePage, content: { ...content, unitLabel: e.target.value } })
              }
              className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>
          <div>
            <label htmlFor="gen-title" className="block text-[11px] font-medium text-slate-600 mb-1">
              Activity Heading
            </label>
            <input
              id="gen-title"
              type="text"
              value={content.activityTitle}
              onChange={(e) =>
                onUpdatePage({
                  ...activePage,
                  content: { ...content, activityTitle: e.target.value },
                })
              }
              className="w-full text-xs font-medium border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>
          <div>
            <label htmlFor="gen-inst" className="block text-[11px] font-medium text-slate-600 mb-1">
              Instruction
            </label>
            <input
              id="gen-inst"
              type="text"
              value={content.instruction}
              onChange={(e) =>
                onUpdatePage({
                  ...activePage,
                  content: { ...content, instruction: e.target.value },
                })
              }
              className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1">
            <span className="text-xs font-bold text-slate-900">Content Sections</span>
            <button
              type="button"
              onClick={addBlock}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Section
            </button>
          </div>
          {content.blocks.map((blk, idx) => (
            <div key={blk.id} className="bg-slate-50 border border-slate-200 rounded-md p-2.5 space-y-1.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={blk.heading}
                  onChange={(e) => updateBlock(idx, 'heading', e.target.value)}
                  className="flex-1 text-xs font-semibold border border-slate-300 rounded px-2 py-1 bg-white"
                />
                <button
                  type="button"
                  onClick={() => removeBlock(idx)}
                  aria-label={`Remove section ${blk.heading}`}
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={3}
                value={blk.body}
                onChange={(e) => updateBlock(idx, 'body', e.target.value)}
                className="w-full text-xs border border-slate-300 rounded px-2 py-1.5 bg-white"
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <main aria-label="Structured Page Editor" className={widthClasses}>
      {/* Top Page Metadata Strip */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            Template: <strong className="text-slate-800">{activePage.templateType}</strong>
            {activePageNumber !== null && (
              <>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-tabular">
                  Page {activePageNumber} ({activePageNumber % 2 === 0 ? 'Verso' : 'Recto'})
                </span>
              </>
            )}
          </span>
          {overflowMm > 0 && (
            <span className="text-red-600 font-semibold font-mono-tabular">
              Overflow +{overflowMm} mm
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="page-nav-title" className="block text-[10px] font-semibold text-slate-500 mb-0.5">
              Navigation Title
            </label>
            <input
              id="page-nav-title"
              type="text"
              value={activePage.title}
              onChange={(e) => onUpdatePage({ ...activePage, title: e.target.value })}
              className="w-full text-xs font-semibold border border-slate-300 rounded px-2 py-1 bg-white text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="page-running-header" className="block text-[10px] font-semibold text-slate-500 mb-0.5">
              Recto Running Header
            </label>
            <input
              id="page-running-header"
              type="text"
              value={activePage.runningHeader}
              onChange={(e) => onUpdatePage({ ...activePage, runningHeader: e.target.value })}
              className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Scrollable Structured Form */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {activePage.templateType === 'reading' && (
          <ReadingEditor
            content={activePage.content as ReadingContent}
            onChange={(content) => onUpdatePage({ ...activePage, content })}
          />
        )}

        {activePage.templateType === 'listening-script' && (
          <ListeningScriptEditor
            content={activePage.content as ListeningScriptContent}
            audioMetadata={unitAudioMetadata}
            onChange={(content) => onUpdatePage({ ...activePage, content })}
          />
        )}

        {activePage.templateType === 'describe-it' && (
          <DescribeItEditor
            content={activePage.content as DescribeItContent}
            onChange={(content) => onUpdatePage({ ...activePage, content })}
          />
        )}

        {activePage.templateType !== 'reading' &&
          activePage.templateType !== 'listening-script' &&
          activePage.templateType !== 'describe-it' &&
          renderGenericEditor(activePage.content as GenericActivityContent)}
      </div>

      {/* Collapsible Per-Page Polish Drawer */}
      <PagePolishDrawer
        polish={activePage.polish}
        isOpen={polishOpen}
        overflowMm={overflowMm}
        onToggleOpen={() => setPolishOpen((prev) => !prev)}
        onChange={(polish) => onUpdatePage({ ...activePage, polish })}
      />
    </main>
  );
};
