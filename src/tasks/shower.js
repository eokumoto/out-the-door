import { person, line, INK, S } from '../art/people.js';
import { box, bubble, button, flat, text, YELLOW } from '../art/kit.js';
import { clamp } from '../rules.js';
import { scene, say, svgPoint } from '../ui.js';
import { play } from '../sound.js';

const SECONDS = 10, COMFY = 0.15, BAR = { x: 960, w: 540, y: 560 };
const SUDS = [[300, 190, 62], [390, 130, 74], [490, 150, 66], [560, 220, 52], [250, 290, 44], [590, 320, 42], [330, 560, 54], [500, 600, 60], [410, 680, 50]];

/** Keep the water warm while the soap rinses off. It only rinses while the water is bearable. */
export async function shower(m, game) {
  let knob = 0.5, off = 0.3, to = 0.3, change = 2, clean = m.shower * SECONDS, feel = '', dragging = false, drops = 0;
  const look = () => person({ ...game.look(), top: 'tank', bedhead: false, mood: feel === 'ok' ? 'calm' : 'stressed' });
  const art = () => `${flat(0, 0, 1600, 900, 'var(--tile)')}${Array.from({ length: 14 }, (_, i) => line(`M${i * 120} 0 V900`, 'var(--tileB)', 5)).join('')}${Array.from({ length: 8 }, (_, i) => line(`M0 ${i * 120} H1600`, 'var(--tileB)', 5)).join('')}
    ${line('M60 0 V70 H380', '#cfd3e6', 26)}${box(300, 62, 250, 40, '#cfd3e6', 20)}
    <svg id="me" x="150" y="130" width="540" height="810" viewBox="72 0 256 384">${look()}</svg><g id="water"></g>
    <g id="suds">${SUDS.map(([x, y, r]) => `<circle cx="${x}" cy="${y + 60}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="6"/>`).join('')}</g>
    ${box(-20, 780, 860, 160, '#fff', 40)}<g id="feel"></g>
    ${text('Cold', BAR.x, BAR.y - 40, 36, { anchor: 'start' })}${text('Hot', BAR.x + BAR.w, BAR.y - 40, 36, { anchor: 'end' })}
    <linearGradient id="heat"><stop offset=".12" stop-color="#4aa8ff"/><stop offset=".36" stop-color="#7be0a8"/><stop offset=".64" stop-color="#7be0a8"/><stop offset=".88" stop-color="#f0322b"/></linearGradient>
    <rect x="${BAR.x}" y="${BAR.y}" width="${BAR.w}" height="56" rx="28" fill="url(#heat)" ${S}/><g id="needle">${line(`M0 ${BAR.y - 20} V${BAR.y + 76}`, INK, 20)}${line(`M0 ${BAR.y - 16} V${BAR.y + 72}`, '#fff', 8)}</g>
    ${line(`M${BAR.x} 700 H${BAR.x + BAR.w}`, INK, 12)}<g id="knob"><circle cy="700" r="50" fill="${YELLOW}" ${S}/>${line('M-18 700 h36 M-18 700 l10 -10 M-18 700 l10 10 M18 700 l-10 -10 M18 700 l-10 10', INK, 7)}</g>
    <g id="stop">${button(m.shower ? 'Good enough' : 'Skip it', 'done', 1400, 830, 320, { size: 40 })}</g>`;
  await scene(art, {
    label: 'Shower. Drag the tap to keep the water warm.',
    setup(s) {
      say('Drag the tap. Keep the water warm.', 4);
      const turn = (e) => { if (dragging) knob = clamp((svgPoint(s.svg, e)[0] - BAR.x) / BAR.w, 0, 1); };
      s.svg.addEventListener('pointerdown', (e) => { if (svgPoint(s.svg, e)[0] > 860) { dragging = true; turn(e); } });
      s.svg.addEventListener('pointermove', turn);
      for (const stop of ['pointerup', 'pointercancel']) s.svg.addEventListener(stop, () => { dragging = false; });
    },
    tick(dt, s) {
      game.time(dt, 'shower');
      change -= dt;
      if (change <= 0) { change = 2.2 + Math.random() * 1.6; to = (to > 0 ? -1 : 1) * (0.12 + Math.random() * 0.3); }
      off += clamp(to - off, -dt * 0.4, dt * 0.4);
      const warm = clamp(knob + off, 0, 1), now = warm < 0.5 - COMFY ? 'cold' : warm > 0.5 + COMFY ? 'hot' : 'ok';
      if (now !== feel) {
        feel = now;
        s.find('#me').innerHTML = look();
        s.find('#feel').innerHTML = now === 'ok' ? '' : bubble(now === 'cold' ? 'COLD COLD COLD' : 'HOT HOT HOT', 1080, 250, 500, 50);
        if (now !== 'ok') play('bad');
      }
      if (now === 'ok') clean += dt;
      drops += dt * 900;
      s.find('#water').innerHTML = Array.from({ length: 18 }, (_, i) => { const y = 110 + (drops + i * 137) % 640; return line(`M${312 + (i * 53) % 226} ${y} v44`, { cold: '#4aa8ff', ok: '#d9f1ff', hot: '#ff8a80' }[now], 9); }).join('');
      s.find('#needle').setAttribute('transform', `translate(${BAR.x + 14 + warm * (BAR.w - 28)} 0)`);
      s.find('#knob').setAttribute('transform', `translate(${BAR.x + knob * BAR.w} 0)`);
      [...s.find('#suds').children].forEach((c, i) => c.setAttribute('opacity', clamp((i + 1) - (clean / SECONDS) * SUDS.length, 0, 1)));
      if (clean > 1 && !m.shower) { m.shower = 0.1; s.find('#stop').innerHTML = button('Good enough', 'done', 1400, 830, 320, { size: 40 }); }
      if (clean >= SECONDS) { play('good'); s.done('clean'); }
    },
  });
  m.shower = clamp(clean / SECONDS, 0, 1);
  if (m.shower >= 1) say('A brand new person.');
}
