// The big fights: entrances, transformations, tricks, last stands and rare variants, for every boss in the game.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { SECRETS } from '../dist/run-lore.mjs';
import { FILES, fileOf } from '../dist/run-dossier.mjs';
import { Run } from '../dist/run-sim.mjs';
import { arrive, modify, MODIFIERS, SIZES, SMALL } from '../dist/run-boss.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
const make = (o = {}) => { const r = new Run({ rng: seeded(o.seed || 5), ...o }); for (const k of ['dealAt', 'eventAt', 'goblinAt', 'hordeAt', 'eliteAt', 'jobAt', 'nextBoss', 'eruptClock', 'windClock']) r[k] = 1e9; r.met = 99; r.weapons = []; r.spawnClock = -1e9; r.bossIndex = 9; r.secretDone = true; r.s.dodge = 0; return r; };
const bring = (r, id, late = 2, a = 0) => { const def = D.byId([...D.BOSSES, ...SECRETS], id); return arrive(r, r.spawn(def, 300, 0, { boss: D.BOSS_SLOTS[late] }), a); };
const go = (r, sec, each, inp = { x: 0, y: 0 }) => { const seen = []; for (let i = 0; i < sec * 60; i++) { r.p.hp = r.s.hp; r.spawnClock = -1e9; r.pending = null; r.queue = []; r.update(1 / 60, inp); each?.(); for (const e of r.enemies) assert(Number.isFinite(e.x + e.y + e.hp + e.r), e.def.id); assert(Number.isFinite(r.p.x + r.p.y + r.p.hp)); seen.push(...r.events.map(e => e.e)); r.events.length = 0; } return seen; };

for (const d of [...D.BOSSES, ...SECRETS]) { const f = fileOf(d.id); assert(f?.p2 && f.p3 && f.act2 && f.last && f.trick, d.id);
  const r = make({ seed: d.id.length + 3 }), e = bring(r, d.id); assert(e.entry > r.t && e.shield >= e.entry); r.hurt(e, 1e9, {}); assert.equal(e.hp, e.max, 'cannot be hurt while arriving');
  let seen = go(r, 9); assert(!seen.includes('phase')); if (e.plate) e.plate = 0; e.guard = false; e.ghosted = false;
  r.hurt(e, e.max * .9, {}); assert(!e.dead && e.hp >= e.max * .49, `${d.id} stops at half`); seen = go(r, .2); assert(seen.includes('phase'), `${d.id} transforms`); assert.equal(e.phase, 2); r.hurt(e, 50, {}); assert(e.hp >= e.max * .49, 'cannot be hurt while changing');
  go(r, 9); assert(!e.dead); e.guard = false; e.ghosted = false; e.shield = 0; r.hurt(e, e.max * .9, {}); assert(!e.dead && e.hp >= e.max * .14); go(r, .2); assert.equal(e.phase, 3); seen = go(r, 2.2); assert(seen.includes('boss-cue') && e.finale, `${d.id} makes a last stand`); go(r, 7);
  assert(r.enemies.length < 80, `${d.id} brings ${r.enemies.length}`); assert(r.foeShots.length < 260 && r.zones.length < 200, `${d.id}: ${r.foeShots.length} shots, ${r.zones.length} zones`);
  e.shield = 0; e.ghosted = false; e.guard = false; e.scene = null; for (let i = 0; i < 4 && !e.dead; i++) r.hurt(e, e.max, {}); assert(e.dead, d.id); const down = r.events.find(x => x.e === 'bossdown'); assert(down.how.time > 20 && down.how.phase === 3 && down.def === d); assert(!r.enemies.some(o => !o.dead && (o.decoy || o.def.side)), 'copies leave with it'); assert(!r.foeShots.some(b => b.by === d)); }
// Bigger the later they come, and a little smaller where the screen is.
for (let i = 1; i < 5; i++) assert(SIZES[i] > SIZES[i - 1]); { const big = bring(make(), 'patty', 4), low = bring(make({ small: true }), 'patty', 4); assert(Math.abs(low.r / big.r - SMALL) < .001 && big.r > 66); }
// The room.
{ const r = make(), e = bring(r, 'auditor', 4); go(r, 3); for (let i = 0; i < 6; i++) r.drops.push({ kind: 'coin', value: 5, x: e.x + 90, y: e.y + i }); r.coins = 0; e.trickAt = 0; e.mode = ''; go(r, 2.2); assert(e.purse >= 25, `the Auditor takes coins: ${e.purse}`); const got = r.drops.filter(d => d.kind === 'coin').length; e.shield = 0; r.hurt(e, 1e12, {}); assert(r.drops.filter(d => d.kind === 'coin' && !d.gone).reduce((n, d) => n + d.value, 0) >= 25, 'and gives them back'); }
{ const r = make(), e = bring(r, 'fatberg' in FILES ? 'fatberg' : 'sludge', 3); go(r, 3); const f = e.file.trick; if (f === 'eat') { const z = e.r; for (let i = 0; i < 12; i++) { const o = r.spawn(D.ENEMIES[0], e.x + 60, e.y); r.hurt(o, 1e6, {}); } assert(e.r > z && e.r <= e.r0 * 1.31, 'grows'); } }
{ const r = make(), e = bring(r, 'janitor', 0); go(r, 2); r.zones.push({ x: e.x, y: e.y, r: 40, life: 9, max: 9, kind: 'spill', seed: 1 }); go(r, .5); assert(!r.zones.some(z => z.kind === 'spill' && z.life > 1), 'mops up'); }
{ const r = make(), e = bring(r, 'blackhole', 4); go(r, 4); e.trickAt = 1e9; e.clock = 99; e.sucking = r.t + 3; const o = r.spawn(D.ENEMIES[0], e.x + 200, e.y), x = Math.hypot(o.x - e.x, o.y - e.y); o.speed = 0; go(r, .5); assert(Math.hypot(o.x - e.x, o.y - e.y) < x - 30, 'pulls enemies in'); }
{ const r = make(); r.addWeapon('pellet' in {} ? 'pellet' : D.WEAPONS[0].id); r.zones.push({ x: r.p.x, y: r.p.y, r: 80, life: 5, max: 5, kind: 'glitch', warm: 0 }); go(r, .1); assert(r.glitched > r.t); }
// Rare variants work with every boss of the last act, and pay.
for (const m of MODIFIERS) for (const id of ['patty', 'blackhole', 'throne', 'deadpixel']) { const r = make(), e = bring(r, id, 4); modify(r, e, m); go(r, 6); for (let i = 0; i < 40 && !e.dead; i++) { e.shield = 0; e.ghosted = e.guard = false; r.hurt(e, e.max * .3, {}); go(r, .1); } assert(e.dead, `${m.id} ${id}`); }
{ let n = 0; for (let i = 0; i < 60; i++) if (bring(make({ seed: i + 1, wild: true }), 'coach').wild) n++; assert(n > 10 && n < 40, `${n} of 60`); assert(!bring(make(), 'coach').wild); }
console.log('Entrance, transformation, trick, last stand, room and variant checks passed for every boss.');
