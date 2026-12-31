import assert from 'node:assert/strict';
let n = 0; const tick = () => new Promise(r => setTimeout(r, 5));
/** Load the module afresh, as if the game had just been opened. */
async function boot({ browser = new Map(), host, full = false } = {}) {
  globalThis.localStorage = { getItem: k => browser.get(k) ?? null, setItem(k, v) { if (full) throw new Error('full'); browser.set(k, v); }, removeItem(k) { browser.delete(k); } };
  globalThis.ButtHost = host; const m = await import(`../dist/platform.mjs?boot=${n++}`); return { ...m, browser, key: m.KEYS[0] };
}
const store = (files = new Map()) => ({ files, kind: 'ios', load: async k => files.get(k) ?? null, save: async (k, t) => { files.set(k, t); } });

// Browser: a save from before this change carries over untouched, and nothing extra leaks into it.
{ const browser = new Map([['butt-survivors-v1', '{"coins":77,"butts":["disco"]}']]); let g = await boot({ browser });
  assert.equal(g.platform.kind, 'web'); assert.equal(g.can('achieve'), false); assert.equal(await g.ask('achieve', 'x'), undefined);
  assert.deepEqual(g.loadSave(g.key), { coins: 77, butts: ['disco'] }); assert.equal(g.storeSave(g.key, { coins: 80 }), true);
  g = await boot({ browser }); assert.deepEqual(g.loadSave(g.key), { coins: 80 });
  // A half-written save falls back to the backup and is put aside.
  browser.set(g.key, '{"coins":8'); g = await boot({ browser }); assert.deepEqual(g.loadSave(g.key), { coins: 80 }); assert.equal(browser.get(g.key + '.broken'), '{"coins":8'); }
{ const g = await boot(); assert.equal(g.loadSave(g.key), null, 'new player'); }
{ const g = await boot({ full: true }); assert.equal(g.loadSave(g.key), null); assert.equal(g.storeSave(g.key, {}), false, 'says so when nothing was kept'); }

// Store: the phone clears browser storage and the store's file brings everything back.
{ const host = store(); let g = await boot({ host }); g.loadSave(g.key); for (let i = 1; i <= 5; i++) g.storeSave(g.key, { coins: i }); await tick();
  assert.equal(JSON.parse(host.files.get(g.key)).coins, 5, 'latest save reaches the store'); assert(!('_n' in g.loadSave(g.key)));
  const kept = g.browser; g = await boot({ host }); assert.deepEqual(g.loadSave(g.key), { coins: 5 });
  // An old browser copy never beats a newer store file, nor the other way round.
  g.storeSave(g.key, { coins: 9 }); await tick(); let h = await boot({ host, browser: kept }); assert.deepEqual(h.loadSave(h.key), { coins: 9 });
  host.files.set(h.key, '{"coins":1,"_n":1}'); h = await boot({ host, browser: h.browser }); assert.deepEqual(h.loadSave(h.key), { coins: 9 }, 'nor an old store file a newer browser copy'); }
// Store: a slow disk gets one write at a time, in order, ending on the newest.
{ const seen = []; let busy = 0; const host = { kind: 'steam', load: async () => null, save: async (k, t) => { assert.equal(++busy, 1); await tick(); busy--; seen.push(JSON.parse(t).coins); } };
  const g = await boot({ host }); g.loadSave(g.key); for (let i = 1; i <= 20; i++) g.storeSave(g.key, { coins: i }); await new Promise(r => setTimeout(r, 60)); assert.equal(seen.at(-1), 20); assert(seen.length < 5); }
// Store: if its file cannot be read, a fresh start must not replace it.
{ const files = new Map([['butt-survivors-v1', '{"coins":500,"_n":900}']]), host = { ...store(files), load: async () => { throw new Error('locked'); } };
  let g = await boot({ host }); assert.equal(g.loadSave(g.key), null); g.storeSave(g.key, { coins: 1 }); await tick(); assert.equal(JSON.parse(files.get(g.key)).coins, 500);
  g = await boot({ host: store(files), browser: g.browser }); assert.deepEqual(g.loadSave(g.key), { coins: 500 }); }
// A store function that fails never reaches the game.
{ const g = await boot({ host: { kind: 'steam', achieve() { throw new Error('offline'); } } }); assert.equal(g.can('achieve'), true); assert.equal(await g.ask('achieve', 'x'), undefined); }
// The run that was put away: the newest copy first, then the one before it, and nothing at all once it is over.
{ const host = store(), RUN = 'butt-run-v1'; let g = await boot({ host }); assert.deepEqual(g.loadRuns(), []); assert.equal(g.storeRun({ id: 'a', t: 1 }), true); g.storeRun({ id: 'a', t: 2 }); await tick();
  const ts = l => l.map(x => x.t); g = await boot({ browser: g.browser, host }); assert.deepEqual(ts(g.loadRuns()), [2, 1]); const old = new Map(g.browser), oldFiles = new Map(host.files);
  g.browser.set(RUN, '{"id":"a","t":'); host.files.clear(); g = await boot({ browser: g.browser, host }); assert.deepEqual(ts(g.loadRuns()), [1], 'half a file'); g.storeRun({ id: 'a', t: 3 }); await tick(); g = await boot({ browser: g.browser, host }); assert.deepEqual(ts(g.loadRuns()), [3, 1], 'a broken copy never replaces a good one');
  g = await boot({ host: store(oldFiles) }); assert.deepEqual(ts(g.loadRuns()), [2], 'the phone cleared its browser storage');
  g = await boot({ browser: old, host: store(oldFiles) }); g.loadRuns(); g.storeRun(null); await tick(); assert.deepEqual(g.loadRuns(), []); g = await boot({ browser: old, host: store(oldFiles) }); assert.deepEqual(g.loadRuns(), [], 'over is over');
  g = await boot({ browser: new Map([[RUN, '{"id":"a","t":2,"_n":2}']]), host: store(new Map([[RUN, '{"_n":3}']])) }); assert.deepEqual(g.loadRuns(), [], 'even if only the store heard of it'); assert.equal(g.storeRun({ id: 'b', t: 9 }), true); assert.equal(g.loadRuns()[0].t, 9);
  g = await boot({ full: true }); assert.equal(g.storeRun({ id: 'a' }), false, 'says so when it was not kept'); }
console.log('Platform and save checks passed.');
