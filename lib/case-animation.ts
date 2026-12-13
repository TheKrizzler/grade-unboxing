import { browser } from 'wxt/browser';
import { burstConfetti } from './confetti';
import {
  NORWEGIAN_PASS_ALTERNATIVES,
  cardImageUrl,
  classifyGradeText,
  isLetterScaleLabel,
  passKeyForScaleLabel,
} from './grades';
import type { CardKey, PassKey } from './grades';
import { fetchScaleLabels } from './histogram';
import { buildSequence } from './sequence';
import { CaseSound } from './sound';

const START_DELAY_MS = 100;
const FAST_STEP_MS = 40;
const MIN_END_STEP_MS = 400;
const MAX_END_STEP_MS = 500;
const SLIDE_MIN_MS = 60;
const SLIDE_MAX_MS = 220;
const SLIDE_RATIO = 0.8;
const CLOSE_AFTER_REVEAL_MS = 500;

const OVERLAY_HTML = `
  <div class="gu-panel" role="dialog" aria-modal="true" aria-labelledby="gu-title">
    <div class="gu-title" id="gu-title">Unboxing...</div>
    <div class="gu-stage">
      <div class="gu-rail"></div>
    </div>
    <div class="gu-controls">
      <button class="gu-skip" type="button">Reveal</button>
    </div>
  </div>
`;

function requireElement<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Grade Unboxing: missing ${selector}`);
  return element;
}

function createCard(key: CardKey | null, fallbackLabel: string): HTMLElement {
  const card = document.createElement('div');
  card.className = 'gu-card';
  if (key) {
    const image = document.createElement('img');
    image.className = 'gu-card-img';
    image.alt = key;
    image.src = browser.runtime.getURL(cardImageUrl(key));
    card.appendChild(image);
  } else {
    card.textContent = fallbackLabel;
  }
  return card;
}

export function openCase(span: HTMLElement, realGrade: string): void {
  if (document.querySelector('.gu-overlay')) return;

  const overlay = document.createElement('div');
  overlay.className = 'gu-overlay';
  overlay.innerHTML = OVERLAY_HTML;
  document.body.appendChild(overlay);

  void resolveWheel(span, realGrade).then((wheel) => runCase(overlay, span, realGrade, wheel));
}

interface Wheel {
  finalKey: CardKey | null;
  passAlternatives: readonly PassKey[];
}

async function resolveWheel(span: HTMLElement, realGrade: string): Promise<Wheel> {
  const classification = classifyGradeText(realGrade);
  if (!classification) return { finalKey: null, passAlternatives: NORWEGIAN_PASS_ALTERNATIVES };
  if (classification.kind === 'resolved') {
    return { finalKey: classification.key, passAlternatives: classification.passAlternatives };
  }

  const statsButton =
    span
      .closest<HTMLElement>('.col6Resultat')
      ?.querySelector<HTMLButtonElement>('button.statistikkButton') ?? null;
  const labels = statsButton ? await fetchScaleLabels(statsButton).catch(() => null) : null;
  if (!labels) {
    console.warn('Grade Unboxing: scale unknown, using pass/fail wheel');
    return { finalKey: 'fail', passAlternatives: classification.passAlternatives };
  }
  if (labels.some(isLetterScaleLabel)) {
    return { finalKey: 'F', passAlternatives: classification.passAlternatives };
  }
  const scalePassKeys = labels
    .map(passKeyForScaleLabel)
    .filter((key): key is PassKey => key !== null);
  return {
    finalKey: 'fail',
    passAlternatives: scalePassKeys.length > 0 ? scalePassKeys : classification.passAlternatives,
  };
}

function runCase(overlay: HTMLElement, span: HTMLElement, realGrade: string, wheel: Wheel): void {
  if (!overlay.isConnected) return;

  const panel = requireElement<HTMLElement>(overlay, '.gu-panel');
  const stage = requireElement<HTMLElement>(overlay, '.gu-stage');
  const rail = requireElement<HTMLElement>(overlay, '.gu-rail');
  const skipButton = requireElement<HTMLButtonElement>(overlay, '.gu-skip');

  const { cards, revealIndex } = buildSequence(wheel.finalKey, wheel.passAlternatives);
  cards.forEach((key) => rail.appendChild(createCard(key, realGrade)));

  const railCards = Array.from(rail.querySelectorAll<HTMLElement>('.gu-card'));
  const firstCard = railCards[0];
  const secondCard = railCards[1];
  const stepWidth = firstCard && secondCard ? secondCard.offsetLeft - firstCard.offsetLeft : 0;

  const endStepMs = MIN_END_STEP_MS + Math.random() * (MAX_END_STEP_MS - MIN_END_STEP_MS);
  const sound = new CaseSound();
  let index = 0;
  let timer: number | undefined;
  let revealed = false;
  let closed = false;

  function centerOn(position: number): void {
    const cardWidth = firstCard?.offsetWidth ?? 0;
    const cardCenter = position * stepWidth + cardWidth / 2;
    rail.style.transform = `translateX(${stage.clientWidth / 2 - cardCenter}px)`;
    railCards.forEach((card, cardIndex) =>
      card.classList.toggle('gu-card-current', cardIndex === position),
    );
  }

  function nextStepDelay(): number {
    const progress = Math.min(index / (revealIndex - 1), 1);
    return Math.round(FAST_STEP_MS * (endStepMs / FAST_STEP_MS) ** progress);
  }

  function slideDuration(delay: number): number {
    return Math.min(SLIDE_MAX_MS, Math.max(SLIDE_MIN_MS, Math.round(delay * SLIDE_RATIO)));
  }

  function advance(): void {
    if (closed) return;
    index += 1;
    centerOn(index);
    sound.tick();

    if (index === revealIndex) {
      reveal();
      return;
    }
    const delay = nextStepDelay();
    rail.style.transition = `transform ${slideDuration(delay)}ms cubic-bezier(0.2, 0.8, 0.2, 1)`;
    timer = window.setTimeout(advance, delay);
  }

  function reveal(): void {
    if (revealed || closed) return;
    revealed = true;
    window.clearTimeout(timer);
    centerOn(revealIndex);

    span.textContent = realGrade;
    const finalCard = railCards[revealIndex];
    if (finalCard) {
      finalCard.classList.add('gu-card-selected');
      burstConfetti(stage, panel);
    }
    sound.reveal();
    window.setTimeout(close, CLOSE_AFTER_REVEAL_MS);
  }

  function close(): void {
    if (closed) return;
    closed = true;
    window.clearTimeout(timer);
    document.removeEventListener('keydown', onKeydown);
    sound.dispose();
    overlay.remove();
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') close();
  }

  skipButton.addEventListener('click', reveal);
  document.addEventListener('keydown', onKeydown);

  rail.style.transition = 'none';
  centerOn(0);
  void rail.offsetHeight;
  rail.style.transition = '';
  skipButton.focus();
  timer = window.setTimeout(advance, START_DELAY_MS + FAST_STEP_MS);
}
