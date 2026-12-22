import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource-variable/figtree';
import './style.css';
import { createWorld } from './world.js';
import { lookOf, playMorning } from './morning.js';
import { applyMe, me, endingScene, gallery, home, howTo, lockIn, night, receiptScene, schoolScene } from './screens.js';
import { introFilm } from './film.js';
import { WAKE, ending, isLate } from './rules.js';
import { $, load, save } from './ui.js';
import { isMuted, music, toggleMute, unlock } from './sound.js';

const found = new Set(load('endings', []));
const remember = (id) => { found.add(id); save('endings', [...found]); };
const showMute = () => { $('mute').textContent = isMuted() ? 'Sound off' : 'Sound on'; };
$('mute').onclick = () => { toggleMute(); showMute(); $('mute').blur(); };
showMute();
addEventListener('pointerdown', unlock);
addEventListener('keydown', unlock);
addEventListener('click', unlock); // iPhones only allow sound from a finished tap

// Where you are in the story. Saved as you go, so Home (or closing the tab) never loses your place.
let story = load('story-2', null);
const goTo = (at, more = {}) => { story = { ...story, live: null, ...more, at }; save('story-2', story); };

const FRESH = { prep: [], alarm: WAKE };

let world;
const askToExit = () => { world.held.clear(); $('exit-note').hidden = !story; $('exit').showModal(); };
$('home').onclick = askToExit;
$('stay').onclick = () => $('exit').close(); // Esc closes it too
$('leave').onclick = () => { world.keep?.(); location.reload(); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat && !$('home').hidden && !$('exit').open) { e.preventDefault(); askToExit(); } });
addEventListener('pagehide', () => world?.keep?.());

async function day(index, prep, alarm) {
  const m = await playMorning(world, index, prep, {
    alarm,
    makeup: me.makeup,
    saved: story.live,
    keep(live) { story.live = live; save('story-2', story); },
    onStart(state) { self.game = { m: state, world }; },
  });
  world.keep = null;
  return { m, look: { ...lookOf(m), bag: !m.overslept, mood: isLate(m) ? 'stressed' : 'calm' } };
}

// Each step plays one part of the story and says where to go next.
const STEPS = {
  async monday() {
    const monday = await day(0, []);
    remember(ending(monday.m));
    goTo('receipt', { monday });
    music('home');
    if (!monday.m.overslept) await schoolScene(monday.m, monday.look);
  },
  async receipt() {
    music('home');
    await receiptScene(story.monday.m, story.monday.look);
    goTo('night');
    await lockIn(isLate(story.monday.m));
  },
  async night() {
    music('night');
    goTo('tuesday', await night(story.prep, story.alarm));
  },
  async tuesday() {
    const tuesday = await day(1, story.prep, story.alarm), id = ending(tuesday.m);
    remember(id);
    goTo('ending', { tuesday, id });
    music('home');
    if (!tuesday.m.overslept) await schoolScene(tuesday.m, tuesday.look);
  },
  async ending() {
    music('home');
    const { id, monday, tuesday } = story, choice = await endingScene(id, monday.m, tuesday.m, tuesday.look);
    if (choice === 'redo') goTo('night'); // back to Monday night, then Tuesday again
    if (choice === 'again') goTo('monday', FRESH);
    if (choice === 'endings') { await gallery([...found]); return 'home'; }
    return undefined;
  },
};

async function start() {
  applyMe();
  await document.fonts.ready;
  world = createWorld({ onUse: (id) => world.use?.(id) });
  for (;;) {
    $('home').hidden = true;
    music('home');
    const choice = await home(Boolean(story));
    if (choice === 'how') { await howTo(); continue; }
    if (choice === 'endings') { await gallery([...found]); continue; }
    $('home').hidden = false;
    if (choice === 'start') { await introFilm(); goTo('monday', FRESH); }
    while (await STEPS[story.at]() !== 'home');
  }
}
start();

// Without this, phones treat a quick drag as a scroll and swallow the next tap.
$('stage').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
