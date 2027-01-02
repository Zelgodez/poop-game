import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const box = new Map([['butt-survivors-v1', '{"coins":9,"music":false,"intros":false}'], ['butt-simulator-flight-v3', '{"settings":{"volume":0.4,"shake":false}}']]);
globalThis.localStorage = { getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) };
const O = await import('../dist/options.mjs');
assert.deepEqual([O.opts.music, O.opts.intros, O.opts.shake, O.opts.sfxVol, O.opts.sfx], [false, false, false, 40, true], 'older settings carry over');
O.setOpt('sfx', false); assert.equal(JSON.parse(box.get('butt-options-v1')).sfx, false); let told = 0; O.onOpts(o => { told = o.speed; }); O.setOpt('speed', 5); assert.equal(told, 50, 'kept in range and everyone is told');
assert.deepEqual(O.tidy({ sfx: 'no', sfxVol: NaN, text: 900, keys: { dash: 4, junk: 'KeyA' }, evil: 1 }), { ...O.DEFAULTS, text: 140 }, 'nonsense is dropped');
for (const [id] of O.HANDS) assert.equal(O.tidy({ hands: id }).hands, id); assert.equal(O.tidy({ hands: 'nose' }).hands, 'right');
// Keys: changing one never leaves an action without a key or two actions on one key.
assert.equal(O.actionOf('KeyE'), 'super'); assert.equal(O.actionOf('ArrowUp'), 'up'); assert.equal(O.actionOf('KeyZ'), undefined);
let keys = O.bind('dash', 'KeyE', {}); assert.equal(O.actionOf('KeyE', keys), 'dash'); assert.equal(O.actionOf('Space', keys), 'super'); assert.equal(O.bind('dash', 'Escape', keys), keys, 'Escape always gets you out');
keys = O.bind('super', 'ArrowUp', keys); assert.equal(O.actionOf('ArrowUp', keys), 'super'); assert.equal(new Set(O.ACTIONS.map(a => O.keyFor(a.id, keys))).size, O.ACTIONS.length);
O.resetOpts(); assert.deepEqual(O.opts, { ...O.DEFAULTS });
// Taking less damage.
{ const { Run } = await import('../dist/run-sim.mjs'), hit = ease => { const r = new Run({ rng: () => .999 }); r.ease = ease; const h = r.p.hp; r.hitPlayer(20); return h - r.p.hp; }; assert(Math.abs(hit(.5) * 2 - hit(1)) < 1e-9); assert.equal(hit(undefined), hit(1)); }
// Nothing may contact another company's server: no fonts, trackers or scripts from elsewhere.
for (const f of ['index.html', 'lab.html', 'style.css', 'run.css', 'menus.css']) assert(!/(src|href)="https?:|url\(['"]?https?:|@import/.test(readFileSync(new URL('../dist/' + f, import.meta.url), 'utf8')), f);
// Nothing flashes more than three times a second.
for (const f of ['run-view.mjs', 'run-extras.mjs']) for (const [, n] of readFileSync(new URL('../dist/' + f, import.meta.url), 'utf8').matchAll(/(?:rgba\([^`]*|fuse'[^`]{0,40})Math\.sin\(t \* (\d+)\)/g)) assert(n / (Math.PI * 2) < 3, `${f}: sin(t * ${n})`);
console.log('Settings checks passed.');
