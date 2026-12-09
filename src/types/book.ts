export type PageSize = 'A4' | 'B5';
export type EditionMode = 'student' | 'teacher';
export type StartSide = 'auto' | 'left' | 'right';
export type UnitSubSection = 'A' | 'B';
export type BackMatterCategory = 'student-b' | 'listening-scripts' | 'review-quizzes';

export type PageTemplateType =
  | 'block-page'
  | 'unit-opener'
  | 'reading'
  | 'lecture-fact-myth'
  | 'conversation-flow'
  | 'conversation-questions'
  | 'tech-talk'
  | 'tech-talk-homework'
  | 'presentation-prep'
  | 'presentation-day'
  | 'describe-it'
  | 'grammar-game'
  | 'discussion-prep'
  | 'discussion-practice'
  | 'reading-exchange'
  | 'stories-review'
  | 'listening-script'
  | 'vocab-activity'
  | 'speaking-task'
  | 'review-quiz';

export type DescribeItMode = 'physical-object' | 'technical-process' | 'lab-experiment';
export type GraphicLayoutMode = 'full-width' | 'split';

export type TechnicalGraphicId =
  | 'tape-measure'
  | 'screwdriver'
  | 'caliper'
  | 'gear-train'
  | 'circuit-flow'
  | 'lab-beaker'
  | 'tensile-rig'
  | 'custom-frame';

export type VocabGlossGuide = 'dotted' | 'none';
export type HeadingStyleLevel = 'subhead' | 'section' | 'banner';

export type TextBlockStyle =
  | 'unit-banner'
  | 'section-heading'
  | 'activity-heading'
  | 'activity-subheading'
  | 'activity-subsubheading'
  | 'instructions'
  | 'body'
  | 'callout';

export type TableBlockVariant = 'standard' | 'compact' | 'handwriting' | 'opinion';
export type ImageBlockSize = 'compact' | 'standard' | 'wide';
export type ListBlockVariant = 'numbered' | 'bulleted' | 'checklist' | 'mystery-strip' | 'pronunciation';
export type WritingLinesVariant = 'ruled' | 'workbox' | 'verdict';
export type ColumnsRatio = '35-65' | '50-50' | '65-35';

export type BuiltInVisualSpec =
  | { kind: 'opener-bottom'; leftLabel: string; rightLabel: string }
  | {
      kind: 'conversation-flow';
      boxes: {
        box1Speaker: string;
        box1Text: string;
        box2Speaker: string;
        box2Lines: string[];
        box3Speaker: string;
        box3Text: string;
      };
    }
  | { kind: 'check-look-up-speak' }
  | {
      kind: 'slide-mockup';
      slideKicker: string;
      slideTitle: string;
      slideSummaryBullets: string[];
      slideVisualType: 'portrait-overview' | 'mechanism-diagram' | 'bar-chart-impact' | 'summary-takeaways';
    }
  | {
      kind: 'technical-graphic';
      graphicId: TechnicalGraphicId;
      title: string;
      roleLabel?: string;
      specs?: string;
    };

export interface TextBlock {
  id: string;
  type: 'text';
  style: TextBlockStyle;
  text: string;
  title?: string;
  indent?: boolean;
}

export interface TableBlock {
  id: string;
  type: 'table';
  headers: string[];
  rows: string[][];
  variant: TableBlockVariant;
  numbered?: boolean;
  teacherOnlyColumns?: number[];
  studentFallbackByCol?: Record<string, string>;
  highlightFirstRow?: boolean;
}

export interface ImageBlock {
  id: string;
  type: 'image';
  caption?: string;
  size: ImageBlockSize;
  customImageId?: string;
  builtInVisual?: BuiltInVisualSpec;
}

export interface ImageGridTile {
  id: string;
  label: string;
  builtInIndex?: number;
  customImageId?: string;
}

export interface ImageGridBlock {
  id: string;
  type: 'image-grid';
  columns: 2 | 3 | 4;
  tiles: ImageGridTile[];
}

export interface VocabGridBlock {
  id: string;
  type: 'vocab-grid';
  columns: number;
  words: string[];
}

export interface ListBlock {
  id: string;
  type: 'list';
  variant: ListBlockVariant;
  items: string[];
  blankLineCount?: number;
}

export interface DialogueBlock {
  id: string;
  type: 'dialogue';
  lines: ScriptLine[];
  trackCode?: string;
  contextNote?: string;
  phoneticOverrides?: PhoneticOverride[];
}

export interface WritingLinesBlock {
  id: string;
  type: 'writing-lines';
  variant: WritingLinesVariant;
  count: number;
  prompt?: string;
  teacherSolution?: string;
}

export interface ColumnsBlock {
  id: string;
  type: 'columns';
  ratio: ColumnsRatio;
  leftBlocks: PageBlock[];
  rightBlocks: PageBlock[];
}

export type PageBlock =
  | TextBlock
  | TableBlock
  | ImageBlock
  | ImageGridBlock
  | VocabGridBlock
  | ListBlock
  | DialogueBlock
  | WritingLinesBlock
  | ColumnsBlock;

export interface PageBlueprint {
  id: string;
  name: string;
  description: string;
  subSection?: UnitSubSection;
  blocks: PageBlock[];
}

export interface BookStyles {
  bodyFont: string;
  baseFontSizePt: number; // 8.5 - 11.5
  lineHeight: number; // 1.2 - 1.6
  tableCellPaddingPx: number; // 4 - 14
  headerTintPct: number; // 0 - 15
  clozeMinWidthPx: number; // 30 - 90
  clozeStrokePx: number; // 1 - 2
  vocabGlossHeightMm: number; // 0 - 10 (space under English word for Japanese notes)
  vocabGlossGuide: VocabGlossGuide; // 'dotted' | 'none'
  sectionHeadingPt: number; // 10 - 16
  activityHeadingPt: number; // 9 - 15
  activitySubheadingPt: number; // 8.5 - 13
  activitySubsubheadingPt: number; // 8 - 12
  instructionFontPt: number; // 8 - 11.5
  writingRowHeightMm: number; // 6 - 18
}

export interface VocabItem {
  word: string;
  pos: string;
  japanese: string;
  example: string;
}

export interface AudioMetadata {
  lecturerVoice: string;
  davidVoice: string;
  sarahVoice: string;
}

export interface GiftQuestion {
  category: string;
  questionType: 'multiple-choice' | 'true-false' | 'short-answer' | 'matching';
  prompt: string;
  answer: string;
  distractors: string[];
  explanation: string;
}

export interface PagePolish {
  fontSizePt: number; // delta -1.0 to +1.0 from global
  lineHeight: number; // delta -0.2 to +0.2 from global
  sectionGapMm: number; // 2 to 10
  clozePaddingPx: number; // 0 to 16
  startSide: StartSide;
}

/* ============================================================================
   PAGE 1 (RECTO): UNIT OPENER — GETTING READY + VOCABULARY + WORDS IN CONTEXT
   ============================================================================ */
export interface UnitOpenerContent {
  unitBanner: string; // e.g. "Unit 1A - Pioneers of Innovation"
  gettingReadyTitle: string;
  gettingReadyPrompt: string;
  imageGridLabels: string[]; // 12 icon/image tile labels (4x3 grid)
  imageGridCustomIds?: string[]; // optional custom uploaded image asset IDs per tile (0..11)
  vocabTitle: string;
  vocabInstruction: string;
  vocabGridWords: string[]; // 35 cells (5x7 grid, empty string = blank cell)
  quizTitle: string;
  quizLines: string[];
  contextTitle: string;
  contextInstruction: string;
  contextSentences: string[]; // 12 numbered sentences with @@cloze@@
  bottomFigureLeftLabel: string;
  bottomFigureRightLabel: string;
  bottomFigureCustomImageId?: string;
}

/* ============================================================================
   PAGE 2 (VERSO): READING — LEARN ABOUT THE TOPIC + SUMMARIZE + USEFUL PHRASES
   ============================================================================ */
export interface OpinionStatement {
  id: string;
  text: string;
  writerOpinion: 'A' | 'D' | 'N' | 'Agree' | 'Disagree' | 'Partly Agree';
}

export interface SummarizeRow {
  paragraphLabel: string;
  cells: [string, string, string];
}

export interface ReadingContent {
  unitLabel: string;
  sectionBanner?: string; // e.g. "Learn about the Topic"
  activityTitle: string;
  preReadingInstruction: string;
  statements: OpinionStatement[];
  passageTitle: string;
  passageInstruction: string;
  paragraphs: string[];
  summaryTitle?: string;
  summaryInstruction: string;
  summaryRows?: SummarizeRow[];
  summaryPartnerNote?: string;
  usefulPhrasesTitle?: string;
  usefulPhrases?: string[];
  summaryPrompts: string[]; // preserved for backwards compatibility
}

/* ============================================================================
   PAGE 3 (RECTO): LECTURE HOMEWORK REVIEW + FACT OR MYTH?
   ============================================================================ */
export interface LectureRow {
  id: string;
  era: string;
  date: string;
  invention: string;
}

export interface FactMythStatement {
  id: string;
  statement: string;
  answer: 'F' | 'M';
  truthNote: string;
}

export interface LectureFactMythContent {
  lectureTitle: string;
  lectureHeadingLevel?: HeadingStyleLevel;
  homeworkSubhead: string;
  homeworkStep1: string;
  lectureHeaders: [string, string, string];
  lectureRows: LectureRow[];
  homeworkStep2: string;
  factMythTitle: string;
  factMythHeadingLevel?: HeadingStyleLevel;
  factMythStep1: string;
  usefulEnglish: string;
  factMythStep2: string;
  factMythRows: FactMythStatement[];
}

/* ============================================================================
   PAGE 4 (VERSO): CONVERSATION — STRATEGIES + FLOW PLAN + FLOW PRACTICE
   ============================================================================ */
export interface StrategyItem {
  id: string;
  title: string;
  description: string;
}

export interface FlowPracticeRow {
  id: string;
  step: string;
  option1: string;
  option2: string;
  option3: string;
}

export interface ConversationFlowContent {
  sectionBanner: string; // "Conversation"
  strategiesHeading: string;
  strategies: StrategyItem[];
  flowPlanHeading: string;
  flowPlanInstruction: string;
  flowBoxes: {
    box1Speaker: string;
    box1Text: string;
    box2Speaker: string;
    box2Lines: string[];
    box3Speaker: string;
    box3Text: string;
  };
  practiceHeading: string;
  practiceInstruction: string;
  optionHeaders: [string, string, string];
  practiceRows: FlowPracticeRow[];
  customDiagramImageId?: string;
}

/* ============================================================================
   PAGE 5 (RECTO): CONVERSATION QUESTIONS — MODEL LISTENING + GET READY + TIME TO TALK
   ============================================================================ */
export interface ConversationQuestionsContent {
  listenHeading: string;
  listenLines: string[];
  getReadyHeading: string;
  getReadyInstruction: string;
  questions: string[];
  blankQuestionCount: number; // e.g. 2 (renders 15. _____, 16. _____)
  timeToTalkHeading: string;
  timeToTalkSteps: string[];
  trackingColumns: [string, string, string, string];
}

/* ============================================================================
   PAGE 6 (VERSO): TECH TALK — NUMBERS PRACTICE + LISTEN & CALCULATE TABLE
   ============================================================================ */
export interface NumberPracticeItem {
  id: string;
  numeral: string;
  spoken: string;
}

export interface DataTableRow {
  id: string;
  metric: string;
  colA: string;
  colB: string;
}

export interface TechTalkContent {
  sectionBanner: string; // "Tech Talk - Numbers"
  practiceSubhead: string;
  practiceInstruction: string;
  numberItems: NumberPracticeItem[];
  step2Instruction: string;
  step3Instruction: string;
  calcHeading: string;
  calcInstruction: string;
  colHeaders: [string, string];
  dataRows: DataTableRow[];
  footerNote: string;
}

/* ============================================================================
   PAGE 7 (RECTO): TECH TALK CALCULATIONS + HOMEWORK PRESENTATION
   ============================================================================ */
export interface CalculationProblem {
  id: string;
  prompt: string;
  teacherSolution: string;
}

export interface TechTalkHomeworkContent {
  problems: CalculationProblem[];
  homeworkBanner: string;
  homeworkItems: string[];
}

/* ============================================================================
   PAGE 8 (VERSO): UNIT B OPENER — RESEARCH & PRESENTATION PREPARATION (4 SLIDES)
   ============================================================================ */
export interface PresentationSlidePair {
  id: string;
  slideKicker: string;
  slideTitle: string;
  slideSummaryBullets: string[];
  slideVisualType: 'portrait-overview' | 'mechanism-diagram' | 'bar-chart-impact' | 'summary-takeaways';
  customImageId?: string;
  scriptHeading: string;
  scriptText: string; // supports @@cloze@@
}

export interface PresentationPrepContent {
  unitBanner: string; // "Unit 1B - Pioneers of Innovation"
  sectionBanner: string; // "Research and Presentation - Preparation"
  instruction: string;
  slides: PresentationSlidePair[]; // 4 slide + script rows
}

/* ============================================================================
   PAGE 9 (RECTO): PRESENTATION DAY — CHECK LOOK UP SPEAK + NOTES TABLE + REPORTING
   ============================================================================ */
export interface PresentationDayContent {
  createHeading: string;
  createSteps: string[];
  sectionBanner: string; // "Presentation Day"
  techniqueTitle: string; // "“Check, Look Up, Speak” Technique"
  techniqueIntro: string;
  practiceHeading: string;
  practiceInstruction: string;
  practiceText: string;
  gettingReadyHeading: string;
  gettingReadySteps: string[];
  presentationTimeHeading: string;
  presentationTimeBullets: string[];
  notesColumns: [string, string, string, string, string];
  notesRowCount: number;
  reportingHeading: string;
  reportingInstruction: string;
  reportingSubhead: string;
  reportingPhrases: string[];
  customStripImageId?: string;
}

/* ============================================================================
   PAGE 10 (VERSO): DESCRIBE IT & GRAMMAR (PRESERVES 3-MODE SELECTOR)
   ============================================================================ */
export interface DescribeItStage {
  label: string;
  stem: string;
}

export interface GrammarRuleRow {
  id: string;
  point: string;
  pattern: string;
  examples: string;
}

export interface GuidedPracticeItem {
  id: string;
  title: string;
  sentences: string[]; // supports @@cloze@@
}

export interface DescribeItItem {
  id: string;
  roleLabel: string;
  name: string;
  graphicId: TechnicalGraphicId;
  customImageId?: string;
  caption: string;
  specs: string;
  modelSentences: string[];
}

export interface DescribeItContent {
  unitLabel: string;
  activityTitle: string;
  targetGrammarHeading?: string;
  instruction: string;
  mode: DescribeItMode;
  graphicLayout: GraphicLayoutMode;
  grammarRows?: GrammarRuleRow[];
  stages: [DescribeItStage, DescribeItStage, DescribeItStage];
  modelDialogue: { speaker: string; text: string }[];
  modelItem: DescribeItItem;
  practiceItems: DescribeItItem[];
  guidedPracticeInstruction?: string;
  guidedPracticeItems?: GuidedPracticeItem[];
}

/* ============================================================================
   PAGE 11 (RECTO): GRAMMAR GAME — STUDENT A
   ============================================================================ */
export interface GrammarGameContent {
  heading: string;
  dialogueSubhead: string;
  dialogueLines: { speaker: string; text: string }[];
  mysteryHeading: string;
  mysteryInstruction: string;
  mysteryItems: string[];
  partnerListeningNote: string;
  partnerGuessSlots: number;
}

/* ============================================================================
   PAGE 12 (VERSO): DISCUSSION PREP — BRAINSTORM + USEFUL LANGUAGE + GUIDED PRACTICE
   ============================================================================ */
export interface UsefulLanguageGroup {
  id: string;
  categoryLabel: string;
  phrases: string[];
}

export interface DiscussionPrepContent {
  title: string;
  brainstormHeading: string;
  brainstormInstruction: string;
  brainstormHeaders: [string, string, string];
  categories: string[];
  usefulLanguageHeading: string;
  languageGroups: UsefulLanguageGroup[];
  guidedPracticeHeading: string;
  guidedPracticeNote: string;
}

/* ============================================================================
   PAGE 13 (RECTO): DISCUSSION PRACTICE — PAIR/GROUP + VERDICT + UNIT PREVIEW HW
   ============================================================================ */
export interface DiscussionPracticeContent {
  heading: string;
  exampleSubhead: string;
  exampleDialogue: { speaker: string; text: string }[];
  step2Heading: string;
  step2Items: string[];
  step3Heading: string;
  step3Intro: string;
  verdictQuestion: string;
  choiceCount: number;
  homeworkBanner: string;
  homeworkInstruction: string;
  homeworkItems: string[];
}

/* ============================================================================
   PAGE 14 (VERSO): GOING DEEPER — READING EXCHANGE + COMPARE & DECIDE
   ============================================================================ */
export interface ExchangeRow {
  id: string;
  promptTitle: string;
  promptQuestion: string;
  colAKey?: string;
  colBKey?: string;
}

export interface CompareQuestion {
  id: string;
  heading: string;
  prompt: string;
  starters: string[];
}

export interface ReadingExchangeContent {
  unitBanner: string; // "Unit 1 - Going Deeper into the Topic"
  sectionBanner: string; // "Reading Exchange - Student A (Student B, turn to page 87)"
  subjectTitle: string; // "Albert Einstein"
  passage: string;
  instructions: string[];
  columnHeaders: [string, string]; // ["A. Albert Einstein", "B. Isaac Newton"]
  rows: ExchangeRow[];
  compareHeading: string;
  compareInstruction: string;
  compareQuestions: CompareQuestion[];
}

/* ============================================================================
   PAGE 15 (RECTO): TELLING STORIES + UNIT QUICK REVIEW
   ============================================================================ */
export interface StoriesReviewContent {
  storiesBanner: string; // "Telling Stories - Student A"
  storiesInstruction: string;
  storiesPageRef: string;
  storyText: string;
  quickReviewBanner: string; // "Unit 1 - Quick Review"
  quickReviewPrompt: string;
  quickReviewItems: string[];
}

/* ============================================================================
   BACK MATTER & GENERIC TEMPLATES
   ============================================================================ */
export interface ScriptLine {
  id: string;
  speaker: string;
  text: string;
}

export interface PhoneticOverride {
  id: string;
  printTerm: string;
  ttsText: string;
}

export interface ListeningScriptContent {
  sectionLabel: string;
  activityTitle: string;
  trackCode: string;
  contextNote: string;
  instruction: string;
  lines: ScriptLine[];
  phoneticOverrides: PhoneticOverride[];
}

export interface GenericSectionBlock {
  id: string;
  heading: string;
  body: string;
}

export interface GenericActivityContent {
  unitLabel: string;
  activityTitle: string;
  instruction: string;
  blocks: GenericSectionBlock[];
}

export type PageContent =
  | UnitOpenerContent
  | ReadingContent
  | LectureFactMythContent
  | ConversationFlowContent
  | ConversationQuestionsContent
  | TechTalkContent
  | TechTalkHomeworkContent
  | PresentationPrepContent
  | PresentationDayContent
  | DescribeItContent
  | GrammarGameContent
  | DiscussionPrepContent
  | DiscussionPracticeContent
  | ReadingExchangeContent
  | StoriesReviewContent
  | ListeningScriptContent
  | GenericActivityContent;

export interface BookPage {
  id: string;
  title: string;
  subSection?: UnitSubSection;
  templateType: PageTemplateType;
  runningHeader: string;
  polish: PagePolish;
  blocks?: PageBlock[];
  content?: PageContent;
}

export interface Unit {
  id: string;
  unitNumber: number;
  title: string;
  vocabBank: VocabItem[];
  audioMetadata: AudioMetadata;
  giftQuestions: GiftQuestion[];
  pages: BookPage[];
}

export interface BackMatterSection {
  id: string;
  title: string;
  category: BackMatterCategory;
  pages: BookPage[];
}

export interface Book {
  id: string;
  schemaVersion: number;
  title: string;
  subtitle: string;
  pageSize: PageSize;
  insideMarginMm: number;
  outsideMarginMm: number;
  styles: BookStyles;
  units: Unit[];
  backMatter: BackMatterSection[];
  blueprints?: PageBlueprint[];
}

export interface PageLocation {
  containerType: 'unit' | 'back-matter';
  containerId: string;
  containerLabel: string;
  unitNumber?: number;
  pageIndex: number;
}

export interface ImposedPage {
  kind: 'page' | 'blank';
  pageNumber: number;
  side: 'left' | 'right';
  page?: BookPage;
  location?: PageLocation;
  versoHeader: string;
  rectoHeader: string;
}

export interface SpreadPair {
  spreadIndex: number;
  left: ImposedPage | null;
  right: ImposedPage | null;
}
