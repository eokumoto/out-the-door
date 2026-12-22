// The touch-only paths on phone screens: joystick, stairs, tapping, dragging. Usage: node tools/phonetest.mjs [url]
import { chromium } from 'playwright-core';
const url = process.argv[2] ?? 'http://localhost:5173/';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
async function phone(name, width, height) {
  const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })).newPage();
  page.setDefaultTimeout(6000);
  const problems = [], check = (ok, what) => { if (!ok) problems.push(what); };
  page.on('pageerror', (e) => problems.push(e.message));
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const tap = async (q) => { const b = await page.locator(q).last().boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  const swipe = async (pts) => { await touch('touchStart', ...pts[0]); for (const p of pts.slice(1)) { await touch('touchMove', ...p); await page.waitForTimeout(12); } await touch('touchEnd'); };
  const at = async (x, y) => { const b = await page.locator('#stage').boundingBox(); return [b.x + x * b.width / 1600, b.y + y * b.height / 900]; };
  const you = () => page.evaluate(() => ({ x: game.world.player.x, story: game.world.player.story, stair: game.world.player.stair }));
  const shot = (n) => page.screenshot({ path: `shots/p-${name}-${n}.png` });
  const push = async (dx, dy, until) => {
    if (!await page.locator('#stick').isVisible()) { await shot('stuck'); throw new Error(`${name}: no joystick, scene open: ${await page.evaluate(() => document.querySelector('.scene')?.getAttribute('aria-label'))}; ${problems}`); }
    const b = await page.locator('#stick').boundingBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    await touch('touchStart', cx, cy); await touch('touchMove', cx + dx * b.width / 2, cy + dy * b.height / 2);
    for (let i = 0; i < 400 && !until(await you()); i++) await page.waitForTimeout(16);
    await touch('touchEnd');
  };
  await page.goto(url); await page.waitForSelector('[data-do=start]'); await page.waitForTimeout(400); await shot('home');
  await tap('[data-do=start] .face'); await page.waitForTimeout(400); await tap('[data-do=skip] .face'); await page.waitForSelector('[data-do=up]');
  let taps = 0; for (const end = Date.now() + 20000; Date.now() < end && await page.locator('[data-do=up]').count();) { await tap('[data-do=up] .face').catch(() => {}); taps += 1; await page.waitForTimeout(2300); }
  check(!await page.locator('[data-do=up]').count() && taps === 3, `getting up on the third tap after a late night (took ${taps})`); await page.waitForTimeout(400); await shot('house');
  await tap('[data-open=nightstand]'); check(await page.evaluate(() => game.m.looked.includes('nightstand')), 'tapping a drawer open'); await shot('drawer');
  await push(1, 0, (p) => p.x > 690); await tap('.near [data-use=clothes]'); await page.waitForTimeout(400);
  await tap('[data-do=take][data-id=boots] > rect'); check(await page.evaluate(() => game.m.outfit.shoes === 'boots'), 'tapping clothes'); await shot('clothes'); await tap('[data-do=done] .face');
  await push(1, 0, (p) => p.x > 1500); await page.waitForTimeout(100);
  await tap('.near [data-use=socks]'); await page.waitForTimeout(400);
  const top = await page.evaluate(() => [...document.querySelectorAll('.sock')].at(-1).getAttribute('transform').match(/[\d.]+/g).map(Number));
  const from = await at(...top), to = await at(1410, 210);
  await swipe([from, ...Array.from({ length: 10 }, (_, i) => [from[0] + (to[0] - from[0]) * (i + 1) / 10, from[1] + (to[1] - from[1]) * (i + 1) / 10])]);
  await page.waitForTimeout(200); await shot('socks');
  check(await page.evaluate(() => [...document.querySelectorAll('.sock')].some((e) => e.getAttribute('transform') === 'translate(1410 210)')), 'dragging a sock onto a foot');
  await tap('[data-do=odd] .face');
  await page.waitForTimeout(300); await shot('after');
  check(!await page.locator('.scene').count(), 'closing the sock pile');
  await page.evaluate(() => { game.m.clock = 445; }); await page.waitForTimeout(1200);
  await push(1, 0, (p) => p.x > 1790); await tap('.near [data-use=teeth]'); await page.waitForTimeout(300);
  for (let k = 0; k < 4 && await page.locator('.scene').count(); k++) await swipe(await Promise.all(Array.from({ length: 24 }, (_, i) => at(i % 2 ? 800 + (i % 3) * 140 : 520 + (i % 4) * 90, 430))));
  check(await page.evaluate(() => (game.m.teeth > 0.3) || document.querySelector('#d3')?.getAttribute('opacity') < 1), 'scrubbing teeth');
  await shot('teeth'); if (await page.locator('.scene').count()) await tap('[data-do=done] .face');
  await push(-1, 0, (p) => p.x < 1040); await push(0, 1, (p) => p.story === 1 && p.stair === null);
  await push(-1, 0, (p) => p.x < 560); await page.waitForTimeout(700); await shot('breakfast'); await tap('.near [data-use=cook]'); await page.waitForTimeout(400); await shot('toasting'); check(await page.evaluate(() => !document.querySelector('.near [data-use=cook]')), 'starting the toast');
  check((await you()).story === 1, 'taking the stairs with the joystick');
  await push(1, 0, (p) => p.x > 2140); await shot('door');
  await tap('.near [data-use=go]'); await page.waitForTimeout(500);
  check(await page.locator('.panel').count() === 1, 'leaving the house'); await shot('school');
  console.log(name, problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'ok');
  return problems.length;
}
const bad = await Promise.all([phone('wide', 844, 390), phone('tall', 390, 844)]);
await browser.close();
process.exit(bad.some(Boolean) ? 1 : 0);
