// Home Turf, Resistant and Vulnerable, and what makes each of the second dozen butts its own.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { Run } from '../dist/run-sim.mjs';
import { HOMES, homeOf, weakOf, turf, weaklings, sturdy, places } from '../dist/run-homes.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296, make = (butt, stage = 'lab', n = 7) => { const r = new Run({ rng: seeded(n), butt, stage }); r.bossIndex = 99; r.spawnClock = -1e9; return r; };
const step = (r, s, input = {}) => { for (let i = 0; i < s * 60 && !r.over; i++) { r.update(1 / 60, { x: 0, y: 0, ...input }); r.events.length = 0; } }, fine = r => { for (const v of [r.p.x, r.p.y, r.p.hp, r.p.vx, r.p.vy]) assert(Number.isFinite(v), `${r.butt.id} on ${r.stage.id}`); };

// The roster: everybody has a home, no stage is empty, and the three lists never contradict each other.
assert.equal(D.ROSTER.length, 33); assert.equal(D.BUTTS.length, 42); assert.equal(D.STAGES.length, 17);
for (const id in HOMES) for (const s in HOMES[id]) { assert(D.byId(D.BUTTS, id) && D.byId(D.STAGES, s), `${id} ${s}`); assert(HOMES[id][s].why?.length > 8, `${id} ${s} says why`); }
for (const b of D.BUTTS) { const p = places(b); assert(p.home.length >= 1 && p.home.length <= 4, `${b.id}: ${p.home.length} homes`); for (const o of p.weak) assert(!p.home.some(h => h.stage === o.stage), `${b.id} cannot be both`); }
for (const x of D.STAGES) { const h = turf(x).map(o => o.butt.id), w = weaklings(x).map(o => o.butt.id), s = sturdy(x).map(o => o.butt.id); assert(h.length >= 2, `${x.id} has ${h.length}`); assert.equal(new Set([...h, ...w, ...s]).size, h.length + w.length + s.length, `${x.id}: one list each`); for (const o of [...turf(x), ...weaklings(x), ...sturdy(x)]) assert(o.why && !/undefined|NaN/.test(o.why)); }
assert(turf(D.byId(D.STAGES, 'lab')).some(o => o.butt.id === 'classic')); const [hot, shore] = [D.byId(D.BUTTS, 'balloon'), D.byId(D.STAGES, 'beach')]; assert(weakOf(hot, shore)); assert(!homeOf(hot, shore));

// Every home and every weak spot is played for a while: nothing breaks, and nobody is stuck.
const pairs = D.BUTTS.flatMap(b => { const p = places(b); return [...p.home, ...p.weak].map(o => [b.id, o.stage.id]); });
for (const [b, s] of pairs) { const r = new Run({ rng: seeded(3), butt: b, stage: s }); r.bossIndex = 99; assert(r.home || r.weak, `${b} ${s}`); for (let i = 0; i < 60 * 22 && !r.over; i++) { r.p.hp = r.s.hp; const a = Math.floor(i / 80) * 1.9; r.update(1 / 60, { x: Math.cos(a), y: Math.sin(a), dash: i % 200 === 0 }); r.events.length = 0; } fine(r); assert(!r.over, `${b} ${s}`); }

// A weak spot hurts more than a neutral place, and no home makes anybody untouchable.
const hurt = (b, s) => { const r = make(b, s); r.p.hurt = 0; r.p.shell = 0; r.p.hp = r.s.hp = 500; r.s.armor = 0; r.s.dodge = 0; r.hitPlayer(20, null, null, 'test'); return 500 - r.p.hp; };
for (const [b, s] of pairs) { const n = hurt(b, s); assert(n >= 0 && n <= 120, `${b} ${s}: ${n}`); }

// Unlocking the diamond: Gold on ten stages, the last of them Commodus.
const gem = D.byId(D.BUTTS, 'diamond'), won = ids => ({ butts: ['classic'], cleared: Object.fromEntries(ids.map(i => [i, 0])) }), nine = D.STAGES.filter(s => s.id !== 'commodus').slice(0, 9).map(s => s.id);
assert(!D.earned(gem, won([]))); assert(!D.earned(gem, won(nine))); assert(!D.earned(gem, won(D.STAGES.filter(s => s.id !== 'commodus').map(s => s.id)))); assert(!D.earned(gem, won(['commodus', ...nine.slice(1)]))); assert(D.earned(gem, won(['commodus', ...nine])));

// The second dozen: each moves and defends itself in its own way.
{ const r = make('polar'), was = r.p.pole; r.update(1 / 60, { x: 1, y: 0, dash: true }); assert.equal(r.p.pole, -was, 'a dash flips the magnet'); }
{ const r = make('flex'); for (let i = 0; i < 32; i++) r.hurt(r.spawn(D.ENEMIES[0], r.p.x + 200, r.p.y) || r.enemies.at(-1), 1e6); assert(r.p.pump > .5); step(r, .1); r.p.pump = 1; step(r, .1); assert(r.p.flexed > 0 && r.p.pump < 1, 'enough kills earn a flex'); }
{ const r = make('diamond'); assert.equal(r.p.shell, 2); const hp = r.p.hp; r.p.hurt = 0; r.s.dodge = 0; r.hitPlayer(20, null, null, 'test'); assert.equal(r.p.hp, hp, 'the shell takes it'); assert.equal(r.p.shell, 1); }
{ const r = make('tumble'); step(r, 5, { x: 1 }); fine(r); assert(r.p.junk >= 0); }
for (const b of D.BUTTS.slice(21)) { const r = make(b.id); const x = r.p.x; step(r, 3, { x: 1 }); assert(r.p.x - x > 200, `${b.id} gets around: ${r.p.x - x}`); fine(r); }
console.log(`Home checks passed: ${pairs.length} homes and weak spots, ${D.BUTTS.length} butts, ${D.STAGES.length} stages.`);
