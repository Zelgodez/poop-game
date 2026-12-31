// The stage screen: what each stage needs to be on it, medals, objectives, filters and old saves.
import assert from 'node:assert/strict';
import { STAGES, BUTTS, ENEMIES, BOSSES, byId, monsterAt } from '../dist/run-data.mjs';
import { PLACES, marks, medals, objectives, victories, winners, wardrobe, mastered, discovered, master, passes, loadMastery, loadPlaces, loadLast, loadTimes, MODES, MEDALS, beastOf, secretOf } from '../dist/run-mastery.mjs';
import { turf } from '../dist/run-homes.mjs';
import { hasIcon } from '../dist/run-art.mjs';
import { SCORES } from '../dist/run-sounds.mjs';
import { Run } from '../dist/run-sim.mjs';

// A canvas that swallows everything, so that the pictures themselves can be run too.
const pen = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'canvas' ? sheet() : k === 'getTransform' ? () => ({ a: 1, b: 0, transformPoint: q => q }) : /^create|getImageData|measureText/.test(String(k)) ? () => ({ addColorStop() {}, data: new Uint8ClampedArray(4e6), width: 1 }) : () => {}, set: (o, k, v) => { o[k] = v; return true; } }), sheet = () => ({ width: 480, height: 270, style: {}, getContext: () => pen });
globalThis.document ||= { createElement: sheet }; globalThis.Path2D ||= class { constructor() { return new Proxy({}, { get: () => () => {} }); } };
const { localsOf, scene } = await import('../dist/run-scenes.mjs');

const fresh = () => ({ butt: 'classic', reached: {}, cleared: {}, outfits: [], secrets: [], monsters: [], trophies: {}, seen: {}, met: [], favs: [], mastery: {}, stats: { butts: {} }, lastWin: null });

// Every stage is a destination: words, a difficulty, a picture with locals, a sound.
const lines = new Set();
for (const x of STAGES) {
  const p = PLACES[x.id]; assert.ok(p, `${x.id} is missing from PLACES`); assert.ok(p.line.length > 8 && !lines.has(p.line)); lines.add(p.line);
  assert.ok(Number.isInteger(p.hard) && p.hard >= 1 && p.hard <= 5); assert.ok(p.perils.length >= 1 && p.perils.length <= 3); for (const [i, w] of p.perils) { assert.ok(i.startsWith('foe:') ? byId(ENEMIES, i.slice(4)) : i.startsWith('boss:') ? byId(BOSSES, i.slice(5)) : hasIcon(i), `${x.id}: no icon ${i}`); assert.ok(w.length <= 40, `${x.id}: "${w}" is too long for the panel`); }
  assert.equal(typeof SCORES['amb-' + x.id], 'function', `${x.id} has no sound of its own`);
  assert.equal(localsOf(x.id).length, 3); for (const id of localsOf(x.id)) assert.ok(byId(ENEMIES, id), `${x.id}: no enemy ${id}`);
  assert.ok(beastOf(x)?.name && secretOf(x)?.name); assert.ok(wardrobe(x).length > 0);
}
for (const x of STAGES) { const p = new Set(); SCORES['amb-' + x.id]({ tone: (at, f, g, len, v) => { assert.ok([at, f, g, len, v].every(Number.isFinite)); assert.ok(at + len < 2.6 && v <= .3); p.add('t'); }, noise: (at, len, f, g, v) => { assert.ok([at, len, f, g, v].every(Number.isFinite)); assert.ok(at + len < 2.6); p.add('n'); }, pop: (at, v) => { assert.ok(Number.isFinite(at) && Number.isFinite(v)); p.add('p'); }, toot() {} }); assert.ok(p.size); }
for (const [id, , i] of MODES) assert.ok(hasIcon(i), id); for (const [id] of MEDALS) assert.ok(hasIcon(id));

// Bronze and silver at five and ten minutes; later in a longer stage.
assert.deepEqual([marks(byId(STAGES, 'lab')).bronze, marks(byId(STAGES, 'lab')).silver], [300, 600]);
assert.deepEqual([marks(byId(STAGES, 'commodus')).bronze, marks(byId(STAGES, 'commodus')).silver], [600, 1200]);

// The pictures draw at any moment, small or large, locked or still.
for (const x of STAGES) for (const t of [0, .4, 3.3, 12.5, 14, 33, 51.7, 400.2]) for (const o of [{}, { small: true }, { locked: true }, { calm: true }]) scene(sheet(), x, t, { butt: BUTTS[Math.floor(t) % BUTTS.length], fit: ['tophat'], known: id => id.length % 2, ...o });

// Medals, one at a time.
const x = byId(STAGES, 'diner'), s = fresh(), got = () => medals(s, x).filter(m => m.done).map(m => m.id).join();
assert.equal(got(), ''); s.reached.diner = 299; assert.equal(got(), ''); s.reached.diner = 300; assert.equal(got(), 'bronze'); s.reached.diner = 600; assert.equal(got(), 'bronze,silver');
s.cleared.diner = 0; assert.equal(got(), 'bronze,silver,gold'); s.monsters.push(beastOf(x).id); assert.equal(got(), 'bronze,silver,gold,diamond');
assert.ok(!mastered(s, x)); assert.equal(objectives(s, x).filter(o => o.done).length, 0);
s.secrets.push(secretOf(x).id); s.outfits = wardrobe(x).map(o => o.id); const win = (butt, o = {}) => ({ tally: { win: { fed: false, hurt: false, ...o } }, stage: x, butt: byId(BUTTS, butt), mode: '' });
master(s, win('classic', { fed: true, hurt: true }), 5); assert.deepEqual(s.lastWin, { stage: 'diner', at: 5, seen: false }); let o = Object.fromEntries(objectives(s, x).map(q => [q.id, q]));
assert.ok(!o.fast.done && !o.clean.done && !o.home.done && o.secret.done && o.wardrobe.done); assert.equal(o.all.have, 1);
master(s, win('donut')); o = Object.fromEntries(objectives(s, x).map(q => [q.id, q])); assert.ok(o.fast.done && o.clean.done && o.home.done && !o.all.done); assert.deepEqual(winners(s, x), ['classic', 'donut'].sort((a, b) => BUTTS.findIndex(q => q.id === a) - BUTTS.findIndex(q => q.id === b)));
for (const b of BUTTS) master(s, win(b.id, { fed: true })); assert.ok(mastered(s, x)); assert.equal(got(), 'bronze,silver,gold,diamond,crown'); assert.ok(o.fast.done, 'a later, worse win takes nothing away');
// Runs that must not count.
const none = fresh(); master(none, { ...win('donut'), test: true }); master(none, { ...win('donut'), mode: 'rush' }); master(none, { ...win('donut'), tally: {} }); assert.deepEqual(none.mastery, {}); assert.equal(none.lastWin, null);
// A stamp is given once a run, though a run may be banked more than once.
const again = win('classic'), st = fresh(); master(st, again); st.lastWin.seen = true; master(st, again); assert.equal(st.lastWin.seen, true);

// A real run writes it down when the final boss falls.
const run = new Run({ stage: 'lab', butt: 'classic', rng: () => .5 }); assert.ok(run.tally && !run.tally.win);

// Meeting a boss lights up its place in the lineup.
const m = fresh(); assert.ok(!discovered(m, x, x.bosses[0])); m.met.push(x.bosses[0]); assert.ok(discovered(m, x, x.bosses[0])); m.reached.diner = 361; assert.ok(discovered(m, x, x.bosses[1]) && !discovered(m, x, x.bosses[2]));
assert.equal(victories(fresh(), x), 0);

// Filters.
const f = fresh(); assert.ok(passes('all', f, x, false) && !passes('fav', f, x, true) && passes('unbeaten', f, x, true) && !passes('unlocked', f, x, false) && passes('unmastered', f, x, true) && !passes('home', f, x, true)); f.favs = ['diner']; f.butt = 'donut'; f.cleared.diner = 0; assert.ok(passes('fav', f, x) && passes('home', f, x) && !passes('unbeaten', f, x)); assert.ok(!passes('unmastered', s, x));
for (const y of STAGES) for (const h of turf(y)) assert.ok(h.why && byId(BUTTS, h.butt.id));

// Saves with nonsense in them, or from before any of this.
for (const bad of [undefined, null, 5, 'x', [], { nowhere: {} }]) { assert.deepEqual(loadMastery(bad), {}); assert.deepEqual(loadTimes(bad), {}); assert.equal(loadLast(bad), null); assert.deepEqual(loadPlaces(bad), []); }
assert.deepEqual(loadMastery({ lab: { butts: ['classic', 'classic', 'nobody', 4], fast: 'yes', clean: true }, office: 7 }), { lab: { butts: ['classic'], fast: false, clean: true } });
assert.deepEqual(loadPlaces(['lab', 'lab', 'nope', 3, 'hell']), ['lab', 'hell']); assert.deepEqual(loadTimes({ lab: 12.7, office: -1, porta: NaN, zzz: 4 }), { lab: 12 }); assert.ok(monsterAt(x) > 0);
console.log('Mastery checks passed.');
