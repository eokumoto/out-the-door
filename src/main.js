import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource-variable/figtree';
import './style.css';
import { createWorld } from './world.js';
import { lookOf, playMorning } from './morning.js';
import { applyMe, endingScene, gallery, home, howTo, introScene, lockIn, night, receiptScene, schoolScene } from './screens.js';
import { ending, isLate } from './rules.js';
import { $, load, save } from './ui.js';
import { isMuted, toggleMute, unlock } from './sound.js';

const found = new Set(load('endings', []));
const remember = (id) => { found.add(id); save('endings', [...found]); };
const showMute = () => { $('mute').textContent = isMuted() ? 'Sound off' : 'Sound on'; };
$('mute').onclick = () => { toggleMute(); showMute(); $('mute').blur(); };
showMute();
addEventListener('pointerdown', unlock);
addEventListener('keydown', unlock);
addEventListener('click', unlock); // iPhones only allow sound from a finished tap

async function day(world, index, prep) {
  const m = await playMorning(world, index, prep, (state) => { self.game = { m: state, world }; });
  const look = { ...lookOf(m), bag: !m.overslept, mood: m.stress > 60 ? 'stressed' : 'calm' };
  if (!m.overslept) await schoolScene(m, look);
  return { m, look };
}

async function start() {
  applyMe();
  await document.fonts.ready;
  const world = createWorld({ onUse: (id) => world.use?.(id) });
  let next = null;
  for (;;) {
    const choice = next ?? await home();
    next = null;
    if (choice === 'how') { await howTo(); continue; }
    if (choice === 'endings') { await gallery([...found]); continue; }
    if (choice !== 'again') await introScene();
    const monday = await day(world, 0, []);
    remember(ending(monday.m));
    await receiptScene(monday.m, monday.look);
    await lockIn(isLate(monday.m));
    do { // "Change last night" goes back to Monday night and tries Tuesday again
      const tuesday = await day(world, 1, await night());
      const id = ending(tuesday.m);
      remember(id);
      next = await endingScene(id, monday.m, tuesday.m, tuesday.look);
    } while (next === 'redo');
  }
}
start();

// Without this, phones treat a quick drag as a scroll and swallow the next tap.
$('stage').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
