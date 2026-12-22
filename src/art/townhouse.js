// The two-story townhome, cut open like a dollhouse. World units; the camera shows part of it at a time.
// Furniture is drawn in local space: x from the room's left wall, y = 0 at the floor, up is negative.
import { GARMENTS, GARMENT_BOX, INK, dot, line as rawLine, sock } from './people.js';

export const PERSON_SCALE = 0.47;
const W = 5;
const O = `stroke="${INK}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round"`;
const line = (d, c = INK, w = W) => rawLine(d, c, w);
const shape = (d, fill) => `<path d="${d}" fill="${fill}" ${O}/>`;
const box = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${O}/>`;
const flat = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const ring = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${O}/>`;
const cloth = (id, slot, x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${GARMENT_BOX[slot]}">${GARMENTS[id]()}</svg>`;
const sockAt = (id, x, y, k, turn) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"><g transform="translate(-84 -84)">${sock(id)}</g></g>`;

export const WALL = 36;
export const ROOM_H = 470;
const UP = 0, DOWN = ROOM_H + 44; // tops of the two stories
export const FLOOR_Y = [UP + ROOM_H, DOWN + ROOM_H];
const COLS = [[0, 900], [936, 680], [1652, 700]]; // [left, width]
export const HOUSE_W = 2352;

export const ROOMS = [
  { id: 'bedroom', name: 'Bedroom', story: 0, col: 0 },
  { id: 'landing', name: 'Laundry', story: 0, col: 1 },
  { id: 'bathroom', name: 'Bathroom', story: 0, col: 2 },
  { id: 'kitchen', name: 'Kitchen', story: 1, col: 0 },
  { id: 'living', name: 'Living room', story: 1, col: 1 },
  { id: 'entry', name: 'Front door', story: 1, col: 2 },
].map((r) => ({ ...r, x: COLS[r.col][0], w: COLS[r.col][1], top: r.story ? DOWN : UP, floor: FLOOR_Y[r.story] }));

// The stairs join the landing (top) to the living room (bottom).
export const STAIRS = { top: { x: 1010, y: FLOOR_Y[0] }, bottom: { x: 1450, y: FLOOR_Y[1] } };

const win = (x, y, w, h) => `${box(x, y, w, h, 'var(--sky)', 6)}<path d="M${x + 3} ${y + h - 3} v${-h * 0.25} q${w * 0.25} ${-h * 0.2} ${w * 0.5} 0 q${w * 0.25} ${-h * 0.12} ${w * 0.5 - 6} 0 v${h * 0.25} Z" fill="var(--hill)"/>${line(`M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}`)}`;
const curtain = (x, y, w, h) => shape(`M${x - 14} ${y - 12} h${w * 0.32} q-4 ${h * 0.6} ${-w * 0.24} ${h + 26} h${-w * 0.08} Z`, 'var(--accent)') + shape(`M${x + w + 14} ${y - 12} h${-w * 0.32} q4 ${h * 0.6} ${w * 0.24} ${h + 26} h${w * 0.08} Z`, 'var(--accent)') + line(`M${x - 30} ${y - 14} h${w + 60}`, INK, 9);
const plant = (x) => shape(`M${x} -60 q-50 -40 -44 -110 q40 20 44 80 q-6 -90 20 -130 q26 50 4 130 q14 -60 50 -70 q0 70 -50 100 Z`, '#2fb887') + shape(`M${x - 28} -62 h64 l-9 62 h-46 Z`, '#fffaf0');
const frame = (x, y, w, h, c) => box(x, y, w, h, '#fffaf0', 4) + flat(x + 10, y + 10, w - 20, h - 20, c);

const FURNITURE = {
  bedroom: () => `
    ${win(90, -390, 190, 170)}${curtain(90, -390, 190, 170)}
    ${frame(370, -380, 84, 106, 'var(--sun)')}${frame(470, -350, 66, 76, 'var(--tile)')}
    ${flat(40, -8, 480, 10, 'var(--accentB)', 5)}
    ${box(20, -190, 26, 190, 'var(--wood)', 10)}${box(40, -84, 300, 52, 'var(--wood)', 8)}${box(38, -116, 306, 46, '#fffaf0', 18)}${box(50, -146, 88, 46, '#fff', 20)}
    ${shape('M130 -124 Q180 -150 226 -126 Q290 -144 350 -110 L352 -30 Q320 -14 292 -34 Q256 -12 224 -32 Q180 -10 128 -34 Z', 'var(--accent)')}${line('M158 -112 Q178 -80 168 -40 M244 -112 Q266 -76 252 -40', 'var(--accentB)', 7)}
    ${box(326, -34, 18, 34, 'var(--wood)')}${box(42, -34, 18, 34, 'var(--wood)')}
    ${box(376, -92, 84, 92, 'var(--wood)', 6)}${line('M380 -48 h76')}${dot(418, -26, 5, INK)}${shape('M386 -168 h28 l10 38 h-48 Z', 'var(--sun)')}${line('M400 -128 V-94', INK, 7)}
    ${box(560, -372, 300, 372, 'var(--wood)', 8)}${flat(573, -359, 274, 346, 'var(--dark)', 4)}${line('M573 -324 H847', '#fffaf0', 6)}
    ${cloth('floral', 'top', 574, -318, 88, 86)}${cloth('shirt', 'top', 640, -318, 88, 86)}${cloth('hoodie', 'top', 706, -318, 88, 86)}${cloth('sweater', 'top', 766, -318, 84, 86)}
    ${line('M573 -222 H847', '#fffaf0', 6)}${cloth('jeans', 'bottom', 580, -214, 66, 96)}${cloth('trousers', 'bottom', 646, -214, 66, 96)}${cloth('shorts', 'bottom', 712, -214, 66, 96)}${cloth('linen', 'bottom', 778, -214, 66, 96)}
    ${box(573, -108, 274, 10, 'var(--wood)')}${cloth('hightops', 'shoes', 590, -72, 84, 52)}${cloth('wellies', 'shoes', 674, -72, 84, 52)}${cloth('loafers', 'shoes', 756, -72, 84, 52)}`,

  landing: () => `
    ${line('M30 0 V-120 M196 0 V-120 M30 -118 H196 M72 0 V-118 M113 0 V-118 M154 0 V-118', 'var(--wood)', 11)}${frame(60, -360, 110, 130, 'var(--accent)')}
    ${box(270, -370, 330, 14, 'var(--wood)')}${box(292, -422, 62, 52, '#7a5cff', 6)}${box(366, -436, 44, 66, 'var(--sun)', 8)}${box(424, -408, 90, 38, '#fff', 14)}
    ${[262, 434].map((x) => `${box(x, -186, 160, 186, '#fffaf0', 12)}${line(`M${x} -146 h160`)}${ring(x + 80, -76, 52, '#cfd3e6')}${ring(x + 80, -76, 36, 'var(--glass)')}${dot(x + 28, -166, 8, 'var(--accent)')}${flat(x + 80, -174, 58, 16, INK, 5)}`).join('')}
    ${sockAt('stripeRed', 322, -76, 0.24, 40)}${sockAt('dotBlue', 352, -66, 0.24, -30)}
    ${[['plainGreen', 566, -40, 20], ['dotNavy', 604, -46, -50], ['stripePink', 632, -34, 80], ['zigYellow', 586, -74, 140], ['stripeRed', 622, -76, 0]].map(([id, x, y, a]) => sockAt(id, x, y, 0.36, a)).join('')}
    ${shape('M536 -44 H668 L656 0 H548 Z', '#ffc83d')}${line('M560 -40 L566 -4 M602 -40 V-4 M644 -40 L638 -4')}
    ${sockAt('plainMint', 508, -22, 0.34, 80)}${[...Array(16)].map((_, i) => sockAt(['dotBlue', 'stripeRed', 'plainGreen', 'zigYellow', 'dotNavy', 'plainWhite', 'stripePink'][i % 7], 556 + (i * 37) % 92, -84 - (i * 13) % 58, 0.36, i * 67)).join('')}`,

  bathroom: () => `
    ${[0, 1, 2].map((i) => ring(94 + i * 52, -400, 10, '#fff6c8')).join('')}${box(60, -380, 172, 196, 'var(--wood)', 18)}${flat(73, -367, 146, 170, 'var(--glass)', 10)}${line('M92 -310 L130 -350 M96 -280 L160 -342', '#fff', 8)}
    ${box(44, -140, 204, 26, '#fffaf0', 10)}${shape('M60 -114 H232 L222 0 H70 Z', 'var(--accent)')}${line('M146 -112 V0')}
    ${shape('M134 -140 V-164 Q134 -176 148 -176 H164 V-164 H150 V-140 Z', '#cfd3e6')}${box(74, -170, 15, 30, '#7a3df0', 3)}${box(194, -168, 26, 28, '#fff', 4)}${line('M201 -170 L195 -192', '#ff6f91', 6)}
    ${box(300, -178, 96, 80, '#fff', 8)}${shape('M296 -98 H400 Q396 -40 366 -34 V0 H324 V-34 Q300 -40 296 -98 Z', '#fff')}${line('M292 -98 H404', INK, 9)}
    ${line('M440 -404 H686', INK, 8)}${shape('M446 -96 H684 Q684 -14 650 -14 H484 Q446 -14 446 -96 Z', '#fff')}${line('M438 -96 H692', INK, 10)}${line('M490 -14 V0 M646 -14 V0', INK, 9)}
    ${line('M664 -96 V-340 Q664 -364 640 -364', '#cfd3e6', 9)}${shape('M622 -364 h38 l8 22 h-54 Z', '#cfd3e6')}`,

  kitchen: () => `
    ${box(30, -350, 150, 350, '#fffaf0', 14)}${line('M30 -220 H180 M154 -300 V-250 M154 -190 V-110', INK, 7)}${box(56, -320, 40, 48, 'var(--sun)', 3)}${box(104, -300, 32, 34, '#ff9ec4', 3)}
    ${box(230, -400, 130, 140, 'var(--accent)', 6)}${box(360, -400, 130, 140, 'var(--accent)', 6)}${dot(346, -282, 6, INK)}${dot(374, -282, 6, INK)}
    ${box(204, -152, 420, 24, '#fffaf0', 5)}${box(214, -128, 400, 128, 'var(--accent)', 3)}${line('M314 -126 V0 M514 -126 V0 M246 -102 h36 M546 -102 h36')}
    ${box(320, -118, 188, 104, INK, 8)}${flat(338, -92, 152, 62, '#ff9f43', 6)}${[348, 382, 416, 450].map((x) => dot(x + 14, -106, 5, '#fff')).join('')}${shape('M392 -152 V-190 H462 V-152 Z', '#2f6fed')}${line('M462 -176 H502', INK, 9)}
    ${shape('M236 -152 V-186 Q236 -208 258 -208 H286 Q308 -208 308 -186 V-152 Z', '#cfd3e6')}${shape('M250 -208 V-226 Q272 -240 294 -226 V-208 Z', '#e8a04c')}${line('M310 -190 h9', INK, 7)}
    ${shape('M536 -176 Q572 -146 608 -176 Q598 -152 572 -152 Q546 -152 536 -176 Z', '#fffaf0')}${dot(558, -182, 14, '#f0322b')}${dot(586, -184, 14, '#ffc83d')}
    ${win(530, -390, 130, 150)}
    ${box(668, -130, 210, 18, 'var(--wood)', 6)}${line('M690 -112 V0 M856 -112 V0', 'var(--wood)', 13)}${box(734, -176, 40, 46, '#fff', 6)}${line('M774 -164 q18 10 0 22')}${line('M773 -470 V-330')}${shape('M724 -300 Q773 -360 822 -300 Z', 'var(--sun)')}`,

  living: () => `${frame(470, -390, 150, 110, 'var(--tile)')}
    ${plant(630)}`,

  entry: () => `
    ${box(40, -330, 230, 16, 'var(--wood)', 5)}${line('M80 -314 v18 M150 -314 v18 M220 -314 v18', INK, 8)}${cloth('hoodie', 'top', 34, -306, 100, 100)}${shape('M150 -296 q-26 60 -20 110 h52 q4 -60 -32 -110 Z', '#f0322b')}${line('M136 -232 h40')}
    ${box(40, -78, 230, 22, 'var(--wood)', 6)}${line('M60 -56 V0 M250 -56 V0', 'var(--wood)', 13)}${cloth('boots', 'shoes', 74, -52, 76, 48)}${cloth('sneakers', 'shoes', 160, -52, 76, 48)}
    ${line('M322 -150 L306 -6', '#7a3df0', 13)}${line('M322 -150 q14 -20 22 0')}
    ${box(400, -364, 210, 364, '#fffaf0', 4)}${box(418, -346, 174, 346, 'var(--door)', 4)}${box(444, -318, 122, 116, 'var(--sky)', 6)}${box(444, -172, 122, 134, 'var(--doorB)', 4)}${ring(438, -186, 10, 'var(--sun)')}${box(400, -8, 210, 14, 'var(--accent)', 4)}
    ${ring(652, -330, 0, INK)}`,
};
const PAPER = { bedroom: 'var(--wall)', landing: 'var(--hall)', bathroom: 'var(--tile)', kitchen: 'var(--hall)', living: 'var(--wall)', entry: 'var(--tile)' };

function room(r) {
  const deco = r.id === 'bathroom'
    ? Array.from({ length: 14 }, (_, i) => line(`M${i * 54} 0 V${ROOM_H}`, 'var(--tileB)', 3)).join('') + Array.from({ length: 9 }, (_, i) => line(`M0 ${i * 54} H${r.w}`, 'var(--tileB)', 3)).join('')
    : r.id === 'bedroom' || r.id === 'living' ? Array.from({ length: 9 }, (_, i) => flat(20 + i * 104, 0, Math.min(52, r.w - 20 - i * 104), ROOM_H, 'var(--wallB)')).filter((_, i) => 20 + i * 104 < r.w).join('')
    : r.id === 'kitchen' ? flat(0, ROOM_H - 260, r.w, 132, '#fff6dc') : '';
  return `<g transform="translate(${r.x} ${r.top})">${flat(0, 0, r.w, ROOM_H, PAPER[r.id])}${deco}${flat(0, ROOM_H - 16, r.w, 16, '#fffaf0')}${line(`M0 ${ROOM_H - 16} H${r.w}`, INK, 3)}
    <g transform="translate(0 ${ROOM_H})">${FURNITURE[r.id]()}</g></g>`;
}

function stairs() {
  const { top, bottom } = STAIRS, n = 13, dx = (bottom.x - top.x) / n, dy = (bottom.y - top.y) / n;
  let d = `M${top.x - 60} ${top.y + 6} H${top.x}`;
  for (let i = 0; i < n; i++) d += ` v${dy} h${dx}`;
  const rail = Array.from({ length: 6 }, (_, i) => { const k = 0.32 + i * 0.13; const x = top.x + (bottom.x - top.x) * k, y = top.y + (bottom.y - top.y) * k; return `M${x} ${y} v-104`; }).join(' ');
  return `${shape(`${d} V${bottom.y} H${top.x - 60} Z`, 'var(--wood)')}${box(top.x + 20, bottom.y - 170, 104, 170, 'var(--dark)', 6)}${dot(top.x + 108, bottom.y - 84, 6, 'var(--sun)')}
    ${line(rail, '#fffaf0', 7)}${line(`M${top.x + 112} ${top.y + 34} L${bottom.x + 6} ${bottom.y - 104} V${bottom.y}`, '#fffaf0', 11)}`;
}

function outside() {
  const ground = FLOOR_Y[1], far = (x, w, h, c) => flat(x, ground - h, w, h + 20, c) + `<path d="M${x - 24} ${ground - h} L${x + w / 2} ${ground - h - 150} L${x + w + 24} ${ground - h} Z" fill="${c}"/>`;
  const cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 40 Q-30 0 20 0 Q36 -40 76 -14 Q120 -24 122 12 Q152 24 126 40 Z" fill="#fff" opacity=".7"/>`;
  return `${flat(-1400, -1100, 5200, 2700, 'var(--sky)')}<circle cx="2640" cy="-160" r="120" fill="var(--sun)"/>
    ${cloud(-420, -260, 2)}${cloud(500, -520, 1.7)}${cloud(1500, -470, 2.2)}${cloud(2700, 60, 1.6)}
    ${far(-900, 620, 560, 'var(--hill)')}${far(2560, 640, 640, 'var(--hill)')}
    ${flat(-1400, ground + 8, 5200, 900, '#5fbf6b')}${flat(-1400, ground + 60, 5200, 900, '#7a4a35')}${line(`M-1400 ${ground + 8} H3800`, INK, 6)}`;
}

function shell() {
  const h = FLOOR_Y[1], door = 330;
  const inner = [[900, 0], [1616, 0], [900, 1], [1616, 1]].map(([x, s]) => box(x, (s ? DOWN : UP) - 4, WALL, ROOM_H - door + 4, 'var(--roof)')).join('');
  return `${box(-WALL, -30, WALL, h + 60, 'var(--roof)')}${box(HOUSE_W, -30, WALL, h + 60, 'var(--roof)')}${inner}
    ${box(-WALL, h, HOUSE_W + WALL * 2, 40, 'var(--floor)')}${box(-WALL, -36, HOUSE_W + WALL * 2, 36, 'var(--roof)')}
    ${shape(`M-120 -34 L190 -270 H2162 L2472 -34 Z`, 'var(--accent)')}${[90, 150, 210].map((y) => line(`M${-120 + (y - 34) * 1.31 + 30} ${-y} H${2472 - (y - 34) * 1.31 - 30}`, 'var(--accentB)', 7)).join('')}${box(1840, -380, 110, 170, 'var(--roof)', 4)}${box(1824, -396, 142, 30, 'var(--roof)', 4)}`;
}

// The slab between the stories, with a gap where the stairs come through.
function slab() {
  const { x } = STAIRS.top, y = FLOOR_Y[0];
  return `${box(-WALL, y, x - 66 + WALL, 44, 'var(--floor)')}${box(x + 100, y, HOUSE_W + WALL - x - 100, 44, 'var(--floor)')}`;
}

export function roomAt(x, y) {
  const story = y <= FLOOR_Y[0] + 20 ? 0 : 1;
  return ROOMS.find((r) => r.story === story && x < r.x + r.w + WALL / 2) ?? ROOMS[story * 3 + 2];
}

// The still parts of the house, in two layers. People go on top of both.
export const backLayer = () => `${outside()}${flat(0, 0, HOUSE_W, FLOOR_Y[1], 'var(--hall)')}${[900, 1616].map((x) => flat(x, 0, WALL, FLOOR_Y[1], 'var(--wallB)')).join('')}${ROOMS.map(room).join('')}${stairs()}`;
export const frontLayer = () => `${slab()}${ROOMS.map((r) => `<rect class="shade" data-room="${r.id}" x="${r.x}" y="${r.top}" width="${r.w}" height="${ROOM_H}" fill="${INK}"/>`).join('')}${shell()}`;

// The camera: a w x h window centred on the player, kept near the house.
export function cameraAt(x, y, w = 1400, h = 787) {
  const cx = Math.min(HOUSE_W + 240 - w / 2, Math.max(-380 + w / 2, x));
  const cy = Math.min(FLOOR_Y[1] + 110 - h / 2, Math.max(-300 + h / 2, y - 210));
  return [cx - w / 2, cy - h / 2, w, h];
}
