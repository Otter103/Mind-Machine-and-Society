import React, { useState } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';
import type { GiftQuestion, Unit, VocabItem } from '../../types/book';

interface UnitMetaEditorProps {
  unit: Unit;
  onChange: (next: Unit) => void;
}

export const UnitMetaEditor: React.FC<UnitMetaEditorProps> = ({ unit, onChange }) => {
  const [activeTab, setActiveTab] = useState<'vocab' | 'audio' | 'gift'>('vocab');
  const [copiedGift, setCopiedGift] = useState(false);

  const addVocab = () => {
    const next: VocabItem[] = [
      ...unit.vocabBank,
      { word: '', pos: 'n.', japanese: '', example: '' },
    ];
    onChange({ ...unit, vocabBank: next });
  };

  const updateVocab = (idx: number, patch: Partial<VocabItem>) => {
    const next = unit.vocabBank.map((v, i) => (i === idx ? { ...v, ...patch } : v));
    onChange({ ...unit, vocabBank: next });
  };

  const removeVocab = (idx: number) => {
    onChange({ ...unit, vocabBank: unit.vocabBank.filter((_, i) => i !== idx) });
  };

  const addGift = () => {
    const next: GiftQuestion[] = [
      ...unit.giftQuestions,
      {
        category: `Unit${unit.unitNumber}/General`,
        questionType: 'multiple-choice',
        prompt: 'New engineering comprehension question?',
        answer: 'Correct answer',
        distractors: ['Distractor 1', 'Distractor 2', 'Distractor 3'],
        explanation: '',
      },
    ];
    onChange({ ...unit, giftQuestions: next });
  };

  const updateGift = (idx: number, patch: Partial<GiftQuestion>) => {
    const next = unit.giftQuestions.map((g, i) => (i === idx ? { ...g, ...patch } : g));
    onChange({ ...unit, giftQuestions: next });
  };

  const removeGift = (idx: number) => {
    onChange({ ...unit, giftQuestions: unit.giftQuestions.filter((_, i) => i !== idx) });
  };

  const formatMoodleGift = () => {
    return unit.giftQuestions
      .map((q) => {
        const header = `$CATEGORY: ${q.category}\n::${q.category}:: ${q.prompt} {`;
        if (q.questionType === 'short-answer') {
          return `${header}=${q.answer}}`;
        }
        const options = [`  =${q.answer}`, ...q.distractors.map((d) => `  ~${d}`)].join('\n');
        return `${header}\n${options}\n}`;
      })
      .join('\n\n');
  };

  const handleCopyGift = async () => {
    const text = formatMoodleGift();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedGift(true);
    window.setTimeout(() => setCopiedGift(false), 1800);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
      <div className="space-y-2 border-b border-slate-200 pb-3">
        <div className="text-[11px] font-semibold text-slate-400">
          Unit {unit.unitNumber} Metadata &amp; Curriculum Assets
        </div>
        <input
          type="text"
          aria-label="Unit title"
          value={unit.title}
          onChange={(e) => onChange({ ...unit, title: e.target.value })}
          className="w-full text-sm font-bold text-slate-900 border border-slate-300 rounded-md px-2.5 py-1.5"
        />
      </div>

      {/* Sub-tabs */}
      <div
        className="grid grid-cols-3 gap-1 p-0.5 bg-slate-100 rounded-lg border border-slate-200"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'vocab'}
          onClick={() => setActiveTab('vocab')}
          className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
            activeTab === 'vocab' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
          }`}
        >
          Vocab ({unit.vocabBank.length}/35)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'audio'}
          onClick={() => setActiveTab('audio')}
          className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
            activeTab === 'audio' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
          }`}
        >
          Audio Voices
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'gift'}
          onClick={() => setActiveTab('gift')}
          className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
            activeTab === 'gift' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
          }`}
        >
          GIFT ({unit.giftQuestions.length})
        </button>
      </div>

      {activeTab === 'vocab' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              Target Vocabulary Bank ({unit.vocabBank.length} words)
            </span>
            <button
              type="button"
              onClick={addVocab}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Word
            </button>
          </div>

          <div className="space-y-2">
            {unit.vocabBank.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-md p-2.5 space-y-1.5"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono-tabular text-slate-400 w-5">{idx + 1}.</span>
                  <input
                    type="text"
                    value={item.word}
                    onChange={(e) => updateVocab(idx, { word: e.target.value })}
                    placeholder="Word"
                    className="flex-1 text-xs font-semibold border border-slate-300 rounded px-2 py-1 bg-white"
                  />
                  <input
                    type="text"
                    value={item.pos}
                    onChange={(e) => updateVocab(idx, { pos: e.target.value })}
                    placeholder="pos"
                    className="w-14 text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                  />
                  <input
                    type="text"
                    value={item.japanese}
                    onChange={(e) => updateVocab(idx, { japanese: e.target.value })}
                    placeholder="日本語訳"
                    className="w-28 text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => removeVocab(idx)}
                    aria-label={`Remove vocab ${item.word || idx + 1}`}
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={item.example}
                  onChange={(e) => updateVocab(idx, { example: e.target.value })}
                  placeholder="Example sentence"
                  className="w-full text-xs border border-slate-200 rounded px-2 py-1 bg-white text-slate-700"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'audio' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">
            Configure Gemini TTS voice assignments stored in this unit’s JSON schema.
          </p>
          <div className="space-y-3">
            <div>
              <label htmlFor="voice-lecturer" className="block text-xs font-medium text-slate-700 mb-1">
                Lecturer Voice
              </label>
              <input
                id="voice-lecturer"
                type="text"
                value={unit.audioMetadata.lecturerVoice}
                onChange={(e) =>
                  onChange({
                    ...unit,
                    audioMetadata: { ...unit.audioMetadata, lecturerVoice: e.target.value },
                  })
                }
                className="w-full text-xs font-mono-tabular border border-slate-300 rounded-md px-2.5 py-1.5"
              />
            </div>
            <div>
              <label htmlFor="voice-david" className="block text-xs font-medium text-slate-700 mb-1">
                David Voice
              </label>
              <input
                id="voice-david"
                type="text"
                value={unit.audioMetadata.davidVoice}
                onChange={(e) =>
                  onChange({
                    ...unit,
                    audioMetadata: { ...unit.audioMetadata, davidVoice: e.target.value },
                  })
                }
                className="w-full text-xs font-mono-tabular border border-slate-300 rounded-md px-2.5 py-1.5"
              />
            </div>
            <div>
              <label htmlFor="voice-sarah" className="block text-xs font-medium text-slate-700 mb-1">
                Sarah Voice
              </label>
              <input
                id="voice-sarah"
                type="text"
                value={unit.audioMetadata.sarahVoice}
                onChange={(e) =>
                  onChange({
                    ...unit,
                    audioMetadata: { ...unit.audioMetadata, sarahVoice: e.target.value },
                  })
                }
                className="w-full text-xs font-mono-tabular border border-slate-300 rounded-md px-2.5 py-1.5"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'gift' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={addGift}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Question
            </button>
            {unit.giftQuestions.length > 0 && (
              <button
                type="button"
                onClick={handleCopyGift}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-900 text-white rounded cursor-pointer"
              >
                {copiedGift ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedGift ? 'Copied GIFT' : 'Copy Moodle GIFT'}
              </button>
            )}
          </div>

          {unit.giftQuestions.map((q, idx) => (
            <div key={idx} className="bg-slate-50 border border-slate-200 rounded-md p-3 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={q.category}
                  onChange={(e) => updateGift(idx, { category: e.target.value })}
                  placeholder="Category"
                  className="flex-1 text-xs font-mono-tabular border border-slate-300 rounded px-2 py-1 bg-white"
                />
                <select
                  value={q.questionType}
                  onChange={(e) =>
                    updateGift(idx, { questionType: e.target.value as GiftQuestion['questionType'] })
                  }
                  className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                >
                  <option value="multiple-choice">Multiple Choice</option>
                  <option value="short-answer">Short Answer</option>
                  <option value="true-false">True / False</option>
                  <option value="matching">Matching</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeGift(idx)}
                  aria-label={`Remove GIFT question ${idx + 1}`}
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={q.prompt}
                onChange={(e) => updateGift(idx, { prompt: e.target.value })}
                placeholder="Question prompt"
                className="w-full text-xs border border-slate-300 rounded px-2 py-1.5 bg-white"
              />
              <input
                type="text"
                value={q.answer}
                onChange={(e) => updateGift(idx, { answer: e.target.value })}
                placeholder="Correct answer"
                className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
              />
              <input
                type="text"
                value={q.explanation}
                onChange={(e) => updateGift(idx, { explanation: e.target.value })}
                placeholder="Feedback / explanation"
                className="w-full text-xs border border-slate-200 rounded px-2 py-1 bg-white text-slate-600"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
