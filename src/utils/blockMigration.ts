import type {
  Book,
  BookPage,
  ColumnsBlock,
  ConversationFlowContent,
  ConversationQuestionsContent,
  DescribeItContent,
  DiscussionPracticeContent,
  DiscussionPrepContent,
  GenericActivityContent,
  GrammarGameContent,
  HeadingStyleLevel,
  LectureFactMythContent,
  ListeningScriptContent,
  PageBlock,
  PresentationDayContent,
  PresentationPrepContent,
  ReadingContent,
  ReadingExchangeContent,
  StoriesReviewContent,
  TechTalkContent,
  TechTalkHomeworkContent,
  TextBlockStyle,
  UnitOpenerContent,
} from '../types/book';

let blockCounter = 0;

export function createBlockId(prefix = 'blk'): string {
  blockCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${blockCounter.toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 5)}`;
}

function makeDeterministicId(pageId: string, idx: number, suffix = ''): string {
  const cleanPage = pageId.replace(/[^a-zA-Z0-9_-]/g, '');
  return suffix ? `${cleanPage}-b${idx}-${suffix}` : `${cleanPage}-b${idx}`;
}

function mapHeadingLevel(level?: HeadingStyleLevel): TextBlockStyle {
  if (level === 'section') return 'section-heading';
  if (level === 'banner') return 'unit-banner';
  return 'activity-heading';
}

/**
 * Losslessly converts any legacy template-based BookPage into a composable WordPress-style PageBlock[] stack.
 */
export function convertLegacyPageToBlocks(page: BookPage): PageBlock[] {
  if (Array.isArray(page.blocks) && page.blocks.length > 0) {
    return page.blocks;
  }

  const blocks: PageBlock[] = [];
  let seq = 0;
  const nextId = (suffix = '') => {
    seq += 1;
    return makeDeterministicId(page.id, seq, suffix);
  };

  const content = page.content;
  if (!content) {
    return [];
  }

  switch (page.templateType) {
    case 'unit-opener': {
      const c = content as UnitOpenerContent;
      blocks.push({
        id: nextId('banner'),
        type: 'text',
        style: 'unit-banner',
        text: c.unitBanner,
      });
      blocks.push({
        id: nextId('opener-top'),
        type: 'columns',
        ratio: '35-65',
        leftBlocks: [
          {
            id: nextId('gr-head'),
            type: 'text',
            style: 'section-heading',
            text: c.gettingReadyTitle,
          },
          {
            id: nextId('gr-prompt'),
            type: 'text',
            style: 'instructions',
            text: c.gettingReadyPrompt,
          },
        ],
        rightBlocks: [
          {
            id: nextId('img-grid'),
            type: 'image-grid',
            columns: 4,
            tiles: c.imageGridLabels.slice(0, 12).map((label, idx) => ({
              id: nextId(`tile-${idx}`),
              label,
              builtInIndex: idx,
              customImageId: c.imageGridCustomIds?.[idx] || undefined,
            })),
          },
        ],
      });
      blocks.push({
        id: nextId('vocab-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.vocabTitle,
      });
      blocks.push({
        id: nextId('vocab-i'),
        type: 'text',
        style: 'instructions',
        text: c.vocabInstruction,
      });
      blocks.push({
        id: nextId('vocab-grid'),
        type: 'vocab-grid',
        columns: 5,
        words: [...c.vocabGridWords],
      });
      blocks.push({
        id: nextId('quiz-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.quizTitle,
      });
      if (c.quizLines.length > 0) {
        blocks.push({
          id: nextId('quiz-lines'),
          type: 'text',
          style: 'instructions',
          text: c.quizLines.join('\n'),
        });
      }
      blocks.push({
        id: nextId('ctx-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.contextTitle,
      });
      blocks.push({
        id: nextId('ctx-i'),
        type: 'text',
        style: 'instructions',
        text: c.contextInstruction,
      });
      blocks.push({
        id: nextId('ctx-list'),
        type: 'list',
        variant: 'numbered',
        items: [...c.contextSentences],
      });
      blocks.push({
        id: nextId('bottom-fig'),
        type: 'image',
        size: 'compact',
        customImageId: c.bottomFigureCustomImageId,
        builtInVisual: {
          kind: 'opener-bottom',
          leftLabel: c.bottomFigureLeftLabel,
          rightLabel: c.bottomFigureRightLabel,
        },
      });
      break;
    }

    case 'reading': {
      const c = content as ReadingContent;
      if (c.sectionBanner) {
        blocks.push({
          id: nextId('sec'),
          type: 'text',
          style: 'section-heading',
          text: c.sectionBanner,
        });
      }
      blocks.push({
        id: nextId('title'),
        type: 'text',
        style: 'activity-heading',
        text: c.activityTitle,
      });
      if (c.preReadingInstruction) {
        blocks.push({
          id: nextId('pre-inst'),
          type: 'text',
          style: 'instructions',
          text: c.preReadingInstruction,
        });
      }
      if (c.statements.length > 0) {
        blocks.push({
          id: nextId('opinion-tbl'),
          type: 'table',
          variant: 'opinion',
          numbered: true,
          headers: ['', 'Your Opinion', "Writer's Opinion"],
          rows: c.statements.map((st) => [st.text, '(   )', `(${st.writerOpinion})`]),
          teacherOnlyColumns: [2],
          studentFallbackByCol: { '2': '(   )' },
        });
      }
      if (c.passageInstruction) {
        blocks.push({
          id: nextId('pass-inst'),
          type: 'text',
          style: 'instructions',
          text: c.passageInstruction,
        });
      }
      for (const para of c.paragraphs) {
        blocks.push({
          id: nextId('para'),
          type: 'text',
          style: 'body',
          text: para,
          indent: true,
        });
      }
      blocks.push({
        id: nextId('sum-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.summaryTitle || 'Summarize',
      });
      if (c.summaryInstruction) {
        blocks.push({
          id: nextId('sum-i'),
          type: 'text',
          style: 'instructions',
          text: c.summaryInstruction,
        });
      }
      if (c.summaryRows && c.summaryRows.length > 0) {
        blocks.push({
          id: nextId('sum-tbl'),
          type: 'table',
          variant: 'compact',
          headers: [],
          rows: c.summaryRows.map((row) => [row.paragraphLabel, row.cells[0], row.cells[1], row.cells[2]]),
          highlightFirstRow: true,
        });
      } else if (c.summaryPrompts && c.summaryPrompts.length > 0) {
        blocks.push({
          id: nextId('sum-list'),
          type: 'list',
          variant: 'numbered',
          items: [...c.summaryPrompts],
        });
      }
      if (c.summaryPartnerNote) {
        blocks.push({
          id: nextId('sum-note'),
          type: 'text',
          style: 'instructions',
          text: c.summaryPartnerNote,
        });
      }
      if (c.usefulPhrases && c.usefulPhrases.length > 0) {
        blocks.push({
          id: nextId('phrases'),
          type: 'text',
          style: 'callout',
          title: c.usefulPhrasesTitle || 'Useful Phrases',
          text: c.usefulPhrases.map((p) => `• ${p}`).join('\n'),
        });
      }
      break;
    }

    case 'lecture-fact-myth': {
      const c = content as LectureFactMythContent;
      blocks.push({
        id: nextId('lec-h'),
        type: 'text',
        style: mapHeadingLevel(c.lectureHeadingLevel ?? 'subhead'),
        text: c.lectureTitle,
      });
      blocks.push({
        id: nextId('hw-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.homeworkSubhead,
      });
      blocks.push({
        id: nextId('hw-1'),
        type: 'text',
        style: 'instructions',
        text: c.homeworkStep1,
      });
      blocks.push({
        id: nextId('lec-tbl'),
        type: 'table',
        variant: 'compact',
        headers: [...c.lectureHeaders],
        rows: c.lectureRows.map((r) => [r.era, r.date, r.invention]),
      });
      blocks.push({
        id: nextId('hw-2'),
        type: 'text',
        style: 'instructions',
        text: c.homeworkStep2,
      });
      blocks.push({
        id: nextId('fm-h'),
        type: 'text',
        style: mapHeadingLevel(c.factMythHeadingLevel ?? 'subhead'),
        text: c.factMythTitle,
      });
      blocks.push({
        id: nextId('fm-inst'),
        type: 'text',
        style: 'instructions',
        text: [c.factMythStep1, c.usefulEnglish, c.factMythStep2].filter(Boolean).join('\n'),
      });
      blocks.push({
        id: nextId('fm-tbl'),
        type: 'table',
        variant: 'compact',
        numbered: true,
        headers: ['Statement', 'Guess', 'Truth / Short Note'],
        rows: c.factMythRows.map((r) => [r.statement, r.answer, r.truthNote]),
        teacherOnlyColumns: [1, 2],
        studentFallbackByCol: { '1': 'F / M', '2': '' },
      });
      break;
    }

    case 'conversation-flow': {
      const c = content as ConversationFlowContent;
      blocks.push({
        id: nextId('sec'),
        type: 'text',
        style: 'section-heading',
        text: c.sectionBanner,
      });
      blocks.push({
        id: nextId('strat-h'),
        type: 'text',
        style: 'activity-heading',
        text: c.strategiesHeading,
      });
      for (const st of c.strategies) {
        blocks.push({
          id: nextId('strat-t'),
          type: 'text',
          style: 'activity-subsubheading',
          text: st.title,
        });
        blocks.push({
          id: nextId('strat-d'),
          type: 'text',
          style: 'body',
          text: st.description,
        });
      }
      blocks.push({
        id: nextId('flow-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.flowPlanHeading,
      });
      blocks.push({
        id: nextId('flow-i'),
        type: 'text',
        style: 'instructions',
        text: c.flowPlanInstruction,
      });
      blocks.push({
        id: nextId('flow-img'),
        type: 'image',
        size: 'standard',
        customImageId: c.customDiagramImageId,
        builtInVisual: {
          kind: 'conversation-flow',
          boxes: {
            ...c.flowBoxes,
            box2Lines: [...c.flowBoxes.box2Lines],
          },
        },
      });
      blocks.push({
        id: nextId('prac-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.practiceHeading,
      });
      blocks.push({
        id: nextId('prac-i'),
        type: 'text',
        style: 'instructions',
        text: c.practiceInstruction,
      });
      blocks.push({
        id: nextId('prac-tbl'),
        type: 'table',
        variant: 'compact',
        headers: ['Step', ...c.optionHeaders],
        rows: c.practiceRows.map((r) => [r.step, r.option1, r.option2, r.option3]),
      });
      break;
    }

    case 'conversation-questions': {
      const c = content as ConversationQuestionsContent;
      blocks.push({
        id: nextId('listen-h'),
        type: 'text',
        style: 'activity-heading',
        text: c.listenHeading,
      });
      blocks.push({
        id: nextId('listen-i'),
        type: 'text',
        style: 'instructions',
        text: c.listenLines.join('\n'),
      });
      blocks.push({
        id: nextId('ready-h'),
        type: 'text',
        style: 'activity-heading',
        text: c.getReadyHeading,
      });
      blocks.push({
        id: nextId('ready-i'),
        type: 'text',
        style: 'instructions',
        text: c.getReadyInstruction,
      });
      blocks.push({
        id: nextId('q-list'),
        type: 'list',
        variant: 'numbered',
        items: [...c.questions],
        blankLineCount: c.blankQuestionCount,
      });
      blocks.push({
        id: nextId('talk-h'),
        type: 'text',
        style: 'activity-heading',
        text: c.timeToTalkHeading,
      });
      if (c.timeToTalkSteps[0]) {
        blocks.push({
          id: nextId('talk-s0'),
          type: 'text',
          style: 'instructions',
          text: c.timeToTalkSteps[0],
        });
      }
      blocks.push({
        id: nextId('track-tbl'),
        type: 'table',
        variant: 'handwriting',
        headers: [...c.trackingColumns],
        rows: [c.trackingColumns.map(() => '')],
      });
      if (c.timeToTalkSteps.length > 1) {
        blocks.push({
          id: nextId('talk-rest'),
          type: 'text',
          style: 'instructions',
          text: c.timeToTalkSteps.slice(1).join('\n'),
        });
      }
      break;
    }

    case 'tech-talk': {
      const c = content as TechTalkContent;
      blocks.push({
        id: nextId('sec'),
        type: 'text',
        style: 'section-heading',
        text: c.sectionBanner,
      });
      blocks.push({
        id: nextId('prac-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.practiceSubhead,
      });
      blocks.push({
        id: nextId('prac-i'),
        type: 'text',
        style: 'instructions',
        text: c.practiceInstruction,
      });
      blocks.push({
        id: nextId('num-list'),
        type: 'list',
        variant: 'pronunciation',
        items: c.numberItems.map((it) => `${it.numeral} :: ${it.spoken}`),
      });
      blocks.push({
        id: nextId('step2'),
        type: 'writing-lines',
        variant: 'workbox',
        count: 1,
        prompt: c.step2Instruction,
      });
      blocks.push({
        id: nextId('step3'),
        type: 'text',
        style: 'instructions',
        text: c.step3Instruction,
      });
      blocks.push({
        id: nextId('calc-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.calcHeading,
      });
      blocks.push({
        id: nextId('calc-i'),
        type: 'text',
        style: 'instructions',
        text: c.calcInstruction,
      });
      blocks.push({
        id: nextId('data-tbl'),
        type: 'table',
        variant: 'standard',
        headers: ['', ...c.colHeaders],
        rows: c.dataRows.map((r) => [r.metric, r.colA, r.colB]),
      });
      if (c.footerNote) {
        blocks.push({
          id: nextId('foot'),
          type: 'text',
          style: 'instructions',
          text: c.footerNote,
        });
      }
      break;
    }

    case 'tech-talk-homework': {
      const c = content as TechTalkHomeworkContent;
      for (const prob of c.problems) {
        blocks.push({
          id: nextId('prob'),
          type: 'writing-lines',
          variant: 'workbox',
          count: 1,
          prompt: prob.prompt,
          teacherSolution: prob.teacherSolution,
        });
      }
      blocks.push({
        id: nextId('hw-sec'),
        type: 'text',
        style: 'section-heading',
        text: c.homeworkBanner,
      });
      blocks.push({
        id: nextId('hw-check'),
        type: 'list',
        variant: 'checklist',
        items: [...c.homeworkItems],
      });
      break;
    }

    case 'presentation-prep': {
      const c = content as PresentationPrepContent;
      blocks.push({
        id: nextId('banner'),
        type: 'text',
        style: 'unit-banner',
        text: c.unitBanner,
      });
      blocks.push({
        id: nextId('sec'),
        type: 'text',
        style: 'section-heading',
        text: c.sectionBanner,
      });
      blocks.push({
        id: nextId('inst'),
        type: 'text',
        style: 'instructions',
        text: c.instruction,
      });
      for (const slide of c.slides) {
        blocks.push({
          id: nextId('slide-row'),
          type: 'columns',
          ratio: '35-65',
          leftBlocks: [
            {
              id: nextId('slide-img'),
              type: 'image',
              size: 'wide',
              customImageId: slide.customImageId,
              builtInVisual: {
                kind: 'slide-mockup',
                slideKicker: slide.slideKicker,
                slideTitle: slide.slideTitle,
                slideSummaryBullets: [...slide.slideSummaryBullets],
                slideVisualType: slide.slideVisualType,
              },
            },
          ],
          rightBlocks: [
            {
              id: nextId('slide-sh'),
              type: 'text',
              style: 'activity-subsubheading',
              text: slide.scriptHeading,
            },
            {
              id: nextId('slide-st'),
              type: 'text',
              style: 'body',
              text: slide.scriptText,
            },
          ],
        });
      }
      break;
    }

    case 'presentation-day': {
      const c = content as PresentationDayContent;
      blocks.push({
        id: nextId('create-h'),
        type: 'text',
        style: 'activity-heading',
        text: c.createHeading,
      });
      blocks.push({
        id: nextId('create-s'),
        type: 'text',
        style: 'instructions',
        text: c.createSteps.join('\n'),
      });
      blocks.push({
        id: nextId('sec'),
        type: 'text',
        style: 'section-heading',
        text: c.sectionBanner,
      });
      blocks.push({
        id: nextId('tech-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.techniqueTitle,
      });
      blocks.push({
        id: nextId('strip-img'),
        type: 'image',
        size: 'standard',
        customImageId: c.customStripImageId,
        builtInVisual: { kind: 'check-look-up-speak' },
      });
      blocks.push({
        id: nextId('tech-intro'),
        type: 'text',
        style: 'body',
        text: c.techniqueIntro,
      });
      blocks.push({
        id: nextId('prac-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.practiceHeading,
      });
      blocks.push({
        id: nextId('prac-i'),
        type: 'text',
        style: 'instructions',
        text: c.practiceInstruction,
      });
      blocks.push({
        id: nextId('prac-txt'),
        type: 'text',
        style: 'body',
        text: c.practiceText,
      });
      blocks.push({
        id: nextId('ready-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.gettingReadyHeading,
      });
      blocks.push({
        id: nextId('ready-s'),
        type: 'text',
        style: 'instructions',
        text: c.gettingReadySteps.join('\n'),
      });
      blocks.push({
        id: nextId('time-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.presentationTimeHeading,
      });
      blocks.push({
        id: nextId('time-b'),
        type: 'list',
        variant: 'bulleted',
        items: [...c.presentationTimeBullets],
      });
      blocks.push({
        id: nextId('notes-tbl'),
        type: 'table',
        variant: 'handwriting',
        headers: [...c.notesColumns],
        rows: Array.from({ length: c.notesRowCount }, () => c.notesColumns.map(() => '')),
      });
      blocks.push({
        id: nextId('rep-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.reportingHeading,
      });
      blocks.push({
        id: nextId('rep-i'),
        type: 'text',
        style: 'instructions',
        text: c.reportingInstruction,
      });
      blocks.push({
        id: nextId('rep-sh'),
        type: 'text',
        style: 'activity-subsubheading',
        text: c.reportingSubhead,
      });
      blocks.push({
        id: nextId('rep-list'),
        type: 'list',
        variant: 'bulleted',
        items: [...c.reportingPhrases],
      });
      break;
    }

    case 'describe-it': {
      const c = content as DescribeItContent;
      blocks.push({
        id: nextId('sec'),
        type: 'text',
        style: 'section-heading',
        text: c.activityTitle,
      });
      if (c.targetGrammarHeading) {
        blocks.push({
          id: nextId('gram-h'),
          type: 'text',
          style: 'activity-heading',
          text: c.targetGrammarHeading,
        });
      }
      if (c.grammarRows && c.grammarRows.length > 0) {
        blocks.push({
          id: nextId('gram-tbl'),
          type: 'table',
          variant: 'compact',
          headers: ['Point', 'Pattern', 'Examples'],
          rows: c.grammarRows.map((r) => [r.point, r.pattern, r.examples]),
        });
      }
      if (c.instruction) {
        blocks.push({
          id: nextId('inst'),
          type: 'text',
          style: 'instructions',
          text: c.instruction,
        });
      }
      const allItems = [c.modelItem, ...c.practiceItems].filter(Boolean);
      if (allItems.length >= 2) {
        const leftItem = allItems[0];
        const rightItem = allItems[1];
        blocks.push({
          id: nextId('items-cols'),
          type: 'columns',
          ratio: '50-50',
          leftBlocks: [
            {
              id: nextId('item-0-img'),
              type: 'image',
              size: 'compact',
              caption: leftItem.caption,
              customImageId: leftItem.customImageId,
              builtInVisual: {
                kind: 'technical-graphic',
                graphicId: leftItem.graphicId,
                title: leftItem.name,
                roleLabel: leftItem.roleLabel,
                specs: leftItem.specs,
              },
            },
          ],
          rightBlocks: [
            {
              id: nextId('item-1-img'),
              type: 'image',
              size: 'compact',
              caption: rightItem.caption,
              customImageId: rightItem.customImageId,
              builtInVisual: {
                kind: 'technical-graphic',
                graphicId: rightItem.graphicId,
                title: rightItem.name,
                roleLabel: rightItem.roleLabel,
                specs: rightItem.specs,
              },
            },
          ],
        });
        for (const extraItem of allItems.slice(2)) {
          blocks.push({
            id: nextId('item-extra'),
            type: 'image',
            size: 'compact',
            caption: extraItem.caption,
            customImageId: extraItem.customImageId,
            builtInVisual: {
              kind: 'technical-graphic',
              graphicId: extraItem.graphicId,
              title: extraItem.name,
              roleLabel: extraItem.roleLabel,
              specs: extraItem.specs,
            },
          });
        }
      } else if (allItems[0]) {
        blocks.push({
          id: nextId('item-only'),
          type: 'image',
          size: 'standard',
          caption: allItems[0].caption,
          customImageId: allItems[0].customImageId,
          builtInVisual: {
            kind: 'technical-graphic',
            graphicId: allItems[0].graphicId,
            title: allItems[0].name,
            roleLabel: allItems[0].roleLabel,
            specs: allItems[0].specs,
          },
        });
      }
      if (
        c.guidedPracticeInstruction &&
        c.guidedPracticeInstruction.trim() !== (c.instruction ?? '').trim()
      ) {
        blocks.push({
          id: nextId('gp-inst'),
          type: 'text',
          style: 'instructions',
          text: c.guidedPracticeInstruction,
        });
      }
      if (c.guidedPracticeItems) {
        for (const grp of c.guidedPracticeItems) {
          blocks.push({
            id: nextId('gp-h'),
            type: 'text',
            style: 'activity-subsubheading',
            text: grp.title,
          });
          blocks.push({
            id: nextId('gp-l'),
            type: 'list',
            variant: 'numbered',
            items: [...grp.sentences],
          });
        }
      }
      break;
    }

    case 'grammar-game': {
      const c = content as GrammarGameContent;
      blocks.push({
        id: nextId('h'),
        type: 'text',
        style: 'activity-heading',
        text: c.heading,
      });
      blocks.push({
        id: nextId('sub'),
        type: 'text',
        style: 'activity-subheading',
        text: c.dialogueSubhead,
      });
      blocks.push({
        id: nextId('dlg'),
        type: 'dialogue',
        lines: c.dialogueLines.map((l, idx) => ({
          id: nextId(`ln-${idx}`),
          speaker: l.speaker,
          text: l.text,
        })),
      });
      blocks.push({
        id: nextId('mys-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.mysteryHeading,
      });
      blocks.push({
        id: nextId('mys-i'),
        type: 'text',
        style: 'instructions',
        text: c.mysteryInstruction,
      });
      blocks.push({
        id: nextId('mys-strip'),
        type: 'list',
        variant: 'mystery-strip',
        items: [...c.mysteryItems],
      });
      blocks.push({
        id: nextId('part-n'),
        type: 'text',
        style: 'instructions',
        text: c.partnerListeningNote,
      });
      blocks.push({
        id: nextId('lines'),
        type: 'writing-lines',
        variant: 'ruled',
        count: c.partnerGuessSlots,
      });
      break;
    }

    case 'discussion-prep': {
      const c = content as DiscussionPrepContent;
      blocks.push({
        id: nextId('h'),
        type: 'text',
        style: 'activity-heading',
        text: c.title,
      });
      blocks.push({
        id: nextId('br-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.brainstormHeading,
      });
      blocks.push({
        id: nextId('br-i'),
        type: 'text',
        style: 'instructions',
        text: c.brainstormInstruction,
      });
      blocks.push({
        id: nextId('br-tbl'),
        type: 'table',
        variant: 'handwriting',
        headers: [...c.brainstormHeaders],
        rows: c.categories.map((cat) => [cat, '', '']),
      });
      blocks.push({
        id: nextId('ul-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.usefulLanguageHeading,
      });
      blocks.push({
        id: nextId('ul-tbl'),
        type: 'table',
        variant: 'compact',
        headers: ['Function', 'Useful Phrases'],
        rows: c.languageGroups.map((g) => [g.categoryLabel, g.phrases.join('\n')]),
      });
      blocks.push({
        id: nextId('gp-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.guidedPracticeHeading,
      });
      blocks.push({
        id: nextId('gp-box'),
        type: 'text',
        style: 'callout',
        text: c.guidedPracticeNote,
      });
      break;
    }

    case 'discussion-practice': {
      const c = content as DiscussionPracticeContent;
      blocks.push({
        id: nextId('h'),
        type: 'text',
        style: 'activity-heading',
        text: c.heading,
      });
      blocks.push({
        id: nextId('ex-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.exampleSubhead,
      });
      blocks.push({
        id: nextId('dlg'),
        type: 'dialogue',
        lines: c.exampleDialogue.map((l, idx) => ({
          id: nextId(`ln-${idx}`),
          speaker: l.speaker,
          text: l.text,
        })),
      });
      blocks.push({
        id: nextId('s2-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.step2Heading,
      });
      for (const item of c.step2Items) {
        blocks.push({
          id: nextId('s2-p'),
          type: 'text',
          style: 'body',
          text: item,
        });
      }
      blocks.push({
        id: nextId('s3-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.step3Heading,
      });
      blocks.push({
        id: nextId('s3-i'),
        type: 'text',
        style: 'instructions',
        text: c.step3Intro,
      });
      blocks.push({
        id: nextId('verdict'),
        type: 'writing-lines',
        variant: 'verdict',
        count: c.choiceCount,
        prompt: c.verdictQuestion,
      });
      blocks.push({
        id: nextId('hw-sec'),
        type: 'text',
        style: 'section-heading',
        text: c.homeworkBanner,
      });
      blocks.push({
        id: nextId('hw-i'),
        type: 'text',
        style: 'instructions',
        text: c.homeworkInstruction,
      });
      blocks.push({
        id: nextId('hw-list'),
        type: 'list',
        variant: 'checklist',
        items: [...c.homeworkItems],
      });
      break;
    }

    case 'reading-exchange': {
      const c = content as ReadingExchangeContent;
      blocks.push({
        id: nextId('banner'),
        type: 'text',
        style: 'unit-banner',
        text: c.unitBanner,
      });
      blocks.push({
        id: nextId('sec'),
        type: 'text',
        style: 'section-heading',
        text: c.sectionBanner,
      });
      blocks.push({
        id: nextId('subj'),
        type: 'text',
        style: 'activity-subheading',
        text: c.subjectTitle,
      });
      blocks.push({
        id: nextId('pass'),
        type: 'text',
        style: 'body',
        text: c.passage,
        indent: true,
      });
      blocks.push({
        id: nextId('inst'),
        type: 'text',
        style: 'instructions',
        text: c.instructions.join('\n'),
      });
      blocks.push({
        id: nextId('ex-tbl'),
        type: 'table',
        variant: 'handwriting',
        headers: ['', ...c.columnHeaders],
        rows: c.rows.map((r) => [
          `${r.promptTitle}\n${r.promptQuestion}`,
          r.colAKey || '',
          r.colBKey || '',
        ]),
        teacherOnlyColumns: [1, 2],
      });
      blocks.push({
        id: nextId('cmp-h'),
        type: 'text',
        style: 'activity-subheading',
        text: c.compareHeading,
      });
      blocks.push({
        id: nextId('cmp-i'),
        type: 'text',
        style: 'instructions',
        text: c.compareInstruction,
      });
      for (const q of c.compareQuestions) {
        blocks.push({
          id: nextId('cmp-qh'),
          type: 'text',
          style: 'activity-subsubheading',
          text: `${q.heading} — ${q.prompt}`,
        });
        blocks.push({
          id: nextId('cmp-ql'),
          type: 'list',
          variant: 'bulleted',
          items: [...q.starters],
        });
      }
      break;
    }

    case 'stories-review': {
      const c = content as StoriesReviewContent;
      blocks.push({
        id: nextId('st-sec'),
        type: 'text',
        style: 'section-heading',
        text: c.storiesBanner,
      });
      blocks.push({
        id: nextId('st-i'),
        type: 'text',
        style: 'body',
        text: c.storiesInstruction,
      });
      blocks.push({
        id: nextId('st-ref'),
        type: 'text',
        style: 'instructions',
        text: c.storiesPageRef,
      });
      blocks.push({
        id: nextId('st-box'),
        type: 'text',
        style: 'callout',
        text: c.storyText,
      });
      blocks.push({
        id: nextId('qr-sec'),
        type: 'text',
        style: 'section-heading',
        text: c.quickReviewBanner,
      });
      blocks.push({
        id: nextId('qr-i'),
        type: 'text',
        style: 'instructions',
        text: c.quickReviewPrompt,
      });
      blocks.push({
        id: nextId('qr-list'),
        type: 'list',
        variant: 'bulleted',
        items: [...c.quickReviewItems],
      });
      break;
    }

    case 'listening-script': {
      const c = content as ListeningScriptContent;
      blocks.push({
        id: nextId('sec'),
        type: 'text',
        style: 'section-heading',
        text: c.sectionLabel,
      });
      blocks.push({
        id: nextId('h'),
        type: 'text',
        style: 'activity-heading',
        text: c.activityTitle,
      });
      blocks.push({
        id: nextId('inst'),
        type: 'text',
        style: 'instructions',
        text: c.instruction,
      });
      blocks.push({
        id: nextId('dlg'),
        type: 'dialogue',
        trackCode: c.trackCode,
        contextNote: c.contextNote,
        lines: c.lines.map((l) => ({ ...l })),
        phoneticOverrides: c.phoneticOverrides.map((o) => ({ ...o })),
      });
      break;
    }

    default: {
      const c = content as GenericActivityContent;
      if (c.unitLabel) {
        blocks.push({
          id: nextId('sec'),
          type: 'text',
          style: 'section-heading',
          text: c.unitLabel,
        });
      }
      if (c.activityTitle) {
        blocks.push({
          id: nextId('h'),
          type: 'text',
          style: 'activity-heading',
          text: c.activityTitle,
        });
      }
      if (c.instruction) {
        blocks.push({
          id: nextId('inst'),
          type: 'text',
          style: 'instructions',
          text: c.instruction,
        });
      }
      if (Array.isArray(c.blocks)) {
        for (const blk of c.blocks) {
          blocks.push({
            id: nextId('sh'),
            type: 'text',
            style: 'activity-subheading',
            text: blk.heading,
          });
          blocks.push({
            id: nextId('bd'),
            type: 'text',
            style: 'body',
            text: blk.body,
          });
        }
      }
      break;
    }
  }

  return blocks;
}

export function ensurePageHasBlocks(page: BookPage): BookPage {
  if (Array.isArray(page.blocks)) {
    return page;
  }
  return {
    ...page,
    blocks: convertLegacyPageToBlocks(page),
  };
}

export function ensureBookHasBlocks(book: Book): Book {
  return {
    ...book,
    blueprints: Array.isArray(book.blueprints) ? book.blueprints : [],
    units: book.units.map((u) => ({
      ...u,
      pages: u.pages.map(ensurePageHasBlocks),
    })),
    backMatter: book.backMatter.map((bm) => ({
      ...bm,
      pages: bm.pages.map(ensurePageHasBlocks),
    })),
  };
}

export function cloneBlocksWithFreshIds(blocks: PageBlock[]): PageBlock[] {
  return blocks.map((block): PageBlock => {
    const freshId = createBlockId(block.type);
    if (block.type === 'columns') {
      return {
        ...block,
        id: freshId,
        leftBlocks: cloneBlocksWithFreshIds(block.leftBlocks),
        rightBlocks: cloneBlocksWithFreshIds(block.rightBlocks),
      };
    }
    if (block.type === 'table') {
      return {
        ...block,
        id: freshId,
        headers: [...block.headers],
        rows: block.rows.map((r) => [...r]),
        teacherOnlyColumns: block.teacherOnlyColumns ? [...block.teacherOnlyColumns] : undefined,
        studentFallbackByCol: block.studentFallbackByCol ? { ...block.studentFallbackByCol } : undefined,
      };
    }
    if (block.type === 'image-grid') {
      return {
        ...block,
        id: freshId,
        tiles: block.tiles.map((t) => ({ ...t, id: createBlockId('tile') })),
      };
    }
    if (block.type === 'vocab-grid') {
      return {
        ...block,
        id: freshId,
        words: [...block.words],
      };
    }
    if (block.type === 'list') {
      return {
        ...block,
        id: freshId,
        items: [...block.items],
      };
    }
    if (block.type === 'dialogue') {
      return {
        ...block,
        id: freshId,
        lines: block.lines.map((l) => ({ ...l, id: createBlockId('ln') })),
        phoneticOverrides: block.phoneticOverrides
          ? block.phoneticOverrides.map((o) => ({ ...o, id: createBlockId('ov') }))
          : undefined,
      };
    }
    if (block.type === 'image') {
      return {
        ...block,
        id: freshId,
        builtInVisual: block.builtInVisual ? JSON.parse(JSON.stringify(block.builtInVisual)) : undefined,
      };
    }
    return {
      ...block,
      id: freshId,
    };
  });
}

function replaceUnitRefsInBlocks(
  blocks: PageBlock[],
  sourceUnitNumber: number,
  targetUnitNumber: number,
  targetUnitTitle: string,
): PageBlock[] {
  const unitRe = new RegExp(`Unit\\s+${sourceUnitNumber}([AB]?)`, 'g');
  const swapStr = (text: string) => {
    const replaced = text.replace(unitRe, `Unit ${targetUnitNumber}$1`);
    return replaced.replace(/Pioneers of Innovation/g, targetUnitTitle);
  };

  return blocks.map((blk): PageBlock => {
    if (blk.type === 'text') {
      return {
        ...blk,
        text: swapStr(blk.text),
        title: blk.title ? swapStr(blk.title) : undefined,
      };
    }
    if (blk.type === 'columns') {
      return {
        ...blk,
        leftBlocks: replaceUnitRefsInBlocks(
          blk.leftBlocks,
          sourceUnitNumber,
          targetUnitNumber,
          targetUnitTitle,
        ),
        rightBlocks: replaceUnitRefsInBlocks(
          blk.rightBlocks,
          sourceUnitNumber,
          targetUnitNumber,
          targetUnitTitle,
        ),
      };
    }
    return blk;
  });
}

/**
 * Clones a source unit's refined block pages into a target unit, preserving all custom edits and updating unit numbers.
 */
export function cloneUnitPagesForTargetUnit(
  sourcePages: BookPage[],
  sourceUnitNumber: number,
  targetUnitNumber: number,
  targetUnitTitle: string,
): BookPage[] {
  const unitRe = new RegExp(`Unit\\s+${sourceUnitNumber}([AB]?)`, 'g');
  return sourcePages.map((srcPage, idx) => {
    const ensured = ensurePageHasBlocks(srcPage);
    const clonedBlocks = replaceUnitRefsInBlocks(
      cloneBlocksWithFreshIds(ensured.blocks ?? []),
      sourceUnitNumber,
      targetUnitNumber,
      targetUnitTitle,
    );
    return {
      id: `u${targetUnitNumber}-p${String(idx + 1).padStart(2, '0')}-${Date.now().toString(36)}-${idx}`,
      title: srcPage.title,
      subSection: srcPage.subSection,
      templateType: 'block-page',
      runningHeader: srcPage.runningHeader.replace(unitRe, `Unit ${targetUnitNumber}$1`),
      polish: { ...srcPage.polish },
      blocks: clonedBlocks,
    };
  });
}

export function createDefaultBlock(
  type: PageBlock['type'],
  preset?: string,
): PageBlock {
  const id = createBlockId(type);
  switch (type) {
    case 'text': {
      const style = (preset as TextBlockStyle) || 'body';
      const defaultCopy: Record<TextBlockStyle, string> = {
        'unit-banner': 'Unit 1A - Section Title',
        'section-heading': 'Section Heading',
        'activity-heading': 'Activity Heading',
        'activity-subheading': 'Activity Sub-Heading',
        'activity-subsubheading': 'Activity Sub-Sub-Heading',
        instructions: 'Write clear student instructions here.',
        body: 'Write body text here. Wrap fill-in-the-blank words in @@word@@.',
        callout: 'Key expressions or summary notes go here.',
      };
      return {
        id,
        type: 'text',
        style,
        text: defaultCopy[style],
        title: style === 'callout' ? 'Useful Phrases' : undefined,
      };
    }
    case 'table':
      return {
        id,
        type: 'table',
        variant: preset === 'handwriting' ? 'handwriting' : 'compact',
        headers: ['Column 1', 'Column 2', 'Column 3'],
        rows: [
          ['Item 1', '@@cloze@@', 'Notes'],
          ['Item 2', '', ''],
          ['Item 3', '', ''],
        ],
      };
    case 'image':
      return {
        id,
        type: 'image',
        size: 'standard',
        caption: '',
        builtInVisual:
          preset === 'conversation-flow'
            ? {
                kind: 'conversation-flow',
                boxes: {
                  box1Speaker: 'A',
                  box1Text: 'Ask a question',
                  box2Speaker: 'B',
                  box2Lines: ['Answer', 'Give follow-up detail'],
                  box3Speaker: 'A',
                  box3Text: 'React & follow up',
                },
              }
            : preset === 'check-look-up-speak'
              ? { kind: 'check-look-up-speak' }
              : undefined,
      };
    case 'image-grid':
      return {
        id,
        type: 'image-grid',
        columns: 4,
        tiles: Array.from({ length: 8 }, (_, idx) => ({
          id: createBlockId('tile'),
          label: `Image ${idx + 1}`,
          builtInIndex: idx,
        })),
      };
    case 'vocab-grid':
      return {
        id,
        type: 'vocab-grid',
        columns: 5,
        words: [
          'agriculture',
          'alloy',
          'automation',
          'breakthrough',
          'constraint',
          'evaluate',
          'innovation',
          'mechanism',
          'prototype',
          'responsibility',
        ],
      };
    case 'list':
      return {
        id,
        type: 'list',
        variant:
          preset === 'checklist'
            ? 'checklist'
            : preset === 'bulleted'
              ? 'bulleted'
              : preset === 'mystery-strip'
                ? 'mystery-strip'
                : 'numbered',
        items:
          preset === 'checklist'
            ? ['Complete vocabulary review on Moodle.', 'Prepare notes for next class.']
            : ['First item with @@blank@@ word.', 'Second item for pair practice.'],
        blankLineCount: 0,
      };
    case 'dialogue':
      return {
        id,
        type: 'dialogue',
        lines: [
          { id: createBlockId('ln'), speaker: 'A', text: 'What did you notice about this design?' },
          { id: createBlockId('ln'), speaker: 'B', text: 'It uses a simple @@mechanism@@ to improve safety.' },
        ],
      };
    case 'writing-lines':
      return {
        id,
        type: 'writing-lines',
        variant:
          preset === 'workbox' ? 'workbox' : preset === 'verdict' ? 'verdict' : 'ruled',
        count: preset === 'workbox' ? 1 : 3,
        prompt: preset === 'verdict' ? 'Which option is best? Explain your reasoning.' : '',
      };
    case 'columns':
      return {
        id,
        type: 'columns',
        ratio: '50-50',
        leftBlocks: [
          {
            id: createBlockId('img'),
            type: 'image',
            size: 'wide',
            caption: 'Figure',
          },
        ],
        rightBlocks: [
          {
            id: createBlockId('txt'),
            type: 'text',
            style: 'activity-subheading',
            text: 'Notes / Script',
          },
          {
            id: createBlockId('txt'),
            type: 'text',
            style: 'body',
            text: 'Add side-by-side text or @@cloze@@ script here.',
          },
        ],
      } satisfies ColumnsBlock;
  }
}

/* ============================================================================
   PURE BLOCK LIST MUTATION HELPERS (UNIT-TESTED)
   ============================================================================ */

export function insertBlockAt(
  blocks: PageBlock[],
  newBlock: PageBlock,
  index?: number,
): PageBlock[] {
  if (index === undefined || index < 0 || index >= blocks.length) {
    return [...blocks, newBlock];
  }
  const copy = [...blocks];
  copy.splice(index, 0, newBlock);
  return copy;
}

export function moveBlock(blocks: PageBlock[], fromIndex: number, toIndex: number): PageBlock[] {
  if (
    fromIndex < 0 ||
    fromIndex >= blocks.length ||
    toIndex < 0 ||
    toIndex >= blocks.length ||
    fromIndex === toIndex
  ) {
    return blocks;
  }
  const copy = [...blocks];
  const [item] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, item);
  return copy;
}

export function duplicateBlockAt(blocks: PageBlock[], index: number): {
  blocks: PageBlock[];
  newBlockId: string | null;
} {
  if (index < 0 || index >= blocks.length) {
    return { blocks, newBlockId: null };
  }
  const [cloned] = cloneBlocksWithFreshIds([blocks[index]]);
  const copy = [...blocks];
  copy.splice(index + 1, 0, cloned);
  return { blocks: copy, newBlockId: cloned.id };
}

export function updateBlockById(
  blocks: PageBlock[],
  blockId: string,
  updater: (block: PageBlock) => PageBlock,
): PageBlock[] {
  return blocks.map((b) => {
    if (b.id === blockId) {
      return updater(b);
    }
    if (b.type === 'columns') {
      return {
        ...b,
        leftBlocks: updateBlockById(b.leftBlocks, blockId, updater),
        rightBlocks: updateBlockById(b.rightBlocks, blockId, updater),
      };
    }
    return b;
  });
}

export function deleteBlockById(blocks: PageBlock[], blockId: string): PageBlock[] {
  return blocks
    .filter((b) => b.id !== blockId)
    .map((b) => {
      if (b.type === 'columns') {
        return {
          ...b,
          leftBlocks: deleteBlockById(b.leftBlocks, blockId),
          rightBlocks: deleteBlockById(b.rightBlocks, blockId),
        };
      }
      return b;
    });
}
