import { INK } from '../art/people.js';
import { mirrorFace } from '../art/face.js';
import { button, YELLOW } from '../art/kit.js';
import { handShake, linerEven } from '../rules.js';
import { scene, say, svgPoint } from '../ui.js';
import { play } from '../sound.js';

// The line to trace on the right eye, in the face's own space. The left eye is its mirror image.
const PATH = Array.from({ length: 21 }, (_, i) => {
  const t = i / 20, u = 1 - t;
  return t < 0.78 ? (() => { const k = t / 0.78, v = 1 - k; return [515 + (v * v * -92 + 2 * v * k * -10 + k * k * 92), 300 + (v * v * 10 + 2 * v * k * -74 + k * k * -6)]; })()
    : [515 + 92 + (0.22 - u) / 0.22 * 62, 300 - 6 - (0.22 - u) / 0.22 * 50];
});
const mirror = ([x, y]) => [800 - x, y];
const STEADY = 15; // how far off the dots you can be, on average, before anyone can tell
// Distance from a point to a piece of the line, so a quick stroke counts as much as a slow one
const toLine = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy);
};
const poly = (pts) => pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

/** Trace a wing on each side. A tired hand shakes a little. Then leave it, even it up, or wipe it off. */
export async function eyeliner(m, game) {
  const strokes = [[], []], err = [null, null], width = [13, 13];
  let side = 0, pen = null, target = null, t = 0;
  const guide = () => (side ? PATH : PATH.map(mirror));
  const finished = () => err[0] !== null && err[1] !== null;
  const art = () => `<svg width="1600" height="900" viewBox="0 70 800 450" id="face">${mirrorFace('', '')}
      ${finished() ? '' : `<polyline points="${poly(guide())}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13"/><circle class="pulse" cx="${guide()[0][0]}" cy="${guide()[0][1]}" r="13" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>`}
      ${strokes.map((s, i) => `<polyline id="s${i}" points="${poly(s)}" fill="none" stroke="${INK}" stroke-width="${width[i]}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
      <g id="pen" opacity="0"><path d="M0 0 L16 -10 L150 60 L132 90 L8 14 Z" fill="${INK}"/><path d="M60 14 L150 60 L132 90 L44 40 Z" fill="#7a3df0" stroke="${INK}" stroke-width="4"/></g></svg>
    ${finished() ? (linerEven(m) ? button('Looks good', 'done', 800, 810, 340, { fill: YELLOW }) : button('Even it up', 'even', 440, 810, 340, { fill: YELLOW }) + button('Leave it', 'done', 1180, 810, 300))
      + (linerEven(m) ? button('Wipe it off', 'wipe', 1210, 810, 320) : button('Wipe it off', 'wipe', 820, 810, 340)) : button('Never mind', 'wipe', 1400, 820, 310, { size: 40 })}`;

  const judge = () => {
    const g = guide(), s = strokes[side];
    const off = g.reduce((sum, p) => sum + Math.min(...s.map((q, i) => toLine(p, s[Math.max(0, i - 1)], q))), 0) / g.length;
    err[side] = off;
    m.liner[side] = off < STEADY ? 'clean' : 'wild';
    play(off < STEADY ? 'good' : 'bad');
    say(off < STEADY ? 'Ooh. Steady.' : 'That is… bigger than the other one.', 2);
    side = err[0] === null ? 0 : 1;
  };
  const result = await scene(art, {
    label: 'Eyeliner',
    setup(s) {
      say('Hold and trace the dots on each side.', 4);
      const at = (e) => { const [x, y] = svgPoint(s.svg, e); return [x / 2, y / 2 + 70]; };
      s.svg.addEventListener('pointerdown', (e) => {
        if (finished() || e.target.closest('[data-do]')) return;
        target = at(e);
        if (Math.hypot(target[0] - guide()[0][0], target[1] - guide()[0][1]) > 60) { say('Start at the yellow dot.', 1.6); return; }
        pen = side;
        strokes[side] = [];
      });
      s.svg.addEventListener('pointermove', (e) => { target = at(e); });
      const lift = () => {
        if (pen === null) return;
        const enough = strokes[pen].length > 8 && Math.abs(strokes[pen].at(-1)[0] - strokes[pen][0][0]) > 90;
        pen = null;
        if (enough) judge(); else { strokes[side] = []; say('Trace all the way out to the wing.', 1.8); }
        s.draw();
      };
      s.svg.addEventListener('pointerup', lift);
      s.svg.addEventListener('pointerleave', lift);
      s.svg.addEventListener('pointercancel', lift);
    },
    tick(dt, s) {
      game.time(dt, 'liner');
      if (!target || finished()) return;
      t += dt * 0.5; // slow wobble, not a tremor
      const shake = handShake(m);
      const tip = [target[0] + (Math.sin(t * 17) + Math.sin(t * 29 + 1)) * shake / 2, target[1] + (Math.cos(t * 21) + Math.sin(t * 37)) * shake / 2];
      const el = s.find('#pen');
      el.setAttribute('opacity', 1);
      el.setAttribute('transform', `translate(${tip[0]} ${tip[1]}) scale(${side ? 1 : -1} 1)`);
      if (pen === null) return;
      strokes[pen].push(tip);
      s.find(`#s${pen}`).setAttribute('points', poly(strokes[pen]));
    },
    on: {
      even(_, s) {
        // Redo whichever side is worse, a little thicker each time. Everyone knows how this goes.
        side = err[0] > err[1] ? 0 : 1;
        err[side] = null; strokes[side] = []; width[side] += 3; target = null;
        play('click');
        say('Just a tiny bit more…', 2);
        s.draw();
      },
    },
  });
  if (result === 'wipe') { if (err[0] !== null || err[1] !== null) game.spend('liner', 1); m.liner = ['none', 'none']; }
}
