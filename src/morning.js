// One morning in the house, from the alarm to the front door.
import { person, line, shape, INK } from './art/people.js';
import { puff, toast as toastArt } from './art/kit.js';
import { FLOOR_Y } from './art/townhouse.js';
import { DONE, LEAVE_BY, MINUTES_PER_SECOND, SIBLING, LAST_NIGHT, bestOutfit, bedtime, clamp, formatTime, newMorning, spend, toastState } from './rules.js';
import { BATHROOM_DOOR } from './world.js';
import { $, say } from './ui.js';
import { play } from './sound.js';
import { alarm } from './tasks/alarm.js';
import { clothes } from './tasks/clothes.js';
import { teeth } from './tasks/teeth.js';
import { hair } from './tasks/hair.js';
import { eyeliner } from './tasks/eyeliner.js';
import { socks } from './tasks/socks.js';
import { phone } from './tasks/phone.js';

const TASKS = { clothes, teeth, hair, liner: eyeliner, socks, phone };
const NOTES = ['you HAVE to see this', '3 new videos', 'lol look', 'group chat: 47 messages', 'someone liked your photo'];

export const lookOf = (m) => ({ ...m.outfit, socks: m.socks, liner: m.liner, bedhead: m.hair >= DONE ? false : m.hair > 0.4 ? 'half' : true });

/** Plays the whole morning. Resolves with what happened. */
export function playMorning(world, dayIndex, prep, onStart) {
  return new Promise((finish) => {
    const m = newMorning(dayIndex, prep, dayIndex === 0 ? LAST_NIGHT : bedtime(prep));
    let busy = true, over = false, toastAt = null, toastWas = '', todoWas = '', spotKey = '', knocks = 0, breathing = false, last = performance.now();
    let leaves = SIBLING.enters + SIBLING.stays, buzzAt = m.clock + 9 + Math.random() * 3, buzzLeft = 0, floorTime = 0, left = false;
    const sister = world.doll({ top: 'tank', bottom: 'shorts', armUp: true, style: 'buns' });
    sister.x = 1240; sister.y = FLOOR_Y[0];
    // If you beat her to the bathroom, it's yours until you walk out.
    const occupied = () => m.clock >= SIBLING.enters && m.clock < leaves && !left && world.room !== 'bathroom';

    const game = {
      look: () => lookOf(m),
      spend: (what, min) => spend(m, what, min),
      time: (dt, what) => spend(m, what, dt * MINUTES_PER_SECOND),
    };

    const run = async (task) => {
      busy = true; world.freeze(true); $('stage').classList.add('busy');
      await task(m, game);
      world.dress(lookOf(m));
      busy = false; world.freeze(false); $('stage').classList.remove('busy');
      last = performance.now();
    };

    const USE = {
      clothes: () => run(TASKS.clothes), teeth: () => run(TASKS.teeth), hair: () => run(TASKS.hair), liner: () => run(TASKS.liner), socks: () => run(TASKS.socks),
      laidOut() { m.outfit = bestOutfit(m.day); m.dressed = true; m.stress -= 10; spend(m, 'clothes', 1); world.dress(lookOf(m)); play('good'); say('Past you is a genius.'); },
      paired() { m.socks = ['dotBlue', 'dotBlue']; m.stress -= 10; spend(m, 'socks', 0.5); world.dress(lookOf(m)); play('good'); say('Two. Matching. Already.'); },
      knock() {
        knocks += 1; leaves -= 2.5; m.stress += 3; play('knock');
        say(['“HURRY UP!”  “I JUST GOT IN HERE!”', '“HURRY UP!!”  “OKAY, OKAY!”', '“PLEASE!!!”  “You’re so dramatic.”'][Math.min(2, knocks - 1)], 2.6);
      },
      leaveHer() { m.stress -= 5; say('Fine. Something else first.'); world.player.x -= 40; world.player.face = -1; },
      cook() { toastAt = m.clock; spend(m, 'toast', 0.5); play('click'); say('It’ll pop when it pops.'); },
      eat() { m.ate = toastState(m, toastAt) === 'burnt' ? 'burnt' : 'toast'; m.stress += m.ate === 'burnt' ? 5 : -8; toastAt = null; spend(m, 'toast', 1.5); play(m.ate === 'burnt' ? 'bad' : 'good'); say(m.ate === 'burnt' ? 'Crunchy. Mostly charcoal.' : 'Warm toast. Things are okay.'); },
      toss() { toastAt = null; m.stress += 4; play('toss'); say('Into the bin.'); },
      phone: () => { buzzLeft = 0; $('note').hidden = true; return run(TASKS.phone); },
      go() { over = true; world.freeze(true); play('door'); end(); },
    };
    const use = (id) => { if (!busy && !over) USE[id]?.(); };

    // What you can do right now, and where
    function spotsNow() {
      const t = toastState(m, toastAt), list = [];
      list.push({ id: 'closet', x: 712, story: 0, h: 405, done: m.dressed, actions: m.dressed ? [['clothes', 'Change clothes']] : prep.includes('clothes') ? [['laidOut', 'Wear what you laid out']] : [['clothes', 'Get dressed']] });
      list.push({ id: 'basket', x: 1536, story: 0, h: 400, done: m.socks.length > 0, actions: m.socks.length ? [['socks', 'Dig again']] : prep.includes('socks') ? [['paired', 'Grab the pair']] : [['socks', 'Find socks']] });
      if (occupied()) list.push({ id: 'door', x: BATHROOM_DOOR - 30, story: 0, h: 405, busy: true, actions: [['knock', 'HURRY UP!'], ['leaveHer', 'Leave her be']] });
      else list.push({ id: 'sink', x: 1800, story: 0, h: 400, done: m.teeth >= DONE && m.hair >= DONE, actions: [...(m.teeth < DONE ? [['teeth', 'Brush teeth']] : []), ...(m.hair < DONE ? [['hair', 'Brush hair']] : []), ['liner', m.liner[0] === 'none' ? 'Eyeliner' : 'Redo eyeliner']] });
      if (!m.ate) list.push({ id: 'toaster', x: 272, story: 1, h: 400, actions: t === 'empty' ? [['cook', 'Make toast']] : t === 'cooking' ? [] : t === 'ready' ? [['eat', 'Eat toast']] : [['eat', 'Eat it anyway'], ['toss', 'Throw it out']] });
      list.push({ id: 'exit', x: 2157, story: 1, h: 405, exit: true, actions: [['go', 'Leave']] });
      return list;
    }

    function houseArt() {
      const t = toastState(m, toastAt), f = FLOOR_Y[1];
      const smoke = t === 'burnt' ? `<g class="smoke">${puff(272, f - 260)}</g>` : '';
      const slice = t === 'ready' || t === 'burnt' ? toastArt(238, f - 268, 0.68, t === 'burnt' ? '#3a2a30' : '#e8a04c') : '';
      const lock = occupied() ? `${shape(`M${BATHROOM_DOOR + 6} ${FLOOR_Y[0]} V${FLOOR_Y[0] - 330} h24 V${FLOOR_Y[0]} Z`, 'var(--door)')}${line(`M${BATHROOM_DOOR - 4} ${FLOOR_Y[0] - 150} v26`, '#ffe04a', 12)}<g transform="translate(${BATHROOM_DOOR + 44} ${FLOOR_Y[0] - 452})"><rect width="196" height="58" rx="14" fill="#f0322b" stroke="${INK}" stroke-width="6"/><text x="98" y="40" text-anchor="middle" font-family="Figtree" font-weight="800" font-size="31" fill="#fff">OCCUPIED</text></g>
        ${[0, 1, 2, 3, 4].map((i) => line(`M${2206 + i * 14} ${FLOOR_Y[0] - 330} v${190 - i * 6}`, '#7cc4ff', 4)).join('')}` : '';
      const outfit = prep.includes('clothes') && !m.dressed ? `<g transform="translate(470 ${FLOOR_Y[0] - 160}) scale(.24)">${person({ ...bestOutfit(m.day) }).replace('<g>', '<g opacity="0">')}</g>` : '';
      return smoke + slice + lock + outfit;
    }

    function refresh() {
      const list = spotsNow(), key = JSON.stringify([list.map((s) => [s.id, s.done, s.actions]), toastState(m, toastAt), occupied()]);
      if (key === spotKey) return;
      spotKey = key;
      world.setSpots(list);
      world.fx(houseArt());
      world.lockBathroom(occupied());
    }

    function hud() {
      $('clock').textContent = formatTime(m.clock);
      $('clock').classList.toggle('late', Math.floor(m.clock) >= LEAVE_BY);
      $('stress').firstElementChild.style.width = `${m.stress}%`;
      $('worry').style.opacity = clamp((m.stress - 50) / 60, 0, 0.8);
      const todo = [['Get dressed', m.dressed], ['Brush teeth', m.teeth >= DONE, m.teeth > 0.1], ['Brush hair', m.hair >= DONE, m.hair > 0.1], ['Find socks', m.socks.length > 0], ['Eat something', m.ate !== null], ['Eyeliner <small>if you want</small>', m.liner[0] !== 'none']]
        .map(([name, done, half]) => `<li class="${done ? 'done' : half ? 'half' : ''}">${name}${half && !done ? ' <small>kind of</small>' : ''}</li>`).join('');
      if (todo !== todoWas) { todoWas = todo; $('todo').innerHTML = todo; }
      const t = toastState(m, toastAt);
      $('toast').hidden = m.ate !== null || t === 'empty';
      $('toast').textContent = { cooking: 'Toasting…', ready: 'Toast is ready!', burnt: 'Something’s burning' }[t] ?? '';
      $('toast').className = `chip ${t}`;
    }

    function background(dt) {
      // Runs while you walk and while you're busy with something else.
      const t = toastState(m, toastAt);
      if (t !== toastWas) { if (t === 'ready') play('pop'); if (t === 'burnt') { play('bad'); m.stress += 6; } toastWas = t; }
      if (!prep.includes('phone') && !m.overslept) {
        if (buzzLeft > 0) {
          buzzLeft -= dt;
          if (Math.floor(buzzLeft * 0.8) !== Math.floor((buzzLeft + dt) * 0.8)) play('buzz');
          if (buzzLeft <= 0) { $('note').hidden = true; buzzAt = m.clock + 7 + Math.random() * 5; m.stress += 2; }
        } else if (!busy && m.clock > buzzAt) { buzzLeft = 5; $('note').lastElementChild.textContent = NOTES[Math.floor(Math.random() * NOTES.length)]; $('note').hidden = false; play('buzz'); }
        if (busy) { $('note').hidden = true; if (buzzLeft > 0) { buzzLeft = 0; buzzAt = m.clock + 6; } }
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
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      background(dt);
      if (!busy) {
        if (floorTime > 0) {
          floorTime -= dt; spend(m, 'meltdown', dt * 1.6); m.stress = 100 - (2.6 - floorTime) * 20;
          if (floorTime <= 0) { world.freeze(false); $('breathe').hidden = false; }
        } else {
          const waiting = world.near?.id === 'door' && !world.held.size;
          spend(m, breathing ? 'breathe' : waiting ? 'wait' : 'walk', dt * MINUTES_PER_SECOND * (breathing ? 2.5 : 1));
          m.stress += breathing ? -dt * 13 : dt * (0.6 + (m.clock > LEAVE_BY - 8 ? 0.9 : 0) + (waiting ? 0.8 : 0));
          if (m.stress >= 100) { floorTime = 2.6; breathing = false; world.freeze(true); say('You sit on the floor for a minute.', 2.6); play('bad'); }
        }
        refresh();
      }
      m.stress = clamp(m.stress, 0, 100);
      sibling(dt);
      world.update(dt);
      hud();
      requestAnimationFrame(loop);
    }

    function end() {
      for (const id of ['hud', 'note', 'breathe', 'stick']) $(id).hidden = true;
      $('worry').style.opacity = 0;
      say('');
      sister.el.remove();
      $('world').hidden = true;
      world.setSpots([]);
      removeEventListener('keydown', keys);
      finish(m);
    }

    const keys = (e) => {
      if (busy || over || e.repeat) return;
      if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') { const a = world.near?.actions[0]; if (a && !document.activeElement?.dataset?.use) use(a[0]); }
    };
    const breathe = (on) => (e) => { e.preventDefault(); breathing = on && !busy && !floorTime; world.freeze(breathing || busy); $('breathe').classList.toggle('on', breathing); };
    $('breathe').onpointerdown = breathe(true);
    for (const stop of ['onpointerup', 'onpointerleave', 'onpointercancel']) $('breathe')[stop] = (e) => { if (breathing) breathe(false)(e); };
    $('note').onclick = () => use('phone');
    addEventListener('keydown', keys);

    (async () => {
      world.use = use;
      $('world').hidden = false;
      world.resize();
      world.reset(480, 0);
      world.dress(lookOf(m));
      world.setSpots([]);
      world.fx('');
      world.freeze(true);
      world.update(0);
      onStart?.(m);
      await alarm(m, game);
      if (m.overslept) { m.clock = 9 * 60 + 15; over = true; end(); return; }
      for (const id of ['hud', 'breathe', 'stick']) $(id).hidden = false;
      busy = false;
      world.freeze(false);
      last = performance.now();
      say(`${m.day.sky}. ${m.day.plan}. Be out the door by 7:40.`, 5);
      requestAnimationFrame(loop);
    })();
  });
}
