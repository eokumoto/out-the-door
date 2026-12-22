// The house you walk around in: still layers, the people on top, the camera, and things you can use.
import { person } from './art/people.js';
import { backLayer, frontLayer, cameraAt, roomAt, STAIRS, FLOOR_Y, HOUSE_W, PERSON_SCALE } from './art/townhouse.js';
import { ICONS } from './art/icons.js';
import { $, isPaused } from './ui.js';
import { play } from './sound.js';

const LEFT = -900, TOP = -720, WIDTH = 4150, HEIGHT = 2400; // the drawn area, in world units
const SPEED = 500, REACH = 130, CUPBOARD_REACH = 190;
const RUN = Math.hypot(STAIRS.bottom.x - STAIRS.top.x, STAIRS.bottom.y - STAIRS.top.y);
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' };
export const BATHROOM_DOOR = 1616;

export function createWorld({ onUse, onOpen }) {
  const root = $('world'), held = new Set();
  const layer = (cls, html = '') => { const el = document.createElement('div'); el.className = `layer ${cls}`; el.innerHTML = html; root.append(el); return el; };
  const still = (art) => `<svg viewBox="${LEFT} ${TOP} ${WIDTH} ${HEIGHT}" width="100%" height="100%">${art}</svg>`;
  root.innerHTML = '';
  const map = layer('map');
  const inMap = (cls, html = '') => { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; map.append(el); return el; };
  inMap('fill', still(backLayer()));
  const front = inMap('fill', still(frontLayer()));
  const fx = inMap('fill', still(''));
  const people = inMap('fill');
  const cupboards = inMap('fill cupboards');
  const spots = inMap('fill spots');
  const shades = [...front.querySelectorAll('.shade')];

  const player = { x: 520, story: 0, stair: null, face: 1, step: 0, beat: 0 };
  let zoom = 1, cam = null, stage = [0, 0], frozen = true, blockBathroom = false, room = null, near = null, hotspots = [];
  const px = (n) => `${n.toFixed(1)}px`;
  const place = (el, x, y) => { el.style.transform = `translate(${px((x - LEFT) * zoom)}, ${px((y - TOP) * zoom)})`; };

  function doll(look) {
    const el = document.createElement('div');
    el.className = 'doll';
    const set = (l) => { el.innerHTML = `<svg viewBox="0 -40 400 800" width="100%" height="100%">${person(l)}</svg>`; };
    set(look);
    people.append(el);
    return { el, set, x: 0, y: 0, face: 1, step: 0, at(x, y) { this.x = x; this.y = y; } };
  }
  const drawDoll = (d) => {
    const bob = Math.abs(Math.sin(d.step)) * 9;
    place(d.el, d.x, d.y - bob);
    d.el.firstChild.style.transform = `translate(-50%, -98.2%) rotate(${Math.sin(d.step) * 3}deg) scaleX(${d.face})`;
  };
  const you = doll({ bedhead: true });
  you.el.style.zIndex = 2; // the player is always in front

  function resize() {
    if (!root.clientWidth) return; // hidden between mornings
    stage = [root.clientWidth, root.clientHeight];
    zoom = stage[0] / 1400;
    map.style.width = px(WIDTH * zoom);
    map.style.height = px(HEIGHT * zoom);
    map.style.setProperty('--doll', px(400 * PERSON_SCALE * zoom));
    for (const h of hotspots) place(h.el, h.x, h.y);
    cam = null;
  }
  new ResizeObserver(resize).observe(root);

  const where = () => player.stair === null ? { x: player.x, y: FLOOR_Y[player.story] }
    : { x: STAIRS.top.x + (STAIRS.bottom.x - STAIRS.top.x) * player.stair, y: STAIRS.top.y + (STAIRS.bottom.y - STAIRS.top.y) * player.stair };

  function walk(dt) {
    const dx = held.has('right') - held.has('left'), dy = held.has('down') - held.has('up');
    const end = player.story ? STAIRS.bottom.x : STAIRS.top.x;
    if (player.stair !== null) {
      const m = dy || dx; // on the stairs, right is down and left is up
      player.stair += (m * SPEED * world.pace * dt) / RUN;
      if (m) player.face = m;
      if (player.stair <= 0 || player.stair >= 1) {
        player.story = player.stair >= 1 ? 1 : 0;
        player.x = player.story ? STAIRS.bottom.x : STAIRS.top.x;
        player.stair = null;
      }
    } else if (dy && Math.abs(player.x - end) < 110 && dy === (player.story ? -1 : 1)) {
      player.stair = player.story ? 0.999 : 0.001;
    } else {
      const wasOutside = player.x < BATHROOM_DOOR;
      player.x = Math.min(HOUSE_W - 50, Math.max(50, player.x + dx * SPEED * world.pace * dt));
      if (blockBathroom && player.story === 0 && wasOutside) player.x = Math.min(player.x, BATHROOM_DOOR - 42);
      if (dx) player.face = dx;
    }
    if (dx || dy) {
      player.step += dt * 11;
      if (Math.floor(player.step / Math.PI) !== player.beat) { player.beat = Math.floor(player.step / Math.PI); play('step'); }
    } else player.step = 0;
  }

  function lookAround() {
    const { x, y } = where(), here = roomAt(x, y).id, seen = player.stair !== null ? ['landing', 'living'] : [here];
    if (seen.join() !== room) {
      room = seen.join();
      for (const s of shades) s.style.opacity = seen.includes(s.dataset.room) ? 0 : 0.36;
    }
    let best = null;
    for (const h of hotspots) {
      const d = h.story === player.story && player.stair === null && !h.hidden ? Math.abs(h.x - x) : Infinity;
      if (d < REACH && (!best || d < Math.abs(best.x - x))) best = h;
    }
    for (const c of cupboards.querySelectorAll('[data-open]')) c.classList.toggle('reach', world.inReach(+c.dataset.x, +c.dataset.story));
    if (best !== near) {
      near?.el.classList.remove('near');
      near = best;
      near?.el.classList.add('near');
    }
  }

  // Slide the buttons when they'd end up under the to-do list or off the edge.
  function keepInView(h) {
    const acts = h.el.lastElementChild, from = $('left').offsetWidth + stage[0] * 0.03, to = stage[0] * 0.985;
    acts.style.maxWidth = px(to - from);
    const half = acts.offsetWidth / 2, x = cam ? (h.x - cam[0]) * zoom : stage[0] / 2;
    acts.style.marginLeft = px(Math.max(from + half - x, Math.min(0, to - half - x)));
    acts.style.transform = 'translateX(-50%)';
    const over = $('world').getBoundingClientRect().top + 6 - acts.getBoundingClientRect().top;
    if (over > 0) acts.style.transform = `translate(-50%, ${over}px)`;
  }

  const world = {
    player, you, doll, held, resize,
    pace: 1, // walking speed, 1 when you're awake
    get room() { return roomAt(where().x, where().y).id; },
    get near() { return near; },
    get frozen() { return frozen; },
    freeze(on) { frozen = on; if (on) held.clear(); player.step = 0; },
    lockBathroom(on) { blockBathroom = on; },
    // Things in the rooms you can click to open: { id: { box: [x, y, w, h], story } }
    setCupboards(all, inFront = '') {
      cupboards.innerHTML = still(Object.entries(all).map(([id, { box: [x, y, w, h], story }]) => `<rect data-open="${id}" data-x="${x + w / 2}" data-story="${story}" x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="14"/>`).join('') + inFront);
    },
    // A speech bubble over someone's head
    talk(x, story, words, side = '') {
      const el = document.createElement('div');
      el.className = `talk ${side}`;
      el.innerHTML = '<p></p>';
      el.firstChild.textContent = words;
      people.append(el);
      place(el, x, FLOOR_Y[story] - 375);
      const view = $('stage').getBoundingClientRect(), mid = el.getBoundingClientRect().left, half = el.firstChild.offsetWidth / 2 + 8;
      const by = Math.max(view.left + half - mid, Math.min(0, view.right - half - mid)); // stay on the screen
      el.style.setProperty('--by', px(by));
      setTimeout(() => el.remove(), 2400);
    },
    inReach: (x, story) => player.stair === null && player.story === story && Math.abs(player.x - x) < CUPBOARD_REACH,
    fx(art) { fx.innerHTML = still(art); },
    dress(look) { you.set(look); },
    // Each spot: { id, icon, x, story, h (height of the buttons above the floor), actions: [[id, label, note]], done }
    setSpots(list) {
      const wasNear = near?.id;
      spots.innerHTML = '';
      near = null;
      hotspots = list.map((s) => {
        const el = document.createElement('div');
        el.className = `spot${s.done ? ' done' : ''}${s.id === wasNear ? ' near' : ''}`;
        el.innerHTML = `<i class="mark">${s.done ? ICONS.done : ICONS[s.icon]}</i><div class="acts">${s.actions.map(([id, , note]) => `<button data-use="${id}"><span></span>${note ? `<small>${note}</small>` : ''}</button>`).join('')}</div>`;
        [...el.querySelectorAll('button')].forEach((b, i) => { b.firstChild.textContent = s.actions[i][1]; });
        spots.append(el);
        const spot = { ...s, el, y: FLOOR_Y[s.story] - s.h };
        place(el, spot.x, spot.y);
        return spot;
      });
    },
    reset(x, story) { Object.assign(player, { x, story, stair: null, step: 0, face: 1 }); cam = null; },
    update(dt) {
      if (!frozen) walk(dt);
      const { x, y } = where();
      you.at(x, y); you.face = player.face; you.step = player.step;
      drawDoll(you);
      lookAround();
      const [wx, wy] = cameraAt(x, y);
      if (near) keepInView(near);
      cam = cam ? [cam[0] + (wx - cam[0]) * Math.min(1, dt * 6), cam[1] + (wy - cam[1]) * Math.min(1, dt * 6)] : [wx, wy];
      map.style.transform = `translate3d(${px((LEFT - cam[0]) * zoom)}, ${px((TOP - cam[1]) * zoom)}, 0)`;
    },
    drawDoll,
  };

  spots.addEventListener('click', (e) => {
    const b = e.target.closest('[data-use]');
    if (b && !frozen) { play('click'); onUse(b.dataset.use); }
  });
  cupboards.addEventListener('click', (e) => { const c = e.target.closest('[data-open]'); if (c && !frozen) onOpen(c.dataset.open); });
  addEventListener('keydown', (e) => {
    const dir = KEYS[e.key] ?? KEYS[e.key.toLowerCase()];
    if (frozen || isPaused() || !dir) return;
    e.preventDefault();
    held.add(dir);
  });
  addEventListener('keyup', (e) => held.delete(KEYS[e.key] ?? KEYS[e.key.toLowerCase()]));
  addEventListener('blur', () => held.clear());
  // A joystick for touch screens: sideways to walk, up or down at the stairs
  const stick = $('stick'), knob = stick.firstElementChild;
  let finger = null;
  const steer = (e) => {
    const r = stick.getBoundingClientRect(), max = r.width / 2;
    let x = (e.clientX - r.left - max) / max, y = (e.clientY - r.top - max) / max;
    const far = Math.max(1, Math.hypot(x, y));
    x /= far; y /= far;
    knob.style.transform = `translate(${x * max * 0.6}px, ${y * max * 0.6}px)`;
    held.clear();
    if (frozen) return;
    if (Math.abs(y) > 0.45 && Math.abs(y) > Math.abs(x) * 0.6) held.add(y > 0 ? 'down' : 'up');
    if (Math.abs(x) > 0.25) held.add(x > 0 ? 'right' : 'left');
  };
  stick.addEventListener('pointerdown', (e) => { e.preventDefault(); finger = e.pointerId; try { stick.setPointerCapture(finger); } catch { /* gone */ } steer(e); });
  stick.addEventListener('pointermove', (e) => { if (e.pointerId === finger) steer(e); });
  for (const stop of ['pointerup', 'pointercancel']) stick.addEventListener(stop, () => { finger = null; held.clear(); knob.style.transform = ''; });
  resize();
  return world;
}
