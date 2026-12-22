import { S } from '../art/people.js';
import { STYLES } from '../art/socks.js';
import { button, flat, sockAt, text, YELLOW } from '../art/kit.js';
import { isTouch, pick, scene, say, shuffle, svgPoint } from '../ui.js';
import { play } from '../sound.js';

const FEET = [{ x: 1410, y: 210 }, { x: 1410, y: 530 }];
const MID = { x: 610, y: 500 };

/** A deep pile with exactly two of every style. The first is near the top, its twin is buried far away. */
export async function socks(m, game) {
  const before = [...m.socks], mine = new Set(before), others = shuffle(STYLES.filter((id) => !mine.has(id)));
  const styles = shuffle([...mine, ...others].slice(0, m.prep.includes('socks') ? 9 : STYLES.length)), size = styles.length;
  const buried = shuffle(styles), angleOf = {};
  const lay = (id, i, top) => {
    // Twins start on opposite sides of the pile, turned different ways.
    const angle = top ? (angleOf[id] = Math.random() * 6.283) : (angleOf[id] ?? Math.random() * 6.283) + Math.PI + (Math.random() - 0.5) * 1.6;
    const r = (top ? 0.15 : 0.05) + Math.sqrt(Math.random()) * (top ? 0.85 : 0.62);
    return { id, x: MID.x + Math.cos(angle) * 430 * r, y: MID.y + Math.sin(angle) * 270 * r, turn: Math.random() * 360 };
  };
  const upper = styles.map((id, i) => lay(id, i, true));
  const pile = [...buried.map((id, i) => lay(id, i, false)), ...upper]; // drawn in order, so the first are at the bottom
  // What you already have on stays on your feet, so coming back here never costs you a pair.
  const worn = [null, null];
  before.forEach((id, foot) => { const i = pile.findLastIndex((p, k) => p.id === id && !worn.includes(k)); worn[foot] = i; Object.assign(pile[i], { x: FEET[foot].x, y: FEET[foot].y }); });
  let drag = null;
  const art = () => `${flat(0, 0, 1600, 900, 'var(--floor)')}<ellipse cx="610" cy="500" rx="640" ry="400" fill="var(--floorB)"/>${flat(1220, 0, 380, 900, 'var(--wall)')}
    ${FEET.map((f, i) => `<circle cx="${f.x}" cy="${f.y}" r="142" fill="#fff" opacity=".5"/><circle cx="${f.x}" cy="${f.y}" r="142" fill="none" ${S} stroke-dasharray="4 20"/>${text(i ? 'Right foot' : 'Left foot', f.x, f.y + 10, 30)}`).join('')}
    <g id="pile">${pile.map((p, i) => `<g class="sock" data-i="${i}">${sockAt(p.id, 0, 0, 1.12, p.turn)}</g>`).join('')}</g>
    ${button(before.length ? 'Keep these' : 'Give up', 'odd', 1410, 800, 300, { fill: YELLOW, size: 42 })}`;
  const result = await scene(art, {
    label: `Sock pile. ${size} styles, two of each. Drag two matching socks onto your feet.`,
    setup(s) {
      say(`Find a pair. ${isTouch() ? 'Tap' : 'Click'} to toss, drag to wear.`, 5);
      const els = [...s.svg.querySelectorAll('.sock')], heap = s.find('#pile');
      const put = (i) => els[i].setAttribute('transform', `translate(${pile[i].x} ${pile[i].y})`);
      pile.forEach((_, i) => put(i));
      worn.forEach((i) => { if (i !== null) heap.append(els[i]); });
      const slide = (i, x, y, after) => {
        const p = pile[i], from = [p.x, p.y], start = performance.now();
        const fly = (now) => {
          const k = Math.min(1, Math.max(0, now - start) / 300);
          p.x = from[0] + (x - from[0]) * k; p.y = from[1] + (y - from[1]) * k - Math.sin(k * Math.PI) * 90;
          put(i);
          if (k < 1) requestAnimationFrame(fly); else after?.();
        };
        requestAnimationFrame(fly);
      };
      // A tossed sock lands at the far edge, under whatever is already there.
      const toss = (i) => {
        const p = pile[i], a = Math.atan2(p.y - MID.y, p.x - MID.x) + Math.PI * (0.6 + Math.random() * 0.8);
        play('toss');
        slide(i, MID.x + Math.cos(a) * 520, MID.y + Math.sin(a) * 330, () => heap.prepend(els[i]));
      };
      s.svg.addEventListener('pointerdown', (e) => {
        const el = e.target.closest('.sock');
        if (!el) return;
        const [x, y] = svgPoint(s.svg, e), i = +el.dataset.i, foot = worn.indexOf(i);
        if (foot >= 0) worn[foot] = null;
        drag = { i, sx: x, sy: y, dx: pile[i].x - x, dy: pile[i].y - y, far: 0 };
        heap.append(el);
      });
      s.svg.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const [x, y] = svgPoint(s.svg, e);
        drag.far = Math.max(drag.far, Math.hypot(x - drag.sx, y - drag.sy));
        pile[drag.i].x = x + drag.dx; pile[drag.i].y = y + drag.dy;
        put(drag.i);
      });
      const drop = () => {
        if (!drag) return;
        const { i, far } = drag, p = pile[i];
        drag = null;
        if (far < 14) { toss(i); return; }
        if (p.x < 1190) return;
        const foot = Math.abs(p.y - FEET[0].y) < Math.abs(p.y - FEET[1].y) ? 0 : 1;
        if (worn[foot] !== null) toss(worn[foot]);
        worn[foot] = i;
        p.x = FEET[foot].x; p.y = FEET[foot].y;
        put(i);
        if (worn[0] === null || worn[1] === null) { play('click'); return; }
        if (pile[worn[0]].id === pile[worn[1]].id) { play('good'); s.done('match'); return; }
        play('bad');
        say(pick(['Not even close.', 'Nope.', 'Those are not friends.']), 1.6);
      };
      s.svg.addEventListener('pointerup', drop);
      s.svg.addEventListener('pointerleave', drop);
      s.svg.addEventListener('pointercancel', drop);
    },
    tick(dt) { game.time(dt, 'socks'); },
  });
  const spare = shuffle(styles), on = worn.map((i, foot) => (i === null ? before[foot] ?? null : pile[i].id));
  if (result === 'match') { m.socks = [on[0], on[0]]; }
  else { const left = on[0] ?? spare[0]; m.socks = [left, on[1] ?? spare.find((id) => id !== left)]; }
}
