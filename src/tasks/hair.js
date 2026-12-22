import { person, line, HAIR, INK } from '../art/people.js';
import { box, button, flat, YELLOW } from '../art/kit.js';
import { DONE } from '../rules.js';
import { scene, say, svgPoint } from '../ui.js';
import { play } from '../sound.js';

const KNOTS = [[590, 190], [700, 120], [830, 110], [950, 150], [1030, 250], [560, 320], [1050, 370]];
const SCRIBBLE = 'M-34 6 q10 -34 30 -14 q22 24 -4 30 q-30 2 -14 -26 q24 -30 46 0 q14 26 -18 24';

/** Pull the brush through every knot. Stop halfway and one side stays exactly as you slept on it. */
export async function hair(m, game) {
  const left = KNOTS.map(() => 1 - m.hair); // carry on where you stopped
  let last = null, begun = m.hair > 0, look = '';
  const stage = () => { const done = 1 - left.reduce((a, b) => a + Math.max(0, b), 0) / left.length; return done >= DONE ? 'neat' : done > 0.4 ? 'half' : 'mess'; };
  const head = () => `<svg x="350" y="-40" width="900" height="1130" viewBox="72 -30 256 321">${person({ ...game.look(), bedhead: { neat: false, half: 'half', mess: true }[stage()] })}</svg>`;
  const art = () => `${flat(0, 0, 1600, 900, 'var(--tile)')}${box(250, -60, 1100, 1100, 'var(--glass)', 60)}<g id="head">${head()}</g>
    ${KNOTS.map(([x, y], i) => `<g id="k${i}" opacity="${left[i]}" transform="translate(${x} ${y}) scale(1.3)">${line(SCRIBBLE, INK, 15)}${line(SCRIBBLE, HAIR, 7)}</g>`).join('')}
    <g id="brush"><g transform="rotate(24)">${box(-34, -90, 68, 180, '#7a3df0', 30)}${box(-15, 80, 30, 190, '#7a3df0', 14)}${[-60, -30, 0, 30, 60].map((y) => line(`M-34 ${y} h-26`, INK, 6)).join('')}</g></g>
    <g id="stop">${button(begun ? 'Good enough' : 'Skip it', 'done', 1400, 800, 320, { size: 40 })}</g>`;
  await scene(art, {
    label: 'Brushing hair',
    setup(s) {
      say('Brush through the knots.', 3);
      const move = (e) => {
        const [x, y] = svgPoint(s.svg, e);
        s.find('#brush').setAttribute('transform', `translate(${x + 40} ${y})`);
        if (last) {
          const far = Math.min(70, Math.hypot(x - last[0], y - last[1]));
          KNOTS.forEach(([kx, ky], i) => {
            if (left[i] <= 0 || Math.hypot(x - kx, y - ky) > 85) return;
            left[i] -= far / 620;
            s.find(`#k${i}`).setAttribute('opacity', Math.max(0, left[i]));
            if (left[i] <= 0) play('pop');
            if (!begun) { begun = true; s.find('#stop').innerHTML = button('Good enough', 'done', 1400, 800, 320, { fill: YELLOW, size: 40 }); }
          });
          if (stage() !== look) { look = stage(); s.find('#head').innerHTML = head(); }
        }
        last = [x, y];
        if (left.every((k) => k <= 0)) { play('good'); s.done('neat'); }
      };
      s.svg.addEventListener('pointermove', move);
      s.svg.addEventListener('pointerdown', (e) => { last = null; move(e); });
    },
    tick(dt) { game.time(dt, 'hair'); },
  });
  m.hair = Math.max(m.hair, 1 - left.reduce((a, b) => a + Math.max(0, b), 0) / left.length);
}
