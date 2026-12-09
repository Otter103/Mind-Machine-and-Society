import React, { useMemo, useState } from 'react';
import {
  AlignLeft,
  CheckSquare,
  Columns2,
  Grid,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  LayoutGrid,
  ListOrdered,
  MessageSquare,
  PenLine,
  Search,
  Square,
  Table2,
  Type,
  X,
} from 'lucide-react';
import type { PageBlock } from '../../types/book';

export interface BlockCatalogEntry {
  key: string;
  label: string;
  description: string;
  category: 'Text & Headings' | 'Tables & Vocabulary' | 'Images & Layout' | 'Textbook Activities';
  type: PageBlock['type'];
  preset?: string;
  icon: React.FC<{ className?: string }>;
  allowInsideColumn?: boolean;
}

export const BLOCK_CATALOG: BlockCatalogEntry[] = [
  {
    key: 'text-activity-heading',
    label: 'Activity Heading',
    description: 'Primary activity title (Reading, Lecture, Discussion)',
    category: 'Text & Headings',
    type: 'text',
    preset: 'activity-heading',
    icon: Heading1,
    allowInsideColumn: true,
  },
  {
    key: 'text-activity-subheading',
    label: 'Activity Sub-Heading',
    description: 'Part title (Homework Review, Summarize, Step 2)',
    category: 'Text & Headings',
    type: 'text',
    preset: 'activity-subheading',
    icon: Heading2,
    allowInsideColumn: true,
  },
  {
    key: 'text-activity-subsubheading',
    label: 'Activity Sub-Sub-Heading',
    description: 'Compact label (Strategy title, Slide script heading)',
    category: 'Text & Headings',
    type: 'text',
    preset: 'activity-subsubheading',
    icon: Heading3,
    allowInsideColumn: true,
  },
  {
    key: 'text-instructions',
    label: 'Instructions',
    description: 'Italic directive telling students what to do',
    category: 'Text & Headings',
    type: 'text',
    preset: 'instructions',
    icon: Type,
    allowInsideColumn: true,
  },
  {
    key: 'text-section-heading',
    label: 'Section ■ Heading',
    description: 'Major section header with solid black square marker',
    category: 'Text & Headings',
    type: 'text',
    preset: 'section-heading',
    icon: Square,
    allowInsideColumn: true,
  },
  {
    key: 'text-unit-banner',
    label: 'Unit Banner',
    description: 'Large unit opener banner heading',
    category: 'Text & Headings',
    type: 'text',
    preset: 'unit-banner',
    icon: Heading1,
    allowInsideColumn: false,
  },
  {
    key: 'text-body',
    label: 'Body Paragraph',
    description: 'Reading passage or prose supporting @@cloze@@ blanks',
    category: 'Text & Headings',
    type: 'text',
    preset: 'body',
    icon: AlignLeft,
    allowInsideColumn: true,
  },
  {
    key: 'text-callout',
    label: 'Callout / Story Box',
    description: 'Framed B&W box for Useful Phrases, stories, or reviews',
    category: 'Text & Headings',
    type: 'text',
    preset: 'callout',
    icon: AlignLeft,
    allowInsideColumn: true,
  },
  {
    key: 'table-compact',
    label: 'Table (Dynamic Rows)',
    description: 'Add/remove rows & columns, cloze blanks, Teacher keys',
    category: 'Tables & Vocabulary',
    type: 'table',
    preset: 'compact',
    icon: Table2,
    allowInsideColumn: true,
  },
  {
    key: 'table-handwriting',
    label: 'Handwriting Notes Table',
    description: 'Spacious table using global handwriting row height',
    category: 'Tables & Vocabulary',
    type: 'table',
    preset: 'handwriting',
    icon: Table2,
    allowInsideColumn: true,
  },
  {
    key: 'vocab-grid',
    label: 'Vocabulary Grid',
    description: '5-column grid with Japanese handwriting note space below',
    category: 'Tables & Vocabulary',
    type: 'vocab-grid',
    icon: Grid,
    allowInsideColumn: false,
  },
  {
    key: 'image-upload',
    label: 'Image / Diagram',
    description: 'Upload persistent artwork or pick a B&W textbook diagram',
    category: 'Images & Layout',
    type: 'image',
    icon: ImageIcon,
    allowInsideColumn: true,
  },
  {
    key: 'image-grid',
    label: 'Image Tile Grid (4×3)',
    description: 'Multi-image visual prompt grid with custom uploads',
    category: 'Images & Layout',
    type: 'image-grid',
    icon: LayoutGrid,
    allowInsideColumn: true,
  },
  {
    key: 'columns-split',
    label: 'Side-by-Side Columns',
    description: '2-column layout for Slide + Script or Image + Notes',
    category: 'Images & Layout',
    type: 'columns',
    icon: Columns2,
    allowInsideColumn: false,
  },
  {
    key: 'list-numbered',
    label: 'Numbered / Cloze List',
    description: 'Numbered questions or @@cloze@@ sentences + blank lines',
    category: 'Textbook Activities',
    type: 'list',
    preset: 'numbered',
    icon: ListOrdered,
    allowInsideColumn: true,
  },
  {
    key: 'list-checklist',
    label: 'Homework Checklist (□)',
    description: 'Printable checkbox items for assignments & goals',
    category: 'Textbook Activities',
    type: 'list',
    preset: 'checklist',
    icon: CheckSquare,
    allowInsideColumn: true,
  },
  {
    key: 'dialogue-script',
    label: 'Dialogue / Listening Script',
    description: 'Speaker turns with @@cloze@@ & optional TTS export',
    category: 'Textbook Activities',
    type: 'dialogue',
    icon: MessageSquare,
    allowInsideColumn: true,
  },
  {
    key: 'writing-lines',
    label: 'Handwriting Lines / Box',
    description: 'Ruled lines, calculation workbox, or verdict choices',
    category: 'Textbook Activities',
    type: 'writing-lines',
    preset: 'ruled',
    icon: PenLine,
    allowInsideColumn: true,
  },
];

interface BlockInserterProps {
  onSelect: (type: PageBlock['type'], preset?: string) => void;
  onClose: () => void;
  insideColumn?: boolean;
}

const CATEGORIES: BlockCatalogEntry['category'][] = [
  'Text & Headings',
  'Tables & Vocabulary',
  'Images & Layout',
  'Textbook Activities',
];

export const BlockInserter: React.FC<BlockInserterProps> = ({
  onSelect,
  onClose,
  insideColumn = false,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOCK_CATALOG.filter((entry) => {
      if (insideColumn && !entry.allowInsideColumn) return false;
      if (!q) return true;
      return (
        entry.label.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [query, insideColumn]);

  return (
    <div
      role="dialog"
      aria-label="Insert Block"
      className="border border-slate-300 rounded-lg bg-white shadow-lg overflow-hidden my-1.5"
    >
      <div className="px-2.5 py-2 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search blocks (heading, table, image, vocab, list…)"
          aria-label="Search blocks"
          className="flex-1 text-xs bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close block inserter"
          className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="max-h-72 overflow-y-auto p-2.5 space-y-3">
        {filtered.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">
            No blocks match “{query}”.
          </p>
        ) : (
          CATEGORIES.map((category) => {
            const items = filtered.filter((e) => e.category === category);
            if (items.length === 0) return null;
            return (
              <div key={category} className="space-y-1.5">
                <p className="text-[10px] font-semibold text-slate-500 px-1">{category}</p>
                <div className="grid grid-cols-1 gap-1">
                  {items.map((entry) => {
                    const Icon = entry.icon;
                    return (
                      <button
                        key={entry.key}
                        type="button"
                        onClick={() => {
                          onSelect(entry.type, entry.preset);
                          onClose();
                        }}
                        className="w-full flex items-start gap-2 px-2 py-1.5 rounded-md text-left hover:bg-blue-50/80 border border-transparent hover:border-blue-200 transition-colors cursor-pointer"
                      >
                        <Icon className="w-3.5 h-3.5 text-slate-600 mt-0.5 shrink-0" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold text-slate-800 leading-tight">
                            {entry.label}
                          </span>
                          <span className="block text-[11px] text-slate-500 leading-snug">
                            {entry.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
