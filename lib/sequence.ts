import { LETTER_GRADES, isPassFailKey } from './grades';
import type { CardKey, PassFailKey } from './grades';

const FILLER_COUNT = 28;
export const REVEAL_INDEX = 24;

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

function randomLetter(): CardKey {
  return LETTER_GRADES[Math.floor(Math.random() * LETTER_GRADES.length)]!;
}

function passFailFiller(finalKey: PassFailKey): CardKey[] {
  const passShare = 0.25 + Math.random() * 0.25;
  const passTotal = Math.round((FILLER_COUNT + 1) * passShare);
  const passFiller = passTotal - (finalKey === 'pass' ? 1 : 0);
  const filler: CardKey[] = Array.from({ length: FILLER_COUNT }, (_, i) =>
    i < passFiller ? 'pass' : 'fail',
  );
  return shuffle(filler);
}

function letterFiller(): CardKey[] {
  return Array.from({ length: FILLER_COUNT }, randomLetter);
}

export function buildSequence(finalKey: CardKey | null): CardSequence {
  const filler = finalKey && isPassFailKey(finalKey) ? passFailFiller(finalKey) : letterFiller();
  const cards: (CardKey | null)[] = [...filler.slice(0, REVEAL_INDEX), finalKey, ...filler.slice(REVEAL_INDEX)];
  return { cards, revealIndex: REVEAL_INDEX };
}
