// Every sound is synthesised, so there are no audio files to load.
import { load, save } from './ui.js';
let ctx = null;
let muted = load('muted', false);

export const isMuted = () => muted;
export function toggleMute() { muted = !muted; save('muted', muted); return muted; }
export function unlock() {
  try { ctx ??= new AudioContext(); ctx.resume(); } catch { /* no audio here */ }
}

function tone(freq, start, length, { type = 'square', gain = 0.05, to = freq } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + start, osc = ctx.createOscillator(), vol = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  vol.gain.setValueAtTime(gain, t);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(vol).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}

const SOUNDS = {
  click: () => tone(520, 0, 0.07, { type: 'triangle', gain: 0.09, to: 740 }),
  step: () => tone(150, 0, 0.05, { type: 'sine', gain: 0.07, to: 90 }),
  alarm: () => [0, 0.14, 0.28].forEach((t) => tone(880, t, 0.09, { gain: 0.045 })),
  buzz: () => [0, 0.16].forEach((t) => tone(110, t, 0.13, { type: 'sawtooth', gain: 0.05 })),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.16, { type: 'triangle', gain: 0.09 })),
  bad: () => tone(220, 0, 0.3, { type: 'sawtooth', gain: 0.05, to: 90 }),
  pop: () => tone(300, 0, 0.09, { type: 'sine', gain: 0.14, to: 900 }),
  toss: () => tone(700, 0, 0.09, { type: 'sine', gain: 0.05, to: 240 }),
  knock: () => [0, 0.13, 0.26].forEach((t) => tone(170, t, 0.08, { type: 'triangle', gain: 0.22, to: 70 })),
  scrub: () => tone(1800 + Math.random() * 500, 0, 0.04, { type: 'sawtooth', gain: 0.012 }),
  growl: () => tone(85, 0, 0.9, { type: 'sawtooth', gain: 0.08, to: 45 }),
  door: () => { tone(320, 0, 0.5, { type: 'sawtooth', gain: 0.025, to: 190 }); tone(90, 0.5, 0.16, { type: 'triangle', gain: 0.2, to: 50 }); },
  rewind: () => tone(200, 0, 0.8, { type: 'sawtooth', gain: 0.04, to: 1600 }),
};
export const play = (name) => SOUNDS[name]();
