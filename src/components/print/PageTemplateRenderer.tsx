import React from 'react';
import type {
  BookPage,
  DescribeItContent,
  EditionMode,
  GenericActivityContent,
  ListeningScriptContent,
  ReadingContent,
} from '../../types/book';
import { DESCRIBE_IT_PRESETS } from '../../utils/describeItPresets';
import { ClozeText } from './ClozeText';
import { TechnicalGraphic } from './TechnicalGraphic';

interface PageTemplateRendererProps {
  page: BookPage;
  edition: EditionMode;
}

/**
 * Renders the interior printable body of a textbook page.
 * STRICT REQUIREMENT: ZERO inline style="" attributes anywhere in this module.
 * All visual hierarchy cascades from :root CSS Custom Properties & semantic classes.
 */
export const PageTemplateRenderer: React.FC<PageTemplateRendererProps> = ({ page, edition }) => {
  if (page.templateType === 'reading') {
    const content = page.content as ReadingContent;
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
    const isSplit = content.graphicLayout === 'split';
    const frameClass = isSplit
      ? 'tb-graphic-frame tb-graphic-frame--split'
      : 'tb-graphic-frame tb-graphic-frame--full';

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

        {/* Model Item + Model Dialogue Frame Row */}
        <section className={isSplit ? 'tb-describe-model-row' : 'tb-describe-model-row--full'}>
          <div className="tb-item-card">
            <div className="tb-item-header">
              <span className="tb-item-role">{content.modelItem.roleLabel}</span>
              <span className="tb-item-name">{content.modelItem.name}</span>
            </div>
            <div className={frameClass}>
              <TechnicalGraphic
                graphicId={content.modelItem.graphicId}
                title={content.modelItem.name}
              />
            </div>
            <p className="tb-item-caption">{content.modelItem.caption}</p>
            <p className="tb-item-specs">{content.modelItem.specs}</p>
          </div>

          <div className="tb-describe-model-aside">
            <div className="tb-callout">
              <p className="tb-callout-title">Model Dialogue Frame</p>
              <div className="tb-dialogue-grid">
                {content.modelDialogue.map((turn, idx) => (
                  <div key={idx} className="tb-dialogue-row">
                    <span className="tb-dialogue-speaker">{turn.speaker}:</span>
                    <span>
                      <ClozeText text={turn.text} edition={edition} />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="tb-item-card">
              <div className="tb-item-header">
                <span className="tb-item-role">Model Notes</span>
                <span className="tb-item-name">{content.modelItem.name}</span>
              </div>
              <ul className="tb-model-sentences">
                {content.modelItem.modelSentences.map((s, idx) => (
                  <li key={idx}>
                    <ClozeText text={s} edition={edition} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Practice Items (Item A & Item B) */}
        <section className={isSplit ? 'tb-describe-items--split' : 'tb-describe-items'}>
          {content.practiceItems.map((item) => (
            <div key={item.id} className="tb-item-card">
              <div className="tb-item-header">
                <span className="tb-item-role">{item.roleLabel}</span>
                <span className="tb-item-name">{item.name}</span>
              </div>
              <div className={frameClass}>
                <TechnicalGraphic graphicId={item.graphicId} title={item.name} />
              </div>
              <p className="tb-item-caption">{item.caption}</p>
              <p className="tb-item-specs">{item.specs}</p>
              {edition === 'teacher' ? (
                <ul className="tb-model-sentences">
                  {item.modelSentences.map((s, idx) => (
                    <li key={idx}>
                      <ClozeText text={s} edition={edition} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="tb-write-lines">
                  <div className="tb-write-line" />
                  <div className="tb-write-line" />
                  <div className="tb-write-line" />
                </div>
              )}
            </div>
          ))}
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
