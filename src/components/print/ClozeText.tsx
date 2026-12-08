import React from 'react';
import type { EditionMode } from '../../types/book';
import { parseClozeSegments } from '../../utils/cloze';

interface ClozeTextProps {
  text: string;
  edition: EditionMode;
}

/**
 * Renders prose containing @@word@@ tokens using pure semantic CSS classes.
 * Student Edition: transparent text with solid black bottom underline & handwriting clearance.
 * Teacher Edition: bold underlined answer text.
 */
export const ClozeText: React.FC<ClozeTextProps> = ({ text, edition }) => {
  const segments = parseClozeSegments(text);

  return (
    <>
      {segments.map((segment, index) => {
        if (segment.type === 'text') {
          return <React.Fragment key={index}>{segment.value}</React.Fragment>;
        }
        return (
          <span
            key={index}
            className={
              edition === 'student'
                ? 'cloze-blank cloze-blank--student'
                : 'cloze-blank cloze-blank--teacher'
            }
          >
            {segment.value}
          </span>
        );
      })}
    </>
  );
};
