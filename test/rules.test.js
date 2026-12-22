import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/rules.js';

const perfect = (day = 0) => ({ ...R.newMorning(day), outfit: R.bestOutfit(R.dayOf(day)), teeth: 1, hair: 1, socks: ['a', 'a'], ate: 'pancake', shower: 1, keys: true });

test('every day has a perfect outfit in the closet, and pajamas never fit', () => {
  for (const day of R.DAYS) {
    for (const [slot, id] of Object.entries(R.bestOutfit(day))) {
      assert.equal(R.CLOTHES[id].slot, slot);
      assert.equal(R.fit(id, day), 2, `${day.plan} ${slot}`);
    }
    assert.equal(R.fit('pajamas', day), 0);
  }
});

test('days keep coming, with weekends off and something new to dress for', () => {
  assert.equal(R.dayOf(1).name, 'Tuesday');
  assert.deepEqual([R.dayOf(4).name, R.dayOf(5).name, R.dayOf(5).eve], ['Friday', 'Monday', 'Sunday']);
  for (let n = 0; n < 30; n++) assert.notEqual(R.dayOf(n).plan, R.dayOf(n + 1).plan);
});

test('a short night makes your hand a little less steady', () => {
  assert.ok(R.handShake(R.newMorning(0, [], R.LAST_NIGHT)) > R.handShake(R.newMorning(1, ['socks'])));
  assert.ok(R.handShake(R.newMorning(0, [], R.LAST_NIGHT)) < 2, 'but you can still draw a clean line');
});

test('a pancake needs watching', () => {
  assert.equal(R.cooked(R.PANCAKE.good - 1), 'raw');
  assert.equal(R.cooked(R.PANCAKE.good + 1), 'good');
  assert.equal(R.cooked(R.PANCAKE.burnt), 'burnt');
});

test('the receipt always adds up to the time on the clock', () => {
  const m = R.newMorning(0);
  for (const [id, min] of [['snooze', 6], ['socks', 7.7], ['walk', 5.6], ['clothes', 3.6], ['food', 0.4]]) R.spend(m, id, min);
  const total = R.receipt(m).reduce((sum, r) => sum + r.minutes, 0);
  assert.equal(total, Math.floor(m.clock) - R.WAKE);
});

test('people notice what you skipped, and only that', () => {
  assert.deepEqual(R.reactions(perfect()), ['nothing']);
  assert.ok(R.reactions({ ...perfect(), teeth: 0 }).includes('teeth'));
  assert.ok(R.reactions({ ...perfect(), teeth: 0.5 }).includes('teeth'), 'half-brushed still stinks');
  assert.ok(R.reactions({ ...perfect(), hair: 0.5 }).includes('hair'));
  assert.ok(R.reactions({ ...perfect(), liner: ['clean', 'wild'] }).includes('liner'));
  assert.ok(R.reactions({ ...perfect(), socks: ['a', 'b'] }).includes('socks'));
  assert.ok(R.reactions({ ...perfect(), ate: null }).includes('hungry'));
  assert.ok(R.reactions({ ...perfect(), shower: 0.4 }).includes('shower'));
  assert.ok(R.reactions({ ...perfect(), keys: false }).includes('keys'));
  // Going without eyeliner is never held against anyone.
  assert.ok(!R.reactions({ ...perfect(), liner: ['none', 'none'] }).includes('liner'));
});

test('people name the piece that looks off', () => {
  const wearing = (day, outfit) => R.outfitFlaw({ day: R.dayOf(day), outfit: { ...R.bestOutfit(R.dayOf(day)), ...outfit } });
  assert.deepEqual(wearing(0, { bottom: 'pajamas' }), { slot: 'bottom', words: 'are those pajama pants?' });
  assert.deepEqual(wearing(0, { shoes: null }), { slot: 'shoes', words: 'where are your shoes?' });
  assert.deepEqual(wearing(0, { top: 'tank' }), { slot: 'top', words: 'a tank top? in the rain?' });
  assert.deepEqual(wearing(1, { shoes: 'loafers' }), { slot: 'shoes', words: 'loafers? on PE day?' });
  for (const item of Object.values(R.CLOTHES)) assert.ok(item.name);
});

test('without makeup there is no makeup ending', () => {
  assert.equal(R.endingIds(true).length, Object.keys(R.ENDINGS).length);
  assert.ok(!R.endingIds(false).includes('worthIt'));
  assert.ok(R.reactions({ ...perfect(), blush: 2 }).includes('blush'));
});

test('every ending can be reached', () => {
  const late = { clock: R.LEAVE_BY + 5 };
  const got = {
    calm: perfect(), goodEnough: { ...perfect(), ate: null }, barely: { ...perfect(), clock: R.LEAVE_BY },
    pajamas: { ...perfect(), outfit: { ...R.bestOutfit(R.dayOf(0)), bottom: 'pajamas' } }, distance: { ...perfect(), teeth: 0 },
    worthIt: { ...perfect(), ...late, liner: ['clean', 'clean'] }, scroll: { ...perfect(), ...late, ledger: { phone: 9 } },
    late: { ...perfect(), ...late }, secondPeriod: { ...perfect(), clock: R.LEAVE_BY + 30 }, bed: { ...perfect(), overslept: true },
  };
  for (const id of Object.keys(R.ENDINGS)) assert.equal(R.ending(got[id]), id);
});

test('leaving at exactly 7:40 is on time', () => {
  assert.equal(R.isLate({ clock: R.LEAVE_BY + 0.9 }), false);
  assert.equal(R.isLate({ clock: R.LEAVE_BY + 1 }), true);
  assert.equal(R.formatTime(425.9), '7:05');
});

test('a balanced night beats the earliest alarm and beats doing everything', () => {
  // Minutes gained in the morning: a prep saves about 4, and a tired start costs snoozes or half as long again on everything.
  const all = Object.keys(R.PREP), quiet = all.filter((id) => id !== 'phone');
  const gain = (prep, alarm = R.WAKE) => { const { snoozes, groggy } = R.tiredness(prep, alarm); return snoozes >= R.MAX_SNOOZES ? -99 : R.WAKE - alarm + prep.length * 4 - snoozes * R.SNOOZE_MINUTES - Math.min(groggy, 50) * 0.5; };
  const balanced = gain(quiet.slice(0, 2));
  assert.deepEqual(R.tiredness(quiet.slice(0, 2)), { snoozes: 0, groggy: 0 });
  for (const [prep, alarm] of [[[]], [[], R.ALARMS[0]], [[], R.WAKE - 10], [quiet], [all], [quiet, R.ALARMS[0]], [all, R.ALARMS[0]], [all, R.ALARMS[1]], [['phone'], R.ALARMS[0]], [['phone', 'keys'], R.ALARMS[0]]]) {
    assert.ok(gain(prep, alarm) < balanced, `${prep} at ${alarm}: ${gain(prep, alarm)} against ${balanced}`);
  }
  assert.equal(R.newMorning(0, [], R.LAST_NIGHT).forced, 2);
  assert.equal(R.formatBedtime(R.bedtime(['keys', 'socks'])), '11:00 PM');
  assert.equal(R.formatBedtime(R.bedtime(['keys', 'socks', 'phone', 'shower'])), '12:00 AM');
});

test('a phone out of reach stops the snoozing, not the tiredness', () => {
  const m = R.newMorning(1, ['phone'], 30, R.ALARMS[0]);
  assert.equal(m.forced, 0);
  assert.ok(m.groggy >= 10 && R.isGroggy(m));
  assert.ok(!R.isGroggy({ ...m, clock: m.alarm + m.groggy }));
});

test('keys are always in something you can open', () => {
  for (let i = 0; i < 40; i++) assert.ok(R.CUPBOARDS[R.newMorning(0).keysAt]);
});

test('points come off for what you forgot, and rushing out in pajamas breaks the streak', () => {
  assert.equal(R.scoreOf({ ...perfect(), makeup: false }), 100);
  assert.equal(R.scoreOf({ ...perfect(), makeup: true }), 95);
  assert.deepEqual(R.forgotten({ ...perfect(), teeth: 0, makeup: false }), [['Didn’t brush teeth', 10]]);
  const rushed = { ...R.newMorning(2), makeup: true, clock: R.WAKE + 1 };
  assert.equal(R.scoreOf(rushed), 0);
  assert.ok(!R.isLate(rushed) && !R.goodDay(rushed));
  assert.ok(R.goodDay(perfect()) && !R.goodDay({ ...perfect(), clock: R.LEAVE_BY + 1 }));
});

test('nice makeup gets a compliment, and only clearly bad makeup does not', () => {
  const wear = (more) => R.niceMakeup({ liner: ['none', 'none'], blush: 0, lips: false, ...more });
  assert.ok(wear({ blush: 1 }) && wear({ lips: true }) && wear({ liner: ['clean', 'clean'], blush: 1, lips: true }));
  assert.ok(!wear({}) && !wear({ blush: 2 }) && !wear({ liner: ['clean', 'wild'], lips: true }));
});

test('each breakfast has its own upside', () => {
  const tired = R.newMorning(1, ['phone'], 30, R.ALARMS[0]);
  assert.equal(R.pace(tired), R.GROGGY.walk);
  assert.equal(R.pace({ ...tired, ate: 'pancake' }), R.PANCAKE_PACE);
  assert.equal(R.pace({ ...tired, ate: 'toast' }), R.GROGGY.walk);
  assert.equal(R.pace({ ...tired, groggy: 0, ate: 'toast' }), R.TOAST_PACE);
  assert.equal(R.pace({ ...tired, groggy: 0, ate: 'banana' }), 1);
  assert.ok(R.reactions({ ...perfect(), ate: null }).includes('hungry'));
  for (const ate of ['banana', 'toast', 'pancake']) assert.ok(!R.reactions({ ...perfect(), ate }).includes('hungry'));
  assert.deepEqual([428, 422, 415].map((at) => R.toastState({ clock: 430 }, at)), ['cooking', 'ready', 'burnt']);
});

test('the sock pile has exactly two of every style', async () => {
  const { STYLES } = await import('../src/art/socks.js');
  assert.ok(STYLES.length >= 36);
  assert.equal(new Set(STYLES).size, STYLES.length);
});
