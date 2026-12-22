import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource-variable/figtree';
import './style.css';
import { createWorld } from './world.js';
import { lookOf, playMorning } from './morning.js';
import { applyMe, me, endingScene, gallery, home, howTo, lockIn, night, receiptScene, schoolScene } from './screens.js';
import { introFilm } from './film.js';
import { WAKE, dayOf, ending, goodDay, isLate } from './rules.js';
import { $, isTouch, load, save } from './ui.js';
import { isMuted, music, toggleMute, unlock } from './sound.js';

const found = new Set(load('endings', []));
const remember = (id) => { found.add(id); save('endings', [...found]); };
const showMute = () => { $('mute').textContent = isMuted() ? 'Sound off' : 'Sound on'; };
$('mute').onclick = () => { toggleMute(); showMute(); $('mute').blur(); };
showMute();

// Full screen on phones. iPhones don't let a page do it, so there the button explains the Home Screen way.
const page = document.documentElement, goFull = page.requestFullscreen ?? page.webkitRequestFullscreen;
const showFull = () => { $('full').hidden = !isTouch() || Boolean(document.fullscreenElement) || navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches; };
$('full').onclick = async () => {
  try {
    if (!goFull) throw new Error('not supported');
    await goFull.call(page);
    await screen.orientation?.lock?.('landscape').catch(() => {}); // some phones can't turn by themselves
  } catch { $('tip').showModal(); }
};
$('tip-ok').onclick = () => $('tip').close();
document.addEventListener('fullscreenchange', showFull);
showFull();
addEventListener('pointerdown', unlock);
addEventListener('keydown', unlock);
addEventListener('click', unlock); // iPhones only allow sound from a finished tap

// Where you are in the story. Saved as you go, so Home (or closing the tab) never loses your place.
let story = load('story-2', null);
const goTo = (at, more = {}) => { story = { ...story, live: null, ...more, at }; save('story-2', story); };

const FRESH = { n: 0, prep: [], alarm: WAKE, streak: 0 };

let world;
const askToExit = () => { world.held.clear(); $('exit-note').hidden = !story; $('exit').showModal(); };
$('home').onclick = askToExit;
$('stay').onclick = () => $('exit').close(); // Esc closes it too
$('leave').onclick = () => { world.keep?.(); location.reload(); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat && !$('home').hidden && !document.querySelector('dialog[open]')) { e.preventDefault(); askToExit(); } });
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

// Each step plays one part of the story and says where to go next. After the first Monday it goes round and round:
// night, morning, ending, night...
const STEPS = {
  async monday() {
    const today = await day(0, []);
    remember(ending(today.m));
    goTo('receipt', { today, streak: goodDay(today.m) ? 1 : 0 });
    music('home');
    if (!today.m.overslept) await schoolScene(today.m, today.look);
  },
  async receipt() {
    music('home');
    await receiptScene(story.today.m, story.today.look);
    goTo('night', { n: 1 });
    await lockIn(isLate(story.today.m));
  },
  async night() {
    music('night');
    goTo('morning', await night(dayOf(story.n), story.alarm));
  },
  async morning() {
    const today = await day(story.n, story.prep, story.alarm), id = ending(today.m);
    remember(id);
    goTo('ending', { yesterday: story.today, today, id, streak: goodDay(today.m) ? story.streak + 1 : 0, streakWas: story.streak });
    music('home');
    if (!today.m.overslept) await schoolScene(today.m, today.look);
  },
  async ending() {
    music('home');
    if (await endingScene(story) === 'next') goTo('night', { n: story.n + 1 });
    else await gallery([...found]);
  },
};

async function start() {
  applyMe();
  await document.fonts.ready;
  world = createWorld({ onUse: (id) => world.use?.(id), onOpen: (id) => world.open?.(id) });
  for (;;) {
    $('home').hidden = true;
    music('home');
    const choice = await home(Boolean(story));
    if (choice === 'how') { await howTo(); continue; }
    if (choice === 'endings') { await gallery([...found]); continue; }
    $('home').hidden = false;
    if (choice === 'start') { await introFilm(); goTo('monday', FRESH); }
    for (;;) await STEPS[story.at]();
  }
}
start();

// Without this, phones treat a quick drag as a scroll and swallow the next tap.
$('stage').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
