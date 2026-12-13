const COLORS = ['#FFD100', '#FF6B6B', '#6EE7B7', '#60A5FA', '#A78BFA'];
const PIECE_COUNT = 20;
const CLEANUP_DELAY_MS = 1400;

export function burstConfetti(anchor: HTMLElement, host: HTMLElement): void {
  const anchorRect = anchor.getBoundingClientRect();
  const hostRect = host.getBoundingClientRect();
  const x = anchorRect.left - hostRect.left + anchorRect.width / 2;
  const y = anchorRect.top - hostRect.top + anchorRect.height / 3;

  const pieces = Array.from({ length: PIECE_COUNT }, (_, i) => {
    const piece = document.createElement('div');
    piece.className = 'gu-confetti';
    piece.style.background = COLORS[i % COLORS.length] ?? '';
    piece.style.left = `${x}px`;
    piece.style.top = `${y}px`;
    piece.style.setProperty('--gu-spin', `${Math.random() * 360}deg`);
    piece.style.animationDelay = `${Math.random() * 0.06}s`;
    host.appendChild(piece);
    return piece;
  });

  setTimeout(() => pieces.forEach((piece) => piece.remove()), CLEANUP_DELAY_MS);
}
