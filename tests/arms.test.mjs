// Weapons that have to be found: old saves keep everything, a new player always has a choice, and every goal can be met.
import assert from 'node:assert/strict';
import { Run } from '../dist/run-sim.mjs';
import { WEAPONS, BUTTS, COMBOS, STAGES, byId } from '../dist/run-data.mjs';
import { ARMS, newArms, allArms, loadArms, shut, shutNow, part, partText, goalText, countArms, foundOf } from '../dist/run-arms.mjs';
import { loadExtras, extras } from '../dist/run-save.mjs';
import { SECTIONS, typeLine } from '../dist/run-facts.mjs';
import { pack, unpack } from '../dist/run-keep.mjs';

const fresh = () => ({ arms: newArms(), met: [], reached: {}, metAt: {}, seen: {}, secrets: [], monsters: [], trophies: {}, stats: { butts: {} } });
assert.equal(ARMS.length, 18); for (const a of ARMS) assert(byId(WEAPONS, a.id) && a.of > 0 && a.text, a.id); assert(!shut(fresh(), BUTTS[0].weapon)); assert(!shut(undefined, 'brush'), 'nothing is shut without a save');
const open = WEAPONS.filter(w => !shut(fresh(), w.id)); assert.equal(open.length, 15); assert(new Set(open.map(w => typeLine(w.id).type)).size >= 5, 'the open ones are of many kinds'); assert(COMBOS.filter(c => c.needs.every(id => open.some(w => w.id === id))).length >= 5);
// Saves: new ones start small, old ones keep all of it, damaged ones survive.
assert.equal(shutNow({ arms: extras().arms }).length, 18); assert.equal(shutNow(loadExtras({ runs: 3 })).length, 0); assert.equal(shutNow(loadExtras({})).length, 18); for (const bad of [5, null, [], { got: 4 }]) assert.equal(shutNow(loadExtras({ runs: 9, arms: bad })).length, 0);
{ const a = loadArms({ runs: 1, arms: { got: ['brush', 'nope', 'brush', 4], n: { swarm: 40, skunk: 'x', lob: 3, wipe: -2 } } }); assert.deepEqual(a, { got: ['brush'], n: { swarm: 40 } }); assert.deepEqual(loadArms({ arms: JSON.parse(JSON.stringify(a)) }), a); }
// A locked weapon is never offered, unless the butt brought it. Then it levels up like any other.
for (const b of BUTTS) { const r = new Run({ butt: b.id, shut: shutNow(fresh()) }), ids = r.pool().filter(o => o.kind === 'weapon').map(o => o.id); assert(ids.includes(b.weapon), b.id); assert(ids.every(id => id === b.weapon || open.some(w => w.id === id))); r.shut.delete('brush'); assert(r.pool().some(o => o.id === 'brush')); }
assert.equal(new Run({}).pool().filter(o => o.kind === 'weapon').length, WEAPONS.length, 'the daily run has all of them');
{ const r = unpack(JSON.parse(JSON.stringify(pack({ run: new Run({ shut: ['brush'] }) })))).run; assert(r.shut.has('brush')); }
// Counting: again and again for the same run, across runs, and only the best one where it says so.
{ const s = fresh(), was = structuredClone(s.arms), r = new Run({ shut: shutNow(s) }); r.tally.kinds.fly = 900; r.level = 12; countArms(s, r, was); countArms(s, r, was); assert.deepEqual(part(s, 'swarm'), [900, 1000]); assert.equal(partText(s, 'swarm'), '900 of 1,000');
  const then = structuredClone(s.arms), q = new Run({}); q.tally.kinds.fly = 120; q.level = 9; assert.deepEqual(countArms(s, q, then), ['swarm']); assert.deepEqual(countArms(s, q, then), []); assert.deepEqual(part(s, 'vortex'), [12, 30]); assert(!shut(s, 'swarm')); assert.equal(foundOf(s), 16); }
const met = { brush: r => { r.tally.kinds.janitor = 1; }, swarm: r => { r.tally.kinds.fly = 1000; }, vortex: r => { r.level = 30; }, poles: r => { r.addWeapon('corn'); }, phantom: r => { r.over = true; }, skunk: r => { r.tally.by.cloud = { k: 1000 }; }, wipe: r => { r.tally.by.roll = { k: 500 }; }, paperwork: r => { r.tally.kinds.hr = 1; }, bidet: r => { r.stage = byId(STAGES, 'porta'); r.t = 300; }, plunger: r => { r.tally.kinds.plumber = 1; }, drain: r => { r.stage = byId(STAGES, 'sewer'); r.t = 300; }, rainbow: r => { r.stage = byId(STAGES, 'candy'); r.t = 300; }, squeeze: r => { r.tally.kinds.coach = 1; }, laser: r => { r.weapons = open.slice(0, 5).map(w => ({ id: w.id, level: 8, evo: true })); }, loaded: r => { r.stage = byId(STAGES, 'craps'); r.t = 301; }, prism: r => { r.won = true; }, packet: r => { r.stage = byId(STAGES, 'web'); r.t = 300; }, drinks: r => { r.tally.vinny = 1; } };
for (const a of ARMS) { const s = fresh(), r = new Run({}); assert(!countArms(s, r, structuredClone(s.arms)).includes(a.id), a.id); let got = false; for (let i = 0; i < 5 && !got; i++) { const was = structuredClone(s.arms), q = new Run({}); met[a.id](q); got = countArms(s, q, was).includes(a.id); } assert(got, `${a.id} can be found`); }
// Each boss goal is about somebody who turns up there, and keeps the name back until you have met.
for (const a of ARMS.filter(a => a.boss)) { assert(STAGES.some(s => s.bosses.includes(a.boss)), a.id); assert.equal(goalText(fresh(), a.id, () => false), a.hint); assert.equal(goalText(fresh(), a.id, () => true), a.text); }
// The Guide says which are shut, and keeps their evolutions to itself.
{ const s = fresh(), w = SECTIONS.find(q => q.id === 'weapon').list(s), e = SECTIONS.find(q => q.id === 'evo').list(s); assert.equal(w.filter(q => q.off).length, 18); assert.equal(w.length, WEAPONS.length); assert(!w[0].off && w.at(-1).off); for (const q of e.filter(q => q.off)) assert.equal(q.name, '???'); s.arms = allArms(); assert(!SECTIONS.find(q => q.id === 'evo').list(s).some(q => q.off)); assert(!SECTIONS.find(q => q.id === 'weapon').list().some(q => q.off)); }
console.log('Weapon unlock checks passed.');
