import { person, shape, INK } from '../art/people.js';
import { at, box, button, flat, sockAt, text, toast, YELLOW } from '../art/kit.js';
import { scene, say } from '../ui.js';
import { play } from '../sound.js';

const POSTS = [
  ['#ff9ec4', 'a dog on a skateboard', () => `<circle cx="125" cy="215" r="20" fill="${INK}"/><circle cx="215" cy="215" r="20" fill="${INK}"/>${flat(80, 180, 180, 20, '#7a3df0', 10)}${shape('M110 176 V120 L96 80 L130 98 H200 L236 70 V176 Z', '#c98556')}<circle cx="138" cy="124" r="7" fill="${INK}"/>`],
  ['#7cc4ff', 'toast hack you NEED', () => toast(88, 60, 1.7)],
  ['#ffe04a', 'sock drawer tour', () => sockAt('dotBlue', 130, 130, 0.9) + sockAt('stripeRed', 215, 150, 0.9)],
  ['#8fd9cf', 'get ready with me', () => `<svg x="60" y="20" width="220" height="230" viewBox="72 0 256 268">${person({ top: 'floral', liner: ['clean', 'clean'], skin: '#c98556', hair: '#2b1b26', style: 'long' })}</svg>`],
  ['#c9b8ff', 'why you’re always late', () => `<circle cx="170" cy="135" r="82" fill="#fff" stroke="${INK}" stroke-width="8"/><path d="M170 135 V80 M170 135 L206 158" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`],
];

/** Time runs several times faster in here, and nothing on the screen tells you. */
export async function phone(m, game) {
  let scroll = 0, open = 0;
  const post = ([c, label, art], i) => `<g transform="translate(776 ${110 + i * 350})">${flat(0, 0, 338, 330, c, 20)}${art()}${text(label, 169, 300, 26)}</g>`;
  const feed = [...POSTS, ...POSTS, ...POSTS, ...POSTS];
  const art = () => `${flat(0, 0, 1600, 900, 'var(--hall)')}${at(person({ ...game.look(), mood: 'calm' }), 330, 1130, 1.25)}${box(730, 50, 430, 800, INK, 56)}${flat(756, 84, 378, 732, '#fff', 34)}
    <clipPath id="screen"><rect x="756" y="84" width="378" height="732" rx="34"/></clipPath><g clip-path="url(#screen)" class="btn" data-do="scroll" role="button" tabindex="0" aria-label="Scroll"><rect x="756" y="84" width="378" height="732" fill="#fff"/><g id="feed">${feed.map(post).join('')}</g></g>
    <g id="put">${button('Put it down', 'done', 1390, 780, 330, { fill: YELLOW })}</g>`;
  m.stress -= 5;
  await scene(art, {
    label: 'Your phone',
    setup(s) { s.find('#put').style.visibility = 'hidden'; s.svg.addEventListener('wheel', (e) => { scroll += Math.abs(e.deltaY); }, { passive: true }); },
    tick(dt, s) {
      open += dt;
      game.spend('phone', dt * 1.8);
      scroll += dt * 130;
      s.find('#feed').setAttribute('transform', `translate(0 ${-(scroll % (350 * 15))})`);
      if (open > 1.6) s.find('#put').style.visibility = '';
    },
    on: { scroll() { scroll += 350; play('click'); } },
  });
  say(`That was ${Math.round(open * 1.8)} minutes?!`, 2.5);
  m.stress += 9;
}
