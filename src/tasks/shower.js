import { person, line, INK, S } from '../art/people.js';
import { box, button, flat } from '../art/kit.js';
import { scene, say, svgPoint } from '../ui.js';
import { play } from '../sound.js';

// Blobs of soap all over you: [x, y, size]
const SUDS = [[640, 200, 74], [735, 125, 80], [850, 130, 84], [955, 205, 72], [590, 300, 52], [1010, 320, 54], [690, 420, 50], [905, 430, 52], [800, 505, 58],
  [600, 610, 76], [720, 640, 88], [860, 640, 90], [985, 610, 74], [530, 730, 62], [1065, 725, 62], [790, 740, 72]];
const REACH = 95;

/** You're covered in soap. Move the shower head over it until it's all rinsed off. */
export async function shower(m, game) {
  const soap = SUDS.map((_, i) => (i < Math.round(m.shower * SUDS.length) ? 0 : 1));
  let at = [1250, 230], falling = 0, sound = 0, popped = 0;
  const art = () => `${flat(0, 0, 1600, 900, 'var(--tile)')}${Array.from({ length: 14 }, (_, i) => line(`M${i * 120} 0 V900`, 'var(--tileB)', 5)).join('')}${Array.from({ length: 8 }, (_, i) => line(`M0 ${i * 120} H1600`, 'var(--tileB)', 5)).join('')}
    <svg x="500" y="70" width="600" height="900" viewBox="72 0 256 384">${person({ ...game.look(), top: 'tank', bedhead: false, liner: [], blush: 0, lips: false, mood: 'sleepy' })}</svg>
    ${SUDS.map(([x, y, r], i) => `<g class="soap" data-i="${i}" transform="translate(${x} ${y}) scale(${soap[i]})">${[[0, 0, 1], [-0.7, 0.35, 0.6], [0.7, 0.3, 0.62], [0.15, -0.6, 0.6]].map(([a, b, k]) => `<circle cx="${a * r}" cy="${b * r}" r="${r * k}" fill="#fff" stroke="${INK}" stroke-width="6"/>`).join('')}<circle r="${r * 0.92}" fill="#fff"/><path d="M${-r * 0.45} ${-r * 0.2} q${r * 0.1} ${-r * 0.35} ${r * 0.45} ${-r * 0.35}" fill="none" stroke="#a9dcf7" stroke-width="9" stroke-linecap="round"/></g>`).join('')}
    ${box(-20, 800, 1640, 160, '#fff', 40)}
    <g id="head" pointer-events="none"><g id="water"></g><path d="M0 -30 Q120 -150 60 -620" fill="none" stroke="${INK}" stroke-width="30"/><path d="M0 -30 Q120 -150 60 -620" fill="none" stroke="#cfd3e6" stroke-width="16"/><path d="M-82 0 Q-74 -62 0 -62 Q74 -62 82 0 Z" fill="#cfd3e6" ${S}/></g>
    <g id="stop">${button(m.shower ? 'Good enough' : 'Skip it', 'done', 1400, 830, 320, { size: 40 })}</g>`;
  const clean = () => 1 - soap.reduce((a, b) => a + b, 0) / soap.length;
  await scene(art, {
    label: 'Shower. Drag the shower head over the soap to rinse it off.',
    setup(s) {
      say('Rinse off all the soap.', 4);
      const move = (e) => { const [x, y] = svgPoint(s.svg, e); at = [x, y - 90]; };
      s.svg.addEventListener('pointermove', move);
      s.svg.addEventListener('pointerdown', move);
    },
    tick(dt, s) {
      game.time(dt, 'shower');
      falling = (falling + dt * 900) % 60;
      s.find('#head').setAttribute('transform', `translate(${at[0]} ${at[1]})`);
      s.find('#water').innerHTML = [-54, -27, 0, 27, 54].map((x, i) => [0, 1, 2, 3].map((k) => { const y = 14 + k * 60 + (falling + i * 23) % 60; return line(`M${x * (1 + y / 420)} ${y} l${x * 0.05} 28`, '#4aa8ff', 9); }).join('')).join('');
      SUDS.forEach(([x, y], i) => {
        if (soap[i] <= 0 || Math.abs(x - at[0]) > REACH || y < at[1] - 90 || y > at[1] + 270) return;
        soap[i] = Math.max(0, soap[i] - dt * 1.5);
        s.svg.querySelector(`.soap[data-i="${i}"]`).setAttribute('transform', `translate(${x} ${y + (1 - soap[i]) * 40}) scale(${soap[i]})`);
        if (soap[i] === 0) { play('pop'); popped += 1; if (popped === 1) s.find('#stop').innerHTML = button('Good enough', 'done', 1400, 830, 320, { size: 40 }); }
        sound += dt;
      });
      if (sound > 0.12) { sound = 0; play('scrub'); }
      if (clean() === 1) { play('good'); s.done('clean'); }
    },
  });
  m.shower = clean();
  if (m.shower === 1) say('A brand new person.');
}
