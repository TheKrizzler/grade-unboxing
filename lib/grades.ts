export const LETTER_GRADES = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export const PASS_KEYS = ['passB', 'passG', 'passP', 'passGreidd', 'passApproved'] as const;

export const CARD_KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'U', ...PASS_KEYS, 'fail'] as const;

export type LetterGrade = (typeof LETTER_GRADES)[number];
export type PassKey = (typeof PASS_KEYS)[number];
export type CardKey = (typeof CARD_KEYS)[number];
export type PassFailKey = PassKey | 'fail';

const PASS_TEXT_TO_KEY: readonly [RegExp, PassKey][] = [
  [/^bestått$/i, 'passB'],
  [/^greidd$/i, 'passGreidd'],
  [/^passed$/i, 'passP'],
  [/^(godkjent|godkjend)$/i, 'passG'],
  [/^approved$/i, 'passApproved'],
];

const RESOLVED_TEXT_TO_KEY: readonly [RegExp, CardKey][] = [
  ...PASS_TEXT_TO_KEY,
  [/^(ikke|ikkje)\s+(godkjent|godkjend)$/i, 'fail'],
];

export function passKeyForScaleLabel(label: string): PassKey | null {
  const text = label.trim();
  const match = PASS_TEXT_TO_KEY.find(([pattern]) => pattern.test(text));
  return match ? match[1] : null;
}

export function isLetterScaleLabel(label: string): boolean {
  return (LETTER_GRADES as readonly string[]).includes(label.trim());
}

const NOT_PASS_TEXT = /^((ikke\s+bestått)|(ikkje\s+greidd)|fail|failed|stryk)$/i;
const ENGLISH_FAIL_TEXT = /^(fail|failed)$/i;

export const NORWEGIAN_PASS_ALTERNATIVES: readonly PassKey[] = ['passB'];
export const ENGLISH_PASS_ALTERNATIVES: readonly PassKey[] = ['passApproved', 'passP'];
export const GODKJENT_PASS_ALTERNATIVES: readonly PassKey[] = ['passG'];

export type GradeClassification =
  | { kind: 'resolved'; key: CardKey; passAlternatives: readonly PassKey[] }
  | { kind: 'scaleCheck'; passAlternatives: readonly PassKey[] };

export function isPassKey(key: CardKey): key is PassKey {
  return (PASS_KEYS as readonly string[]).includes(key);
}

export function isPassFailKey(key: CardKey): key is PassFailKey {
  return isPassKey(key) || key === 'fail';
}

export function classifyGradeText(gradeText: string): GradeClassification | null {
  const text = gradeText.trim().replace(/\s+/g, ' ');
  const resolved = RESOLVED_TEXT_TO_KEY.find(([pattern]) => pattern.test(text));
  if (resolved) {
    const passAlternatives =
      resolved[1] === 'fail' ? GODKJENT_PASS_ALTERNATIVES : NORWEGIAN_PASS_ALTERNATIVES;
    return { kind: 'resolved', key: resolved[1], passAlternatives };
  }
  if (NOT_PASS_TEXT.test(text)) {
    const passAlternatives = ENGLISH_FAIL_TEXT.test(text)
      ? ENGLISH_PASS_ALTERNATIVES
      : NORWEGIAN_PASS_ALTERNATIVES;
    return { kind: 'scaleCheck', passAlternatives };
  }
  return (LETTER_GRADES as readonly string[]).includes(text)
    ? { kind: 'resolved', key: text as LetterGrade, passAlternatives: NORWEGIAN_PASS_ALTERNATIVES }
    : null;
}

export function cardImageUrl(key: CardKey): `/assets/grades/grade-${CardKey}.svg` {
  return `/assets/grades/grade-${key}.svg`;
}
