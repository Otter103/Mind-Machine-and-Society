import type {
  BookPage,
  ConversationFlowContent,
  ConversationQuestionsContent,
  DescribeItContent,
  DiscussionPracticeContent,
  DiscussionPrepContent,
  GenericActivityContent,
  GrammarGameContent,
  LectureFactMythContent,
  ListeningScriptContent,
  PageTemplateType,
  PresentationDayContent,
  PresentationPrepContent,
  ReadingContent,
  ReadingExchangeContent,
  StoriesReviewContent,
  TechTalkContent,
  TechTalkHomeworkContent,
  UnitOpenerContent,
  UnitSubSection,
} from '../types/book';
import { DEFAULT_PAGE_POLISH } from '../utils/bookValidation';
import { DESCRIBE_IT_PRESETS } from '../utils/describeItPresets';

export interface TemplateOptionMeta {
  value: PageTemplateType;
  label: string;
  desc: string;
  defaultSubSection: UnitSubSection;
}

export const TEMPLATE_OPTIONS: TemplateOptionMeta[] = [
  {
    value: 'unit-opener',
    label: '1. Unit Opener (Getting Ready + Vocab + Context)',
    desc: 'Recto opener with 4×3 image grid, 5×7 vocabulary table, partner quiz & 12 cloze sentences',
  defaultSubSection: 'A',
  },
  {
    value: 'reading',
    label: '2. Reading & Summarize (Learn about the Topic)',
    desc: 'Agree/Disagree opinion columns, 3-paragraph passage, 3-keyword summary grid & Useful Phrases',
    defaultSubSection: 'A',
  },
  {
    value: 'lecture-fact-myth',
    label: '3. Lecture Homework Review + Fact or Myth?',
    desc: '3-column lecture timeline cloze table paired with 8-item Fact/Myth verification grid',
    defaultSubSection: 'A',
  },
  {
    value: 'conversation-flow',
    label: '4. Conversation Strategies & Flow Plan',
    desc: 'Strategy definitions, A/B conversation flow diagram, and 3-option practice table',
    defaultSubSection: 'A',
  },
  {
    value: 'conversation-questions',
    label: '5. Conversation Questions & Time to Talk',
    desc: 'Model listening prompt, 14+2 conversation questions, and English target tracking log',
    defaultSubSection: 'A',
  },
  {
    value: 'tech-talk',
    label: '6. Tech Talk — Numbers & Data Table',
    desc: 'Technical number pronunciation drills and comparative Listen & Calculate data table',
    defaultSubSection: 'A',
  },
  {
    value: 'tech-talk-homework',
    label: '7. Calculations & Presentation Homework',
    desc: 'Engineering calculation workspace followed by Unit B presentation homework checklist',
    defaultSubSection: 'A',
  },
  {
    value: 'presentation-prep',
    label: '8. Unit B Opener — 4-Slide Presentation Prep',
    desc: 'Four stacked slide visual mockups paired side-by-side with cloze presentation scripts',
    defaultSubSection: 'B',
  },
  {
    value: 'presentation-day',
    label: '9. Presentation Day (Check, Look Up, Speak)',
    desc: '3-panel delivery strip, chunked practice, 5-column listener notes table & reporting back',
    defaultSubSection: 'B',
  },
  {
    value: 'describe-it',
    label: '10. Describe It & Target Grammar (3-Mode)',
    desc: 'Target Grammar table, 3 technical vector diagrams, Model & Guided Practice cloze items',
    defaultSubSection: 'B',
  },
  {
    value: 'grammar-game',
    label: '11. Grammar Game — Student A',
    desc: 'Sample guessing dialogue, 5 mystery items strip, and partner guessing space',
    defaultSubSection: 'B',
  },
  {
    value: 'discussion-prep',
    label: '12. Discussion Prep & Useful Language',
    desc: '4-category brainstorm table, grouped Useful Language matrix, and guided practice area',
    defaultSubSection: 'B',
  },
  {
    value: 'discussion-practice',
    label: '13. Pair & Group Practice + Next Unit Homework',
    desc: 'Example dialogue, Group Discussion & 3-choice Verdict lines, plus Unit preview checklist',
    defaultSubSection: 'B',
  },
  {
    value: 'reading-exchange',
    label: '14. Going Deeper — Reading Exchange (Student A)',
    desc: 'Information-gap passage, 5-row A/B comparison table, and Compare & Decide prompts',
    defaultSubSection: 'B',
  },
  {
    value: 'stories-review',
    label: '15. Telling Stories & Unit Quick Review',
    desc: '4-student story retelling box paired with end-of-unit Quick Review section',
    defaultSubSection: 'B',
  },
  {
    value: 'listening-script',
    label: 'Back Matter — Listening Script (Cloze + TTS)',
    desc: 'Multi-speaker dialogue with @@cloze@@ blanks and phonetic TTS overrides',
    defaultSubSection: 'A',
  },
  {
    value: 'vocab-activity',
    label: 'Custom Vocabulary Activity',
    desc: 'Flexible multi-block academic vocabulary worksheet',
    defaultSubSection: 'A',
  },
  {
    value: 'speaking-task',
    label: 'Custom Speaking Task',
    desc: 'Flexible multi-block speaking & pair-work sheet',
    defaultSubSection: 'B',
  },
  {
    value: 'review-quiz',
    label: 'Custom Unit Review Quiz',
    desc: 'Flexible printable comprehension & assessment page',
    defaultSubSection: 'B',
  },
];

/**
 * Full 15-page Unit 1 ("Pioneers of Innovation") faithfully structured from the Affinity PDF (pp. 11–25).
 */
export function createUnit1Pages(): BookPage[] {
  const p11: BookPage = {
    id: 'u1-p01-opener',
    title: 'Getting Ready & Vocab',
    subSection: 'A',
    templateType: 'unit-opener',
    runningHeader: 'Unit 1A — Getting Ready & Vocabulary Review',
    polish: { ...DEFAULT_PAGE_POLISH, sectionGapMm: 2.4, startSide: 'right' },
    content: {
      unitBanner: 'Unit 1A - Pioneers of Innovation',
      gettingReadyTitle: 'Getting Ready',
      gettingReadyPrompt: 'What do you know about each of these images?',
      imageGridLabels: [
        'Fire',
        'Stone Wheel',
        'Printing Press',
        'Telescope',
        'Calculus',
        'Steam Engine',
        'Light Bulb',
        'Early Car',
        'Biplane',
        'Mainframe',
        'Space Rocket',
        'Robotics / AI',
      ],
      vocabTitle: 'Vocabulary Review',
      vocabInstruction: 'Review the vocabulary that you learned for homework.',
      vocabGridWords: [
        'agriculture', 'alloy', 'ancestor', 'automation', 'autonomous',
        'breakthrough', 'calculation', 'comprehensive', 'consequence', 'constraint',
        'constructive', '', 'destructive', 'dual-use', 'environmental',
        'ethical', 'evaluate', 'extend', 'fertilizer', 'generative',
        'industrial', 'innovation', 'mass-produce', 'mechanism', 'misinformation',
        'neutral', 'perspective', 'philosophical', 'pioneer', 'predictable',
        'relativity', 'responsibility', 'robotics', 'supercomputer', 'telescope',
      ],
      quizTitle: 'Quiz your partner',
      quizLines: [
        'How do you say 農業 in English?   (You can check the Japanese translations on Moodle).',
        'Ask at least ten words. Keep score!',
      ],
      contextTitle: 'Words in Context',
      contextInstruction:
        'Fill in the missing words in these sentences. You may need to change the form of the word.',
      contextSentences: [
        'Our early @@ancestors@@ picked up sticks and stones to use as their very first tools.',
        'Using a heavy stone @@extended@@ the physical strength of a human arm.',
        'Bronze is a durable @@alloy@@ created by mixing copper and tin together.',
        'The invention of the factory assembly line made it possible to @@mass-produce@@ goods very quickly.',
        'In 1609, Galileo built a @@telescope@@ to observe the planets and stars in detail.',
        'Early digital computers were created to perform complex mathematical @@calculations@@ in seconds.',
        'The @@agricultural@@ revolution allowed humans to grow their own food and settle in cities.',
        'Nuclear power is considered a @@dual-use@@ technology because it can generate clean energy or build weapons.',
        'Some scientists argue that a tool itself is @@neutral@@ and only human behavior makes it good or bad.',
        'Engineers must carefully consider the unintended environmental @@consequences@@ of their new inventions.',
        'If something is @@comprehensive@@, it is complete or includes all or nearly all elements or aspects of something.',
        'A @@constraint@@ is a limitation or restriction that affects a project or process.',
      ],
      bottomFigureLeftLabel: '1. THE FIRST TOOLS',
      bottomFigureRightLabel: '2. THE BALANCE OF INNOVATION',
    } satisfies UnitOpenerContent,
  };

  const p12: BookPage = {
    id: 'u1-p02-reading',
    title: 'Reading & Summarize',
    subSection: 'A',
    templateType: 'reading',
    runningHeader: 'Reading — Pioneers, Tools, and Responsibility',
    polish: { ...DEFAULT_PAGE_POLISH, fontSizePt: -0.4, lineHeight: -0.04, sectionGapMm: 2.2 },
    content: {
      unitLabel: 'Unit 1A · Pioneers of Innovation',
      sectionBanner: 'Learn about the Topic',
      activityTitle: 'Reading - Pioneers, Tools, and Responsibility',
      preReadingInstruction:
        '1. Decide whether you agree (A) or disagree (D) with each statement. Write your opinion in the first column.',
      statements: [
        { id: 'st-1', text: 'Early toolmakers created the first technology.', writerOpinion: 'A' },
        { id: 'st-2', text: 'Newton only discovered theories, not practical tools.', writerOpinion: 'D' },
        { id: 'st-3', text: 'Great innovators value imagination over facts.', writerOpinion: 'N' },
        { id: 'st-4', text: 'Any invention can be used to help or harm.', writerOpinion: 'A' },
        { id: 'st-5', text: 'Engineers are responsible for how society uses their work.', writerOpinion: 'A' },
        { id: 'st-6', text: 'A machine is neutral; only human use makes it good or bad.', writerOpinion: 'D' },
      ],
      passageTitle: '',
      passageInstruction:
        '2. Read the text to find out whether the writer agrees (A) or disagrees (D) with each statement. Write the answers in the second column above. Write (N) if the text does not give enough information to decide.',
      paragraphs: [
        'Many people think of technology as modern computers and smartphones, but innovation began millions of years ago. In the Stone Age, our early ancestors picked up sticks and stones to extend their physical strength, becoming humanity’s first toolmakers and inventors. Over millennia, visionary pioneers took these basic tools and transformed human capability. In the 17th century, Isaac Newton revolutionized mathematics and physics with his laws of motion and reflecting telescope. Centuries later, inventors like Thomas Savery and James Watt harnessed steam power to build the Industrial Revolution, while innovators such as Sakichi Toyoda introduced automatic mechanisms that laid the groundwork for modern robotics. Today, computer scientists use supercomputers to perform trillions of calculations every second—allowing modern engineers to predict earthquakes, analyze DNA, and explore the universe.',
        'However, the history of innovation also reveals a dark side. A tool designed by a brilliant mind for peaceful purposes can have unintended consequences. Dual-use technologies (tools that can be used for both peaceful and military purposes) show how easily human breakthroughs can be turned toward destruction. Chemical processes developed to fertilize crops and feed nations have also caused severe environmental pollution. Albert Einstein famously wrestled with the realization that theoretical discoveries in atomic physics could be harnessed to construct devastating weapons. Because the long-term impacts of breakthrough technologies are not always predictable, pioneers must test their ideas thoroughly before they are adopted across society.',
        'This brings us to a major question for modern engineers: Is technology neutral? Many philosophers argue that a machine is neither good nor bad—ethical responsibility lies entirely with human users. Yet, as Einstein once warned, "Our technology must not outweigh our humanity." True innovation is not just about making faster machines or automating labor; it requires visionary responsibility. As the future pioneers and engineers of tomorrow, you must think critically about the societal, ethical, and environmental consequences of what you create.',
      ],
      summaryTitle: 'Summarize',
      summaryInstruction:
        'Read the text again. Write three key words or phrases to help you remember each paragraph. Write them in the table below. Do not write full sentences! Look at the example for Paragraph 1 to help you.',
      summaryRows: [
        {
          paragraphLabel: 'Paragraph 1',
          cells: ['Early toolmakers', 'Visionary pioneers (Newton, Savery, Watt, Toyoda)', 'Today'],
        },
        { paragraphLabel: 'Paragraph 2', cells: ['', '', ''] },
        { paragraphLabel: 'Paragraph 3', cells: ['', '', ''] },
      ],
      summaryPartnerNote:
        'Cover the reading text. Take turns explaining the ideas to your partner using the key words/phrases. Add your own ideas.',
      usefulPhrasesTitle: 'Useful Phrases',
      usefulPhrases: [
        'The first paragraph is about...',
        'Innovators like Newton and Einstein showed us that...',
        'For example, our ancestors...',
        'The pioneer who had the greatest impact was... because...',
        'In my opinion, engineers (are / are not) responsible for...',
      ],
      summaryPrompts: [],
    } satisfies ReadingContent,
  };

  const p13: BookPage = {
    id: 'u1-p03-lecture',
    title: 'Lecture & Fact or Myth',
    subSection: 'A',
    templateType: 'lecture-fact-myth',
    runningHeader: 'Lecture — The Beginnings of Technology',
    polish: { ...DEFAULT_PAGE_POLISH, fontSizePt: -0.2, sectionGapMm: 2.8 },
    content: {
      lectureTitle: 'Lecture - The Beginnings of Technology',
      homeworkSubhead: 'Homework Review',
      homeworkStep1:
        '1. For your homework, you listened to the Lecture on Moodle and did the exercises. With a classmate, check what you remember.',
      lectureHeaders: ['Era', 'Date', 'Material or Invention'],
      lectureRows: [
        { id: 'lr-1', era: 'Stone Age', date: '@@3.3@@ million years ago', invention: 'Stone tools (for hunting)' },
        { id: 'lr-2', era: 'Early Agricultural Era', date: '6,000 BCE', invention: '@@Grinding stones@@ (for processing food)' },
        { id: 'lr-3', era: 'Mesopotamian Era', date: '@@3,500 BCE@@', invention: '@@The wheel & potter’s wheel@@' },
        { id: 'lr-4', era: '@@Bronze Age@@', date: '@@3,000 BCE@@', invention: 'Bronze (mixture of copper and tin)' },
        { id: 'lr-5', era: 'Iron Age', date: '500 BCE', invention: '@@Iron smelting@@ (replaces bronze)' },
        { id: 'lr-6', era: 'Modern Industrial Era', date: '@@1856@@', invention: '@@Bessemer@@ process (to mass-produce steel)' },
      ],
      homeworkStep2: '2. Turn to page 93. Listen again and fill in the blanks.',
      factMythTitle: 'Fact or Myth?',
      factMythStep1:
        '1. Phones away! Read each statement with your partner. Discuss and circle F (Fact) or M (Myth).',
      usefulEnglish: 'Useful English: “I think #1 is a fact because…”  /  “Really? That sounds like a myth!”',
      factMythStep2:
        '2. Check your answers online in English. For every Myth, write one short note explaining the truth.',
      factMythRows: [
        {
          id: 'fm-1',
          statement: 'Bronze is much harder than pure copper, even though tin is a very soft metal.',
          answer: 'F',
          truthNote: 'Alloying tin with copper disrupts metal crystal slip planes, making bronze far harder.',
        },
        {
          id: 'fm-2',
          statement: 'Pure iron is stronger and more durable than modern steel.',
          answer: 'M',
          truthNote: 'Steel (iron + carbon alloy) is significantly stronger and harder than pure iron.',
        },
        {
          id: 'fm-3',
          statement: 'The ancient Inca Empire built stone cities and mountain roads without using the wheel for transport.',
          answer: 'F',
          truthNote: 'Steep Andean terrain made llamas and human porters more practical than wheeled carts.',
        },
        {
          id: 'fm-4',
          statement: 'Galileo Galilei invented the first telescope.',
          answer: 'M',
          truthNote: 'Hans Lippershey patented a refracting telescope in 1608; Galileo improved it in 1609.',
        },
        {
          id: 'fm-5',
          statement: 'The first computer algorithm was written in the 1840s—over 100 years before modern electronic computers.',
          answer: 'F',
          truthNote: 'Ada Lovelace published an algorithm for Babbage’s Analytical Engine in 1843.',
        },
        {
          id: 'fm-6',
          statement: 'Albert Einstein failed mathematics in high school.',
          answer: 'M',
          truthNote: 'Einstein excelled at math; he mastered calculus by age 15.',
        },
        {
          id: 'fm-7',
          statement: 'Thomas Edison invented the very first electric light bulb.',
          answer: 'M',
          truthNote: 'Earlier inventors like Humphry Davy and Joseph Swan built incandescent lamps; Edison made it practical.',
        },
        {
          id: 'fm-8',
          statement: 'A modern smartphone has more computing power than the Apollo Moon-landing computer.',
          answer: 'F',
          truthNote: 'Modern phones perform billions of operations per second vs. ~40,000 ops/sec on Apollo.',
        },
      ],
    } satisfies LectureFactMythContent,
  };

  const p14: BookPage = {
    id: 'u1-p04-conv-flow',
    title: 'Conversation Flow',
    subSection: 'A',
    templateType: 'conversation-flow',
    runningHeader: 'Conversation — Strategies & Flow Plan',
    polish: { ...DEFAULT_PAGE_POLISH, sectionGapMm: 3 },
    content: {
      sectionBanner: 'Conversation',
      strategiesHeading: '1. Conversation Strategies',
      strategies: [
        {
          id: 'str-1',
          title: 'Strategy 1: Answer Plus (A+)',
          description:
            'When you answer a question, do not give a one-word answer. Always add at least one extra detail (a reason, an example, or an explanation).',
        },
        {
          id: 'str-2',
          title: 'Strategy 2: How about you? (+U)',
          description: 'Keep the conversation flowing smoothly by returning the question to your partner.',
        },
      ],
      flowPlanHeading: '2. Conversation Flow Plan',
      flowPlanInstruction: 'In this lesson, we will practice this conversation flow.',
      flowBoxes: {
        box1Speaker: 'A',
        box1Text: '1. Ask a Question [ Q ]',
        box2Speaker: 'B',
        box2Lines: ['2. Answer Plus [ A+ ]', '3. How about you? [ +U ]'],
        box3Speaker: 'A',
        box3Text: '4. Answer Plus [ A+ ]',
      },
      practiceHeading: '3. Conversation Flow Practice',
      practiceInstruction:
        'Take turns as Speaker A and Speaker B. Practice the three conversations below using the Conversation Flow Plan.',
      optionHeaders: [
        'Option 1: University Major',
        'Option 2: Admired Innovator',
        'Option 3: Useful Gadget',
      ],
      practiceRows: [
        {
          id: 'fp-1',
          step: 'A: [ Q ]',
          option1: 'What is your major?',
          option2: 'Who is a scientist or engineer you admire?',
          option3: 'Which gadget in your home is the most useful?',
        },
        {
          id: 'fp-2',
          step: 'B: [ A+ ]',
          option1: 'My major is [mechanical / electrical / civil…] engineering. I want to design [cars / software / bridges].',
          option2: 'I admire Sakichi Toyoda. He invented an automatic loom.',
          option3: 'My noise-canceling headphones. I use them every day when studying.',
        },
        {
          id: 'fp-3',
          step: 'B: [ +U ]',
          option1: 'How about you?',
          option2: 'How about you?',
          option3: 'How about you?',
        },
        {
          id: 'fp-4',
          step: 'A: [ A+ ]',
          option1: 'I’m studying [materials science / computer science…] because I like [chemistry / coding…].',
          option2: 'For me, it’s Albert Einstein. His theories changed modern physics.',
          option3: 'Definitely my laptop. I need it to write lab reports and code.',
        },
      ],
    } satisfies ConversationFlowContent,
  };

  const p15: BookPage = {
    id: 'u1-p05-conv-questions',
    title: 'Get Ready & Time to Talk',
    subSection: 'A',
    templateType: 'conversation-questions',
    runningHeader: 'Conversation — Get Ready & Time to Talk',
    polish: { ...DEFAULT_PAGE_POLISH, sectionGapMm: 3.2 },
    content: {
      listenHeading: '3. Listen to the Model Conversations',
      listenLines: [
        'For your homework, you listened to the model conversations.',
        'Listen again and fill in the missing words in the conversations on page 93.',
        'Notice how the speakers used the conversation flow strategies (A+ and +U).',
      ],
      getReadyHeading: '4. Get Ready',
      getReadyInstruction: 'Listen and repeat the questions. Then write your own questions for number 15 and 16.',
      questions: [
        'What is your major, and what do you want to study at this university?',
        'What subjects did you like best in high school?',
        'Why did you choose science or engineering?',
        'What do you like to do in your free time, or what are your hobbies?',
        'Who is a famous scientist or engineer that you admire? (e.g., Einstein, Newton, Sakichi Toyoda)',
        'What was the most important invention in human history?',
        'What was the most important scientific discovery?',
        'If you could meet a famous inventor from the past, who would you like to talk to?',
        'Which gadget or machine in your home is the most useful for you?',
        'Do you like trying out new technology, like new apps or smart devices?',
        'How does technology make your daily life easier or more fun?',
        'Do you know any engineers or scientists in real life? What do they do?',
        'What kind of job would you like to have after you graduate?',
        'Would you like to start your own company in the future?',
      ],
      blankQuestionCount: 2,
      timeToTalkHeading: '5. Time to Talk',
      timeToTalkSteps: [
        '1. Before you start, set your English target for today’s practice (0-100%). 100% English means no Japanese.',
        '2. Use the conversation questions to talk to your classmates. Use the conversation strategies.',
        '3. When you finish, write how much English you used. Also write the conversation strategies you used.',
      ],
      trackingColumns: ['Date', 'English Target', 'English Spoken', 'Conversation strategies used'],
    } satisfies ConversationQuestionsContent,
  };

  const p16: BookPage = {
    id: 'u1-p06-tech-talk',
    title: 'Tech Talk — Numbers',
    subSection: 'A',
    templateType: 'tech-talk',
    runningHeader: 'Tech Talk — Numbers & Computing Power',
    polish: { ...DEFAULT_PAGE_POLISH, sectionGapMm: 3 },
    content: {
      sectionBanner: 'Tech Talk - Numbers',
      practiceSubhead: 'Practice',
      practiceInstruction: 'Practice saying these numbers.',
      numberItems: [
        { id: 'n1', numeral: '100', spoken: 'One hundred' },
        { id: 'n2', numeral: '1,000', spoken: 'One thousand' },
        { id: 'n3', numeral: '10,000', spoken: 'Ten thousand' },
        { id: 'n4', numeral: '100,000', spoken: 'One hundred thousand' },
        { id: 'n5', numeral: '1,000,000', spoken: 'One million' },
        { id: 'n6', numeral: '1,000,000,000', spoken: 'One billion' },
        { id: 'n7', numeral: '1,000,000,000,000', spoken: 'One trillion' },
        { id: 'n8', numeral: '1,552', spoken: 'One thousand five hundred (and) fifty-two' },
        { id: 'n9', numeral: '17,310', spoken: 'Seventeen thousand three hundred (and) ten' },
        { id: 'n10', numeral: '125,001', spoken: 'One hundred (and) twenty five thousand (and) one' },
        { id: 'n11', numeral: '25,400,221', spoken: 'Twenty-five million four hundred thousand two hundred (and) twenty-one' },
        { id: 'n12', numeral: '12.756', spoken: 'Twelve point seven five six' },
      ],
      step2Instruction: '2. Listen and write down the numbers that you hear',
      step3Instruction: '3. Quiz your partner.',
      calcHeading: 'Listen and Calculate - The Evolution of Computing Power',
      calcInstruction:
        'Listen to the presentation on the history of computing technology. Fill in the missing numbers in the table.',
      colHeaders: ['ENIAC', 'Apollo Guidance Computer'],
      dataRows: [
        { id: 'd1', metric: 'Launch Year', colA: '1945', colB: '1966' },
        { id: 'd2', metric: 'Weight (kg)', colA: '@@27,000@@', colB: '@@32@@' },
        { id: 'd3', metric: 'Power Consumption (Watts)', colA: '@@150,000@@', colB: '@@55@@' },
        { id: 'd4', metric: 'Processing Speed (ops/sec)', colA: '@@5,000@@', colB: '@@40,000@@' },
        { id: 'd5', metric: 'Development Cost (US Dollars)', colA: '@@487,000@@', colB: '@@200,000,000@@' },
      ],
      footerNote: 'Use the data from your table to solve the calculations below.',
    } satisfies TechTalkContent,
  };

  const p17: BookPage = {
    id: 'u1-p07-tech-hw',
    title: 'Calculations & Homework',
    subSection: 'A',
    templateType: 'tech-talk-homework',
    runningHeader: 'Tech Talk — Calculations & Presentation Homework',
    polish: { ...DEFAULT_PAGE_POLISH, sectionGapMm: 4 },
    content: {
      problems: [
        {
          id: 'prob-1',
          prompt:
            '1. NASA needs to process a satellite trajectory calculation requiring 18,000,000 total operations. How many minutes faster is the Apollo computer than ENIAC for this calculation?',
          teacherSolution: 'ENIAC: 18,000,000 / 5,000 = 3,600 s (60 min). Apollo: 18,000,000 / 40,000 = 450 s (7.5 min). Difference: 52.5 minutes faster.',
        },
        {
          id: 'prob-2',
          prompt: '2. What is the difference in energy consumption between ENIAC and Apollo?',
          teacherSolution: '150,000 W − 55 W = 149,945 Watts difference (ENIAC uses ~2,727× more power).',
        },
      ],
      homeworkBanner: 'Homework - Create Your Presentation',
      homeworkItems: [
        'Listen to the model presentation on Moodle and fill in the missing words and phrases on page 18.',
        'Do research and prepare a presentation for the next lesson. You will create a slideshow and use your device (smartphone, tablet, laptop etc) to present on your research. You can use PowerPoint or Keynote or similar software.',
      ],
    } satisfies TechTalkHomeworkContent,
  };

  const p18: BookPage = {
    id: 'u1-p08-pres-prep',
    title: 'Presentation Preparation',
    subSection: 'B',
    templateType: 'presentation-prep',
    runningHeader: 'Unit 1B — Research and Presentation Preparation',
    polish: { ...DEFAULT_PAGE_POLISH, fontSizePt: -0.6, lineHeight: -0.06, sectionGapMm: 2 },
    content: {
      unitBanner: 'Unit 1B - Pioneers of Innovation',
      sectionBanner: 'Research and Presentation - Preparation',
      instruction: 'Listen to the model presentation and fill in the missing words and phrases.',
      slides: [
        {
          id: 'sl-1',
          slideKicker: 'SLIDE 1: A PIONEER OF INNOVATION',
          slideTitle: 'Sakichi Toyoda: The Automatic Loom',
          slideSummaryBullets: [
            'Pioneering Inventor (1867–1930): Father of the Japanese Industrial Revolution.',
            'Human-Centered Problem: Automated textile weaving to relieve manual labor.',
            'Global Engineering Breakthrough: 1924 Type G Loom with automatic shutoff.',
          ],
          slideVisualType: 'portrait-overview',
          scriptHeading: 'Slide 1: Title & Overview',
          scriptText:
            '@@Good@@ morning, @@everyone@@. Today, I would like to talk about Sakichi Toyoda and his @@famous@@ invention, the Type G automatic loom. Sakichi Toyoda was a Japanese inventor and industrialist who @@lived@@ from 1867 to 1930. He dedicated his entire life to @@improving@@ textile manufacturing, and his engineering principles eventually laid the @@foundation@@ for the Toyota Motor Corporation. On this first @@slide@@, you can see a portrait of Toyoda, who is widely remembered in Japan as the “King of Inventors.”',
        },
        {
          id: 'sl-2',
          slideKicker: 'SLIDE 2: THE MECHANISM',
          slideTitle: 'How It Works: Automatic Warp-Stop Mechanism',
          slideSummaryBullets: [
            '1. Continuous Monitoring: Metal dropper rests on each thread.',
            '2. Immediate Reaction: Broken thread drops onto detector bar.',
            '3. Automatic Shutdown (Jidoka): Loom halts in <1 sec.',
          ],
          slideVisualType: 'mechanism-diagram',
          scriptHeading: 'Slide 2: Mechanism / Diagram',
          scriptText:
            'Now, let’s @@look at@@ slide 2, which illustrates how the automatic loom works. In traditional weaving, if a thread broke, the machine kept running, creating defective cloth that had to be thrown away. Toyoda @@solved@@ this problem by developing the “warp-stop motion.” As you @@can see@@ in the diagram, a small metal dropper rests on each warp thread. If a single thread breaks, the dropper immediately falls onto a detector bar, which mechanically trips the drive belt and halts the loom instantly. This mechanical error-prevention concept became @@known as@@ “jidoka”—or automation with a human touch.',
        },
        {
          id: 'sl-3',
          slideKicker: 'SLIDE 3: IMPACT & RESULTS',
          slideTitle: 'Production Efficiency & Defect Reduction',
          slideSummaryBullets: [
            'Hand Loom (1890s): 1 loom / worker',
            'Type G Automatic Loom (1924): 30–50 looms / worker',
            '−90% Defect Rate  ·  £100,000 UK Patent Sale (1929)',
          ],
          slideVisualType: 'bar-chart-impact',
          scriptHeading: 'Slide 3: Impact / Data',
          scriptText:
            '@@Moving on@@ to slide 3, this bar graph clearly shows the dramatic impact of Toyoda’s invention on factory productivity. In the 1890s, a worker using traditional hand looms could only manage one machine at a time. With the @@introduction@@ of the Type G loom in 1924, a single operator could oversee up to 30 machines simultaneously! Furthermore, defective cloth was @@reduced by@@ 90 percent. Toyoda’s design was so advanced that the British textile giant Platt Brothers purchased the patent rights in 1929 for 100,000 British pounds. Toyoda gave this money to his son Kiichiro to start @@researching@@ automobile manufacturing.',
        },
        {
          id: 'sl-4',
          slideKicker: 'SLIDE 4: CONCLUSION',
          slideTitle: 'Summary: Principles & Lasting Legacy',
          slideSummaryBullets: [
            '1. Practical Empathy: Reduced physical labor for workers.',
            '2. Jidoka Philosophy: Autonomous error detection in manufacturing.',
            '3. Global Impact: Shaped modern industrial engineering.',
          ],
          slideVisualType: 'summary-takeaways',
          scriptHeading: 'Slide 4: Summary & Conclusion',
          scriptText:
            '@@In conclusion@@, Sakichi Toyoda’s automatic loom was not just a mechanical triumph; it transformed global manufacturing. By designing machines that automatically stop when a problem occurs, he @@eliminated@@ waste and empowered human workers. His philosophy of @@continuous@@ improvement and autonomous error prevention remains the core of modern industrial engineering worldwide. Thank you very much for listening. @@Do you@@ have any questions?',
        },
      ],
    } satisfies PresentationPrepContent,
  };

  const p19: BookPage = {
    id: 'u1-p09-pres-day',
    title: 'Presentation Day',
    subSection: 'B',
    templateType: 'presentation-day',
    runningHeader: 'Unit 1B — Presentation Day',
    polish: { ...DEFAULT_PAGE_POLISH, fontSizePt: -0.3, sectionGapMm: 2.3 },
    content: {
      createHeading: 'Create Your Presentation',
      createSteps: [
        '1. Choose a pioneer of innovation from any field of science or technology.',
        '2. Choose at least three of the useful expressions from page 101 to use in your presentation.',
        '3. Create a slideshow similar to the model presentation with at least four slides.',
        '4. Prepare a script or notes to use during your presentation.',
      ],
      sectionBanner: 'Presentation Day',
      techniqueTitle: '“Check, Look Up, Speak” Technique',
      techniqueIntro:
        'When you give a presentation or talk with a partner, eye contact is important. Instead of reading directly from the page, use the Check, Look Up, Speak technique to sound more natural and connect with your listeners.',
      practiceHeading: 'Practice',
      practiceInstruction:
        'Work with a partner. Take turns saying the short presentation below using the Check, Look Up, Speak technique. Check one chunk silently (up to each /), keep your finger on your place, look up at your partner, and speak.',
      practiceText:
        'Good morning, everyone. / Today, I want to talk about / how technology changes our daily lives. / Sixty years ago, / a computer could fill an entire room. / Today, we carry much faster computers / right in our pockets. / Thank you for listening.',
      gettingReadyHeading: 'Getting Ready to Present',
      gettingReadySteps: [
        '1. Take a few minutes to practice your presentation with your partner. Help your partner to improve his/her presentation.',
        '2. Use your notes. Practice the “Check, Look Up, Speak” technique.',
      ],
      presentationTimeHeading: 'Presentation Time',
      presentationTimeBullets: [
        'Your teacher will divide the class into groups of about four students.',
        'Greet the members of your group. Decide the order of the presentations.',
        'As you listen, or after you listen, write notes on each presentation.',
      ],
      notesColumns: ['Presenter Name', 'Pioneer/Topic', 'Key Breakthrough', 'Impact/Significance', 'A question I asked'],
      notesRowCount: 4,
      reportingHeading: 'Reporting Back',
      reportingInstruction: 'Return to your original desk. Use your notes to report back to your partner what you learned.',
      reportingSubhead: 'Useful phrases for reporting back:',
      reportingPhrases: [
        '“In my group, [Name] gave a presentation about…”',
        '“The most interesting thing I learned was…”',
        '“Their invention was important because…”',
        '“Compared to my topic, their pioneer focused more on…”',
      ],
    } satisfies PresentationDayContent,
  };

  const p20: BookPage = {
    id: 'u1-p10-describe-it',
    title: 'Describe It & Grammar',
    subSection: 'B',
    templateType: 'describe-it',
    runningHeader: 'Describe It & Grammar Game',
    polish: { ...DEFAULT_PAGE_POLISH, fontSizePt: -0.2, sectionGapMm: 2.5 },
    content: {
      unitLabel: 'Unit 1B · Pioneers of Innovation',
      activityTitle: 'Describe It & Grammar Game',
      targetGrammarHeading: DESCRIBE_IT_PRESETS['physical-object'].targetGrammarHeading,
      instruction: DESCRIBE_IT_PRESETS['physical-object'].defaultInstruction,
      mode: 'physical-object',
      graphicLayout: 'split',
      grammarRows: [...DESCRIBE_IT_PRESETS['physical-object'].grammarRows],
      stages: [...DESCRIBE_IT_PRESETS['physical-object'].stages] as DescribeItContent['stages'],
      modelDialogue: [...DESCRIBE_IT_PRESETS['physical-object'].modelDialogue],
      modelItem: {
        id: 'item-model',
        roleLabel: 'Model',
        name: 'Tape Measure',
        graphicId: 'tape-measure',
        caption: 'TAPE MEASURE (MODEL)',
        specs: 'CASE · BLADE LOCK · EXTENDED TAPE',
        modelSentences: [...DESCRIBE_IT_PRESETS['physical-object'].defaultModelSentences],
      },
      practiceItems: [
        {
          id: 'item-a',
          roleLabel: 'Item A',
          name: 'A. Screwdriver',
          graphicId: 'screwdriver',
          caption: 'A. SCREWDRIVER',
          specs: 'SHAFT · GRIP',
          modelSentences: [],
        },
        {
          id: 'item-b',
          roleLabel: 'Item B',
          name: 'B. Digital Caliper',
          graphicId: 'caliper',
          caption: 'B. DIGITAL CALIPER',
          specs: 'MEASURING JAWS · LCD DISPLAY · SLIDING BEAM',
          modelSentences: [],
        },
      ],
      guidedPracticeInstruction:
        'Fill in the blanks using the Target Grammar and the diagram labels. Change the verb form if needed.',
      guidedPracticeItems: [
        {
          id: 'gp-a',
          title: 'A. Screwdriver',
          sentences: [
            '(Relative Clause) A screwdriver is a tool that @@turns@@ (turn) screws.',
            '(Passive Voice) It is made of metal and plastic, and it is used for @@tightening@@ (tighten) screws.',
            '(Location & Parts) At the bottom, @@there is@@ a @@grip@@ to hold. At the top, there is a long metal @@shaft@@.',
          ],
        },
        {
          id: 'gp-b',
          title: 'B. Digital Caliper',
          sentences: [
            '(Relative Clause) A digital caliper is a device that @@measures length accurately@@.',
            '(Passive Voice) It is made of @@stainless steel and plastic@@, and it is used for @@measuring small parts@@.',
            '(Location & Parts) On the front, there is @@an LCD display@@, and at the top, there are @@measuring jaws@@.',
          ],
        },
      ],
    } satisfies DescribeItContent,
  };

  const p21: BookPage = {
    id: 'u1-p11-grammar-game',
    title: 'Grammar Game — Student A',
    subSection: 'B',
    templateType: 'grammar-game',
    runningHeader: 'Grammar Game — Student A',
    polish: { ...DEFAULT_PAGE_POLISH, sectionGapMm: 3.5 },
    content: {
      heading: 'Grammar Game - Student A (Student B, turn to page 87)',
      dialogueSubhead: 'Sample Dialogue',
      dialogueLines: [
        { speaker: 'A', text: 'Ready? It is a device that shows distant stars and planets. (1. Relative Clause)' },
        { speaker: 'B', text: 'Hmm… is it a satellite?' },
        { speaker: 'A', text: 'No. It is made of metal and glass, and it is used for observing the night sky. (2. Passive Voice)' },
        { speaker: 'B', text: 'Let me think… Can you give me one more hint?' },
        { speaker: 'A', text: 'Sure. At the end, there is a lens that you look through. (3. Location & Parts)' },
        { speaker: 'B', text: 'Oh! Is it a telescope?' },
        { speaker: 'A', text: 'Yes, that’s right! Now it’s your turn.' },
      ],
      mysteryHeading: 'Your 5 Mystery Items',
      mysteryInstruction:
        'Take turns describing your 5 mystery items to your partner. Do NOT say the name of the item!',
      mysteryItems: ['electric car', 'microscope', 'wind turbine', '3D printer', 'Solar panel'],
      partnerListeningNote: 'Listen to Student B’s descriptions and guess their items:',
      partnerGuessSlots: 5,
    } satisfies GrammarGameContent,
  };

  const p22: BookPage = {
    id: 'u1-p12-discussion-prep',
    title: 'Discussion Prep & Language',
    subSection: 'B',
    templateType: 'discussion-prep',
    runningHeader: 'Discussion — Stating Opinions & Explaining Choices',
    polish: { ...DEFAULT_PAGE_POLISH, sectionGapMm: 3 },
    content: {
      title: 'Discussion - Stating Opinions & Explaining Choices',
      brainstormHeading: '1. Brainstorm: Everyday Inventions in Student Life',
      brainstormInstruction:
        'Think about the simple tools, machines, and inventions you use every day. Write 2 or 3 examples for each category below. Then, put a star (★) next to the one item you could not live without.',
      brainstormHeaders: ['Category', 'Everyday Tools You Use', 'Your #1 Essential Choice (★)'],
      categories: ['Home', 'Study', 'Commuting', 'Free Time'],
      usefulLanguageHeading: '2. Useful Language: Giving Opinions & Reasons',
      languageGroups: [
        {
          id: 'lg-a',
          categoryLabel: 'A. Stating Your Choice /\nOpinion',
          phrases: [
            '“In my opinion, the [item] is the most useful tool for [category] because…”',
            '“I believe that the [item] is the most essential invention in daily life.”',
            '“From my perspective, the [item] is something I cannot live without.”',
          ],
        },
        {
          id: 'lg-b',
          categoryLabel: 'B. Explaining Your Reasons\n(Answer Plus: A+)',
          phrases: [
            '“The main reason for my choice is that it saves me a lot of time [verb-ing].”',
            '“Another reason is that it makes student life much easier and more convenient.”',
            '“Without it, I would have trouble [verb-ing] every day.”',
          ],
        },
        {
          id: 'lg-c',
          categoryLabel: 'C. Passing the Turn (+U)',
          phrases: [
            '“Which one did you pick for [category]?”',
            '“How about you? What was your choice?”',
          ],
        },
      ],
      guidedPracticeHeading: 'Guided Practice',
      guidedPracticeNote: 'Insert guided practice and writing practice here.',
    } satisfies DiscussionPrepContent,
  };

  const p23: BookPage = {
    id: 'u1-p13-discussion-practice',
    title: 'Group Practice & Homework',
    subSection: 'B',
    templateType: 'discussion-practice',
    runningHeader: 'Discussion — Pair & Group Practice',
    polish: { ...DEFAULT_PAGE_POLISH, sectionGapMm: 3.5 },
    content: {
      heading: '3. Pair & Group Practice',
      exampleSubhead: 'Example',
      exampleDialogue: [
        {
          speaker: 'A',
          text: 'In my opinion, the microwave is the most useful invention for home life because it saves so much time. The main reason is that I can heat up meals quickly when I get home late. Which one did you choose for home?',
        },
        {
          speaker: 'B',
          text: 'Oh really? I chose the electric kettle. I believe it’s essential because I make tea or noodles every morning before class. How about studying? What did you choose?',
        },
      ],
      step2Heading: 'Step 2: Group Discussion',
      step2Items: [
        '1. Work in groups of 3 or 4.',
        '2. Go through each of the four categories together. Take turns sharing your starred item using the Useful Language above.',
        '3. For every opinion you give, always include at least one clear reason (Strategy: A+) before passing the turn (Strategy: +U).',
      ],
      step3Heading: 'Step 3: The Group Verdict',
      step3Intro: 'Discuss and agree on one final answer to this question:',
      verdictQuestion:
        '“If a university student could only keep three inventions for their entire college life, which three should they choose?”',
      choiceCount: 3,
      homeworkBanner: 'Homework - Unit 2A Preview',
      homeworkInstruction: 'Be sure to do these activities on Moodle before starting Unit 2.',
      homeworkItems: ['Vocabulary', 'Lecture', 'Talking Point', 'AI practice for Talking Point questions'],
    } satisfies DiscussionPracticeContent,
  };

  const p24: BookPage = {
    id: 'u1-p14-reading-exchange',
    title: 'Going Deeper — Exchange',
    subSection: 'B',
    templateType: 'reading-exchange',
    runningHeader: 'Unit 1 — Going Deeper into the Topic',
    polish: { ...DEFAULT_PAGE_POLISH, fontSizePt: -0.2, sectionGapMm: 2.5 },
    content: {
      unitBanner: 'Unit 1 - Going Deeper into the Topic',
      sectionBanner: 'Reading Exchange - Student A (Student B, turn to page 87)',
      subjectTitle: 'Albert Einstein',
      passage:
        '1905 was a remarkable year for Albert Einstein. He was 26 years old and working 40 hours a week at an office, but after work, he carried out revolutionary research. In March, he created the quantum theory of light, which represents light as tiny particles called photons. In April, he invented a new method of counting and calculated the size of atoms. In May, he explained Brownian motion, proving that atoms really exist. In June, Einstein finished his theory of special relativity, showing that space and time are not constants and treating light as waves. Finally, in October, he wrote the equation E=mc² (“E equals m c squared”), showing that matter can be changed into energy.',
      instructions: [
        '1. Use your reading to complete column A.',
        '2. Read your reading aloud to Student B. Read slowly and clearly. Student B will listen and write the answers.',
        '3. Change roles. Student B will read his/her text aloud. Listen and write the answers in column B. You can ask Student B to repeat any sentence (“Please repeat that”).',
      ],
      columnHeaders: ['A. Albert Einstein', 'B. Isaac Newton'],
      rows: [
        { id: 'ex-1', promptTitle: '1. Key Year(s) & Age:', promptQuestion: 'When did he make his breakthrough?', colAKey: '1905 (age 26)', colBKey: '1665–1666 (age 23)' },
        { id: 'ex-2', promptTitle: '2. Context & Job:', promptQuestion: 'What was his job or situation at that time?', colAKey: 'Patent office clerk (40 hrs/wk)', colBKey: 'University closed (plague year)' },
        { id: 'ex-3', promptTitle: '3. Major Discoveries:', promptQuestion: 'What scientific discoveries did he make?', colAKey: 'Photons, Brownian motion, special relativity', colBKey: 'Calculus, optics, gravity & laws of motion' },
        { id: 'ex-4', promptTitle: '4. Inventions & Publications:', promptQuestion: 'What practical tool, paper, or book did he produce?', colAKey: '1905 papers & E=mc²', colBKey: 'Reflecting telescope & Principia' },
        { id: 'ex-5', promptTitle: '5. Main Significance:', promptQuestion: 'Why was his work important for science?', colAKey: 'Foundation of modern physics & GPS', colBKey: 'Foundation of classical mechanics' },
      ],
      compareHeading: 'Compare & Decide (Pair Discussion)',
      compareInstruction: 'Look at your completed table with your partner. Discuss these two questions:',
      compareQuestions: [
        {
          id: 'cq-1',
          heading: '1. Theory vs. Experiment:',
          prompt:
            'Newton built physical machines and telescopes, while Einstein relied on mathematical thought experiments. Which approach is more important for a modern engineer? Why?',
          starters: [
            '“In my opinion, […] is more important because engineers need to…”',
            '“I agree, but we also need […] in order to…”',
          ],
        },
        {
          id: 'cq-2',
          heading: '2. Practical Impact:',
          prompt: 'Whose scientific breakthroughs had a bigger impact on daily life in the 21st century?',
          starters: [
            '“I think Newton’s laws are used more because…”',
            '“On the other hand, GPS navigation wouldn’t work without Einstein’s…”',
          ],
        },
      ],
    } satisfies ReadingExchangeContent,
  };

  const p25: BookPage = {
    id: 'u1-p15-stories-review',
    title: 'Telling Stories & Review',
    subSection: 'B',
    templateType: 'stories-review',
    runningHeader: 'Unit 1 — Telling Stories & Quick Review',
    polish: { ...DEFAULT_PAGE_POLISH, sectionGapMm: 4 },
    content: {
      storiesBanner: 'Telling Stories - Student A',
      storiesInstruction: 'In groups of four, you will retell stories. Each student has a different story.',
      storiesPageRef: 'Student B, page 87;  Student C: Page XX;  Student D: page XX',
      storyText: '[Draft Placeholder — Insert Story for Student A here.]',
      quickReviewBanner: 'Unit 1 - Quick Review',
      quickReviewPrompt: 'Review the key vocabulary, grammar, and strategies from Unit 1 before the quiz.',
      quickReviewItems: [
        'Vocabulary: Review all 34 target words from Unit 1A.',
        'Conversation Strategies: Answer Plus (A+) and How about you? (+U).',
        'Target Grammar: Relative Clauses, Passive Voice, and Location & Parts.',
        'Presentation Skill: Check, Look Up, Speak technique.',
      ],
    } satisfies StoriesReviewContent,
  };

  return [p11, p12, p13, p14, p15, p16, p17, p18, p19, p20, p21, p22, p23, p24, p25];
}

/**
 * Generates a fresh 15-page Unit blueprint (Unit A + Unit B) for Units 2–6 following the exact Unit 1 structure.
 */
export function createUnitBlueprintPages(unitNumber: number, unitTitle: string): BookPage[] {
  const basePages = createUnit1Pages();
  const nextUnitNum = unitNumber + 1;
  const uid = `u${unitNumber}`;

  return basePages.map((page, idx) => {
    const cloned: BookPage = JSON.parse(JSON.stringify(page));
    cloned.id = `${uid}-p${String(idx + 1).padStart(2, '0')}-${page.templateType}-${Date.now().toString(36).slice(-3)}`;

    if (cloned.templateType === 'unit-opener') {
      const c = cloned.content as UnitOpenerContent;
      c.unitBanner = `Unit ${unitNumber}A - ${unitTitle}`;
      c.imageGridLabels = Array.from({ length: 12 }, (_, i) => `Image ${i + 1}`);
      c.vocabGridWords = Array.from({ length: 35 }, (_, i) => (i === 11 ? '' : `term ${i + 1}`));
      c.contextSentences = Array.from(
        { length: 12 },
        (_, i) => `Write context sentence ${i + 1} with @@target word@@ here.`,
      );
      cloned.runningHeader = `Unit ${unitNumber}A — Getting Ready & Vocabulary`;
    } else if (cloned.templateType === 'reading') {
      const c = cloned.content as ReadingContent;
      c.unitLabel = `Unit ${unitNumber}A · ${unitTitle}`;
      c.activityTitle = `Reading - ${unitTitle}`;
      cloned.runningHeader = `Unit ${unitNumber}A — Reading`;
    } else if (cloned.templateType === 'lecture-fact-myth') {
      const c = cloned.content as LectureFactMythContent;
      c.lectureTitle = `Lecture - ${unitTitle}`;
      cloned.runningHeader = `Unit ${unitNumber}A — Lecture & Fact or Myth`;
    } else if (cloned.templateType === 'presentation-prep') {
      const c = cloned.content as PresentationPrepContent;
      c.unitBanner = `Unit ${unitNumber}B - ${unitTitle}`;
      cloned.runningHeader = `Unit ${unitNumber}B — Presentation Preparation`;
    } else if (cloned.templateType === 'describe-it') {
      const c = cloned.content as DescribeItContent;
      c.unitLabel = `Unit ${unitNumber}B · ${unitTitle}`;
      cloned.runningHeader = `Unit ${unitNumber}B — Describe It & Grammar`;
    } else if (cloned.templateType === 'discussion-practice') {
      const c = cloned.content as DiscussionPracticeContent;
      c.homeworkBanner = `Homework - Unit ${nextUnitNum}A Preview`;
      c.homeworkInstruction = `Be sure to do these activities on Moodle before starting Unit ${nextUnitNum}.`;
    } else if (cloned.templateType === 'reading-exchange') {
      const c = cloned.content as ReadingExchangeContent;
      c.unitBanner = `Unit ${unitNumber} - Going Deeper into the Topic`;
      cloned.runningHeader = `Unit ${unitNumber} — Going Deeper`;
    } else if (cloned.templateType === 'stories-review') {
      const c = cloned.content as StoriesReviewContent;
      c.quickReviewBanner = `Unit ${unitNumber} - Quick Review`;
      cloned.runningHeader = `Unit ${unitNumber} — Telling Stories & Review`;
    }

    return cloned;
  });
}

/**
 * Factory for adding a single new page of any supported template type.
 */
export function createPageTemplate(
  templateType: PageTemplateType,
  unitLabel: string,
  title: string,
  subSection: UnitSubSection = 'A',
): BookPage {
  const id = `page-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  // Match any of the 15 Unit blueprint templates directly from our canonical starter templates
  const blueprintMatch = createUnit1Pages().find((p) => p.templateType === templateType);
  if (blueprintMatch && templateType !== 'listening-script') {
    const copy: BookPage = JSON.parse(JSON.stringify(blueprintMatch));
    copy.id = id;
    copy.title = title;
    copy.subSection = subSection;
    copy.runningHeader = title;
    if (templateType !== 'unit-opener') {
      copy.polish.startSide = 'auto';
    }
    return copy;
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
