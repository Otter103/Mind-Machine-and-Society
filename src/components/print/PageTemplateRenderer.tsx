import React from 'react';
import type {
  BookPage,
  ConversationFlowContent,
  ConversationQuestionsContent,
  DescribeItContent,
  DiscussionPracticeContent,
  DiscussionPrepContent,
  EditionMode,
  GenericActivityContent,
  GrammarGameContent,
  LectureFactMythContent,
  ListeningScriptContent,
  PresentationDayContent,
  PresentationPrepContent,
  ReadingContent,
  ReadingExchangeContent,
  StoriesReviewContent,
  TechTalkContent,
  TechTalkHomeworkContent,
  UnitOpenerContent,
  VocabItem,
} from '../../types/book';
import { DESCRIBE_IT_PRESETS } from '../../utils/describeItPresets';
import { useMediaStore } from '../../services/mediaStore';
import { ensurePageHasBlocks } from '../../utils/blockMigration';
import { BlockPageRenderer } from './BlockPageRenderer';
import { ClozeText } from './ClozeText';
import { TechnicalGraphic } from './TechnicalGraphic';
import {
  ConversationFlowRenderer,
  ConversationQuestionsRenderer,
  DiscussionPracticeRenderer,
  DiscussionPrepRenderer,
  GrammarGameRenderer,
  LectureFactMythRenderer,
  PresentationDayRenderer,
  PresentationPrepRenderer,
  ReadingExchangeRenderer,
  StoriesReviewRenderer,
  TechTalkHomeworkRenderer,
  TechTalkRenderer,
  UnitOpenerRenderer,
} from './UnitTemplateRenderers';

interface PageTemplateRendererProps {
  page: BookPage;
  edition: EditionMode;
  activeBlockId?: string | null;
  onSelectBlock?: (pageId: string, blockId: string) => void;
  vocabGlossHeightMm?: number;
  unitVocabBank?: VocabItem[];
}

/**
 * Renders the interior printable body of a textbook page.
 * STRICT REQUIREMENT: ZERO inline style="" attributes anywhere in this module.
 * All visual hierarchy cascades from :root CSS Custom Properties & semantic classes.
 */
export const PageTemplateRenderer: React.FC<PageTemplateRendererProps> = ({
  page,
  edition,
  activeBlockId,
  onSelectBlock,
  vocabGlossHeightMm,
  unitVocabBank,
}) => {
  const { getAssetUrl } = useMediaStore();
  const normalized = ensurePageHasBlocks(page);
  if (Array.isArray(normalized.blocks)) {
    return (
      <BlockPageRenderer
        pageId={normalized.id}
        blocks={normalized.blocks}
        edition={edition}
        activeBlockId={activeBlockId}
        onSelectBlock={onSelectBlock}
        vocabGlossHeightMm={vocabGlossHeightMm}
        unitVocabBank={unitVocabBank}
      />
    );
  }

  if (page.templateType === 'unit-opener') {
    return (
      <UnitOpenerRenderer
        content={page.content as UnitOpenerContent}
        edition={edition}
        vocabGlossHeightMm={vocabGlossHeightMm}
        unitVocabBank={unitVocabBank}
      />
    );
  }

  if (page.templateType === 'lecture-fact-myth') {
    return (
      <LectureFactMythRenderer content={page.content as LectureFactMythContent} edition={edition} />
    );
  }

  if (page.templateType === 'conversation-flow') {
    return <ConversationFlowRenderer content={page.content as ConversationFlowContent} />;
  }

  if (page.templateType === 'conversation-questions') {
    return <ConversationQuestionsRenderer content={page.content as ConversationQuestionsContent} />;
  }

  if (page.templateType === 'tech-talk') {
    return <TechTalkRenderer content={page.content as TechTalkContent} edition={edition} />;
  }

  if (page.templateType === 'tech-talk-homework') {
    return (
      <TechTalkHomeworkRenderer
        content={page.content as TechTalkHomeworkContent}
        edition={edition}
      />
    );
  }

  if (page.templateType === 'presentation-prep') {
    return (
      <PresentationPrepRenderer
        content={page.content as PresentationPrepContent}
        edition={edition}
      />
    );
  }

  if (page.templateType === 'presentation-day') {
    return <PresentationDayRenderer content={page.content as PresentationDayContent} />;
  }

  if (page.templateType === 'grammar-game') {
    return <GrammarGameRenderer content={page.content as GrammarGameContent} />;
  }

  if (page.templateType === 'discussion-prep') {
    return <DiscussionPrepRenderer content={page.content as DiscussionPrepContent} />;
  }

  if (page.templateType === 'discussion-practice') {
    return <DiscussionPracticeRenderer content={page.content as DiscussionPracticeContent} />;
  }

  if (page.templateType === 'reading-exchange') {
    return (
      <ReadingExchangeRenderer content={page.content as ReadingExchangeContent} edition={edition} />
    );
  }

  if (page.templateType === 'stories-review') {
    return <StoriesReviewRenderer content={page.content as StoriesReviewContent} />;
  }

  if (page.templateType === 'reading') {
    const content = page.content as ReadingContent;
    const isAffinityLayout = Boolean(content.sectionBanner || (content.summaryRows && content.summaryRows.length > 0));

    if (isAffinityLayout) {
      return (
        <>
          <section className="tb-section">
            {content.sectionBanner && (
              <h2 className="tb-square-heading">
                <span className="tb-square-bullet" aria-hidden="true" />
                <span className="tb-square-heading-text">{content.sectionBanner}</span>
              </h2>
            )}
            <h1 className="tb-subhead-bold">{content.activityTitle}</h1>
            <p className="tb-italic-prompt">{content.preReadingInstruction}</p>

            <div className="tb-opinion-list-wrap">
              <div className="tb-opinion-cols-head">
                <span />
                <span>Your Opinion</span>
                <span>Writer’s Opinion</span>
              </div>
              {content.statements.map((st, idx) => (
                <div key={st.id} className="tb-opinion-row">
                  <span>
                    {idx + 1}. <ClozeText text={st.text} edition={edition} />
                  </span>
                  <span className="tb-opinion-paren">( &nbsp;&nbsp; )</span>
                  <span className="tb-opinion-paren">
                    {edition === 'teacher' ? (
                      <span className="tb-opinion-answer">({st.writerOpinion})</span>
                    ) : (
                      '( \u00A0\u00A0 )'
                    )}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="tb-section">
            <p className="tb-italic-prompt">{content.passageInstruction}</p>
            <article className="tb-reading-prose">
              {content.paragraphs.map((para, idx) => (
                <p key={idx} className="tb-paragraph--indent">
                  <ClozeText text={para} edition={edition} />
                </p>
              ))}
            </article>
          </section>

          <section className="tb-section">
            <h3 className="tb-subhead-bold">{content.summaryTitle || 'Summarize'}</h3>
            <p className="tb-italic-prompt">{content.summaryInstruction}</p>

            {content.summaryRows && content.summaryRows.length > 0 && (
              <table className="tb-table tb-table-compact tb-summary-table">
                <tbody>
                  {content.summaryRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="tb-summary-label">{row.paragraphLabel}</td>
                      <td className={idx === 0 ? 'tb-summary-example' : ''}>{row.cells[0]}</td>
                      <td className={idx === 0 ? 'tb-summary-example' : ''}>{row.cells[1]}</td>
                      <td className={idx === 0 ? 'tb-summary-example' : ''}>{row.cells[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {content.summaryPartnerNote && (
              <p className="tb-italic-prompt">{content.summaryPartnerNote}</p>
            )}

            {content.usefulPhrases && content.usefulPhrases.length > 0 && (
              <div className="tb-useful-phrases-box">
                <p className="tb-useful-phrases-title">
                  {content.usefulPhrasesTitle || 'Useful Phrases'}
                </p>
                <ul className="tb-bullet-list">
                  {content.usefulPhrases.map((phrase, idx) => (
                    <li key={idx}>{phrase}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </>
      );
    }

    // Legacy v1 reading layout fallback for older JSON backups
    return (
      <>
        <header className="tb-header-block">
          <p className="tb-unit-kicker">{content.unitLabel}</p>
          <h1 className="tb-activity-title">{content.activityTitle}</h1>
        </header>

        <section className="tb-section">
          <p className="tb-instruction">{content.preReadingInstruction}</p>
          <table className="tb-table">
            <thead>
              <tr>
                <th className="tb-col-num">#</th>
                <th>Pre-Reading Statement</th>
                <th className="tb-col-bracket">[Your Opinion]</th>
                <th className="tb-col-bracket">[Writer’s Opinion]</th>
              </tr>
            </thead>
            <tbody>
              {content.statements.map((st, idx) => (
                <tr key={st.id}>
                  <td className="tb-col-num">{idx + 1}</td>
                  <td>
                    <ClozeText text={st.text} edition={edition} />
                  </td>
                  <td className="tb-col-bracket">
                    <span className="tb-opinion-bracket">[ &nbsp;&nbsp;&nbsp;&nbsp; ]</span>
                  </td>
                  <td className="tb-col-bracket">
                    {edition === 'teacher' ? (
                      <span className="tb-opinion-answer">[{st.writerOpinion}]</span>
                    ) : (
                      <span className="tb-opinion-bracket">[ &nbsp;&nbsp;&nbsp;&nbsp; ]</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="tb-section">
          <p className="tb-instruction">{content.passageInstruction}</p>
          <article className="tb-reading-box">
            <h2 className="tb-passage-title">{content.passageTitle}</h2>
            {content.paragraphs.map((para, idx) => (
              <p key={idx} className="tb-paragraph">
                <ClozeText text={para} edition={edition} />
              </p>
            ))}
          </article>
        </section>

        <section className="tb-section">
          <div className="tb-callout">
            <p className="tb-callout-title">{content.summaryInstruction}</p>
            <ul className="tb-summary-list">
              {content.summaryPrompts.map((prompt, idx) => (
                <li key={idx} className="tb-summary-item">
                  <ClozeText text={prompt} edition={edition} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      </>
    );
  }

  if (page.templateType === 'listening-script') {
    const content = page.content as ListeningScriptContent;
    return (
      <>
        <header className="tb-header-block">
          <p className="tb-unit-kicker">{content.sectionLabel}</p>
          <h1 className="tb-activity-title">{content.activityTitle}</h1>
        </header>

        <div className="tb-script-meta-bar">
          <span>{content.trackCode}</span>
          <span>
            {edition === 'teacher' ? 'Teacher Answer Script' : 'Student Cloze Listening Script'}
          </span>
        </div>

        <section className="tb-section">
          <p className="tb-instruction">{content.instruction}</p>
          {content.contextNote && <p className="tb-script-context">{content.contextNote}</p>}
        </section>

        <section className="tb-script-list">
          {content.lines.map((line) => (
            <div key={line.id} className="tb-script-row">
              <span className="tb-script-speaker">{line.speaker}:</span>
              <p className="tb-script-speech">
                <ClozeText text={line.text} edition={edition} />
              </p>
            </div>
          ))}
        </section>

        {edition === 'teacher' && content.phoneticOverrides.length > 0 && (
          <aside className="tb-phonetic-footnote">
            <strong>Audio Production Pronunciation Notes: </strong>
            {content.phoneticOverrides
              .map((ov) => `${ov.printTerm} → “${ov.ttsText}”`)
              .join('  ·  ')}
          </aside>
        )}
      </>
    );
  }

  if (page.templateType === 'describe-it') {
    const content = page.content as DescribeItContent;
    const preset = DESCRIBE_IT_PRESETS[content.mode];
    const hasAffinityGrammar = Boolean(
      content.grammarRows && content.grammarRows.length > 0 && content.guidedPracticeItems,
    );

    if (hasAffinityGrammar) {
      const trioItems = [content.modelItem, ...content.practiceItems.slice(0, 2)];
      return (
        <>
          <section className="tb-section">
            <h2 className="tb-square-heading">
              <span className="tb-square-bullet" aria-hidden="true" />
              <span className="tb-square-heading-text">{content.activityTitle}</span>
            </h2>
            <p className="tb-subhead-bold">
              {content.targetGrammarHeading || preset.targetGrammarHeading}
            </p>
            <table className="tb-table tb-table-compact tb-grammar-table">
              <thead>
                <tr>
                  <th>Grammar Point</th>
                  <th>Pattern</th>
                  <th>Examples</th>
                </tr>
              </thead>
              <tbody>
                {content.grammarRows!.map((row) => (
                  <tr key={row.id}>
                    <td>{row.point}</td>
                    <td>{row.pattern}</td>
                    <td>{row.examples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="tb-describe-trio">
            {trioItems.map((item) => {
              const customUrl = getAssetUrl(item.customImageId);
              return (
                <div key={item.id} className="tb-trio-frame">
                  <div className="tb-trio-graphic">
                    {customUrl ? (
                      <img src={customUrl} alt={item.name} className="tb-custom-img" />
                    ) : (
                      <TechnicalGraphic graphicId={item.graphicId} title={item.name} />
                    )}
                  </div>
                  <p className="tb-trio-caption">{item.caption}</p>
                </div>
              );
            })}
          </section>

          <section className="tb-section">
            <h3 className="tb-subhead-bold">Model ({content.modelItem.name})</h3>
            <ol className="tb-guided-list">
              {content.modelItem.modelSentences.map((s, idx) => (
                <li key={idx}>
                  <ClozeText text={s} edition={edition} />
                </li>
              ))}
            </ol>
          </section>

          <section className="tb-section">
            <h3 className="tb-subhead-bold">Guided Practice</h3>
            <p className="tb-italic-prompt">
              {content.guidedPracticeInstruction || content.instruction}
            </p>
            {content.guidedPracticeItems!.map((grp) => (
              <div key={grp.id} className="tb-guided-group">
                <p className="tb-guided-title">{grp.title}</p>
                <ol className="tb-guided-list">
                  {grp.sentences.map((sent, idx) => (
                    <li key={idx}>
                      <ClozeText text={sent} edition={edition} />
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </section>
        </>
      );
    }

    // Fallback for earlier 3-stage layout if imported from v1 JSON
    const isSplit = content.graphicLayout === 'split';
    const frameClass = isSplit
      ? 'tb-graphic-frame tb-graphic-frame--split'
      : 'tb-graphic-frame tb-graphic-frame--full';

    const modelCustomUrl = getAssetUrl(content.modelItem.customImageId);

    return (
      <>
        <header className="tb-header-block">
          <p className="tb-unit-kicker">{content.unitLabel}</p>
          <h1 className="tb-activity-title">{content.activityTitle}</h1>
        </header>

        <div className="tb-mode-banner">
          <span>{preset.fullLabel}</span>
          <span>{preset.flowSummary}</span>
        </div>

        <section className="tb-section">
          <p className="tb-instruction">{content.instruction}</p>
          <div className="tb-stage-grid">
            {content.stages.map((stage, idx) => (
              <div key={idx} className="tb-stage-card">
                <div className="tb-stage-label">{stage.label}</div>
                <p className="tb-stage-stem">{stage.stem}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={isSplit ? 'tb-describe-model-row' : 'tb-describe-model-row--full'}>
          <div className="tb-item-card">
            <div className="tb-item-header">
              <span className="tb-item-role">{content.modelItem.roleLabel}</span>
              <span className="tb-item-name">{content.modelItem.name}</span>
            </div>
            <div className={frameClass}>
              {modelCustomUrl ? (
                <img
                  src={modelCustomUrl}
                  alt={content.modelItem.name}
                  className="tb-custom-img"
                />
              ) : (
                <TechnicalGraphic graphicId={content.modelItem.graphicId} title={content.modelItem.name} />
              )}
            </div>
            <p className="tb-item-caption">{content.modelItem.caption}</p>
            <p className="tb-item-specs">{content.modelItem.specs}</p>
          </div>
        </section>
      </>
    );
  }

  // Generic / Vocabulary / Speaking / Review Quiz Activity
  const generic = page.content as GenericActivityContent;
  return (
    <>
      <header className="tb-header-block">
        <p className="tb-unit-kicker">{generic.unitLabel}</p>
        <h1 className="tb-activity-title">{generic.activityTitle}</h1>
      </header>

      <section className="tb-section">
        <p className="tb-instruction">{generic.instruction}</p>
      </section>

      {generic.blocks.map((block) => (
        <section key={block.id} className="tb-generic-block">
          <h2 className="tb-generic-heading">{block.heading}</h2>
          <p className="tb-generic-body">
            <ClozeText text={block.body} edition={edition} />
          </p>
        </section>
      ))}
    </>
  );
};
