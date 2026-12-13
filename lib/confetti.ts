const COLORS = ['#FFD100', '#FF6B6B', '#6EE7B7', '#60A5FA', '#A78BFA'];
const PIECE_COUNT = 40;
const CLEANUP_DELAY_MS = 1400;
const SPREAD_X_PX = 220;
const RISE_MIN_PX = 40;
const RISE_RANGE_PX = 120;
const FALL_MIN_PX = 120;
const FALL_RANGE_PX = 160;

function randomBetween(min: number, range: number): number {
  return min + Math.random() * range;
}

export function burstConfetti(target: HTMLElement, host: HTMLElement): void {
  const targetRect = target.getBoundingClientRect();
  const hostRect = host.getBoundingClientRect();
  const x = targetRect.left - hostRect.left + targetRect.width / 2;
  const y = targetRect.top - hostRect.top + targetRect.height / 2;

  const pieces = Array.from({ length: PIECE_COUNT }, (_, i) => {
    const piece = document.createElement('div');
    piece.className = 'gu-confetti';
    piece.style.background = COLORS[i % COLORS.length] ?? '';
    piece.style.left = `${x}px`;
    piece.style.top = `${y}px`;
    piece.style.setProperty('--gu-dx', `${(Math.random() * 2 - 1) * SPREAD_X_PX}px`);
    piece.style.setProperty('--gu-rise', `${-randomBetween(RISE_MIN_PX, RISE_RANGE_PX)}px`);
    piece.style.setProperty('--gu-fall', `${randomBetween(FALL_MIN_PX, FALL_RANGE_PX)}px`);
    piece.style.setProperty('--gu-spin', `${Math.random() * 720 - 360}deg`);
    piece.style.animationDelay = `${Math.random() * 0.06}s`;
    host.appendChild(piece);
    return piece;
  });

  setTimeout(() => pieces.forEach((piece) => piece.remove()), CLEANUP_DELAY_MS);
}
