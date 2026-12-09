import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Database,
  FileText,
  GripVertical,
  Headphones,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react';
import type { Book, BookPage, ImposedPage } from '../../types/book';

interface NavigationTreeProps {
  book: Book;
  selectedPageId: string | null;
  selectedUnitMetaId: string | null;
  imposedPages: ImposedPage[];
  overflowMap: Record<string, number>;
  onSelectPage: (pageId: string) => void;
  onSelectUnitMeta: (unitId: string) => void;
  onOpenAddPage: (defaultContainerType?: 'unit' | 'back-matter', defaultContainerId?: string) => void;
  onReorderPage: (
    containerType: 'unit' | 'back-matter',
    containerId: string,
    fromIndex: number,
    toIndex: number,
  ) => void;
  onDeletePage: (containerType: 'unit' | 'back-matter', containerId: string, pageId: string) => void;
  onApplyUnitBlueprint: (unitId: string) => void;
}

export const NavigationTree: React.FC<NavigationTreeProps> = ({
  book,
  selectedPageId,
  selectedUnitMetaId,
  imposedPages,
  overflowMap,
  onSelectPage,
  onSelectUnitMeta,
  onOpenAddPage,
  onReorderPage,
  onDeletePage,
  onApplyUnitBlueprint,
}) => {
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'unit-1': true,
    'back-matter-root': true,
    'bm-listening-scripts': true,
  });

  const [dragState, setDragState] = useState<{
    containerType: 'unit' | 'back-matter';
    containerId: string;
    fromIndex: number;
  } | null>(null);

  const pageNumberById = new Map<string, number>();
  for (const imp of imposedPages) {
    if (imp.kind === 'page' && imp.page) {
      pageNumberById.set(imp.page.id, imp.pageNumber);
    }
  }

  const toggleNode = (key: string) => {
    setExpandedNodes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderPageIcon = (page: BookPage) => {
    if (page.templateType === 'listening-script') {
      return <Headphones className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />;
    }
    if (page.templateType === 'describe-it') {
      return <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />;
    }
    return <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />;
  };

  const renderPageItem = (
    page: BookPage,
    index: number,
    total: number,
    containerType: 'unit' | 'back-matter',
    containerId: string,
  ) => {
    const isSelected = selectedPageId === page.id && !selectedUnitMetaId;
    const pageNum = pageNumberById.get(page.id);
    const hasOverflow = (overflowMap[page.id] ?? 0) > 0;

    return (
      <div
        key={page.id}
        draggable
        onDragStart={() => setDragState({ containerType, containerId, fromIndex: index })}
        onDragOver={(e) => {
          if (
            dragState &&
            dragState.containerType === containerType &&
            dragState.containerId === containerId
          ) {
            e.preventDefault();
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (
            dragState &&
            dragState.containerType === containerType &&
            dragState.containerId === containerId &&
            dragState.fromIndex !== index
          ) {
            onReorderPage(containerType, containerId, dragState.fromIndex, index);
          }
          setDragState(null);
        }}
        onDragEnd={() => setDragState(null)}
        className={`group flex items-center gap-1 pr-1.5 rounded-md transition-colors ${
          isSelected ? 'bg-blue-50 text-blue-900' : 'text-slate-700 hover:bg-slate-100'
        }`}
      >
        <span
          className="pl-1 text-slate-300 group-hover:text-slate-400 cursor-grab active:cursor-grabbing"
          title="Drag to reorder page"
          aria-hidden="true"
        >
          <GripVertical className="w-3 h-3" />
        </span>

        <button
          type="button"
          onClick={() => onSelectPage(page.id)}
          className="flex-1 min-w-0 py-1.5 text-left flex items-center gap-1.5 cursor-pointer"
        >
          {renderPageIcon(page)}
          <span className="truncate text-xs font-medium">
            {containerType === 'unit' && page.subSection ? `${page.subSection} · ` : ''}
            {page.title}
          </span>
          {hasOverflow && (
            <span className="text-[10px] font-semibold text-red-600 shrink-0">Overflow</span>
          )}
          {pageNum !== undefined && (
            <span className="ml-auto text-[11px] font-mono-tabular text-slate-400 shrink-0">
              p.{pageNum}
            </span>
          )}
        </button>

        <div className="hidden group-hover:flex group-focus-within:flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onReorderPage(containerType, containerId, index, index - 1)}
            aria-label={`Move ${page.title} up`}
            className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
          >
            <ArrowUp className="w-3 h-3" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onReorderPage(containerType, containerId, index, index + 1)}
            aria-label={`Move ${page.title} down`}
            className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
          >
            <ArrowDown className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => onDeletePage(containerType, containerId, page.id)}
            aria-label={`Delete ${page.title}`}
            className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <aside
      aria-label="Book Structure Navigation"
      className="w-[244px] shrink-0 bg-white border-r border-slate-200 flex flex-col h-full overflow-hidden"
    >
      <div className="px-3.5 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
          <span className="text-xs font-bold text-slate-900 truncate">Book Structure</span>
        </div>
        <button
          type="button"
          onClick={() => onOpenAddPage()}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Page
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3">
        {/* Book Summary Line */}
        <div className="px-2 text-[11px] text-slate-500 flex items-center gap-1.5">
          <span>{book.pageSize} B&amp;W Print</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">
            {imposedPages.filter((p) => p.kind === 'page').length} pages
          </span>
          <span aria-hidden="true">·</span>
          <span>6 Units</span>
        </div>

        {/* Units 1–6 Hierarchy */}
        <div className="space-y-1">
          <div className="px-2 text-[11px] font-semibold text-slate-400">Units 1–6 (A / B)</div>

          {book.units.map((unit) => {
            const isExpanded = !!expandedNodes[unit.id];
            const isMetaSelected = selectedUnitMetaId === unit.id;

            return (
              <div key={unit.id} className="space-y-0.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => toggleNode(unit.id)}
                    aria-expanded={isExpanded}
                    className="flex-1 min-w-0 flex items-center gap-1.5 px-1.5 py-1.5 text-left rounded-md hover:bg-slate-100 text-slate-800 cursor-pointer"
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                    <span className="text-xs font-semibold truncate">
                      Unit {unit.unitNumber}: {unit.title}
                    </span>
                    <span className="ml-auto text-[11px] font-mono-tabular text-slate-400 shrink-0">
                      {unit.pages.length}
                    </span>
                  </button>
                </div>

                {isExpanded && (
                  <div className="pl-4 space-y-0.5 border-l border-slate-100 ml-3">
                    {unit.pages.length === 0 ? (
                      <div className="space-y-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => onApplyUnitBlueprint(unit.id)}
                          className="w-full text-left px-2 py-1.5 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded transition-colors cursor-pointer"
                        >
                          + Copy Unit 1 Blueprint
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenAddPage('unit', unit.id)}
                          className="w-full text-left px-2 py-1 text-[11px] text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          + Add blank block page
                        </button>
                      </div>
                    ) : (
                      unit.pages.map((page, idx) =>
                        renderPageItem(page, idx, unit.pages.length, 'unit', unit.id),
                      )
                    )}

                    {/* Unit Data Bank (Vocab, Audio Voices, GIFT Questions) */}
                    <button
                      type="button"
                      onClick={() => onSelectUnitMeta(unit.id)}
                      className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-left text-[11px] font-medium transition-colors cursor-pointer ${
                        isMetaSelected
                          ? 'bg-blue-50 text-blue-900'
                          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                      }`}
                    >
                      <Database className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        Unit Data · {unit.vocabBank.length} vocab · {unit.giftQuestions.length} GIFT
                      </span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Back Matter Hierarchy */}
        <div className="pt-2 border-t border-slate-200 space-y-1">
          <button
            type="button"
            onClick={() => toggleNode('back-matter-root')}
            aria-expanded={!!expandedNodes['back-matter-root']}
            className="w-full flex items-center gap-1.5 px-1.5 py-1 text-left text-[11px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            {expandedNodes['back-matter-root'] ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>Back Matter</span>
          </button>

          {expandedNodes['back-matter-root'] && (
            <div className="space-y-1">
              {book.backMatter.map((section) => {
                const isSecOpen = !!expandedNodes[section.id];
                return (
                  <div key={section.id} className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => toggleNode(section.id)}
                      aria-expanded={isSecOpen}
                      className="w-full flex items-center gap-1.5 px-2 py-1.5 text-left rounded-md hover:bg-slate-100 text-slate-800 cursor-pointer"
                    >
                      {isSecOpen ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className="text-xs font-semibold truncate">{section.title}</span>
                      <span className="ml-auto text-[11px] font-mono-tabular text-slate-400 shrink-0">
                        {section.pages.length}
                      </span>
                    </button>

                    {isSecOpen && (
                      <div className="pl-4 space-y-0.5 border-l border-slate-100 ml-3">
                        {section.pages.length === 0 ? (
                          <button
                            type="button"
                            onClick={() => onOpenAddPage('back-matter', section.id)}
                            className="w-full text-left px-2 py-1.5 text-[11px] text-slate-400 hover:text-blue-700 cursor-pointer"
                          >
                            + Add page to {section.title}
                          </button>
                        ) : (
                          section.pages.map((page, idx) =>
                            renderPageItem(page, idx, section.pages.length, 'back-matter', section.id),
                          )
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </nav>
    </aside>
  );
};
