type WebkitWindow = Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext };

const TICK_DURATION_S = 0.06;
const REVEAL_DURATION_S = 0.9;

export class CaseSound {
  private readonly context: AudioContext | null;

  constructor() {
    const AudioCtor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
    this.context = AudioCtor ? new AudioCtor() : null;
  }

  tick(): void {
    const ctx = this.context;
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playNoiseClick(ctx, now);
    this.playToneClick(ctx, now);
  }

  reveal(): void {
    const ctx = this.context;
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playBell(ctx, now);
    this.playMetallicOvertone(ctx, now);
  }

  dispose(): void {
    void this.context?.close();
  }

  private playNoiseClick(ctx: AudioContext, now: number): void {
    const length = Math.floor(ctx.sampleRate * 0.03);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200 + Math.random() * 800;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + TICK_DURATION_S);

    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(now);
    source.stop(now + TICK_DURATION_S);
  }

  private playToneClick(ctx: AudioContext, now: number): void {
    const oscillator = ctx.createOscillator();
    oscillator.type = 'triangle';
    oscillator.frequency.value = 1000 + Math.random() * 600;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + TICK_DURATION_S);

    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(now);
    oscillator.stop(now + TICK_DURATION_S);
  }

  private playBell(ctx: AudioContext, now: number): void {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    gain.connect(ctx.destination);

    const low = ctx.createOscillator();
    low.frequency.value = 660;
    const high = ctx.createOscillator();
    high.frequency.value = 990;
    high.detune.value = 8;
    low.connect(gain);
    high.connect(gain);
    low.start(now);
    high.start(now + 0.01);
    low.stop(now + 0.9);
    high.stop(now + 0.95);
  }

  private playMetallicOvertone(ctx: AudioContext, now: number): void {
    const modulator = ctx.createOscillator();
    modulator.frequency.value = 220;
    const modulationDepth = ctx.createGain();
    modulationDepth.gain.value = 40;
    const carrier = ctx.createOscillator();
    carrier.frequency.value = 420;
    modulator.connect(modulationDepth).connect(carrier.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.03, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + REVEAL_DURATION_S);
    carrier.connect(gain).connect(ctx.destination);

    modulator.start(now);
    carrier.start(now);
    modulator.stop(now + REVEAL_DURATION_S);
    carrier.stop(now + REVEAL_DURATION_S + 0.05);
  }
}
