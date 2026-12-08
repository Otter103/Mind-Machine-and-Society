export type PageSize = 'A4' | 'B5';
export type EditionMode = 'student' | 'teacher';
export type StartSide = 'auto' | 'left' | 'right';
export type UnitSubSection = 'A' | 'B';
export type BackMatterCategory = 'student-b' | 'listening-scripts' | 'review-quizzes';

export type PageTemplateType =
  | 'reading'
  | 'listening-script'
  | 'describe-it'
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

export interface BookStyles {
  bodyFont: string;
  baseFontSizePt: number; // 8.5 - 11.5
  lineHeight: number; // 1.2 - 1.6
  tableCellPaddingPx: number; // 4 - 14
  headerTintPct: number; // 0 - 15
  clozeMinWidthPx: number; // 30 - 90
  clozeStrokePx: number; // 1 - 2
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

export interface OpinionStatement {
  id: string;
  text: string;
  writerOpinion: 'Agree' | 'Disagree' | 'Partly Agree';
}

export interface ReadingContent {
  unitLabel: string;
  activityTitle: string;
  preReadingInstruction: string;
  statements: OpinionStatement[];
  passageTitle: string;
  passageInstruction: string;
  paragraphs: string[];
  summaryInstruction: string;
  summaryPrompts: string[];
}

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

export interface DescribeItStage {
  label: string;
  stem: string;
}

export interface DescribeItItem {
  id: string;
  roleLabel: string;
  name: string;
  graphicId: TechnicalGraphicId;
  caption: string;
  specs: string;
  modelSentences: string[];
}

export interface DescribeItContent {
  unitLabel: string;
  activityTitle: string;
  instruction: string;
  mode: DescribeItMode;
  graphicLayout: GraphicLayoutMode;
  stages: [DescribeItStage, DescribeItStage, DescribeItStage];
  modelDialogue: { speaker: string; text: string }[];
  modelItem: DescribeItItem;
  practiceItems: DescribeItItem[];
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
  | ReadingContent
  | ListeningScriptContent
  | DescribeItContent
  | GenericActivityContent;

export interface BookPage {
  id: string;
  title: string;
  subSection?: UnitSubSection;
  templateType: PageTemplateType;
  runningHeader: string;
  polish: PagePolish;
  content: PageContent;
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
