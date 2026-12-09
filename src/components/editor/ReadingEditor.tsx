import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { OpinionStatement, ReadingContent } from '../../types/book';

interface ReadingEditorProps {
  content: ReadingContent;
  onChange: (next: ReadingContent) => void;
}

export const ReadingEditor: React.FC<ReadingEditorProps> = ({ content, onChange }) => {
  const updateField = <K extends keyof ReadingContent>(key: K, value: ReadingContent[K]) => {
    onChange({ ...content, [key]: value });
  };

  const updateStatement = (index: number, patch: Partial<OpinionStatement>) => {
    const next = content.statements.map((item, idx) => (idx === index ? { ...item, ...patch } : item));
    updateField('statements', next);
  };

  const addStatement = () => {
    updateField('statements', [
      ...content.statements,
      {
        id: `st-${Date.now().toString(36)}`,
        text: 'New pre-reading statement.',
        writerOpinion: 'Agree',
      },
    ]);
  };

  const removeStatement = (index: number) => {
    updateField(
      'statements',
      content.statements.filter((_, idx) => idx !== index),
    );
  };

  const updateParagraph = (index: number, text: string) => {
    const next = content.paragraphs.map((p, idx) => (idx === index ? text : p));
    updateField('paragraphs', next);
  };

  const addParagraph = () => {
    updateField('paragraphs', [...content.paragraphs, 'New reading paragraph.']);
  };

  const removeParagraph = (index: number) => {
    updateField(
      'paragraphs',
      content.paragraphs.filter((_, idx) => idx !== index),
    );
  };

  const updateSummary = (index: number, text: string) => {
    const next = content.summaryPrompts.map((s, idx) => (idx === index ? text : s));
    updateField('summaryPrompts', next);
  };

  const addSummary = () => {
    updateField('summaryPrompts', [
      ...content.summaryPrompts,
      `${content.summaryPrompts.length + 1}. Summary completion prompt with @@keyword@@.`,
    ]);
  };

  const removeSummary = (index: number) => {
    updateField(
      'summaryPrompts',
      content.summaryPrompts.filter((_, idx) => idx !== index),
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Fields */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1">
          Page Header
        </h3>
        <div className="grid grid-cols-1 gap-2.5">
          <div>
            <label htmlFor="reading-unit-label" className="block text-[11px] font-medium text-slate-600 mb-1">
              Unit Kicker
            </label>
            <input
              id="reading-unit-label"
              type="text"
              value={content.unitLabel}
              onChange={(e) => updateField('unitLabel', e.target.value)}
              className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5 text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="reading-activity-title" className="block text-[11px] font-medium text-slate-600 mb-1">
              Activity Heading
            </label>
            <input
              id="reading-activity-title"
              type="text"
              value={content.activityTitle}
              onChange={(e) => updateField('activityTitle', e.target.value)}
              className="w-full text-xs font-medium border border-slate-300 rounded-md px-2.5 py-1.5 text-slate-900"
            />
          </div>
        </div>
      </section>

      {/* Pre-Reading Statements */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-1">
          <h3 className="text-xs font-bold text-slate-900">
            Pre-Reading Statements ({content.statements.length})
          </h3>
          <button
            type="button"
            onClick={addStatement}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add Statement
          </button>
        </div>

        <div>
          <label htmlFor="pre-reading-inst" className="block text-[11px] font-medium text-slate-600 mb-1">
            Instruction
          </label>
          <input
            id="pre-reading-inst"
            type="text"
            value={content.preReadingInstruction}
            onChange={(e) => updateField('preReadingInstruction', e.target.value)}
            className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
          />
        </div>

        <div className="space-y-2">
          {content.statements.map((st, idx) => (
            <div key={st.id} className="flex items-start gap-2 bg-slate-50 p-2 rounded-md border border-slate-200">
              <span className="text-[11px] font-mono-tabular font-semibold text-slate-500 pt-1.5 w-4 shrink-0">
                {idx + 1}.
              </span>
              <div className="flex-1 space-y-1.5">
                <input
                  type="text"
                  aria-label={`Statement ${idx + 1} text`}
                  value={st.text}
                  onChange={(e) => updateStatement(idx, { text: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                />
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">Writer’s Opinion (Teacher Key):</span>
                  <select
                    aria-label={`Statement ${idx + 1} writer opinion`}
                    value={st.writerOpinion}
                    onChange={(e) =>
                      updateStatement(idx, {
                        writerOpinion: e.target.value as OpinionStatement['writerOpinion'],
                      })
                    }
                    className="text-[11px] border border-slate-300 rounded px-2 py-0.5 bg-white"
                  >
                    <option value="A">A (Agree)</option>
                    <option value="D">D (Disagree)</option>
                    <option value="N">N (Not Given)</option>
                    <option value="Agree">Agree</option>
                    <option value="Disagree">Disagree</option>
                    <option value="Partly Agree">Partly Agree</option>
                  </select>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeStatement(idx)}
                aria-label={`Remove statement ${idx + 1}`}
                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Reading Passage */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-1">
          <h3 className="text-xs font-bold text-slate-900">
            Reading Passage ({content.paragraphs.length} paragraphs)
          </h3>
          <button
            type="button"
            onClick={addParagraph}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add Paragraph
          </button>
        </div>

        <p className="text-[11px] text-slate-500">
          Wrap any target word in <code className="font-mono-tabular bg-slate-100 px-1 rounded">@@word@@</code> to render Student cloze blanks and Teacher answer highlights automatically.
        </p>

        <div className="grid grid-cols-1 gap-2">
          <div>
            <label htmlFor="passage-title" className="block text-[11px] font-medium text-slate-600 mb-1">
              Passage Title
            </label>
            <input
              id="passage-title"
              type="text"
              value={content.passageTitle}
              onChange={(e) => updateField('passageTitle', e.target.value)}
              className="w-full text-xs font-semibold border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>
          <div>
            <label htmlFor="passage-inst" className="block text-[11px] font-medium text-slate-600 mb-1">
              Reading Instruction
            </label>
            <input
              id="passage-inst"
              type="text"
              value={content.passageInstruction}
              onChange={(e) => updateField('passageInstruction', e.target.value)}
              className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {content.paragraphs.map((para, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor={`para-${idx}`} className="text-[11px] font-medium text-slate-600">
                  Paragraph {idx + 1}
                </label>
                {content.paragraphs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeParagraph(idx)}
                    className="text-[11px] text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <textarea
                id={`para-${idx}`}
                rows={4}
                value={para}
                onChange={(e) => updateParagraph(idx, e.target.value)}
                className="w-full text-xs leading-relaxed border border-slate-300 rounded-md px-2.5 py-2 bg-white"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Summary Task */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-1">
          <h3 className="text-xs font-bold text-slate-900">Summary Task</h3>
          <button
            type="button"
            onClick={addSummary}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add Prompt
          </button>
        </div>

        <div>
          <label htmlFor="summary-inst" className="block text-[11px] font-medium text-slate-600 mb-1">
            Summary Instruction
          </label>
          <input
            id="summary-inst"
            type="text"
            value={content.summaryInstruction}
            onChange={(e) => updateField('summaryInstruction', e.target.value)}
            className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
          />
        </div>

        <div className="space-y-2">
          {content.summaryPrompts.map((prompt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                aria-label={`Summary prompt ${idx + 1}`}
                value={prompt}
                onChange={(e) => updateSummary(idx, e.target.value)}
                className="flex-1 text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
              />
              <button
                type="button"
                onClick={() => removeSummary(idx)}
                aria-label={`Remove summary prompt ${idx + 1}`}
                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
