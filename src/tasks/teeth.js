import { shape, line, INK, S } from '../art/people.js';
import { box, button, flat, YELLOW } from '../art/kit.js';
import { scene, say, svgPoint } from '../ui.js';
import { play } from '../sound.js';

const TEETH = Array.from({ length: 8 }, (_, i) => ({ x: 516 + i * 71, top: 372 + Math.abs(i - 3.5) * 5 }));

/** Scrub the gunk off eight teeth. Stopping early is allowed. People will know. */
export async function teeth(m, game) {
  const dirt = TEETH.map(() => 1 - m.teeth); // carry on where you stopped
  let last = null, buzz = 0, begun = m.teeth > 0;
  const art = () => `${flat(0, 0, 1600, 900, 'var(--tile)')}${shape('M290 1300 Q210 -260 800 -280 Q1390 -260 1310 1300 Z', 'var(--skin, #e9ac82)')}${line('M776 214 Q764 268 826 264', INK, 9)}
    ${shape('M470 360 Q800 290 1130 360 Q1150 660 800 690 Q450 660 470 360 Z', '#7a1f35')}<path d="M640 636 Q800 540 960 636 Q880 684 800 684 Q700 684 640 636 Z" fill="#ff8a9a"/>
    ${TEETH.map((t, i) => `<rect x="${t.x}" y="${t.top}" width="68" height="112" rx="16" fill="#fff" ${S}/><g id="d${i}" opacity="${dirt[i]}"><path d="M${t.x + 8} ${t.top + 34} q14 -24 28 0 q14 22 26 -6 v64 q-20 22 -30 4 q-14 -14 -24 6 Z" fill="#b8c94a"/><circle cx="${t.x + 46}" cy="${t.top + 84}" r="9" fill="#5f8a3a"/></g>`).join('')}
    <g id="foam"></g><g id="brush"><g transform="rotate(-14)">${box(-20, -26, 1100, 56, '#ff6f91', 26)}${box(-10, -78, 180, 54, '#fff', 10)}</g></g>
    <g id="stop">${button(begun ? 'Good enough' : 'Skip it', 'done', 1400, 800, 320, { size: 40 })}</g>`;
  await scene(art, {
    label: 'Brushing teeth',
    setup(s) {
      say('Scrub back and forth until they’re clean.', 4);
      const move = (e) => {
        const [x, y] = svgPoint(s.svg, e);
        s.find('#brush').setAttribute('transform', `translate(${x - 80} ${y + 40})`);
        if (last && y > 320 && y < 560) {
          const far = Math.min(60, Math.hypot(x - last[0], y - last[1]));
          TEETH.forEach((t, i) => {
            if (Math.abs(x - t.x - 34) > 95 || dirt[i] <= 0) return;
            dirt[i] -= far / 900;
            if (!begun) { begun = true; s.find('#stop').innerHTML = button('Good enough', 'done', 1400, 800, 320, { size: 40 }); }
            s.find(`#d${i}`).setAttribute('opacity', Math.max(0, dirt[i]));
          });
          buzz += far;
          if (buzz > 120) {
            buzz = 0;
            play('scrub');
            const f = s.find('#foam');
            if (f.childElementCount < 60) f.insertAdjacentHTML('beforeend', `<circle cx="${x + Math.random() * 90 - 45}" cy="${y + 20 + Math.random() * 60}" r="${10 + Math.random() * 20}" fill="#fff" stroke="${INK}" stroke-width="5"/>`);
          }
        }
        last = [x, y];
        if (dirt.every((d) => d < 0.12)) { play('good'); s.done('clean'); }
      };
      s.svg.addEventListener('pointermove', move);
      s.svg.addEventListener('pointerdown', (e) => { last = null; move(e); });
    },
    tick(dt) { game.time(dt, 'teeth'); },
  });
  m.teeth = Math.max(m.teeth, 1 - dirt.reduce((a, b) => a + Math.max(0, b), 0) / dirt.length);
  if (m.teeth > 0.88) m.teeth = 1;
}
