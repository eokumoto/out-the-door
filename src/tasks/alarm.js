import { person, shape, line, INK } from '../art/people.js';
import { box, flat, big, button, NIGHT, YELLOW } from '../art/kit.js';
import { MAX_SNOOZES, formatBedtime, formatSleep, sleepFor, SNOOZE_MINUTES, formatTime, spend } from '../rules.js';
import { scene, wait, say } from '../ui.js';
import { play } from '../sound.js';

/** One tap: get up, or take the very big Snooze button. After a late night, getting up fails a few times first. */
export async function alarm(m, game) {
  const far = m.prep.includes('phone');
  let up = 0, goal = 0, ring = 0; // up: how far out of bed you are, from 0 to 1
  const tired = `Bed at ${formatBedtime(m.bed)}. Only ${formatSleep(sleepFor(m.bed, m.alarm))} of sleep.`;
  const art = () => {
    const groggy = m.snoozes * 22;
    return `${flat(0, 0, 1600, 900, NIGHT)}${flat(200, 120, 520, 420, '#fffaf0', 90)}
      <g id="head"><svg x="230" y="60" width="470" height="808" viewBox="72 -20 256 440">${person({ mood: up > 0.6 ? 'stressed' : 'sleepy', bedhead: true })}</svg></g>
      <g id="phone"><g transform="${far ? 'translate(1330 180) scale(.42)' : 'translate(1200 340)'} rotate(9)">${box(-170, -300, 340, 600, INK, 50)}${flat(-148, -272, 296, 544, YELLOW, 30)}
        <text y="10" text-anchor="middle" font-family="Bagel Fat One" font-size="118" fill="${INK}">${formatTime(m.clock)}</text></g></g>
      <g id="blanket">${shape('M-40 1200 L-40 610 Q400 520 800 610 Q1200 520 1640 610 L1640 1200 Z', 'var(--accent)')}${line('M300 660 Q360 760 320 860', 'var(--accentB)', 16)}</g>
      <rect id="lids" width="1600" height="900" fill="#1a1026" opacity="0"/>
      <g id="choices">${far ? button('Get up', 'up', 800, 710, 420, { fill: YELLOW, size: 64, h: 130 })
        : button('Snooze', 'snooze', 560, 710, 400 + groggy * 2, { fill: YELLOW, size: 64 + groggy / 4, h: 130 + groggy }) + button('Get up', 'up', 1080 + groggy, 710, 300 - groggy, { size: 48 - groggy / 6 })}</g>`;
  };
  const result = await scene(art, {
    label: 'Alarm. Snooze or get up.',
    setup() { say(m.forced ? `${tired}${m.prep.length ? '' : ' You can fix that tonight.'}` : m.groggy ? `${tired} Everything feels slow.` : far ? 'The phone is all the way over there. No snoozing.' : 'Snooze, or get up?', 5); },
    tick(dt, s) {
      up += Math.sign(goal - up) * Math.min(Math.abs(goal - up), dt * 1.8);
      ring -= dt;
      if (ring <= 0) { ring = 1.1; play('alarm'); }
      game.time(dt, 'bed');
      s.find('#blanket').setAttribute('transform', `translate(0 ${up * 260})`);
      s.find('#head').setAttribute('transform', `translate(0 ${-up * 50})`);
      s.find('#phone').setAttribute('transform', `translate(${ring > 0.6 ? Math.sin(ring * 90) * 7 : 0} 0)`);
    },
    on: {
      async up(_, s) {
        if (s.busy) return;
        s.busy = true;
        play('step');
        if (!m.forced) {
          goal = 1;
          await wait(750);
          s.done('up');
          return;
        }
        // Too little sleep: you sit up halfway, then your body decides.
        m.forced -= 1;
        goal = 0.5;
        await wait(600);
        say('Five more minutes...', 3);
        goal = 0;
        await wait(700);
        doze(s);
      },
      snooze(_, s) { if (!s.busy) { m.forced = Math.max(0, m.forced - 1); doze(s); } },
    },
  });
  return result;

  async function doze(s) {
    s.busy = true;
    s.find('#lids').setAttribute('opacity', '1');
    s.find('#choices').style.display = 'none'; // eyes closed, nothing to press
    await wait(700);
    m.snoozes += 1;
    spend(m, 'snooze', SNOOZE_MINUTES);
    up = goal = 0;
    if (m.snoozes >= MAX_SNOOZES) { m.overslept = true; s.done('overslept'); return; }
    s.draw();
    s.busy = false;
    say(m.forced ? `${tired} Your eyes won’t open.` : ['', 'Ahh. That was nice.', 'Okay. This is the last one.', 'Oh no.'][m.snoozes]);
  }
}
