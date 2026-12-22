import { person, line } from '../art/people.js';
import { at, box, bubble, button, flat, garment, YELLOW } from '../art/kit.js';
import { CLOTHES, SLOTS, bestOutfit, fit } from '../rules.js';
import { pick, scene, say, shuffle } from '../ui.js';
import { play } from '../sound.js';

const DOUBTS = ['too much?', 'wore it Friday', 'is it wrinkled?', 'who am I?', 'too warm?', 'does this match?', 'my other one', 'smells ok?'];
// Where each rack sits: [columns, first row y, row height]
const RACK = { top: [6, 200, 172], bottom: [9, 552, 176], shoes: [9, 762, 104] };
const WIDTH = 1108;

/** Pick a top, bottoms and shoes while second thoughts pile up over the good stuff. */
export async function clothes(m, game) {
  const sorted = m.prep.includes('clothes'), best = bestOutfit(m.day), before = JSON.stringify(m.outfit); // sorted: you narrowed it down last night
  const racks = Object.fromEntries(SLOTS.map((slot) => {
    const all = shuffle(Object.keys(CLOTHES).filter((id) => CLOTHES[id].slot === slot));
    return [slot, sorted ? shuffle([best[slot], ...all.filter((id) => id !== best[slot]).slice(0, 2)]) : all];
  }));
  const doubts = [];
  let next = 1.6, n = 0;
  const ringed = (id, x, y, w, h) => (Object.values(m.outfit).includes(id) ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="${YELLOW}" opacity=".45"/>` : '');
  const doubt = (d) => `<g class="btn" role="button" tabindex="0" data-do="shoo" data-n="${d.n}" aria-label="Pop: ${d.t}">${bubble(d.t, d.x, d.y, d.t.length * 24 + 90)}</g>`;
  const art = () => `${flat(0, 0, 1600, 900, 'var(--dark)')}${line('M0 196 H1120 M0 372 H1120 M0 548 H1120', '#fffaf0', 12)}${flat(0, 738, 1120, 162, 'var(--wood)')}
    ${SLOTS.map((slot) => racks[slot].map((id, i) => {
      const [wide, first, h] = RACK[slot], cols = sorted ? 3 : wide, w = WIDTH / cols, x = 8 + (i % cols) * w, y = first + Math.floor(i / cols) * (h + 4);
      return `<g class="btn" role="button" tabindex="0" data-do="take" data-id="${id}" aria-label="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" opacity="0"/>${ringed(id, x + 3, y, w - 6, h)}${garment(id, slot, x + 4, y + 8, w - 8, h - 14)}</g>`;
    }).join('')).join('')}
    ${flat(1120, 0, 480, 900, 'var(--wall)')}${box(1180, 50, 360, 700, 'var(--glass)', 40)}<g id="me">${at(person({ ...game.look(), mood: 'calm' }), 1360, 725, 0.78)}</g>
    ${button(SLOTS.every((s) => CLOTHES[m.outfit[s]]) ? 'Good enough' : 'Whatever', 'done', 1360, 820, 340, { fill: YELLOW, size: 42 })}
    ${bubble(`${m.day.sky}. ${m.day.plan}.`, 700, 92, 760, 40)}
    <g id="doubts">${doubts.map(doubt).join('')}</g>`;
  await scene(art, {
    label: 'Closet',
    setup() { say(sorted ? 'You narrowed it down last night. Thank you, you.' : 'Pick a top, bottoms and shoes. Pop the second thoughts.', 4); },
    tick(dt, s) {
      game.time(dt, 'clothes');
      next -= dt;
      if (sorted || next > 0 || doubts.length >= 7) return;
      next = 1.5;
      const d = { n: n++, t: pick(DOUBTS), x: 180 + Math.random() * 760, y: 300 + Math.random() * 480 };
      doubts.push(d);
      play('pop');
      s.find('#doubts').insertAdjacentHTML('beforeend', doubt(d)); // a full redraw here could swallow a click
    },
    on: {
      take(el, s) {
        const { id } = el.dataset, { slot } = CLOTHES[id];
        play('click');
        m.outfit[slot] = id;
        m.dressed = m.outfit.top !== 'pajamaTop' && m.outfit.bottom !== 'pajamas';
        say([['Wrong for the weather, wrong for the day.', 'Half right.', 'Oh, that works.'][fit(id, m.day)]][0], 1.6);
        s.draw();
      },
      shoo(el) { play('toss'); doubts.splice(doubts.findIndex((d) => d.n === +el.dataset.n), 1); el.remove(); },
    },
  });
  if (JSON.stringify(m.outfit) !== before) game.spend('clothes', 1.5); // actually putting it on
}
