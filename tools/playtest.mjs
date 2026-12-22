// Plays the game in a real browser with real input. Usage: node tools/playtest.mjs [url]
import { chromium } from 'playwright-core';
const url = process.argv[2] ?? 'http://localhost:5173/';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.setDefaultTimeout(6000);
const problems = [];
page.on('pageerror', (e) => problems.push(e.message));
page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load')) problems.push(m.text()); });
const shot = (n) => page.screenshot({ path: `shots/g-${n}.png` });
const doing = (name) => page.locator(`[data-do=${name}]`).last();
const tap = (name) => doing(name).dispatchEvent('click');
const state = () => page.evaluate(() => { const { m, world } = game; return { clock: m.clock, x: world.player.x, story: world.player.story, stair: world.player.stair, near: world.near?.id, socks: m.socks, ate: m.ate, teeth: m.teeth, liner: m.liner, outfit: m.outfit, ledger: m.ledger, shower: m.shower, keys: m.keys }; });
async function hold(key, until, max = 9000) {
  await page.keyboard.down(key);
  const end = Date.now() + max;
  while (Date.now() < end && !until(await state())) await page.waitForTimeout(16);
  await page.keyboard.up(key);
}
async function walkTo(x, story) {
  let s = await state();
  if (s.story !== story) {
    const end = s.story ? 1450 : 1010;
    await hold(s.x < end ? 'd' : 'ArrowLeft', (q) => Math.abs(q.x - end) < 60);
    await hold(story ? 's' : 'ArrowUp', (q) => q.story === story && q.stair === null);
    s = await state();
  }
  await hold(s.x < x ? 'ArrowRight' : 'a', (q) => Math.abs(q.x - x) < 40);
}
const use = async (id) => { await page.click(`.near [data-use=${id}]`); await page.waitForTimeout(150); };
async function wakeUp() { for (let i = 0; i < 120 && await page.locator('[data-do=up]').count(); i++) { await tap('up').catch(() => {}); await page.waitForTimeout(200); } }
const box = async () => page.locator('#stage').boundingBox();
const toPage = async (x, y) => { const b = await box(); return [b.x + x * b.width / 1600, b.y + y * b.height / 900]; };
const drag = async (pts, steps = 4) => { await page.mouse.move(...await toPage(...pts[0])); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(...await toPage(...p), { steps }); await page.mouse.up(); };

// Stir if needed, then flip each side when it looks done.
async function cook(name) {
  if (await page.locator('#lumps').count()) { await drag(Array.from({ length: 60 }, (_, i) => [760 + Math.cos(i) * 190, 440 + Math.sin(i) * 190]), 2); if (name) await shot(`${name}-mix`); }
  if (await page.locator('#lumps').count()) problems.push('the batter never got smooth');
  for (const side of [0, 1]) { await page.waitForFunction(() => document.querySelector('#edge')?.getAttribute('fill') === '#d98f35', null, { timeout: 12000 }); await page.waitForTimeout(300); if (name) await shot(`${name}-${side}`); await tap('flip'); await page.waitForTimeout(150); }
}
// Move the shower head over all the soap.
async function wash(name) {
  for (let pass = 0; pass < 4 && await page.locator('.soap').count(); pass++) for (const y of [240, 420, 660, 800]) {
    for (let x = 520; x <= 1080 && await page.locator('.soap').count(); x += 70) { await page.mouse.move(...await toPage(x, y)); await page.waitForTimeout(110); }
    if (name && !pass && y === 420) await shot(name);
  }
  if ((await page.evaluate(() => game.m.shower)) < 1) problems.push('the shower never rinsed off');
}
// Open things until the keys turn up.
async function findKeys() {
  await page.locator('[data-open=fridge]').dispatchEvent('click'); if (await page.evaluate(() => game.m.looked.length)) problems.push('opened something from far away');
  for (const [id, x, story] of [['vanity', 1798, 0], ['dryer', 1450, 0], ['washer', 1278, 0], ['nightstand', 418, 0], ['stairs', 1082, 1], ['counterRight', 564, 1], ['cupboardRight', 425, 1], ['cupboardLeft', 295, 1], ['counterLeft', 264, 1], ['fridge', 105, 1]]) {
    await walkTo(x, story); await page.locator(`[data-open=${id}]`).click(); await page.waitForTimeout(150); await shot(`open-${id}`);
    if (await page.evaluate((k) => game.m.keysAt === k, id)) { await page.locator(`[data-open=${id}]`).click(); break; }
  }
  if (!await page.evaluate(() => game.m.keys)) problems.push('the keys were nowhere');
}

await page.goto(url);
await page.waitForSelector('[data-do=start]');
await shot('home');
await page.locator('[data-do=style][data-v=spiky] > rect').click();
await tap('how'); await page.waitForTimeout(400); await shot('how'); await tap('ok');
await page.click('[data-do=start]');
await page.waitForTimeout(900); await shot('intro');
const began = Date.now(); await page.waitForSelector('[data-do=up]', { timeout: 20000 }); console.log('intro ended by itself after', Date.now() - began + 900, 'ms');
await page.waitForTimeout(200); await shot('alarm');
await tap('up'); await page.waitForTimeout(1700); if (await page.locator('[data-do=up]').isVisible()) problems.push('buttons show while your eyes are closed'); await shot('eyes-closed'); await page.waitForTimeout(700); if (!await page.locator('[data-do=up]').isVisible()) problems.push('the buttons never came back');
await wakeUp();
console.log('awake', JSON.stringify(await state()));
await page.waitForTimeout(500); await shot('house');

await walkTo(712, 0); await shot('closet-spot'); await use('clothes');
for (const id of ['shirt', 'trousers', 'boots']) await page.locator(`[data-do=take][data-id=${id}]`).dispatchEvent('click');
await page.waitForTimeout(3500); await shot('clothes'); await tap('done');
await walkTo(1550, 0); await page.waitForTimeout(500); await shot('occupied');
await page.click('.near [data-use]').catch(() => problems.push('no button at the bathroom or basket'));
await page.waitForTimeout(300);
if (await page.locator('.sock').count()) await shot('socks'); else await shot('knock');
if (await page.locator('.sock').count()) await tap('odd');
const before = await state(); await page.keyboard.press('Escape'); await page.waitForTimeout(1200); await shot('exit');
if (Math.abs((await state()).clock - before.clock) > 0.1) problems.push('the clock ran during the exit pop-up');
await page.keyboard.press('Escape'); await page.waitForTimeout(500); if ((await state()).clock <= before.clock) problems.push('the game did not go on after the exit pop-up');
await page.click('#home'); await page.click('#leave'); await page.waitForSelector('[data-do=continue]'); await page.waitForTimeout(400); await shot('home-again');
await tap('continue'); await page.waitForTimeout(700); const back = await state();
if (Math.abs(back.x - before.x) > 60 || Math.abs(back.clock - before.clock) > 1.5 || back.outfit.top !== before.outfit.top) problems.push(`Continue lost my place: ${JSON.stringify([before, back])}`);
await walkTo(560, 1); await shot('kitchen'); await use('breakfast'); await cook('kitchen'); if ((await state()).ate !== 'pancake') problems.push(`the pancake came out ${(await state()).ate}`);
await walkTo(1536, 0);
await page.evaluate(() => { game.m.clock = Math.max(game.m.clock, 445); });
await page.waitForTimeout(1500);
await walkTo(1536, 0); await use('socks');
const pair = await page.evaluate(() => { const by = {}; for (const el of document.querySelectorAll('.sock')) { const k = el.querySelector('path[fill]').getAttribute('fill') + el.querySelector('g[clip-path]').innerHTML; (by[k] ??= []).push(+el.dataset.i); } const g = Object.values(by); return { styles: g.length, allTwos: g.every((l) => l.length === 2), i: g[0] }; });
console.log('sock pile', JSON.stringify(pair)); await shot('socks');
for (const [n, i] of pair.i.entries()) {
  await page.evaluate((k) => { const el = document.querySelector(`.sock[data-i="${k}"]`); el.parentNode.append(el); }, i); // lift it out so the mouse can reach it
  const m = await page.evaluate((k) => document.querySelector(`.sock[data-i="${k}"]`).getAttribute('transform').match(/[\d.]+/g).map(Number), i);
  await drag([m, [1410, n ? 530 : 210]]);
  await page.waitForTimeout(100);
}
await walkTo(1800, 0); await use('teeth');
await drag([[520, 430], ...Array.from({ length: 50 }, (_, i) => [i % 2 ? 1090 : 510, 420 + (i % 5) * 12])], 9); await shot('teeth');
if (await page.locator('.scene').count()) { problems.push('teeth never came clean'); await tap('done'); }
await use('hair');
for (const [x, y] of [[590, 190], [700, 120], [830, 110], [950, 150], [1030, 250], [560, 320], [1050, 370]]) { await drag([[x - 40, y], ...Array.from({ length: 17 }, (_, i) => [x + (i % 2 ? 40 : -40), y])], 2); if (x === 1030) await shot('hair'); }
if (await page.locator('.scene').count()) { problems.push('hair never got neat'); await tap('done'); }
await use('makeup');
for (const x of [464, 1136]) await drag(Array.from({ length: 10 }, (_, i) => [x + (i % 2 ? 50 : -50), 540]), 4);
await drag(Array.from({ length: 12 }, (_, i) => [794 + (i % 2 ? 80 : -80), 656]), 4); await shot('makeup'); await tap('next');
const right = [[423, 310], [450, 285], [480, 270], [515, 268], [555, 272], [607, 294], [640, 268], [669, 244]].map(([x, y]) => [x * 2, (y - 70) * 2]);
await drag(right.map(([x, y], i) => [1600 - x + (i % 2 ? 8 : -8), y + (i % 3 - 1) * 9]), 2); if ((await state()).liner[0] !== 'clean') problems.push('a quick, slightly wobbly line was called uneven'); await page.waitForTimeout(150);
await drag(right.map(([x, y], i) => [x, y + (i > 4 ? -80 : 0)]), 6); await page.waitForTimeout(150); await shot('liner');
await tap('wipe'); await page.waitForTimeout(100);
if (await page.locator('#s0').getAttribute('points') || (await state()).liner[0] !== 'none' || !await page.locator('#pen').count()) problems.push('wiping should clear the eyeliner and stay open');
for (const sign of [-1, 1]) await drag(right.map(([x, y]) => [sign < 0 ? 1600 - x : x, y]), 4);
await tap('done');
await page.evaluate(() => { document.getElementById('note').hidden = false; }); await shot('buzz');
await page.locator('#note').dispatchEvent('click'); await page.waitForTimeout(1900); await shot('phone'); await tap('done');
await shot('sink-spot'); await walkTo(2215, 0); await use('shower'); await wash('shower'); await page.evaluate(() => { game.m.keysAt = 'fridge'; }); await findKeys(); await shot('keys');
await walkTo(2157, 1); await page.waitForTimeout(400); await shot('door');
console.log('leaving', JSON.stringify(await state()));
await use('go'); await page.waitForTimeout(600); await shot('school');
for (let i = 0; i < 9 && await page.locator('.panel').count(); i++) { await tap('next').catch(() => {}); await page.waitForTimeout(250); }
await page.waitForTimeout(1300); await shot('receipt'); await tap('next');
await page.waitForTimeout(500); await shot('lockin'); await tap('skip');
await page.waitForTimeout(200);
await shot('night-empty'); for (const id of ['clothes', 'socks', 'phone']) await page.locator(`[data-do=pick][data-id=${id}]`).dispatchEvent('click'); await tap('later'); await tap('earlier'); await shot('night');
await tap('sleep'); await page.waitForTimeout(200); await shot('alarm-far'); if (await page.locator('[data-do=snooze]').count()) problems.push('snooze is in reach'); await wakeUp(); await page.waitForTimeout(300); await shot('tuesday');
await walkTo(712, 0); await use('clothes'); for (const slot of ['tee', 'shorts', 'sneakers']) await page.locator(`[data-do=take][data-id=${slot}]`).dispatchEvent('click'); await shot('clothes-sorted'); await tap('done');
await walkTo(1536, 0); await use('socks'); await page.waitForTimeout(300); await shot('socks-sorted'); if (await page.locator('.sock').count() !== 18) problems.push('sorting the socks did not shrink the pile'); await tap('odd'); { const pair = JSON.stringify((await state()).socks); await use('socks'); await page.waitForTimeout(300); await shot('socks-again'); await tap('odd'); if (JSON.stringify((await state()).socks) !== pair) problems.push('digging again lost the socks'); }
await walkTo(560, 1); await use('cook'); await page.waitForTimeout(300); if (await page.locator('.near').count()) problems.push('the toaster still looks like a task while it cooks'); await shot('toasting'); await page.evaluate(() => { game.m.clock += 7; }); await page.waitForTimeout(300); await walkTo(272, 1); await shot('toast-ready'); await use('eat'); if ((await state()).ate !== 'toast') problems.push('the toast did not work'); await walkTo(1500, 0); await page.evaluate(() => { game.m.clock = Math.max(game.m.clock, 445); }); await page.waitForTimeout(1500); await walkTo(1800, 0); await use('teeth');
await drag([[520, 430], ...Array.from({ length: 50 }, (_, i) => [i % 2 ? 1090 : 510, 420 + (i % 5) * 12])], 9);
await page.evaluate(() => { game.m.keys = true; }); await walkTo(2157, 1); await use('go'); await page.waitForTimeout(300); await tap('skip'); await page.waitForTimeout(700); await shot('ending'); console.log('tuesday left at', (await state()).clock.toFixed(1));
if (await page.locator('[data-do=redo], [data-do=again]').count()) problems.push('old buttons on the ending');
await tap('endings'); await page.waitForTimeout(300); await shot('gallery'); await tap('back'); await page.waitForTimeout(300);
for (const name of ['wednesday', 'thursday']) {
  await tap('next'); await page.waitForTimeout(300); if (name === 'wednesday') for (const id of ['breakfast', 'keys']) await page.locator(`[data-do=pick][data-id=${id}]`).dispatchEvent('click'); await shot(`night-${name}`); await tap('sleep'); await page.waitForTimeout(300); await wakeUp();
  if (name === 'wednesday') { await walkTo(712, 0); await use('clothes'); await page.waitForTimeout(300); await shot('closet-wednesday'); await tap('done'); await walkTo(1872, 1); await use('hook'); if (!(await state()).keys) problems.push('the keys were not on the hook'); }
  await walkTo(2157, 1); await use('go'); await page.waitForTimeout(300); await tap('skip'); await page.waitForTimeout(700); await shot(`ending-${name}`);
  if (!await page.locator(`text=${name[0].toUpperCase()}${name.slice(1)}`).count()) problems.push(`no receipt for ${name}`);
}
await page.click('#home'); await page.click('#leave'); await page.waitForSelector('[data-do=continue]'); await tap('makeup'); await page.waitForTimeout(100); await shot('no-makeup'); await tap('continue'); await page.waitForTimeout(500);
if (!await page.locator('[data-do=next]').count()) problems.push('Continue did not return to the ending');
await tap('next'); await page.waitForTimeout(300); await tap('sleep'); await page.waitForTimeout(300); await wakeUp(); await page.waitForTimeout(400);
if ((await page.locator('#todo').textContent()).includes('Makeup')) problems.push('makeup is off but still on the list');
await shot('friday');
console.log(problems.length ? `PROBLEMS\n${problems.join('\n')}` : 'no errors');
await browser.close();
process.exit(problems.length ? 1 : 0);
