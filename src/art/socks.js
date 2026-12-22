// Socks: 19 patterns, each in two very different colourways, so no style looks like another.
import { INK, S, dot, line, shape } from './pen.js';

const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const path = (d, c, t = '') => `<path d="${d}" fill="${c}" transform="${t}"/>`;
const spots = [[52, 34], [34, 74], [70, 76], [50, 116], [92, 128], [128, 124]];
const scatter = (d, c, k = 1) => spots.map(([x, y], i) => path(d, c, `translate(${x} ${y}) rotate(${i * 25 - 40}) scale(${k})`)).join('');
const HEART = 'M0 14 C-26 -4 -12 -20 0 -8 C12 -20 26 -4 0 14 Z';
const STAR = 'M0 -17 L5 -5 L17 -5 L8 3 L11 15 L0 8 L-11 15 L-8 3 L-17 -5 L-5 -5 Z';
const BOLT = 'M4 -20 L-12 4 L-1 4 L-5 20 L12 -5 L1 -5 Z';
const grid = (n, step, draw) => Array.from({ length: n * n }, (_, i) => draw((i % n) * step, Math.floor(i / n) * step, i)).join('');

const PATTERNS = {
  stripes: (c) => [18, 46, 74, 102, 130].map((y) => rect(-20, y, 200, 13, c)).join(''),
  wide: (c) => [24, 88, 138].map((y) => rect(-20, y, 200, 34, c)).join(''),
  pin: (c) => Array.from({ length: 9 }, (_, i) => rect(16 + i * 16, 0, 6, 170, c)).join(''),
  dots: (c) => grid(6, 28, (x, y) => dot(x + 10 + ((y / 28) % 2) * 14, y + 14, 7, c)),
  big: (c) => [[44, 36], [78, 72], [36, 96], [74, 128], [122, 122]].map(([x, y]) => dot(x, y, 18, c)).join(''),
  zig: (c) => [34, 74, 114].map((y) => line(`M-4 ${y} l16 14 l16 -14 l16 14 l16 -14 l16 14 l16 -14 l16 14 l16 -14 l16 14`, c, 9)).join(''),
  toe: (c) => dot(138, 136, 34, c) + rect(0, 0, 100, 26, c) + dot(30, 146, 26, c),
  check: (c) => grid(8, 21, (x, y, i) => ((i % 8) + Math.floor(i / 8)) % 2 ? '' : rect(x, y, 21, 21, c)),
  heart: (c) => scatter(HEART, c),
  star: (c) => scatter(STAR, c),
  bolt: (c) => scatter(BOLT, c, 1.1),
  flower: (c) => spots.map(([x, y]) => [0, 72, 144, 216, 288].map((a) => dot(x + 9 * Math.cos(a / 57.3), y + 9 * Math.sin(a / 57.3), 7, c)).join('') + dot(x, y, 5, INK)).join(''),
  argyle: (c) => [[52, 34], [52, 104], [118, 124]].map(([x, y]) => path('M0 -32 L22 0 L0 32 L-22 0 Z', c, `translate(${x} ${y})`) + line(`M${x - 24} ${y - 32} L${x + 24} ${y + 32} M${x + 24} ${y - 32} L${x - 24} ${y + 32}`, INK, 2)).join(''),
  plaid: (c) => [30, 66, 102, 138].map((n) => `<g opacity=".65">${rect(n - 8, 0, 14, 170, c)}${rect(0, n - 8, 170, 14, c)}</g>`).join(''),
  half: (c) => rect(0, 84, 170, 90, c) + line('M-4 84 H170', INK, 5),
  face: (c) => dot(52, 48, 24, c) + dot(44, 43, 4, INK) + dot(60, 43, 4, INK) + line('M42 53 Q52 63 62 53', INK, 4) + dot(118, 128, 18, c),
  melon: (c) => rect(0, 118, 170, 60, '#2fb887') + rect(0, 110, 170, 10, '#fff') + [[36, 40], [64, 56], [42, 84], [74, 92], [60, 26]].map(([x, y]) => path('M0 -8 Q7 4 0 7 Q-7 4 0 -8 Z', INK, `translate(${x} ${y})`)).join('') + dot(140, 140, 14, c),
  wave: (c) => [30, 58, 86, 114, 142].map((y) => line(`M-6 ${y} q12 -14 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0`, c, 7)).join(''),
  cow: (c) => [[36, 30, 18, 13], [76, 58, 14, 18], [40, 92, 20, 14], [86, 128, 17, 12], [130, 138, 14, 12]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`).join(''),
};
// pattern: [sock, pattern] twice
const COLOURS = {
  stripes: ['#fff3e0', '#f0322b', '#2b3a8c', '#7fdcc0'], wide: ['#ffc83d', '#2a1a38', '#ff8fb3', '#ffffff'], pin: ['#ffffff', '#2f6fed', '#7a3df0', '#ffc83d'],
  dots: ['#2f6fed', '#ffffff', '#ffe04a', '#f0322b'], big: ['#ff6f91', '#ffe04a', '#1c8a63', '#bff0df'], zig: ['#ffc83d', '#7a3df0', '#2a1a38', '#ff6f91'],
  toe: ['#fffdf7', '#b9b3c8', '#f0322b', '#fff3e0'], check: ['#ffffff', '#2a1a38', '#7fdcc0', '#ff5a4f'], heart: ['#ffd1e4', '#f0322b', '#2a1a38', '#ff8fb3'],
  star: ['#2b3a8c', '#ffe04a', '#ffb27a', '#ffffff'], bolt: ['#7a3df0', '#ffe04a', '#bfe9ff', '#2f6fed'], flower: ['#2fb887', '#ffffff', '#ffe04a', '#ff6f91'],
  argyle: ['#b9b3c8', '#7a3df0', '#c8632b', '#ffe3b0'], plaid: ['#f0322b', '#5a1030', '#fff3c4', '#2fb887'], half: ['#ff8fb3', '#2f6fed', '#ffe04a', '#2fb887'],
  face: ['#7cc4ff', '#ffe04a', '#c25cff', '#ffffff'], melon: ['#ff5a6e', '#2fb887', '#ffe04a', '#f0322b'], wave: ['#bfe9ff', '#2b3a8c', '#ff7f5c', '#fff3e0'],
  cow: ['#ffffff', '#2a1a38', '#ffd1e4', '#a03c72'],
};
const SPECS = {};
for (const [kind, c] of Object.entries(COLOURS)) {
  SPECS[`${kind}1`] = { kind, base: c[0], accent: c[1] };
  SPECS[`${kind}2`] = { kind, base: c[2], accent: c[3] };
}
export const STYLES = Object.keys(SPECS);
// Names used by the still drawings
Object.assign(SPECS, {
  stripeRed: SPECS.stripes1, stripePink: SPECS.wide2, dotBlue: SPECS.dots1, dotNavy: SPECS.star1, plainGreen: SPECS.flower1,
  plainMint: SPECS.check2, zigYellow: SPECS.zig1, plainWhite: SPECS.toe1,
});
export const sockSpec = (id) => SPECS[id];
export const sockPattern = (id) => PATTERNS[SPECS[id].kind](SPECS[id].accent);

const OUTLINE = 'M22 8 L82 8 L84 78 Q86 92 104 98 Q148 106 146 138 Q144 160 112 160 L58 156 Q20 150 22 104 Z';
let n = 0;
export function sock(id) {
  const clip = `sock${n++}`;
  return `<clipPath id="${clip}"><path d="${OUTLINE}"/></clipPath>${shape(OUTLINE, sockSpec(id).base)}<g clip-path="url(#${clip})">${sockPattern(id)}</g><path d="${OUTLINE}" fill="none" ${S}/>`;
}
