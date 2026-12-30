// What goes together: outfits in groups, clashes, making room, old saves; plus floors, wind and returning bosses.
import assert from 'node:assert/strict';
import { OUTFITS, cast } from '../dist/run-lore.mjs';
import { LOOKS, clashes, putOn, tidy, layered, place, shows } from '../dist/run-looks.mjs';
import * as D from '../dist/run-data.mjs';
import { Run } from '../dist/run-sim.mjs';
import { ownBoss } from '../dist/run-monsters.mjs';
const ids = OUTFITS.map(o => o.id), slots = LOOKS.map(l => l[0]);
for (const o of OUTFITS) { assert(slots.includes(o.slot), o.id); assert(OUTFITS.some(x => x.slot === o.slot && x !== o)); }
let pairs = 0, ok = 0;
for (const a of ids) for (const b of ids) { assert.equal(clashes(a, b), clashes(b, a), a + b); if (a < b) { pairs++; if (!clashes(a, b)) ok++; const { worn, off } = putOn([a], b); assert.deepEqual(worn, clashes(a, b) ? [b] : [a, b]); assert.deepEqual(off, clashes(a, b) ? [a] : []); assert.deepEqual(tidy(worn), worn); } }
assert(!clashes('tophat', 'shades') && !clashes('googly', 'stache') && !clashes('undies', 'googly') && !clashes('seatmark', 'receipt'));
assert(clashes('tophat', 'incognito') && clashes('monocle', 'stache') && clashes('undies', 'stache') && clashes('undies', 'champbelt') && clashes('party', 'tophat'));
// Any outfit goes with at least one thing from most other groups, and hats go with nearly everything.
for (const o of OUTFITS) assert(new Set(ids.filter(x => x !== o.id && !clashes(x, o.id)).map(x => OUTFITS.find(q => q.id === x).slot)).size >= 4, o.id);
for (const h of OUTFITS.filter(o => o.slot === 'hat')) assert(ids.filter(x => OUTFITS.find(q => q.id === x).slot !== 'hat' && !clashes(x, h.id)).length > 25, h.id);
// Old saves hold one hat and one other thing; broken ones are cleaned.
assert.deepEqual(tidy(['shades', 'tophat']), ['shades', 'tophat']); assert.deepEqual(tidy(['', undefined, 'nope', 'party', 'party', 'cone']), ['party']); assert.deepEqual(tidy(null), []);
const full = tidy(['tophat', 'googly', 'stache', 'bowtie', 'tattoo', 'cape', 'champbelt', 'seatmark']); assert.equal(full.length, 8); assert.deepEqual([layered(full)[0], layered(full).at(-1)], ['seatmark', 'tophat']);
assert.deepEqual(place('bowtie', ['bowtie']), [0, 0, 1]); assert(place('bowtie', ['bowtie', 'stache'])[1] > place('bowtie', ['bowtie', 'shades'])[1]); assert(!shows('wings', ['wings', 'party']) && shows('wings', ['wings']));

const make = (stage, butt = 'classic') => { const r = new Run({ rng: (s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296)(4), stage, butt }); r.weapons = []; r.met = 99; r.spawnClock = -1e9; for (const k of ['eliteAt', 'hordeAt', 'eventAt', 'goblinAt', 'dealAt', 'jobAt', 'eruptClock', 'windClock']) r[k] = 1e9; r.bossIndex = 9; r.s.dodge = 0; return r; };
const go = (r, sec, input, keep) => { const seen = []; for (let i = 0; i < sec * 60; i++) { if (!keep) r.enemies.length = 0; r.queue = []; r.p.hp = Math.max(r.p.hp, 20); r.events = []; r.update(1 / 60, input); seen.push(...r.events); } return seen; };
const walk = (stage, butt, on, wind) => { const r = make(stage, butt); r.patchAt = () => on; if (wind) r.wind = { x: 1, y: 0, left: 5, max: 5 }; const x = r.p.x, seen = go(r, 2, { x: wind ? 0 : 1, y: 0 }); return { d: r.p.x - x, seen, r }; };
// Mud slows you, a very heavy butt too; the stone one keeps its promise. Every patch announces itself once.
const plain = walk('porta', 'classic', null).d; { const m = walk('porta', 'classic', 'mud'); assert(m.d < plain * .7); assert.equal(m.seen.filter(e => e.e === 'floor').length, 1); }
assert(walk('porta', 'fatass', 'mud').d < walk('porta', 'fatass', null).d * .9); assert(Math.abs(walk('porta', 'stone', 'mud').d - walk('porta', 'stone', null).d) < 1);
// Lava burns everybody who touches it, and leaves those at home in it alone.
for (const b of ['classic', 'peach', 'fatass']) assert(walk('hell', b, 'lava').seen.some(e => e.e === 'ouch' && e.by === 'lava'), b); assert(!walk('hell', 'balloon', 'lava').seen.some(e => e.e === 'ouch'));
// Some butts shrug things off: floors, bursts from the floor and ailments. Fat Ass only feels half of the lava.
for (const b of ['stone', 'chili']) assert(!walk('hell', b, 'lava').seen.some(e => e.e === 'ouch' && e.by === 'lava'), b);
assert(walk('hell', 'fatass', 'lava').r.damageTaken < walk('hell', 'classic', 'lava').r.damageTaken);
{ const slow = (b, st, f) => walk(st, b, f).d / walk(st, b, null).d; assert(slow('cow', 'porta', 'mud') > .98 && slow('royal', 'porta', 'mud') > .98 && slow('jelly', 'candy', 'syrup') > .98 && slow('gold', 'porta', 'mud') < .8); }
for (const b of D.BUTTS) { const p = b.proof || {}; for (const f of [...(p.floors || []), ...(p.half || [])]) assert(D.GROUND[f], f); for (const id of p.ails || []) { const def = D.byId(D.AILMENTS, id), r = make('lab', b.id); assert(def, id); r.addEffect(def, true); assert(!r.effects.length, `${b.id} ${id}`); } assert(D.shrugs(b).every(Boolean)); }
{ const hot = b => { const r = make('hell', b); r.s.dodge = 0; r.warn(0, 0, 60, .05, 20, { erupt: 'fire' }); go(r, .2, { x: 0, y: 0 }); return r.damageTaken; }; assert(hot('classic') > 0); assert.equal(hot('chili'), 0); }
{ const burn = id => { const r = make('hell'); r.patchAt = () => 'lava'; const e = r.spawn(D.byId(D.ENEMIES, id), 900, 0), h = e.hp; go(r, 3, { x: -1, y: 0 }, true); return e.hp < h; }; assert(burn('rat') && burn('tank') && !burn('imp') && !burn('fly')); }
// Wind moves you, them and shots, but not the stone butt. On ice they overshoot.
assert(walk('beach', 'classic', null, true).d > 110); assert.equal(walk('beach', 'stone', null, true).d, 0);
{ const r = make('beach'); r.wind = { x: 0, y: 1, left: 5, max: 9 }; r.foeShots.push({ x: 300, y: 0, vx: 0, vy: 0, r: 3, life: 9, dmg: 1 }); go(r, 1, { x: 0, y: 0 }); assert(r.foeShots[0].y > 30); }
{ const turn = stage => { const r = make(stage); const e = r.spawn(D.byId(D.ENEMIES, 'rat'), 300, 0); go(r, 1.5, { x: 0, y: 0 }, true); r.p.x = e.x; r.p.y = e.y + 400; const x = e.x; go(r, .6, { x: 0, y: 0 }, true); return Math.abs(e.x - x); }; assert(turn('frozen') > turn('lab') + 8, 'enemies slide'); }
// Bosses that come back in overtime belong to the stage they come back to.
for (const st of D.STAGES) { const r = make(st.id); let last = ''; for (let i = 0; i < 30; i++) { const b = ownBoss(r); assert(cast(st).includes(b.id) && b.id !== last); last = b.id; } r.endless = true; r.t = 920; r.nextBoss = 920; go(r, .1, { x: 0, y: 0 }, true); assert(cast(st).includes(r.enemies.find(e => e.boss).def.id), st.id); }
console.log(`Looks and hazards checks passed: ${ids.length} outfits, ${ok} of ${pairs} pairs go together.`);
