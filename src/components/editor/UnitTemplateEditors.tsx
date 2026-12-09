import React, { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import type {
  BookPage,
  ConversationFlowContent,
  ConversationQuestionsContent,
  DiscussionPracticeContent,
  DiscussionPrepContent,
  GrammarGameContent,
  HeadingStyleLevel,
  LectureFactMythContent,
  PresentationDayContent,
  PresentationPrepContent,
  ReadingExchangeContent,
  StoriesReviewContent,
  TechTalkContent,
  TechTalkHomeworkContent,
  UnitOpenerContent,
} from '../../types/book';
import { ImageUploadSlot } from './ImageUploadSlot';

const FieldLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="block text-[11px] font-medium text-slate-600 mb-1">{children}</span>
);

const SectionTitle: React.FC<{ children: React.ReactNode; right?: React.ReactNode }> = ({
  children,
  right,
}) => (
  <div className="flex items-center justify-between border-b border-slate-100 pb-1">
    <h3 className="text-xs font-bold text-slate-900">{children}</h3>
    {right}
  </div>
);

const HeadingLevelSelect: React.FC<{
  label: string;
  value: HeadingStyleLevel;
  onChange: (next: HeadingStyleLevel) => void;
}> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between gap-2">
    <span className="text-[11px] font-medium text-slate-600">{label}</span>
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as HeadingStyleLevel)}
      className="text-[11px] font-medium border border-slate-300 rounded px-2 py-1 bg-white text-slate-800"
    >
      <option value="subhead">Activity Heading (matches Reading)</option>
      <option value="section">Section ■ Heading</option>
      <option value="banner">Large Banner Heading</option>
    </select>
  </div>
);

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export const UnitTemplateEditor: React.FC<{
  page: BookPage;
  onChange: (nextContent: BookPage['content']) => void;
}> = ({ page, onChange }) => {
  const [showOpenerImages, setShowOpenerImages] = useState(false);

  /* ---------------- 1. UNIT OPENER ---------------- */
  if (page.templateType === 'unit-opener') {
    const c = page.content as UnitOpenerContent;
    const set = <K extends keyof UnitOpenerContent>(k: K, v: UnitOpenerContent[K]) =>
      onChange({ ...c, [k]: v });

    const setTileCustomImage = (tileIndex: number, assetId: string | undefined) => {
      const next = Array.from({ length: 12 }, (_, idx) => c.imageGridCustomIds?.[idx] ?? '');
      next[tileIndex] = assetId ?? '';
      set('imageGridCustomIds', next);
    };

    const customTileCount = (c.imageGridCustomIds ?? []).filter(Boolean).length + (c.bottomFigureCustomImageId ? 1 : 0);

    return (
      <div className="space-y-5">
        <section className="space-y-2.5">
          <SectionTitle>Unit Banner &amp; Getting Ready</SectionTitle>
          <div>
            <FieldLabel>Unit Banner Heading</FieldLabel>
            <input
              type="text"
              value={c.unitBanner}
              onChange={(e) => set('unitBanner', e.target.value)}
              className="w-full text-xs font-semibold border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>
          <div>
            <FieldLabel>Getting Ready Prompt</FieldLabel>
            <input
              type="text"
              value={c.gettingReadyPrompt}
              onChange={(e) => set('gettingReadyPrompt', e.target.value)}
              className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>
          <div>
            <FieldLabel>4×3 Visual Grid Tile Labels (comma-separated, 12 items)</FieldLabel>
            <textarea
              rows={2}
              value={c.imageGridLabels.join(', ')}
              onChange={(e) =>
                set(
                  'imageGridLabels',
                  e.target.value.split(',').map((s) => s.trim()),
                )
              }
              className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>

          {/* Collapsible Uploaded Image Replacements */}
          <div className="border border-slate-200 rounded-md bg-slate-50/70 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowOpenerImages((prev) => !prev)}
              className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold text-slate-800 hover:bg-slate-100/80 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                {showOpenerImages ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                )}
                Replace Page Images (12 Tiles + Bottom Graphic)
              </span>
              {customTileCount > 0 && (
                <span className="text-[10px] font-mono-tabular px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                  {customTileCount} custom
                </span>
              )}
            </button>
            {showOpenerImages && (
              <div className="p-2.5 border-t border-slate-200 space-y-2.5">
                <div className="grid grid-cols-1 gap-2">
                  {Array.from({ length: 12 }, (_, idx) => (
                    <ImageUploadSlot
                      key={idx}
                      compact
                      label={`Tile ${idx + 1}: ${c.imageGridLabels[idx] || `Item ${idx + 1}`}`}
                      assetId={c.imageGridCustomIds?.[idx] || undefined}
                      onChangeAssetId={(nextId) => setTileCustomImage(idx, nextId)}
                    />
                  ))}
                </div>
                <ImageUploadSlot
                  label="Bottom Conceptual Graphic"
                  assetId={c.bottomFigureCustomImageId}
                  onChangeAssetId={(nextId) => set('bottomFigureCustomImageId', nextId)}
                />
              </div>
            )}
          </div>
        </section>

        <section className="space-y-2.5">
          <SectionTitle>Vocabulary Grid (5×7 = 35 cells)</SectionTitle>
          <p className="text-[11px] text-slate-500">
            One word per line (leave a line blank for an empty cell). To adjust the Japanese note space under every English word across all units, open <strong>Template Styles</strong> in the top bar.
          </p>
          <textarea
            rows={7}
            value={c.vocabGridWords.join('\n')}
            onChange={(e) => set('vocabGridWords', e.target.value.split('\n'))}
            className="w-full text-xs font-mono-tabular border border-slate-300 rounded-md px-2.5 py-1.5"
          />
          <div>
            <FieldLabel>Partner Quiz Prompt (one line per sentence)</FieldLabel>
            <textarea
              rows={2}
              value={c.quizLines.join('\n')}
              onChange={(e) => set('quizLines', e.target.value.split('\n'))}
              className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>
        </section>

        <section className="space-y-2.5">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('contextSentences', [
                    ...c.contextSentences,
                    'New sentence with @@target@@ word.',
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            }
          >
            Words in Context ({c.contextSentences.length})
          </SectionTitle>
          <p className="text-[11px] text-slate-500">
            Wrap blank words in <code className="bg-slate-100 px-1 rounded">@@word@@</code>.
          </p>
          <div className="space-y-1.5">
            {c.contextSentences.map((s, idx) => (
              <div key={idx} className="flex items-start gap-1.5">
                <span className="text-[11px] font-mono-tabular text-slate-400 pt-1.5 w-5">
                  {idx + 1}.
                </span>
                <input
                  type="text"
                  aria-label={`Context sentence ${idx + 1}`}
                  value={s}
                  onChange={(e) =>
                    set(
                      'contextSentences',
                      c.contextSentences.map((item, i) => (i === idx ? e.target.value : item)),
                    )
                  }
                  className="flex-1 text-xs border border-slate-300 rounded px-2 py-1"
                />
                <button
                  type="button"
                  aria-label={`Remove sentence ${idx + 1}`}
                  onClick={() =>
                    set(
                      'contextSentences',
                      c.contextSentences.filter((_, i) => i !== idx),
                    )
                  }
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
  }

  /* ---------------- 3. LECTURE & FACT OR MYTH ---------------- */
  if (page.templateType === 'lecture-fact-myth') {
    const c = page.content as LectureFactMythContent;
    const set = <K extends keyof LectureFactMythContent>(k: K, v: LectureFactMythContent[K]) =>
      onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2.5">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('lectureRows', [
                    ...c.lectureRows,
                    {
                      id: `lr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      era: 'New Era',
                      date: '@@Year / Period@@',
                      invention: '@@Key Innovation@@',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Row
              </button>
            }
          >
            Lecture Table ({c.lectureRows.length} rows)
          </SectionTitle>

          <div>
            <FieldLabel>Lecture Title</FieldLabel>
            <input
              type="text"
              value={c.lectureTitle}
              onChange={(e) => set('lectureTitle', e.target.value)}
              className="w-full text-xs font-semibold border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>

          <HeadingLevelSelect
            label="Lecture Heading Level"
            value={c.lectureHeadingLevel ?? 'subhead'}
            onChange={(level) => set('lectureHeadingLevel', level)}
          />

          <div>
            <FieldLabel>Table Column Headers</FieldLabel>
            <div className="grid grid-cols-3 gap-1.5">
              {[0, 1, 2].map((colIdx) => (
                <input
                  key={colIdx}
                  type="text"
                  aria-label={`Lecture column ${colIdx + 1} header`}
                  value={c.lectureHeaders[colIdx]}
                  onChange={(e) => {
                    const next = [...c.lectureHeaders] as [string, string, string];
                    next[colIdx] = e.target.value;
                    set('lectureHeaders', next);
                  }}
                  className="text-[11px] font-semibold border border-slate-300 rounded px-2 py-1 bg-white"
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {c.lectureRows.map((row, idx) => (
              <div key={row.id} className="bg-slate-50 border border-slate-200 rounded p-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono-tabular font-bold text-slate-500">
                    Row {idx + 1}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      aria-label={`Move lecture row ${idx + 1} up`}
                      onClick={() => set('lectureRows', moveItem(c.lectureRows, idx, idx - 1))}
                      className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === c.lectureRows.length - 1}
                      aria-label={`Move lecture row ${idx + 1} down`}
                      onClick={() => set('lectureRows', moveItem(c.lectureRows, idx, idx + 1))}
                      className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete lecture row ${idx + 1}`}
                      onClick={() =>
                        set(
                          'lectureRows',
                          c.lectureRows.filter((_, i) => i !== idx),
                        )
                      }
                      className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder={c.lectureHeaders[0]}
                    value={row.era}
                    onChange={(e) =>
                      set(
                        'lectureRows',
                        c.lectureRows.map((r, i) => (i === idx ? { ...r, era: e.target.value } : r)),
                      )
                    }
                    className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                  />
                  <input
                    type="text"
                    placeholder={`${c.lectureHeaders[1]} (@@cloze@@ supported)`}
                    value={row.date}
                    onChange={(e) =>
                      set(
                        'lectureRows',
                        c.lectureRows.map((r, i) => (i === idx ? { ...r, date: e.target.value } : r)),
                      )
                    }
                    className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder={`${c.lectureHeaders[2]} (@@cloze@@ supported)`}
                  value={row.invention}
                  onChange={(e) =>
                    set(
                      'lectureRows',
                      c.lectureRows.map((r, i) =>
                        i === idx ? { ...r, invention: e.target.value } : r,
                      ),
                    )
                  }
                  className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('factMythRows', [
                    ...c.factMythRows,
                    {
                      id: `fm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      statement: 'New statement to evaluate.',
                      answer: 'F',
                      truthNote: 'Add brief teacher explanation.',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Statement
              </button>
            }
          >
            Fact or Myth? ({c.factMythRows.length} rows)
          </SectionTitle>

          <div>
            <FieldLabel>Section Title</FieldLabel>
            <input
              type="text"
              value={c.factMythTitle}
              onChange={(e) => set('factMythTitle', e.target.value)}
              className="w-full text-xs font-semibold border border-slate-300 rounded-md px-2.5 py-1.5"
            />
          </div>

          <HeadingLevelSelect
            label="Fact or Myth Heading Level"
            value={c.factMythHeadingLevel ?? 'subhead'}
            onChange={(level) => set('factMythHeadingLevel', level)}
          />

          <div className="space-y-2">
            {c.factMythRows.map((row, idx) => (
              <div key={row.id} className="bg-slate-50 border border-slate-200 rounded p-2 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono-tabular font-bold text-slate-500">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={row.statement}
                    onChange={(e) =>
                      set(
                        'factMythRows',
                        c.factMythRows.map((r, i) =>
                          i === idx ? { ...r, statement: e.target.value } : r,
                        ),
                      )
                    }
                    className="flex-1 text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                  />
                  <select
                    aria-label={`Fact or Myth row ${idx + 1} answer`}
                    value={row.answer}
                    onChange={(e) =>
                      set(
                        'factMythRows',
                        c.factMythRows.map((r, i) =>
                          i === idx ? { ...r, answer: e.target.value as 'F' | 'M' } : r,
                        ),
                      )
                    }
                    className="text-xs font-semibold border border-slate-300 rounded px-1.5 py-1 bg-white"
                  >
                    <option value="F">Fact</option>
                    <option value="M">Myth</option>
                  </select>
                  <button
                    type="button"
                    aria-label={`Delete statement ${idx + 1}`}
                    onClick={() =>
                      set(
                        'factMythRows',
                        c.factMythRows.filter((_, i) => i !== idx),
                      )
                    }
                    className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Teacher Key: Truth / Short Note"
                  value={row.truthNote}
                  onChange={(e) =>
                    set(
                      'factMythRows',
                      c.factMythRows.map((r, i) =>
                        i === idx ? { ...r, truthNote: e.target.value } : r,
                      ),
                    )
                  }
                  className="w-full text-[11px] border border-slate-300 rounded px-2 py-1 bg-white"
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- 4. CONVERSATION FLOW ---------------- */
  if (page.templateType === 'conversation-flow') {
    const c = page.content as ConversationFlowContent;
    const set = <K extends keyof ConversationFlowContent>(k: K, v: ConversationFlowContent[K]) =>
      onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2.5">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('strategies', [
                    ...c.strategies,
                    {
                      id: `st-${Date.now()}`,
                      title: 'New Strategy',
                      description: 'Describe how students apply this strategy.',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Strategy
              </button>
            }
          >
            1. Conversation Strategies
          </SectionTitle>
          {c.strategies.map((st, idx) => (
            <div key={st.id} className="bg-slate-50 border border-slate-200 rounded p-2 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={st.title}
                  onChange={(e) =>
                    set(
                      'strategies',
                      c.strategies.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s)),
                    )
                  }
                  className="flex-1 text-xs font-semibold border border-slate-300 rounded px-2 py-1 bg-white"
                />
                <button
                  type="button"
                  aria-label={`Delete strategy ${idx + 1}`}
                  onClick={() =>
                    set(
                      'strategies',
                      c.strategies.filter((_, i) => i !== idx),
                    )
                  }
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={st.description}
                onChange={(e) =>
                  set(
                    'strategies',
                    c.strategies.map((s, i) =>
                      i === idx ? { ...s, description: e.target.value } : s,
                    ),
                  )
                }
                className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
              />
            </div>
          ))}
        </section>

        <section className="space-y-2.5">
          <SectionTitle>2. Flow Plan Diagram</SectionTitle>
          <ImageUploadSlot
            label="Conversation Flow Diagram Image"
            assetId={c.customDiagramImageId}
            onChangeAssetId={(nextId) => set('customDiagramImageId', nextId)}
          />
        </section>

        <section className="space-y-2.5">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('practiceRows', [
                    ...c.practiceRows,
                    {
                      id: `pr-${Date.now()}`,
                      step: `Step ${c.practiceRows.length + 1}`,
                      option1: '',
                      option2: '',
                      option3: '',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Row
              </button>
            }
          >
            3. Flow Practice Table ({c.practiceRows.length} rows)
          </SectionTitle>
          <div className="grid grid-cols-3 gap-1.5">
            {[0, 1, 2].map((i) => (
              <input
                key={i}
                type="text"
                value={c.optionHeaders[i]}
                onChange={(e) => {
                  const next = [...c.optionHeaders] as [string, string, string];
                  next[i] = e.target.value;
                  set('optionHeaders', next);
                }}
                className="text-[11px] font-semibold border border-slate-300 rounded px-2 py-1"
              />
            ))}
          </div>
          {c.practiceRows.map((row, idx) => (
            <div key={row.id} className="bg-slate-50 border border-slate-200 rounded p-2 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  aria-label={`Practice row ${idx + 1} step`}
                  value={row.step}
                  onChange={(e) =>
                    set(
                      'practiceRows',
                      c.practiceRows.map((r, i) => (i === idx ? { ...r, step: e.target.value } : r)),
                    )
                  }
                  className="text-[11px] font-bold text-slate-700 border border-slate-300 rounded px-2 py-0.5 bg-white w-28"
                />
                <button
                  type="button"
                  aria-label={`Delete practice row ${idx + 1}`}
                  onClick={() =>
                    set(
                      'practiceRows',
                      c.practiceRows.filter((_, i) => i !== idx),
                    )
                  }
                  className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={row.option1}
                onChange={(e) =>
                  set(
                    'practiceRows',
                    c.practiceRows.map((r, i) => (i === idx ? { ...r, option1: e.target.value } : r)),
                  )
                }
                className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
              />
              <textarea
                rows={2}
                value={row.option2}
                onChange={(e) =>
                  set(
                    'practiceRows',
                    c.practiceRows.map((r, i) => (i === idx ? { ...r, option2: e.target.value } : r)),
                  )
                }
                className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
              />
              <textarea
                rows={2}
                value={row.option3}
                onChange={(e) =>
                  set(
                    'practiceRows',
                    c.practiceRows.map((r, i) => (i === idx ? { ...r, option3: e.target.value } : r)),
                  )
                }
                className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
              />
            </div>
          ))}
        </section>
      </div>
    );
  }

  /* ---------------- 5. CONVERSATION QUESTIONS ---------------- */
  if (page.templateType === 'conversation-questions') {
    const c = page.content as ConversationQuestionsContent;
    const set = <K extends keyof ConversationQuestionsContent>(
      k: K,
      v: ConversationQuestionsContent[K],
    ) => onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2.5">
          <SectionTitle>3. Model Conversations Prompt</SectionTitle>
          <textarea
            rows={3}
            value={c.listenLines.join('\n')}
            onChange={(e) => set('listenLines', e.target.value.split('\n'))}
            className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
          />
        </section>

        <section className="space-y-2.5">
          <SectionTitle>4. Get Ready Questions (one per line)</SectionTitle>
          <textarea
            rows={12}
            value={c.questions.join('\n')}
            onChange={(e) => set('questions', e.target.value.split('\n'))}
            className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5 leading-relaxed"
          />
          <div>
            <FieldLabel>Extra Blank Student Question Lines</FieldLabel>
            <input
              type="number"
              min={0}
              max={6}
              value={c.blankQuestionCount}
              onChange={(e) => set('blankQuestionCount', Number(e.target.value) || 0)}
              className="w-24 text-xs border border-slate-300 rounded px-2 py-1"
            />
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- 6. TECH TALK ---------------- */
  if (page.templateType === 'tech-talk') {
    const c = page.content as TechTalkContent;
    const set = <K extends keyof TechTalkContent>(k: K, v: TechTalkContent[K]) =>
      onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2.5">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('numberItems', [
                    ...c.numberItems,
                    { id: `num-${Date.now()}`, numeral: '1,000', spoken: 'one thousand' },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Item
              </button>
            }
          >
            Tech Talk Header &amp; Number Drills
          </SectionTitle>
          <input
            type="text"
            value={c.sectionBanner}
            onChange={(e) => set('sectionBanner', e.target.value)}
            className="w-full text-xs font-semibold border border-slate-300 rounded-md px-2.5 py-1.5"
          />
          <div className="space-y-1.5">
            {c.numberItems.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={item.numeral}
                  onChange={(e) =>
                    set(
                      'numberItems',
                      c.numberItems.map((n, i) =>
                        i === idx ? { ...n, numeral: e.target.value } : n,
                      ),
                    )
                  }
                  className="w-24 text-xs font-mono-tabular border border-slate-300 rounded px-2 py-1"
                />
                <input
                  type="text"
                  value={item.spoken}
                  onChange={(e) =>
                    set(
                      'numberItems',
                      c.numberItems.map((n, i) =>
                        i === idx ? { ...n, spoken: e.target.value } : n,
                      ),
                    )
                  }
                  className="flex-1 text-xs border border-slate-300 rounded px-2 py-1"
                />
                <button
                  type="button"
                  aria-label={`Delete number item ${idx + 1}`}
                  onClick={() =>
                    set(
                      'numberItems',
                      c.numberItems.filter((_, i) => i !== idx),
                    )
                  }
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('dataRows', [
                    ...c.dataRows,
                    { id: `dr-${Date.now()}`, metric: 'New Metric', colA: '@@value@@', colB: '@@value@@' },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Row
              </button>
            }
          >
            Listen &amp; Calculate Data Table ({c.dataRows.length} rows)
          </SectionTitle>
          <input
            type="text"
            value={c.calcHeading}
            onChange={(e) => set('calcHeading', e.target.value)}
            className="w-full text-xs font-semibold border border-slate-300 rounded px-2 py-1"
          />
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="text"
              aria-label="Column A header"
              value={c.colHeaders[0]}
              onChange={(e) => set('colHeaders', [e.target.value, c.colHeaders[1]])}
              className="text-[11px] font-semibold border border-slate-300 rounded px-2 py-1"
            />
            <input
              type="text"
              aria-label="Column B header"
              value={c.colHeaders[1]}
              onChange={(e) => set('colHeaders', [c.colHeaders[0], e.target.value])}
              className="text-[11px] font-semibold border border-slate-300 rounded px-2 py-1"
            />
          </div>
          {c.dataRows.map((row, idx) => (
            <div key={row.id} className="flex items-center gap-1.5">
              <input
                type="text"
                value={row.metric}
                onChange={(e) =>
                  set(
                    'dataRows',
                    c.dataRows.map((r, i) => (i === idx ? { ...r, metric: e.target.value } : r)),
                  )
                }
                className="flex-1 text-xs border border-slate-300 rounded px-2 py-1"
              />
              <input
                type="text"
                value={row.colA}
                onChange={(e) =>
                  set(
                    'dataRows',
                    c.dataRows.map((r, i) => (i === idx ? { ...r, colA: e.target.value } : r)),
                  )
                }
                className="w-24 text-xs border border-slate-300 rounded px-2 py-1"
              />
              <input
                type="text"
                value={row.colB}
                onChange={(e) =>
                  set(
                    'dataRows',
                    c.dataRows.map((r, i) => (i === idx ? { ...r, colB: e.target.value } : r)),
                  )
                }
                className="w-24 text-xs border border-slate-300 rounded px-2 py-1"
              />
              <button
                type="button"
                aria-label={`Delete data row ${idx + 1}`}
                onClick={() =>
                  set(
                    'dataRows',
                    c.dataRows.filter((_, i) => i !== idx),
                  )
                }
                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </section>
      </div>
    );
  }

  /* ---------------- 7. TECH TALK HOMEWORK ---------------- */
  if (page.templateType === 'tech-talk-homework') {
    const c = page.content as TechTalkHomeworkContent;
    const set = <K extends keyof TechTalkHomeworkContent>(k: K, v: TechTalkHomeworkContent[K]) =>
      onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2.5">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('problems', [
                    ...c.problems,
                    {
                      id: `prob-${Date.now()}`,
                      prompt: `${c.problems.length + 1}. Enter a new calculation problem.`,
                      teacherSolution: '',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Problem
              </button>
            }
          >
            Calculation Problems ({c.problems.length})
          </SectionTitle>
          {c.problems.map((p, idx) => (
            <div key={p.id} className="bg-slate-50 border border-slate-200 rounded p-2.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono-tabular font-bold text-slate-500">
                  Problem {idx + 1}
                </span>
                <button
                  type="button"
                  aria-label={`Delete problem ${idx + 1}`}
                  onClick={() =>
                    set(
                      'problems',
                      c.problems.filter((_, i) => i !== idx),
                    )
                  }
                  className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={p.prompt}
                onChange={(e) =>
                  set(
                    'problems',
                    c.problems.map((item, i) =>
                      i === idx ? { ...item, prompt: e.target.value } : item,
                    ),
                  )
                }
                className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
              />
              <input
                type="text"
                placeholder="Teacher Solution Key"
                value={p.teacherSolution}
                onChange={(e) =>
                  set(
                    'problems',
                    c.problems.map((item, i) =>
                      i === idx ? { ...item, teacherSolution: e.target.value } : item,
                    ),
                  )
                }
                className="w-full text-[11px] border border-slate-300 rounded px-2 py-1 bg-white"
              />
            </div>
          ))}
        </section>

        <section className="space-y-2.5">
          <SectionTitle>Homework Checklist</SectionTitle>
          <input
            type="text"
            value={c.homeworkBanner}
            onChange={(e) => set('homeworkBanner', e.target.value)}
            className="w-full text-xs font-semibold border border-slate-300 rounded px-2.5 py-1.5"
          />
          <textarea
            rows={4}
            value={c.homeworkItems.join('\n')}
            onChange={(e) => set('homeworkItems', e.target.value.split('\n'))}
            className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
          />
        </section>
      </div>
    );
  }

  /* ---------------- 8. PRESENTATION PREP (SLIDES) ---------------- */
  if (page.templateType === 'presentation-prep') {
    const c = page.content as PresentationPrepContent;
    const set = <K extends keyof PresentationPrepContent>(k: K, v: PresentationPrepContent[K]) =>
      onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2">
          <SectionTitle>Unit B Banner &amp; Header</SectionTitle>
          <input
            type="text"
            value={c.unitBanner}
            onChange={(e) => set('unitBanner', e.target.value)}
            className="w-full text-xs font-semibold border border-slate-300 rounded-md px-2.5 py-1.5"
          />
          <input
            type="text"
            value={c.sectionBanner}
            onChange={(e) => set('sectionBanner', e.target.value)}
            className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
          />
        </section>

        <section className="space-y-3">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('slides', [
                    ...c.slides,
                    {
                      id: `sl-${Date.now()}`,
                      slideKicker: `SLIDE ${c.slides.length + 1}`,
                      slideTitle: 'New Slide Title',
                      slideSummaryBullets: ['Key point 1', 'Key point 2'],
                      slideVisualType: 'summary-takeaways',
                      scriptHeading: `Slide ${c.slides.length + 1}: Script`,
                      scriptText: 'Write the spoken script with @@cloze@@ words.',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Slide
              </button>
            }
          >
            Model Slides &amp; Cloze Scripts ({c.slides.length})
          </SectionTitle>
          <p className="text-[11px] text-slate-500">
            Wrap missing presentation words in <code className="bg-slate-100 px-1 rounded">@@phrase@@</code>. Upload a slide screenshot to replace any mockup.
          </p>
          {c.slides.map((sl, idx) => (
            <div key={sl.id} className="bg-slate-50 border border-slate-200 rounded-md p-2.5 space-y-2">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={sl.slideTitle}
                  onChange={(e) =>
                    set(
                      'slides',
                      c.slides.map((s, i) => (i === idx ? { ...s, slideTitle: e.target.value } : s)),
                    )
                  }
                  className="flex-1 text-xs font-bold border border-slate-300 rounded px-2 py-1 bg-white"
                />
                <button
                  type="button"
                  aria-label={`Delete slide ${idx + 1}`}
                  onClick={() =>
                    set(
                      'slides',
                      c.slides.filter((_, i) => i !== idx),
                    )
                  }
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <ImageUploadSlot
                compact
                label={`Slide ${idx + 1} Custom Image`}
                assetId={sl.customImageId}
                onChangeAssetId={(nextId) =>
                  set(
                    'slides',
                    c.slides.map((s, i) => (i === idx ? { ...s, customImageId: nextId } : s)),
                  )
                }
              />
              <textarea
                rows={4}
                value={sl.scriptText}
                onChange={(e) =>
                  set(
                    'slides',
                    c.slides.map((s, i) => (i === idx ? { ...s, scriptText: e.target.value } : s)),
                  )
                }
                className="w-full text-xs leading-relaxed border border-slate-300 rounded px-2 py-1.5 bg-white"
              />
            </div>
          ))}
        </section>
      </div>
    );
  }

  /* ---------------- 9. PRESENTATION DAY ---------------- */
  if (page.templateType === 'presentation-day') {
    const c = page.content as PresentationDayContent;
    const set = <K extends keyof PresentationDayContent>(k: K, v: PresentationDayContent[K]) =>
      onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2">
          <SectionTitle>Create Your Presentation Steps</SectionTitle>
          <textarea
            rows={4}
            value={c.createSteps.join('\n')}
            onChange={(e) => set('createSteps', e.target.value.split('\n'))}
            className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
          />
        </section>
        <section className="space-y-2">
          <SectionTitle>Check, Look Up, Speak Visual Strip</SectionTitle>
          <ImageUploadSlot
            label="Replace Check / Look Up / Speak Illustration"
            assetId={c.customStripImageId}
            onChangeAssetId={(nextId) => set('customStripImageId', nextId)}
          />
          <FieldLabel>Practice Passage</FieldLabel>
          <textarea
            rows={4}
            value={c.practiceText}
            onChange={(e) => set('practiceText', e.target.value)}
            className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
          />
        </section>
        <section className="space-y-2">
          <SectionTitle>Listening Notes Table</SectionTitle>
          <div className="flex items-center justify-between gap-2">
            <FieldLabel>Number of Student Note Rows</FieldLabel>
            <input
              type="number"
              min={1}
              max={12}
              value={c.notesRowCount}
              onChange={(e) =>
                set('notesRowCount', Math.max(1, Math.min(12, Number(e.target.value) || 4)))
              }
              className="w-20 text-xs font-mono-tabular border border-slate-300 rounded px-2 py-1"
            />
          </div>
          <FieldLabel>Reporting Back Phrases (one per line)</FieldLabel>
          <textarea
            rows={4}
            value={c.reportingPhrases.join('\n')}
            onChange={(e) => set('reportingPhrases', e.target.value.split('\n'))}
            className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
          />
        </section>
      </div>
    );
  }

  /* ---------------- 11. GRAMMAR GAME ---------------- */
  if (page.templateType === 'grammar-game') {
    const c = page.content as GrammarGameContent;
    const set = <K extends keyof GrammarGameContent>(k: K, v: GrammarGameContent[K]) =>
      onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2">
          <SectionTitle>Grammar Game Header &amp; Mystery Items</SectionTitle>
          <input
            type="text"
            value={c.heading}
            onChange={(e) => set('heading', e.target.value)}
            className="w-full text-xs font-semibold border border-slate-300 rounded px-2.5 py-1.5"
          />
          <div>
            <FieldLabel>Mystery Items (comma-separated)</FieldLabel>
            <input
              type="text"
              value={c.mysteryItems.join(', ')}
              onChange={(e) =>
                set(
                  'mysteryItems',
                  e.target.value.split(',').map((s) => s.trim()),
                )
              }
              className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
            />
          </div>
        </section>

        <section className="space-y-2">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('dialogueLines', [...c.dialogueLines, { speaker: 'A', text: '' }])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Turn
              </button>
            }
          >
            Sample Dialogue
          </SectionTitle>
          {c.dialogueLines.map((line, idx) => (
            <div key={idx} className="flex items-start gap-1.5">
              <input
                type="text"
                value={line.speaker}
                onChange={(e) =>
                  set(
                    'dialogueLines',
                    c.dialogueLines.map((l, i) =>
                      i === idx ? { ...l, speaker: e.target.value } : l,
                    ),
                  )
                }
                className="w-10 text-xs font-bold border border-slate-300 rounded px-1.5 py-1 text-center"
              />
              <input
                type="text"
                value={line.text}
                onChange={(e) =>
                  set(
                    'dialogueLines',
                    c.dialogueLines.map((l, i) => (i === idx ? { ...l, text: e.target.value } : l)),
                  )
                }
                className="flex-1 text-xs border border-slate-300 rounded px-2 py-1"
              />
              <button
                type="button"
                aria-label={`Delete turn ${idx + 1}`}
                onClick={() =>
                  set(
                    'dialogueLines',
                    c.dialogueLines.filter((_, i) => i !== idx),
                  )
                }
                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </section>
      </div>
    );
  }

  /* ---------------- 12. DISCUSSION PREP ---------------- */
  if (page.templateType === 'discussion-prep') {
    const c = page.content as DiscussionPrepContent;
    const set = <K extends keyof DiscussionPrepContent>(k: K, v: DiscussionPrepContent[K]) =>
      onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2">
          <SectionTitle>Discussion Title &amp; Brainstorm Table</SectionTitle>
          <input
            type="text"
            value={c.title}
            onChange={(e) => set('title', e.target.value)}
            className="w-full text-xs font-semibold border border-slate-300 rounded px-2.5 py-1.5"
          />
          <div>
            <FieldLabel>Table Column Headers</FieldLabel>
            <div className="grid grid-cols-3 gap-1.5">
              {[0, 1, 2].map((colIdx) => (
                <input
                  key={colIdx}
                  type="text"
                  value={c.brainstormHeaders[colIdx]}
                  onChange={(e) => {
                    const next = [...c.brainstormHeaders] as [string, string, string];
                    next[colIdx] = e.target.value;
                    set('brainstormHeaders', next);
                  }}
                  className="text-[11px] font-semibold border border-slate-300 rounded px-2 py-1"
                />
              ))}
            </div>
          </div>
          <div>
            <FieldLabel>Category Rows (one per line — add/remove lines for more/fewer rows)</FieldLabel>
            <textarea
              rows={5}
              value={c.categories.join('\n')}
              onChange={(e) => set('categories', e.target.value.split('\n'))}
              className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
            />
          </div>
        </section>
        <section className="space-y-2">
          <SectionTitle>Guided Practice Note</SectionTitle>
          <textarea
            rows={3}
            value={c.guidedPracticeNote}
            onChange={(e) => set('guidedPracticeNote', e.target.value)}
            className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
          />
        </section>
      </div>
    );
  }

  /* ---------------- 13. DISCUSSION PRACTICE ---------------- */
  if (page.templateType === 'discussion-practice') {
    const c = page.content as DiscussionPracticeContent;
    const set = <K extends keyof DiscussionPracticeContent>(
      k: K,
      v: DiscussionPracticeContent[K],
    ) => onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2">
          <SectionTitle>Group Verdict Question</SectionTitle>
          <textarea
            rows={3}
            value={c.verdictQuestion}
            onChange={(e) => set('verdictQuestion', e.target.value)}
            className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
          />
          <div className="flex items-center justify-between gap-2">
            <FieldLabel>Number of Choice Lines</FieldLabel>
            <input
              type="number"
              min={1}
              max={6}
              value={c.choiceCount}
              onChange={(e) =>
                set('choiceCount', Math.max(1, Math.min(6, Number(e.target.value) || 3)))
              }
              className="w-20 text-xs font-mono-tabular border border-slate-300 rounded px-2 py-1"
            />
          </div>
        </section>
        <section className="space-y-2">
          <SectionTitle>Next Unit Preview Homework</SectionTitle>
          <input
            type="text"
            value={c.homeworkBanner}
            onChange={(e) => set('homeworkBanner', e.target.value)}
            className="w-full text-xs font-semibold border border-slate-300 rounded px-2.5 py-1.5"
          />
          <textarea
            rows={4}
            value={c.homeworkItems.join('\n')}
            onChange={(e) => set('homeworkItems', e.target.value.split('\n'))}
            className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
          />
        </section>
      </div>
    );
  }

  /* ---------------- 14. READING EXCHANGE ---------------- */
  if (page.templateType === 'reading-exchange') {
    const c = page.content as ReadingExchangeContent;
    const set = <K extends keyof ReadingExchangeContent>(k: K, v: ReadingExchangeContent[K]) =>
      onChange({ ...c, [k]: v });

    return (
      <div className="space-y-5">
        <section className="space-y-2">
          <SectionTitle>Going Deeper Passage (Student A)</SectionTitle>
          <input
            type="text"
            value={c.unitBanner}
            onChange={(e) => set('unitBanner', e.target.value)}
            className="w-full text-xs font-semibold border border-slate-300 rounded px-2.5 py-1.5"
          />
          <input
            type="text"
            value={c.subjectTitle}
            onChange={(e) => set('subjectTitle', e.target.value)}
            className="w-full text-xs font-semibold border border-slate-300 rounded px-2.5 py-1.5"
          />
          <textarea
            rows={6}
            value={c.passage}
            onChange={(e) => set('passage', e.target.value)}
            className="w-full text-xs leading-relaxed border border-slate-300 rounded px-2.5 py-1.5"
          />
        </section>

        <section className="space-y-2.5">
          <SectionTitle
            right={
              <button
                type="button"
                onClick={() =>
                  set('rows', [
                    ...c.rows,
                    {
                      id: `ex-${Date.now()}`,
                      promptTitle: 'New Topic',
                      promptQuestion: 'Question for partners to compare?',
                      colAKey: '',
                      colBKey: '',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Row
              </button>
            }
          >
            Comparison Table ({c.rows.length} rows)
          </SectionTitle>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={c.columnHeaders[0]}
              onChange={(e) => set('columnHeaders', [e.target.value, c.columnHeaders[1]])}
              className="text-xs font-semibold border border-slate-300 rounded px-2 py-1"
            />
            <input
              type="text"
              value={c.columnHeaders[1]}
              onChange={(e) => set('columnHeaders', [c.columnHeaders[0], e.target.value])}
              className="text-xs font-semibold border border-slate-300 rounded px-2 py-1"
            />
          </div>
          <div className="space-y-2">
            {c.rows.map((row, idx) => (
              <div key={row.id} className="bg-slate-50 border border-slate-200 rounded p-2 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={row.promptTitle}
                    onChange={(e) =>
                      set(
                        'rows',
                        c.rows.map((r, i) => (i === idx ? { ...r, promptTitle: e.target.value } : r)),
                      )
                    }
                    className="flex-1 text-xs font-semibold border border-slate-300 rounded px-2 py-1 bg-white"
                  />
                  <button
                    type="button"
                    aria-label={`Delete comparison row ${idx + 1}`}
                    onClick={() =>
                      set(
                        'rows',
                        c.rows.filter((_, i) => i !== idx),
                      )
                    }
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={row.promptQuestion}
                  onChange={(e) =>
                    set(
                      'rows',
                      c.rows.map((r, i) =>
                        i === idx ? { ...r, promptQuestion: e.target.value } : r,
                      ),
                    )
                  }
                  className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder={`Teacher Key: ${c.columnHeaders[0]}`}
                    value={row.colAKey || ''}
                    onChange={(e) =>
                      set(
                        'rows',
                        c.rows.map((r, i) => (i === idx ? { ...r, colAKey: e.target.value } : r)),
                      )
                    }
                    className="text-[11px] border border-slate-300 rounded px-2 py-1 bg-white"
                  />
                  <input
                    type="text"
                    placeholder={`Teacher Key: ${c.columnHeaders[1]}`}
                    value={row.colBKey || ''}
                    onChange={(e) =>
                      set(
                        'rows',
                        c.rows.map((r, i) => (i === idx ? { ...r, colBKey: e.target.value } : r)),
                      )
                    }
                    className="text-[11px] border border-slate-300 rounded px-2 py-1 bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- 15. TELLING STORIES & REVIEW ---------------- */
  const c = page.content as StoriesReviewContent;
  const set = <K extends keyof StoriesReviewContent>(k: K, v: StoriesReviewContent[K]) =>
    onChange({ ...c, [k]: v });

  return (
    <div className="space-y-5">
      <section className="space-y-2">
        <SectionTitle>Telling Stories (Student A)</SectionTitle>
        <input
          type="text"
          value={c.storiesBanner}
          onChange={(e) => set('storiesBanner', e.target.value)}
          className="w-full text-xs font-semibold border border-slate-300 rounded px-2.5 py-1.5"
        />
        <input
          type="text"
          value={c.storiesPageRef}
          onChange={(e) => set('storiesPageRef', e.target.value)}
          className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
        />
        <textarea
          rows={6}
          value={c.storyText}
          onChange={(e) => set('storyText', e.target.value)}
          className="w-full text-xs leading-relaxed border border-slate-300 rounded px-2.5 py-1.5"
        />
      </section>

      <section className="space-y-2">
        <SectionTitle>Unit Quick Review</SectionTitle>
        <input
          type="text"
          value={c.quickReviewBanner}
          onChange={(e) => set('quickReviewBanner', e.target.value)}
          className="w-full text-xs font-semibold border border-slate-300 rounded px-2.5 py-1.5"
        />
        <textarea
          rows={4}
          value={c.quickReviewItems.join('\n')}
          onChange={(e) => set('quickReviewItems', e.target.value.split('\n'))}
          className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5"
        />
      </section>
    </div>
  );
};
