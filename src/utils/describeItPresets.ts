import type { DescribeItMode, DescribeItStage } from '../types/book';

export interface DescribeItModePreset {
  mode: DescribeItMode;
  shortLabel: string;
  fullLabel: string;
  flowSummary: string;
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
    defaultInstruction:
      'Work in pairs. Study the model for the Tape Measure, then take turns describing Item A and Item B using the three-step structure below.',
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
      'Material & Category: A compact measuring instrument with an ABS housing and a spring-loaded steel ribbon.',
      'Key Parts & Location: A sliding lock switch on the top face and a riveted zero-point hook at the tip.',
      'Function & Purpose: Used in mechanical workshops to measure linear distances up to 5 meters.',
    ],
  },
  'technical-process': {
    mode: 'technical-process',
    shortLabel: 'Mode B: Technical Process',
    fullLabel: 'Mode B — Technical Process',
    flowSummary: 'Input / Trigger → Sequence / Conversion → Output / Result',
    defaultInstruction:
      'Work in pairs. Trace the signal or energy path in the diagram, then explain each process clearly using passive and sequence verbs.',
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
      'Input / Trigger: Operator applies linear pull force to extend the coiled spring blade.',
      'Sequence / Conversion: Mechanical tension is stored in the internal spiral recoil spring while the cam lock holds position.',
      'Output / Result: Stable linear reading on the millimeter scale followed by controlled automatic retraction.',
    ],
  },
  'lab-experiment': {
    mode: 'lab-experiment',
    shortLabel: 'Mode C: Lab Experiment / Test',
    fullLabel: 'Mode C — Lab Experiment / Test',
    flowSummary: 'Apparatus Setup → Step-by-Step Procedure → Observation / Measurement',
    defaultInstruction:
      'Work in pairs. Review the bench setup and explain how to conduct the calibration or measurement test and record the observed data.',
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
      'Apparatus Setup: Secure the calibration block on the workbench and verify hook play at zero.',
      'Step-by-Step Procedure: Extend the blade flush along the edge, engage the thumb lock, and read perpendicular to the scale.',
      'Observation / Measurement: Record length to ±0.5 mm across three trials to verify repeatability.',
    ],
  },
};

export const DESCRIBE_IT_MODE_LIST: DescribeItModePreset[] = [
  DESCRIBE_IT_PRESETS['physical-object'],
  DESCRIBE_IT_PRESETS['technical-process'],
  DESCRIBE_IT_PRESETS['lab-experiment'],
];
