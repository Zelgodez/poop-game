// Opens the real desktop app, plays a little, closes it and checks that everything is still there.
// Needs Playwright. On Linux without a screen: xvfb-run -a node test.js. Pass a path to test a packaged app.
const { _electron } = require('playwright'), assert = require('assert/strict'), fs = require('fs'), os = require('os'), path = require('path');
(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'butt-')), files = require('./files.js')(path.join(data, 'saves')), exe = process.argv[2];
  // Files on their own first.
  assert.equal(files.load('new-player'), null); files.save('a', '{"x":1}'); files.save('a', '{"x":2}'); assert.equal(files.load('a'), '{"x":2}');
  assert.throws(() => files.save('../evil', '{}')); assert.throws(() => files.save('a', '{"x":')); assert.equal(files.load('a'), '{"x":2}');
  const args = process.getuid?.() === 0 ? ['--no-sandbox'] : [], errors = [];
  const open = async () => { const app = await _electron.launch({ ...(exe ? { executablePath: exe, args } : { executablePath: require('electron'), args: [...args, __dirname] }), env: { ...process.env, BUTT_DATA: data } }), p = await app.firstWindow(); p.on('pageerror', e => errors.push(e.stack)); p.on('console', m => m.type() === 'error' && errors.push(m.text())); await p.waitForSelector('#playRun'); await p.waitForTimeout(700); await p.click('#playRun'); await p.waitForSelector('[data-act=settings]'); return { app, p }; };
  let { app, p } = await open();
  assert.equal(await p.evaluate(() => typeof require + typeof process), 'undefinedundefined', 'the page cannot reach the computer');
  assert.equal(await p.evaluate(() => fetch('https://example.com').then(() => 'online', () => 'blocked')), 'blocked'); errors.length = 0;
  assert.equal(await p.evaluate(() => fetch('game://play/..%2f..%2fdesktop%2fmain.js').then(r => r.status, () => 404)), 404); errors.length = 0;
  // The stretch lab opens over the page, can be read and used, and goes away again.
  await p.click('[data-tab=more]'); await p.click('[data-act=exit]'); await p.click('#menuBtn'); await p.click('#labBtn'); await p.waitForTimeout(900); { const lab = p.frames().find(f => f.url().includes('lab.html')); assert.equal(await lab.evaluate(() => getComputedStyle(document.body).color), 'rgb(242, 238, 223)'); await lab.click('#start'); await lab.click('#jiggle'); assert.equal(await lab.textContent('#count'), '001'); await lab.click('#back'); }
  await p.waitForTimeout(300); assert(!await p.$('iframe')); await p.click('#playRun'); await p.waitForSelector('[data-act=settings]');
  await p.click('[data-act=settings]'); await p.click('[data-opt=sfx]'); await p.click('[data-opt=music]'); await p.click('[data-key=dash]'); await p.keyboard.press('KeyF');
  const full = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFullScreen()); const was = await full(); await p.click('[data-act=fullscreen]'); await p.waitForTimeout(700); const now = await full(); if (process.platform !== 'linux') assert.notEqual(was, now);
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  await p.click('[data-act=leave]'); await p.click('[data-act=start]'); await p.waitForTimeout(500);
  // Skip whatever pops up until the run is long enough to count, then pause.
  for (let i = 0; i < 120 && !(await p.$('.pause [data-act=quit]')); i++) { const open = await p.$('#rsPanel:not([hidden])'); if (open) await p.keyboard.press('Digit1'); else await p.keyboard.press(i > 60 ? 'KeyP' : 'Enter'); await p.waitForTimeout(300); }
  // The window goes away in the middle of a run, and the run is still there, even if only the save files are left.
  await app.close(); assert(JSON.parse(files.load('butt-run-v1')).id); for (const d of ['Local Storage', 'Session Storage']) fs.rmSync(path.join(data, d), { recursive: true, force: true });
  ({ app, p } = await open()); await p.click('[data-act=carryOn]'); for (let i = 0; i < 40 && await p.$('#rsPanel:not([hidden])'); i++) { await p.keyboard.press('Digit1'); await p.waitForTimeout(300); } assert.match(await p.textContent('#rsCount'), /Get ready/);
  await p.waitForSelector('#rsCount', { state: 'hidden' }); for (let i = 0; i < 40 && !(await p.$('.pause [data-act=quit]')); i++) { await p.keyboard.press(await p.$('#rsPanel:not([hidden])') ? 'Digit1' : i % 2 ? 'KeyP' : 'Enter'); await p.waitForTimeout(300); }
  await p.click('[data-act=quit]'); await p.waitForTimeout(500); assert(!JSON.parse(files.load('butt-run-v1')).id, 'a run that ended is not kept'); const runs = JSON.parse(files.load('butt-survivors-v1')).runs; assert.equal(runs, 1);
  await p.click('[data-act=lobby]'); await p.click('[data-act=settings]'); const gone = app.waitForEvent('close'); p.click('[data-act=close]').catch(() => {}); await gone;
  // Lose everything the browser part kept: the save files alone must bring it back.
  for (const d of ['Local Storage', 'Session Storage']) fs.rmSync(path.join(data, d), { recursive: true, force: true });
  ({ app, p } = await open()); await p.click('[data-act=settings]');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('[data-opt=sfx],[data-opt=music]')].map(e => e.getAttribute('aria-checked'))), ['false', 'false']);
  assert.match(await p.textContent('[data-key=dash]'), /F$/); await p.click('[data-act=leave]'); await p.click('[data-tab=more]'); await p.click('[data-tab=stats]'); await app.close();
  assert.equal(JSON.parse(files.load('butt-survivors-v1')).runs, 1); assert.deepEqual(errors, []); console.log('Desktop checks passed.');
})().catch(e => { console.error(e); process.exit(1); });
