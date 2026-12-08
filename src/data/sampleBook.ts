import type {
  Book,
  BookPage,
  DescribeItContent,
  GenericActivityContent,
  ListeningScriptContent,
  PageTemplateType,
  ReadingContent,
  VocabItem,
} from '../types/book';
import { DEFAULT_BOOK_STYLES, DEFAULT_PAGE_POLISH } from '../utils/bookValidation';
import { DESCRIBE_IT_PRESETS } from '../utils/describeItPresets';

const UNIT_1_VOCAB_BANK: VocabItem[] = [
  { word: 'prototype', pos: 'n.', japanese: '試作品', example: 'The team tested a working prototype in the workshop.' },
  { word: 'innovation', pos: 'n.', japanese: '技術革新', example: 'Engineering innovation requires both curiosity and discipline.' },
  { word: 'efficiency', pos: 'n.', japanese: '効率', example: 'New brushless motors dramatically improve energy efficiency.' },
  { word: 'precision', pos: 'n.', japanese: '精度', example: 'A vernier caliper measures diameter with 0.05 mm precision.' },
  { word: 'sustainable', pos: 'adj.', japanese: '持続可能な', example: 'Engineers must design sustainable manufacturing systems.' },
  { word: 'automation', pos: 'n.', japanese: '自動化', example: 'Factory automation reduced repetitive assembly errors.' },
  { word: 'mechanism', pos: 'n.', japanese: '機構・仕組み', example: 'The locking mechanism holds the steel tape in place.' },
  { word: 'calibrate', pos: 'v.', japanese: '校正する', example: 'Always calibrate digital sensors before collecting lab data.' },
  { word: 'distortion', pos: 'n.', japanese: '歪み', example: 'High sampling rates prevent audible signal distortion.' },
  { word: 'reliable', pos: 'adj.', japanese: '信頼性の高い', example: 'Analog instruments remain reliable in harsh field conditions.' },
  { word: 'component', pos: 'n.', japanese: '部品・構成要素', example: 'Every electronic component must meet thermal specifications.' },
  { word: 'durable', pos: 'adj.', japanese: '耐久性のある', example: 'Hardened chrome-vanadium steel makes the blade durable.' },
  { word: 'tolerance', pos: 'n.', japanese: '公差・許容誤差', example: 'The shaft diameter stayed within a ±0.02 mm tolerance.' },
  { word: 'consequence', pos: 'n.', japanese: '結果・影響', example: 'Unintended social consequences often follow rapid invention.' },
  { word: 'transform', pos: 'v.', japanese: '一変させる', example: 'Semiconductors transformed global communication networks.' },
  { word: 'retractable', pos: 'adj.', japanese: '格納式の', example: 'A retractable blade protects both the scale and the user.' },
  { word: 'torque', pos: 'n.', japanese: 'トルク・回転力', example: 'The ribbed handle allows the user to apply steady torque.' },
  { word: 'fastener', pos: 'n.', japanese: '締結部品', example: 'Select the correct tip size so you do not strip the fastener.' },
  { word: 'dimension', pos: 'n.', japanese: '寸法', example: 'Check the internal and external dimensions before machining.' },
  { word: 'evaluate', pos: 'v.', japanese: '評価する', example: 'Students evaluate both technical merit and ethical impact.' },
  { word: 'breakthrough', pos: 'n.', japanese: '画期的進歩', example: 'The steam condenser was a major industrial breakthrough.' },
  { word: 'infrastructure', pos: 'n.', japanese: '社会基盤', example: 'Reliable power infrastructure underpins modern laboratories.' },
  { word: 'drawback', pos: 'n.', japanese: '欠点・短所', example: 'High battery weight remains a drawback for portable tools.' },
  { word: 'beneficial', pos: 'adj.', japanese: '有益な', example: 'Diagnostic imaging has proved deeply beneficial in medicine.' },
  { word: 'implement', pos: 'v.', japanese: '実装する', example: 'They implemented noise filtering in the second revision.' },
  { word: 'frequency', pos: 'n.', japanese: '周波数', example: 'Human hearing typically spans 20 Hz to 20 kHz in frequency.' },
  { word: 'accuracy', pos: 'n.', japanese: '正確さ', example: 'Zero-point alignment is essential for measurement accuracy.' },
  { word: 'manual', pos: 'adj.', japanese: '手動の', example: 'Manual drafting skills still strengthen spatial reasoning.' },
  { word: 'digital', pos: 'adj.', japanese: 'デジタルの', example: 'Digital conversion encodes waveforms into discrete samples.' },
  { word: 'analog', pos: 'adj.', japanese: 'アナログの', example: 'Analog tape captures a continuous magnetic signal.' },
  { word: 'ergonomic', pos: 'adj.', japanese: '人間工学的な', example: 'An ergonomic grip minimizes fatigue during long assemblies.' },
  { word: 'constraint', pos: 'n.', japanese: '制約条件', example: 'Cost and weight are primary design constraints.' },
  { word: 'ethical', pos: 'adj.', japanese: '倫理的な', example: 'Responsible innovators weigh ethical trade-offs early.' },
  { word: 'pioneer', pos: 'n.', japanese: '先駆者', example: 'Early electrical pioneers laid the foundations for robotics.' },
  { word: 'benchmark', pos: 'n.', japanese: '基準・ベンチマーク', example: 'The 1982 compact disc established a lasting audio benchmark.' },
];

export const INITIAL_READING_PAGE: BookPage = {
  id: 'u1-reading-1',
  title: 'Reading 1',
  subSection: 'A',
  templateType: 'reading',
  runningHeader: 'Reading 1: Is Technology Good or Bad?',
  polish: { ...DEFAULT_PAGE_POLISH },
  content: {
    unitLabel: 'Unit 1A · Pioneers of Innovation',
    activityTitle: 'Reading 1: Is Technology Good or Bad?',
    preReadingInstruction:
      'A. Before you read, mark Agree (A), Disagree (D), or Partly Agree (P) in the [Your Opinion] column. After reading, record the [Writer’s Opinion].',
    statements: [
      {
        id: 'st-1',
        text: 'New inventions always improve daily life for everyone in society.',
        writerOpinion: 'Disagree',
      },
      {
        id: 'st-2',
        text: 'Automation creates new technical roles while replacing manual jobs.',
        writerOpinion: 'Agree',
      },
      {
        id: 'st-3',
        text: 'Engineers are responsible only for how machines work, not their social use.',
        writerOpinion: 'Disagree',
      },
      {
        id: 'st-4',
        text: 'Early industrial pioneers often underestimated environmental costs.',
        writerOpinion: 'Agree',
      },
      {
        id: 'st-5',
        text: 'Society should halt digital innovation until every possible risk is gone.',
        writerOpinion: 'Disagree',
      },
      {
        id: 'st-6',
        text: 'Clear design constraints guide technology toward sustainable outcomes.',
        writerOpinion: 'Agree',
      },
    ],
    passageTitle: 'Is Technology Good or Bad?',
    passageInstruction:
      'B. Read the passage carefully. Pay attention to how the writer balances engineering progress against social responsibility.',
    paragraphs: [
      'From the earliest waterwheels to modern microprocessors, engineering @@innovation@@ has repeatedly reshaped human civilization. Clean water pipelines, medical imaging, and high-speed rail networks have extended life expectancy and connected distant communities. For first-year engineering students, it is natural to admire the @@efficiency@@ and mathematical elegance of a well-built machine. Yet history reminds us that no tool enters society in a vacuum.',
      'Every major @@breakthrough@@ introduces complex trade-offs alongside its benefits. During the Industrial Revolution, steam-powered looms multiplied textile output, yet they also intensified urban pollution and displaced skilled artisans. In the twenty-first century, algorithmic @@automation@@ streamlines logistics and improves diagnostic accuracy, while simultaneously raising urgent questions about privacy, energy consumption, and workforce disruption. Calling technology simply "good" or "bad" hides the human choices embedded inside every specification.',
      'Rather than viewing machines as independent forces, contemporary engineers treat technology as a mirror of design priorities. When teams treat safety, accessibility, and @@sustainable@@ resource use as core technical constraints—not afterthoughts—their systems serve broader communities reliably. The decisive question is therefore not whether technology is good or bad, but how responsibly we choose to design, test, and govern the @@prototype@@ systems of tomorrow.',
    ],
    summaryInstruction:
      'C. Complete the short summary below using key ideas from the reading passage (1–2 words per blank).',
    summaryPrompts: [
      '1. Engineering advances bring major benefits, but every breakthrough also creates social and environmental @@trade-offs@@.',
      '2. Instead of judging technology as purely good or bad, engineers must examine the human @@priorities@@ built into each design.',
      '3. Making safety and sustainability core @@constraints@@ helps ensure future systems serve society responsibly.',
    ],
  } satisfies ReadingContent,
};

export const INITIAL_DESCRIBE_IT_PAGE: BookPage = {
  id: 'u1-describe-it',
  title: 'Describe It',
  subSection: 'B',
  templateType: 'describe-it',
  runningHeader: 'Describe It: Workshop Tools',
  polish: { ...DEFAULT_PAGE_POLISH },
  content: {
    unitLabel: 'Unit 1B · Pioneers of Innovation',
    activityTitle: 'Describe It: Workshop Tools',
    instruction: DESCRIBE_IT_PRESETS['physical-object'].defaultInstruction,
    mode: 'physical-object',
    graphicLayout: 'split',
    stages: [...DESCRIBE_IT_PRESETS['physical-object'].stages] as DescribeItContent['stages'],
    modelDialogue: [...DESCRIBE_IT_PRESETS['physical-object'].modelDialogue],
    modelItem: {
      id: 'item-model',
      roleLabel: 'Model',
      name: 'Tape Measure',
      graphicId: 'tape-measure',
      caption: 'Fig. 1.1 — Retractable Steel Tape Measure (5 m)',
      specs: 'ABS housing · 19 mm curved steel blade · sliding thumb lock · zero-point hook',
      modelSentences: [...DESCRIBE_IT_PRESETS['physical-object'].defaultModelSentences],
    },
    practiceItems: [
      {
        id: 'item-a',
        roleLabel: 'Item A',
        name: 'Screwdriver',
        graphicId: 'screwdriver',
        caption: 'Fig. 1.2 — Phillips #2 Precision Screwdriver',
        specs: 'Fluted cellulose-acetate grip · hardened steel shaft · cross-tip bit (150 mm)',
        modelSentences: [
          'Material & Category: A manual fastening tool with a fluted insulated handle and a chrome-vanadium steel shaft.',
          'Key Parts & Location: A cross-shaped Phillips tip at the front end and a non-slip grip at the rear.',
          'Function & Purpose: Used to tighten or loosen cross-recessed machine screws with controlled torque.',
        ],
      },
      {
        id: 'item-b',
        roleLabel: 'Item B',
        name: 'Vernier Caliper',
        graphicId: 'caliper',
        caption: 'Fig. 1.3 — Stainless Steel Vernier Caliper (150 mm)',
        specs: 'External jaws · internal jaws · depth rod · 0.05 mm vernier scale · thumb roller',
        modelSentences: [
          'Material & Category: A high-precision measuring instrument machined from hardened stainless steel.',
          'Key Parts & Location: Lower outside jaws, upper inside jaws, a sliding vernier scale, and a rear depth probe.',
          'Function & Purpose: Used to measure outer diameter, inner bore, and hole depth accurately to 0.05 mm.',
        ],
      },
    ],
  } satisfies DescribeItContent,
};

export const INITIAL_LISTENING_SCRIPT_PAGE: BookPage = {
  id: 'bm-listening-u1',
  title: 'Listening Script',
  templateType: 'listening-script',
  runningHeader: 'Listening Script: Unit 1 Talking Point',
  polish: { ...DEFAULT_PAGE_POLISH, startSide: 'left' },
  content: {
    sectionLabel: 'Back Matter · Listening Scripts',
    activityTitle: 'Unit 1 Talking Point — Precision Audio & Early Pioneers',
    trackCode: 'Track 04 · 01:48',
    contextNote:
      'David (electrical engineering sophomore) and Sarah (mechanical design student) compare analog studio gear with digital audio converters in the campus lab.',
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
  return {
    id: 'mind-machine-society-main',
    schemaVersion: 1,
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
            category: 'Unit1/Reading1',
            questionType: 'multiple-choice',
            prompt: 'According to Reading 1, what determines whether a technology benefits society?',
            answer: 'The human priorities and design constraints built into the system',
            distractors: [
              'Eliminating all automated machinery from factories',
              'Maximizing speed regardless of safety or energy use',
              'Leaving ethical questions entirely to non-engineers',
            ],
            explanation: 'Paragraph 3 emphasizes treating safety, accessibility, and sustainability as core design constraints.',
          },
          {
            category: 'Unit1/Vocabulary',
            questionType: 'short-answer',
            prompt: 'An early working model built to test an engineering concept is called a ____.',
            answer: 'prototype',
            distractors: [],
            explanation: 'Target vocabulary item #1 in Unit 1 Vocab Bank.',
          },
        ],
        pages: [INITIAL_READING_PAGE, INITIAL_DESCRIBE_IT_PAGE],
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
  };
}

/**
 * Factory for adding a new blank/starter page of any supported template type.
 */
export function createPageTemplate(
  templateType: PageTemplateType,
  unitLabel: string,
  title: string,
  subSection: 'A' | 'B' = 'A',
): BookPage {
  const id = `page-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  if (templateType === 'reading') {
    const content: ReadingContent = {
      unitLabel,
      activityTitle: title,
      preReadingInstruction:
        'A. Mark your opinion before reading, then note the writer’s opinion after reading.',
      statements: [
        { id: `${id}-s1`, text: 'Engineering breakthroughs require careful field validation.', writerOpinion: 'Agree' },
        { id: `${id}-s2`, text: 'Cost is always more important than safety in industrial design.', writerOpinion: 'Disagree' },
      ],
      passageTitle: title,
      passageInstruction: 'B. Read the passage and underline key technical terms.',
      paragraphs: [
        'Write the opening paragraph here. Wrap target vocabulary in @@double at-signs@@ to create print cloze blanks automatically.',
      ],
      summaryInstruction: 'C. Summarize the main engineering principle in one or two sentences.',
      summaryPrompts: [
        '1. The core technical mechanism relies on @@precision@@ measurement.',
      ],
    };
    return {
      id,
      title,
      subSection,
      templateType,
      runningHeader: title,
      polish: { ...DEFAULT_PAGE_POLISH },
      content,
    };
  }

  if (templateType === 'listening-script') {
    const content: ListeningScriptContent = {
      sectionLabel: unitLabel,
      activityTitle: title,
      trackCode: 'Track 01 · 01:30',
      contextNote: 'Two engineering students discuss a lab assignment.',
      instruction: 'Listen and complete the missing terms.',
      lines: [
        { id: `${id}-l1`, speaker: 'David', text: 'Have you tested the new @@sensor@@ at 120 Hz yet?' },
        { id: `${id}-l2`, speaker: 'Sarah', text: 'Yes, the @@calibration@@ stayed stable across all five trials.' },
      ],
      phoneticOverrides: [{ id: `${id}-ov1`, printTerm: '120 Hz', ttsText: 'one hundred twenty hertz' }],
    };
    return {
      id,
      title,
      subSection,
      templateType,
      runningHeader: title,
      polish: { ...DEFAULT_PAGE_POLISH },
      content,
    };
  }

  if (templateType === 'describe-it') {
    const preset = DESCRIBE_IT_PRESETS['physical-object'];
    const content: DescribeItContent = {
      unitLabel,
      activityTitle: title,
      instruction: preset.defaultInstruction,
      mode: 'physical-object',
      graphicLayout: 'split',
      stages: [...preset.stages] as DescribeItContent['stages'],
      modelDialogue: [...preset.modelDialogue],
      modelItem: {
        id: `${id}-m`,
        roleLabel: 'Model',
        name: 'Reference Device',
        graphicId: 'gear-train',
        caption: 'Fig. A — Reference Assembly',
        specs: 'Alloy frame · 3:1 reduction ratio',
        modelSentences: [...preset.defaultModelSentences],
      },
      practiceItems: [
        {
          id: `${id}-a`,
          roleLabel: 'Item A',
          name: 'Practice Item A',
          graphicId: 'circuit-flow',
          caption: 'Fig. B — Item A Schematic',
          specs: '5 V DC input · regulated output',
          modelSentences: ['Describe the material, parts, and function.'],
        },
        {
          id: `${id}-b`,
          roleLabel: 'Item B',
          name: 'Practice Item B',
          graphicId: 'lab-beaker',
          caption: 'Fig. C — Item B Apparatus',
          specs: 'Borosilicate glass · 250 mL graduated scale',
          modelSentences: ['Describe the setup, procedure, and measurement.'],
        },
      ],
    };
    return {
      id,
      title,
      subSection,
      templateType,
      runningHeader: title,
      polish: { ...DEFAULT_PAGE_POLISH },
      content,
    };
  }

  const genericContent: GenericActivityContent = {
    unitLabel,
    activityTitle: title,
    instruction: 'Complete the engineering communication activity below using target vocabulary from the unit.',
    blocks: [
      {
        id: `${id}-b1`,
        heading: 'Part A · Key Concepts',
        body: 'Define each technical term and write one example sentence using @@precision@@ and @@efficiency@@.',
      },
      {
        id: `${id}-b2`,
        heading: 'Part B · Pair Discussion',
        body: 'Compare your notes with a partner and identify two practical engineering constraints.',
      },
    ],
  };

  return {
    id,
    title,
    subSection,
    templateType,
    runningHeader: title,
    polish: { ...DEFAULT_PAGE_POLISH },
    content: genericContent,
  };
}
