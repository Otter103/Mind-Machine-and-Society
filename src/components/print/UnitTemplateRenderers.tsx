import React from 'react';
import type {
  ConversationFlowContent,
  ConversationQuestionsContent,
  DiscussionPracticeContent,
  DiscussionPrepContent,
  EditionMode,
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
  VocabItem,
} from '../../types/book';
import { useMediaStore } from '../../services/mediaStore';
import { ClozeText } from './ClozeText';
import {
  CheckLookUpSpeakStrip,
  ConversationFlowDiagram,
  OpenerBottomGraphic,
  OpenerTileIcon,
  SlideMockupCard,
} from './TemplateDiagrams';

const SquareHeading: React.FC<{ text: string }> = ({ text }) => (
  <h2 className="tb-square-heading">
    <span className="tb-square-bullet" aria-hidden="true" />
    <span className="tb-square-heading-text">{text}</span>
  </h2>
);

const HeadingByLevel: React.FC<{ text: string; level?: HeadingStyleLevel }> = ({
  text,
  level = 'subhead',
}) => {
  if (level === 'section') {
    return <SquareHeading text={text} />;
  }
  if (level === 'banner') {
    return <h1 className="tb-unit-banner">{text}</h1>;
  }
  return <h2 className="tb-subhead-bold">{text}</h2>;
};

export const UnitOpenerRenderer: React.FC<{
  content: UnitOpenerContent;
  edition: EditionMode;
  vocabGlossHeightMm?: number;
  unitVocabBank?: VocabItem[];
}> = ({ content, edition, vocabGlossHeightMm = 4, unitVocabBank }) => {
  const { getAssetUrl } = useMediaStore();
  const vocabRows: string[][] = [];
  for (let i = 0; i < content.vocabGridWords.length; i += 5) {
    vocabRows.push(content.vocabGridWords.slice(i, i + 5));
  }

  const jpLookup = new Map<string, string>();
  if (unitVocabBank) {
    for (const item of unitVocabBank) {
      if (item.word && item.japanese) {
        jpLookup.set(item.word.trim().toLowerCase(), item.japanese);
      }
    }
  }

  const bottomCustomUrl = getAssetUrl(content.bottomFigureCustomImageId);
  const showGlossSpace = vocabGlossHeightMm > 0;

  return (
    <>
      <h1 className="tb-unit-banner">{content.unitBanner}</h1>

      <section className="tb-opener-top">
        <div>
          <SquareHeading text={content.gettingReadyTitle} />
          <p className="tb-italic-prompt">{content.gettingReadyPrompt}</p>
        </div>
        <div className="tb-opener-grid">
          {content.imageGridLabels.slice(0, 12).map((label, idx) => {
            const customUrl = getAssetUrl(content.imageGridCustomIds?.[idx] || undefined);
            if (customUrl) {
              return (
                <div key={idx} className="tb-opener-tile" title={label}>
                  <img src={customUrl} alt={label} className="tb-custom-img" />
                </div>
              );
            }
            return <OpenerTileIcon key={idx} index={idx} label={label} />;
          })}
        </div>
      </section>

      <section className="tb-section">
        <h3 className="tb-subhead-bold">{content.vocabTitle}</h3>
        <p className="tb-italic-prompt">{content.vocabInstruction}</p>
        <table className="tb-vocab-grid">
          <tbody>
            {vocabRows.map((row, rIdx) => (
              <tr key={rIdx}>
                {Array.from({ length: 5 }, (_, cIdx) => {
                  const word = (row[cIdx] ?? '').trim();
                  const jpGloss = word ? jpLookup.get(word.toLowerCase()) : undefined;
                  return (
                    <td key={cIdx}>
                      <div className="tb-vocab-cell">
                        <div className="tb-vocab-word">{word || '\u00A0'}</div>
                        <div
                          className={`tb-vocab-gloss-space ${
                            showGlossSpace ? '' : 'tb-vocab-gloss-space--hidden'
                          }`}
                        >
                          {edition === 'teacher' && jpGloss ? (
                            <span className="tb-vocab-gloss-teacher">{jpGloss}</span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="tb-section">
        <h3 className="tb-subhead-bold">{content.quizTitle}</h3>
        {content.quizLines.map((line, i) => (
          <p key={i} className="tb-italic-prompt">
            {line}
          </p>
        ))}
      </section>

      <section className="tb-section">
        <h3 className="tb-subhead-bold">{content.contextTitle}</h3>
        <p className="tb-italic-prompt">{content.contextInstruction}</p>
        <ol className="tb-context-list">
          {content.contextSentences.map((sentence, idx) => (
            <li key={idx}>
              <ClozeText text={sentence} edition={edition} />
            </li>
          ))}
        </ol>
      </section>

      <div className="tb-opener-bottom-wrap">
        {bottomCustomUrl ? (
          <img
            src={bottomCustomUrl}
            alt={`${content.bottomFigureLeftLabel} to ${content.bottomFigureRightLabel}`}
            className="tb-custom-img--bottom"
          />
        ) : (
          <OpenerBottomGraphic
            leftLabel={content.bottomFigureLeftLabel}
            rightLabel={content.bottomFigureRightLabel}
          />
        )}
      </div>
    </>
  );
};

export const LectureFactMythRenderer: React.FC<{
  content: LectureFactMythContent;
  edition: EditionMode;
}> = ({ content, edition }) => (
  <>
    <section className="tb-section">
      <HeadingByLevel
        text={content.lectureTitle}
        level={content.lectureHeadingLevel ?? 'subhead'}
      />
      <h3 className="tb-subhead-bold">{content.homeworkSubhead}</h3>
      <p className="tb-italic-prompt">{content.homeworkStep1}</p>

      <table className="tb-table tb-table-compact">
        <thead>
          <tr>
            <th>{content.lectureHeaders[0]}</th>
            <th>{content.lectureHeaders[1]}</th>
            <th>{content.lectureHeaders[2]}</th>
          </tr>
        </thead>
        <tbody>
          {content.lectureRows.map((row) => (
            <tr key={row.id}>
              <td>
                <ClozeText text={row.era} edition={edition} />
              </td>
              <td>
                <ClozeText text={row.date} edition={edition} />
              </td>
              <td>
                <ClozeText text={row.invention} edition={edition} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="tb-italic-prompt">{content.homeworkStep2}</p>
    </section>

    <section className="tb-section">
      <HeadingByLevel
        text={content.factMythTitle}
        level={content.factMythHeadingLevel ?? 'subhead'}
      />
      <p className="tb-italic-prompt">{content.factMythStep1}</p>
      <p className="tb-italic-prompt">{content.usefulEnglish}</p>
      <p className="tb-italic-prompt">{content.factMythStep2}</p>

      <table className="tb-table tb-table-compact">
        <thead>
          <tr>
            <th className="tb-col-num">#</th>
            <th>Statement</th>
            <th className="tb-col-guess">Guess</th>
            <th className="tb-col-truth">Truth / Short Note</th>
          </tr>
        </thead>
        <tbody>
          {content.factMythRows.map((row, idx) => (
            <tr key={row.id}>
              <td className="tb-col-num">{idx + 1}</td>
              <td>{row.statement}</td>
              <td className="tb-col-guess">
                {edition === 'teacher' ? (
                  <span className="tb-opinion-answer">{row.answer}</span>
                ) : (
                  'F / M'
                )}
              </td>
              <td className="tb-col-truth">
                {edition === 'teacher' ? row.truthNote : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  </>
);

export const ConversationFlowRenderer: React.FC<{ content: ConversationFlowContent }> = ({
  content,
}) => {
  const { getAssetUrl } = useMediaStore();
  const customDiagramUrl = getAssetUrl(content.customDiagramImageId);

  return (
    <>
      <SquareHeading text={content.sectionBanner} />

      <section className="tb-section">
        <h3 className="tb-subhead-bold">{content.strategiesHeading}</h3>
        {content.strategies.map((st) => (
          <div key={st.id} className="tb-strategy-block">
            <p className="tb-strategy-title">{st.title}</p>
            <p className="tb-strategy-desc">{st.description}</p>
          </div>
        ))}
      </section>

      <section className="tb-section">
        <h3 className="tb-subhead-bold">{content.flowPlanHeading}</h3>
        <p className="tb-italic-prompt">{content.flowPlanInstruction}</p>
        {customDiagramUrl ? (
          <img
            src={customDiagramUrl}
            alt="Conversation Flow Plan Diagram"
            className="tb-custom-img--diagram"
          />
        ) : (
          <ConversationFlowDiagram boxes={content.flowBoxes} />
        )}
      </section>

    <section className="tb-section">
      <h3 className="tb-subhead-bold">{content.practiceHeading}</h3>
      <p className="tb-italic-prompt">{content.practiceInstruction}</p>

      <table className="tb-table tb-table-compact">
        <thead>
          <tr>
            <th className="tb-col-step">Step</th>
            <th>{content.optionHeaders[0]}</th>
            <th>{content.optionHeaders[1]}</th>
            <th>{content.optionHeaders[2]}</th>
          </tr>
        </thead>
        <tbody>
          {content.practiceRows.map((row) => (
            <tr key={row.id}>
              <td className="tb-col-step">{row.step}</td>
              <td>{row.option1}</td>
              <td>{row.option2}</td>
              <td>{row.option3}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </section>
    </>
  );
};

export const ConversationQuestionsRenderer: React.FC<{
  content: ConversationQuestionsContent;
}> = ({ content }) => (
  <>
    <section className="tb-section">
      <h2 className="tb-subhead-bold">{content.listenHeading}</h2>
      {content.listenLines.map((line, i) => (
        <p key={i} className="tb-italic-prompt">
          {line}
        </p>
      ))}
    </section>

    <section className="tb-section">
      <h2 className="tb-subhead-bold">{content.getReadyHeading}</h2>
      <p className="tb-italic-prompt">{content.getReadyInstruction}</p>
      <ol className="tb-question-list">
        {content.questions.map((q, i) => (
          <li key={i}>{q}</li>
        ))}
        {Array.from({ length: content.blankQuestionCount }, (_, idx) => (
          <li key={`blank-${idx}`}>
            <span className="tb-blank-q-line" />
          </li>
        ))}
      </ol>
    </section>

    <section className="tb-section">
      <h2 className="tb-subhead-bold">{content.timeToTalkHeading}</h2>
      <p className="tb-italic-prompt">{content.timeToTalkSteps[0]}</p>

      <table className="tb-table tb-tracking-table">
        <thead>
          <tr>
            {content.trackingColumns.map((col, idx) => (
              <th key={idx}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td />
            <td />
            <td />
            <td />
          </tr>
        </tbody>
      </table>

      {content.timeToTalkSteps.slice(1).map((step, i) => (
        <p key={i} className="tb-italic-prompt">
          {step}
        </p>
      ))}
    </section>
  </>
);

export const TechTalkRenderer: React.FC<{ content: TechTalkContent; edition: EditionMode }> = ({
  content,
  edition,
}) => (
  <>
    <SquareHeading text={content.sectionBanner} />

    <section className="tb-section">
      <h3 className="tb-subhead-bold">{content.practiceSubhead}</h3>
      <p className="tb-italic-prompt">{content.practiceInstruction}</p>
      <ul className="tb-number-list">
        {content.numberItems.map((item) => (
          <li key={item.id}>
            <strong>{item.numeral}</strong>…. {item.spoken}
          </li>
        ))}
      </ul>
    </section>

    <section className="tb-section tb-calc-workspace">
      <p className="tb-italic-prompt">{content.step2Instruction}</p>
    </section>

    <section className="tb-section">
      <p className="tb-italic-prompt">{content.step3Instruction}</p>
    </section>

    <section className="tb-section">
      <h3 className="tb-subhead-bold">{content.calcHeading}</h3>
      <p className="tb-italic-prompt">{content.calcInstruction}</p>

      <table className="tb-table">
        <thead>
          <tr>
            <th />
            <th>{content.colHeaders[0]}</th>
            <th>{content.colHeaders[1]}</th>
          </tr>
        </thead>
        <tbody>
          {content.dataRows.map((row) => (
            <tr key={row.id}>
              <td>{row.metric}</td>
              <td>
                <ClozeText text={row.colA} edition={edition} />
              </td>
              <td>
                <ClozeText text={row.colB} edition={edition} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="tb-italic-prompt">{content.footerNote}</p>
    </section>
  </>
);

export const TechTalkHomeworkRenderer: React.FC<{
  content: TechTalkHomeworkContent;
  edition: EditionMode;
}> = ({ content, edition }) => (
  <>
    <section className="tb-section">
      {content.problems.map((prob) => (
        <div key={prob.id} className="tb-problem-block">
          <p className="tb-problem-prompt">{prob.prompt}</p>
          {edition === 'teacher' && prob.teacherSolution ? (
            <div className="tb-problem-solution">Key: {prob.teacherSolution}</div>
          ) : (
            <div className="tb-problem-workbox" />
          )}
        </div>
      ))}
    </section>

    <section className="tb-section">
      <SquareHeading text={content.homeworkBanner} />
      <ul className="tb-checklist">
        {content.homeworkItems.map((item, idx) => (
          <li key={idx} className="tb-checklist-item">
            <span className="tb-checkbox-glyph" aria-hidden="true">
              □
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  </>
);

export const PresentationPrepRenderer: React.FC<{
  content: PresentationPrepContent;
  edition: EditionMode;
}> = ({ content, edition }) => {
  const { getAssetUrl } = useMediaStore();
  return (
    <>
      <h1 className="tb-unit-banner">{content.unitBanner}</h1>
      <div>
        <SquareHeading text={content.sectionBanner} />
        <p className="tb-italic-prompt">{content.instruction}</p>
      </div>

      <div className="tb-pres-grid">
        {content.slides.map((slide) => {
          const customSlideUrl = getAssetUrl(slide.customImageId);
          return (
            <div key={slide.id} className="tb-pres-row">
              {customSlideUrl ? (
                <img
                  src={customSlideUrl}
                  alt={slide.slideTitle}
                  className="tb-custom-img--slide"
                />
              ) : (
                <SlideMockupCard slide={slide} />
              )}
              <div>
                <h3 className="tb-slide-script-heading">{slide.scriptHeading}</h3>
                <p className="tb-slide-script-text">
                  <ClozeText text={slide.scriptText} edition={edition} />
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

export const PresentationDayRenderer: React.FC<{ content: PresentationDayContent }> = ({
  content,
}) => {
  const { getAssetUrl } = useMediaStore();
  const customStripUrl = getAssetUrl(content.customStripImageId);

  return (
    <>
      <section className="tb-section">
        <h2 className="tb-subhead-bold">{content.createHeading}</h2>
        {content.createSteps.map((step, i) => (
          <p key={i} className="tb-italic-prompt">
            {step}
          </p>
        ))}
      </section>

      <section className="tb-section">
        <SquareHeading text={content.sectionBanner} />
        <h3 className="tb-subhead-bold">{content.techniqueTitle}</h3>
        {customStripUrl ? (
          <img
            src={customStripUrl}
            alt={content.techniqueTitle}
            className="tb-custom-img--strip"
          />
        ) : (
          <CheckLookUpSpeakStrip />
        )}
        <p className="tb-paragraph">{content.techniqueIntro}</p>
      </section>

    <section className="tb-section">
      <h3 className="tb-subhead-bold">{content.practiceHeading}</h3>
      <p className="tb-italic-prompt">{content.practiceInstruction}</p>
      <p className="tb-practice-chunk">{content.practiceText}</p>
    </section>

    <section className="tb-section">
      <h3 className="tb-subhead-bold">{content.gettingReadyHeading}</h3>
      {content.gettingReadySteps.map((s, i) => (
        <p key={i} className="tb-italic-prompt">
          {s}
        </p>
      ))}
    </section>

    <section className="tb-section">
      <h3 className="tb-subhead-bold">{content.presentationTimeHeading}</h3>
      <ul className="tb-bullet-list">
        {content.presentationTimeBullets.map((b, i) => (
          <li key={i} className="tb-italic-prompt">
            {b}
          </li>
        ))}
      </ul>

      <table className="tb-table tb-table-compact tb-notes-table">
        <thead>
          <tr>
            {content.notesColumns.map((col, idx) => (
              <th key={idx}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: content.notesRowCount }, (_, rIdx) => (
            <tr key={rIdx}>
              <td />
              <td />
              <td />
              <td />
              <td />
            </tr>
          ))}
        </tbody>
      </table>
    </section>

    <section className="tb-section">
      <h3 className="tb-subhead-bold">{content.reportingHeading}</h3>
      <p className="tb-italic-prompt">{content.reportingInstruction}</p>
      <p className="tb-subhead-bold">{content.reportingSubhead}</p>
      <ul className="tb-bullet-list">
        {content.reportingPhrases.map((p, i) => (
          <li key={i}>{p}</li>
        ))}
      </ul>
      </section>
    </>
  );
};

export const GrammarGameRenderer: React.FC<{ content: GrammarGameContent }> = ({ content }) => (
  <>
    <h1 className="tb-activity-title">{content.heading}</h1>

    <section className="tb-section">
      <h2 className="tb-subhead-bold">{content.dialogueSubhead}</h2>
      <div className="tb-dialogue-plain">
        {content.dialogueLines.map((line, i) => (
          <div key={i}>
            <strong>{line.speaker}: </strong>
            <span>{line.text}</span>
          </div>
        ))}
      </div>
    </section>

    <section className="tb-section">
      <h2 className="tb-subhead-bold">{content.mysteryHeading}</h2>
      <p className="tb-italic-prompt">{content.mysteryInstruction}</p>
      <div className="tb-mystery-strip">
        {content.mysteryItems.map((item, idx) => (
          <span key={idx}>
            {idx + 1}. {item}
          </span>
        ))}
      </div>
    </section>

    <section className="tb-section">
      <p className="tb-italic-prompt">{content.partnerListeningNote}</p>
      <div className="tb-write-lines">
        {Array.from({ length: content.partnerGuessSlots }, (_, idx) => (
          <div key={idx} className="tb-write-line" />
        ))}
      </div>
    </section>
  </>
);

export const DiscussionPrepRenderer: React.FC<{ content: DiscussionPrepContent }> = ({
  content,
}) => (
  <>
    <h1 className="tb-activity-title">{content.title}</h1>

    <section className="tb-section">
      <h2 className="tb-subhead-bold">{content.brainstormHeading}</h2>
      <p className="tb-italic-prompt">{content.brainstormInstruction}</p>
      <table className="tb-table tb-brainstorm-table">
        <thead>
          <tr>
            <th>{content.brainstormHeaders[0]}</th>
            <th>{content.brainstormHeaders[1]}</th>
            <th>{content.brainstormHeaders[2]}</th>
          </tr>
        </thead>
        <tbody>
          {content.categories.map((cat, idx) => (
            <tr key={idx}>
              <td>{cat}</td>
              <td />
              <td />
            </tr>
          ))}
        </tbody>
      </table>
    </section>

    <section className="tb-section">
      <h2 className="tb-subhead-bold">{content.usefulLanguageHeading}</h2>
      <table className="tb-table tb-lang-table">
        <tbody>
          {content.languageGroups.map((group) =>
            group.phrases.map((phrase, pIdx) => (
              <tr key={`${group.id}-${pIdx}`}>
                {pIdx === 0 && (
                  <td className="tb-lang-cat" rowSpan={group.phrases.length}>
                    {group.categoryLabel}
                  </td>
                )}
                <td>{phrase}</td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    </section>

    <section className="tb-section">
      <h2 className="tb-subhead-bold">{content.guidedPracticeHeading}</h2>
      <div className="tb-guided-placeholder">
        <p className="tb-italic-prompt">{content.guidedPracticeNote}</p>
      </div>
    </section>
  </>
);

export const DiscussionPracticeRenderer: React.FC<{ content: DiscussionPracticeContent }> = ({
  content,
}) => (
  <>
    <section className="tb-section">
      <h1 className="tb-activity-title">{content.heading}</h1>
      <h2 className="tb-subhead-bold">{content.exampleSubhead}</h2>
      <div className="tb-dialogue-plain">
        {content.exampleDialogue.map((line, idx) => (
          <div key={idx}>
            <strong>{line.speaker}: </strong>
            <span>{line.text}</span>
          </div>
        ))}
      </div>
    </section>

    <section className="tb-section">
      <h2 className="tb-subhead-bold">{content.step2Heading}</h2>
      {content.step2Items.map((item, idx) => (
        <p key={idx} className="tb-paragraph">
          {item}
        </p>
      ))}
    </section>

    <section className="tb-section">
      <h2 className="tb-subhead-bold">{content.step3Heading}</h2>
      <p className="tb-italic-prompt">{content.step3Intro}</p>
      <p className="tb-paragraph">
        <strong>{content.verdictQuestion}</strong>
      </p>
      <div className="tb-verdict-list">
        {Array.from({ length: content.choiceCount }, (_, idx) => (
          <div key={idx} className="tb-verdict-row">
            <span>Choice {idx + 1}:</span>
            <span className="tb-verdict-line-sm" />
            <span>(Reason:</span>
            <span className="tb-verdict-line-lg" />
            <span>)</span>
          </div>
        ))}
      </div>
    </section>

    <section className="tb-section">
      <SquareHeading text={content.homeworkBanner} />
      <p className="tb-italic-prompt">{content.homeworkInstruction}</p>
      <ul className="tb-checklist">
        {content.homeworkItems.map((item, idx) => (
          <li key={idx} className="tb-checklist-item">
            <span className="tb-checkbox-glyph" aria-hidden="true">
              □
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  </>
);

export const ReadingExchangeRenderer: React.FC<{
  content: ReadingExchangeContent;
  edition: EditionMode;
}> = ({ content, edition }) => (
  <>
    <h1 className="tb-unit-banner">{content.unitBanner}</h1>

    <section className="tb-section">
      <SquareHeading text={content.sectionBanner} />
      <h3 className="tb-subhead-bold">{content.subjectTitle}</h3>
      <p className="tb-paragraph tb-paragraph--indent">
        <ClozeText text={content.passage} edition={edition} />
      </p>
    </section>

    <section className="tb-section">
      {content.instructions.map((line, i) => (
        <p key={i} className="tb-italic-prompt">
          {line}
        </p>
      ))}

      <table className="tb-table tb-exchange-table">
        <thead>
          <tr>
            <th className="tb-exchange-prompt-cell" />
            <th>{content.columnHeaders[0]}</th>
            <th>{content.columnHeaders[1]}</th>
          </tr>
        </thead>
        <tbody>
          {content.rows.map((row) => (
            <tr key={row.id}>
              <td className="tb-exchange-prompt-cell">
                <strong>{row.promptTitle}</strong>
                <br />
                {row.promptQuestion}
              </td>
              <td>{edition === 'teacher' ? row.colAKey || '' : ''}</td>
              <td>{edition === 'teacher' ? row.colBKey || '' : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>

    <section className="tb-section">
      <h3 className="tb-subhead-bold">{content.compareHeading}</h3>
      <p className="tb-italic-prompt">{content.compareInstruction}</p>
      {content.compareQuestions.map((q) => (
        <div key={q.id} className="tb-compare-block">
          <p className="tb-strategy-title">{q.heading}</p>
          <p className="tb-strategy-desc">{q.prompt}</p>
          <ul className="tb-bullet-list">
            {q.starters.map((st, idx) => (
              <li key={idx}>{st}</li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  </>
);

export const StoriesReviewRenderer: React.FC<{ content: StoriesReviewContent }> = ({ content }) => (
  <>
    <section className="tb-section">
      <SquareHeading text={content.storiesBanner} />
      <p className="tb-paragraph">{content.storiesInstruction}</p>
      <p className="tb-italic-prompt">{content.storiesPageRef}</p>
      <div className="tb-story-box">{content.storyText}</div>
    </section>

    <section className="tb-section">
      <SquareHeading text={content.quickReviewBanner} />
      <div className="tb-review-box">
        <p className="tb-italic-prompt">{content.quickReviewPrompt}</p>
        <ul className="tb-bullet-list">
          {content.quickReviewItems.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  </>
);
