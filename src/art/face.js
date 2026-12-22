// The mirror close-up for makeup. View box 0 0 800 560.
import { HAIR, INK, S, SKIN, dot, line, shape, shortHair } from './people.js';

const eye = (x, side) => `<g transform="translate(${x} 300) scale(${side} 1)">
  ${shape('M-92 10 Q-10 -74 92 -6 Q20 62 -92 10 Z', '#fff')}
  <circle cx="4" cy="-2" r="36" fill="#7a4324" ${S}/>${dot(4, -2, 17, INK)}${dot(16, -15, 10, '#fff')}
  ${line('M-78 -88 Q10 -126 92 -80', HAIR, 14)}
  ${line('M-92 10 Q-10 -74 92 -6', INK, 15)}</g>`;

const LIPS = 'M348 476 Q374 454 397 466 Q420 454 446 476 Q424 508 397 508 Q370 508 348 476 Z';
export const CHEEKS = [[232, 420], [568, 420]], MOUTH = [397, 478];
/** `blush` is how much is on each cheek (1 is plenty, 2 is a lot) and `lips` how much of the mouth is painted, 0 to 1. */
export function mirrorFace({ blush = [0, 0], lips = 0 } = {}) {
  return `<radialGradient id="cheek"><stop offset=".3" stop-color="#f08a75"/><stop offset="1" stop-color="#f08a75" stop-opacity="0"/></radialGradient><radialGradient id="powder"><stop offset=".25" stop-color="#ff3f70"/><stop offset="1" stop-color="#ff3f70" stop-opacity="0"/></radialGradient><rect x="-400" width="1600" height="640" fill="var(--tile)"/>
    ${shape(shortHair() ? 'M70 290 Q20 10 400 8 Q780 10 730 290 Z' : 'M20 600 Q-40 20 400 10 Q840 20 780 600 Z', HAIR)}
    ${shape('M104 600 Q80 90 400 86 Q720 90 696 600 Z', SKIN)}
    ${CHEEKS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="54" fill="url(#cheek)"/><circle class="blush" cx="${x}" cy="${y}" r="${64 + blush[i] * 14}" fill="url(#powder)" opacity="${Math.min(1, blush[i] * 0.6)}"/>`).join('')}
    ${eye(285, -1)}${eye(515, 1)}
    ${line('M392 376 Q386 408 412 406', INK, 7)}<path id="lips" d="${LIPS}" fill="#d8436d" opacity="${lips}"/>${line('M344 474 Q397 496 450 474', INK, 8)}
    ${shape('M98 226 Q120 72 400 70 Q680 72 702 226 Q540 180 470 104 Q350 196 98 226 Z', HAIR)}`;
}
