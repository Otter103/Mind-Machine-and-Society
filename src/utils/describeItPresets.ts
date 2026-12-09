import type { DescribeItMode, DescribeItStage, GrammarRuleRow } from '../types/book';

export interface DescribeItModePreset {
  mode: DescribeItMode;
  shortLabel: string;
  fullLabel: string;
  flowSummary: string;
  targetGrammarHeading: string;
  grammarRows: GrammarRuleRow[];
  stages: [DescribeItStage, DescribeItStage, DescribeItStage];
  defaultInstruction: string;
  modelDialogue: { speaker: string; text: string }[];
  defaultModelSentences: string[];
}

export const DESCRIBE_IT_PRESETS: Record<DescribeItMode, DescribeItModePreset> = {
  'physical-object': {
    mode: 'physical-object',
    shortLabel: 'Mode A: Physical Object',
    fullLabel: 'Mode A — Physical Object',
    flowSummary: 'Material & Category → Key Parts & Location → Function & Purpose',
    targetGrammarHeading: 'Target Grammar: Describing Objects & Tools',
    grammarRows: [
      {
        id: 'gr-1',
        point: 'Relative Clause (関係代名詞)\n(what it is and does)',
        pattern: 'It is a [noun] that [verb-s]…',
        examples: 'It is a tool that cuts paper.\nIt is a machine that generates power.',
      },
      {
        id: 'gr-2',
        point: 'Passive Voice (受動態)\n(material and purpose)',
        pattern: 'It is made of [material].\nIt is used for [verb]-ing…',
        examples: 'It is made of steel and plastic.\nIt is used for measuring length.',
      },
      {
        id: 'gr-3',
        point: 'Location & Parts\n(There is / are 構文)',
        pattern: 'At / On the [place], there is a [part].\nAt / On the [place], there are [parts].',
        examples: 'On the side, there is a lock button.\nAt the top, there are two metal jaws.',
      },
    ],
    defaultInstruction:
      'Fill in the blanks using the Target Grammar and the diagram labels. Change the verb form if needed.',
    stages: [
      {
        label: '1. Material & Category',
        stem: 'It is a handheld [category] made of [material] with a [shape/size] body.',
      },
      {
        label: '2. Key Parts & Location',
        stem: 'On the front / top, there is a [part] connected to a [component] along the [edge/axis].',
      },
      {
        label: '3. Function & Purpose',
        stem: 'Engineers use it to [verb] [measurement/task] accurately during [context].',
      },
    ],
    modelDialogue: [
      {
        speaker: 'Student A',
        text: 'What kind of workshop tool is this? What is it made of?',
      },
      {
        speaker: 'Student B',
        text: 'It is a retractable @@measuring@@ tool with a durable plastic casing and a flexible steel blade.',
      },
      {
        speaker: 'Student A',
        text: 'What are its main parts, and what is it used for?',
      },
      {
        speaker: 'Student B',
        text: 'At the tip there is a metal hook, and on the top there is a thumb @@lock@@. You pull the blade out to measure length and width accurately.',
      },
    ],
    defaultModelSentences: [
      'A tape measure is a tool that measures distance.',
      'It is made of plastic and steel, and it is used for measuring length.',
      'On the case, there is a blade lock to hold the extended tape.',
    ],
  },
  'technical-process': {
    mode: 'technical-process',
    shortLabel: 'Mode B: Technical Process',
    fullLabel: 'Mode B — Technical Process',
    flowSummary: 'Input / Trigger → Sequence / Conversion → Output / Result',
    targetGrammarHeading: 'Target Grammar: Describing Technical Processes',
    grammarRows: [
      {
        id: 'gr-p1',
        point: 'Input & Trigger\n(When / Once clauses)',
        pattern: 'When [trigger] occurs, [input] enters the [stage].',
        examples: 'When the switch closes, current enters the coil.\nOnce water boils, steam enters the cylinder.',
      },
      {
        id: 'gr-p2',
        point: 'Process Passive\n(is + past participle)',
        pattern: 'The [input] is converted / transferred into [state].',
        examples: 'Thermal energy is converted into mechanical torque.\nThe signal is filtered by the amplifier.',
      },
      {
        id: 'gr-p3',
        point: 'Sequence & Output\n(First / Next / Finally)',
        pattern: 'Finally, the system produces [output] to [result].',
        examples: 'Finally, the generator produces alternating current.\nAs a result, the motor stops automatically.',
      },
    ],
    defaultInstruction:
      'Trace the input, conversion steps, and final output in each diagram. Complete the guided practice sentences.',
    stages: [
      {
        label: '1. Input & Trigger',
        stem: 'First, [energy/signal/material] enters the system when [trigger condition] occurs.',
      },
      {
        label: '2. Sequence & Conversion',
        stem: 'Next, the [component] converts / transfers it into [intermediate state] via [mechanism].',
      },
      {
        label: '3. Output & Result',
        stem: 'Finally, the system produces [output], which achieves [engineering result].',
      },
    ],
    modelDialogue: [
      {
        speaker: 'Student A',
        text: 'How does the process begin? What triggers the first stage?',
      },
      {
        speaker: 'Student B',
        text: 'First, raw mechanical force or an electrical @@signal@@ enters the input stage when the operator activates the switch.',
      },
      {
        speaker: 'Student A',
        text: 'What happens during the conversion stage, and what is the final output?',
      },
      {
        speaker: 'Student B',
        text: 'The internal mechanism converts the input into controlled @@torque@@ or digital data, resulting in a repeatable precision output.',
      },
    ],
    defaultModelSentences: [
      'First, linear pull force extends the spring-loaded steel blade from the housing.',
      'Next, mechanical tension is stored inside the coiled recoil spring while the lock holds position.',
      'Finally, releasing the lock returns the blade smoothly into the case.',
    ],
  },
  'lab-experiment': {
    mode: 'lab-experiment',
    shortLabel: 'Mode C: Lab Experiment / Test',
    fullLabel: 'Mode C — Lab Experiment / Test',
    flowSummary: 'Apparatus Setup → Step-by-Step Procedure → Observation / Measurement',
    targetGrammarHeading: 'Target Grammar: Describing Lab Experiments & Tests',
    grammarRows: [
      {
        id: 'gr-l1',
        point: 'Apparatus Setup\n(Imperative / Setup)',
        pattern: 'Place the [specimen] on [surface] and zero the [gauge].',
        examples: 'Place the sample in the clamp and zero the sensor.\nConnect the voltmeter across the resistor.',
      },
      {
        id: 'gr-l2',
        point: 'Procedure & Condition\n(while / until clauses)',
        pattern: 'Apply [action/load] while keeping [part] aligned.',
        examples: 'Increase the load slowly while watching the dial.\nHeat the beaker until the liquid reaches 80°C.',
      },
      {
        id: 'gr-l3',
        point: 'Observation & Data\n(Record / Compare)',
        pattern: 'Record the [reading] and compare it against [spec].',
        examples: 'Record the diameter to the nearest 0.05 mm.\nCompare the average value against the tolerance.',
      },
    ],
    defaultInstruction:
      'Review the apparatus setup and test procedure. Fill in the blanks using accurate lab instructions and measurement terms.',
    stages: [
      {
        label: '1. Apparatus Setup',
        stem: 'To set up the test, place the [specimen/tool] on a [surface] and zero the [gauge/sensor].',
      },
      {
        label: '2. Step-by-Step Procedure',
        stem: 'Carefully apply [action/load] while keeping the [reference edge] aligned with [axis].',
      },
      {
        label: '3. Observation & Measurement',
        stem: 'Record the [reading/value] to the nearest [unit] and compare it against [tolerance].',
      },
    ],
    modelDialogue: [
      {
        speaker: 'Student A',
        text: 'How should we set up the apparatus before taking measurements?',
      },
      {
        speaker: 'Student B',
        text: 'First, place the test piece on a flat bench and verify the @@zero@@ point on the scale.',
      },
      {
        speaker: 'Student A',
        text: 'What do we measure during the test procedure?',
      },
      {
        speaker: 'Student B',
        text: 'Align the jaws carefully, take three repeated readings, and record the mean value with its @@tolerance@@ range.',
      },
    ],
    defaultModelSentences: [
      'First, secure the calibration block on the workbench and verify zero alignment.',
      'Next, align the measuring edge flush with the specimen and engage the lock.',
      'Finally, record three readings to verify repeatability within tolerance.',
    ],
  },
};

export const DESCRIBE_IT_MODE_LIST: DescribeItModePreset[] = [
  DESCRIBE_IT_PRESETS['physical-object'],
  DESCRIBE_IT_PRESETS['technical-process'],
  DESCRIBE_IT_PRESETS['lab-experiment'],
];
