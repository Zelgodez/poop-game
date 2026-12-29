import assert from 'node:assert/strict';
let n = 0; const tick = () => new Promise(r => setTimeout(r, 5));
/** Load the module afresh, as if the game had just been opened. */
async function boot({ browser = new Map(), host, full = false } = {}) {
  globalThis.localStorage = { getItem: k => browser.get(k) ?? null, setItem(k, v) { if (full) throw new Error('full'); browser.set(k, v); } };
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
console.log('Platform and save checks passed.');
