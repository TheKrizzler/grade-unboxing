export const LETTER_GRADES = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export const CARD_KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'U', 'pass', 'fail'] as const;

export type LetterGrade = (typeof LETTER_GRADES)[number];
export type CardKey = (typeof CARD_KEYS)[number];
export type PassFailKey = 'pass' | 'fail';

const FAIL_PATTERN = /^(ikke\s+(godkjent|bestått)|stryk)/i;
const PASS_PATTERN = /^(godkjent|bestått)/i;

export function isPassFailKey(key: CardKey): key is PassFailKey {
  return key === 'pass' || key === 'fail';
}

export function toCardKey(gradeText: string): CardKey | null {
  if (FAIL_PATTERN.test(gradeText)) return 'fail';
  if (PASS_PATTERN.test(gradeText)) return 'pass';
  return (CARD_KEYS as readonly string[]).includes(gradeText) ? (gradeText as CardKey) : null;
}

export function cardImageUrl(key: CardKey): `/assets/grades/grade-${CardKey}.svg` {
  return `/assets/grades/grade-${key}.svg`;
}
