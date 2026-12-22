// The mirror close-up for makeup. View box 0 0 800 560.
import { HAIR, INK, S, SKIN, dot, line, shape, shortHair } from './people.js';

const eye = (x, side) => `<g transform="translate(${x} 300) scale(${side} 1)">
  ${shape('M-92 10 Q-10 -74 92 -6 Q20 62 -92 10 Z', '#fff')}
  <circle cx="4" cy="-2" r="36" fill="#7a4324" ${S}/>${dot(4, -2, 17, INK)}${dot(16, -15, 10, '#fff')}
  ${line('M-98 -92 Q0 -146 100 -96', HAIR, 20)}
  ${line('M-92 10 Q-10 -74 92 -6', INK, 15)}</g>`;

const LIPS = 'M334 470 Q366 448 396 462 Q426 446 460 458 Q416 528 334 470 Z';
export const CHEEKS = [[232, 420], [568, 420]], MOUTH = [397, 478];
/** `blush` is how much is on each cheek (1 is plenty, 2 is a lot) and `lips` how much of the mouth is painted, 0 to 1. */
export function mirrorFace({ blush = [0, 0], lips = 0 } = {}) {
  return `<rect width="800" height="560" fill="var(--tile)"/>
    ${shape(shortHair() ? 'M70 290 Q20 10 400 8 Q780 10 730 290 Z' : 'M20 600 Q-40 20 400 10 Q840 20 780 600 Z', HAIR)}
    ${shape('M104 600 Q80 90 400 86 Q720 90 696 600 Z', SKIN)}
    ${CHEEKS.map(([x, y], i) => `${dot(x, y, 40, '#f08a75')}<circle class="blush" cx="${x}" cy="${y}" r="${40 + blush[i] * 16}" fill="#ff2f5f" opacity="${Math.min(0.95, blush[i] * 0.45)}"/>`).join('')}
    ${eye(285, -1)}${eye(515, 1)}
    ${line('M392 376 Q386 408 412 406', INK, 7)}<path id="lips" d="${LIPS}" fill="#e0245e" stroke="${INK}" stroke-width="7" stroke-linejoin="round" opacity="${lips}"/>${line('M340 474 Q400 500 454 462', INK, 9)}
    ${shape('M98 226 Q120 72 400 70 Q680 72 702 226 Q540 180 470 104 Q350 196 98 226 Z', HAIR)}`;
}
