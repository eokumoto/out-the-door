// The opening, played as one short film. Every picture is worked out from the time alone, so it can also run backwards.
import { person, headOf, limb, shirtBody, line, dot, shape, INK, S, SKIN } from './art/people.js';
import { sockSpec } from './art/socks.js';
import { big, box, flat, rays, skip, text, toast, NIGHT, YELLOW } from './art/kit.js';
import { scene } from './ui.js';
import { play } from './sound.js';

const { sin, cos, min, max, PI } = Math;
const part = (t, from, to) => min(1, max(0, (t - from) / (to - from))); // how far through this stretch, 0 to 1
const smooth = (k) => k * k * (3 - 2 * k);
const mix = (a, b, k) => a + (b - a) * k;

// Where each shot starts, in seconds
const CLASS = 2.5, FACE = 4.7, REWIND = 5.9, SEVEN = 7.1, END = 8.1;
const CUTS = [CLASS, FACE, REWIND, SEVEN, END];
const SKID = 1.8; // when you spot the door and try to stop

/* Someone who can really move their arms and legs. Angles are in radians: 0 hangs down, positive swings to the right. */
const PJ = '#b9c8ff', SHIRT = '#bfe0ff', SOCKS = ['stripeRed', 'dotNavy'];
function runner(id) {
  const head = headOf({ mood: 'stressed', liner: ['clean', 'wild'], bedhead: true });
  const bone = (name, colour, w) => `<g class="${name}">${limb('M0 0', colour, w)}</g>`;
  const foot = (i) => `<g class="foot${i}"><rect x="-22" y="-44" width="44" height="50" fill="${sockSpec(SOCKS[i]).base}" ${S}/><path d="M-26 2 H40 q14 2 14 18 H-26 Z" fill="#ff8fb3" ${S}/></g>`;
  const arm = (i) => `${bone(`arm${i}`, SHIRT, 40)}<circle class="hand${i}" r="17" fill="${SKIN}" ${S}/>`;
  return `<g id="${id}"><g class="lean">${head.back}${arm(1)}${foot(1)}${bone('leg1', PJ, 56)}${foot(0)}${bone('leg0', PJ, 56)}
    ${limb('M200 170 L200 206', SKIN, 34)}${shape('M138 392 H262 L266 452 H134 Z', PJ)}${shirtBody()}
    <g class="bag">${line('M158 214 Q150 300 236 398', '#f0322b', 13)}${shape('M206 380 L298 380 L306 480 L200 480 Z', '#f0322b')}${line('M208 410 L300 410')}</g>
    ${head.front}<g class="bite">${toast(214, 128, 0.62)}</g>${arm(0)}</g></g>`;
}
function pose(root, { x, y, k, flip = 1, lean = 0, legs, arms, head = 0, gaze = 0, bag = 0, bite = false }) {
  const q = (c) => root.querySelectorAll(`.${c}`), move = (c, v) => q(c).forEach((el) => el.setAttribute('transform', v));
  root.setAttribute('transform', `translate(${x} ${y}) scale(${k * flip} ${k}) translate(-200 -745)`);
  move('lean', `rotate(${lean} 200 560)`);
  const bend = (hx, hy, [a, b], l1, l2) => { const kx = hx + sin(a) * l1, ky = hy + cos(a) * l1; return [hx, hy, kx, ky, kx + sin(b) * l2, ky + cos(b) * l2]; };
  legs.forEach((l, i) => {
    const p = bend(i ? 226 : 174, 424, l, 130, 128);
    q(`leg${i}`).forEach((el) => [...el.children].forEach((c) => c.setAttribute('d', `M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${p[4]} ${p[5]}`)));
    move(`foot${i}`, `translate(${p[4]} ${p[5]}) rotate(${-l[1] * 57.3}) translate(0 40)`);
  });
  arms.forEach((a, i) => {
    const p = bend(i ? 246 : 154, 232, a, 96, 88);
    q(`arm${i}`).forEach((el) => [...el.children].forEach((c) => c.setAttribute('d', `M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${p[4]} ${p[5]}`)));
    move(`hand${i}`, `translate(${p[4] + sin(a[1]) * 24} ${p[5] + cos(a[1]) * 24})`);
  });
  move('head', `rotate(${head} 200 190)`);
  move('gaze', `translate(${gaze} 0)`);
  move('bag', `rotate(${bag} 170 220)`);
  move('bite', `translate(${gaze} 0) rotate(${head} 200 190)`);
  q('bite').forEach((el) => { el.style.display = bite ? '' : 'none'; });
}
const running = (p) => {
  const leg = (f) => { const a = sin(f) * 0.95 + 0.1; return [a, a - 0.25 - 1.25 * max(0, cos(f))]; };
  const arm = (f) => { const a = sin(f) * 0.95; return [a, a + 1.35]; };
  return { legs: [leg(p), leg(p + PI)], arms: [arm(p + PI), arm(p)] };
};

/* The sets */
const SPEED = 1550, STOP = SPEED * (SKID + 0.32);
const travelled = (t) => (t < SKID ? SPEED * t : mix(SPEED * SKID, STOP, 1 - (1 - part(t, SKID, CLASS)) ** 2));
const lockers = Array.from({ length: 13 }, (_, i) => box(i * 180 - 180, 90, 164, 640, i % 2 ? '#7cc4ff' : '#2f6fed', 6) + line(`M${i * 180 - 142} 150 h88 M${i * 180 - 142} 184 h88`, INK, 7) + dot(i * 180 - 46, 430, 9, INK)).join('');
const poster = (x, words, colour) => box(x, 200, 250, 200, colour, 8) + text(words, x + 125, 313, 38);
const hall = () => `<g id="hall">${flat(-200, -200, 2000, 1300, 'var(--hall)')}<g id="lockers">${lockers}</g>${flat(-200, 740, 2000, 400, 'var(--floor)')}${line('M-200 740 H1800', INK, 9)}
    <g id="tiles">${Array.from({ length: 14 }, (_, i) => line(`M${i * 180 - 180} 746 l-90 200`, '#e36a9f', 8)).join('')}</g>
    <g id="passing">${poster(1500, 'BE ON TIME', '#fff')}${box(2300, 130, 270, 130, INK, 20)}${big('8:31', 2435, 222, 92, { fill: '#ff5a4f', edge: 0 })}
      ${box(STOP + 1130, 130, 330, 610, 'var(--door)', 8)}${box(STOP + 1190, 200, 210, 170, 'var(--glass)', 8)}${dot(STOP + 1170, 460, 16, YELLOW)}${text('Room 4', STOP + 1295, 440, 44, { fill: '#fff' })}</g>
    <g id="wind">${[[120, 300], [700, 210], [980, 520], [420, 620], [1400, 380], [1250, 660]].map(([x, y]) => line(`M${x} ${y} h170`, '#fff', 9)).join('')}</g>
    ${runner('you')}<g id="dust">${[0, 1, 2, 3].map((i) => `<circle r="${26 + i * 7}" fill="#fff" ${S}/>`).join('')}</g><g id="flying">${toast(-50, -50, 1)}</g>
    <g id="close-by">${[900, 2700].map((x) => flat(x, -200, 150, 1300, INK)).join('')}</g></g>`;

const KIDS = [{ skin: '#97592f', hair: '#2b1b26', style: 'curls', top: 'sweater' }, { skin: '#fbd9bd', hair: '#c8632b', style: 'short', top: 'tee' }, { skin: '#c98556', hair: '#2b1b26', style: 'long', top: 'floral' }];
const classroom = () => `<g id="class">${flat(-300, -300, 2200, 1500, '#8fd9cf')}${flat(-300, 730, 2200, 500, 'var(--floor)')}${line('M-300 730 H1900', INK, 9)}
    ${box(90, 110, 780, 330, '#1f6b57', 14)}${text('Presentations today', 480, 250, 62, { fill: '#fff' })}${line('M220 330 H740', '#8fd9cf', 10)}
    <circle cx="1000" cy="200" r="76" fill="#fff" ${S}/>${line('M1000 200 L1040 222', INK, 10)}<g id="second">${line('M1000 200 V146', '#f0322b', 8)}</g>
    ${box(1130, 170, 330, 560, 'var(--dark)', 8)}${runner('late')}<g id="leaf">${shape('M1130 170 H1460 V730 H1130 Z', 'var(--door)')}${dot(1170, 460, 16, YELLOW)}</g>
    ${KIDS.map((kid, i) => `<g class="kid" transform="translate(${230 + i * 290} 960) scale(.62) translate(-200 -745)">${person({ bottom: 'jeans', ...kid })}</g>${box(80 + i * 290, 740, 300, 30, '#f7c948', 8)}`).join('')}
    <g id="papers">${[0, 1, 2, 3, 4].map(() => `<g>${box(-34, -44, 68, 88, '#fff', 4)}${line('M-18 -20 h36 M-18 0 h36 M-18 20 h22', '#cfc6d8', 6)}</g>`).join('')}</g></g>`;

const face = () => `<g id="face"><g id="spin">${rays(800, 450, 'var(--accent)', 'var(--accentB)')}</g>
    <g id="bust"><svg x="380" y="120" width="840" height="1260" viewBox="72 0 256 384" overflow="visible">${person({ top: 'shirt', bottom: 'pajamas', liner: ['clean', 'wild'], bedhead: true, mood: 'stressed', bag: true })}</svg></g>
    <g id="ugh">${big('UGH.', 0, 90, 300, { edge: 48 })}</g></g>`;

const tape = () => `<g id="tape">${flat(-100, -100, 1800, 1100, NIGHT).replace('/>', ' opacity=".45"/>')}<g id="scan">${[0, 1, 2, 3, 4].map((i) => flat(-100, i * 230, 1800, 26 + (i % 3) * 20, '#fff').replace('/>', ' opacity=".28"/>')).join('')}</g>
    <g id="arrows">${line('M300 370 L200 450 L300 530', YELLOW, 34)}${line('M430 370 L330 450 L430 530', YELLOW, 34)}</g>${big('<tspan id="digits">8:31</tspan>', 900, 540, 270, { fill: YELLOW, edge: 44 })}</g>`;
const seven = () => `<g id="seven"><g id="spin7">${rays(800, 450, NIGHT, '#3a3488')}</g><g id="ring">${big('7:00', 0, 100, 330, { fill: YELLOW, edge: 48 })}</g></g>
    <circle id="iris" cx="800" cy="450" r="1400" fill="none" stroke="${INK}" stroke-width="900"/>`;

function draw(t, s) {
  const el = (id) => s.find(`#${id}`), move = (id, v) => el(id).setAttribute('transform', v);
  const show = (id, on) => { el(id).style.display = on ? '' : 'none'; };
  // While it rewinds, the earlier shots play again backwards under the tape lines.
  const back = t >= REWIND && t < SEVEN, at = back ? mix(FACE - 0.3, 0.3, part(t, REWIND, SEVEN)) : t;
  show('hall', at < CLASS); show('class', at >= CLASS && at < FACE); show('face', !back && t >= FACE && t < REWIND); show('tape', back); show('seven', t >= SEVEN);
  let camera = [800, 450, 1], shake = 0;

  if (at < CLASS) {
    const d = travelled(at), stop = part(at, SKID, CLASS - 0.1), p = at * 17;
    move('lockers', `translate(${-(d % 360)} 0)`); move('tiles', `translate(${-(d % 360)} 0)`); move('passing', `translate(${-d} 0)`); move('close-by', `translate(${-d * 1.5 + 300} 0)`);
    move('wind', `translate(${-((at * 2600) % 900) + 300} 0)`); show('wind', !stop);
    const x = mix(-220, 640, smooth(part(at, 0, 0.7))) + stop * 330, run = running(p);
    const skid = { legs: [[0.75, 0.5], [1.15, 0.75]], arms: [[-1.5 + sin(at * 40) * 0.25, -2], [1.6 + sin(at * 37) * 0.25, 2.1]] };
    pose(el('you'), { x, y: 850 - (stop ? 0 : Math.abs(sin(p)) * 34), k: 0.92, lean: stop ? mix(12, -20, smooth(min(1, stop * 3))) : 11, ...(stop ? skid : run), head: stop ? 8 : sin(p) * 4, gaze: 20, bag: stop ? -34 : sin(p) * 16, bite: !stop });
    show('flying', stop > 0); move('flying', `translate(${x + 90 + stop * 560} ${330 - sin(stop * PI) * 210 + stop * 330}) rotate(${stop * 620})`);
    show('dust', stop > 0); [...el('dust').children].forEach((c, i) => { c.setAttribute('cx', x + 60 - stop * (130 + i * 95)); c.setAttribute('cy', 850 - i * 14 - stop * 40); c.style.opacity = 1 - stop; });
    camera = [800 + sin(p * 0.5) * 8, 450 + (stop ? 0 : sin(p) * 7), 1.03 + stop * 0.05];
  } else if (at < FACE) {
    const u = at - CLASS, open = min(1, u / 0.13), wobble = u > 0.13 ? sin((u - 0.13) * 26) * Math.exp(-(u - 0.13) * 6) * 0.35 : 0;
    const w = 330 * (1 - open * 1.36 - wobble * 0.5), skew = open * (60 - wobble * 60); // the door swings towards us on its right edge
    el('leaf').firstElementChild.setAttribute('d', `M${1460 - w} ${170 - skew} L1460 170 V730 L${1460 - w} ${730 + skew} Z`);
    el('leaf').lastElementChild.setAttribute('cx', 1460 - w * 0.88);
    const inside = smooth(part(u, 0.08, 0.6)), pant = sin(u * 13), step = running(u * 17), still = u > 0.6;
    pose(el('late'), { x: mix(1330, 1170, inside), y: 800 + (still ? pant * 3 : 0), k: 0.74, flip: -1, lean: still ? 9 + pant * 1.5 : 16,
      legs: still ? [[-0.12, -0.2], [0.24, 0.1]] : step.legs, arms: still ? [[0.35 + pant * 0.05, 0.1], [0.5 + pant * 0.05, 0.2]] : step.arms, head: still ? pant * 3 - 4 : 0, gaze: 14 * (1 - part(u, 1.1, 1.3)), bag: still ? pant * 2 : 14 });
    // One by one, everybody turns around.
    s.svg.querySelectorAll('.kid').forEach((kid, i) => {
      const k = smooth(part(u, 0.55 + (2 - i) * 0.16, 0.72 + (2 - i) * 0.16));
      kid.querySelectorAll('.head').forEach((h) => h.setAttribute('transform', `rotate(${mix(-5, 7, k)} 200 190) translate(0 ${-sin(k * PI) * 16})`));
      kid.querySelectorAll('.gaze').forEach((g) => g.setAttribute('transform', `translate(${mix(-16, 22, k)} 0)`));
    });
    [...el('papers').children].forEach((c, i) => c.setAttribute('transform', `translate(${1080 - u * (190 + i * 95)} ${430 - sin(min(PI, u * 1.9)) * (190 + i * 34) + u * u * (62 + i * 14)}) rotate(${u * (150 + i * 70)})`));
    move('second', `rotate(${Math.floor(u * 4) * 6} 1000 200)`);
    shake = 26 * Math.exp(-u * 7);
    const near = smooth(part(u, 1.25, 2.2));
    camera = [mix(800, 1165, near), mix(450, 345, near), mix(1.02, 2.5, near)];
  } else if (t < REWIND) {
    const u = t - FACE, hit = part(u, 0.55, 0.68);
    move('spin', `rotate(${u * 14} 800 450) translate(-800 -450) scale(2)`);
    s.svg.querySelectorAll('#bust .gaze').forEach((g) => g.setAttribute('transform', `translate(${u < 0.22 ? -17 : u < 0.46 ? 17 : 0} 0)`));
    s.svg.querySelectorAll('#bust .head').forEach((h) => h.setAttribute('transform', `rotate(${hit ? 6 + sin(u * 30) * 1.5 : sin(u * 16) * 4} 200 190)`));
    move('bust', `translate(0 ${hit ? 70 : 0})`);
    show('ugh', hit > 0); move('ugh', `translate(800 215) rotate(-5) scale(${mix(3.2, 1, hit) + sin(u * 22) * 0.012})`);
    shake = u > 0.68 ? 24 * Math.exp(-(u - 0.68) * 8) : 0;
    camera = [800, 450, 1.02 + u * 0.05];
  }
  if (back) {
    const k = smooth(part(t, REWIND, SEVEN)), clock = Math.round(mix(511, 420, k));
    el('digits').textContent = `${Math.floor(clock / 60)}:${String(clock % 60).padStart(2, '0')}`;
    move('scan', `translate(0 ${-((t * 1300) % 230)})`); move('arrows', `translate(${-((t * 300) % 60)} 0)`);
    shake = 7;
  }
  if (t >= SEVEN) {
    const u = t - SEVEN;
    move('spin7', `rotate(${-u * 12} 800 450) translate(-800 -450) scale(2)`);
    move('ring', `translate(${800 + sin(u * 70) * 9} 450) rotate(${sin(u * 60) * 5}) scale(${1 + 0.35 * Math.exp(-u * 9)})`);
  }
  el('iris').setAttribute('r', mix(1400, 450, smooth(part(t, END - 0.38, END - 0.02))));
  const [cx, cy, k] = camera, sx = sin(t * 91) * shake, sy = cos(t * 77) * shake;
  move('shot', `translate(${800 + sx} ${450 + sy}) scale(${k}) translate(${-cx} ${-cy})`);
}

/** You, running late: the hall, the door, everyone staring, and back to 7:00. A tap jumps to the next shot. */
export function introFilm() {
  let t = 0;
  const cues = [...Array.from({ length: 9 }, (_, i) => [0.1 + i * 0.185, 'step']), [SKID, 'toss'], [CLASS, 'knock'], [CLASS + 0.05, 'door'], [FACE + 0.55, 'bad'], [REWIND, 'rewind'], [SEVEN, 'alarm']];
  return scene(`<g class="btn" data-do="next"><rect width="1600" height="900" fill="${INK}"/><g id="shot">${hall()}${classroom()}${face()}</g>${tape()}${seven()}</g>${skip()}`, {
    label: 'You run down the school hall and burst into class. Everyone turns to look. Ugh. Then it rewinds to 7:00.',
    className: 'film',
    setup(s) { draw(t, s); },
    tick(dt, s) {
      const before = t;
      t += dt;
      for (const [when, sound] of cues) if (when >= before && when < t) play(sound);
      if (t >= END) { s.done('next'); return; }
      draw(t, s);
    },
    on: { next(_, s) { t = CUTS.find((c) => c > t + 0.05) ?? END; if (t >= END) s.done('next'); } },
  });
}
