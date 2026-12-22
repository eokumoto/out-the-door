// One morning in the house, from the alarm to the front door.
import { line, shape, INK } from './art/people.js';
import { keys as keysArt } from './art/kit.js';
import { FLOOR_Y } from './art/townhouse.js';
import { DONE, GROGGY, KEY_SPOTS, LEAVE_BY, MINUTES_PER_SECOND, SIBLING, WAKE, LAST_NIGHT, bedtime, formatTime, isGroggy, newMorning, spend } from './rules.js';
import { BATHROOM_DOOR } from './world.js';
import { $, isPaused, pick, say } from './ui.js';
import { music, play } from './sound.js';
import { alarm } from './tasks/alarm.js';
import { clothes } from './tasks/clothes.js';
import { teeth } from './tasks/teeth.js';
import { hair } from './tasks/hair.js';
import { makeup } from './tasks/makeup.js';
import { socks } from './tasks/socks.js';
import { breakfast } from './tasks/breakfast.js';
import { shower } from './tasks/shower.js';
import { phone } from './tasks/phone.js';

const TASKS = { clothes, teeth, hair, makeup, socks, breakfast, shower, phone };
const NOTES = ['you HAVE to see this', '3 new videos', 'lol look', 'group chat: 47 messages', 'someone liked your photo'];

export const lookOf = (m) => ({ ...m.outfit, socks: m.socks, liner: m.liner, blush: m.blush, lips: m.lips, bedhead: m.hair >= DONE ? false : m.hair > 0.4 ? 'half' : true, ...(isGroggy(m) ? { mood: 'sleepy' } : {}) });

/**
 * Plays the whole morning. Resolves with what happened.
 * keep(state) is called every second, so a morning you left can go on later: pass that state back in as `saved`.
 */
export function playMorning(world, dayIndex, prep, { alarm: wake = WAKE, makeup: wearsMakeup = true, saved = null, keep, onStart }) {
  return new Promise((finish) => {
    const m = saved?.m ?? newMorning(dayIndex, prep, dayIndex === 0 ? LAST_NIGHT : bedtime(prep), wake);
    if (!wearsMakeup) Object.assign(m, { liner: ['none', 'none'], blush: 0, lips: false });
    const madeUp = () => m.liner[0] !== 'none' || m.blush > 0 || m.lips;
    let busy = true, over = false, scrolling = false, sleepy = false, todoWas = '', spotKey = '', knocks = 0, last = performance.now();
    let leaves = saved?.leaves ?? SIBLING.enters + SIBLING.stays, buzzAt = m.clock + 9 + Math.random() * 3, buzzLeft = 0, left = saved?.left ?? false;
    const sister = world.doll({ top: 'tank', bottom: 'shorts', armUp: true, style: 'buns' });
    sister.x = 1240; sister.y = FLOOR_Y[0];
    // If you beat her to the bathroom, it's yours until you walk out.
    const occupied = () => m.clock >= SIBLING.enters && m.clock < leaves && !left && world.room !== 'bathroom';

    const slow = () => (isGroggy(m) ? GROGGY.time : 1);
    const game = {
      look: () => lookOf(m),
      spend: (what, min) => spend(m, what, min * slow()),
      time: (dt, what) => spend(m, what, dt * MINUTES_PER_SECOND * slow()),
    };

    const run = async (task) => {
      busy = true; world.freeze(true); $('stage').classList.add('busy');
      await task(m, game);
      world.dress(lookOf(m));
      busy = false; world.freeze(false); $('stage').classList.remove('busy');
      last = performance.now();
    };

    const USE = {
      clothes: () => run(TASKS.clothes), teeth: () => run(TASKS.teeth), hair: () => run(TASKS.hair), makeup: () => run(TASKS.makeup), socks: () => run(TASKS.socks),
      shower: () => run(TASKS.shower), breakfast: () => run(TASKS.breakfast),
      knock() {
        knocks += 1; leaves -= 2.5; play('knock');
        say(['“HURRY UP!”  “I JUST GOT IN HERE!”', '“HURRY UP!!”  “OKAY, OKAY!”', '“PLEASE!!!”  “You’re so dramatic.”'][Math.min(2, knocks - 1)], 2.6);
      },
      leaveHer() { say('Fine. Something else first.'); world.player.x -= 40; world.player.face = -1; },
      banana() { m.ate = 'banana'; game.spend('food', 1); play('pop'); say('Breakfast is a banana. It’s fine. You’re fine.', 3); },
      ...Object.fromEntries(Object.keys(KEY_SPOTS).map((id) => [id, () => look(id)])),
      hook() { m.keys = true; game.spend('keys', 0.3); play('good'); say('Right where you left them.'); },
      phone: async () => { hush(); scrolling = true; await run(TASKS.phone); scrolling = false; },
      go() { over = true; world.freeze(true); play('door'); end(); },
    };
    const hush = () => { buzzLeft = 0; $('note').hidden = true; buzzAt = m.clock + 6 + Math.random() * 4; };

    // Your keys are in one of these places, a different one each morning.
    function look(id) {
      m.looked.push(id);
      game.spend('keys', 0.8);
      if (id === m.keysAt) { m.keys = true; play('good'); say('KEYS! Of course they were here.', 3); return; }
      play('toss');
      say(m.looked.length === 3 ? `${KEY_SPOTS[id].nope} Wait. You had them in the ${KEY_SPOTS[m.keysAt].room}!` : KEY_SPOTS[id].nope, m.looked.length === 3 ? 5 : 2.6);
    }
    const use = (id) => { if (!busy && !over) USE[id]?.(); };

    // What you can do right now, and where
    function spotsNow() {
      const list = [];
      list.push({ id: 'closet', icon: 'clothes', x: 712, story: 0, h: 405, done: m.dressed, actions: [['clothes', m.dressed ? 'Change clothes' : 'Get dressed']] });
      list.push({ id: 'basket', icon: 'socks', x: 1536, story: 0, h: 400, done: m.socks.length > 0, actions: [['socks', m.socks.length ? 'Dig again' : 'Find socks']] });
      if (occupied()) list.push({ id: 'door', icon: 'knock', x: BATHROOM_DOOR - 30, story: 0, h: 405, busy: true, actions: [['knock', 'HURRY UP!'], ['leaveHer', 'Leave her be']] });
      else if (m.shower < DONE) list.push({ id: 'shower', icon: 'shower', x: 2215, story: 0, h: 400, actions: [['shower', 'Take a shower']] });
      if (!occupied()) list.push({ id: 'sink', icon: m.teeth < DONE ? 'teeth' : m.hair < DONE ? 'hair' : 'makeup', x: 1800, story: 0, h: 400, done: m.teeth >= DONE && m.hair >= DONE && (madeUp() || !wearsMakeup), actions: [...(m.teeth < DONE ? [['teeth', 'Brush teeth']] : []), ...(m.hair < DONE ? [['hair', 'Brush hair']] : []), ...(wearsMakeup ? [['makeup', madeUp() ? 'Redo makeup' : 'Makeup']] : [])] });
      if (!m.ate) list.push({ id: 'stove', icon: 'food', x: 470, story: 1, h: 400, actions: [['breakfast', prep.includes('breakfast') ? 'Cook a pancake' : 'Make a pancake'], ['banana', 'Just grab a banana']] });
      if (!m.keys && prep.includes('keys')) list.push({ id: 'hook', icon: 'keys', x: 1872, story: 1, h: 405, actions: [['hook', 'Grab your keys']] });
      else if (!m.keys) for (const [id, k] of Object.entries(KEY_SPOTS)) if (!m.looked.includes(id)) list.push({ id, icon: 'look', small: true, x: k.x, story: k.story, h: 330, actions: [[id, 'Keys?']] });
      list.push({ id: 'exit', icon: 'exit', x: 2157, story: 1, h: 405, exit: true, actions: [['go', m.keys ? 'Leave' : 'Leave without keys']] });
      return list;
    }

    function houseArt() {
      const lock = occupied() ? `${shape(`M${BATHROOM_DOOR + 6} ${FLOOR_Y[0]} V${FLOOR_Y[0] - 330} h24 V${FLOOR_Y[0]} Z`, 'var(--door)')}${line(`M${BATHROOM_DOOR - 4} ${FLOOR_Y[0] - 150} v26`, '#ffe04a', 12)}<g transform="translate(${BATHROOM_DOOR + 44} ${FLOOR_Y[0] - 452})"><rect width="196" height="58" rx="14" fill="#f0322b" stroke="${INK}" stroke-width="6"/><text x="98" y="40" text-anchor="middle" font-family="Figtree" font-weight="800" font-size="31" fill="#fff">OCCUPIED</text></g>
        ${[0, 1, 2, 3, 4].map((i) => line(`M${2206 + i * 14} ${FLOOR_Y[0] - 330} v${190 - i * 6}`, '#7cc4ff', 4)).join('')}` : '';
      const hook = prep.includes('keys') && !m.keys ? keysArt(1872, FLOOR_Y[1] - 285, 0.8) : '';
      return lock + hook;
    }

    function refresh() {
      const list = spotsNow(), key = JSON.stringify([list.map((s) => [s.id, s.done, s.actions]), occupied()]);
      if (key === spotKey) return;
      spotKey = key;
      world.setSpots(list);
      world.fx(houseArt());
      world.lockBathroom(occupied());
    }

    function hud() {
      $('clock').textContent = formatTime(m.clock);
      $('clock').classList.toggle('late', Math.floor(m.clock) >= LEAVE_BY);
      const todo = [['Get dressed', m.dressed], ['Brush teeth', m.teeth >= DONE, m.teeth > 0.1], ['Brush hair', m.hair >= DONE, m.hair > 0.1], ['Find socks', m.socks.length > 0], ['Shower', m.shower >= DONE, m.shower > 0], ['Eat something', m.ate !== null], ['Find keys', m.keys], ...(wearsMakeup ? [['Makeup', madeUp()]] : [])]
        .map(([name, done, half]) => `<li class="${done ? 'done' : half ? 'half' : ''}">${name}${half && !done ? ' <small>kind of</small>' : ''}</li>`).join('');
      if (todo !== todoWas) { todoWas = todo; $('todo').innerHTML = todo; }
    }

    function background(dt) {
      // Runs while you walk and while you're busy with something else.
      if (!scrolling) {
        if (buzzLeft > 0) {
          buzzLeft -= dt;
          if (Math.floor(buzzLeft * 0.8) !== Math.floor((buzzLeft + dt) * 0.8)) play('buzz');
          if (buzzLeft <= 0) hush();
        } else if (m.clock > buzzAt) { buzzLeft = 5; $('note').lastElementChild.textContent = pick(NOTES); $('note').hidden = false; play('buzz'); }
      }
      if (isGroggy(m) !== sleepy) {
        sleepy = !sleepy;
        world.pace = sleepy ? GROGGY.walk : 1;
        world.dress(lookOf(m));
        if (!sleepy && !busy) say('Okay. You’re finally awake.');
      }
    }

    function sibling(dt) {
      let to = null;
      if (m.clock < SIBLING.enters) to = 1240;
      else if (world.room === 'bathroom' && !left && m.clock < leaves) { leaves = m.clock + SIBLING.stays; to = 1500; } // she waits outside
      else if (occupied()) to = 2230;
      else { left = true; to = 1240; }
      const d = to - sister.x;
      if (Math.abs(d) > 6) { sister.x += Math.sign(d) * dt * 520; sister.face = Math.sign(d); sister.step += dt * 11; } else { sister.step = 0; sister.face = 1; }
      sister.el.style.opacity = left && Math.abs(d) < 60 ? 0 : 1;
      world.drawDoll(sister);
    }

    function loop(now) {
      if (over) return;
      if (isPaused()) { last = now; requestAnimationFrame(loop); return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      background(dt);
      if (!busy) {
        spend(m, world.near?.id === 'door' && !world.held.size ? 'wait' : 'walk', dt * MINUTES_PER_SECOND);
        refresh();
      }
      sibling(dt);
      world.update(dt);
      hud();
      requestAnimationFrame(loop);
    }

    function end() {
      for (const id of ['hud', 'note', 'stick']) $(id).hidden = true;
      clearInterval(keeping);
      music(null);
      say('');
      sister.el.remove();
      $('world').hidden = true;
      world.setSpots([]);
      removeEventListener('keydown', keys);
      finish(m);
    }

    const keys = (e) => {
      if (busy || over || e.repeat || isPaused()) return;
      if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') { const a = world.near?.actions[0]; if (a && !document.activeElement?.dataset?.use) use(a[0]); }
    };
    $('note').onclick = () => { if (busy) { hush(); play('toss'); } else use('phone'); }; // busy hands swipe it away
    addEventListener('keydown', keys);
    const snapshot = () => keep({ m, x: world.player.x, story: world.player.story, leaves, left });
    const keeping = setInterval(snapshot, 1000);
    world.keep = () => { if (!over) snapshot(); };

    (async () => {
      world.use = use;
      $('world').hidden = false;
      world.resize();
      world.reset(saved?.x ?? 480, saved?.story ?? 0);
      world.dress(lookOf(m));
      world.setSpots([]);
      world.fx('');
      world.pace = 1;
      world.freeze(true);
      world.update(0);
      onStart?.(m);
      if (!m.awake) { music(null); await alarm(m, game); }
      m.awake = true;
      music('day', () => Math.min(1, Math.max(0, (m.clock - m.alarm) / (LEAVE_BY - m.alarm))));
      if (m.overslept) { m.clock = 9 * 60 + 15; over = true; end(); return; }
      for (const id of ['hud', 'stick']) $(id).hidden = false;
      busy = false;
      world.freeze(false);
      last = performance.now();
      say(`${m.day.sky}. ${m.day.plan}. Be out the door by 7:40.`, 5);
      requestAnimationFrame(loop);
    })();
  });
}
