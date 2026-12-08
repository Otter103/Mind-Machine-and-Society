import React, { useState } from 'react';
import { Check, Copy, Headphones, FileText, Plus, Trash2 } from 'lucide-react';
import type { AudioMetadata, ListeningScriptContent, PhoneticOverride, ScriptLine } from '../../types/book';
import { buildAudioProductionBlocks, formatTtsExportText } from '../../utils/cloze';

interface ListeningScriptEditorProps {
  content: ListeningScriptContent;
  audioMetadata?: AudioMetadata;
  onChange: (next: ListeningScriptContent) => void;
}

export const ListeningScriptEditor: React.FC<ListeningScriptEditorProps> = ({
  content,
  audioMetadata,
  onChange,
}) => {
  const [viewMode, setViewMode] = useState<'print' | 'audio'>('print');
  const [copied, setCopied] = useState(false);

  const updateField = <K extends keyof ListeningScriptContent>(
    key: K,
    value: ListeningScriptContent[K],
  ) => {
    onChange({ ...content, [key]: value });
  };

  const updateLine = (index: number, patch: Partial<ScriptLine>) => {
    const next = content.lines.map((ln, idx) => (idx === index ? { ...ln, ...patch } : ln));
    updateField('lines', next);
  };

  const addLine = () => {
    const lastSpeaker = content.lines[content.lines.length - 1]?.speaker;
    const nextSpeaker = lastSpeaker === 'David' ? 'Sarah' : 'David';
    updateField('lines', [
      ...content.lines,
      { id: `ln-${Date.now().toString(36)}`, speaker: nextSpeaker, text: '' },
    ]);
  };

  const removeLine = (index: number) => {
    updateField(
      'lines',
      content.lines.filter((_, idx) => idx !== index),
    );
  };

  const updateOverride = (index: number, patch: Partial<PhoneticOverride>) => {
    const next = content.phoneticOverrides.map((ov, idx) =>
      idx === index ? { ...ov, ...patch } : ov,
    );
    updateField('phoneticOverrides', next);
  };

  const addOverride = () => {
    updateField('phoneticOverrides', [
      ...content.phoneticOverrides,
      { id: `ov-${Date.now().toString(36)}`, printTerm: '', ttsText: '' },
    ]);
  };

  const removeOverride = (index: number) => {
    updateField(
      'phoneticOverrides',
      content.phoneticOverrides.filter((_, idx) => idx !== index),
    );
  };

  const audioBlocks = buildAudioProductionBlocks(content.lines, content.phoneticOverrides);
  const ttsExportText = formatTtsExportText(content.lines, content.phoneticOverrides);

  const handleCopyTts = async () => {
    try {
      await navigator.clipboard.writeText(ttsExportText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via textarea for restricted clipboard contexts
      const ta = document.createElement('textarea');
      ta.value = ttsExportText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-5">
      {/* Audio Production View Mode Switcher */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div
          className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg shrink-0"
          role="group"
          aria-label="Script View Mode"
        >
          <button
            type="button"
            onClick={() => setViewMode('print')}
            aria-pressed={viewMode === 'print'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'print'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Print / Cloze
          </button>
          <button
            type="button"
            onClick={() => setViewMode('audio')}
            aria-pressed={viewMode === 'audio'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'audio'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Headphones className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Audio Production View
          </button>
        </div>

        {viewMode === 'audio' && (
          <button
            type="button"
            onClick={handleCopyTts}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Copy for TTS
              </>
            )}
          </button>
        )}
      </div>

      {viewMode === 'audio' ? (
        <div className="space-y-4" data-testid="audio-production-view">
          <div className="bg-slate-50 border border-slate-200 rounded-md p-3 space-y-1">
            <div className="text-xs font-bold text-slate-900">
              Clean Multi-Speaker TTS Script (Gemini 3.8 Flash Ready)
            </div>
            <p className="text-[11px] text-slate-600">
              All <code className="font-mono-tabular">@@cloze@@</code> delimiters stripped and phonetic STEM overrides applied automatically.
            </p>
            {audioMetadata && (
              <div className="text-[11px] font-mono-tabular text-slate-500 pt-1">
                Voice Cast · Lecturer: {audioMetadata.lecturerVoice} · David: {audioMetadata.davidVoice} · Sarah: {audioMetadata.sarahVoice}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            {audioBlocks.map((block) => (
              <div
                key={block.id}
                className="bg-white border border-slate-200 rounded-md p-3 space-y-1.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <span className="text-xs font-bold text-slate-900">{block.speaker}</span>
                  {block.appliedOverrides.length > 0 && (
                    <span className="text-[11px] text-blue-700 font-medium">
                      TTS: {block.appliedOverrides.join(' · ')}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-800 leading-relaxed">{block.spokenText}</p>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tts-raw-export" className="block text-[11px] font-semibold text-slate-600">
              Plain-Text TTS Export Preview
            </label>
            <textarea
              id="tts-raw-export"
              readOnly
              rows={7}
              value={ttsExportText}
              className="w-full text-xs font-mono-tabular leading-relaxed bg-slate-50 border border-slate-200 rounded-md p-2.5 text-slate-800"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Script Metadata */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1">
              Script Header &amp; Context
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="script-section-label" className="block text-[11px] font-medium text-slate-600 mb-1">
                  Section Label
                </label>
                <input
                  id="script-section-label"
                  type="text"
                  value={content.sectionLabel}
                  onChange={(e) => updateField('sectionLabel', e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
                />
              </div>
              <div>
                <label htmlFor="script-track-code" className="block text-[11px] font-medium text-slate-600 mb-1">
                  Audio Track Label
                </label>
                <input
                  id="script-track-code"
                  type="text"
                  value={content.trackCode}
                  onChange={(e) => updateField('trackCode', e.target.value)}
                  className="w-full text-xs font-mono-tabular border border-slate-300 rounded-md px-2.5 py-1.5"
                />
              </div>
            </div>
            <div>
              <label htmlFor="script-title" className="block text-[11px] font-medium text-slate-600 mb-1">
                Activity Title
              </label>
              <input
                id="script-title"
                type="text"
                value={content.activityTitle}
                onChange={(e) => updateField('activityTitle', e.target.value)}
                className="w-full text-xs font-medium border border-slate-300 rounded-md px-2.5 py-1.5"
              />
            </div>
            <div>
              <label htmlFor="script-instruction" className="block text-[11px] font-medium text-slate-600 mb-1">
                Student Instruction
              </label>
              <input
                id="script-instruction"
                type="text"
                value={content.instruction}
                onChange={(e) => updateField('instruction', e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
              />
            </div>
            <div>
              <label htmlFor="script-context" className="block text-[11px] font-medium text-slate-600 mb-1">
                Scene Context Note
              </label>
              <textarea
                id="script-context"
                rows={2}
                value={content.contextNote}
                onChange={(e) => updateField('contextNote', e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
              />
            </div>
          </section>

          {/* Dialogue Lines */}
          <section className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1">
              <h3 className="text-xs font-bold text-slate-900">
                Dialogue Lines ({content.lines.length})
              </h3>
              <button
                type="button"
                onClick={addLine}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Line
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Use <code className="font-mono-tabular bg-slate-100 px-1 rounded">@@word@@</code> for Student print blanks; Audio Production View strips them automatically.
            </p>

            <div className="space-y-2.5">
              {content.lines.map((line, idx) => (
                <div
                  key={line.id}
                  className="bg-slate-50 border border-slate-200 rounded-md p-2.5 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Line ${idx + 1} speaker`}
                      value={line.speaker}
                      onChange={(e) => updateLine(idx, { speaker: e.target.value })}
                      placeholder="Speaker"
                      className="w-28 text-xs font-semibold border border-slate-300 rounded px-2 py-1 bg-white"
                    />
                    <span className="text-[11px] font-mono-tabular text-slate-400">
                      Turn {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeLine(idx)}
                      aria-label={`Delete turn ${idx + 1}`}
                      className="ml-auto p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    aria-label={`Line ${idx + 1} dialogue text`}
                    value={line.text}
                    onChange={(e) => updateLine(idx, { text: e.target.value })}
                    className="w-full text-xs leading-relaxed border border-slate-300 rounded px-2.5 py-1.5 bg-white"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Phonetic / TTS Overrides */}
          <section className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1">
              <h3 className="text-xs font-bold text-slate-900">
                Phonetic / TTS Overrides ({content.phoneticOverrides.length})
              </h3>
              <button
                type="button"
                onClick={addOverride}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Override
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Keep print crisp (e.g. “44.1 kHz”) while giving TTS clear spoken phrasing (“forty-four point one kilohertz”).
            </p>

            <div className="space-y-2">
              {content.phoneticOverrides.map((ov, idx) => (
                <div key={ov.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label={`Phonetic print term ${idx + 1}`}
                    value={ov.printTerm}
                    onChange={(e) => updateOverride(idx, { printTerm: e.target.value })}
                    placeholder="Print term (e.g. 44.1 kHz)"
                    className="w-32 text-xs font-mono-tabular border border-slate-300 rounded px-2 py-1.5 bg-white"
                  />
                  <span className="text-xs text-slate-400" aria-hidden="true">
                    →
                  </span>
                  <input
                    type="text"
                    aria-label={`Phonetic TTS pronunciation ${idx + 1}`}
                    value={ov.ttsText}
                    onChange={(e) => updateOverride(idx, { ttsText: e.target.value })}
                    placeholder="TTS spoken form"
                    className="flex-1 text-xs border border-slate-300 rounded px-2 py-1.5 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => removeOverride(idx)}
                    aria-label={`Remove phonetic override ${idx + 1}`}
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
