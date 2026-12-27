// Plays Butt Survivors headlessly with a simple bot and a seeded random source.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { Run, ELITES } from '../dist/run-sim.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
const make = (o = {}) => new Run({ rng: seeded(o.seed || 7), ...o });
const sane = r => { for (const v of [r.p.x, r.p.y, r.p.hp, r.xp, r.coins, ...Object.values(r.s)]) assert(Number.isFinite(v), 'numbers stay finite'); for (const e of r.enemies) assert(Number.isFinite(e.x + e.y + e.hp), `${e.def.id} stays finite`); };

// Content.
for (const list of [D.BUTTS, D.WEAPONS, D.PASSIVES, D.DEALS, D.BOOSTS, D.AILMENTS, D.ENEMIES, D.BOSSES, D.STAGES, D.PERMS]) { assert.equal(new Set(list.map(x => x.id)).size, list.length, 'ids are unique'); for (const x of list) for (const k in x.mods || {}) assert(D.STATS[k] && k in D.BASE, `${x.id}: ${k} is a real stat`); }
for (const w of D.WEAPONS) { assert.equal(w.up.length, 7, `${w.id} has eight levels`); assert(D.byId(D.PASSIVES, w.with), `${w.id} can evolve`); }
assert.equal(new Set(D.WEAPONS.map(w => w.with)).size, D.WEAPONS.length, 'every evolution needs its own item');
for (const d of D.DEALS) { const m = D.describe(d.mods); assert(m.some(x => x.good) && m.some(x => !x.good), `${d.id} has a benefit and a catch`); }
for (const e of [...D.ENEMIES, ...D.BOSSES]) if (e.ail) assert(D.byId(D.AILMENTS, e.ail));
for (const b of D.BUTTS) assert(D.byId(D.WEAPONS, b.weapon));

// Every weapon hurts things, before and after evolving.
for (const def of D.WEAPONS) for (const evo of [false, true]) {
  const r = make(); r.weapons = []; r.addWeapon(def.id); r.weapons[0].level = evo ? 8 : 1; r.weapons[0].evo = evo;
  for (let i = 0; i < 8; i++) r.spawn({ ...D.ENEMIES[0], hp: 1e6, speed: 5 }, Math.cos(i) * 60, Math.sin(i) * 60);
  for (let i = 0; i < 360; i++) { r.p.hp = 100; r.pending = null; r.queue = []; r.update(1 / 60, {}); } assert(r.dealt[def.id] > 0, `${def.id}${evo ? ' evolved' : ''} deals damage`); sane(r);
}
// Evolution comes from a chest once the weapon and its item are ready.
{ const r = make(); r.weapons[0].level = 8; r.open('chest'); assert(!r.weapons[0].evo); r.close(); r.addPassive('fiber'); r.open('chest'); assert(r.weapons[0].evo, 'weapon evolves'); assert.equal(r.pending.results[0].kind, 'evo'); }
// Buffs, debuffs and deals change stats, and timed ones wear off.
for (const def of [...D.BOOSTS, ...D.AILMENTS]) { const r = make(); const before = JSON.stringify(r.s); if (def.now) { r.take({ kind: 'boost', boost: def }); continue; } r.addEffect(def, false); if (!def.flag) assert.notEqual(JSON.stringify(r.s), before, `${def.id} does something`); else assert(r.has(def.flag)); for (let i = 0; i < def.time * 60 + 2; i++) { r.enemies = []; r.p.hp = 50; r.queue = []; r.update(1 / 60, {}); } assert(!r.effects.length, `${def.id} wears off`); assert.equal(JSON.stringify(r.s), before); }
for (const d of D.DEALS) { const r = make(); const before = JSON.stringify(r.s); r.apply({ kind: 'deal', id: d.id }); assert.notEqual(JSON.stringify(r.s), before); sane(r); }
{ const r = make(); for (const d of D.DEALS) r.apply({ kind: 'deal', id: d.id }); sane(r); assert(r.s.hp >= 20 && r.s.cd >= .35, 'stacked deals stay playable'); r.open('deal'); assert.equal(r.pending, null, 'no deals left is handled'); }
// Death, revive, invincibility, reroll and banish.
{ const r = make({ butt: 'zombie' }); r.p.hurt = 0; r.hitPlayer(9999); assert(!r.over && r.p.hp > 0, 'revive works'); r.p.hurt = 0; r.hitPlayer(9999); assert(r.over, 'second death is final'); }
{ const r = make(); r.addEffect(D.byId(D.BOOSTS, 'throne')); r.hitPlayer(9999); assert(!r.over, 'golden throne is invincible'); }
{ const r = make(); r.open('level'); assert(r.pending.options.length >= 3); r.reroll(); assert.equal(r.rerolls, 1); const o = r.pending.options[0]; r.banish(0); assert(!r.pool().some(x => x.id === o.id && x.kind === o.kind), 'banished options stay gone'); r.choose(0); assert.equal(r.pending, null); }
{ const r = make(); for (const w of D.WEAPONS.slice(0, 6)) { r.weapons.find(x => x.id === w.id) || r.addWeapon(w.id); } for (const w of r.weapons) w.level = 8; for (const p of D.PASSIVES.slice(0, 6)) for (let i = 0; i < 5; i++) r.addPassive(p.id); assert.equal(r.pool().length, 0); r.open('level'); assert(r.pending.options.length, 'a finished build still gets rewards'); }
for (const elite of ELITES) for (const def of [...D.ENEMIES, ...D.BOSSES]) { const r = make(), e = r.spawn(def, 200, 0, def.at ? { boss: true } : { elite }); for (let i = 0; i < 240; i++) { r.p.hp = 100; r.queue = []; r.update(1 / 60, {}); } if (!e.dead) { r.t = 1; r.hurt(e, 1e9, {}); } assert(e.dead); sane(r); }
console.log('Content, weapon, evolution, effect, deal and enemy checks passed.');

// Whole runs.
function bot(r) { const p = r.p; let x = 0, y = 0; for (const e of r.enemies) { const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy), gap = d - e.r; if (gap < 150) { const f = (e.boss ? 3 : 1) * (150 - gap) ** 2 / 9000; x += dx / d * f; y += dy / d * f; } } let best, near = 1e9; for (const g of r.drops) { const d = Math.hypot(g.x - p.x, g.y - p.y) * (g.kind === 'gem' ? 1 : .4); if (d < near) { near = d; best = g; } } if (best) { const d = Math.hypot(best.x - p.x, best.y - p.y) || 1; x += (best.x - p.x) / d * .9; y += (best.y - p.y) / d * .9; } return { x, y, dash: Math.hypot(x, y) > 4 }; }
const maxed = Object.fromEntries(D.PERMS.map(p => [p.id, p.max])); let wins = 0; const times = [];
D.BUTTS.forEach((b, i) => {
  const r = make({ butt: b.id, stage: D.STAGES[i % 3].id, perms: maxed, seed: 31 + i }); let guard = 0;
  while (!r.over && r.t < 780 && guard++ < 60000) { if (r.pending) { const p = r.pending; if (p.type === 'win') { wins++; r.continueEndless(); } else if (p.options) r.choose(Math.max(0, p.options.findIndex(o => o.level > 1))); else r.close(); assert.equal(r.pending, null); continue; } r.update(1 / 30, bot(r)); r.events.length = 0; }
  sane(r); assert(r.t > 45, `${b.id} survives the opening`); assert(r.level > 1); assert(r.enemies.length <= 262); assert(r.payout() > 0); times.push((r.t / 60).toFixed(1));
});
assert(wins > 0, 'the final boss can be beaten');
console.log(`Full runs passed with all ${D.BUTTS.length} butts: ${wins} wins, minutes survived ${times.join(', ')}.`);
