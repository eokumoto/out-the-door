import { INK } from '../art/people.js';
import { CHEEKS, MOUTH, mirrorFace } from '../art/face.js';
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
const STEADY = 26; // how far off the dots you can be, on average. A normal wobble or stopping a bit early is fine.
const PLENTY = 1.2, TOO_MUCH = 2; // blush: you get a warning first, and a long way to go after it
// Distance from a point to a piece of the line, so a quick stroke counts as much as a slow one
const toLine = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy);
};
const poly = (pts) => pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

/** Blush and lipstick are quick, eyeliner is not. Any of it can be skipped. */
export async function makeup(m, game) {
  if (await colour(m, game) === 'enough') return;
  await eyeliner(m, game);
}

// Rub blush on both cheeks and lipstick on the lips. Blush keeps getting stronger, so know when to stop.
async function colour(m, game) {
  const cheeks = [m.blush, m.blush];
  let lips = m.lips ? 1 : 0, last = null, buzz = 0;
  const kind = () => { const most = Math.max(...cheeks); return most >= TOO_MUCH ? 2 : most > 0.4 ? 1 : 0; };
  const worn = () => lips > 0 || Math.max(...cheeks) > 0;
  const result = await scene(() => `<svg class="wide" width="1600" height="900" viewBox="0 150 800 450">${mirrorFace({ blush: cheeks, lips })}
      <g id="puff" opacity="0" pointer-events="none"><path d="M10 -10 L120 -110 L140 -88 L34 14 Z" fill="#7a3df0" stroke="${INK}" stroke-width="5"/><circle r="28" fill="#ffd1e4" stroke="${INK}" stroke-width="5"/></g>
      <g id="stick2" opacity="0" pointer-events="none"><path d="M-9 0 L9 -10 V24 H-9 Z" fill="#e0245e" stroke="${INK}" stroke-width="4"/><rect x="-14" y="24" width="28" height="60" rx="4" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/></g></svg>
    <g id="wipe" ${worn() ? '' : 'display="none"'}>${button('Wipe it off', 'wipe', 715, 830, 290, { size: 40, h: 86 })}</g>${button('That’s enough', 'enough', 1050, 830, 330, { size: 40, h: 86 })}${button('Eyeliner', 'next', 1400, 830, 310, { fill: YELLOW, size: 46, h: 86 })}`, {
    label: 'Makeup. Rub on blush and lipstick.',
    setup(s) {
      say('Rub the cheeks and lips. Then eyeliner.');
      const rub = (e) => {
        const [px, py] = svgPoint(s.svg, e), x = px / 2, y = py / 2 + 150, mouth = Math.hypot(x - MOUTH[0], (y - MOUTH[1]) * 1.6) < 90;
        for (const [id, on] of [['#puff', !mouth], ['#stick2', mouth]]) { s.find(id).setAttribute('opacity', on ? 1 : 0); s.find(id).setAttribute('transform', `translate(${x} ${y})`); }
        const far = last ? Math.min(40, Math.hypot(x - last[0], y - last[1])) : 0;
        last = [x, y];
        if (mouth) { lips = Math.min(1, lips + far / 420); s.find('#lips').setAttribute('opacity', lips); }
        const i = CHEEKS.findIndex(([cx, cy]) => Math.hypot(x - cx, y - cy) < 80);
        if (i >= 0) {
          const was = cheeks[i];
          cheeks[i] = Math.min(TOO_MUCH, was + far / (was < 1 ? 700 : 4000));
          const c = s.svg.querySelectorAll('.blush')[i];
          c.setAttribute('opacity', Math.min(1, cheeks[i] * 0.6)); c.setAttribute('r', 64 + cheeks[i] * 14);
          if (was < PLENTY && cheeks[i] >= PLENTY) say('Cute! That’s plenty of blush.', 2.4);
          if (was < TOO_MUCH && cheeks[i] === TOO_MUCH) say('Okay, that’s a lot of blush.', 2.4);
        }
        if (worn()) s.find('#wipe').removeAttribute('display');
        buzz += mouth || i >= 0 ? far : 0;
        if (buzz > 90) { buzz = 0; play('scrub'); }
      };
      s.svg.addEventListener('pointermove', rub);
      s.svg.addEventListener('pointerdown', (e) => { last = null; rub(e); });
    },
    tick(dt) { game.time(dt, 'liner'); },
    on: { wipe(_, s) { cheeks.fill(0); lips = 0; last = null; play('toss'); s.draw(); } },
  });
  m.blush = kind();
  m.lips = lips > 0.5;
  return result;
}

/** Trace a wing on each side. A tired hand shakes a little. Then leave it, even it up, or wipe it off. */
async function eyeliner(m, game) {
  // Coming back shows the lines you drew before
  const { strokes, err, width } = m.drawn ?? { strokes: [[], []], err: [null, null], width: [13, 13] };
  let side = 0, pen = null, target = null, t = 0;
  const guide = () => (side ? PATH : PATH.map(mirror));
  const finished = () => err[0] !== null && err[1] !== null;
  const art = () => `<svg class="wide" width="1600" height="900" viewBox="0 70 800 450" id="face">${mirrorFace({ blush: [m.blush, m.blush], lips: m.lips ? 1 : 0 })}
      ${finished() ? '' : `<polyline points="${poly(guide())}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13"/><circle class="pulse" cx="${guide()[0][0]}" cy="${guide()[0][1]}" r="13" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>`}
      ${strokes.map((s, i) => `<polyline id="s${i}" points="${poly(s)}" fill="none" stroke="${INK}" stroke-width="${width[i]}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
      <g id="pen" opacity="0"><path d="M0 0 L16 -10 L150 60 L132 90 L8 14 Z" fill="${INK}"/><path d="M60 14 L150 60 L132 90 L44 40 Z" fill="#7a3df0" stroke="${INK}" stroke-width="4"/></g></svg>
    ${finished() ? (linerEven(m) ? button('Looks good', 'done', 800, 810, 340, { fill: YELLOW }) : button('Even it up', 'even', 440, 810, 340, { fill: YELLOW }) + button('Leave it', 'done', 1180, 810, 300))
      + (linerEven(m) ? button('Wipe it off', 'wipe', 1210, 810, 320) : button('Wipe it off', 'wipe', 820, 810, 340)) : button('No eyeliner', 'none', 1400, 820, 310, { size: 40 }) + (err.some((e) => e !== null) ? button('Wipe it off', 'wipe', 1070, 820, 290, { size: 40 }) : '')}`;

  const judge = () => {
    const g = guide(), s = strokes[side];
    // Both ways round: is every dot near your line, and does your line stay near the dots?
    const apart = (from, to) => from.reduce((sum, p) => sum + Math.min(...to.map((q, i) => toLine(p, to[Math.max(0, i - 1)], q))), 0) / from.length;
    const off = Math.max(apart(g, s), apart(s, g));
    err[side] = off;
    m.liner[side] = off < STEADY ? 'clean' : 'wild';
    play('good');
    const other = m.liner[1 - side], both = err[1 - side] !== null;
    say(both && other !== m.liner[side] ? 'Hm. They don’t match.' : off < STEADY ? (both ? 'Ooh. That looks good.' : 'Ooh. Steady.') : 'Bold. I like it.', 2);
    side = err[0] === null ? 0 : 1;
  };
  const result = await scene(art, {
    label: 'Eyeliner',
    setup(s) {
      if (!finished()) say('Hold and trace the dots on each side.');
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
      // Clears the drawing and lets you start over.
      wipe(_, s) {
        for (const i of [0, 1]) { strokes[i] = []; err[i] = null; width[i] = 13; }
        m.liner = ['none', 'none'];
        side = 0; target = null;
        play('toss');
        say('All clean. Start over.', 2);
        s.draw();
      },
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
  if (result === 'none') m.liner = ['none', 'none'];
  m.drawn = result === 'done' ? { strokes: strokes.map((s) => s.map((p) => p.map(Math.round))), err, width } : null;
}
