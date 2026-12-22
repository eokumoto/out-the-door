import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/rules.js';

const perfect = (day = 0) => ({ ...R.newMorning(day), outfit: R.bestOutfit(R.DAYS[day]), teeth: 1, hair: 1, socks: ['a', 'a'], ate: 'toast' });

test('every day has a perfect outfit in the closet, and pajamas never fit', () => {
  for (const day of R.DAYS) {
    for (const [slot, id] of Object.entries(R.bestOutfit(day))) {
      assert.equal(R.CLOTHES[id].slot, slot);
      assert.equal(R.fit(id, day), 2, `${day.name} ${slot}`);
    }
    assert.equal(R.fit('pajamas', day), 0);
  }
});

test('a short night makes your hand a little less steady', () => {
  assert.ok(R.handShake(R.newMorning(0, [], R.LAST_NIGHT)) > R.handShake(R.newMorning(1, ['socks'])));
  assert.ok(R.handShake(R.newMorning(0, [], R.LAST_NIGHT)) < 2, 'but you can still draw a clean line');
});

test('toast cooks, waits, then burns', () => {
  const m = R.newMorning(0);
  assert.equal(R.toastState(m, null), 'empty');
  m.clock = 430;
  assert.equal(R.toastState(m, 428), 'cooking');
  assert.equal(R.toastState(m, 430 - R.TOAST.cook), 'ready');
  assert.equal(R.toastState(m, 430 - R.TOAST.burn), 'burnt');
});

test('the receipt always adds up to the time on the clock', () => {
  const m = R.newMorning(0);
  for (const [id, min] of [['snooze', 6], ['socks', 7.7], ['walk', 5.6], ['clothes', 3.6], ['toast', 0.4]]) R.spend(m, id, min);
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
  // Going without eyeliner is never held against anyone.
  assert.ok(!R.reactions({ ...perfect(), liner: ['none', 'none'] }).includes('liner'));
});

test('people name the piece that looks off', () => {
  const wearing = (day, outfit) => R.outfitFlaw({ day: R.DAYS[day], outfit: { ...R.bestOutfit(R.DAYS[day]), ...outfit } });
  assert.deepEqual(wearing(0, { bottom: 'pajamas' }), { slot: 'bottom', words: 'are those pajama pants?' });
  assert.deepEqual(wearing(0, { shoes: null }), { slot: 'shoes', words: 'where are your shoes?' });
  assert.deepEqual(wearing(0, { top: 'tank' }), { slot: 'top', words: 'a tank top? in the rain?' });
  assert.deepEqual(wearing(1, { shoes: 'loafers' }), { slot: 'shoes', words: 'loafers? on PE day?' });
  for (const item of Object.values(R.CLOTHES)) assert.ok(item.name);
});

test('every ending can be reached', () => {
  const late = { clock: R.LEAVE_BY + 5 };
  const got = {
    calm: perfect(), goodEnough: { ...perfect(), ate: null }, barely: { ...perfect(), clock: R.LEAVE_BY },
    pajamas: { ...perfect(), outfit: { ...R.bestOutfit(R.DAYS[0]), bottom: 'pajamas' } }, distance: { ...perfect(), teeth: 0 },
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

test('two preps leave enough sleep, more start to cost you', () => {
  assert.equal(R.forcedSnoozes(R.bedtime(['phone', 'socks'])), 0);
  assert.equal(R.forcedSnoozes(R.bedtime(['phone', 'socks', 'clothes'])), 1);
  assert.equal(R.forcedSnoozes(R.bedtime(['phone', 'socks', 'clothes', 'breakfast'])), 2);
  assert.equal(R.newMorning(0, [], R.LAST_NIGHT).forced, 2);
  assert.equal(R.formatBedtime(60), '11:00 PM');
  assert.equal(R.formatBedtime(120), '12:00 AM');
  assert.equal(R.formatBedtime(180), '1:00 AM');
});

test('the sock pile has exactly two of every style', async () => {
  const { STYLES } = await import('../src/art/socks.js');
  assert.ok(STYLES.length >= 36);
  assert.equal(new Set(STYLES).size, STYLES.length);
});
