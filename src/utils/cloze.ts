import type { PhoneticOverride, ScriptLine } from '../types/book';

export interface ClozeSegment {
  type: 'text' | 'cloze';
  value: string;
}

const CLOZE_REGEX = /@@([^@\n]+?)@@/g;

/**
 * Parses inline @@word@@ tokens into typed segments for Student/Teacher print rendering.
 */
export function parseClozeSegments(input: string): ClozeSegment[] {
  if (!input) return [];
  const segments: ClozeSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(CLOZE_REGEX)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      segments.push({
        type: 'text',
        value: input.slice(lastIndex, matchIndex),
      });
    }
    segments.push({
      type: 'cloze',
      value: match[1],
    });
    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({
      type: 'text',
      value: input.slice(lastIndex),
    });
  }

  return segments;
}

/**
 * Strips all @@ cloze delimiters while retaining the underlying word/phrase.
 */
export function stripClozeTags(input: string): string {
  return input.replace(CLOZE_REGEX, '$1');
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Replaces print STEM terms with phonetic / TTS spoken equivalents.
 * Applies longest printTerm first to avoid partial collisions.
 */
export function applyPhoneticOverrides(
  input: string,
  overrides: PhoneticOverride[],
): string {
  if (!input || overrides.length === 0) return input;

  const valid = overrides
    .filter((item) => item.printTerm.trim().length > 0 && item.ttsText.trim().length > 0)
    .sort((a, b) => b.printTerm.length - a.printTerm.length);

  let output = input;
  for (const item of valid) {
    const pattern = new RegExp(escapeRegExp(item.printTerm.trim()), 'g');
    output = output.replace(pattern, item.ttsText.trim());
  }
  return output;
}

export interface FormattedAudioBlock {
  id: string;
  speaker: string;
  spokenText: string;
  appliedOverrides: string[];
}

/**
 * Generates clean multi-speaker blocks for Audio Production View:
 * strips all @@ cloze tags and substitutes phonetic/TTS overrides.
 */
export function buildAudioProductionBlocks(
  lines: ScriptLine[],
  overrides: PhoneticOverride[],
): FormattedAudioBlock[] {
  return lines.map((line) => {
    const stripped = stripClozeTags(line.text);
    const appliedOverrides: string[] = [];

    for (const ov of overrides) {
      if (ov.printTerm.trim() && stripped.includes(ov.printTerm.trim())) {
        appliedOverrides.push(`${ov.printTerm} → ${ov.ttsText}`);
      }
    }

    const spokenText = applyPhoneticOverrides(stripped, overrides)
      .replace(/\s{2,}/g, ' ')
      .trim();

    return {
      id: line.id,
      speaker: line.speaker.trim() || 'Speaker',
      spokenText,
      appliedOverrides,
    };
  });
}

/**
 * Formats multi-speaker blocks into clean plain text ready to paste into Gemini 3.8 Flash TTS.
 */
export function formatTtsExportText(
  lines: ScriptLine[],
  overrides: PhoneticOverride[],
): string {
  const blocks = buildAudioProductionBlocks(lines, overrides);
  return blocks.map((b) => `${b.speaker}: ${b.spokenText}`).join('\n\n');
}
