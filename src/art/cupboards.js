// The things you can open while you look for your keys, drawn open. Places and sizes are in rules.js.
import { INK, dot, line } from './pen.js';
import { sockAt } from './kit.js';

const O = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
const box = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${O}/>`;
const cup = (x, y, c) => box(x, y - 26, 22, 26, c, 4) + line(`M${x + 22} ${y - 20} q12 7 0 14`);
const jar = (x, y, c) => box(x, y - 34, 24, 34, c, 5) + box(x - 2, y - 42, 28, 10, '#fffaf0', 3);

// What's in there, standing on `y`
const STUFF = {
  nightstand: (x, y) => line(`M${x + 14} ${y - 8} q14 -22 26 -4 t26 -2`, '#fff', 6),
  vanity: (x, y) => jar(x + 24, y, '#ff9ec4') + jar(x + 60, y, '#7cc4ff') + box(x + 100, y - 24, 44, 24, '#fff', 11),
  cupboardLeft: (x, y) => cup(x + 16, y, '#ffe04a') + cup(x + 62, y, '#7cc4ff'),
  cupboardRight: (x, y) => jar(x + 18, y, '#ffc83d') + jar(x + 56, y, '#f0322b') + jar(x + 90, y, '#5ccf5a'),
  counterLeft: (x, y) => box(x + 18, y - 34, 62, 34, '#cfd3e6', 6),
  counterRight: (x, y) => box(x + 24, y - 50, 28, 50, '#7cc4ff', 5) + box(x + 58, y - 38, 24, 38, '#ff9ec4', 5),
  stairs: (x, y) => line(`M${x + 24} ${y - 4} L${x + 40} ${y - 120}`, '#c98556', 9) + box(x + 52, y - 40, 38, 40, '#f0322b', 4),
};

export function opened(id, { type, box: [x, y, w, h] }) {
  if (type === 'drum') {
    const cx = x + 80, cy = y + 110;
    return `<circle cx="${cx}" cy="${cy}" r="48" fill="${INK}"/>${sockAt(id === 'washer' ? 'stripeRed' : 'dotBlue', cx - 12, cy + 16, 0.24, 30)}<ellipse cx="${cx - 66}" cy="${cy}" rx="15" ry="50" fill="#cfd3e6" ${O}/>`;
  }
  if (type === 'drawer') return `${box(x + 4, y + 10, w - 8, 30, INK)}${STUFF[id](x, y + 40)}${box(x - 6, y + 40, w + 12, 40, 'var(--wood)', 5)}${dot(x + w / 2, y + 60, 5, INK)}`;
  if (type === 'fridge') {
    return `${box(x, y, w, h, '#eaf6ff', 14)}${line(`M${x + 6} ${y + 92} H${x + w - 6} M${x + 6} ${y + 184} H${x + w - 6} M${x + 6} ${y + 270} H${x + w - 6}`, '#a9c8dd', 6)}
      ${box(x + 20, y + 32, 34, 60, '#fff', 4)}${jar(x + 74, y + 92, '#ffc83d')}${box(x + 24, y + 150, 64, 34, '#ffe04a', 4)}${dot(x + 44, y + 250, 17, '#5ccf5a')}${dot(x + 80, y + 252, 16, '#f0322b')}
      <path d="M${x} ${y + 8} L${x - 34} ${y - 14} V${y + h + 2} L${x} ${y + h - 6} Z" fill="#fffaf0" ${O}/>`;
  }
  return `${box(x + 3, y + 3, w - 6, h - 6, 'var(--dark)', 3)}${h > 135 ? line(`M${x + 6} ${y + h * 0.5} H${x + w - 6}`, '#fffaf0', 5) : ''}${STUFF[id](x, y + h - 8)}
    <path d="M${x} ${y + 2} L${x - 26} ${y - 12} V${y + h + 8} L${x} ${y + h - 2} Z" fill="${type === 'wood' ? 'var(--wood)' : 'var(--accent)'}" ${O}/>`;
}
