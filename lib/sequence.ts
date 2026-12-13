import { LETTER_GRADES, isPassFailKey, isPassKey } from './grades';
import type { CardKey, LetterGrade, PassFailKey, PassKey } from './grades';

const MIN_CARDS_BEFORE_REVEAL = 40;
const MAX_CARDS_BEFORE_REVEAL = 50;
const CARDS_AFTER_REVEAL = 4;

export interface CardSequence {
  cards: (CardKey | null)[];
  revealIndex: number;
}

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

const LETTER_WEIGHTS: Record<LetterGrade, number> = {
  A: 1,
  B: 1.05,
  C: 1.1,
  D: 1.15,
  E: 1.2,
  F: 1.25,
};

function randomLetter(): CardKey {
  const total = LETTER_GRADES.reduce((sum, letter) => sum + LETTER_WEIGHTS[letter], 0);
  let roll = Math.random() * total;
  for (const letter of LETTER_GRADES) {
    roll -= LETTER_WEIGHTS[letter];
    if (roll < 0) return letter;
  }
  return 'F';
}

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function randomPassAlternative(finalKey: PassFailKey, alternatives: readonly PassKey[]): CardKey {
  if (isPassKey(finalKey)) return finalKey;
  return alternatives[Math.floor(Math.random() * alternatives.length)]!;
}

function passFailFiller(
  finalKey: PassFailKey,
  passAlternatives: readonly PassKey[],
  fillerCount: number,
): CardKey[] {
  const passShare = 0.25 + Math.random() * 0.25;
  const passTotal = Math.round((fillerCount + 1) * passShare);
  const passFiller = passTotal - (isPassKey(finalKey) ? 1 : 0);
  const filler: CardKey[] = Array.from({ length: fillerCount }, (_, i) =>
    i < passFiller ? randomPassAlternative(finalKey, passAlternatives) : 'fail',
  );
  return shuffle(filler);
}

function letterFiller(fillerCount: number): CardKey[] {
  return Array.from({ length: fillerCount }, randomLetter);
}

export function buildSequence(
  finalKey: CardKey | null,
  passAlternatives: readonly PassKey[],
): CardSequence {
  const revealIndex = randomInt(MIN_CARDS_BEFORE_REVEAL, MAX_CARDS_BEFORE_REVEAL);
  const fillerCount = revealIndex + CARDS_AFTER_REVEAL;
  const filler =
    finalKey && isPassFailKey(finalKey)
      ? passFailFiller(finalKey, passAlternatives, fillerCount)
      : letterFiller(fillerCount);
  const cards: (CardKey | null)[] = [
    ...filler.slice(0, revealIndex),
    finalKey,
    ...filler.slice(revealIndex),
  ];
  return { cards, revealIndex };
}
