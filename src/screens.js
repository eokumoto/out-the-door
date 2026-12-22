// Everything that isn't the morning itself: home, how to play, cutscenes, night, receipts, endings.
import { person, line, dot, shape, INK, S, SKINS, HAIRS, HAIR_STYLES, setPlayerMakeup, setPlayerStyle } from './art/people.js';
import { ICONS } from './art/icons.js';
import { at, big, box, bubble, bust, button, flat, phoneIcon, rays, receiptArt, skip, sockAt, text, NIGHT, YELLOW } from './art/kit.js';
import { backLayer, frontLayer } from './art/townhouse.js';
import { ENDINGS, ALARMS, ENOUGH, FULL, LEAVE_BY, PREP, WAKE, bedtime, clamp, energyFor, formatBedtime, formatTime, tiredness, endingIds, forgotten, goodDay, isLate, niceMakeup, scoreOf, DECENT, outfitFlaw, reactions, receipt } from './rules.js';
import { isTouch, load, save, scene } from './ui.js';
import { play } from './sound.js';

const MESS = { top: 'shirt', bottom: 'pajamas', shoes: 'slides', socks: ['stripeRed', 'dotNavy'], liner: ['clean', 'wild'], bedhead: true, mood: 'stressed' };
const KIDS = [{ skin: '#97592f', hair: '#2b1b26', style: 'curls' }, { skin: '#fbd9bd', hair: '#c8632b', style: 'short' }, { skin: '#c98556', hair: '#2b1b26', style: 'long' }];

export const me = load('me', { skin: SKINS[1], hair: HAIRS[0], style: 'bob' });
me.makeup ??= true;
export function applyMe() {
  document.documentElement.style.setProperty('--skin', me.skin);
  document.documentElement.style.setProperty('--hair', me.hair);
  setPlayerStyle(me.style);
  setPlayerMakeup(me.makeup);
  save('me', me);
}

const PICKED = '#a06bff';
export function home(canContinue) {
  const house = `<svg class="wide" width="1600" height="900" viewBox="-420 -330 2700 1519">${backLayer()}${frontLayer().replaceAll('class="shade"', 'opacity="0"')}</svg>`;
  const ring = (on) => `stroke="${on ? PICKED : INK}" stroke-width="7"`; // the same thin outline for everything you pick
  const change = (key) => (el, s) => { play('click'); me[key] = el.dataset.v; applyMe(); s.draw(); };
  return scene(() => `${house}
    ${big('Out the', 440, 270, 170, { turn: -3, edge: 38 })}${big('Door', 490, 440, 220, { fill: YELLOW, turn: -3, edge: 38 })}
    ${canContinue ? button('Continue', 'continue', 450, 610, 440, { fill: YELLOW, size: 68, h: 136 }) + button('New game', 'start', 190, 770, 250, { size: 38 }) + button('How to play', 'how', 467, 770, 270, { size: 38 }) + button('Endings', 'endings', 730, 770, 220, { size: 38 })
      : button('Start', 'start', 440, 610, 440, { fill: YELLOW, size: 68, h: 136 }) + button('How to play', 'how', 300, 770, 330, { size: 42 }) + button('Endings', 'endings', 640, 770, 270, { size: 42 })}
    <rect x="900" y="60" width="640" height="780" rx="44" fill="#ffe9f2" ${S}/><rect x="930" y="90" width="260" height="620" rx="30" fill="var(--tile)"/>${at(person({ liner: ['clean', 'clean'], blush: 1, lips: true }), 1060, 690, 0.74)}
    <g class="btn" role="switch" tabindex="0" data-do="makeup" aria-checked="${me.makeup}" aria-label="Makeup"><rect x="930" y="728" width="260" height="82" rx="30" fill="#fff" ${S}/>${text('Makeup', 952, 781, 34, { anchor: 'start' })}<rect x="1094" y="748" width="78" height="42" rx="21" fill="${me.makeup ? PICKED : '#d8cfe0'}" ${S}/><circle cx="${me.makeup ? 1151 : 1115}" cy="769" r="15" fill="#fff" stroke="${INK}" stroke-width="5"/></g>
    ${text('Skin', 1218, 140, 38, { anchor: 'start' })}${SKINS.map((c, i) => `<g class="btn" role="button" tabindex="0" data-do="skin" data-v="${c}" aria-label="Skin ${i + 1}"><circle cx="${1244 + i * 62}" cy="196" r="24" fill="${c}" ${ring(me.skin === c)}/></g>`).join('')}
    ${text('Hair color', 1218, 296, 38, { anchor: 'start' })}${HAIRS.map((c, i) => `<g class="btn" role="button" tabindex="0" data-do="hair" data-v="${c}" aria-label="Hair color ${i + 1}"><circle cx="${1250 + (i % 3) * 92}" cy="${356 + Math.floor(i / 3) * 78}" r="30" fill="${c}" ${ring(me.hair === c)}/></g>`).join('')}
    ${text('Hair', 1218, 530, 38, { anchor: 'start' })}${HAIR_STYLES.map((h, i) => `<g class="btn" role="button" tabindex="0" data-do="style" data-v="${h}" aria-label="Hair: ${h}"><rect x="${1216 + (i % 3) * 102}" y="${552 + Math.floor(i / 3) * 130}" width="92" height="118" rx="20" fill="#fff" ${ring(me.style === h)}/><svg x="${1220 + (i % 3) * 102}" y="${558 + Math.floor(i / 3) * 130}" width="84" height="106" viewBox="72 0 256 323">${person({ style: h })}</svg></g>`).join('')}`,
  { label: 'Out the Door, home', on: { skin: change('skin'), hair: change('hair'), style: change('style'), makeup(_, s) { play('click'); me.makeup = !me.makeup; applyMe(); s.draw(); } } });
}

export const howTo = () => scene(`${flat(0, 0, 1600, 900, 'var(--accent)')}${big('How to play', 800, 140, 110)}
  ${[['Walk', isTouch() ? 'Use the joystick' : 'WASD or arrow keys'], ['Do things', isTouch() ? 'Tap when you’re close' : 'Click when you’re close'], ['Watch the clock', 'Leave by 7:40'], ['Prep at night', 'Make tomorrow easier']].map(([a, b], i) => `<rect x="${60 + i * 380}" y="210" width="340" height="470" rx="34" fill="#fffaf0" ${S}/>${text(a, 230 + i * 380, 590, 40)}${text(b, 230 + i * 380, 638, 28, { w: 500 })}`).join('')}
  ${at(person({ top: 'hoodie', bottom: 'jeans', shoes: 'sneakers' }), 230, 520, 0.36)}${line('M110 400 H70 l20 -20 M70 400 l20 20', INK, 10)}${line('M350 400 H390 l-20 -20 M390 400 l-20 20', INK, 10)}
  <circle cx="610" cy="380" r="120" fill="${YELLOW}"/>${sockAt('dotBlue', 590, 372, 1)}${sockAt('dotBlue', 640, 400, 1)}
  <circle cx="990" cy="380" r="112" fill="#fff" ${S}/>${line('M990 380 V304', INK, 14)}${line('M990 380 L944 424', '#f0322b', 14)}${dot(990, 380, 12, INK)}
  <circle cx="1370" cy="380" r="112" fill="${NIGHT}" ${S}/><path d="M1400 306 a80 80 0 1 0 44 118 a66 66 0 0 1 -44 -118 Z" fill="${YELLOW}"/>${dot(1420, 350, 7, '#fff')}
  ${button('Got it', 'ok', 800, 790, 300, { fill: YELLOW, size: 54, h: 110 })}`, { label: 'How to play. Walk with WASD or arrow keys. Click things when you are close. Leave by 7:40. Every night you get ready for the next day.' });

// Plays panels one after another. A click anywhere jumps to the next one, Skip to leave them all.
async function panels(list) {
  for (const [i, { art, label, seconds = 2.6, sound }] of list.entries()) {
    let left = seconds;
    if (sound) play(sound);
    const how = await scene(`<g class="btn" data-do="next"><rect width="1600" height="900" opacity="0"/>${art}</g>${skip()}`, { label, className: 'panel', tick(dt, s) { left -= dt; if (left <= 0) s.done('next'); } });
    if (how === 'skip') return;
  }
}

// Small bits of acting for the school scenes: you walk in, and people turn to look at you.
const walkIn = (art, from = 'left') => `<g class="walk-in from-${from}"><g class="waddle">${art}</g></g>`;
// Circles what they mean, so it's clear.
const circled = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${YELLOW}" stroke-width="13" stroke-dasharray="26 16"/>`;
const turning = (art, to = 'left') => `<g class="turning to-${to}">${art}</g>`;
const REACTIONS = {
  teeth: (look, m) => ({ label: m.teeth < 0.4 ? 'Someone smells your breath. Ew.' : 'You only half brushed. Someone can tell.', sound: 'bad', art: `${flat(0, 0, 1600, 900, 'var(--hall)')}${flat(0, 760, 1600, 140, 'var(--floor)')}${line('M-800 760 H2400', INK, 9)}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => box(20 + i * 200, 90, 180, 670, i % 2 ? '#7cc4ff' : '#2f6fed', 6) + line(`M${60 + i * 200} 150 h100 M${60 + i * 200} 184 h100`, INK, 7)).join('')}
    ${walkIn(at(person(look), 460, 850, 0.9))}<path d="M600 330 q50 -50 100 0 t100 0 M600 390 q50 -50 100 0 t100 0" fill="none" stroke="#5ccf5a" stroke-width="24" stroke-linecap="round"/>${turning(at(person({ top: 'tee', bottom: 'jeans', shoes: 'sneakers', mood: 'stressed', ...KIDS[1] }), 1180, 850, 0.9, 1, 8))}<g class="pop late">${m.teeth < 0.4 ? bubble('ew, your BREATH', 1000, 190, 470, 50) : bubble('is that garlic breath?', 1000, 190, 520, 46)}</g>` }),
  shower: (look) => ({ label: 'No shower. Someone can tell.', sound: 'bad', art: `${flat(0, 0, 1600, 900, '#8fd9cf')}${flat(0, 760, 1600, 140, 'var(--floor)')}${line('M-800 760 H2400', INK, 9)}
    ${walkIn(at(person(look), 460, 850, 0.9))}<g fill="none" stroke="#7aa83a" stroke-width="16" stroke-linecap="round">${[300, 460, 620].map((x) => `<path d="M${x} 210 q-34 -40 0 -80 t0 -80"/>`).join('')}</g>${turning(at(person({ top: 'striped', bottom: 'shorts', shoes: 'sneakers', mood: 'stressed', ...KIDS[0] }), 1200, 850, 0.9, 1, 7))}<g class="pop late">${bubble('did you skip your shower?', 1100, 160, 640, 46)}</g>` }),
  keys: () => ({ label: 'After school you have no keys. Your sister looks at you through the window: hurry up?', sound: 'knock', seconds: 3.2, art: `${flat(0, 0, 1600, 900, '#ff9f6b')}${flat(0, 770, 1600, 130, '#5fbf6b')}${flat(560, 0, 1040, 770, 'var(--tile)')}${line('M560 0 V770 M-800 770 H2400', INK, 9)}
    ${box(660, 190, 300, 580, 'var(--door)', 10)}${dot(920, 500, 16, YELLOW)}${box(1080, 230, 400, 350, 'var(--glass)', 14)}<svg x="1130" y="262" width="300" height="314" viewBox="72 0 256 268">${person({ top: 'tank', style: 'buns' })}</svg>${line('M1080 230 h400 v350 h-400 Z', INK, 14)}
    ${at(person({ top: 'hoodie', bottom: 'jeans', shoes: 'sneakers', bag: true, mood: 'stressed' }), 380, 860, 0.9)}${text('4:05 PM. No keys.', 60, 90, 44, { anchor: 'start' })}<g class="pop late">${bubble('hurry up?', 1280, 140, 300, 50)}</g>` }),
  clothes: (look, m, { slot, words } = outfitFlaw(m)) => ({ label: `A classmate looks at your outfit: ${words}`, seconds: 3, art: `${flat(0, 0, 1600, 900, '#ff9ec4')}${flat(0, 760, 1600, 140, '#e36a9f')}${line('M-800 760 H2400', INK, 9)}${walkIn(at(person(look), 400, 860, 0.92))}${turning(at(person({ top: 'hoodie', bottom: 'jeans', shoes: 'hightops', ...KIDS[0] }), 1000, 850, 0.86))}${turning(at(person({ top: 'sweater', bottom: 'trousers', shoes: 'loafers', ...KIDS[2] }), 1300, 850, 0.86))}<g class="pop late"><ellipse cx="400" cy="${{ top: 450, bottom: 650, shoes: 838 }[slot]}" rx="${{ top: 165, bottom: 130, shoes: 135 }[slot]}" ry="${{ top: 135, bottom: 140, shoes: 48 }[slot]}" fill="none" stroke="${YELLOW}" stroke-width="13" stroke-dasharray="26 16"/>${bubble(words, 800, 120, words.length * 23 + 90, 44)}</g><g class="pop" style="animation-delay:.7s">${bubble('kind of iconic', 1340, 170, 350, 40)}</g>` }),
  hair: (look, m) => ({ label: 'Your hair still looks slept on, and someone noticed.', art: `${flat(0, 0, 1600, 900, 'var(--tile)')}${walkIn(bust(look, 120, 130, 620))}${turning(bust({ top: 'sweater', ...KIDS[2] }, 880, 160, 600))}<g class="pop late">${circled(430, 270, 240, 170)}${m.hair > 0.4 ? bubble('you only brushed half your hair', 1090, 90, 740, 46) : bubble('did you brush your hair?', 1120, 90, 600, 48)}</g>` }),
  liner: (look) => ({ label: 'Your eyeliner is uneven, and someone noticed.', art: `${flat(0, 0, 1600, 900, 'var(--hall)')}${walkIn(bust(look, 120, 160, 600))}${turning(bust({ top: 'tee', ...KIDS[1] }, 880, 160, 600))}<g class="pop late">${circled(420, 462, 190, 66)}${bubble('is your eyeliner… uneven?', 1120, 90, 640, 48)}</g>` }),
  blush: (look) => ({ label: 'That is a lot of blush, and someone noticed.', art: `${flat(0, 0, 1600, 900, 'var(--tile)')}${walkIn(bust(look, 120, 160, 600))}${turning(bust({ top: 'striped', ...KIDS[0] }, 880, 160, 600))}<g class="pop late">${circled(420, 505, 220, 70)}${bubble('that’s a LOT of blush', 1120, 90, 540, 48)}</g>` }),
  greatMakeup: (look, m) => ({ label: 'Someone loves your makeup.', sound: 'good', art: `${rays(420, 420, '#ffd1e4', '#ffe1ee')}${walkIn(bust(look, 120, 160, 600))}${turning(bust({ top: 'floral', ...KIDS[2] }, 880, 160, 600))}<g class="pop late">${bubble(m.liner[0] === 'clean' ? 'your eyeliner is SO good' : m.blush ? 'your blush is so cute!' : 'love your lipstick!', 1120, 90, 620, 48)}</g>` }),
  socks: (look, m) => ({ label: 'Your socks do not match, and someone noticed.', art: `${flat(0, 0, 1600, 900, 'var(--tile)')}${flat(0, 760, 1600, 140, 'var(--floor)')}${line('M-800 760 H2400', INK, 9)}${sockAt(m.socks[0], 420, 430, 3.2, -4)}${sockAt(m.socks[1], 900, 430, 3.2, 5)}${turning(at(person({ top: 'tank', bottom: 'jeans', shoes: 'sneakers', ...KIDS[0] }), 1370, 850, 0.84))}<g class="pop late">${bubble('your socks don’t match!', 1240, 130, 580, 46)}</g>` }),
  hungry: (look) => ({ label: 'Your stomach growls during a silent test.', sound: 'growl', art: `${flat(0, 0, 1600, 900, '#8fd9cf')}${box(150, 70, 700, 240, '#1f6b57', 14)}${text('Test. No talking.', 500, 212, 60, { fill: '#fff' })}${at(person({ ...look, bag: false, mood: 'stressed' }), 800, 1010, 0.95)}${box(520, 690, 560, 50, '#f7c948', 12)}${line('M560 740 V900', INK, 16)}${line('M1040 740 V900', INK, 16)}${turning(at(person({ top: 'tee', bottom: 'jeans', ...KIDS[0] }), 250, 990, 0.8), 'right')}${turning(at(person({ top: 'tank', bottom: 'jeans', ...KIDS[2] }), 1350, 990, 0.8))}<g class="pop">${big('GRRROWL', 800, 840, 150, { fill: YELLOW, turn: -6, edge: 32 })}</g>` }),
  nothing: (look) => ({ label: 'Nobody notices anything. That is the win.', sound: 'good', art: `${flat(0, 0, 1600, 900, '#8fd9cf')}${flat(0, 760, 1600, 140, 'var(--floor)')}${line('M-800 760 H2400', INK, 9)}${KIDS.map((k, i) => turning(at(person({ top: ['tee', 'hoodie', 'floral'][i], bottom: 'jeans', shoes: 'sneakers', ...k }), 260 + i * 270, 850, 0.84), 'right')).join('')}${walkIn(at(person(look), 1260, 860, 0.92), 'right')}<g class="pop late">${bubble('morning!', 520, 130, 260, 46)}</g>` }),
};
export function schoolScene(m, look) {
  const nice = niceMakeup(m), all = reactions(m).filter((id) => id !== 'keys' && !(nice && id === 'nothing'));
  return panels([...all.slice(0, nice ? 3 : 4), ...(nice ? ['greatMakeup'] : []), ...(m.keys ? [] : ['keys'])].map((id) => REACTIONS[id](look, m)));
}

const minutes = (n) => `${n} min`;
const footer = (m) => {
  const by = Math.floor(m.clock) - LEAVE_BY;
  return [`Left at ${formatTime(m.clock)}`, m.overslept ? 'missed it' : by > 0 ? `${by} min late` : by < 0 ? `${-by} min early` : 'on time'];
};
const rowsOf = (m, max) => {
  const rows = receipt(m), top = rows.slice(0, rows.length > max ? max - 1 : max), rest = rows.slice(top.length).reduce((s, r) => s + r.minutes, 0);
  return [...top.map((r) => [r.name, minutes(r.minutes)]), ...(rest ? [['Everything else', minutes(rest)]] : [])];
};

// Two receipts side by side: where the time went, and what you forgot in red. Long ones shrink to fit.
function receipts(m, x, y, tall) {
  const lost = forgotten(m), red = lost.length ? lost.map(([words, points]) => [words, `−${points}`, '#d4211b']) : [['Forgot nothing!', '']], time = rowsOf(m, 7);
  const k = Math.min(0.86, tall / (240 + Math.max(red.length, time.length) * 58)), wide = 520 * 0.86 + 40;
  const at = (i) => x + i * wide + (520 * (0.86 - k)) / 2;
  return receiptArt(at(0), y, m.day.name, time, footer(m), { turn: -2, k, good: !isLate(m) && !m.overslept }) + receiptArt(at(1), y, 'Points', red, ['Score', `${scoreOf(m)} / 100`], { turn: 2, k, good: scoreOf(m) >= DECENT });
}

export function receiptScene(m, look) {
  const late = isLate(m), by = Math.floor(m.clock) - LEAVE_BY, good = goodDay(m);
  play(good ? 'good' : 'bad');
  const [one, two] = m.overslept ? ['You slept', 'through it'] : late ? [`${by} minute${by === 1 ? '' : 's'}`, 'late'] : ['On time.', good ? 'Nice.' : 'But…'];
  return scene(`${flat(0, 0, 1600, 900, 'var(--band)')}<g class="print">${receipts(m, 50, 60, 780)}</g>
    ${big(one, 1290, 190, 104, { fill: YELLOW })}${big(two, 1290, 306, 104, { fill: late ? YELLOW : '#fff' })}${at(person({ ...look, mood: late ? 'stressed' : 'calm' }), 1290, 1080, 0.96)}${button('Get ready for Tuesday', 'next', 1280, 810, 560, { fill: YELLOW, size: 46, h: 104 })}`, { label: `${m.day.name} receipt. ${footer(m).join(', ')}. Score ${scoreOf(m)} of 100. ${forgotten(m).map(([words, points]) => `${words}, minus ${points}`).join('. ')}` });
}

export const lockIn = (late) => panels([
  ...(late ? [{ label: 'Ugh.', sound: 'bad', seconds: 1.1, art: `${rays(800, 430, 'var(--accent)', 'var(--accentB)')}<g class="no">${bust({ ...MESS, liner: [], top: 'hoodie' }, 460, 300, 680)}</g><g class="pop">${big('UGH.', 800, 270, 270, { turn: -5, edge: 44 })}</g>` }] : []),
  { label: late ? 'Not tomorrow.' : 'Tomorrow, easier.', sound: 'good', seconds: 1.5, art: `${rays(800, 520, NIGHT, '#3a3488')}<g class="yes">${bust({ mood: 'calm' }, 480, 290, 640)}</g><g class="pop">${big(late ? 'Not tomorrow.' : 'Tomorrow, easier.', 800, 220, late ? 170 : 150, { fill: YELLOW, turn: -3, edge: 36 })}</g>` },
]);

const icon = (name, x, y, size) => ICONS[name].replace('width="100%" height="100%"', `x="${x}" y="${y}" width="${size}" height="${size}"`);
const NIGHT_ICONS = { clothes: 'clothes', socks: 'socks', breakfast: 'food', keys: 'keys', shower: 'shower' };
/** The night before `day`: pick your prep and set the alarm. Prep makes bedtime later, an early alarm hurts, and both cost energy. */
export async function night(day, alarmBefore = WAKE) {
  const picked = new Set();
  let alarm = alarmBefore;
  const card = ([id, name], i) => {
    const x = 90 + (i % 3) * 480, y = 210 + Math.floor(i / 3) * 204, on = picked.has(id);
    return `<g class="btn" role="button" tabindex="0" data-do="pick" data-id="${id}" aria-pressed="${on}" aria-label="${name}"><rect x="${x}" y="${y}" width="460" height="172" rx="30" fill="${on ? YELLOW : '#fff'}" ${S}/>
      ${id === 'phone' ? phoneIcon(x + 8, y + 28, 1.2) : icon(NIGHT_ICONS[id], x + 20, y + 30, 112)}${text(name, x + 148, y + 99, 38, { anchor: 'start' })}
      ${on ? dot(x + 440, y + 12, 24, INK) + line(`M${x + 429} ${y + 12} l8 9 l15 -18`, YELLOW, 6) : ''}</g>`;
  };
  const step = (act, label, x, d) => `<g class="btn" role="button" tabindex="0" data-do="${act}" aria-label="${label}"><circle cx="${x}" cy="736" r="40" fill="${YELLOW}" ${S}/>${line(d, INK, 11)}</g>`;
  const plan = () => {
    const prep = [...picked], energy = energyFor(prep, alarm), { snoozes, groggy } = tiredness(prep, alarm), low = energy < ENOUGH;
    const cost = groggy && !snoozes ? 'You’ll start slow' : snoozes ? ['', 'You’ll snooze once', 'You’ll snooze twice', 'You’ll snooze 3 times', 'You’ll sleep right through it'][snoozes] : '';
    const label = (t, x) => text(t, x, 672, 32, { fill: '#c9b8ff', anchor: 'start' });
    return `${label('Bed', 90)}${text(formatBedtime(bedtime(prep)).replace(' ', '\u00a0'), 90, 752, 46, { fill: '#fff', anchor: 'start' })}
      ${label('Alarm', 420)}${step('earlier', 'Alarm 10 minutes earlier', 446, 'M428 736 h36')}${text(`${formatTime(alarm)} AM`, 612, 752, 46, { fill: YELLOW })}${step('later', 'Alarm 10 minutes later', 778, 'M760 736 h36 M778 718 v36')}
      ${label('Energy', 900)}<g role="img" aria-label="Energy ${energy} of ${FULL}">${Array.from({ length: FULL }, (_, i) => `<rect x="${900 + i * 103}" y="704" width="90" height="62" rx="16" fill="${i < energy ? (low ? '#ff6f61' : '#7be0a8') : '#3a3488'}" ${S}/>`).join('')}</g>
      ${cost ? text(cost, 420, 850, 38, { fill: '#ff9d94', anchor: 'start' }) : ''}`;
  };
  const move = (by) => (_, s) => { play('click'); alarm = clamp(alarm + by, ...ALARMS); s.draw(); };
  await scene(() => `${flat(0, 0, 1600, 900, NIGHT)}<circle cx="1470" cy="96" r="58" fill="${YELLOW}"/>${big(`Get ready for ${day.name}`, 90, 112, 86, { anchor: 'start' })}${text(`${day.sky}. ${day.plan}.`, 90, 178, 36, { fill: '#fff', anchor: 'start', w: 500 })}
    ${Object.entries(PREP).map(card).join('')}${plan()}${button('Go to sleep', 'sleep', 1330, 838, 360, { fill: YELLOW, size: 48, h: 92 })}`,
  { label: `${day.eve} night. Pick what to get ready and set your alarm. Keep your energy up.`, on: {
    pick(el, s) {
      const { id } = el.dataset;
      play('click');
      if (!picked.delete(id)) picked.add(id);
      s.draw();
    },
    earlier: move(-10), later: move(10),
  } });
  return { prep: [...picked], alarm };
}

export function endingScene({ id, yesterday, today: { m, look }, streak, streakWas = 0 }) {
  const [title, words] = ENDINGS[id], gained = scoreOf(m) - scoreOf(yesterday.m), good = goodDay(m);
  const cheer = streak > 1 ? `${streak} good days in a row!` : !good && streakWas > 0 ? (isLate(m) || m.overslept ? 'Streak over: late' : `Streak over: score under ${DECENT}`) : gained > 0 ? `+${gained} since ${yesterday.m.day.name}` : '';
  play(good ? 'good' : 'bad');
  return scene(`${rays(320, 450, 'var(--tile)', 'var(--tileB)')}${at(person(look), 300, 870, 0.88)}${big(title, 1040, 124, title.length > 17 ? 84 : 110)}${text(words, 1040, 182, 34)}
    ${receipts(m, 560, 216, 560)}
    ${cheer ? `<g class="pop">${bubble(cheer, 300, 90, 500, 32)}</g>` : ''}
    ${button('Next day', 'next', 920, 842, 420, { fill: YELLOW, size: 48, h: 88 })}${button('Endings', 'endings', 1290, 842, 250, { size: 40, h: 84 })}`, { label: `${m.day.name}: ${title}. ${words} Score ${scoreOf(m)} of 100. ${forgotten(m).map(([what, points]) => `${what}, minus ${points}`).join('. ')}. ${cheer}` });
}

const ENDING_LOOKS = {
  calm: ['#8fd9cf', { top: 'shirt', bottom: 'trousers', shoes: 'boots', socks: ['dotBlue', 'dotBlue'], bag: true }],
  goodEnough: ['#ffe04a', { top: 'tee', bottom: 'jeans', shoes: 'sneakers', bag: true }],
  barely: ['#ff8a80', { top: 'shirt', bottom: 'jeans', shoes: 'sneakers', bag: true, mood: 'stressed' }],
  pajamas: ['#c9b8ff', { top: 'hoodie', bottom: 'pajamas', shoes: 'slides', socks: ['stripeRed', 'dotNavy'], bag: true }],
  distance: ['#9fdc7f', { top: 'floral', bottom: 'shorts', shoes: 'hightops', bag: true }],
  worthIt: ['#ff9ec4', { top: 'floral', bottom: 'jeans', shoes: 'hightops', liner: ['clean', 'clean'], bag: true }],
  scroll: ['#7cc4ff', { top: 'sweater', bottom: 'sweats', shoes: 'slides', bag: true }],
  late: ['#ffc98a', { top: 'shirt', bottom: 'trousers', shoes: 'loafers', bag: true, mood: 'stressed' }],
  secondPeriod: ['#8fd3ff', { top: 'tank', bottom: 'linen', shoes: 'slides', bag: true, mood: 'sleepy' }],
  bed: ['#756ee3', { mood: 'sleepy', bedhead: true }],
};
export function gallery(found) {
  return scene(`${flat(0, 0, 1600, 900, 'var(--band)')}${big('Endings', 800, 118, 96)}
    ${endingIds(me.makeup).map((id, i) => { const x = 60 + (i % 5) * 300, y = 160 + Math.floor(i / 5) * 312, [c, look] = ENDING_LOOKS[id]; return found.includes(id)
      ? `<rect x="${x}" y="${y}" width="280" height="292" rx="28" fill="${c}" ${S}/><svg x="${x + 60}" y="${y + 8}" width="160" height="222" viewBox="0 -10 400 555">${person(look)}</svg><rect x="${x}" y="${y + 228}" width="280" height="64" rx="28" fill="#fff" ${S}/>${text(ENDINGS[id][0], x + 140, y + 269, 24)}`
      : `<rect x="${x}" y="${y}" width="280" height="292" rx="28" fill="${NIGHT}" ${S}/>${big('?', x + 140, y + 196, 140, { fill: '#756ee3' })}`; }).join('')}
    ${button('Back', 'back', 800, 838, 240, { fill: YELLOW, size: 42, h: 84 })}`, { label: `Endings found: ${endingIds(me.makeup).filter((id) => found.includes(id)).length} of ${endingIds(me.makeup).length}` });
}
