// Everything that isn't the morning itself: home, how to play, cutscenes, night, receipts, endings.
import { person, line, dot, shape, INK, S, SKINS, HAIRS, HAIR_STYLES, setPlayerStyle } from './art/people.js';
import { at, big, box, bubble, bust, button, flat, garment, phoneIcon, rays, receiptArt, skip, sockAt, text, toast, NIGHT, YELLOW } from './art/kit.js';
import { backLayer, frontLayer } from './art/townhouse.js';
import { ENDINGS, LEAVE_BY, GOOD_BEDTIME, PREP, bedtime, forcedSnoozes, formatBedtime, formatTime, isLate, reactions, receipt } from './rules.js';
import { isTouch, load, save, scene } from './ui.js';
import { play } from './sound.js';

const MESS = { top: 'shirt', bottom: 'pajamas', shoes: 'slides', socks: ['stripeRed', 'dotNavy'], liner: ['clean', 'wild'], bedhead: true, mood: 'stressed' };
const KIDS = [{ skin: '#97592f', hair: '#2b1b26', style: 'curls' }, { skin: '#fbd9bd', hair: '#c8632b', style: 'short' }, { skin: '#c98556', hair: '#2b1b26', style: 'long' }];

export const me = load('me', { skin: SKINS[1], hair: HAIRS[0], style: 'bob' });
export function applyMe() {
  document.documentElement.style.setProperty('--skin', me.skin);
  document.documentElement.style.setProperty('--hair', me.hair);
  setPlayerStyle(me.style);
  save('me', me);
}

export function home(canContinue) {
  const house = `<svg width="1600" height="900" viewBox="-420 -330 2700 1519">${backLayer()}${frontLayer().replaceAll('class="shade"', 'opacity="0"')}</svg>`;
  const ring = (on) => `stroke="${on ? '#f0322b' : INK}" stroke-width="${on ? 11 : 7}"`; // the one you picked turns red
  const change = (key) => (el, s) => { play('click'); me[key] = el.dataset.v; applyMe(); s.draw(); };
  return scene(() => `${house}
    ${big('Out the', 440, 270, 170, { turn: -3, edge: 38 })}${big('Door', 490, 440, 220, { fill: YELLOW, turn: -3, edge: 38 })}
    ${canContinue ? button('Continue', 'continue', 450, 610, 440, { fill: YELLOW, size: 68, h: 136 }) + button('New game', 'start', 190, 770, 250, { size: 38 }) + button('How to play', 'how', 467, 770, 270, { size: 38 }) + button('Endings', 'endings', 730, 770, 220, { size: 38 })
      : button('Start', 'start', 440, 610, 440, { fill: YELLOW, size: 68, h: 136 }) + button('How to play', 'how', 300, 770, 330, { size: 42 }) + button('Endings', 'endings', 640, 770, 270, { size: 42 })}
    <rect x="900" y="60" width="640" height="780" rx="44" fill="#ffe9f2" ${S}/><rect x="930" y="90" width="260" height="720" rx="30" fill="var(--tile)"/>${at(person({}), 1060, 780, 0.8)}
    ${text('Skin', 1218, 140, 38, { anchor: 'start' })}${SKINS.map((c, i) => `<g class="btn" role="button" tabindex="0" data-do="skin" data-v="${c}" aria-label="Skin ${i + 1}"><circle cx="${1244 + i * 62}" cy="196" r="24" fill="${c}" ${ring(me.skin === c)}/></g>`).join('')}
    ${text('Hair color', 1218, 296, 38, { anchor: 'start' })}${HAIRS.map((c, i) => `<g class="btn" role="button" tabindex="0" data-do="hair" data-v="${c}" aria-label="Hair color ${i + 1}"><circle cx="${1250 + (i % 3) * 92}" cy="${356 + Math.floor(i / 3) * 78}" r="30" fill="${c}" ${ring(me.hair === c)}/></g>`).join('')}
    ${text('Hair', 1218, 530, 38, { anchor: 'start' })}${HAIR_STYLES.map((h, i) => `<g class="btn" role="button" tabindex="0" data-do="style" data-v="${h}" aria-label="Hair: ${h}"><rect x="${1216 + (i % 3) * 102}" y="${552 + Math.floor(i / 3) * 130}" width="92" height="118" rx="20" fill="${me.style === h ? YELLOW : '#fff'}" ${S}/><svg x="${1220 + (i % 3) * 102}" y="${558 + Math.floor(i / 3) * 130}" width="84" height="106" viewBox="72 0 256 323">${person({ style: h })}</svg></g>`).join('')}`,
  { label: 'Out the Door, home', on: { skin: change('skin'), hair: change('hair'), style: change('style') } });
}

export const howTo = () => scene(`${flat(0, 0, 1600, 900, 'var(--accent)')}${big('How to play', 800, 140, 110)}
  ${[['Walk', isTouch() ? 'Use the joystick' : 'WASD or arrow keys'], ['Do things', isTouch() ? 'Tap when you’re close' : 'Click when you’re close'], ['Watch the clock', 'Leave by 7:40'], ['Prep at night', 'Make Tuesday easier']].map(([a, b], i) => `<rect x="${60 + i * 380}" y="210" width="340" height="470" rx="34" fill="#fffaf0" ${S}/>${text(a, 230 + i * 380, 590, 40)}${text(b, 230 + i * 380, 638, 28, { w: 500 })}`).join('')}
  ${at(person({ top: 'hoodie', bottom: 'jeans', shoes: 'sneakers' }), 230, 520, 0.36)}${line('M110 400 H70 l20 -20 M70 400 l20 20', INK, 10)}${line('M350 400 H390 l-20 -20 M390 400 l-20 20', INK, 10)}
  <circle cx="610" cy="380" r="120" fill="${YELLOW}"/>${sockAt('dotBlue', 590, 372, 1)}${sockAt('dotBlue', 640, 400, 1)}
  <circle cx="990" cy="380" r="112" fill="#fff" ${S}/>${line('M990 380 V304', INK, 14)}${line('M990 380 L944 424', '#f0322b', 14)}${dot(990, 380, 12, INK)}
  <circle cx="1370" cy="380" r="112" fill="${NIGHT}" ${S}/><path d="M1400 306 a80 80 0 1 0 44 118 a66 66 0 0 1 -44 -118 Z" fill="${YELLOW}"/>${dot(1420, 350, 7, '#fff')}
  ${button('Got it', 'ok', 800, 790, 300, { fill: YELLOW, size: 54, h: 110 })}`, { label: 'How to play. Walk with WASD or arrow keys. Click things when you are close. Leave by 7:40. After Monday you get ready for Tuesday.' });

// Plays panels one after another. Click anywhere to jump to the next one, Skip to leave them all.
async function panels(list) {
  for (const [i, { art, label, seconds = 2.2, sound }] of list.entries()) {
    let left = seconds;
    if (sound) play(sound);
    const how = await scene(`<g class="btn" data-do="next"><rect width="1600" height="900" opacity="0"/>${art}</g>${i ? '' : `<g pointer-events="none">${box(1070, 798, 270, 56, INK, 28)}${text(isTouch() ? 'Tap to go on' : 'Click to go on', 1205, 836, 30, { fill: '#fff' })}</g>`}${skip()}`, { label, className: 'panel', tick(dt, s) { left -= dt; if (left <= 0) s.done('next'); } });
    if (how === 'skip') return;
  }
}

export const introScene = () => panels([
  { label: 'You open the classroom door. Class already started.', seconds: 1.8, sound: 'door', art: `${flat(0, 0, 1600, 900, '#8fd9cf')}${flat(0, 730, 1600, 170, 'var(--floor)')}${line('M0 730 H1600', INK, 9)}
    ${box(90, 110, 780, 330, '#1f6b57', 14)}${text('Presentations today', 480, 250, 62, { fill: '#fff' })}${line('M220 330 H740', '#8fd9cf', 10)}
    ${box(1130, 170, 330, 560, 'var(--dark)', 8)}${shape('M1460 170 L1560 130 L1560 790 L1460 730 Z', 'var(--door)')}<g class="peek">${at(person({ ...MESS, bag: true }), 1290, 760, 0.72)}</g>
    <circle cx="1000" cy="200" r="76" fill="#fff" ${S}/>${line('M1000 200 L1040 222', INK, 10)}${line('M1000 200 V146', '#f0322b', 8)}
    ${[230, 520, 810].map((x, i) => at(person({ top: ['sweater', 'tee', 'floral'][i], bottom: 'jeans', ...KIDS[i] }), x, 960, 0.62) + box(x - 150, 740, 300, 30, '#f7c948', 8)).join('')}` },
  { label: 'Everyone looks at you.', seconds: 1.4, art: `${rays(800, 430, 'var(--accent)', 'var(--accentB)')}${at(person({ ...MESS, bag: true }), 800, 880, 1.06)}
    ${[[180, 200], [330, 470], [170, 710], [1420, 180], [1270, 440], [1400, 640]].map(([x, y], i) => `<g class="pop" style="animation-delay:${i * 0.12}s"><ellipse cx="${x}" cy="${y}" rx="96" ry="62" fill="#fff" ${S}/><circle cx="${x + (x < 800 ? 36 : -36)}" cy="${y}" r="30" fill="${INK}"/></g>`).join('')}` },
  { label: 'Ugh.', sound: 'bad', seconds: 1.1, art: `${flat(0, 0, 1600, 900, YELLOW)}${bust(MESS, 460, 300, 680)}<g class="pop">${big('UGH.', 800, 270, 270, { turn: -5, edge: 44 })}</g>` },
  { label: 'Rewind to 7:00.', sound: 'rewind', seconds: 1.4, art: `${rays(800, 450, NIGHT, '#3a3488')}${big('8:31', 330, 490, 130)}${line('M720 370 L620 450 L720 530', YELLOW, 34)}${line('M860 370 L760 450 L860 530', YELLOW, 34)}<g class="pop">${big('7:00', 1220, 540, 250, { fill: YELLOW, edge: 40 })}</g>` },
]);

const REACTIONS = {
  teeth: (look, m) => ({ label: m.teeth < 0.4 ? 'Someone smells your breath. Ew.' : 'You only half brushed. Someone can tell.', sound: 'bad', art: `${flat(0, 0, 1600, 900, 'var(--hall)')}${flat(0, 760, 1600, 140, 'var(--floor)')}${line('M0 760 H1600', INK, 9)}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => box(20 + i * 200, 90, 180, 670, i % 2 ? '#7cc4ff' : '#2f6fed', 6) + line(`M${60 + i * 200} 150 h100 M${60 + i * 200} 184 h100`, INK, 7)).join('')}
    ${at(person(look), 460, 850, 0.9)}<path d="M600 330 q50 -50 100 0 t100 0 M600 390 q50 -50 100 0 t100 0" fill="none" stroke="#5ccf5a" stroke-width="24" stroke-linecap="round"/>${at(person({ top: 'tee', bottom: 'jeans', shoes: 'sneakers', mood: 'stressed', ...KIDS[1] }), 1180, 850, 0.9, 1, 8)}<g class="pop">${m.teeth < 0.4 ? bubble('ew.', 1000, 190, 200, 64) : bubble('did you have… garlic?', 1000, 190, 520, 46)}</g>` }),
  clothes: (look, m) => ({ label: 'Two classmates look at your outfit. Is that on purpose?', art: `${flat(0, 0, 1600, 900, '#ff9ec4')}${flat(0, 760, 1600, 140, '#e36a9f')}${line('M0 760 H1600', INK, 9)}${at(person(look), 400, 860, 0.92)}${at(person({ top: 'hoodie', bottom: 'jeans', shoes: 'hightops', ...KIDS[0] }), 1000, 850, 0.86)}${at(person({ top: 'sweater', bottom: 'trousers', shoes: 'loafers', ...KIDS[2] }), 1300, 850, 0.86)}<g class="pop">${m.outfit.bottom === 'pajamas' ? bubble('are those pajamas?', 760, 120, 470, 44) : bubble('is that on purpose?', 760, 120, 470, 44)}</g><g class="pop" style="animation-delay:.7s">${bubble('kind of iconic', 1340, 170, 350, 40)}</g>` }),
  hair: (look, m) => ({ label: 'Your hair still looks slept on, and someone noticed.', art: `${flat(0, 0, 1600, 900, 'var(--tile)')}${bust(look, 120, 130, 620)}${bust({ top: 'sweater', ...KIDS[2] }, 880, 160, 600)}<g class="pop">${m.hair > 0.4 ? bubble('you missed a bit', 1140, 90, 430, 48) : bubble('did you just wake up?', 1140, 90, 540, 48)}</g>` }),
  liner: (look) => ({ label: 'Your eyeliner is uneven. Are you winking at me?', art: `${flat(0, 0, 1600, 900, 'var(--hall)')}${bust(look, 120, 160, 600)}${bust({ top: 'tee', ...KIDS[1] }, 880, 160, 600)}<g class="pop">${bubble('are you winking at me?', 1120, 90, 580, 48)}</g>` }),
  greatLiner: (look) => ({ label: 'Someone loves your eyeliner.', sound: 'good', art: `${rays(420, 420, '#ffd1e4', '#ffe1ee')}${bust(look, 120, 160, 600)}${bust({ top: 'floral', ...KIDS[2] }, 880, 160, 600)}<g class="pop">${bubble('okay, your EYELINER?', 1120, 90, 560, 48)}</g>` }),
  socks: (look, m) => ({ label: 'Your socks do not match, and someone noticed.', art: `${flat(0, 0, 1600, 900, 'var(--tile)')}${flat(0, 760, 1600, 140, 'var(--floor)')}${line('M0 760 H1600', INK, 9)}${sockAt(m.socks[0], 420, 430, 3.2, -4)}${sockAt(m.socks[1], 900, 430, 3.2, 5)}${at(person({ top: 'tank', bottom: 'jeans', shoes: 'sneakers', ...KIDS[0] }), 1370, 850, 0.84)}<g class="pop">${bubble('new trend?', 1330, 130, 290, 46)}</g>` }),
  hungry: (look) => ({ label: 'Your stomach growls during a silent test.', sound: 'growl', art: `${flat(0, 0, 1600, 900, '#8fd9cf')}${box(150, 70, 700, 240, '#1f6b57', 14)}${text('Test. No talking.', 500, 212, 60, { fill: '#fff' })}${at(person({ ...look, bag: false, mood: 'stressed' }), 800, 1010, 0.95)}${box(520, 690, 560, 50, '#f7c948', 12)}${line('M560 740 V900', INK, 16)}${line('M1040 740 V900', INK, 16)}${at(person({ top: 'tee', bottom: 'jeans', ...KIDS[0] }), 250, 990, 0.8)}${at(person({ top: 'tank', bottom: 'jeans', ...KIDS[2] }), 1350, 990, 0.8)}<g class="pop">${big('GRRROWL', 800, 840, 150, { fill: YELLOW, turn: -6, edge: 32 })}</g>` }),
  nothing: (look) => ({ label: 'Nobody notices anything. That is the win.', sound: 'good', art: `${flat(0, 0, 1600, 900, '#8fd9cf')}${flat(0, 760, 1600, 140, 'var(--floor)')}${line('M0 760 H1600', INK, 9)}${KIDS.map((k, i) => at(person({ top: ['tee', 'hoodie', 'floral'][i], bottom: 'jeans', shoes: 'sneakers', ...k }), 260 + i * 270, 850, 0.84)).join('')}${at(person(look), 1260, 860, 0.92)}<g class="pop">${bubble('morning!', 520, 130, 260, 46)}</g>` }),
};
export const schoolScene = (m, look) => panels(reactions(m).map((id) => REACTIONS[id](look, m)));

const minutes = (n) => `${n} min`;
const footer = (m) => {
  const by = Math.floor(m.clock) - LEAVE_BY;
  return [`Left at ${formatTime(m.clock)}`, m.overslept ? 'missed it' : by > 0 ? `${by} late` : by < 0 ? `${-by} early` : 'on time'];
};
const rowsOf = (m, max) => {
  const rows = receipt(m), top = rows.slice(0, rows.length > max ? max - 1 : max), rest = rows.slice(top.length).reduce((s, r) => s + r.minutes, 0);
  return [...top.map((r) => [r.name, minutes(r.minutes)]), ...(rest ? [['Everything else', minutes(rest)]] : [])];
};

export function receiptScene(m, look) {
  const late = isLate(m), by = Math.floor(m.clock) - LEAVE_BY, top = receipt(m).find((r) => r.id !== 'walk');
  play(late ? 'bad' : 'good');
  return scene(`${flat(0, 0, 1600, 900, 'var(--band)')}<g class="print">${receiptArt(170, 60, m.day.name, rowsOf(m, 9), footer(m), { turn: -3, good: !late })}</g>
    ${late ? big(`${by} minute${by === 1 ? '' : 's'}`, 1130, 230, 130, { fill: YELLOW }) + big('late', 1130, 360, 130, { fill: YELLOW }) : big('On time.', 1130, 230, 130, { fill: YELLOW }) + big('Just.', 1130, 360, 110, { fill: '#fff' })}
    ${top ? text(`Most of it went to: ${top.name.toLowerCase()}`, 1130, 430, 34, { fill: '#fff' }) : ''}${at(person({ ...look, mood: late ? 'stressed' : 'calm' }), 1130, 1180, 0.96)}${button('Get ready for Tuesday', 'next', 1250, 810, 600, { fill: YELLOW, size: 48, h: 104 })}`, { label: `${m.day.name} receipt. ${footer(m).join(', ')}.` });
}

export const lockIn = (late) => panels([
  ...(late ? [{ label: 'Ugh.', sound: 'bad', seconds: 1.1, art: `${rays(800, 430, 'var(--accent)', 'var(--accentB)')}${bust({ ...MESS, liner: [], top: 'hoodie' }, 460, 300, 680)}<g class="pop">${big('UGH.', 800, 270, 270, { turn: -5, edge: 44 })}</g>` }] : []),
  { label: late ? 'Not tomorrow.' : 'Tomorrow, easier.', sound: 'good', seconds: 1.5, art: `${rays(800, 520, NIGHT, '#3a3488')}${bust({ mood: 'calm' }, 480, 290, 640)}<g class="pop">${big(late ? 'Not tomorrow.' : 'Tomorrow, easier.', 800, 220, late ? 170 : 150, { fill: YELLOW, turn: -3, edge: 36 })}</g>` },
]);

export async function night() {
  const picked = new Set();
  const icons = { phone: (x, y) => phoneIcon(x, y, 1.3), clothes: (x, y) => garment('shirt', 'top', x, y, 130, 130), socks: (x, y) => sockAt('dotBlue', x + 50, y + 60, 0.65) + sockAt('dotBlue', x + 80, y + 74, 0.65), breakfast: (x, y) => toast(x, y, 1.3) };
  await scene(() => `${flat(0, 0, 1600, 900, NIGHT)}<circle cx="1440" cy="130" r="70" fill="${YELLOW}"/>${big('Get ready for Tuesday', 700, 120, 92)}${text('It’s Monday night. Pick what to do before bed.', 210, 190, 36, { fill: '#fff', anchor: 'start', w: 500 })}
    ${Object.entries(PREP).map(([id, p], i) => { const x = 210 + (i % 2) * 620, y = 230 + Math.floor(i / 2) * 230, on = picked.has(id); return `<g class="btn" role="button" tabindex="0" data-do="pick" data-id="${id}" aria-pressed="${on}" aria-label="${p.name}. ${p.effect}"><rect x="${x}" y="${y}" width="560" height="190" rx="34" fill="${on ? YELLOW : '#fff'}" ${S}/>${icons[id](x + 30, y + 30)}${text(p.name, x + 190, y + 90, 38, { anchor: 'start' })}${text(p.effect, x + 190, y + 130, 28, { anchor: 'start', w: 500 })}${text('30 min', x + 190, y + 166, 24, { anchor: 'start', w: 700, fill: '#8a6f9c' })}${on ? dot(x + 520, y + 40, 24, INK) + line(`M${x + 509} ${y + 40} l8 9 l15 -18`, YELLOW, 6) : ''}</g>`; }).join('')}
    ${(() => { const bed = bedtime([...picked]), late = bed > GOOD_BEDTIME; return text(`Bedtime ${formatBedtime(bed)}`, 210, 790, 52, { fill: late ? '#ff8a80' : '#fff', anchor: 'start' }) + text(['Plenty of sleep', 'A bit tired. You’ll snooze once, like it or not', 'Too late. You’ll snooze twice, like it or not'][forcedSnoozes(bed)], 210, 838, 32, { fill: late ? '#ff8a80' : '#c9b8ff', anchor: 'start', w: 500 }); })()}
    ${button('Go to sleep', 'sleep', 1200, 805, 380, { fill: YELLOW, size: 52, h: 110 })}`,
  { label: 'Tonight. Each thing you get ready takes half an hour. Aim for bed by 11.', on: { pick(el, s) {
    const { id } = el.dataset;
    play('click');
    if (picked.has(id)) picked.delete(id); else picked.add(id);
    s.draw();
  } } });
  return [...picked];
}

export function endingScene(id, before, after, look) {
  const [title, words] = ENDINGS[id], gained = Math.floor(before.clock) - Math.floor(after.clock);
  play(isLate(after) || after.overslept ? 'bad' : 'good');
  return scene(`${rays(420, 450, 'var(--tile)', 'var(--tileB)')}${at(person(look), 320, 860, 0.92)}${big(title, 1040, 130, title.length > 17 ? 84 : 110)}${text(words, 1040, 188, 34)}
    ${receiptArt(570, 240, before.day.name, rowsOf(before, 6), footer(before), { turn: -3, k: 0.86, good: !isLate(before) })}${receiptArt(1090, 230, after.day.name, rowsOf(after, 6), footer(after), { turn: 3, k: 0.86, good: !isLate(after) })}
    ${gained > 0 ? `<g class="pop">${bubble(`${gained} minute${gained === 1 ? '' : 's'} back, thanks to last night`, 1040, 745, 800, 40)}</g>` : ''}
    ${button('Change last night', 'redo', 790, 840, 420, { fill: YELLOW, size: 42, h: 88 })}${button('Play again', 'again', 1150, 840, 260, { size: 40, h: 88 })}${button('Endings', 'endings', 1420, 840, 230, { size: 40, h: 88 })}`, { label: `Ending: ${title}. ${words}` });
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
    ${Object.keys(ENDINGS).map((id, i) => { const x = 60 + (i % 5) * 300, y = 160 + Math.floor(i / 5) * 312, [c, look] = ENDING_LOOKS[id]; return found.includes(id)
      ? `<rect x="${x}" y="${y}" width="280" height="292" rx="28" fill="${c}" ${S}/><svg x="${x + 60}" y="${y + 8}" width="160" height="222" viewBox="0 -10 400 555">${person(look)}</svg><rect x="${x}" y="${y + 228}" width="280" height="64" rx="28" fill="#fff" ${S}/>${text(ENDINGS[id][0], x + 140, y + 269, 24)}`
      : `<rect x="${x}" y="${y}" width="280" height="292" rx="28" fill="${NIGHT}" ${S}/>${big('?', x + 140, y + 196, 140, { fill: '#756ee3' })}`; }).join('')}
    ${button('Back', 'back', 800, 838, 240, { fill: YELLOW, size: 42, h: 84 })}`, { label: `Endings found: ${found.length} of ${Object.keys(ENDINGS).length}` });
}
