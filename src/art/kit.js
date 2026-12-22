// Shared bits for full-screen scenes, drawn in a 1600 x 900 space.
import { person, line, dot, shape, INK, S, sock, GARMENTS, GARMENT_BOX } from './people.js';

export const YELLOW = '#ffe04a', NIGHT = '#241f57';
export const box = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${S}/>`;
// Full-width shapes keep going past the edges, because a wide phone shows what's beside the picture.
export const flat = (x, y, w, h, fill, r = 0) => `<rect x="${x === 0 && w === 1600 ? -800 : x}" y="${y}" width="${x === 0 && w === 1600 ? 3200 : w}" height="${h}" rx="${r}" fill="${fill}"/>`;
export const garment = (id, slot, x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${GARMENT_BOX[slot]}">${GARMENTS[id]()}</svg>`;
export const sockAt = (id, x, y, k, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"><g transform="translate(-84 -84)">${sock(id)}</g></g>`;
export const text = (t, x, y, size, { fill = INK, anchor = 'middle', w = 800 } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Figtree" font-weight="${w}" font-size="${size}" fill="${fill}">${t}</text>`;
export const big = (t, x, y, size, { fill = '#fff', turn = 0, edge = 22, anchor = 'middle' } = {}) => `<text x="${x}" y="${y}" transform="rotate(${turn} ${x} ${y})" text-anchor="${anchor}" font-family="Bagel Fat One" font-size="${size}" fill="${fill}" stroke="${INK}" stroke-width="${edge}" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
export const bubble = (t, x, y, w, size = 42) => `<rect x="${x - w / 2}" y="${y - 44}" width="${w}" height="88" rx="30" fill="#fff" ${S}/>${text(t, x, y + size * 0.35, size)}`;
export const at = (art, x, y, k, flip = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k * flip} ${k}) translate(-200 -745)">${art}</g>`;
export const bust = (p, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.5}" viewBox="72 0 256 384">${person(p)}</svg>`;
export const rays = (cx, cy, base, c) => flat(0, 0, 1600, 900, base) + Array.from({ length: 16 }, (_, i) => { const a = i * 0.3927; return `<path d="M${cx} ${cy} L${cx + 1900 * Math.cos(a)} ${cy + 1900 * Math.sin(a)} L${cx + 1900 * Math.cos(a + 0.19)} ${cy + 1900 * Math.sin(a + 0.19)} Z" fill="${c}"/>`; }).join('');
export const puff = (x, y) => [[0, 0, 22], [20, -42, 30], [-6, -84, 38]].map(([a, b, r]) => `<circle cx="${x + a}" cy="${y + b}" r="${r}" fill="#6d6476" opacity=".75"/>`).join('');
export const toast = (x, y, k, fill = '#e8a04c') => `<g transform="translate(${x} ${y}) scale(${k})">${shape('M14 40 Q6 14 50 14 Q94 14 86 40 L84 88 L16 88 Z', fill)}</g>`;
export const keys = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(-35)"><circle cx="-24" cy="0" r="20" fill="#ffc83d" stroke="${INK}" stroke-width="7"/><circle cx="-26" cy="0" r="5" fill="${INK}"/>${line('M-3 0 H46 M30 0 v16 M44 0 v16', INK, 16)}${line('M-3 0 H46 M30 0 v14 M44 0 v14', '#ffc83d', 6)}</g>`;
export const phoneIcon = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${box(28, 6, 44, 88, '#2f6fed', 9)}${flat(35, 16, 30, 60, '#fff', 3)}</g>`;
// A real button: `act` is what clicking it (or pressing Enter on it) does.
export const button = (label, act, x, y, w, { fill = '#fff', size = 46, h = 96 } = {}) => `<g class="btn" role="button" tabindex="0" data-do="${act}" aria-label="${label}"><rect x="${x - w / 2}" y="${y - h / 2 + 9}" width="${w}" height="${h}" rx="${h / 2}" fill="${INK}"/><g class="face"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" ${S}/>${text(label, x, y + size * 0.35, size)}</g></g>`;
export const skip = () => button('Skip', 'skip', 1460, 826, 190, { size: 40, h: 80 });

export function receiptArt(x, y, day, rows, foot, { turn = 0, good = false, k = 1 } = {}) {
  const colour = good ? '#13805a' : '#d4211b', end = 146 + rows.length * 58;
  const zig = Array.from({ length: 13 }, (_, i) => `l-20 ${i % 2 ? 24 : -24} l-20 ${i % 2 ? -24 : 24}`).join(' ');
  return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"><path d="M0 0 H520 V${end + 58} ${zig} Z" fill="#fffdf7" ${S}/>
    <text x="260" y="76" text-anchor="middle" font-family="Bagel Fat One" font-size="58" fill="${INK}">${day}</text>
    ${rows.map(([a, b, fill = INK], i) => text(a, 36, 140 + i * 58, 31, { anchor: 'start', w: fill === INK ? 500 : 800, fill }) + text(b, 484, 140 + i * 58, 31, { anchor: 'end', fill }) + `<path d="M36 ${155 + i * 58} H484" stroke="#cfc6d8" stroke-width="4" stroke-dasharray="12 9"/>`).join('')}
    <text x="36" y="${end + 4}" font-family="Bagel Fat One" font-size="37" fill="${colour}">${foot[0]}</text><text x="484" y="${end + 4}" text-anchor="end" font-family="Bagel Fat One" font-size="37" fill="${colour}">${foot[1]}</text></g>`;
}
