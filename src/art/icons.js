// The little pictures in the bubbles over things you can use. Each one is drawn in a 100 x 100 box.
import { INK, line, shape } from './pen.js';
import { garment, keys, sockAt } from './kit.js';

const icon = (art) => `<svg viewBox="0 0 100 100" width="100%" height="100%">${art}</svg>`;
export const ICONS = {
  clothes: icon(garment('hoodie', 'top', 6, 8, 88, 84)),
  socks: icon(sockAt('dotBlue', 50, 50, 0.56)),
  food: icon(`<ellipse cx="50" cy="62" rx="40" ry="17" fill="#d98f35" stroke="${INK}" stroke-width="7"/><ellipse cx="50" cy="46" rx="40" ry="17" fill="#f2bd68" stroke="${INK}" stroke-width="7"/>${shape('M40 38 h20 v13 h-20 Z', '#ffe04a')}`),
  shower: icon(`${shape('M20 42 Q20 16 50 16 Q80 16 80 42 Z', '#cfd3e6')}${line('M30 56 v10 M50 56 v10 M70 56 v10 M40 74 v10 M60 74 v10', '#2f6fed', 8)}`),
  keys: icon(keys(50, 50, 0.9)),
  look: icon(`<text x="50" y="80" text-anchor="middle" font-family="Bagel Fat One" font-size="84" fill="${INK}">?</text>`),
  teeth: icon(`<g transform="rotate(-38 50 50)">${shape('M8 46 h84 v12 h-84 Z', '#7a3df0')}${shape('M10 28 h26 v18 h-26 Z', '#fff')}</g>`),
  hair: icon(`<g transform="rotate(-38 50 50)">${shape('M8 34 h52 v12 h34 v12 h-34 v4 h-52 Z', '#7a3df0')}${line('M16 62 v14 M28 62 v14 M40 62 v14 M52 62 v14', INK, 6)}</g>`),
  makeup: icon(`${shape('M36 40 L62 22 V56 H36 Z', '#e0245e')}${shape('M28 54 h42 v34 h-42 Z', '#ffe04a')}`),
  knock: icon(`${shape('M26 46 h48 v38 h-48 Z', '#f0322b')}${line('M35 44 v-12 a15 15 0 0 1 30 0 v12', INK, 9)}${line('M50 60 v10', '#fff', 8)}`),
  exit: icon(`${shape('M30 14 h40 v72 h-40 Z', '#f0322b')}${line('M61 50 v2', '#ffe04a', 10)}`),
  done: icon(line('M26 52 L44 70 L76 32', INK, 13)),
};
