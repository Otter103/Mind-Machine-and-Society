import type { Book, BookPage, ListeningScriptContent, VocabItem } from '../types/book';
import { DEFAULT_BOOK_STYLES, DEFAULT_PAGE_POLISH } from '../utils/bookValidation';
import { ensureBookHasBlocks } from '../utils/blockMigration';
import { createPageTemplate, createUnit1Pages, createUnitBlueprintPages } from './unitTemplates';

export { createPageTemplate, createUnit1Pages, createUnitBlueprintPages };

const UNIT_1_VOCAB_BANK: VocabItem[] = [
  { word: 'agriculture', pos: 'n.', japanese: '農業', example: 'The agricultural revolution enabled permanent settlements.' },
  { word: 'alloy', pos: 'n.', japanese: '合金', example: 'Bronze is a durable alloy made of copper and tin.' },
  { word: 'ancestor', pos: 'n.', japanese: '祖先', example: 'Our early ancestors fashioned the first stone tools.' },
  { word: 'automation', pos: 'n.', japanese: '自動化', example: 'Factory automation reduced repetitive assembly errors.' },
  { word: 'autonomous', pos: 'adj.', japanese: '自律的な', example: 'Autonomous error prevention stops defective production.' },
  { word: 'breakthrough', pos: 'n.', japanese: '画期的進歩', example: 'The automatic warp-stop loom was an industrial breakthrough.' },
  { word: 'calculation', pos: 'n.', japanese: '計算', example: 'Supercomputers perform trillions of calculations per second.' },
  { word: 'comprehensive', pos: 'adj.', japanese: '包括的な', example: 'A comprehensive test checks every system constraint.' },
  { word: 'consequence', pos: 'n.', japanese: '結果・影響', example: 'Engineers evaluate unintended environmental consequences.' },
  { word: 'constraint', pos: 'n.', japanese: '制約条件', example: 'Cost, weight, and safety are core design constraints.' },
  { word: 'constructive', pos: 'adj.', japanese: '建設的な', example: 'Technology can be guided toward constructive social goals.' },
  { word: 'destructive', pos: 'adj.', japanese: '破壊的な', example: 'Dual-use research can lead to destructive weapons.' },
  { word: 'dual-use', pos: 'adj.', japanese: '軍民両用の', example: 'Nuclear fission is a classic dual-use technology.' },
  { word: 'environmental', pos: 'adj.', japanese: '環境の', example: 'Chemical fertilizers created unexpected environmental costs.' },
  { word: 'ethical', pos: 'adj.', japanese: '倫理的な', example: 'Responsible innovators weigh ethical responsibility early.' },
  { word: 'evaluate', pos: 'v.', japanese: '評価する', example: 'Teams evaluate both efficiency and long-term safety.' },
  { word: 'extend', pos: 'v.', japanese: '拡張する', example: 'Simple stone levers extended human physical strength.' },
  { word: 'fertilizer', pos: 'n.', japanese: '肥料', example: 'Synthetic fertilizer dramatically boosted global harvests.' },
  { word: 'generative', pos: 'adj.', japanese: '生成的な', example: 'Generative tools assist engineers with rapid prototyping.' },
  { word: 'industrial', pos: 'adj.', japanese: '産業の', example: 'Steam engines drove the Industrial Revolution.' },
  { word: 'innovation', pos: 'n.', japanese: '技術革新', example: 'True innovation balances speed with human responsibility.' },
  { word: 'mass-produce', pos: 'v.', japanese: '大量生産する', example: 'The Bessemer process made it possible to mass-produce steel.' },
  { word: 'mechanism', pos: 'n.', japanese: '機構・仕組み', example: 'A mechanical dropper triggers the warp-stop mechanism.' },
  { word: 'misinformation', pos: 'n.', japanese: '誤情報', example: 'Digital networks can rapidly spread technical misinformation.' },
  { word: 'neutral', pos: 'adj.', japanese: '中立の', example: 'Philosophers debate whether a machine is truly neutral.' },
  { word: 'perspective', pos: 'n.', japanese: '視点・観点', example: 'From an engineering perspective, reliability comes first.' },
  { word: 'philosophical', pos: 'adj.', japanese: '哲学的な', example: 'AI raises deep philosophical questions about agency.' },
  { word: 'pioneer', pos: 'n.', japanese: '先駆者', example: 'Visionary pioneers transformed basic workshop tools.' },
  { word: 'predictable', pos: 'adj.', japanese: '予測可能な', example: 'Long-term impacts of new tools are not always predictable.' },
  { word: 'relativity', pos: 'n.', japanese: '相対性理論', example: 'Einstein published special relativity in 1905.' },
  { word: 'responsibility', pos: 'n.', japanese: '責任', example: 'Engineers carry ethical responsibility for their creations.' },
  { word: 'robotics', pos: 'n.', japanese: 'ロボット工学', example: 'Automatic mechanisms laid the groundwork for robotics.' },
  { word: 'supercomputer', pos: 'n.', japanese: 'スーパーコンピュータ', example: 'Supercomputers help scientists model earthquakes and DNA.' },
  { word: 'telescope', pos: 'n.', japanese: '望遠鏡', example: 'Galileo used a refracting telescope to observe Jupiter.' },
  { word: 'prototype', pos: 'n.', japanese: '試作品', example: 'Engineers test a working prototype before mass production.' },
];

export const INITIAL_LISTENING_SCRIPT_PAGE: BookPage = {
  id: 'bm-listening-u1',
  title: 'Listening Script (p.93)',
  templateType: 'listening-script',
  runningHeader: 'Listening Script: Unit 1 Lecture & Model Conversations',
  polish: { ...DEFAULT_PAGE_POLISH, startSide: 'left' },
  content: {
    sectionLabel: 'Back Matter · Listening Scripts (Page 93 Reference)',
    activityTitle: 'Unit 1 — The Beginnings of Technology & Model Conversations',
    trackCode: 'Track 04 · 01:48',
    contextNote:
      'David (electrical engineering sophomore) and Sarah (mechanical design student) review the Unit 1 lecture on early materials and digital signal standards.',
    instruction:
      'Listen to the conversation between David and Sarah. Fill in the missing target terms as you listen, then check your answers with a partner.',
    lines: [
      {
        id: 'ln-1',
        speaker: 'David',
        text: 'Sarah, look at this vintage oscilloscope we found in the storage room. The engineers who built the first digital audio @@prototype@@ back in the 1970s used instruments just like this.',
      },
      {
        id: 'ln-2',
        speaker: 'Sarah',
        text: 'That is incredible. I always wondered why early compact discs settled on a 44.1 kHz sampling rate instead of a round number like forty.',
      },
      {
        id: 'ln-3',
        speaker: 'David',
        text: 'Good question! To capture the full range of human hearing without @@distortion@@, the Nyquist theorem requires sampling at more than twice the highest frequency—and 44.1 kHz also synced neatly with broadcast video tape recorders.',
      },
      {
        id: 'ln-4',
        speaker: 'Sarah',
        text: 'So it was a practical engineering trade-off between signal @@precision@@ and existing hardware standards. What about the bit depth?',
      },
      {
        id: 'ln-5',
        speaker: 'David',
        text: 'They chose 16-bit PCM encoding because it delivered a clean dynamic range while keeping storage @@efficiency@@ manageable on a twelve-centimeter polycarbonate disc.',
      },
      {
        id: 'ln-6',
        speaker: 'Sarah',
        text: 'That connects directly to our lecture today—great pioneers do not just chase perfection in theory; they build @@calibrated@@, @@sustainable@@ systems that actually work in the real world.',
      },
    ],
    phoneticOverrides: [
      {
        id: 'ov-1',
        printTerm: '44.1 kHz',
        ttsText: 'forty-four point one kilohertz',
      },
      {
        id: 'ov-2',
        printTerm: '16-bit PCM',
        ttsText: 'sixteen bit pulse code modulation',
      },
    ],
  } satisfies ListeningScriptContent,
};

export function createSampleBook(): Book {
  return ensureBookHasBlocks({
    id: 'mind-machine-society-main',
    schemaVersion: 3,
    title: 'Mind, Machine & Society',
    subtitle: 'Academic English for First-Year Engineering Students',
    pageSize: 'A4',
    insideMarginMm: 20,
    outsideMarginMm: 15,
    styles: { ...DEFAULT_BOOK_STYLES },
    units: [
      {
        id: 'unit-1',
        unitNumber: 1,
        title: 'Pioneers of Innovation',
        vocabBank: UNIT_1_VOCAB_BANK,
        audioMetadata: {
          lecturerVoice: 'Charon',
          davidVoice: 'Puck',
          sarahVoice: 'Kore',
        },
        giftQuestions: [
          {
            category: 'Unit1/Reading',
            questionType: 'multiple-choice',
            prompt: 'According to the Unit 1 reading, why must pioneers test breakthrough technologies thoroughly?',
            answer: 'Because long-term societal and environmental impacts are not always predictable',
            distractors: [
              'Because machines are always harmless on their own',
              'Because early toolmakers never faced constraints',
              'Because supercomputers cannot perform calculations accurately',
            ],
            explanation: 'Paragraph 2 highlights unintended consequences and dual-use technologies.',
          },
          {
            category: 'Unit1/Vocabulary',
            questionType: 'short-answer',
            prompt: 'Bronze is a durable ____ created by mixing copper and tin together.',
            answer: 'alloy',
            distractors: [],
            explanation: 'Unit 1A Words in Context item #3.',
          },
        ],
        pages: createUnit1Pages(),
      },
      {
        id: 'unit-2',
        unitNumber: 2,
        title: 'Materials & Structures',
        vocabBank: [],
        audioMetadata: { lecturerVoice: 'Charon', davidVoice: 'Puck', sarahVoice: 'Kore' },
        giftQuestions: [],
        pages: [],
      },
      {
        id: 'unit-3',
        unitNumber: 3,
        title: 'Energy & Systems',
        vocabBank: [],
        audioMetadata: { lecturerVoice: 'Charon', davidVoice: 'Puck', sarahVoice: 'Kore' },
        giftQuestions: [],
        pages: [],
      },
      {
        id: 'unit-4',
        unitNumber: 4,
        title: 'Human–Machine Interfaces',
        vocabBank: [],
        audioMetadata: { lecturerVoice: 'Charon', davidVoice: 'Puck', sarahVoice: 'Kore' },
        giftQuestions: [],
        pages: [],
      },
      {
        id: 'unit-5',
        unitNumber: 5,
        title: 'Autonomous Mobility',
        vocabBank: [],
        audioMetadata: { lecturerVoice: 'Charon', davidVoice: 'Puck', sarahVoice: 'Kore' },
        giftQuestions: [],
        pages: [],
      },
      {
        id: 'unit-6',
        unitNumber: 6,
        title: 'Engineering & Ethics',
        vocabBank: [],
        audioMetadata: { lecturerVoice: 'Charon', davidVoice: 'Puck', sarahVoice: 'Kore' },
        giftQuestions: [],
        pages: [],
      },
    ],
    backMatter: [
      {
        id: 'bm-student-b',
        title: 'Student B Information Gap',
        category: 'student-b',
        pages: [],
      },
      {
        id: 'bm-listening-scripts',
        title: 'Listening Scripts',
        category: 'listening-scripts',
        pages: [INITIAL_LISTENING_SCRIPT_PAGE],
      },
      {
        id: 'bm-review-quizzes',
        title: 'Review Quizzes',
        category: 'review-quizzes',
        pages: [],
      },
    ],
    blueprints: [],
  });
}
