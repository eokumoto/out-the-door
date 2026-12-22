// The rules of a morning. No DOM in here, so it can be tested on its own.

export const WAKE = 7 * 60; // Monday's alarm, in minutes after midnight
export const ALARMS = [6 * 60 + 40, 7 * 60 + 20]; // the earliest and latest you can set
export const LEAVE_BY = 7 * 60 + 40;
export const MINUTES_PER_SECOND = 0.25; // 40 game minutes last 160 real seconds
export const SNOOZE_MINUTES = 6;
export const MAX_SNOOZES = 4;
export const TOAST = { cook: 6, burn: 13 }; // minutes after pushing the lever
export const PANCAKE = { good: 5, burnt: 8 }; // seconds of heat per side
export const SIBLING = { enters: WAKE + 7, stays: 13 };

// What each day asks for. After the last one the list starts over, so there is always a next day.
const OUTSIDE = { rain: 'in the rain?', hot: 'in this heat?', cold: 'in this cold?' };
export const DAYS = [
  { weather: 'rain', vibe: 'smart', sky: 'Raining', plan: 'Class presentation', event: 'for a presentation?' },
  { weather: 'hot', vibe: 'comfy', sky: 'Really hot', plan: 'PE, then a long day', event: 'on PE day?' },
  { weather: 'cold', vibe: 'comfy', sky: 'Freezing', plan: 'Field trip', event: 'on a field trip?' },
  { weather: 'hot', vibe: 'smart', sky: 'Sunny and hot', plan: 'Picture day', event: 'on picture day?' },
  { weather: 'rain', vibe: 'fun', sky: 'Raining', plan: 'Spirit day, dress wild', event: 'on spirit day?' },
  { weather: 'cold', vibe: 'smart', sky: 'Cold', plan: 'Debate finals', event: 'at debate finals?' },
  { weather: 'hot', vibe: 'fun', sky: 'Really hot', plan: 'Class party', event: 'at a party?' },
  { weather: 'rain', vibe: 'comfy', sky: 'Pouring', plan: 'Movie day in class', event: 'on movie day?' },
];
const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
/** School day number `n`, counting from 0. `eve` is the night before it. */
export const dayOf = (n) => { const day = DAYS[n % DAYS.length]; return { ...day, name: WEEK[n % 5], eve: n % 5 ? WEEK[n % 5 - 1] : 'Sunday', outside: OUTSIDE[day.weather] }; };

// `weather` and `vibe` list the days a piece works for.
export const CLOTHES = {
  tee: { name: 'a t-shirt', slot: 'top', weather: ['hot', 'rain'], vibe: ['comfy'] },
  shirt: { name: 'a button-up', slot: 'top', weather: ['hot', 'rain'], vibe: ['smart'] },
  hoodie: { name: 'a hoodie', slot: 'top', weather: ['rain', 'cold'], vibe: ['comfy'] },
  sweater: { name: 'a sweater', slot: 'top', weather: ['cold'], vibe: ['smart'] },
  floral: { name: 'a beach shirt', slot: 'top', weather: ['hot', 'rain'], vibe: ['fun'] },
  tank: { name: 'a tank top', slot: 'top', weather: ['hot'], vibe: ['comfy'] },
  striped: { name: 'a striped tee', slot: 'top', weather: ['hot', 'rain'], vibe: ['comfy'] },
  jersey: { name: 'a jersey', slot: 'top', weather: ['hot'], vibe: ['comfy'] },
  polo: { name: 'a polo', slot: 'top', weather: ['hot'], vibe: ['smart'] },
  cardigan: { name: 'a cardigan', slot: 'top', weather: ['rain', 'cold'], vibe: ['smart'] },
  raincoat: { name: 'a raincoat', slot: 'top', weather: ['rain'], vibe: ['comfy'] },
  party: { name: 'a party top', slot: 'top', weather: [], vibe: ['fun'] },
  shorts: { name: 'shorts', slot: 'bottom', weather: ['hot'], vibe: ['comfy'] },
  trousers: { name: 'dress pants', slot: 'bottom', weather: ['rain', 'cold'], vibe: ['smart'] },
  jeans: { name: 'jeans', slot: 'bottom', weather: ['rain', 'cold'], vibe: ['comfy'] },
  sweats: { name: 'sweatpants', slot: 'bottom', weather: ['rain', 'cold'], vibe: ['comfy'] },
  linen: { name: 'linen pants', slot: 'bottom', weather: ['hot'], vibe: ['smart'] },
  skirt: { name: 'a skirt', slot: 'bottom', weather: ['hot'], vibe: ['smart', 'comfy', 'fun'] },
  cargo: { name: 'cargo pants', slot: 'bottom', weather: ['rain', 'cold'], vibe: ['comfy'] },
  plaid: { name: 'plaid pants', slot: 'bottom', weather: ['rain', 'cold'], vibe: ['fun'] },
  pajamas: { name: 'pajama pants', slot: 'bottom', weather: [], vibe: [] },
  sneakers: { name: 'sneakers', slot: 'shoes', weather: ['hot'], vibe: ['comfy'] },
  loafers: { name: 'loafers', slot: 'shoes', weather: ['hot'], vibe: ['smart'] },
  wellies: { name: 'rain boots', slot: 'shoes', weather: ['rain'], vibe: ['comfy'] },
  slides: { name: 'slides', slot: 'shoes', weather: ['hot'], vibe: [] },
  hightops: { name: 'high tops', slot: 'shoes', weather: ['hot', 'cold'], vibe: ['comfy'] },
  boots: { name: 'boots', slot: 'shoes', weather: ['rain', 'cold'], vibe: ['smart'] },
  clogs: { name: 'clogs', slot: 'shoes', weather: ['hot', 'rain'], vibe: ['comfy', 'fun'] },
  flats: { name: 'flats', slot: 'shoes', weather: ['hot'], vibe: ['smart'] },
  slippers: { name: 'bunny slippers', slot: 'shoes', weather: [], vibe: [] },
};
export const SLOTS = ['top', 'bottom', 'shoes'];

export const PREP = { phone: 'Phone far away', clothes: 'Pick out clothes', socks: 'Sort the socks', breakfast: 'Mix the batter', keys: 'Hang up keys', shower: 'Shower tonight' };

// Every prep keeps you up half an hour longer, which costs one energy. Getting up before 7 costs a lot more: it's dark.
// Sleeping in gives a little back. Under ENOUGH your hand hits snooze without asking you. With the phone out of reach
// it can't, but then you're slow for a while instead. Two preps and a 7:00 alarm is the sweet spot.
export const FULL = 6, ENOUGH = 4, EARLY_COST = 3;
export const LAST_NIGHT = 180; // Sunday: 1:00 AM. Bedtimes are minutes after 10:00 PM.
export const bedtime = (prep) => prep.length * 30;
const energy = (prep, alarm) => { const steps = (alarm - WAKE) / 10; return FULL - prep.length + (steps < 0 ? steps * EARLY_COST : steps); };
export const energyFor = (prep, alarm = WAKE) => clamp(energy(prep, alarm), 0, FULL);
export function tiredness(prep, alarm = WAKE) {
  const missing = Math.max(0, ENOUGH - energy(prep, alarm)), far = prep.includes('phone');
  if (missing > 6) return { snoozes: MAX_SNOOZES, groggy: 0 }; // nothing left at all: you sleep right through it
  return { snoozes: far ? 0 : Math.min(3, missing), groggy: far ? missing * 12 : Math.max(0, missing - 2) * 20 }; // groggy: minutes of being slow
}
export const GROGGY = { walk: 0.65, time: 1.5 }; // how fast you walk, and how much longer everything takes
export const formatBedtime = (bed) => { const t = 22 * 60 + bed, h = Math.floor(t / 60) % 24; return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };

export const ACTIVITIES = {
  snooze: 'Snoozing', bed: 'Getting out of bed', clothes: 'Nothing to wear', wait: 'Waiting for the bathroom', teeth: 'Brushing teeth', hair: 'Brushing hair',
  liner: 'Makeup', socks: 'Looking for a sock', phone: '“Just checking” phone', food: 'Breakfast', keys: 'Looking for keys', shower: 'Shower', walk: 'Running around',
};

// Brushing counts as done from here; under it, people can tell.
export const DONE = 0.85;

export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function formatTime(minutes) {
  const m = Math.floor(minutes + 1e-6);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

// Everything you can open. Your keys are in one of them. `box` is [x, y, width, height] in the house.
export const CUPBOARDS = {
  nightstand: { type: 'drawer', room: 'bedroom', story: 0, box: [376, 378, 84, 92], nope: 'Just chargers.' },
  washer: { type: 'drum', room: 'laundry room', story: 0, box: [1198, 284, 160, 186], nope: 'Just a wet sock.' },
  dryer: { type: 'drum', room: 'laundry room', story: 0, box: [1370, 284, 160, 186], nope: 'Just fluff.' },
  vanity: { type: 'door', room: 'bathroom', story: 0, box: [1712, 356, 172, 114], nope: 'Just old shampoo.' },
  fridge: { type: 'fridge', room: 'kitchen', story: 1, box: [30, 634, 150, 350], nope: 'Why would they be in the fridge?' },
  cupboardLeft: { type: 'door', room: 'kitchen', story: 1, box: [230, 584, 130, 140], nope: 'Just mugs.' },
  cupboardRight: { type: 'door', room: 'kitchen', story: 1, box: [360, 584, 130, 140], nope: 'Just jam.' },
  counterLeft: { type: 'door', room: 'kitchen', story: 1, box: [214, 856, 100, 128], nope: 'Just a pot.' },
  counterRight: { type: 'door', room: 'kitchen', story: 1, box: [514, 856, 100, 128], nope: 'Just dish soap.' },
  stairs: { type: 'wood', room: 'closet under the stairs', story: 1, box: [1030, 814, 104, 170], nope: 'Just a broom.' },
};
export const randomCupboard = () => { const all = Object.keys(CUPBOARDS); return all[Math.floor(Math.random() * all.length)]; };

export function newMorning(dayIndex, prep = [], bed = bedtime(prep), alarm = WAKE) {
  const { snoozes, groggy } = bed === LAST_NIGHT && !prep.length ? { snoozes: 2, groggy: 0 } : tiredness(prep, alarm);
  return {
    bed,
    alarm,
    forced: snoozes, // snoozes you don't get a say in
    groggy,
    tired: snoozes + groggy > 0,
    day: dayOf(dayIndex),
    prep: [...prep],
    clock: alarm,
    snoozes: 0,
    overslept: false,
    outfit: { top: 'pajamaTop', bottom: 'pajamas', shoes: null },
    dressed: false,
    teeth: 0, // 0 to 1: you can stop halfway, and it shows
    hair: 0,
    liner: ['none', 'none'], // 'clean' or 'wild' once drawn
    blush: 0, // 1, or 2 when it's too much
    lips: false,
    socks: [],
    ate: null, // 'pancake', 'toast', 'banana', or 'burnt' and 'raw' when it went wrong
    shower: prep.includes('shower') ? 1 : 0, // 0 to 1, like teeth
    keys: false,
    keysAt: randomCupboard(),
    looked: [], // what you've opened so far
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
export const handShake = (m) => 0.8 + (m.tired ? 0.8 : 0);

export const cooked = (heat) => (heat < PANCAKE.good ? 'raw' : heat < PANCAKE.burnt ? 'good' : 'burnt');
export function toastState(morning, startedAt) {
  if (startedAt === null) return 'empty';
  const age = morning.clock - startedAt;
  return age < TOAST.cook ? 'cooking' : age < TOAST.burn ? 'ready' : 'burnt';
}
// Breakfast is energy. A good pancake takes the longest and pays back the most: you're wide awake and walk faster.
// Toast helps a little. A banana only keeps your stomach quiet.
export const PANCAKE_PACE = 1.35, TOAST_PACE = 1.15;
export const isGroggy = (m) => m.ate !== 'pancake' && m.clock < m.alarm + m.groggy;
export const pace = (m) => (m.ate === 'pancake' ? PANCAKE_PACE : isGroggy(m) ? GROGGY.walk : m.ate === 'toast' ? TOAST_PACE : 1);

export const socksMatch = (m) => m.socks.length === 2 && m.socks[0] === m.socks[1];
export const isLate = (m) => Math.floor(m.clock) > LEAVE_BY;
export const linerEven = (m) => m.liner[0] === m.liner[1];

// Whole minutes per activity, adding up to exactly the time that passed.
export function receipt(morning) {
  const total = Math.floor(morning.clock + 1e-6) - morning.alarm;
  const rows = Object.entries(morning.ledger).map(([id, exact]) => ({ id, name: ACTIVITIES[id], minutes: Math.floor(exact), rest: exact % 1 }));
  let missing = total - rows.reduce((sum, r) => sum + r.minutes, 0);
  for (const row of [...rows].sort((a, b) => b.rest - a.rest)) if (missing-- > 0) row.minutes += 1;
  return rows.filter((r) => r.minutes > 0).sort((a, b) => b.minutes - a.minutes).map(({ id, name, minutes }) => ({ id, name, minutes }));
}

// What you forgot, as [words, points]. A perfect day is 100, and skipping everything is 0.
export function forgotten(m) {
  if (m.overslept) return [['Slept through it', 100]];
  const list = [], add = (when, words, points) => { if (when) list.push([words, points]); }, late = Math.floor(m.clock) - LEAVE_BY;
  add(late > 0, `${late} min late`, Math.min(40, 10 + late));
  if (m.outfit.bottom === 'pajamas' || !CLOTHES[m.outfit.top]) add(true, 'Still in pajamas', 20);
  else add(outfitScore({ ...m, outfit: { ...m.outfit, shoes: m.outfit.shoes ?? bestOutfit(m.day).shoes } }) < 4, 'Wrong clothes for the day', 5);
  add(!m.outfit.shoes, 'No shoes', 10);
  add(!m.keys, 'Forgot your keys', 15);
  for (const [done, none, half] of [[m.teeth, 'Didn’t brush teeth', 'Half-brushed teeth'], [m.shower, 'No shower', 'Half a shower'], [m.hair, 'Didn’t brush hair', 'Half-brushed hair']]) add(done < DONE, done > 0.4 ? half : none, done > 0.4 ? 5 : 10);
  add(!m.socks.length, 'No socks', 10);
  add(m.socks.length && !socksMatch(m), 'Odd socks', 5);
  add(!m.ate, 'No breakfast', 10);
  if (m.makeup) { // only if you turned makeup on
    const bare = m.liner[0] === 'none' && m.liner[1] === 'none' && !m.blush && !m.lips;
    add(bare, 'No makeup', 5);
    add(!bare && (!linerEven(m) || m.blush === 2), 'Uneven makeup', 5);
  }
  return list.sort((a, b) => b[1] - a[1]);
}
export const scoreOf = (m) => Math.max(0, 100 - forgotten(m).reduce((sum, [, points]) => sum + points, 0));
export const DECENT = 60; // a streak needs this much, and being on time
export const goodDay = (m) => !m.overslept && !isLate(m) && scoreOf(m) >= DECENT;

// What other people notice, most awkward first.
export function reactions(m) {
  const seen = [];
  if (m.teeth < DONE) seen.push('teeth');
  if (m.shower < DONE) seen.push('shower');
  if (m.outfit.bottom === 'pajamas' || !m.outfit.shoes || outfitScore(m) <= 2) seen.push('clothes');
  if (m.hair < DONE) seen.push('hair');
  if (!linerEven(m)) seen.push('liner');
  if (m.blush === 2) seen.push('blush');
  if (m.socks.length && !socksMatch(m)) seen.push('socks');
  if (!m.ate) seen.push('hungry');
  if (!m.keys) seen.push('keys'); // you only find out when you get home
  return seen.length ? seen : ['nothing'];
}
// Anything you wear that isn't clearly off gets a compliment.
export const niceMakeup = (m) => linerEven(m) && m.liner[0] !== 'wild' && m.blush < 2 && (m.liner[0] === 'clean' || m.blush === 1 || m.lips);

export const ENDINGS = {
  calm: ['Calm and early', 'Everything done, on time. Who are you?'],
  goodEnough: ['Good enough', 'Not perfect, but on time. That counts.'],
  barely: ['Cutting it close', 'On time by about one second.'],
  pajamas: ['Nobody noticed', 'On time in pajama pants. Everybody noticed.'],
  distance: ['Keep your distance', 'On time, minus one toothbrush.'],
  worthIt: ['Worth it', 'Late, with incredible makeup.'],
  scroll: ['One more video', 'You were late, but you saw a dog on a skateboard.'],
  late: ['Late again', 'So close. The door creaks.'],
  secondPeriod: ['Basically second period', 'At this point, just bring lunch.'],
  bed: ['Five more minutes', 'You snoozed four times. It’s 9:15.'],
};

export const endingIds = (makeup = true) => Object.keys(ENDINGS).filter((id) => makeup || id !== 'worthIt');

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
  return outfitScore(m) >= 4 && m.teeth >= DONE && m.hair >= DONE && m.shower >= DONE && m.keys && socksMatch(m) && ['pancake', 'toast'].includes(m.ate) ? 'calm' : 'goodEnough';
}
