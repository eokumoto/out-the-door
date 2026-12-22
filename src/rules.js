// The rules of a morning. No DOM in here, so it can be tested on its own.

export const WAKE = 7 * 60; // minutes after midnight
export const LEAVE_BY = 7 * 60 + 40;
export const MINUTES_PER_SECOND = 0.25; // 40 game minutes last 160 real seconds
export const SNOOZE_MINUTES = 6;
export const MAX_SNOOZES = 4;
export const TOAST = { cook: 6, burn: 13 }; // minutes after pushing the lever
export const SIBLING = { enters: WAKE + 7, stays: 13 };

export const DAYS = [
  { name: 'Monday', weather: 'rain', vibe: 'smart', sky: 'Raining', plan: 'Class presentation', outside: 'in the rain?', event: 'for a presentation?' },
  { name: 'Tuesday', weather: 'hot', vibe: 'comfy', sky: 'Really hot', plan: 'PE, then a long day', outside: 'in this heat?', event: 'on PE day?' },
];

// `weather` and `vibe` list the days a piece works for.
export const CLOTHES = {
  tee: { name: 'a t-shirt', slot: 'top', weather: ['hot', 'rain'], vibe: ['comfy'] },
  shirt: { name: 'a button-up', slot: 'top', weather: ['hot', 'rain'], vibe: ['smart'] },
  hoodie: { name: 'a hoodie', slot: 'top', weather: ['rain'], vibe: ['comfy'] },
  sweater: { name: 'a sweater', slot: 'top', weather: [], vibe: ['smart'] },
  floral: { name: 'a beach shirt', slot: 'top', weather: ['hot', 'rain'], vibe: ['fun'] },
  tank: { name: 'a tank top', slot: 'top', weather: ['hot'], vibe: ['comfy'] },
  striped: { name: 'a striped tee', slot: 'top', weather: ['hot', 'rain'], vibe: ['comfy'] },
  jersey: { name: 'a jersey', slot: 'top', weather: ['hot'], vibe: ['comfy'] },
  polo: { name: 'a polo', slot: 'top', weather: ['hot'], vibe: ['smart'] },
  cardigan: { name: 'a cardigan', slot: 'top', weather: ['rain'], vibe: ['smart'] },
  raincoat: { name: 'a raincoat', slot: 'top', weather: ['rain'], vibe: ['comfy'] },
  party: { name: 'a party top', slot: 'top', weather: [], vibe: ['fun'] },
  shorts: { name: 'shorts', slot: 'bottom', weather: ['hot'], vibe: ['comfy'] },
  trousers: { name: 'dress pants', slot: 'bottom', weather: ['rain'], vibe: ['smart'] },
  jeans: { name: 'jeans', slot: 'bottom', weather: ['rain'], vibe: ['comfy'] },
  sweats: { name: 'sweatpants', slot: 'bottom', weather: ['rain'], vibe: ['comfy'] },
  linen: { name: 'linen pants', slot: 'bottom', weather: ['hot'], vibe: ['smart'] },
  skirt: { name: 'a skirt', slot: 'bottom', weather: ['hot'], vibe: ['smart', 'comfy'] },
  cargo: { name: 'cargo pants', slot: 'bottom', weather: ['rain'], vibe: ['comfy'] },
  plaid: { name: 'plaid pants', slot: 'bottom', weather: ['rain'], vibe: ['fun'] },
  pajamas: { name: 'pajama pants', slot: 'bottom', weather: [], vibe: [] },
  sneakers: { name: 'sneakers', slot: 'shoes', weather: ['hot'], vibe: ['comfy'] },
  loafers: { name: 'loafers', slot: 'shoes', weather: ['hot'], vibe: ['smart'] },
  wellies: { name: 'rain boots', slot: 'shoes', weather: ['rain'], vibe: ['comfy'] },
  slides: { name: 'slides', slot: 'shoes', weather: ['hot'], vibe: [] },
  hightops: { name: 'high tops', slot: 'shoes', weather: ['hot'], vibe: ['comfy'] },
  boots: { name: 'boots', slot: 'shoes', weather: ['rain'], vibe: ['smart'] },
  clogs: { name: 'clogs', slot: 'shoes', weather: ['hot', 'rain'], vibe: ['comfy'] },
  flats: { name: 'flats', slot: 'shoes', weather: ['hot'], vibe: ['smart'] },
  slippers: { name: 'bunny slippers', slot: 'shoes', weather: [], vibe: [] },
};
export const SLOTS = ['top', 'bottom', 'shoes'];

export const PREP = {
  phone: { name: 'Phone far away', effect: 'No snoozing, no scrolling' },
  clothes: { name: 'Lay out clothes', effect: 'Decide it now' },
  socks: { name: 'Pair the socks', effect: 'One grab' },
  breakfast: { name: 'Pack breakfast', effect: 'Nothing to burn' },
};

// The night before runs on a clock too. Every bit of prep makes bedtime later, and too late means
// your hand hits snooze without asking you. Minutes after 10:00 PM.
export const PREP_MINUTES = 30;
export const GOOD_BEDTIME = 60; // 11:00 PM
export const LAST_NIGHT = 180; // Sunday: 1:00 AM, no prep at all
export const bedtime = (prep) => prep.length * PREP_MINUTES;
export const forcedSnoozes = (bed) => clamp(Math.ceil((bed - GOOD_BEDTIME) / 30), 0, 2);
export const formatBedtime = (bed) => { const t = 22 * 60 + bed, h = Math.floor(t / 60) % 24; return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };

export const ACTIVITIES = {
  snooze: 'Snoozing', bed: 'Getting out of bed', clothes: 'Nothing to wear', wait: 'Waiting for the bathroom', teeth: 'Brushing teeth', hair: 'Brushing hair',
  liner: 'Eyeliner', socks: 'Looking for a sock', phone: '“Just checking” phone', toast: 'Breakfast', walk: 'Running around',
};

// Brushing counts as done from here; under it, people can tell.
export const DONE = 0.85;

export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function formatTime(minutes) {
  const m = Math.floor(minutes + 1e-6);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

export function newMorning(dayIndex, prep = [], bed = bedtime(prep)) {
  return {
    bed,
    forced: forcedSnoozes(bed), // snoozes you don't get a say in
    day: DAYS[dayIndex],
    prep: [...prep],
    clock: WAKE,
    snoozes: 0,
    overslept: false,
    outfit: { top: 'pajamaTop', bottom: 'pajamas', shoes: null },
    dressed: false,
    teeth: 0, // 0 to 1: you can stop halfway, and it shows
    hair: 0,
    liner: ['none', 'none'], // 'clean' or 'wild' once drawn
    socks: [],
    ate: prep.includes('breakfast') ? 'packed' : null, // 'toast', 'burnt' or 'packed'
    ledger: {},
  };
}

// Move the clock and write down what the time was spent on.
export function spend(morning, activity, minutes) {
  morning.clock += minutes;
  morning.ledger[activity] = (morning.ledger[activity] ?? 0) + minutes;
}

// 0 = wrong for the day, 1 = half right, 2 = just right
export function fit(id, day) {
  const item = CLOTHES[id];
  return item ? Number(item.weather.includes(day.weather)) + Number(item.vibe.includes(day.vibe)) : 0;
}
export const outfitScore = (m) => SLOTS.reduce((sum, slot) => sum + fit(m.outfit[slot], m.day), 0);

// The one piece people will ask about, and what they say.
export function outfitFlaw({ outfit, day }) {
  if (outfit.bottom === 'pajamas') return { slot: 'bottom', words: 'are those pajama pants?' };
  if (!outfit.shoes) return { slot: 'shoes', words: 'where are your shoes?' };
  if (!CLOTHES[outfit.top]) return { slot: 'top', words: 'is that a pajama top?' };
  const slot = ['bottom', 'top', 'shoes'].sort((a, b) => fit(outfit[a], day) - fit(outfit[b], day))[0], item = CLOTHES[outfit[slot]];
  return { slot, words: `${item.name}? ${item.weather.includes(day.weather) ? day.event : day.outside}` };
}

export function bestOutfit(day) {
  const best = (slot) => Object.keys(CLOTHES).filter((id) => CLOTHES[id].slot === slot).sort((a, b) => fit(b, day) - fit(a, day))[0];
  return Object.fromEntries(SLOTS.map((slot) => [slot, best(slot)]));
}

// How far the eyeliner hand shakes, in pixels. Only just, and a bit more after a short night.
export const handShake = (m) => 0.8 + forcedSnoozes(m.bed) * 0.5;

export function toastState(morning, startedAt) {
  if (startedAt === null) return 'empty';
  const age = morning.clock - startedAt;
  return age < TOAST.cook ? 'cooking' : age < TOAST.burn ? 'ready' : 'burnt';
}

export const socksMatch = (m) => m.socks.length === 2 && m.socks[0] === m.socks[1];
export const isLate = (m) => Math.floor(m.clock) > LEAVE_BY;
export const linerEven = (m) => m.liner[0] === m.liner[1];

// Whole minutes per activity, adding up to exactly the time that passed.
export function receipt(morning) {
  const total = Math.floor(morning.clock + 1e-6) - WAKE;
  const rows = Object.entries(morning.ledger).map(([id, exact]) => ({ id, name: ACTIVITIES[id], minutes: Math.floor(exact), rest: exact % 1 }));
  let missing = total - rows.reduce((sum, r) => sum + r.minutes, 0);
  for (const row of [...rows].sort((a, b) => b.rest - a.rest)) if (missing-- > 0) row.minutes += 1;
  return rows.filter((r) => r.minutes > 0).sort((a, b) => b.minutes - a.minutes).map(({ id, name, minutes }) => ({ id, name, minutes }));
}

// What other people notice, most awkward first.
export function reactions(m) {
  const seen = [];
  if (m.teeth < DONE) seen.push('teeth');
  if (m.outfit.bottom === 'pajamas' || !m.outfit.shoes || outfitScore(m) <= 2) seen.push('clothes');
  if (m.hair < DONE) seen.push('hair');
  if (!linerEven(m)) seen.push('liner');
  if (m.socks.length && !socksMatch(m)) seen.push('socks');
  if (!m.ate) seen.push('hungry');
  if (linerEven(m) && m.liner[0] === 'clean') seen.push('greatLiner');
  return seen.length ? seen : ['nothing'];
}

export const ENDINGS = {
  calm: ['Calm and early', 'Everything done, on time. Who are you?'],
  goodEnough: ['Good enough', 'Not perfect, but on time. That counts.'],
  barely: ['Cutting it close', 'On time by about one second.'],
  pajamas: ['Nobody noticed', 'On time in pajama pants. Everybody noticed.'],
  distance: ['Keep your distance', 'On time, minus one toothbrush.'],
  worthIt: ['Worth it', 'Late, with incredible eyeliner.'],
  scroll: ['One more video', 'You were late, but you saw a dog on a skateboard.'],
  late: ['Late again', 'So close. The door creaks.'],
  secondPeriod: ['Basically second period', 'At this point, just bring lunch.'],
  bed: ['Five more minutes', 'You snoozed four times. It’s 9:15.'],
};

export function ending(m) {
  if (m.overslept) return 'bed';
  if (isLate(m)) {
    if (m.liner[0] === 'clean' && m.liner[1] === 'clean') return 'worthIt';
    if ((m.ledger.phone ?? 0) >= 8) return 'scroll';
    return m.clock > LEAVE_BY + 15 ? 'secondPeriod' : 'late';
  }
  if (m.outfit.bottom === 'pajamas') return 'pajamas';
  if (m.teeth < 0.4) return 'distance';
  if (Math.floor(m.clock) === LEAVE_BY) return 'barely';
  return outfitScore(m) >= 4 && m.teeth >= DONE && m.hair >= DONE && socksMatch(m) && m.ate && m.ate !== 'burnt' ? 'calm' : 'goodEnough';
}
