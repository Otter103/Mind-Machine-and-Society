import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Headphones,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  AudioMetadata,
  BuiltInVisualSpec,
  ColumnsBlock,
  ColumnsRatio,
  DialogueBlock,
  ImageBlock,
  ImageBlockSize,
  ImageGridBlock,
  ListBlock,
  ListBlockVariant,
  PageBlock,
  TableBlock,
  TableBlockVariant,
  TechnicalGraphicId,
  TextBlock,
  TextBlockStyle,
  VocabGridBlock,
  WritingLinesBlock,
  WritingLinesVariant,
} from '../../types/book';
import { createBlockId, createDefaultBlock, moveBlock } from '../../utils/blockMigration';
import { buildAudioProductionBlocks, formatTtsExportText } from '../../utils/cloze';
import { BlockInserter } from './BlockInserter';
import { ImageUploadSlot } from './ImageUploadSlot';

export const TEXT_STYLE_LABELS: Record<TextBlockStyle, string> = {
  'unit-banner': 'Unit Banner',
  'section-heading': 'Section ■ Heading',
  'activity-heading': 'Activity Heading',
  'activity-subheading': 'Activity Sub-Heading',
  'activity-subsubheading': 'Activity Sub-Sub-Heading',
  instructions: 'Instructions',
  body: 'Body Paragraph',
  callout: 'Callout / Story Box',
};

const TEXT_STYLE_ORDER: TextBlockStyle[] = [
  'activity-heading',
  'activity-subheading',
  'activity-subsubheading',
  'instructions',
  'body',
  'section-heading',
  'unit-banner',
  'callout',
];

const GRAPHIC_OPTIONS: { value: TechnicalGraphicId; label: string }[] = [
  { value: 'tape-measure', label: 'Tape Measure' },
  { value: 'screwdriver', label: 'Screwdriver' },
  { value: 'caliper', label: 'Vernier Caliper' },
  { value: 'gear-train', label: 'Gear Train' },
  { value: 'circuit-flow', label: 'Circuit Flow' },
  { value: 'lab-beaker', label: 'Lab Beaker' },
  { value: 'tensile-rig', label: 'Tensile Rig' },
  { value: 'custom-frame', label: 'Blank Frame' },
];

export function describeBlock(block: PageBlock): { kind: string; detail: string } {
  switch (block.type) {
    case 'text':
      return {
        kind: TEXT_STYLE_LABELS[block.style] || 'Text',
        detail: (block.text || '').split('\n')[0].slice(0, 48) || 'Empty text',
      };
    case 'table':
      return {
        kind: 'Table',
        detail: `${block.rows.length} rows × ${Math.max(block.headers.length, block.rows[0]?.length || 0)} cols`,
      };
    case 'image':
      return {
        kind: 'Image',
        detail: block.customImageId
          ? 'Custom uploaded image'
          : block.builtInVisual
            ? block.builtInVisual.kind
            : 'Upload or pick diagram',
      };
    case 'image-grid':
      return {
        kind: 'Image Grid',
        detail: `${block.tiles.length} tiles (${block.columns} cols)`,
      };
    case 'vocab-grid':
      return {
        kind: 'Vocab Grid',
        detail: `${block.words.filter((w) => w.trim()).length} words · JP note space`,
      };
    case 'list':
      return {
        kind:
          block.variant === 'checklist'
            ? 'Checklist'
            : block.variant === 'bulleted'
              ? 'Bullet List'
              : block.variant === 'mystery-strip'
                ? 'Mystery Strip'
                : block.variant === 'pronunciation'
                  ? 'Number Drill'
                  : 'Numbered List',
        detail: `${block.items.length} items${block.blankLineCount ? ` + ${block.blankLineCount} blank` : ''}`,
      };
    case 'dialogue':
      return {
        kind: 'Dialogue',
        detail: `${block.lines.length} turns${block.trackCode ? ` · ${block.trackCode}` : ''}`,
      };
    case 'writing-lines':
      return {
        kind:
          block.variant === 'workbox'
            ? 'Workbox'
            : block.variant === 'verdict'
              ? 'Verdict Lines'
              : 'Writing Lines',
        detail: block.prompt ? block.prompt.slice(0, 40) : `${block.count} lines`,
      };
    case 'columns':
      return {
        kind: 'Columns',
        detail: `${block.ratio.replace('-', '/')} · ${block.leftBlocks.length}L / ${block.rightBlocks.length}R`,
      };
  }
}

interface BlockItemEditorProps {
  block: PageBlock;
  onChange: (next: PageBlock) => void;
  unitAudioMetadata?: AudioMetadata;
}

export const BlockItemEditor: React.FC<BlockItemEditorProps> = ({
  block,
  onChange,
  unitAudioMetadata,
}) => {
  switch (block.type) {
    case 'text':
      return <TextBlockFields block={block} onChange={onChange} />;
    case 'table':
      return <TableBlockFields block={block} onChange={onChange} />;
    case 'image':
      return <ImageBlockFields block={block} onChange={onChange} />;
    case 'image-grid':
      return <ImageGridBlockFields block={block} onChange={onChange} />;
    case 'vocab-grid':
      return <VocabGridBlockFields block={block} onChange={onChange} />;
    case 'list':
      return <ListBlockFields block={block} onChange={onChange} />;
    case 'dialogue':
      return (
        <DialogueBlockFields
          block={block}
          onChange={onChange}
          unitAudioMetadata={unitAudioMetadata}
        />
      );
    case 'writing-lines':
      return <WritingLinesBlockFields block={block} onChange={onChange} />;
    case 'columns':
      return (
        <ColumnsBlockFields
          block={block}
          onChange={onChange}
          unitAudioMetadata={unitAudioMetadata}
        />
      );
  }
};

/* ---------------- 1. TEXT BLOCK ---------------- */

const TextBlockFields: React.FC<{ block: TextBlock; onChange: (next: TextBlock) => void }> = ({
  block,
  onChange,
}) => {
  const isHeading =
    block.style === 'unit-banner' ||
    block.style === 'section-heading' ||
    block.style === 'activity-heading' ||
    block.style === 'activity-subheading' ||
    block.style === 'activity-subsubheading';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={`style-${block.id}`}
          className="text-[11px] font-medium text-slate-600 whitespace-nowrap"
        >
          Text Style
        </label>
        <select
          id={`style-${block.id}`}
          value={block.style}
          onChange={(e) => onChange({ ...block, style: e.target.value as TextBlockStyle })}
          className="flex-1 max-w-[220px] text-xs font-medium border border-slate-300 rounded px-2 py-1 bg-white text-slate-900"
        >
          {TEXT_STYLE_ORDER.map((st) => (
            <option key={st} value={st}>
              {TEXT_STYLE_LABELS[st]}
            </option>
          ))}
        </select>
      </div>

      {block.style === 'callout' && (
        <input
          type="text"
          value={block.title || ''}
          onChange={(e) => onChange({ ...block, title: e.target.value })}
          placeholder="Optional callout title (e.g., Useful Phrases)"
          aria-label="Callout title"
          className="w-full text-xs font-semibold border border-slate-300 rounded px-2 py-1 bg-white"
        />
      )}

      {isHeading ? (
        <input
          type="text"
          value={block.text}
          onChange={(e) => onChange({ ...block, text: e.target.value })}
          aria-label={`${TEXT_STYLE_LABELS[block.style]} text`}
          className="w-full text-xs font-semibold border border-slate-300 rounded px-2.5 py-1.5 bg-white text-slate-900"
        />
      ) : (
        <textarea
          rows={block.style === 'instructions' ? 2 : 3}
          value={block.text}
          onChange={(e) => onChange({ ...block, text: e.target.value })}
          aria-label={`${TEXT_STYLE_LABELS[block.style]} text`}
          className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5 bg-white text-slate-900 leading-relaxed"
        />
      )}

      {block.style === 'body' && (
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(block.indent)}
              onChange={(e) => onChange({ ...block, indent: e.target.checked })}
              className="rounded border-slate-300 accent-blue-700"
            />
            Indent first line (reading prose)
          </label>
          <span>Supports @@cloze@@</span>
        </div>
      )}
    </div>
  );
};

/* ---------------- 2. TABLE BLOCK ---------------- */

const TableBlockFields: React.FC<{ block: TableBlock; onChange: (next: TableBlock) => void }> = ({
  block,
  onChange,
}) => {
  const colCount = Math.max(1, block.headers.length, block.rows[0]?.length || 0);
  const teacherSet = new Set(block.teacherOnlyColumns ?? []);

  const setHeader = (cIdx: number, val: string) => {
    const nextHeaders = Array.from({ length: colCount }, (_, i) => block.headers[i] ?? '');
    nextHeaders[cIdx] = val;
    onChange({ ...block, headers: nextHeaders });
  };

  const setCell = (rIdx: number, cIdx: number, val: string) => {
    const nextRows = block.rows.map((row, idx) => {
      if (idx !== rIdx) return row;
      const padded = Array.from({ length: colCount }, (_, i) => row[i] ?? '');
      padded[cIdx] = val;
      return padded;
    });
    onChange({ ...block, rows: nextRows });
  };

  const addRow = () => {
    onChange({
      ...block,
      rows: [...block.rows, Array.from({ length: colCount }, () => '')],
    });
  };

  const removeRow = (rIdx: number) => {
    onChange({
      ...block,
      rows: block.rows.filter((_, idx) => idx !== rIdx),
    });
  };

  const moveRow = (from: number, to: number) => {
    if (to < 0 || to >= block.rows.length) return;
    const copy = [...block.rows];
    const [row] = copy.splice(from, 1);
    copy.splice(to, 0, row);
    onChange({ ...block, rows: copy });
  };

  const addColumn = () => {
    const nextHeaders =
      block.headers.length > 0
        ? [...block.headers, `Column ${colCount + 1}`]
        : Array.from({ length: colCount + 1 }, (_, i) => `Column ${i + 1}`);
    const nextRows = block.rows.map((row) => [...Array.from({ length: colCount }, (_, i) => row[i] ?? ''), '']);
    onChange({ ...block, headers: nextHeaders, rows: nextRows });
  };

  const removeColumn = (cIdx: number) => {
    if (colCount <= 1) return;
    const nextHeaders = block.headers.filter((_, i) => i !== cIdx);
    const nextRows = block.rows.map((row) => row.filter((_, i) => i !== cIdx));
    const nextTeacher = (block.teacherOnlyColumns ?? [])
      .filter((i) => i !== cIdx)
      .map((i) => (i > cIdx ? i - 1 : i));
    onChange({
      ...block,
      headers: nextHeaders,
      rows: nextRows,
      teacherOnlyColumns: nextTeacher.length > 0 ? nextTeacher : undefined,
    });
  };

  const toggleTeacherOnlyCol = (cIdx: number) => {
    const next = new Set(teacherSet);
    if (next.has(cIdx)) next.delete(cIdx);
    else next.add(cIdx);
    const arr = Array.from(next).sort((a, b) => a - b);
    onChange({
      ...block,
      teacherOnlyColumns: arr.length > 0 ? arr : undefined,
    });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <select
            aria-label="Table style"
            value={block.variant}
            onChange={(e) => onChange({ ...block, variant: e.target.value as TableBlockVariant })}
            className="text-[11px] font-medium border border-slate-300 rounded px-2 py-1 bg-white"
          >
            <option value="compact">Compact Table</option>
            <option value="standard">Standard Table</option>
            <option value="handwriting">Handwriting Rows</option>
            <option value="opinion">Opinion Columns</option>
          </select>
          <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(block.numbered)}
              onChange={(e) => onChange({ ...block, numbered: e.target.checked })}
              className="rounded border-slate-300 accent-blue-700"
            />
            # Col
          </label>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={addColumn}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Col
          </button>
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add Row
          </button>
        </div>
      </div>

      {/* Column Headers */}
      <div className="space-y-1">
        <span className="text-[10px] font-semibold text-slate-500">
          Column Headers ({colCount}) · Check “Key” to hide column in Student Edition
        </span>
        <div className="grid grid-cols-1 gap-1">
          {Array.from({ length: colCount }, (_, cIdx) => (
            <div key={cIdx} className="flex items-center gap-1">
              <span className="text-[10px] font-mono-tabular text-slate-400 w-5">C{cIdx + 1}</span>
              <input
                type="text"
                value={block.headers[cIdx] ?? ''}
                onChange={(e) => setHeader(cIdx, e.target.value)}
                placeholder={`Header ${cIdx + 1} (blank = none)`}
                aria-label={`Column ${cIdx + 1} header`}
                className="flex-1 text-xs font-medium border border-slate-300 rounded px-2 py-1 bg-white"
              />
              <label className="inline-flex items-center gap-1 text-[10px] text-slate-600 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={teacherSet.has(cIdx)}
                  onChange={() => toggleTeacherOnlyCol(cIdx)}
                  className="rounded border-slate-300 accent-blue-700"
                />
                Key
              </label>
              {colCount > 1 && (
                <button
                  type="button"
                  onClick={() => removeColumn(cIdx)}
                  aria-label={`Remove column ${cIdx + 1}`}
                  className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Table Rows */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold text-slate-500">
          Rows ({block.rows.length}) · Supports @@cloze@@ blanks
        </span>
        {block.rows.map((row, rIdx) => (
          <div
            key={rIdx}
            className="border border-slate-200 rounded p-1.5 bg-slate-50/70 space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-tabular text-slate-500">Row {rIdx + 1}</span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  disabled={rIdx === 0}
                  onClick={() => moveRow(rIdx, rIdx - 1)}
                  aria-label={`Move table row ${rIdx + 1} up`}
                  className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={rIdx === block.rows.length - 1}
                  onClick={() => moveRow(rIdx, rIdx + 1)}
                  aria-label={`Move table row ${rIdx + 1} down`}
                  className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => removeRow(rIdx)}
                  aria-label={`Remove table row ${rIdx + 1}`}
                  className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1">
              {Array.from({ length: colCount }, (_, cIdx) => (
                <input
                  key={cIdx}
                  type="text"
                  value={row[cIdx] ?? ''}
                  onChange={(e) => setCell(rIdx, cIdx, e.target.value)}
                  placeholder={block.headers[cIdx] || `Cell ${cIdx + 1}`}
                  aria-label={`Row ${rIdx + 1} Column ${cIdx + 1}`}
                  className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 3. IMAGE BLOCK ---------------- */

const ImageBlockFields: React.FC<{ block: ImageBlock; onChange: (next: ImageBlock) => void }> = ({
  block,
  onChange,
}) => {
  const visualKind = block.builtInVisual?.kind ?? 'none';

  const handleVisualKindChange = (kind: string) => {
    let nextVisual: BuiltInVisualSpec | undefined;
    if (kind === 'opener-bottom') {
      nextVisual = {
        kind: 'opener-bottom',
        leftLabel: '1. THE FIRST TOOLS',
        rightLabel: '2. THE BALANCE OF INNOVATION',
      };
    } else if (kind === 'conversation-flow') {
      nextVisual = {
        kind: 'conversation-flow',
        boxes: {
          box1Speaker: 'A',
          box1Text: 'Ask a question',
          box2Speaker: 'B',
          box2Lines: ['Answer', 'Give follow-up detail'],
          box3Speaker: 'A',
          box3Text: 'React & follow up',
        },
      };
    } else if (kind === 'check-look-up-speak') {
      nextVisual = { kind: 'check-look-up-speak' };
    } else if (kind === 'slide-mockup') {
      nextVisual = {
        kind: 'slide-mockup',
        slideKicker: 'Slide 1',
        slideTitle: 'Innovation Overview',
        slideSummaryBullets: ['Key background fact', 'Why it matters'],
        slideVisualType: 'portrait-overview',
      };
    } else if (kind === 'technical-graphic') {
      nextVisual = {
        kind: 'technical-graphic',
        graphicId: 'tape-measure',
        title: 'Technical Object',
        roleLabel: 'Model',
        specs: 'Length: 5 m · Steel blade',
      };
    }
    onChange({ ...block, builtInVisual: nextVisual });
  };

  return (
    <div className="space-y-2.5">
      <ImageUploadSlot
        label="Uploaded Print Image (stored persistently)"
        assetId={block.customImageId}
        onChangeAssetId={(customImageId) => onChange({ ...block, customImageId })}
      />

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor={`img-size-${block.id}`}
            className="block text-[10px] font-semibold text-slate-500 mb-0.5"
          >
            Display Size
          </label>
          <select
            id={`img-size-${block.id}`}
            value={block.size}
            onChange={(e) => onChange({ ...block, size: e.target.value as ImageBlockSize })}
            className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
          >
            <option value="compact">Compact</option>
            <option value="standard">Standard</option>
            <option value="wide">Full Width</option>
          </select>
        </div>

        <div>
          <label
            htmlFor={`img-vis-${block.id}`}
            className="block text-[10px] font-semibold text-slate-500 mb-0.5"
          >
            Built-in B&amp;W Artwork
          </label>
          <select
            id={`img-vis-${block.id}`}
            value={visualKind}
            onChange={(e) => handleVisualKindChange(e.target.value)}
            className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
          >
            <option value="none">Upload Only</option>
            <option value="technical-graphic">Technical Diagram</option>
            <option value="conversation-flow">Conversation Flow</option>
            <option value="check-look-up-speak">Check, Look Up, Speak</option>
            <option value="slide-mockup">Presentation Slide</option>
            <option value="opener-bottom">Opener Concept Graphic</option>
          </select>
        </div>
      </div>

      {block.builtInVisual?.kind === 'technical-graphic' && (
        <div className="grid grid-cols-2 gap-1.5 bg-slate-50 p-2 rounded border border-slate-200">
          <select
            aria-label="Technical graphic type"
            value={block.builtInVisual.graphicId}
            onChange={(e) =>
              onChange({
                ...block,
                builtInVisual: {
                  ...block.builtInVisual!,
                  kind: 'technical-graphic',
                  graphicId: e.target.value as TechnicalGraphicId,
                } as BuiltInVisualSpec,
              })
            }
            className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
          >
            {GRAPHIC_OPTIONS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={block.builtInVisual.title}
            onChange={(e) =>
              onChange({
                ...block,
                builtInVisual: {
                  ...block.builtInVisual!,
                  kind: 'technical-graphic',
                  title: e.target.value,
                } as BuiltInVisualSpec,
              })
            }
            placeholder="Item title"
            aria-label="Technical graphic title"
            className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
          />
        </div>
      )}

      {block.builtInVisual?.kind === 'slide-mockup' && (
        <div className="space-y-1.5 bg-slate-50 p-2 rounded border border-slate-200">
          <input
            type="text"
            value={block.builtInVisual.slideTitle}
            onChange={(e) =>
              onChange({
                ...block,
                builtInVisual: {
                  ...block.builtInVisual!,
                  kind: 'slide-mockup',
                  slideTitle: e.target.value,
                } as BuiltInVisualSpec,
              })
            }
            placeholder="Slide Title"
            aria-label="Slide title"
            className="w-full text-xs font-semibold border border-slate-300 rounded px-2 py-1 bg-white"
          />
          <textarea
            rows={2}
            value={block.builtInVisual.slideSummaryBullets.join('\n')}
            onChange={(e) =>
              onChange({
                ...block,
                builtInVisual: {
                  ...block.builtInVisual!,
                  kind: 'slide-mockup',
                  slideSummaryBullets: e.target.value.split('\n'),
                } as BuiltInVisualSpec,
              })
            }
            placeholder="Slide bullets (one per line)"
            aria-label="Slide summary bullets"
            className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
          />
        </div>
      )}

      <div>
        <label
          htmlFor={`img-cap-${block.id}`}
          className="block text-[10px] font-semibold text-slate-500 mb-0.5"
        >
          Caption (optional)
        </label>
        <input
          id={`img-cap-${block.id}`}
          type="text"
          value={block.caption || ''}
          onChange={(e) => onChange({ ...block, caption: e.target.value })}
          placeholder="Optional caption below image"
          className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
        />
      </div>
    </div>
  );
};

/* ---------------- 4. IMAGE GRID BLOCK ---------------- */

const ImageGridBlockFields: React.FC<{
  block: ImageGridBlock;
  onChange: (next: ImageGridBlock) => void;
}> = ({ block, onChange }) => {
  const [expandedTiles, setExpandedTiles] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-600">Columns</span>
          <select
            aria-label="Image grid columns"
            value={block.columns}
            onChange={(e) =>
              onChange({ ...block, columns: Number(e.target.value) as 2 | 3 | 4 })
            }
            className="text-xs border border-slate-300 rounded px-2 py-0.5 bg-white"
          >
            <option value={2}>2 cols</option>
            <option value={3}>3 cols</option>
            <option value={4}>4 cols</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...block,
              tiles: [
                ...block.tiles,
                {
                  id: createBlockId('tile'),
                  label: `Tile ${block.tiles.length + 1}`,
                  builtInIndex: block.tiles.length % 12,
                },
              ],
            })
          }
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
        >
          <Plus className="w-3 h-3" /> Add Tile
        </button>
      </div>

      <button
        type="button"
        onClick={() => setExpandedTiles((p) => !p)}
        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5">
          {expandedTiles ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          Edit {block.tiles.length} Tiles &amp; Upload Custom Images
        </span>
        <span className="text-[11px] font-mono-tabular text-slate-500">
          {block.tiles.filter((t) => t.customImageId).length} custom
        </span>
      </button>

      {expandedTiles && (
        <div className="space-y-2 pt-1">
          {block.tiles.map((tile, idx) => (
            <div key={tile.id} className="border border-slate-200 rounded p-2 bg-slate-50/70 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono-tabular text-slate-400">{idx + 1}.</span>
                <input
                  type="text"
                  value={tile.label}
                  onChange={(e) =>
                    onChange({
                      ...block,
                      tiles: block.tiles.map((t, i) => (i === idx ? { ...t, label: e.target.value } : t)),
                    })
                  }
                  aria-label={`Tile ${idx + 1} label`}
                  className="flex-1 text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...block,
                      tiles: block.tiles.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label={`Delete tile ${idx + 1}`}
                  className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <ImageUploadSlot
                compact
                label={`Tile ${idx + 1}: ${tile.label}`}
                assetId={tile.customImageId}
                onChangeAssetId={(customImageId) =>
                  onChange({
                    ...block,
                    tiles: block.tiles.map((t, i) => (i === idx ? { ...t, customImageId } : t)),
                  })
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------------- 5. VOCABULARY GRID BLOCK ---------------- */

const VocabGridBlockFields: React.FC<{
  block: VocabGridBlock;
  onChange: (next: VocabGridBlock) => void;
}> = ({ block, onChange }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between text-[11px] text-slate-500">
      <span>One English word per line (blank line = empty cell)</span>
      <select
        aria-label="Vocabulary grid columns"
        value={block.columns}
        onChange={(e) => onChange({ ...block, columns: Number(e.target.value) })}
        className="text-[11px] border border-slate-300 rounded px-1.5 py-0.5 bg-white text-slate-800"
      >
        <option value={4}>4 cols</option>
        <option value={5}>5 cols</option>
        <option value={6}>6 cols</option>
      </select>
    </div>
    <textarea
      rows={6}
      value={block.words.join('\n')}
      onChange={(e) => onChange({ ...block, words: e.target.value.split('\n') })}
      aria-label="Vocabulary grid words"
      className="w-full text-xs font-mono-tabular border border-slate-300 rounded px-2.5 py-1.5 bg-white"
    />
    <p className="text-[11px] text-slate-500">
      Adjust Japanese handwriting note space &amp; divider style across all units in{' '}
      <strong className="text-slate-700">Template Styles</strong>.
    </p>
  </div>
);

/* ---------------- 6. LIST BLOCK ---------------- */

const ListBlockFields: React.FC<{ block: ListBlock; onChange: (next: ListBlock) => void }> = ({
  block,
  onChange,
}) => (
  <div className="space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <select
        aria-label="List style"
        value={block.variant}
        onChange={(e) => onChange({ ...block, variant: e.target.value as ListBlockVariant })}
        className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
      >
        <option value="numbered">Numbered / Cloze List</option>
        <option value="bulleted">Bulleted List</option>
        <option value="checklist">Checklist (□)</option>
        <option value="mystery-strip">Mystery Word Strip</option>
        <option value="pronunciation">Number Drill (numeral :: spoken)</option>
      </select>

      <button
        type="button"
        onClick={() => onChange({ ...block, items: [...block.items, 'New item'] })}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
      >
        <Plus className="w-3 h-3" /> Add Item
      </button>
    </div>

    <div className="space-y-1">
      {block.items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-1">
          <span className="text-[10px] font-mono-tabular text-slate-400 w-5">{idx + 1}.</span>
          <input
            type="text"
            value={item}
            onChange={(e) =>
              onChange({
                ...block,
                items: block.items.map((v, i) => (i === idx ? e.target.value : v)),
              })
            }
            aria-label={`List item ${idx + 1}`}
            className="flex-1 text-xs border border-slate-300 rounded px-2 py-1 bg-white"
          />
          <button
            type="button"
            onClick={() =>
              onChange({ ...block, items: block.items.filter((_, i) => i !== idx) })
            }
            aria-label={`Remove list item ${idx + 1}`}
            className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>

    {block.variant === 'numbered' && (
      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-600">
        <label htmlFor={`blank-lines-${block.id}`}>Extra blank student question lines</label>
        <input
          id={`blank-lines-${block.id}`}
          type="number"
          min={0}
          max={10}
          value={block.blankLineCount ?? 0}
          onChange={(e) =>
            onChange({
              ...block,
              blankLineCount: Math.max(0, Math.min(10, Number(e.target.value) || 0)),
            })
          }
          className="w-16 text-xs font-mono-tabular border border-slate-300 rounded px-2 py-0.5 bg-white"
        />
      </div>
    )}
  </div>
);

/* ---------------- 7. DIALOGUE BLOCK ---------------- */

const DialogueBlockFields: React.FC<{
  block: DialogueBlock;
  onChange: (next: DialogueBlock) => void;
  unitAudioMetadata?: AudioMetadata;
}> = ({ block, onChange, unitAudioMetadata }) => {
  const [showAudioTools, setShowAudioTools] = useState(
    Boolean(block.trackCode || (block.phoneticOverrides && block.phoneticOverrides.length > 0)),
  );
  const [copied, setCopied] = useState(false);

  const overrides = block.phoneticOverrides ?? [];
  const ttsText = formatTtsExportText(block.lines, overrides);
  const audioPreview = buildAudioProductionBlocks(block.lines, overrides);

  const handleCopyTts = async () => {
    try {
      await navigator.clipboard.writeText(ttsText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in sandbox
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-slate-500">
          Speaker lines ({block.lines.length}) · Supports @@cloze@@
        </span>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...block,
              lines: [
                ...block.lines,
                {
                  id: createBlockId('ln'),
                  speaker: block.lines.length % 2 === 0 ? 'A' : 'B',
                  text: '',
                },
              ],
            })
          }
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
        >
          <Plus className="w-3 h-3" /> Add Line
        </button>
      </div>

      <div className="space-y-1.5">
        {block.lines.map((line, idx) => (
          <div key={line.id} className="flex items-start gap-1.5">
            <input
              type="text"
              value={line.speaker}
              onChange={(e) =>
                onChange({
                  ...block,
                  lines: block.lines.map((l, i) =>
                    i === idx ? { ...l, speaker: e.target.value } : l,
                  ),
                })
              }
              aria-label={`Line ${idx + 1} speaker`}
              className="w-16 text-xs font-semibold border border-slate-300 rounded px-1.5 py-1 bg-white"
            />
            <textarea
              rows={2}
              value={line.text}
              onChange={(e) =>
                onChange({
                  ...block,
                  lines: block.lines.map((l, i) =>
                    i === idx ? { ...l, text: e.target.value } : l,
                  ),
                })
              }
              aria-label={`Line ${idx + 1} text`}
              className="flex-1 text-xs border border-slate-300 rounded px-2 py-1 bg-white"
            />
            <button
              type="button"
              onClick={() =>
                onChange({ ...block, lines: block.lines.filter((_, i) => i !== idx) })
              }
              aria-label={`Remove dialogue line ${idx + 1}`}
              className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          onClick={() => setShowAudioTools((p) => !p)}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
          {showAudioTools ? 'Hide Audio / TTS Export Tools' : 'Audio Track & TTS Export Tools'}
        </button>

        {showAudioTools && (
          <div className="mt-2 space-y-2 bg-slate-50 border border-slate-200 rounded p-2">
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="text"
                value={block.trackCode || ''}
                onChange={(e) => onChange({ ...block, trackCode: e.target.value })}
                placeholder="Track code (e.g., Track 04)"
                aria-label="Track code"
                className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
              />
              <button
                type="button"
                onClick={handleCopyTts}
                className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded px-2 py-1 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied TTS' : 'Copy TTS Script'}
              </button>
            </div>
            {unitAudioMetadata && (
              <p className="text-[10px] text-slate-500">
                Unit Voices: Lecturer {unitAudioMetadata.lecturerVoice} · David{' '}
                {unitAudioMetadata.davidVoice} · Sarah {unitAudioMetadata.sarahVoice}
              </p>
            )}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-600">
                  Phonetic TTS Overrides ({overrides.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...block,
                      phoneticOverrides: [
                        ...overrides,
                        { id: createBlockId('ov'), printTerm: '', ttsText: '' },
                      ],
                    })
                  }
                  className="text-[10px] font-semibold text-blue-700 cursor-pointer"
                >
                  + Add Override
                </button>
              </div>
              {overrides.map((ov, idx) => (
                <div key={ov.id} className="flex items-center gap-1">
                  <input
                    type="text"
                    value={ov.printTerm}
                    onChange={(e) =>
                      onChange({
                        ...block,
                        phoneticOverrides: overrides.map((o, i) =>
                          i === idx ? { ...o, printTerm: e.target.value } : o,
                        ),
                      })
                    }
                    placeholder="Print (44.1 kHz)"
                    className="w-24 text-[11px] font-mono-tabular border border-slate-300 rounded px-1.5 py-0.5 bg-white"
                  />
                  <input
                    type="text"
                    value={ov.ttsText}
                    onChange={(e) =>
                      onChange({
                        ...block,
                        phoneticOverrides: overrides.map((o, i) =>
                          i === idx ? { ...o, ttsText: e.target.value } : o,
                        ),
                      })
                    }
                    placeholder="Spoken TTS text"
                    className="flex-1 text-[11px] border border-slate-300 rounded px-1.5 py-0.5 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        phoneticOverrides: overrides.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label={`Remove phonetic override ${idx + 1}`}
                    className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            {audioPreview.length > 0 && (
              <p className="text-[10px] text-slate-500">
                TTS Preview ready ({audioPreview.length} spoken turns, cloze tags stripped).
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- 8. WRITING LINES BLOCK ---------------- */

const WritingLinesBlockFields: React.FC<{
  block: WritingLinesBlock;
  onChange: (next: WritingLinesBlock) => void;
}> = ({ block, onChange }) => (
  <div className="space-y-2">
    <div className="grid grid-cols-2 gap-2">
      <select
        aria-label="Writing space variant"
        value={block.variant}
        onChange={(e) => onChange({ ...block, variant: e.target.value as WritingLinesVariant })}
        className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
      >
        <option value="ruled">Ruled Writing Lines</option>
        <option value="workbox">Calculation / Sketch Workbox</option>
        <option value="verdict">Choice &amp; Reason Verdict Lines</option>
      </select>
      <div className="flex items-center gap-1.5">
        <span className="text-[11px] text-slate-600">Count</span>
        <input
          type="number"
          min={1}
          max={12}
          aria-label="Writing lines count"
          value={block.count}
          onChange={(e) =>
            onChange({
              ...block,
              count: Math.max(1, Math.min(12, Number(e.target.value) || 1)),
            })
          }
          className="w-16 text-xs font-mono-tabular border border-slate-300 rounded px-2 py-1 bg-white"
        />
      </div>
    </div>
    <input
      type="text"
      value={block.prompt || ''}
      onChange={(e) => onChange({ ...block, prompt: e.target.value })}
      placeholder="Optional prompt above writing space"
      aria-label="Writing prompt"
      className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
    />
    {block.variant === 'workbox' && (
      <input
        type="text"
        value={block.teacherSolution || ''}
        onChange={(e) => onChange({ ...block, teacherSolution: e.target.value })}
        placeholder="Teacher Edition solution key (optional)"
        aria-label="Teacher Edition solution key"
        className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
      />
    )}
  </div>
);

/* ---------------- 9. SIDE-BY-SIDE COLUMNS BLOCK ---------------- */

const ColumnsBlockFields: React.FC<{
  block: ColumnsBlock;
  onChange: (next: ColumnsBlock) => void;
  unitAudioMetadata?: AudioMetadata;
}> = ({ block, onChange, unitAudioMetadata }) => {
  const [insertingSide, setInsertingSide] = useState<'left' | 'right' | null>(null);

  const renderColumn = (side: 'left' | 'right', items: PageBlock[]) => {
    const setItems = (nextItems: PageBlock[]) =>
      onChange(
        side === 'left' ? { ...block, leftBlocks: nextItems } : { ...block, rightBlocks: nextItems },
      );

    return (
      <div className="border border-slate-200 rounded-md p-2 bg-slate-50/60 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-700">
            {side === 'left' ? 'Left Column' : 'Right Column'} ({items.length})
          </span>
          <button
            type="button"
            onClick={() => setInsertingSide(insertingSide === side ? null : side)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>

        {insertingSide === side && (
          <BlockInserter
            insideColumn
            onClose={() => setInsertingSide(null)}
            onSelect={(type, preset) => {
              setItems([...items, createDefaultBlock(type, preset)]);
            }}
          />
        )}

        {items.map((child, idx) => {
          const meta = describeBlock(child);
          return (
            <div key={child.id} className="bg-white border border-slate-200 rounded p-2 space-y-1.5">
              <div className="flex items-center justify-between gap-1 border-b border-slate-100 pb-1">
                <span className="text-[10px] font-semibold text-slate-600 truncate">
                  {meta.kind}
                </span>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => setItems(moveBlock(items, idx, idx - 1))}
                    aria-label={`Move ${meta.kind} up`}
                    className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => setItems(moveBlock(items, idx, idx + 1))}
                    aria-label={`Move ${meta.kind} down`}
                    className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setItems(items.filter((_, i) => i !== idx))}
                    aria-label={`Delete ${meta.kind}`}
                    className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <BlockItemEditor
                block={child}
                unitAudioMetadata={unitAudioMetadata}
                onChange={(updated) =>
                  setItems(items.map((b, i) => (i === idx ? updated : b)))
                }
              />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-600">Column Split Ratio</span>
        <select
          aria-label="Column split ratio"
          value={block.ratio}
          onChange={(e) => onChange({ ...block, ratio: e.target.value as ColumnsRatio })}
          className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
        >
          <option value="35-65">35% / 65% (Slide + Script)</option>
          <option value="50-50">50% / 50% (Balanced)</option>
          <option value="65-35">65% / 35% (Wide Left)</option>
        </select>
      </div>
      {renderColumn('left', block.leftBlocks)}
      {renderColumn('right', block.rightBlocks)}
    </div>
  );
};
