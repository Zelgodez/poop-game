// Commodus: the reels, favors, wards, house hazards, Vinny, the past-due tickets and the stage's own timetable.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { SECRETS } from '../dist/run-lore.mjs';
import { MONSTERS, skipToMonster } from '../dist/run-monsters.mjs';
import { SCORES } from '../dist/run-sounds.mjs';
import { hasIcon } from '../dist/run-art.mjs';
import { actionOf, keyFor } from '../dist/options.mjs';
import { signature } from '../dist/run-fight.mjs';
import { Run } from '../dist/run-sim.mjs';
import * as C from '../dist/run-commodus.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296, S = D.byId(D.STAGES, 'commodus'), still = { x: 0, y: 0 };
const make = (seed = 3, o = {}) => new Run({ rng: seeded(seed), stage: 'commodus', ...o });
/** Run on without dying. Collects everything that happened. */
const go = (r, sec, inp = still, each) => { const out = []; for (let i = 0; i < sec * 60; i++) { r.p.hp = r.s.hp; r.queue = r.queue.filter(q => q !== 'level'); if (r.pending) r.close(); r.update(1 / 60, typeof inp === 'function' ? inp(r) : inp); each?.(r); out.push(...r.events); r.events.length = 0; } return out; };
/** Only the stage's own machinery, nobody walking about. */
const quiet = (seed, o) => { const r = make(seed, o); r.weapons = []; for (const k of ['dealAt', 'eventAt', 'goblinAt', 'hordeAt', 'eliteAt', 'jobAt', 'nextBoss', 'eruptClock', 'windClock']) r[k] = 1e9; r.bossIndex = 99; const u = r.update.bind(r); r.update = (dt, i) => { r.spawnClock = -1e9; u(dt, i); }; go(r, .1); r.oracle.next = r.oracle.hz.at = r.oracle.vinny.at = 1e9; return r; };

// The timetable lives in one place, and everybody reads it.
assert.equal(S.slots.length, 8); assert.equal(S.bosses.length, 8); assert.equal(D.lengthOf(S), S.slots.at(-1).at); assert.equal(D.lengthOf(D.STAGES[0]), 900); assert.equal(D.monsterAt(D.STAGES[0]), 1800); assert(D.monsterAt(S) > D.lengthOf(S) + 300);
for (let i = 1; i < 8; i++) assert(S.slots[i].at - S.slots[i - 1].at >= 180 && S.slots[i].hp > S.slots[i - 1].hp, 'room to breathe between bosses');
assert(SECRETS.some(b => b.id === 'hades' && b.stage === 'commodus') && MONSTERS.some(b => b.id === 'typhon' && b.stage === 'commodus'));
{ const r = make(8); r.weapons = []; for (let i = 0; i < 8; i++) { r.t = S.slots[i].at - .5; r.nextBoss = 1e9; go(r, 2, still, q => { q.spawnClock = -1e9; }); const b = r.enemies.find(e => e.boss && !e.mini); assert.equal(b?.def.id, S.bosses[i], `boss ${i + 1}`); if (i === 7) assert(b.final); go(r, 5); r.kill(b); r.enemies = []; go(r, 1); } assert(r.won || r.pending?.type === 'win' || r.beaten.length >= 8, 'beating Zeus wins'); }
{ const r = make(4); skipToMonster(r); assert(Math.abs(r.t - D.monsterAt(S)) < 90, `skips to ${r.t}`); go(r, 60); assert.equal(r.monster?.def.id, 'typhon'); }

// A thousand stops of the reels, counted by hand: 10 x 10 x 10.
{ let none = 0, two = 0, three = 0; for (const a of C.STRIP) for (const b of C.STRIP) for (const c of C.STRIP) { const n = C.outcome(a, b, c).n; if (n === 3) three++; else if (n === 2) two++; else none++; } assert.deepEqual([none, two, three], [492, 462, 46]); assert.equal(C.outcome('seven', 'coin', 'seven').kind, 'seven'); }
for (const k of new Set(C.STRIP)) assert(hasIcon(k) && C.FACES[k], k);
for (const id of ['lever', 'reel1', 'reel2', 'reel3', 'win', 'bigwin', 'jackpot', 'favor', 'ping', 'nope', 'ward', 'wheel', 'gift', 'horn', 'tap', 'pastdue', 'secret', 'stamp', 'throneflush', ...Object.keys(C.HAZARD_TEXT)]) assert(SCORES[id], `${id} has a sound`);
assert.equal(actionOf('KeyF', {}), 'favor'); assert.equal(keyFor('favor', {}), 'KeyF');

// Every pair and every triple does what it says, and nothing goes up without end.
for (const kind of new Set(C.STRIP)) for (const n of [2, 3]) {
  const r = quiet(11), O = r.oracle; for (let i = 0; i < 9; i++) r.spawn(D.byId(D.ENEMIES, 'chip'), r.p.x + 90 + i * 9, r.p.y); go(r, .05); const hp = r.enemies.reduce((a, e) => a + e.hp, 0), other = C.STRIP.find(k => k !== kind), coins = r.drops.length;
  C.settle(r, n === 3 ? [kind, kind, kind] : [kind, other, kind], { x: r.p.x + 110, y: r.p.y }); assert(O.last.text, kind);
  if (kind === 'coin') assert(r.drops.length >= coins + (n > 2 ? 24 : 8)); if (kind === 'shield') assert.equal(r.ward, n > 2 ? 3 : 1); if (kind === 'wheel') assert.equal(O.wheels, n - 1);
  if (kind === 'seven') assert(n > 2 ? O.jack && O.bonus === 3 && r.tally.jackpots === 1 : O.favors === 1); if (['bolt', 'wave'].includes(kind)) { go(r, .6); assert(r.enemies.reduce((a, e) => a + Math.max(0, e.hp), 0) < hp, `${kind} hurts`); assert(r.tally.by.slots || r.kills || r.tally.dealt > 0); }
  go(r, 12); assert(r.ents.filter(e => e.kind === 'roulette').length <= 2);
}
// The machine spins by itself, three misses are a favor, and a jackpot's bonus pulls end.
{ const r = quiet(5), O = r.oracle; O.next = .1; const ev = go(r, 62); assert.equal(ev.filter(e => e.e === 'reels').length, 4, 'every twenty seconds'); }
{ const r = quiet(6), O = r.oracle; for (let i = 0; i < 3; i++) C.settle(r, ['coin', 'bolt', 'wave'], { x: 0, y: 0 }); assert.equal(O.favors, 1); assert.equal(O.pips, 0); }
{ const r = quiet(7), O = r.oracle; O.queue.push({ triple: 'seven' }); const ev = go(r, 24); assert.equal(ev.filter(e => e.e === 'jackpot777').length, 1); assert.equal(ev.filter(e => e.e === 'reels').length, 4); assert.equal(O.bonus, 0); }
// Reels do not use the dice of the fight, so a forced spin changes no enemy.
// A ward takes one hit whole. Three at most.
{ const r = quiet(9); for (let i = 0; i < 5; i++) C.settle(r, ['shield', 'shield', 'coin'], { x: 0, y: 0 }); assert.equal(r.ward, C.MAX_WARD); const hp = r.p.hp; r.s.dodge = 0; r.p.hurt = 0; r.safe = 0; r.hitPlayer(20); assert.equal(r.p.hp, hp); assert.equal(r.ward, 2); assert(r.events.some(e => e.e === 'ward')); }

// Favors: free ones first on a tap; buying takes a hold, costs run coins, and stops at three.
{ const r = quiet(12), O = r.oracle, press = { x: 0, y: 0, favor: true }; O.favors = 1; r.coins = 1000; go(r, .1, press); assert.equal(O.favors, 0); assert.equal(r.coins, 1000); go(r, 2, press); assert.equal(r.coins, 1000, 'holding on after a free one buys nothing'); go(r, .1); go(r, .3, press); go(r, .1); assert.equal(O.bought, 0, 'a short press buys nothing');
  for (let i = 1; i < 6; i++) { const was = r.coins; go(r, .8, press); go(r, .1); assert.equal(O.bought, Math.min(3, i)); assert.equal(was - r.coins, i < 4 ? C.PRICE : 0); assert(r.ents.filter(e => e.kind === 'roulette').length <= 2); }
  const q = quiet(12); q.coins = C.PRICE - 1; go(q, 1, press); assert.equal(q.oracle.bought, 0, 'no money, no wheel'); }

// House hazards: always announced, never deadly on their own spot at once, and they clear up after themselves.
{ const r = quiet(14), O = r.oracle, seen = new Set(); for (const id of ['humancondition', 'seatsaver', 'slottech', 'midas']) r.beaten.push({ def: D.byId(D.BOSSES, id), at: 0 }); O.hunt = null; r.secretDone = true; O.hz.at = 0; O.next = .1;
  go(r, 150, q => ({ x: Math.cos(q.t), y: Math.sin(q.t) }), q => { for (const h of q.ents) if (h.house) { seen.add(h.look || h.kind); assert(h.warm >= 1.2, 'time to see it coming'); } assert(q.ents.length < 60 && q.zones.length < 60); }); for (const k of ['payline', 'bigcoin', 'belt', 'surge']) assert(seen.has(k), `${k} happens`); O.hz.at = O.next = 1e9; O.queue = []; O.bonus = 0; go(r, 8); assert(!r.ents.some(h => h.house)); }
{ const r = make(15); go(r, 1); r.t = 100; const b = r.spawn(D.byId(D.BOSSES, 'midas'), 200, 0, { boss: S.slots[4] }); b.entry = r.t + 3; r.oracle.next = r.oracle.hz.at = .1; const ev = go(r, 1.5, still, q => { q.spawnClock = -1e9; }); assert(!ev.some(e => e.id === 'lever' || C.HAZARD_TEXT[e.id]), 'nothing starts while a boss arrives'); }

// Vinny: comes, sits, leaves. Cannot be hurt or killed because he is nobody's enemy. Every visit after two idle ones helps.
for (const plan of ['play', 'gift', 'tap']) { const r = quiet(21), O = r.oracle; C.visit(r, O, plan); const v = O.vinny.here, drink = v.drink; assert(['wine', 'whiskey'].includes(drink)); let bubble = ''; const ev = go(r, 45, still, () => { assert(!O.vinny.here || O.vinny.here.drink === drink, 'one drink a visit'); if (O.vinny.here?.say) bubble += O.vinny.here.say.text; }); assert.equal(O.vinny.here, null, `${plan}: he leaves`); assert(v.game.pulls >= 3, 'he plays the machine he sits at'); assert(!r.enemies.some(e => e.def.id === 'vinny'));
  if (plan === 'gift') assert(ev.some(e => /^A gift from Vinny: /.test(e.text || ''))); if (plan === 'tap') { assert.equal(ev.filter(e => e.id === 'tap').length, 2); const w = ev.find(e => e.e === 'reels'); assert.equal(w.out.n, 3); assert.notEqual(w.out.kind, 'seven', 'he does not hand out the jackpot early'); assert(bubble.includes('The slot gods were good this time.')); } }
{ let helped = 0; for (let s = 1; s < 40; s++) { const r = quiet(s), O = r.oracle; O.vinny.quiet = 2; C.visit(r, O); if (O.vinny.here.plan !== 'play') helped++; } assert.equal(helped, 39); }

// Three past-due machines, a cage and a ledger, and then he comes up.
{ const r = make(31); r.weapons = []; r.t = 560; r.bossIndex = 3; r.nextBoss = 1e9; for (const id of S.bosses.slice(0, 3)) r.beaten.push({ def: D.byId(D.BOSSES, id), at: 0 }); let ev = []; const to = q => ({ x: q.x - r.p.x, y: q.y - r.p.y });
  for (let k = 0; k < 400 && !r.oracle?.ledger; k++) ev.push(...go(r, .5, () => { const H = r.oracle?.hunt, e = C.errands(r)[0], t = r.drops.find(d => d.kind === 'ticket'); for (const q of [...r.enemies]) if (q.marked) r.kill(q); r.t = Math.min(r.t, 700); return t ? to(t) : e && H ? to(e) : still; })); assert(r.oracle.ledger, 'ledger opened'); assert.equal(ev.filter(e => e.id === 'stamp').length, 3);
  let H = null; for (let k = 0; k < 60 && !H; k++) { go(r, 1); H = r.enemies.find(e => e.def.id === 'hades'); } assert(H?.boss, 'Hades comes to collect'); assert(signature(H)); }
{ const r = make(32); go(r, 1); r.t = 500; go(r, 20); assert(!r.oracle.hunt, 'no tickets before the Technician'); }

// Two long walks through the whole evening with real weapons: numbers stay numbers and nothing piles up.
for (const seed of [41, 42]) { const r = make(seed); for (const t of [100, 400, 800, 1300, 1700, 2100]) { if (r.t < t) r.t = t; go(r, 25, q => ({ x: Math.cos(q.t / 2), y: Math.sin(q.t / 3), dash: q.t % 5 < .1, favor: q.t % 9 < 1 }), q => { assert(Number.isFinite(q.p.x + q.p.y + q.p.hp + q.coins)); assert(q.ents.length < 130 && q.zones.length < 160 && q.foeShots.length < 260, `${q.ents.length} ${q.zones.length} ${q.foeShots.length}`); }); } }
// Nowhere else has a machine.
for (const s of D.STAGES) if (s.id !== 'commodus') { const r = new Run({ rng: seeded(2), stage: s.id }); go(r, 2, { x: 1, y: 0, favor: true }); assert(!r.oracle, s.id); assert(!s.slots && !s.monsterAt); }
console.log('Commodus checks passed: reels, favors, wards, hazards, Vinny, tickets and timetable.');
