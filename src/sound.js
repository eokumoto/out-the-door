// Every sound is synthesised, so there are no audio files to load.
import { load, save } from './ui.js';
let ctx = null;
let muted = load('muted', false);

export const isMuted = () => muted;
export function toggleMute() { muted = !muted; save('muted', muted); return muted; }
addEventListener('visibilitychange', () => { if (document.hidden) ctx?.suspend(); else ctx?.resume(); });
export function unlock() {
  try { ctx ??= new AudioContext(); ctx.resume(); } catch { /* no audio here */ }
}

function tone(freq, start, length, { type = 'square', gain = 0.05, to = freq, when = null } = {}) {
  if (!ctx || muted) return;
  const t = when ?? ctx.currentTime + start, osc = ctx.createOscillator(), vol = ctx.createGain();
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

// Background music, written for this game. Four bars of eighth notes, as semitones from C; null is a rest.
const _ = null;
const SONGS = {
  home: { bpm: 112, chords: [0, 9, 5, 7], minor: [9], lead: [7, _, 12, _, 11, 7, _, 4, 9, _, 12, 16, _, 12, 9, _, 5, _, 9, _, 12, 9, _, 5, 7, 11, 14, _, 11, _, 7, _] },
  day: { bpm: 118, rush: 62, drums: true, chords: [0, 5, 9, 7], minor: [9], lead: [12, _, 7, 12, _, 16, 14, 12, 9, _, 5, 9, _, 12, _, 9, 16, 14, 12, _, 9, _, 12, 16, 14, _, 11, 7, _, 11, 14, _] },
  night: { bpm: 66, soft: true, chords: [9, 5, 0, 7], minor: [9], lead: [16, _, _, 12, _, _, 9, _, 12, _, _, 9, _, _, 5, _, 7, _, _, 12, _, _, 16, _, 14, _, _, 11, _, _, 7, _] },
};
const note = (semitone, octave = 0) => 261.63 * 2 ** (semitone / 12 + octave);
let song = null, hurry = () => 0, beat = 0, at = 0;

/** Switch the tune, or pass null for quiet. hurryFn says how rushed it should sound, from 0 to 1. */
export function music(name, hurryFn = () => 0) {
  hurry = hurryFn;
  if (song === SONGS[name]) return;
  song = SONGS[name] ?? null;
  beat = 0; at = 0;
}

function playBeat(s, i, when, length) {
  const bar = Math.floor(i / 8) % 4, root = s.chords[bar], lead = s.lead[i % 32], step = i % 8;
  const chord = [0, s.minor.includes(root) ? 3 : 4, 7].map((n) => n + root);
  if (lead !== null) tone(note(lead, s.soft ? 0 : 1), 0, length * (s.soft ? 3 : 1.4), { type: s.soft ? 'sine' : 'triangle', gain: s.soft ? 0.045 : 0.035, when });
  if (step === 0 || (!s.soft && step === 4)) tone(note(root, -2), 0, length * (s.soft ? 7 : 2.4), { type: 'triangle', gain: 0.075, when });
  if (s.soft ? step % 2 === 0 : step % 2 === 1) tone(note(chord[Math.floor(step / 2) % 3], 0), 0, length * (s.soft ? 2.5 : 0.6), { type: 'sine', gain: s.soft ? 0.018 : 0.03, when });
  if (s.drums) tone(step % 4 === 2 ? 190 : 6000, 0, step % 4 === 2 ? 0.07 : 0.02, { type: 'triangle', gain: step % 4 === 2 ? 0.05 : 0.01, to: step % 4 === 2 ? 80 : 4000, when });
}

// Notes are booked a little ahead of time, so the tune stays even when the game is busy drawing.
setInterval(() => {
  if (!song || !ctx || ctx.state !== 'running') return;
  if (at < ctx.currentTime) at = ctx.currentTime + 0.05;
  while (at < ctx.currentTime + 0.25) {
    const length = 30 / (song.bpm + (song.rush ?? 0) * hurry() ** 2);
    playBeat(song, beat, at, length);
    beat += 1; at += length;
  }
}, 60);
