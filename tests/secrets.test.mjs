// The nine hidden butts: how they are found, that they stay hidden until then, and what each of them does.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { Run } from '../dist/run-sim.mjs';
import { HIDDEN, PATHS, CLUES, path, discover, loadClues, loadFound, GAMES } from '../dist/run-secrets.mjs';
import { turf } from '../dist/run-homes.mjs';
import { listed, GOALS } from '../dist/run-goals.mjs';
import { oracle, visit } from '../dist/run-commodus.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296, make = (butt, stage = 'lab', n = 7) => { const r = new Run({ rng: seeded(n), butt, stage }); r.bossIndex = 99; r.spawnClock = -1e9; r.eventAt = r.goblinAt = r.dealAt = r.eliteAt = r.hordeAt = 1e9; return r; };
const step = (r, s, input = {}, each) => { const seen = []; for (let i = 0; i < s * 60 && !r.over; i++) { r.update(1 / 60, { x: 0, y: 0, ...input }); r.pending = null; r.queue = []; seen.push(...r.events); r.events.length = 0; each?.(r); } return seen; };
const fresh = () => ({ clues: [], found: [], cleared: {}, trophies: {}, monsters: [], stats: { butts: {} }, mastery: {}, goals: [] });
assert.equal(HIDDEN.length, 9); assert.deepEqual(HIDDEN.map(b => b.id).sort(), Object.keys(PATHS).sort()); assert(!D.ROSTER.some(b => b.secret));
assert(!HIDDEN.some(b => /cornholio/i.test(b.name + b.line)));
{ const s = fresh(); for (const b of HIDDEN) { const p = path(b, s); assert(!p.done && p.have === 0 && p.hint.length > 20, b.id); } assert.deepEqual(discover(s), []); assert.equal(listed(s).length, GOALS.length - 9, 'no goal gives a hidden butt away'); }
// What is on disk may be anything.
assert.deepEqual(loadClues(['feast', 'feast', 'nonsense', 4]), ['feast']); assert.deepEqual(loadClues('x'), []); assert.deepEqual(loadFound(['pit', 'classic', 'pit', null]), ['pit']);
// One by one.
const found = (s, run, ev) => discover(s, run, ev).map(b => b.id), fake = (o = {}) => ({ weapons: [], tally: { food: 0 }, stage: D.byId(D.STAGES, 'lab'), mode: '', ...o });
{ const s = fresh(); assert.deepEqual(found(s, fake({ weapons: [{ id: 'corn', evo: true }] })), []); assert.deepEqual(found(s, fake({ weapons: [{ id: 'lob', evo: true }] })), ['kernel'], 'over two runs is fine'); assert.deepEqual(found(s, fake({ weapons: [{ id: 'lob', evo: true }] })), [], 'found once'); }
{ const s = fresh(); assert.deepEqual(found(s, fake({ tally: { food: 99 } })), []); assert.deepEqual(found(s, fake({ tally: { food: 100 }, test: true })), [], 'test runs count for nothing'); assert.deepEqual(found(s, fake({ tally: { food: 100 } })), ['pit']); }
{ const s = fresh(), six = Array(6).fill({ id: 'ducks', evo: true }); assert.deepEqual(found(s, fake({ weapons: six })), []); assert.deepEqual(found(s, fake({ weapons: six, won: true })), ['theseus']); }
{ const s = fresh(), r = make('classic', 'space'); const boss = () => r.spawn(D.byId(D.BOSSES, 'ufo'), 200, 0, { boss: D.BOSS_SLOTS[0] }); let e = boss(); r.p.hurt = 0; r.hitPlayer(5); r.hurt(e, 1e9); assert.deepEqual(found(s, r, step(r, .1)), [], 'hurt on the way'); r.p.hurt = 0; e = boss(); r.hurt(e, 1e9); const ev = [...r.events]; assert(ev.some(q => q.e === 'bossdown' && q.clean)); assert.deepEqual(found(s, r, ev), ['abduct']); }
for (const [hit, ok] of [[0, true], [3, false]]) { const s = fresh(), r = make('classic', 'haunted'); if (hit) { r.p.hurt = 0; r.hitPlayer(hit); } const e = r.spawn(D.byId(D.BOSSES, r.stage.bosses.at(-1)), 200, 0, { boss: D.BOSS_SLOTS.at(-1), final: true }); r.hurt(e, 1e12); if (!r.won) for (let i = 0; i < 40 && !r.won; i++) { e.shield = 0; e.ghosted = false; r.hurt(e, 1e12); step(r, .5); } assert(r.won, 'the final boss falls'); assert.equal(found(s, r, []).includes('unseen'), ok, `hit ${hit}`); }
{ const s = fresh(); for (const x of D.STAGES.slice(1)) s.trophies[x.bosses.at(-1)] = { n: 1 }; assert(!found(s).includes('goldthrone')); s.trophies[D.STAGES[0].bosses.at(-1)] = { n: 2 }; assert(found(s).includes('goldthrone')); }
{ const s = fresh(); s.stats.butts.cow = { stages: { lab: { wins: 3 } } }; assert.deepEqual(found(s), []); s.stats.butts.cow.stages.hell = { wins: 1 }; assert.deepEqual(found(s), ['holy']); }
{ const s = fresh(); s.cleared = { craps: 0, commodus: 0 }; s.monsters = ['highroller']; assert.deepEqual(found(s), []); s.monsters.push('typhon'); assert.deepEqual(found(s), ['house']); }
{ // Vinny does all of it himself, in the real room.
  const s = fresh(), r = make('classic', 'commodus', 3), O = oracle(r), all = []; for (const plan of ['play', 'gift', 'tap']) { O.vinny.here = null; step(r, .5); visit(r, O, plan); const v = O.vinny.here; all.push(...step(r, 45, {}, q => { q.p.hp = q.s.hp; q.enemies.length = 0; if (v) { q.p.x = v.seat.x - 60; q.p.y = v.seat.y + 60; } })); } discover(s, r, all); assert.deepEqual(['v-play', 'v-gift', 'v-win'].filter(c => !s.clues.includes(c)), [], `saw ${s.clues}`); assert(!s.found.includes('made')); assert.deepEqual(found(s, r, [{ e: 'bossdown', def: { id: 'zeus' } }]), ['made']); }
// Each does its own thing.
const dummy = (r, x, y, hp = 40, o) => { const e = r.spawn(D.ENEMIES[0], r.p.x + x, r.p.y + y, o); e.hp = e.max = hp; e.speed = 0; e.dmg = 0; return e; };
{ const r = make('kernel'); let pops = 0; for (let i = 0; i < 60; i++) r.hurt(dummy(r, 300 + i * 9, 0, 1), 9, { src: 'corn' }); pops = r.blasts.filter(b => b.kind === 'popped').length; assert(pops > 4 && pops < 30, `${pops} pops`); }
{ const r = make('abduct'); r.weapons = []; const e = dummy(r, 90, 0, 1e6), big = r.spawn(D.BOSSES[0], 100, 40, { boss: D.BOSS_SLOTS[0] }); step(r, 4, {}, q => { q.p.hp = 100; }); assert(e.dead, 'taken'); assert(!big.dead && !big.taken, 'bosses stay'); }
{ const r = make('unseen'); r.weapons = []; const e = dummy(r, 200, 0, 1e6); let lost = 0; step(r, 18, {}, q => { lost += e.lost > q.t; }); assert(lost > 200 && lost < 600, `${lost} frames`); }
{ const r = make('pit'); r.weapons = []; const weak = dummy(r, 70, 0, 100), whole = dummy(r, -70, 0, 100); weak.hp = 20; step(r, .2); assert(weak.dead && !whole.dead); }
{ const r = make('goldthrone'); r.weapons = []; r.beaten = [{ def: D.BOSSES[3], slot: D.BOSS_SLOTS[0] }]; const e = dummy(r, 160, 0, 1e6); let ally = null; step(r, 12, {}, q => { ally ||= q.ents.find(o => o.kind === 'ally'); }); assert.equal(ally?.def, D.BOSSES[3]); assert(e.hp < 1e6, 'it fights'); }
{ const r = make('holy'); r.p.hp = 40; step(r, 7); assert(r.ward >= 1 && r.p.hp > 42); }
{ const r = make('theseus'), was = r.s.might; r.addWeapon('ducks'); r.addWeapon('laser'); step(r, .1); assert(r.s.might > was); assert.equal(r.p.gear.length, 3); r.weapons[1].evo = true; const now = r.s.might; step(r, .1); assert(r.s.might > now + .05); }
{ const r = make('house'), seen = new Set(); step(r, 41, {}, q => { q.p.hp = q.s.hp; for (const f of q.effects) if (f.def.id === 'table') seen.add(f.def.name); }); assert.equal(seen.size, GAMES.length); }
{ const r = make('made'), looks = new Set(); dummy(r, 160, 0, 1e7); step(r, 9, {}, q => { for (const z of q.zones) if (z.look) looks.add(z.look); }); assert.deepEqual([...looks].sort(), ['blaze', 'whiskey', 'wine']); }
{ // He walks in, he calls, and it pays out. Nothing in the room can touch him, or the player's own luck.
  for (const stage of ['lab', 'commodus']) { const r = make('made', stage); r.level = D.SUPER_LEVEL; r.charge = 1; r.supTold = true; for (let i = 0; i < 8; i++) dummy(r, 150 + i * 8, i * 9, 1e7); let guy = null, machine = false, queued = false, said = new Set(); const coins = r.drops.length; r.update(1 / 60, { x: 0, y: 0, super: true }); step(r, 14, {}, q => { q.p.hp = q.s.hp; guy ||= q.ents.find(o => o.kind === 'guy'); machine ||= q.ents.some(o => o.kind === 'portable'); queued ||= !!q.oracle?.queue.some(o => o.by === 'vinny') || q.oracle?.spin?.how.by === 'vinny'; if (guy?.say) said.add(guy.say); }); assert(guy && said.has('The slot gods were good this time.'), stage); if (stage === 'lab') assert(machine && r.coins + r.drops.length > coins + 5); else assert(queued && !machine, 'Commodus has machines of its own'); assert(!r.ents.includes(guy), 'he leaves'); assert(!r.enemies.some(e => e === guy)); } }
for (const b of HIDDEN) assert(b.sup.text.length > 20 && turf(D.STAGES[0]) && D.STYLES[b.move].text.length > 20, b.id); assert.equal(CLUES.length, new Set(CLUES).size);
console.log(`Secret checks passed: ${HIDDEN.length} hidden butts, ${CLUES.length} clues.`);
