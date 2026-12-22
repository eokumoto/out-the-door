import { line, shape, INK, S } from '../art/people.js';
import { box, button, flat, text, YELLOW } from '../art/kit.js';
import { cooked } from '../rules.js';
import { scene, say, svgPoint } from '../ui.js';
import { play } from '../sound.js';

const COLOURS = { raw: '#fbe7b0', good: '#e3a04a', burnt: '#3a2a30' };
const PAN = { x: 760, y: 470 }, STIRS = 6500;
const BUBBLES = Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, r = 36 + Math.sqrt(i) * 38; return [Math.cos(a) * r, Math.sin(a) * r, 8 + (i * 5) % 9]; });

/** One pancake: stir the batter, then watch the pan. You can't hurry it, and you can't look away. */
export async function breakfast(m, game) {
  const sides = [], speed = 0.85 + Math.random() * 0.4; // the stove is never quite the same
  let stage = m.prep.includes('breakfast') ? 'pan' : 'mix', stirred = 0, heat = 0, flip = 0, last = null, warned = false;
  const mixing = () => `${flat(0, 0, 1600, 900, '#fff6dc')}${flat(0, 700, 1600, 200, 'var(--accent)')}
    <circle cx="760" cy="440" r="350" fill="#7cc4ff" ${S}/><circle cx="760" cy="440" r="290" fill="${COLOURS.raw}" ${S}/>
    <g id="lumps">${BUBBLES.map(([x, y, r], i) => `<circle cx="${760 + x * 1.3}" cy="${440 + y * 1.3}" r="${r * 2.1}" fill="${i % 3 ? '#fff' : YELLOW}" stroke="${INK}" stroke-width="5"/>`).join('')}</g>
    <path id="swirl" d="M560 440 a200 200 0 0 1 400 0 a150 150 0 0 1 -300 0 a100 100 0 0 1 200 0" fill="none" stroke="#f1cf83" stroke-width="16" stroke-linecap="round"/>
    <g id="spoon" transform="translate(860 420)">${line('M0 0 L250 -330', INK, 46)}${line('M0 0 L250 -330', '#c98556', 28)}<ellipse rx="56" ry="40" fill="#c98556" ${S}/></g>`;
  const pan = () => `${flat(0, 0, 1600, 900, 'var(--dark)')}${[300, 340].map((r) => `<circle cx="${PAN.x}" cy="${PAN.y}" r="${r + 40}" fill="none" stroke="#ff9f43" stroke-width="14" opacity=".7"/>`).join('')}
    ${box(PAN.x + 280, PAN.y - 42, 600, 84, '#7a4a35', 40)}<circle cx="${PAN.x}" cy="${PAN.y}" r="322" fill="#4b4660" ${S}/><circle cx="${PAN.x}" cy="${PAN.y}" r="276" fill="#3a3550"/>
    <g transform="translate(${PAN.x} ${PAN.y})"><g id="cake"><ellipse id="edge" rx="222" ry="214" ${S}/><ellipse id="top" rx="196" ry="188"/><g id="bubbles">${BUBBLES.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6c57c" stroke="#b98a3c" stroke-width="4" opacity="0"/>`).join('')}</g></g></g>
    <g id="smoke" opacity="0" pointer-events="none"><g class="smoke">${[600, 760, 920].map((x) => line(`M${x} 330 q-40 -60 0 -120 t0 -120`, '#a79cb8', 26)).join('')}</g></g>
    ${sides.length ? button('Put it on a plate', 'flip', 1330, 700, 440, { fill: YELLOW, size: 44, h: 120 }) : button('Flip', 'flip', 1350, 700, 340, { fill: YELLOW, size: 64, h: 130 })}`;
  const out = await scene(() => `${stage === 'mix' ? mixing() : pan()}${button('Forget it', 'quit', 1430, 840, 250, { size: 34, h: 76 })}`, {
    label: 'Making a pancake',
    setup(s) {
      if (stage === 'mix') say('Stir until the lumps are gone.', 4); else say('Flip it when it’s full of bubbles.', 4);
      s.svg.addEventListener('pointermove', (e) => {
        if (stage !== 'mix') return;
        const [x, y] = svgPoint(s.svg, e), far = last ? Math.min(90, Math.hypot(x - last[0], y - last[1])) : 0;
        last = [x, y];
        if (Math.hypot(x - 760, y - 440) > 280) return;
        const before = stirred;
        stirred += far;
        s.find('#spoon').setAttribute('transform', `translate(${x} ${y})`);
        s.find('#swirl').setAttribute('transform', `rotate(${stirred / 6} 760 440)`);
        s.find('#lumps').setAttribute('transform', `rotate(${stirred / 9} 760 440)`);
        s.find('#lumps').setAttribute('opacity', Math.max(0, 1 - stirred / STIRS));
        if (Math.floor(before / 500) !== Math.floor(stirred / 500)) play('scrub');
        if (stirred >= STIRS) { stage = 'pan'; play('good'); s.draw(); say('Flip it when it’s full of bubbles.', 4); }
      });
      s.svg.addEventListener('pointerdown', () => { last = null; });
    },
    tick(dt, s) {
      game.time(dt, 'food');
      if (stage !== 'pan') return;
      heat += dt * speed;
      flip = Math.max(0, flip - dt * 2.6);
      const now = cooked(heat), nearly = Math.min(1, heat / 5.2);
      s.find('#cake').setAttribute('transform', `translate(0 ${-Math.sin(flip * Math.PI) * 260}) scale(1 ${Math.abs(Math.cos(flip * Math.PI)).toFixed(3)})`);
      s.find('#top').setAttribute('fill', sides.length ? COLOURS[sides[0]] : COLOURS.raw);
      s.find('#edge').setAttribute('fill', { raw: '#f6d690', good: '#d98f35', burnt: '#3a2a30' }[now]);
      [...s.find('#bubbles').children].forEach((b, i) => b.setAttribute('opacity', !sides.length && nearly * 16 > i + 0.5 ? 1 : 0));
      s.find('#smoke').setAttribute('opacity', now === 'burnt' ? 0.9 : now === 'good' && sides.length ? 0.45 : 0);
      if (now === 'burnt' && !warned) { warned = true; play('bad'); say('Is that smoke?', 2); }
    },
    on: {
      flip(_, s) {
        if (flip > 0) return;
        sides.push(cooked(heat));
        if (sides.length === 2) { s.done('plate'); return; }
        play('toss');
        say({ raw: 'Too soon. It folded.', good: 'Perfect flip.', burnt: 'Very crispy.' }[sides[0]] + ' Now the other side. Watch for steam.', 3);
        heat = 0; flip = 1; warned = false;
        s.draw();
      },
    },
  });
  if (out === 'quit') { say('Breakfast is cancelled.'); return; }
  m.ate = sides.includes('burnt') ? 'burnt' : sides.includes('raw') ? 'raw' : 'pancake';
  game.spend('food', 1.5);
  play(m.ate === 'pancake' ? 'good' : 'bad');
  say({ pancake: 'Golden and fluffy. You feel wide awake!', raw: 'Gooey in the middle. You ate it anyway.', burnt: 'Mostly charcoal. You ate it anyway.' }[m.ate], 3);
}
