import React from 'react';
import type {
  BuiltInVisualSpec,
  ColumnsBlock,
  DialogueBlock,
  EditionMode,
  ImageBlock,
  ImageGridBlock,
  ListBlock,
  PageBlock,
  TableBlock,
  TextBlock,
  VocabGridBlock,
  VocabItem,
  WritingLinesBlock,
} from '../../types/book';
import { useMediaStore } from '../../services/mediaStore';
import { ClozeText } from './ClozeText';
import { TechnicalGraphic } from './TechnicalGraphic';
import {
  CheckLookUpSpeakStrip,
  ConversationFlowDiagram,
  OpenerBottomGraphic,
  OpenerTileIcon,
  SlideMockupCard,
} from './TemplateDiagrams';

interface BlockPageRendererProps {
  pageId: string;
  blocks: PageBlock[];
  edition: EditionMode;
  activeBlockId?: string | null;
  onSelectBlock?: (pageId: string, blockId: string) => void;
  vocabGlossHeightMm?: number;
  unitVocabBank?: VocabItem[];
}

/**
 * Pure semantic CSS block renderer for physical A4 / B5 print sheets.
 * STRICT REQUIREMENT: ZERO inline style="" attributes anywhere in this module.
 */
export const BlockPageRenderer: React.FC<BlockPageRendererProps> = ({
  pageId,
  blocks,
  edition,
  activeBlockId,
  onSelectBlock,
  vocabGlossHeightMm = 4,
  unitVocabBank,
}) => {
  const { getAssetUrl } = useMediaStore();

  const jpLookup = new Map<string, string>();
  if (unitVocabBank) {
    for (const item of unitVocabBank) {
      if (item.word && item.japanese) {
        jpLookup.set(item.word.trim().toLowerCase(), item.japanese);
      }
    }
  }

  const renderBuiltInVisual = (visual: BuiltInVisualSpec) => {
    switch (visual.kind) {
      case 'opener-bottom':
        return (
          <OpenerBottomGraphic leftLabel={visual.leftLabel} rightLabel={visual.rightLabel} />
        );
      case 'conversation-flow':
        return <ConversationFlowDiagram boxes={visual.boxes} />;
      case 'check-look-up-speak':
        return <CheckLookUpSpeakStrip />;
      case 'slide-mockup':
        return (
          <SlideMockupCard
            slide={{
              id: 'slide',
              slideKicker: visual.slideKicker,
              slideTitle: visual.slideTitle,
              slideSummaryBullets: visual.slideSummaryBullets,
              slideVisualType: visual.slideVisualType,
              scriptHeading: '',
              scriptText: '',
            }}
          />
        );
      case 'technical-graphic':
        return (
          <div className="tb-describe-visual-card">
            {(visual.roleLabel || visual.title) && (
              <div className="tb-describe-visual-head">
                {visual.roleLabel && <span className="tb-item-role">{visual.roleLabel}</span>}
                <span className="tb-item-name">{visual.title}</span>
              </div>
            )}
            <div className="tb-graphic-frame tb-graphic-frame--split">
              <TechnicalGraphic graphicId={visual.graphicId} title={visual.title} />
            </div>
            {visual.specs && <p className="tb-item-specs">{visual.specs}</p>}
          </div>
        );
    }
  };

  const renderTextBlock = (block: TextBlock) => {
    const lines = block.text.split('\n');
    switch (block.style) {
      case 'unit-banner':
        return <h1 className="tb-unit-banner">{block.text}</h1>;
      case 'section-heading':
        return (
          <h2 className="tb-square-heading">
            <span className="tb-square-bullet" aria-hidden="true" />
            <span className="tb-square-heading-text">{block.text}</span>
          </h2>
        );
      case 'activity-heading':
        return <h2 className="tb-activity-heading">{block.text}</h2>;
      case 'activity-subheading':
        return <h3 className="tb-activity-subheading">{block.text}</h3>;
      case 'activity-subsubheading':
        return <h4 className="tb-activity-subsubheading">{block.text}</h4>;
      case 'instructions':
        return (
          <div className="tb-instructions-group">
            {lines.map((line, i) => (
              <p key={i} className="tb-instructions">
                <ClozeText text={line} edition={edition} />
              </p>
            ))}
          </div>
        );
      case 'callout':
        return (
          <div className="tb-callout-box">
            {block.title && <p className="tb-callout-title">{block.title}</p>}
            {lines.map((line, i) => (
              <p key={i} className="tb-callout-line">
                <ClozeText text={line} edition={edition} />
              </p>
            ))}
          </div>
        );
      default:
        return (
          <div className="tb-body-group">
            {lines.map((line, i) => (
              <p
                key={i}
                className={block.indent ? 'tb-paragraph tb-paragraph--indent' : 'tb-paragraph'}
              >
                <ClozeText text={line} edition={edition} />
              </p>
            ))}
          </div>
        );
    }
  };

  const renderTableBlock = (block: TableBlock) => {
    const colCount = Math.max(1, block.headers.length, block.rows[0]?.length || 0);
    const hasHeaders = block.headers.some((h) => h.trim().length > 0);
    const teacherCols = new Set(block.teacherOnlyColumns ?? []);

    if (block.variant === 'opinion') {
      return (
        <div className="tb-opinion-list-wrap">
          {hasHeaders && (
            <div className="tb-opinion-cols-head">
              <span>{block.headers[0] || ''}</span>
              <span>{block.headers[1] || 'Your Opinion'}</span>
              <span>{block.headers[2] || "Writer's Opinion"}</span>
            </div>
          )}
          {block.rows.map((row, rIdx) => {
            const col2TeacherOnly = teacherCols.has(2);
            const fallback2 = block.studentFallbackByCol?.['2'] ?? '( \u00A0\u00A0 )';
            return (
              <div key={rIdx} className="tb-opinion-row">
                <span>
                  {block.numbered ? `${rIdx + 1}. ` : ''}
                  <ClozeText text={row[0] ?? ''} edition={edition} />
                </span>
                <span className="tb-opinion-paren">{row[1] || '( \u00A0\u00A0 )'}</span>
                <span className="tb-opinion-paren">
                  {col2TeacherOnly ? (
                    edition === 'teacher' ? (
                      <span className="tb-opinion-answer">{row[2] ?? ''}</span>
                    ) : (
                      fallback2
                    )
                  ) : (
                    row[2] ?? ''
                  )}
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    const tableClass =
      block.variant === 'handwriting'
        ? 'tb-table tb-table-handwriting'
        : block.variant === 'compact'
          ? 'tb-table tb-table-compact'
          : 'tb-table';

    return (
      <table className={tableClass}>
        {hasHeaders && (
          <thead>
            <tr>
              {block.numbered && <th className="tb-col-num">#</th>}
              {Array.from({ length: colCount }, (_, cIdx) => (
                <th key={cIdx}>{block.headers[cIdx] ?? ''}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {block.rows.map((row, rIdx) => (
            <tr key={rIdx}>
              {block.numbered && <td className="tb-col-num">{rIdx + 1}</td>}
              {Array.from({ length: colCount }, (_, cIdx) => {
                const rawVal = row[cIdx] ?? '';
                const isTeacherOnly = teacherCols.has(cIdx);
                const fallback = block.studentFallbackByCol?.[String(cIdx)] ?? '';
                const highlightClass =
                  block.highlightFirstRow && rIdx === 0 && cIdx > 0 ? 'tb-summary-example' : '';

                if (isTeacherOnly) {
                  return (
                    <td key={cIdx} className={highlightClass}>
                      {edition === 'teacher' ? (
                        <span className="tb-opinion-answer">{rawVal}</span>
                      ) : (
                        fallback
                      )}
                    </td>
                  );
                }

                const lines = rawVal.split('\n');
                return (
                  <td key={cIdx} className={highlightClass}>
                    {lines.map((ln, lIdx) => (
                      <React.Fragment key={lIdx}>
                        {lIdx > 0 && <br />}
                        <ClozeText text={ln} edition={edition} />
                      </React.Fragment>
                    ))}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const renderImageBlock = (block: ImageBlock) => {
    const customUrl = getAssetUrl(block.customImageId);
    const sizeClass =
      block.size === 'compact'
        ? 'tb-img-block--compact'
        : block.size === 'wide'
          ? 'tb-img-block--wide'
          : 'tb-img-block--standard';

    return (
      <figure className={`tb-img-block ${sizeClass}`}>
        {customUrl ? (
          <img
            src={customUrl}
            alt={block.caption || 'Textbook visual'}
            className="tb-custom-img-block"
          />
        ) : block.builtInVisual ? (
          renderBuiltInVisual(block.builtInVisual)
        ) : (
          <div className="tb-img-empty-frame">Image Block — upload artwork in the editor</div>
        )}
        {block.caption && <figcaption className="tb-img-caption">{block.caption}</figcaption>}
      </figure>
    );
  };

  const renderImageGridBlock = (block: ImageGridBlock) => {
    const gridClass =
      block.columns === 2
        ? 'tb-opener-grid tb-opener-grid--2'
        : block.columns === 3
          ? 'tb-opener-grid tb-opener-grid--3'
          : 'tb-opener-grid';

    return (
      <div className={gridClass}>
        {block.tiles.map((tile, idx) => {
          const customUrl = getAssetUrl(tile.customImageId);
          if (customUrl) {
            return (
              <div key={tile.id} className="tb-opener-tile" title={tile.label}>
                <img src={customUrl} alt={tile.label} className="tb-custom-img" />
              </div>
            );
          }
          return (
            <OpenerTileIcon
              key={tile.id}
              index={tile.builtInIndex ?? idx}
              label={tile.label}
            />
          );
        })}
      </div>
    );
  };

  const renderVocabGridBlock = (block: VocabGridBlock) => {
    const cols = Math.max(2, Math.min(6, block.columns || 5));
    const rows: string[][] = [];
    for (let i = 0; i < block.words.length; i += cols) {
      rows.push(block.words.slice(i, i + cols));
    }
    const showGlossSpace = vocabGlossHeightMm > 0;

    return (
      <table className="tb-vocab-grid">
        <tbody>
          {rows.map((row, rIdx) => (
            <tr key={rIdx}>
              {Array.from({ length: cols }, (_, cIdx) => {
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
    );
  };

  const renderListBlock = (block: ListBlock) => {
    if (block.variant === 'checklist') {
      return (
        <ul className="tb-checklist">
          {block.items.map((item, idx) => (
            <li key={idx} className="tb-checklist-item">
              <span className="tb-checkbox-glyph" aria-hidden="true">
                □
              </span>
              <span>
                <ClozeText text={item} edition={edition} />
              </span>
            </li>
          ))}
        </ul>
      );
    }

    if (block.variant === 'mystery-strip') {
      return (
        <div className="tb-mystery-strip">
          {block.items.map((item, idx) => (
            <span key={idx}>
              {idx + 1}. {item}
            </span>
          ))}
        </div>
      );
    }

    if (block.variant === 'pronunciation') {
      return (
        <ul className="tb-number-list">
          {block.items.map((item, idx) => {
            const [left, ...rest] = item.split('::');
            if (rest.length > 0) {
              return (
                <li key={idx}>
                  <strong>{left.trim()}</strong>…. {rest.join('::').trim()}
                </li>
              );
            }
            return (
              <li key={idx}>
                <ClozeText text={item} edition={edition} />
              </li>
            );
          })}
        </ul>
      );
    }

    if (block.variant === 'bulleted') {
      return (
        <ul className="tb-bullet-list">
          {block.items.map((item, idx) => (
            <li key={idx}>
              <ClozeText text={item} edition={edition} />
            </li>
          ))}
        </ul>
      );
    }

    return (
      <ol className="tb-context-list">
        {block.items.map((item, idx) => (
          <li key={idx}>
            <ClozeText text={item} edition={edition} />
          </li>
        ))}
        {Array.from({ length: block.blankLineCount ?? 0 }, (_, idx) => (
          <li key={`blank-${idx}`}>
            <span className="tb-blank-q-line" />
          </li>
        ))}
      </ol>
    );
  };

  const renderDialogueBlock = (block: DialogueBlock) => (
    <div className="tb-dialogue-block">
      {(block.trackCode || block.contextNote) && (
        <div className="tb-dialogue-meta">
          {block.trackCode && <span className="tb-dialogue-track">{block.trackCode}</span>}
          {block.contextNote && <p className="tb-instructions">{block.contextNote}</p>}
        </div>
      )}
      <div className="tb-dialogue-plain">
        {block.lines.map((line) => (
          <div key={line.id}>
            <strong>{line.speaker}: </strong>
            <span>
              <ClozeText text={line.text} edition={edition} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderWritingLinesBlock = (block: WritingLinesBlock) => {
    if (block.variant === 'workbox') {
      return (
        <div className="tb-problem-block">
          {block.prompt && <p className="tb-problem-prompt">{block.prompt}</p>}
          {edition === 'teacher' && block.teacherSolution ? (
            <div className="tb-problem-solution">Key: {block.teacherSolution}</div>
          ) : (
            <div className="tb-problem-workbox" />
          )}
        </div>
      );
    }

    if (block.variant === 'verdict') {
      return (
        <div className="tb-verdict-wrap">
          {block.prompt && (
            <p className="tb-paragraph">
              <strong>{block.prompt}</strong>
            </p>
          )}
          <div className="tb-verdict-list">
            {Array.from({ length: block.count }, (_, idx) => (
              <div key={idx} className="tb-verdict-row">
                <span>Choice {idx + 1}:</span>
                <span className="tb-verdict-line-sm" />
                <span>(Reason:</span>
                <span className="tb-verdict-line-lg" />
                <span>)</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="tb-write-lines-wrap">
        {block.prompt && <p className="tb-instructions">{block.prompt}</p>}
        <div className="tb-write-lines">
          {Array.from({ length: block.count }, (_, idx) => (
            <div key={idx} className="tb-write-line" />
          ))}
        </div>
      </div>
    );
  };

  const renderColumnsBlock = (block: ColumnsBlock) => {
    const ratioClass =
      block.ratio === '35-65'
        ? 'tb-columns tb-columns--35-65'
        : block.ratio === '65-35'
          ? 'tb-columns tb-columns--65-35'
          : 'tb-columns tb-columns--50-50';

    return (
      <div className={ratioClass}>
        <div className="tb-columns-col">
          {block.leftBlocks.map((child) => (
            <div key={child.id} className="tb-columns-item">
              {renderBlockInner(child)}
            </div>
          ))}
        </div>
        <div className="tb-columns-col">
          {block.rightBlocks.map((child) => (
            <div key={child.id} className="tb-columns-item">
              {renderBlockInner(child)}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderBlockInner = (block: PageBlock): React.ReactNode => {
    switch (block.type) {
      case 'text':
        return renderTextBlock(block);
      case 'table':
        return renderTableBlock(block);
      case 'image':
        return renderImageBlock(block);
      case 'image-grid':
        return renderImageGridBlock(block);
      case 'vocab-grid':
        return renderVocabGridBlock(block);
      case 'list':
        return renderListBlock(block);
      case 'dialogue':
        return renderDialogueBlock(block);
      case 'writing-lines':
        return renderWritingLinesBlock(block);
      case 'columns':
        return renderColumnsBlock(block);
    }
  };

  if (blocks.length === 0) {
    return (
      <div className="tb-empty-sheet-hint">
        Blank page — add blocks in the center editor.
      </div>
    );
  }

  return (
    <div className="tb-block-stack">
      {blocks.map((block) => {
        const isSelected = activeBlockId === block.id;
        return (
          <div
            key={block.id}
            data-block-id={block.id}
            data-block-type={block.type}
            onClick={(e) => {
              if (onSelectBlock) {
                e.stopPropagation();
                onSelectBlock(pageId, block.id);
              }
            }}
            className={`tb-block-wrap ${isSelected ? 'tb-block-wrap--selected' : ''}`}
          >
            {renderBlockInner(block)}
          </div>
        );
      })}
    </div>
  );
};
