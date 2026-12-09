import React from 'react';
import type {
  DescribeItContent,
  DescribeItItem,
  DescribeItMode,
  GraphicLayoutMode,
  TechnicalGraphicId,
} from '../../types/book';
import { DESCRIBE_IT_MODE_LIST, DESCRIBE_IT_PRESETS } from '../../utils/describeItPresets';
import { ImageUploadSlot } from './ImageUploadSlot';

interface DescribeItEditorProps {
  content: DescribeItContent;
  onChange: (next: DescribeItContent) => void;
}

const GRAPHIC_OPTIONS: { id: TechnicalGraphicId; label: string }[] = [
  { id: 'tape-measure', label: 'Tape Measure (Orthographic)' },
  { id: 'screwdriver', label: 'Screwdriver (Phillips #2)' },
  { id: 'caliper', label: 'Vernier Caliper (150 mm)' },
  { id: 'gear-train', label: 'Gear Train (3:1 Reduction)' },
  { id: 'circuit-flow', label: 'ADC / Signal Flow Diagram' },
  { id: 'lab-beaker', label: 'Lab Beaker & Thermal Probe' },
  { id: 'tensile-rig', label: 'Generic Vector Figure Box' },
];

export const DescribeItEditor: React.FC<DescribeItEditorProps> = ({ content, onChange }) => {
  const handleModeChange = (nextMode: DescribeItMode) => {
    const preset = DESCRIBE_IT_PRESETS[nextMode];
    onChange({
      ...content,
      mode: nextMode,
      targetGrammarHeading: preset.targetGrammarHeading,
      grammarRows: [...preset.grammarRows],
      instruction: preset.defaultInstruction,
      guidedPracticeInstruction: preset.defaultInstruction,
      stages: [...preset.stages] as DescribeItContent['stages'],
      modelDialogue: [...preset.modelDialogue],
      modelItem: {
        ...content.modelItem,
        modelSentences: [...preset.defaultModelSentences],
      },
    });
  };

  const updateStage = (idx: 0 | 1 | 2, field: 'label' | 'stem', value: string) => {
    const nextStages = [...content.stages] as DescribeItContent['stages'];
    nextStages[idx] = { ...nextStages[idx], [field]: value };
    onChange({ ...content, stages: nextStages });
  };

  const updateDialogue = (idx: number, field: 'speaker' | 'text', value: string) => {
    const nextDialogue = content.modelDialogue.map((row, i) =>
      i === idx ? { ...row, [field]: value } : row,
    );
    onChange({ ...content, modelDialogue: nextDialogue });
  };

  const updateModelItem = (patch: Partial<DescribeItItem>) => {
    onChange({ ...content, modelItem: { ...content.modelItem, ...patch } });
  };

  const updatePracticeItem = (idx: number, patch: Partial<DescribeItItem>) => {
    const next = content.practiceItems.map((item, i) =>
      i === idx ? { ...item, ...patch } : item,
    );
    onChange({ ...content, practiceItems: next });
  };

  return (
    <div className="space-y-6">
      {/* Mode & Container Layout Controls */}
      <section className="space-y-3 bg-slate-50 border border-slate-200 rounded-md p-3">
        <div className="space-y-1.5">
          <label htmlFor="describe-it-mode" className="block text-xs font-bold text-slate-900">
            Describe It Pedagogical Mode
          </label>
          <select
            id="describe-it-mode"
            value={content.mode}
            onChange={(e) => handleModeChange(e.target.value as DescribeItMode)}
            className="w-full text-xs font-semibold border border-slate-300 rounded-md px-2.5 py-2 bg-white text-slate-900"
          >
            {DESCRIBE_IT_MODE_LIST.map((preset) => (
              <option key={preset.mode} value={preset.mode}>
                {preset.shortLabel} ({preset.flowSummary})
              </option>
            ))}
          </select>
          <p className="text-[11px] text-slate-500">
            Switching modes updates the 3-step prompt stems and model dialogue frame while preserving exact printable graphic container dimensions.
          </p>
        </div>

        <div className="space-y-1.5">
          <span className="block text-[11px] font-semibold text-slate-700">
            Printable Graphic Container Size
          </span>
          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Graphic Container Layout">
            {(
              [
                { value: 'split', label: 'Split · 70 × 60 mm' },
                { value: 'full-width', label: 'Full-Width · 140 × 60 mm' },
              ] as { value: GraphicLayoutMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...content, graphicLayout: opt.value })}
                aria-pressed={content.graphicLayout === opt.value}
                className={`py-1.5 px-2 text-[11px] font-semibold font-mono-tabular rounded border cursor-pointer ${
                  content.graphicLayout === opt.value
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Header Fields */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1">
          Activity Header
        </h3>
        <div>
          <label htmlFor="desc-unit-label" className="block text-[11px] font-medium text-slate-600 mb-1">
            Unit Kicker
          </label>
          <input
            id="desc-unit-label"
            type="text"
            value={content.unitLabel}
            onChange={(e) => onChange({ ...content, unitLabel: e.target.value })}
            className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
          />
        </div>
        <div>
          <label htmlFor="desc-title" className="block text-[11px] font-medium text-slate-600 mb-1">
            Activity Title
          </label>
          <input
            id="desc-title"
            type="text"
            value={content.activityTitle}
            onChange={(e) => onChange({ ...content, activityTitle: e.target.value })}
            className="w-full text-xs font-medium border border-slate-300 rounded-md px-2.5 py-1.5"
          />
        </div>
        <div>
          <label htmlFor="desc-inst" className="block text-[11px] font-medium text-slate-600 mb-1">
            Instruction
          </label>
          <textarea
            id="desc-inst"
            rows={2}
            value={content.instruction}
            onChange={(e) => onChange({ ...content, instruction: e.target.value })}
            className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
          />
        </div>
      </section>

      {/* 3-Stage Writing Prompt Stems */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1">
          3-Step Guided Writing Stems
        </h3>
        {content.stages.map((stage, idx) => (
          <div key={idx} className="bg-slate-50 border border-slate-200 rounded-md p-2.5 space-y-1.5">
            <input
              type="text"
              aria-label={`Stage ${idx + 1} label`}
              value={stage.label}
              onChange={(e) => updateStage(idx as 0 | 1 | 2, 'label', e.target.value)}
              className="w-full text-xs font-semibold border border-slate-300 rounded px-2 py-1 bg-white"
            />
            <textarea
              rows={2}
              aria-label={`Stage ${idx + 1} writing stem`}
              value={stage.stem}
              onChange={(e) => updateStage(idx as 0 | 1 | 2, 'stem', e.target.value)}
              className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
            />
          </div>
        ))}
      </section>

      {/* Model Dialogue Frame */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1">
          Model Dialogue Frame
        </h3>
        <div className="space-y-2">
          {content.modelDialogue.map((turn, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <input
                type="text"
                aria-label={`Dialogue turn ${idx + 1} speaker`}
                value={turn.speaker}
                onChange={(e) => updateDialogue(idx, 'speaker', e.target.value)}
                className="w-24 text-xs font-semibold border border-slate-300 rounded px-2 py-1.5"
              />
              <textarea
                rows={2}
                aria-label={`Dialogue turn ${idx + 1} text`}
                value={turn.text}
                onChange={(e) => updateDialogue(idx, 'text', e.target.value)}
                className="flex-1 text-xs border border-slate-300 rounded px-2 py-1.5"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Model Item & Practice Items */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1">
          Workshop Items &amp; Technical Drawings
        </h3>

        {/* Model Item */}
        <div className="border border-slate-200 rounded-md p-3 space-y-2 bg-white">
          <div className="text-[11px] font-bold text-slate-500">Model Item</div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              aria-label="Model item name"
              value={content.modelItem.name}
              onChange={(e) => updateModelItem({ name: e.target.value })}
              className="text-xs font-semibold border border-slate-300 rounded px-2 py-1.5"
            />
            <select
              aria-label="Model item graphic"
              value={content.modelItem.graphicId}
              onChange={(e) =>
                updateModelItem({ graphicId: e.target.value as TechnicalGraphicId })
              }
              className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white"
            >
              {GRAPHIC_OPTIONS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
          <ImageUploadSlot
            compact
            label="Replace Model Item Image"
            assetId={content.modelItem.customImageId}
            onChangeAssetId={(nextId) => updateModelItem({ customImageId: nextId })}
          />
          <input
            type="text"
            aria-label="Model item caption"
            value={content.modelItem.caption}
            onChange={(e) => updateModelItem({ caption: e.target.value })}
            placeholder="Figure caption"
            className="w-full text-xs border border-slate-300 rounded px-2 py-1.5"
          />
          <input
            type="text"
            aria-label="Model item specs"
            value={content.modelItem.specs}
            onChange={(e) => updateModelItem({ specs: e.target.value })}
            placeholder="Technical specifications"
            className="w-full text-xs border border-slate-300 rounded px-2 py-1.5"
          />
        </div>

        {/* Practice Items A & B */}
        {content.practiceItems.map((item, idx) => (
          <div key={item.id} className="border border-slate-200 rounded-md p-3 space-y-2 bg-white">
            <div className="text-[11px] font-bold text-slate-500">{item.roleLabel}</div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                aria-label={`${item.roleLabel} name`}
                value={item.name}
                onChange={(e) => updatePracticeItem(idx, { name: e.target.value })}
                className="text-xs font-semibold border border-slate-300 rounded px-2 py-1.5"
              />
              <select
                aria-label={`${item.roleLabel} graphic`}
                value={item.graphicId}
                onChange={(e) =>
                  updatePracticeItem(idx, { graphicId: e.target.value as TechnicalGraphicId })
                }
                className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white"
              >
                {GRAPHIC_OPTIONS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
            <ImageUploadSlot
              compact
              label={`Replace ${item.roleLabel} Image`}
              assetId={item.customImageId}
              onChangeAssetId={(nextId) => updatePracticeItem(idx, { customImageId: nextId })}
            />
            <input
              type="text"
              aria-label={`${item.roleLabel} caption`}
              value={item.caption}
              onChange={(e) => updatePracticeItem(idx, { caption: e.target.value })}
              placeholder="Figure caption"
              className="w-full text-xs border border-slate-300 rounded px-2 py-1.5"
            />
            <input
              type="text"
              aria-label={`${item.roleLabel} specs`}
              value={item.specs}
              onChange={(e) => updatePracticeItem(idx, { specs: e.target.value })}
              placeholder="Technical specifications"
              className="w-full text-xs border border-slate-300 rounded px-2 py-1.5"
            />
          </div>
        ))}
      </section>
    </div>
  );
};
