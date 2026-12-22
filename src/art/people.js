// Clothes, socks and the player, drawn as SVG in one shared 400 x 800 body space.
// Colours that belong to the room are CSS variables so the whole look can be swapped.

import { INK, S, dot, line, shape } from './pen.js';
import { sock, sockPattern, sockSpec } from './socks.js';

// The player picks these on the home page. Anyone else in a scene passes their own.
const SKIN = 'var(--skin, #e9ac82)';
const HAIR = 'var(--hair, #3a2230)';
export const SKINS = ['#fbd9bd', '#e9ac82', '#c98556', '#97592f', '#5f3722'];
export const HAIRS = ['#2b1b26', '#6b3a22', '#c8632b', '#f2c75c', '#ff6f91', '#4f7df0'];
export const HAIR_STYLES = ['short', 'spiky', 'curlyTop', 'bob', 'long', 'buns'];
let playerStyle = 'bob';
let playerMakeup = true; // the switch on the homepage
export const setPlayerMakeup = (on) => { playerMakeup = on; };
export const setPlayerStyle = (style) => { playerStyle = style; };
export const shortHair = () => ['short', 'spiky', 'curlyTop'].includes(playerStyle);

export const limb = (d, colour, w) => line(d, INK, w + 13) + line(d, colour, w);

const LONG = ['M150 226 Q112 300 106 392', 'M250 226 Q288 300 294 392'];
const SHORT = ['M150 226 Q130 260 124 292', 'M250 226 Q270 260 276 292'];
const TORSO = 'M156 200 Q200 232 244 200 L268 214 L264 412 Q200 424 136 412 L132 214 Z';
const TANK = 'M164 198 Q200 262 236 198 L254 204 Q250 250 264 270 L260 410 Q200 420 140 410 L136 270 Q150 250 146 204 Z';
const PANTS = 'M138 396 L262 396 L270 652 L212 652 L200 480 L188 652 L130 652 Z';
const WIDE = 'M138 396 L262 396 L286 652 L210 652 L200 490 L190 652 L114 652 Z';
const SHORTS = 'M138 396 L262 396 L272 536 L208 536 L200 470 L192 536 L128 536 Z';

const sleeves = (arms, colour) => arms.map((d) => limb(d, colour, 40)).join('');
const flower = (x, y) =>
  [0, 72, 144, 216, 288].map((a) => dot(x + 11 * Math.cos(a / 57.3), y + 11 * Math.sin(a / 57.3), 8, '#fff3d6')).join('') + dot(x, y, 6, '#ffc83d');

export const shirtBody = () => shape(TORSO, '#bfe0ff') + shape('M156 200 L200 246 L172 262 Z', '#fff') + shape('M244 200 L200 246 L228 262 Z', '#fff') +
  line('M200 250 L200 414') + [286, 326, 366].map((y) => dot(212, y, 5, INK)).join('');

export const GARMENTS = {
  tee: () => sleeves(SHORT, '#fffaf0') + shape(TORSO, '#fffaf0'),
  shirt: () => sleeves(LONG, '#bfe0ff') + shirtBody(),
  hoodie: () =>
    sleeves(LONG, '#7a5cff') + shape(TORSO, '#7a5cff') + shape('M150 200 Q200 268 250 200 Q200 226 150 200 Z', '#5a3fd6') +
    line('M184 238 L182 284', '#fff', 6) + line('M216 238 L218 284', '#fff', 6) + shape('M160 336 L240 336 L252 388 L148 388 Z', '#6a4cf0'),
  sweater: () =>
    sleeves(LONG, '#f7c948') + shape(TORSO, '#f7c948') + line('M140 300 l15 16 l15 -16 l15 16 l15 -16 l15 16 l15 -16 l15 16 l13 -14', '#e8541f', 9) +
    line('M140 330 l15 16 l15 -16 l15 16 l15 -16 l15 16 l15 -16 l15 16 l13 -14', '#fff', 9),
  floral: () => sleeves(SHORT, '#ff5a4f') + shape(TORSO, '#ff5a4f') + [[166, 262], [232, 286], [176, 338], [240, 370], [160, 392]].map(([x, y]) => flower(x, y)).join(''),
  tank: () => shape(TANK, '#38c6a0'),
  striped: () => sleeves(SHORT, '#fffaf0') + shape(TORSO, '#fffaf0') + [252, 288, 324, 360, 396].map((y) => line(`M140 ${y} H260`, '#2f6fed', 13)).join(''),
  jersey: () => sleeves(SHORT, '#ffffff') + shape(TORSO, '#2f6fed') + `<text x="200" y="350" text-anchor="middle" font-size="110" font-weight="800" fill="#fff">7</text>`,
  polo: () => sleeves(SHORT, '#2fb887') + shape(TORSO, '#2fb887') + shape('M156 200 L200 240 L176 256 Z', '#fff') + shape('M244 200 L200 240 L224 256 Z', '#fff') + line('M200 244 V300') + dot(200, 270, 5, INK),
  cardigan: () => sleeves(LONG, '#c77dff') + shape(TORSO, '#fff3e0') + shape('M156 200 L132 214 L136 412 Q160 418 184 418 L186 280 Z', '#c77dff') + shape('M244 200 L268 214 L264 412 Q240 418 216 418 L214 280 Z', '#c77dff') + [310, 350, 390].map((y) => dot(177, y, 6, '#fff')).join(''),
  raincoat: () => sleeves(LONG, '#ffd21f') + shape('M156 200 Q200 232 244 200 L268 214 L276 440 Q200 452 124 440 L132 214 Z', '#ffd21f') + line('M200 226 V446') + [270, 320, 370, 420].map((y) => dot(214, y, 6, INK)).join('') + shape('M146 380 h36 v34 h-36 Z', '#ffe788'),
  party: () => shape(TANK, '#ff3d9a') + [[164, 270], [196, 290], [232, 274], [170, 324], [214, 336], [244, 316], [184, 372], [228, 384], [156, 396]].map(([x, y]) => `<path d="M${x} ${y - 12} l4 8 8 4 -8 4 -4 8 -4 -8 -8 -4 8 -4 Z" fill="#ffe04a"/>`).join(''),
  pajamaTop: () => sleeves(SHORT, '#b9c8ff') + shape(TORSO, '#b9c8ff') + [[166, 262], [228, 280], [180, 330], [236, 358], [158, 386]].map(([x, y]) => dot(x, y, 7, '#fff')).join(''),
  shorts: () => shape(SHORTS, '#5b8def') + line('M200 400 L200 466') + line('M134 520 L190 520', '#dbe8ff', 4) + line('M210 520 L268 520', '#dbe8ff', 4),
  trousers: () => shape(WIDE, '#4b3b5e') + line('M160 420 L152 640', '#6b5980', 5) + line('M240 420 L248 640', '#6b5980', 5),
  jeans: () => shape(PANTS, '#3f6fd1') + line('M200 400 L200 470') + line('M150 420 Q156 446 176 440', '#a9c6ff', 4) + line('M250 420 Q244 446 224 440', '#a9c6ff', 4),
  sweats: () => shape(PANTS, '#a8a3b8') + line('M190 400 L186 436', '#fff', 5) + line('M210 400 L214 436', '#fff', 5),
  pajamas: () => shape(WIDE, '#b9c8ff') + [[160, 440], [236, 456], [152, 520], [246, 540], [150, 600], [254, 616], [226, 500]].map(([x, y]) => dot(x, y, 7, '#fff')).join(''),
  linen: () => shape(WIDE, '#f3e3c3') + line('M172 430 L164 640', '#d9c196', 4) + line('M228 430 L236 640', '#d9c196', 4),
  skirt: () => shape('M140 396 L260 396 L296 548 L104 548 Z', '#ff6f91') + line('M172 410 L152 540 M200 410 V544 M228 410 L248 540', '#c93f66', 5),
  cargo: () => shape(PANTS, '#8a9a4b') + shape('M134 500 h42 v50 h-42 Z', '#a3b45e') + shape('M224 500 h42 v50 h-42 Z', '#a3b45e'),
  plaid: () => shape(PANTS, '#f0322b') + line('M160 400 L152 648 M240 400 L248 648', '#2a1a38', 8) + [430, 490, 550, 610].map((y) => line(`M138 ${y} H${y > 480 ? 188 : 262} M${y > 480 ? 212 : 200} ${y} H264`, '#ffe04a', 6)).join(''),
  clogs: () => pairOf(shape('M138 706 L186 706 L186 742 L110 742 Q108 712 138 706 Z', '#2fb887') + dot(132, 722, 4, INK) + dot(146, 718, 4, INK) + line('M150 712 Q176 690 184 712', '#2fb887', 7)),
  flats: () => pairOf(shape('M112 742 Q112 722 138 726 Q160 736 184 718 L186 742 Z', '#f0322b') + dot(134, 730, 5, '#fff')),
  slippers: () => pairOf(shape('M112 742 Q104 706 146 706 Q186 704 186 742 Z', '#ffb8d2') + shape('M126 708 Q118 672 132 674 Q142 680 138 706 Z', '#ffb8d2') + shape('M148 706 Q150 672 162 676 Q168 686 158 708 Z', '#ffb8d2') + dot(130, 724, 4, INK) + dot(148, 724, 4, INK)),
  sneakers: () => pairOf(shape('M136 700 L184 700 L186 742 L112 742 Q112 720 136 716 Z', '#fff') + line('M114 734 L184 734', '#ff5a4f', 6)),
  loafers: () => pairOf(shape('M140 712 L184 706 L186 742 L110 742 Q112 722 140 720 Z', '#7a4324') + line('M136 724 L160 720', '#ffc83d', 5)),
  wellies: () => pairOf(shape('M138 636 L188 636 L186 742 L112 742 Q112 720 138 714 Z', '#ffc83d') + line('M140 654 L186 654', '#fff', 6)),
  slides: () => pairOf(shape('M112 730 L186 730 L186 744 L112 744 Z', '#ff8fb3') + shape('M124 730 Q144 700 170 730 Z', '#ff8fb3')),
  hightops: () => pairOf(shape('M140 672 L186 672 L186 742 L112 742 Q112 720 140 714 Z', '#f0322b') + line('M114 734 L184 734', '#fff', 7) + dot(166, 696, 8, '#fff')),
  boots: () => pairOf(shape('M140 664 L186 664 L186 742 L110 742 Q110 718 140 712 Z', '#3b2c49') + line('M112 734 L184 734', '#7b688f', 6)),
};

// Shoes are drawn once for the left foot, then mirrored.
function pairOf(left) {
  return `<g>${left}</g><g transform="translate(400 0) scale(-1 1)">${left}</g>`;
}

// The part of body space each garment fills, for showing it on a hanger or shelf.
export const GARMENT_BOX = { top: '70 180 260 250', bottom: '100 382 200 284', shoes: '96 624 208 128' };

const MESSY = 'M140 84 Q104 66 112 34 Q132 52 152 50 Q146 18 178 8 Q180 34 200 42 Q214 14 252 20 Q236 34 242 50 Q272 44 284 66 Q266 68 258 86 Z';
const TUFT = 'M206 60 Q214 24 252 10 Q240 28 250 40 Q268 34 280 48 Q262 54 254 76 Z';
const curl = (points, r) => points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${HAIR}" ${S}/>`).join('') + points.map(([x, y]) => dot(x, y, r - 2, HAIR)).join('');

function hairFor(style, bedhead) {
  const h = (d) => shape(d, HAIR);
  const mess = bedhead === 'half' ? h(TUFT) : bedhead ? h(MESSY) : '';
  const swoop = h('M136 112 Q140 60 200 58 Q260 60 264 112 Q236 104 222 82 Q190 112 136 112 Z');
  const cap = h('M130 134 Q118 48 200 44 Q282 48 270 134 Z');
  if (style === 'short') return { back: mess + cap, fringe: h('M136 104 Q138 56 200 52 Q262 56 264 104 L240 90 L222 104 L204 88 L186 104 L164 90 Z') };
  if (style === 'spiky') return { back: mess + h('M132 120 L112 92 L132 84 L116 50 L146 56 L142 20 L172 40 L188 6 L208 36 L236 12 L240 46 L272 34 L264 66 L290 76 L268 96 L270 120 Z'), fringe: h('M138 104 L142 74 L168 60 L200 54 L236 60 L260 76 L262 104 L244 84 L232 106 L214 82 L196 108 L182 82 L162 104 L156 84 Z') };
  if (style === 'curlyTop') return { back: mess + h('M134 128 Q128 76 160 64 H240 Q272 76 266 128 Z') + curl([[142, 72], [160, 48], [190, 34], [222, 36], [248, 52], [260, 76]], 22), fringe: curl([[152, 80], [176, 70], [202, 72], [228, 70], [250, 82]], 17) };
  if (style === 'long') return { back: mess + h('M124 120 Q118 44 200 42 Q282 44 276 120 Q286 220 296 306 Q270 318 250 300 L150 300 Q130 318 104 306 Q114 220 124 120 Z'), fringe: swoop };
  if (style === 'curls') return { back: mess + curl([[128, 150], [116, 112], [126, 74], [156, 46], [200, 34], [244, 46], [274, 74], [284, 112], [272, 150]], 30), fringe: curl([[150, 84], [178, 72], [208, 70], [236, 78], [254, 92]], 18) };
  if (style === 'buns') return { back: mess + curl([[134, 52], [266, 52]], 30) + cap, fringe: h('M136 112 Q140 58 200 56 Q260 58 264 112 Q220 104 200 66 Q180 104 136 112 Z') };
  return { back: (bedhead === true ? mess : mess + h('M178 48 a26 24 0 1 1 46 0 Z')) + h('M124 120 Q118 44 200 42 Q282 44 276 120 Q290 168 266 190 L134 190 Q110 168 124 120 Z'), fringe: swoop };
}

let clipId = 0;
function ankle(id, x) {
  if (!id) return '';
  const { base } = sockSpec(id);
  const clip = `ankle${clipId++}`;
  return `<clipPath id="${clip}"><rect x="${x}" y="612" width="44" height="112"/></clipPath><rect x="${x}" y="612" width="44" height="112" fill="${base}" ${S}/>
    <g clip-path="url(#${clip})"><g transform="translate(${x - 4} 606)">${sockPattern(id)}</g></g>`;
}

function eye(x, mood, liner, side) {
  const flip = `transform="translate(${x} 128) scale(${side} 1)"`;
  const lid = mood === 'sleepy' ? line('M-11 2 Q0 9 11 2') : dot(0, 0, mood === 'stressed' ? 6 : 8, INK) + dot(3, -3, 2.5, '#fff');
  // The line sits on the lid. Done well it ends in a little flick, done badly it takes off.
  const flick = mood === 'sleepy' ? line('M10 3 L17 -2', INK, 4) : `<path d="M-8 -4 Q-3 -12 5 -9 Q10 -8 15 -12 Q14 -5 8 -3 Q3 -9 -8 -4 Z" fill="${INK}"/>`;
  const wing = { clean: flick, wild: line('M-10 -5 Q0 -14 10 -5 L34 -28', INK, 8) }[liner] ?? '';
  return `<g ${flip}>${lid}${wing}</g>`;
}

// A head in two parts, because the body goes between them. Both move together (class head); the features slide
// sideways inside it (class gaze) to look left or right.
export function headOf({ mood = 'calm', liner = [], blush = 0, lips = false, bedhead = false, style = playerStyle, player = true } = {}) {
  if (player && !playerMakeup) { liner = []; blush = 0; lips = false; }
  const smile = { sleepy: 'M190 160 Q200 166 210 160', calm: 'M182 152 Q200 172 218 152', stressed: 'M180 164 q7 -9 13 0 q7 9 14 0 q7 -9 13 0' }[mood];
  const mouth = lips ? `<path d="M185 155 Q193 152 200 156 Q207 152 215 155 Q209 171 200 171 Q191 171 185 155 Z" fill="#d8436d"/>${line({ sleepy: 'M187 157 Q200 161 213 157', calm: 'M183 153 Q200 169 217 153', stressed: 'M186 159 q7 -5 14 0 q7 5 14 0' }[mood], INK, 3)}` : line(smile);
  const cheek = (x) => (blush === 1 ? `<ellipse cx="${x}" cy="149" rx="14" ry="9" fill="#ff5c86" opacity=".5"/>` : dot(x, 150, blush ? 20 : 10, blush ? '#ff2f5f' : '#f08a75'));
  const { back, fringe } = hairFor(style, bedhead);
  return {
    back: `<g class="head">${back}</g>`,
    front: `<g class="head"><ellipse cx="200" cy="124" rx="62" ry="64" fill="${SKIN}" ${S}/>
      <g class="gaze">${cheek(158)}${cheek(242)}<g class="eyes">${eye(176, mood, liner[0], -1)}${eye(224, mood, liner[1], 1)}</g>${mouth}</g>${fringe}
      ${mood === 'stressed' ? shape('M282 74 q14 22 0 30 q-14 -8 0 -30 Z', '#8fd3ff') : ''}</g>`,
  };
}

/**
 * @param {object} look top, bottom, shoes: garment ids. socks: [left, right]. mood: sleepy | calm | stressed.
 *                      liner: [left, right], each clean | wild | none. blush: 0, 1 or 2 (too much). lips: boolean. bedhead: true, false or 'half'. bag: boolean.
 */
export function person({ top = 'pajamaTop', bottom = 'pajamas', shoes, socks = [], mood = 'calm', liner = [], blush = 0, lips = false, bedhead = false, bag = false, armUp = false, style = playerStyle, skin, hair } = {}) {
  const put = (id) => (id ? GARMENTS[id]() : '');
  const { back, front } = headOf({ mood, liner, blush, lips, bedhead, style, player: !skin });
  const own = skin ? ` style="--skin:${skin};--hair:${hair}"` : '';
  return `<g${own}>
    ${back}
    ${limb('M166 420 L164 716', SKIN, 34)}${limb('M234 420 L236 716', SKIN, 34)}
    ${ankle(socks[0], 142)}${ankle(socks[1], 214)}
    ${shoes ? '' : `<ellipse cx="156" cy="730" rx="34" ry="16" fill="${socks[0] ? sockSpec(socks[0]).base : SKIN}" ${S}/><ellipse cx="244" cy="730" rx="34" ry="16" fill="${socks[1] ? sockSpec(socks[1]).base : SKIN}" ${S}/>`}
    ${put(shoes)}
    ${limb('M200 170 L200 206', SKIN, 34)}
    ${limb('M150 226 Q112 300 104 420', SKIN, 28)}${limb(armUp ? 'M250 226 Q300 250 318 180' : 'M250 226 Q288 300 296 420', SKIN, 28)}
    ${put(bottom)}${put(top)}
    ${bag ? line('M158 214 Q150 300 262 398', '#f0322b', 13) + shape('M236 372 L322 372 L330 470 L230 470 Z', '#f0322b') + line('M236 402 L324 402') : ''}
    ${front}
  </g>`;
}

export { INK, S, shape, line, dot, sock, SKIN, HAIR };
