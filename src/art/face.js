// The mirror close-up for eyeliner. View box 0 0 800 560.
import { HAIR, INK, S, SKIN, dot, line, shape, shortHair } from './people.js';

const eye = (x, side, wing) => `<g transform="translate(${x} 300) scale(${side} 1)">
  ${shape('M-92 10 Q-10 -74 92 -6 Q20 62 -92 10 Z', '#fff')}
  <circle cx="4" cy="-2" r="36" fill="#7a4324" ${S}/>${dot(4, -2, 17, INK)}${dot(16, -15, 10, '#fff')}
  ${line('M-98 -92 Q0 -146 100 -96', HAIR, 20)}
  ${line('M-92 10 Q-10 -74 92 -6', INK, 15)}${wing}</g>`;

export const WINGS = {
  neat: shape('M60 -34 L150 -58 L92 -2 Z', INK),
  wild: shape('M44 -48 L188 -128 L92 4 Z', INK),
};

export function mirrorFace(left, right) {
  return `<rect width="800" height="560" fill="var(--tile)"/>
    ${shape(shortHair() ? 'M70 290 Q20 10 400 8 Q780 10 730 290 Z' : 'M20 600 Q-40 20 400 10 Q840 20 780 600 Z', HAIR)}
    ${shape('M104 600 Q80 90 400 86 Q720 90 696 600 Z', SKIN)}
    ${dot(232, 420, 40, '#f08a75')}${dot(568, 420, 40, '#f08a75')}
    ${eye(285, -1, left)}${eye(515, 1, right)}
    ${line('M392 376 Q386 408 412 406', INK, 7)}${line('M340 474 Q400 500 454 462', INK, 9)}
    ${shape('M98 226 Q120 72 400 70 Q680 72 702 226 Q540 180 470 104 Q350 196 98 226 Z', HAIR)}`;
}
