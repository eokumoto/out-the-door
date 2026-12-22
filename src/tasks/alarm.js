import { person, shape, line, INK } from '../art/people.js';
import { box, flat, big, button, NIGHT, YELLOW } from '../art/kit.js';
import { MAX_SNOOZES, formatBedtime, SNOOZE_MINUTES, formatTime, snoozeStress, spend } from '../rules.js';
import { scene, wait, say } from '../ui.js';
import { play } from '../sound.js';

/** Tap "Get up" faster than the blanket pulls you back, or take the very big Snooze button. */
export async function alarm(m, game) {
  const far = m.prep.includes('phone');
  let up = 0, ring = 0;
  const tired = `You went to bed at ${formatBedtime(m.bed)}.`;
  const art = () => {
    const groggy = m.snoozes * 22;
    return `${flat(0, 0, 1600, 900, NIGHT)}${flat(200, 120, 520, 420, '#fffaf0', 90)}
      <g id="head"><svg x="230" y="60" width="470" height="520" viewBox="72 -20 256 283">${person({ mood: up > 0.6 ? 'stressed' : 'sleepy', bedhead: true })}</svg></g>
      <g id="phone"><g transform="${far ? 'translate(1330 180) scale(.42)' : 'translate(1200 340)'} rotate(9)">${box(-170, -300, 340, 600, INK, 50)}${flat(-148, -272, 296, 544, YELLOW, 30)}
        <text y="10" text-anchor="middle" font-family="Bagel Fat One" font-size="118" fill="${INK}">${formatTime(m.clock)}</text></g></g>
      <g id="blanket">${shape('M-40 1200 L-40 610 Q400 520 800 610 Q1200 520 1640 610 L1640 1200 Z', 'var(--accent)')}${line('M300 660 Q360 760 320 860', 'var(--accentB)', 16)}</g>
      <rect id="lids" width="1600" height="900" fill="#1a1026" opacity="0"/>
      ${far ? button('Get up', 'up', 800, 740, 420, { fill: YELLOW, size: 64, h: 130 })
        : button('Snooze', 'snooze', 560, 740, 400 + groggy * 2, { fill: YELLOW, size: 64 + groggy / 4, h: 130 + groggy }) + button('Get up', 'up', 1080 + groggy, 740, 300 - groggy, { size: 48 - groggy / 6 })}
      <rect x="500" y="846" width="600" height="26" rx="13" fill="#fff" opacity=".35"/><rect id="bar" x="500" y="846" width="0" height="26" rx="13" fill="${YELLOW}"/>`;
  };
  const result = await scene(art, {
    label: 'Alarm. Snooze or get up.',
    setup() { say(m.forced ? `${tired} Try to get up.` : far ? 'The phone is all the way over there. Keep tapping Get up.' : 'Keep tapping Get up, or snooze.', 5); },
    tick(dt, s) {
      up = Math.max(0, up - dt * (far ? 0.12 : 0.2 + m.snoozes * 0.05));
      ring -= dt;
      if (ring <= 0) { ring = 1.1; play('alarm'); }
      game.time(dt, 'bed');
      m.stress += dt * 1.2;
      s.find('#bar').setAttribute('width', 600 * up);
      s.find('#blanket').setAttribute('transform', `translate(0 ${up * 260})`);
      s.find('#head').setAttribute('transform', `translate(0 ${-up * 50})`);
      s.find('#phone').setAttribute('transform', `translate(${ring > 0.6 ? Math.sin(ring * 90) * 7 : 0} 0)`);
    },
    on: {
      up(_, s) {
        play('step');
        up += far ? 0.24 : 0.16;
        if (m.forced && up > 0.72 && !s.busy) {
          // Too little sleep: your body decides.
          m.forced -= 1;
          say(far ? 'You sit up. You lie back down.' : 'Your hand hits snooze on its own.', 3);
          return doze(s, true);
        }
        if (up >= 1 && !s.busy) s.done('up');
        return undefined;
      },
      snooze(_, s) { if (!s.busy) { m.forced = Math.max(0, m.forced - 1); doze(s); } },
    },
  });
  return result;

  async function doze(s, byItself = false) {
    s.busy = true;
    if (byItself) await wait(900);
    s.find('#lids').setAttribute('opacity', '1');
    await wait(700);
    m.snoozes += 1;
    m.stress += snoozeStress(m.snoozes);
    spend(m, 'snooze', SNOOZE_MINUTES);
    up = 0;
    if (m.snoozes >= MAX_SNOOZES) { m.overslept = true; s.done('overslept'); return; }
    s.draw();
    s.busy = false;
    say(m.forced ? `${tired} Your eyes won’t open.` : ['', 'Ahh. That was nice.', 'Okay. This is the last one.', 'Oh no.'][m.snoozes]);
  }
}
