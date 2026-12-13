export const LETTER_GRADES = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export const PASS_KEYS = ['passB', 'passG'] as const;

export const CARD_KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'U', ...PASS_KEYS, 'fail'] as const;

export type LetterGrade = (typeof LETTER_GRADES)[number];
export type PassKey = (typeof PASS_KEYS)[number];
export type CardKey = (typeof CARD_KEYS)[number];
export type PassFailKey = PassKey | 'fail';

const PASS_B_TEXT = /^(bestått|greidd|passed)$/i;
const PASS_G_TEXT = /^(godkjent|godkjend|approved)$/i;
const FAIL_TEXT = /^(ikke|ikkje)\s+(godkjent|godkjend)$/i;

const NOT_PASS_TEXT = /^((ikke\s+bestått)|(ikkje\s+greidd)|failed)$/i;

export type GradeClassification = { kind: 'resolved'; key: CardKey } | { kind: 'scaleCheck' };

export function isPassKey(key: CardKey): key is PassKey {
  return key === 'passB' || key === 'passG';
}

export function isPassFailKey(key: CardKey): key is PassFailKey {
  return isPassKey(key) || key === 'fail';
}

export function classifyGradeText(gradeText: string): GradeClassification | null {
  const text = gradeText.trim().replace(/\s+/g, ' ');
  if (PASS_B_TEXT.test(text)) return { kind: 'resolved', key: 'passB' };
  if (PASS_G_TEXT.test(text)) return { kind: 'resolved', key: 'passG' };
  if (FAIL_TEXT.test(text)) return { kind: 'resolved', key: 'fail' };
  if (NOT_PASS_TEXT.test(text)) return { kind: 'scaleCheck' };
  return (LETTER_GRADES as readonly string[]).includes(text)
    ? { kind: 'resolved', key: text as LetterGrade }
    : null;
}

export function cardImageUrl(key: CardKey): `/assets/grades/grade-${CardKey}.svg` {
  return `/assets/grades/grade-${key}.svg`;
}
