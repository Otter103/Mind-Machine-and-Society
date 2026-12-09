import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Copy,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import type { AudioMetadata, PageBlock } from '../../types/book';
import {
  createDefaultBlock,
  duplicateBlockAt,
  insertBlockAt,
  moveBlock,
} from '../../utils/blockMigration';
import { BlockInserter } from './BlockInserter';
import { BlockItemEditor, describeBlock } from './BlockItemEditors';

interface BlockPageEditorProps {
  pageId: string;
  blocks: PageBlock[];
  activeBlockId: string | null;
  unitAudioMetadata?: AudioMetadata;
  onSelectBlock: (blockId: string | null) => void;
  onChangeBlocks: (nextBlocks: PageBlock[]) => void;
}

export const BlockPageEditor: React.FC<BlockPageEditorProps> = ({
  pageId,
  blocks,
  activeBlockId,
  unitAudioMetadata,
  onSelectBlock,
  onChangeBlocks,
}) => {
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [inserterAtIndex, setInserterAtIndex] = useState<number | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Reset inserter popover when switching pages
  useEffect(() => {
    setInserterAtIndex(null);
  }, [pageId]);

  // Smoothly scroll focused block into view & auto-expand when clicked on print sheet
  useEffect(() => {
    if (!activeBlockId) return;
    setCollapsedIds((prev) => (prev[activeBlockId] ? { ...prev, [activeBlockId]: false } : prev));
    const el = cardRefs.current[activeBlockId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeBlockId]);

  const allCollapsed = blocks.length > 0 && blocks.every((b) => collapsedIds[b.id]);

  const toggleCollapseAll = () => {
    if (allCollapsed) {
      setCollapsedIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const b of blocks) next[b.id] = true;
      setCollapsedIds(next);
    }
  };

  const handleInsert = (type: PageBlock['type'], preset: string | undefined, index?: number) => {
    const fresh = createDefaultBlock(type, preset);
    const next = insertBlockAt(blocks, fresh, index);
    onChangeBlocks(next);
    onSelectBlock(fresh.id);
    setCollapsedIds((prev) => ({ ...prev, [fresh.id]: false }));
  };

  const handleMove = (from: number, to: number) => {
    const next = moveBlock(blocks, from, to);
    onChangeBlocks(next);
  };

  const handleDuplicate = (index: number) => {
    const { blocks: next, newBlockId } = duplicateBlockAt(blocks, index);
    onChangeBlocks(next);
    if (newBlockId) {
      onSelectBlock(newBlockId);
    }
  };

  const handleDelete = (index: number) => {
    const target = blocks[index];
    onChangeBlocks(blocks.filter((_, i) => i !== index));
    if (target && activeBlockId === target.id) {
      onSelectBlock(null);
    }
  };

  const handleUpdateBlock = (index: number, nextBlock: PageBlock) => {
    onChangeBlocks(blocks.map((b, i) => (i === index ? nextBlock : b)));
  };

  return (
    <div className="space-y-2">
      {/* Compact Block Bar */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 pb-1">
        <span className="font-mono-tabular">
          {blocks.length} {blocks.length === 1 ? 'block' : 'blocks'}
        </span>
        {blocks.length > 0 && (
          <button
            type="button"
            onClick={toggleCollapseAll}
            className="font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            {allCollapsed ? 'Expand all' : 'Collapse all'}
          </button>
        )}
      </div>

      {/* Empty State */}
      {blocks.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-lg p-6 text-center space-y-3 bg-slate-50/70">
          <div>
            <p className="text-xs font-semibold text-slate-800">This page has no blocks yet</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Start building with headings, instructions, tables, images, or vocabulary grids.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setInserterAtIndex(0)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add First Block
          </button>
          {inserterAtIndex === 0 && (
            <div className="text-left">
              <BlockInserter
                onClose={() => setInserterAtIndex(null)}
                onSelect={(type, preset) => handleInsert(type, preset, 0)}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-1">
          {blocks.map((block, idx) => {
            const isSelected = activeBlockId === block.id;
            const isCollapsed = Boolean(collapsedIds[block.id]);
            const meta = describeBlock(block);

            return (
              <React.Fragment key={block.id}>
                {/* Subtle Inline Insert Divider between blocks */}
                <div className="group/div relative flex items-center justify-center h-3 -my-0.5">
                  <div className="w-full h-px bg-transparent group-hover/div:bg-blue-300 transition-colors" />
                  <button
                    type="button"
                    onClick={() => setInserterAtIndex(inserterAtIndex === idx ? null : idx)}
                    aria-label={`Insert block before block ${idx + 1}`}
                    title="Insert block here"
                    className={`absolute inline-flex items-center justify-center w-5 h-5 rounded-full border text-xs transition-opacity cursor-pointer ${
                      inserterAtIndex === idx
                        ? 'opacity-100 bg-blue-700 text-white border-blue-700'
                        : 'opacity-0 group-hover/div:opacity-100 focus:opacity-100 bg-white text-blue-700 border-blue-300 hover:bg-blue-50'
                    }`}
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>

                {inserterAtIndex === idx && (
                  <BlockInserter
                    onClose={() => setInserterAtIndex(null)}
                    onSelect={(type, preset) => handleInsert(type, preset, idx)}
                  />
                )}

                {/* Block Card (Single-elevation, clean 1px border, zero thick left stripe) */}
                <div
                  ref={(el) => {
                    cardRefs.current[block.id] = el;
                  }}
                  data-block-card-id={block.id}
                  draggable
                  onDragStart={(e) => {
                    // Only start drag when not dragging inside an input/textarea
                    const tag = (e.target as HTMLElement).tagName;
                    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
                      e.preventDefault();
                      return;
                    }
                    setDragIndex(idx);
                  }}
                  onDragOver={(e) => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      e.preventDefault();
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIndex !== null && dragIndex !== idx) {
                      handleMove(dragIndex, idx);
                    }
                    setDragIndex(null);
                  }}
                  onDragEnd={() => setDragIndex(null)}
                  onClick={() => onSelectBlock(block.id)}
                  className={`rounded-md border transition-colors ${
                    isSelected
                      ? 'border-blue-600 bg-white ring-1 ring-blue-600/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {/* Compact Block Action Bar */}
                  <div
                    className={`px-2 py-1.5 flex items-center gap-1.5 ${
                      isCollapsed ? '' : 'border-b border-slate-100'
                    } bg-slate-50/70 rounded-t-md`}
                  >
                    <span
                      className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing shrink-0"
                      title="Drag to reorder block"
                      aria-hidden="true"
                    >
                      <GripVertical className="w-3.5 h-3.5" />
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCollapsedIds((prev) => ({ ...prev, [block.id]: !prev[block.id] }));
                      }}
                      aria-expanded={!isCollapsed}
                      aria-label={`${isCollapsed ? 'Expand' : 'Collapse'} ${meta.kind} block ${idx + 1}`}
                      className="flex-1 min-w-0 flex items-center gap-1.5 text-left cursor-pointer"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className="text-[11px] font-bold text-slate-800 whitespace-nowrap">
                        {meta.kind}
                      </span>
                      <span className="text-[11px] text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[11px] text-slate-500 truncate">{meta.detail}</span>
                    </button>

                    <div
                      className="flex items-center gap-0.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, idx - 1)}
                        aria-label={`Move block ${idx + 1} (${meta.kind}) up`}
                        title="Move block up"
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === blocks.length - 1}
                        onClick={() => handleMove(idx, idx + 1)}
                        aria-label={`Move block ${idx + 1} (${meta.kind}) down`}
                        title="Move block down"
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(idx)}
                        aria-label={`Duplicate block ${idx + 1} (${meta.kind})`}
                        title="Duplicate block"
                        className="p-1 text-slate-400 hover:text-blue-700 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(idx)}
                        aria-label={`Delete block ${idx + 1} (${meta.kind})`}
                        title="Delete block"
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Block Editor Fields */}
                  {!isCollapsed && (
                    <div className="p-2.5">
                      <BlockItemEditor
                        block={block}
                        unitAudioMetadata={unitAudioMetadata}
                        onChange={(nextBlock) => handleUpdateBlock(idx, nextBlock)}
                      />
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}

          {/* Bottom Add Block Control */}
          <div className="pt-2">
            {inserterAtIndex === blocks.length ? (
              <BlockInserter
                onClose={() => setInserterAtIndex(null)}
                onSelect={(type, preset) => handleInsert(type, preset, blocks.length)}
              />
            ) : (
              <button
                type="button"
                onClick={() => setInserterAtIndex(blocks.length)}
                className="w-full py-2 px-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50/70 hover:bg-blue-100/80 border border-dashed border-blue-300 rounded-md transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Block
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
