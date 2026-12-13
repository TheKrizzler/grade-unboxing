export const LETTER_GRADES = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export const PASS_KEYS = ['passB', 'passG'] as const;

export const CARD_KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'U', ...PASS_KEYS, 'fail'] as const;

export type LetterGrade = (typeof LETTER_GRADES)[number];
export type PassKey = (typeof PASS_KEYS)[number];
export type CardKey = (typeof CARD_KEYS)[number];
export type PassFailKey = PassKey | 'fail';

const FAIL_PATTERN = /^(ikke\s+(godkjent|bestått)|stryk)/i;
const PASS_B_PATTERN = /^bestått/i;
const PASS_G_PATTERN = /^godkjent/i;

export function isPassKey(key: CardKey): key is PassKey {
  return key === 'passB' || key === 'passG';
}

export function isPassFailKey(key: CardKey): key is PassFailKey {
  return isPassKey(key) || key === 'fail';
}

export function toCardKey(gradeText: string): CardKey | null {
  if (FAIL_PATTERN.test(gradeText)) return 'fail';
  if (PASS_B_PATTERN.test(gradeText)) return 'passB';
  if (PASS_G_PATTERN.test(gradeText)) return 'passG';
  return (CARD_KEYS as readonly string[]).includes(gradeText) ? (gradeText as CardKey) : null;
}

export function cardImageUrl(key: CardKey): `/assets/grades/grade-${CardKey}.svg` {
  return `/assets/grades/grade-${key}.svg`;
}
