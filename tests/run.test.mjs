// Plays Butt Survivors headlessly with a simple bot and a seeded random source.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { hasIcon } from '../dist/run-art.mjs';
import { SECRETS, RIVALS } from '../dist/run-lore.mjs';
import { GOALS } from '../dist/run-goals.mjs';
import { Run, ELITES } from '../dist/run-sim.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
const make = (o = {}) => new Run({ rng: seeded(o.seed || 7), ...o });
const sane = r => { for (const v of [r.p.x, r.p.y, r.p.hp, r.xp, r.coins, ...Object.values(r.s)]) assert(Number.isFinite(v), 'numbers stay finite'); for (const e of r.enemies) assert(Number.isFinite(e.x + e.y + e.hp), `${e.def.id} stays finite`); };

// Content.
for (const list of [D.BUTTS, D.WEAPONS, D.PASSIVES, D.DEALS, D.BOOSTS, D.AILMENTS, D.ENEMIES, D.BOSSES, D.STAGES, D.PERMS, D.COMBOS, D.EVENTS, GOALS]) { assert.equal(new Set(list.map(x => x.id)).size, list.length, 'ids are unique'); for (const x of list) for (const k in x.mods || {}) assert(D.STATS[k] && k in D.BASE, `${x.id}: ${k} is a real stat`); }
for (const w of D.WEAPONS) { assert.equal(w.up.length, 7, `${w.id} has eight levels`); assert(D.byId(D.PASSIVES, w.with), `${w.id} can evolve`); }
assert.equal(new Set(D.WEAPONS.map(w => w.with)).size, D.WEAPONS.length, 'every evolution needs its own item');
for (const d of D.DEALS) { const m = D.describe(d.mods); assert(m.some(x => x.good) && m.some(x => !x.good), `${d.id} has a benefit and a catch`); }
for (const e of [...D.ENEMIES, ...D.BOSSES]) if (e.ail) assert(D.byId(D.AILMENTS, e.ail));
// Every icon is a real drawing, and no emoji are left in the game's files.
const drawn = n => n.split('+').every(k => { const [kind, id] = k.split(':'); return hasIcon(k) || (kind === 'butt' && D.byId(D.BUTTS, id)) || (kind === 'foe' && [...D.ENEMIES, ...D.BOSSES, ...SECRETS, D.GOBLIN].some(f => f.id === id)); });
for (const list of Object.values(D).filter(Array.isArray)) for (const x of list) for (const n of [x?.icon, x?.evo?.icon, ...(x?.decor || [])]) if (n) assert(drawn(n), `art for ${n} (${x.id})`);
for (const f of readdirSync(new URL('../dist/', import.meta.url))) if (/\.(m?js|html|css)$/.test(f)) assert(!/[\u{1F000}-\u{1FAFF}\u{FE0F}\u{2600}-\u{2604}\u{26A0}-\u{26FF}\u{2705}\u{2B50}]/u.test(readFileSync(new URL('../dist/' + f, import.meta.url), 'utf8')), `${f} has no emoji`);
for (const s of D.STAGES) { assert.equal(s.foes.length, D.FOE_TIMES.length); assert.equal(s.bosses.length, D.BOSS_SLOTS.length); for (const f of s.foes) assert(D.byId(D.ENEMIES, f), `${s.id}: ${f}`); for (const f of s.bosses) assert(D.byId(D.BOSSES, f), `${s.id}: ${f}`); }
for (const e of D.ENEMIES) assert(D.STAGES.some(s => s.foes.includes(e.id)), `${e.id} appears somewhere`);
for (const e of D.BOSSES) assert(D.STAGES.some(s => s.bosses.includes(e.id) || RIVALS[s.id]?.slice(0, 2).includes(e.id)), `${e.id} appears somewhere`);
for (const c of D.COMBOS) { const r = make(); r.weapons = []; r.combos = []; for (const id of c.needs) { assert(D.byId(D.WEAPONS, id)); r.addWeapon(id); } assert(r.combos.includes(c), `${c.id} activates`); }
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
for (const def of [...D.BOOSTS, ...D.AILMENTS, ...D.EVENTS]) { const r = make(); r.eventAt = r.goblinAt = 1e9; const before = JSON.stringify(r.s); if (def.now) { r.take({ kind: 'boost', boost: def }); continue; } r.addEffect(def, false); if (!def.flag) assert.notEqual(JSON.stringify(r.s), before, `${def.id} does something`); else assert(r.has(def.flag)); for (let i = 0; i < def.time * 60 + 2; i++) { r.enemies = []; r.p.hp = 50; r.queue = []; r.update(1 / 60, {}); } assert(!r.effects.length, `${def.id} wears off`); assert.equal(JSON.stringify(r.s), before); }
for (const d of D.DEALS) { const r = make(); const before = JSON.stringify(r.s); r.apply({ kind: 'deal', id: d.id }); assert.notEqual(JSON.stringify(r.s), before); sane(r); }
{ const r = make(); for (const d of D.DEALS) r.apply({ kind: 'deal', id: d.id }); sane(r); assert(r.s.hp >= 20 && r.s.cd >= .35, 'stacked deals stay playable'); r.open('deal'); assert.equal(r.pending, null, 'no deals left is handled'); }
// Death, revive, invincibility, reroll and banish.
{ const r = make({ butt: 'zombie' }); r.p.hurt = 0; r.hitPlayer(9999); assert(!r.over && r.p.hp > 0, 'revive works'); r.p.hurt = 0; r.hitPlayer(9999); assert(r.over, 'second death is final'); }
{ const r = make(); r.addEffect(D.byId(D.BOOSTS, 'throne')); r.hitPlayer(9999); assert(!r.over, 'golden throne is invincible'); }
{ const r = make(); r.open('level'); assert(r.pending.options.length >= 3); r.reroll(); assert.equal(r.rerolls, 1); const o = r.pending.options[0]; r.banish(0); assert(!r.pool().some(x => x.id === o.id && x.kind === o.kind), 'banished options stay gone'); r.choose(0); assert.equal(r.pending, null); }
{ const r = make(); for (const w of D.WEAPONS.slice(0, 6)) { r.weapons.find(x => x.id === w.id) || r.addWeapon(w.id); } for (const w of r.weapons) w.level = 8; for (const p of D.PASSIVES.slice(0, 6)) for (let i = 0; i < 5; i++) r.addPassive(p.id); assert.equal(r.pool().length, 0); r.open('level'); assert(r.pending.options.length, 'a finished build still gets rewards'); }
for (const elite of ELITES) for (const def of [...D.ENEMIES, ...D.BOSSES]) { const r = make(), e = r.spawn(def, 200, 0, D.BOSSES.includes(def) ? { boss: D.BOSS_SLOTS[0] } : { elite }); for (let i = 0; i < 240; i++) { r.p.hp = 100; r.queue = []; r.update(1 / 60, {}); } if (!e.dead) { e.ghosted = false; r.hurt(e, 1e9, {}); } assert(e.dead); sane(r); }
// Hazards: each stage with patches, eruptions or wind really affects the player.
for (const st of D.STAGES) { const r = make({ stage: st.id, seed: 3 }); r.eruptClock = 1; let hurt = false, blown = false, patch = null; for (let i = -6; i < 6 && !patch; i++) for (let j = -6; j < 6 && !patch; j++) patch = D.patchIn(st, i, j); if (st.patch) { assert(patch); assert.equal(r.patchAt(patch.x, patch.y), st.patch); } for (let i = 0; i < 1500; i++) { r.enemies = []; r.queue = []; r.pending = null; r.p.hp = r.s.hp; const x = r.p.x; if (st.patch === 'lava') { r.p.x = patch.x; r.p.y = patch.y; } r.update(1 / 60, {}); if (r.damageTaken) hurt = true; if (r.wind && r.p.x !== x) blown = true; } if (st.erupt || st.patch === 'lava') assert(hurt, `${st.id} hazard bites`); if (st.wind) assert(blown, `${st.id} wind pushes`); sane(r); }
// Movement: every butt has its own style, gets where it is told, and its special really happens.
{ const seen = new Set(), go = (butt, sec, input, prep) => { const r = make({ butt, stage: 'lab' }); r.eventAt = r.goblinAt = r.dealAt = 1e9; prep?.(r); const log = { max: 0, air: 0, wave: 0, x0: r.p.x }; for (let i = 0; i < sec * 60; i++) { r.enemies = r.enemies.filter(e => e.keep); r.weapons = []; r.p.hp = Math.max(r.p.hp, 20); r.update(1 / 60, input); log.max = Math.max(log.max, Math.hypot(r.p.vx, r.p.vy)); log.air = Math.max(log.air, r.p.air); if (r.waves.length) log.wave++; } return { r, ...log }; };
  for (const b of D.BUTTS) { const st = D.STYLES[b.move]; assert(st && st.name && st.text, b.id); assert(!seen.has(b.move), `${b.id} moves its own way`); seen.add(b.move); const { r } = go(b.id, 4, { x: 1, y: 0 }); assert(r.p.x > (b.move === 'sit' ? 200 : 330) && r.p.x < 1300, `${b.id} travels ${r.p.x | 0}`); assert(Math.abs(r.p.y) < 5); sane(r); if (st.trail) assert(r.zones.some(z => z.kind === 'trail'), `${b.id} trail`); if (st.hop) assert(go(b.id, 2, { x: 1, y: 0 }).air > .9); if (st.beat || st.warp || st.hop) assert(go(b.id, 2, { x: 1, y: 0 }).wave > 5, `${b.id} pulse`); if (!st.restless) { const q = go(b.id, 2, { x: 0, y: 0 }).r.p; assert(Math.hypot(q.x, q.y) < 1, `${b.id} stands still`); } }
  assert(go('chili', 2, { x: 0, y: 0 }).r.p.x > 200, 'panic never stands still');
  const hit = b => { const dummy = r => { const e = r.spawn(D.ENEMIES[0], 330, 0); e.keep = true; e.hp = e.max = 1e6; e.speed = 0; e.dmg = 1; dummy.e = e; }; go(b, 3, { x: 1, y: 0 }, dummy); return 1e6 - dummy.e.hp; }; for (const b of ['cactus', 'cow', 'donut', 'shark']) assert(hit(b) > 0, `${b} rams`);
  const rest = go('peach', 3, { x: 0, y: 0 }, r => { r.p.hp = 30; }).r, other = go('classic', 3, { x: 0, y: 0 }, r => { r.p.hp = 30; }).r; assert(rest.p.hp > other.p.hp + 5, 'strolling heals at rest'); }
// Introductions: each enemy once, on time; bosses have a quote; a beating is called out.
for (const b of D.BOSSES) assert(b.quote?.length > 5, b.id); for (const f of D.ENEMIES) assert(D.AI_TEXT[f.ai], f.ai);
for (const st of D.STAGES) { const r = make({ stage: st.id }), met = []; for (let i = 0; i < 660 * 4; i++) { r.enemies = []; r.queue = []; r.pending = null; r.foeShots = []; r.zones = []; r.p.hp = 100; r.update(.25, {}); for (const e of r.events) if (e.e === 'meet') met.push(e.def.id); r.events.length = 0; } assert.deepEqual(met, [...new Set(st.foes)], `${st.id} introductions`); }
{ const r = make(); r.t = 30; r.s.dodge = 0; let kicked = 0; for (let i = 0; i < 9; i++) { r.p.hurt = 0; if (r.p.hp > 14) r.hitPlayer(11); kicked += r.events.filter(e => e.e === 'kicked').length; r.events.length = 0; } assert.equal(kicked, 1, 'one call-out per beating'); }
{ const r = make(), e = r.spawn(D.byId(D.BOSSES, 'janitor'), 200, 0, { boss: D.BOSS_SLOTS[0] }); r.zones.push({ x: 180, y: 0, r: 20, life: 9, max: 9, tick: 0, every: 1, dmg: 1, kind: 'puddle', seed: 1 }); r.bossAct(e, Math.PI); assert(r.zones.filter(z => z.erupt === 'suds').length === 15 && e.say.text); assert(r.zones[0].life < 1, 'the janitor cleans up'); }
// Teal Cassidy: throws drinks that leave puddles, spins out in them, laps you once at half health, drops his cooler.
{ const fight = () => { const r = make({ stage: 'beach' }); r.eventAt = r.goblinAt = r.dealAt = r.eliteAt = r.hordeAt = r.windClock = 1e9; r.weapons = []; r.met = 99; r.s.dodge = 0; const e = r.spawn(D.byId(D.BOSSES, 'teal'), 220, 0, { boss: D.BOSS_SLOTS[0] }); e.clock = 1e9; return { r, e, go(sec, each) { for (let i = 0; i < sec * 60; i++) { r.enemies = [e]; r.p.hp = Math.max(r.p.hp, 60); r.update(1 / 60, {}); each?.(); } } }; };
  assert.equal(D.byId(D.STAGES, 'beach').bosses[0], 'teal');
  { const { r, e, go } = fight(); e.move = 1; r.bossAct(e, Math.PI); assert.equal(r.zones.filter(z => z.spill).length, 6); e.stun = 5; go(2); assert.equal(r.zones.filter(z => z.kind === 'spill').length, 6, 'drinks leave puddles'); assert(r.has('slip'), 'puddles are slippery'); }
  { const { r, e, go } = fight(); r.zones.push({ x: 60, y: 0, r: 40, life: 9, max: 9, kind: 'spill', seed: 1 }); e.move = 0; r.bossAct(e, Math.PI); go(1.6); assert(e.stun > 1.5 && e.say.text === 'Not the paint!', 'spins out in a puddle'); assert(!r.zones.some(z => z.kind === 'spill')); }
  { const { r, e, go } = fight(), near = []; e.hp = e.max * .45; const seen = new Set(); go(6, () => { seen.add(e.mode); if (e.mode === 'lap') near.push(Math.hypot(e.x - r.p.x, e.y - r.p.y)); }); assert(seen.has('lap') && seen.has('rush'), 'laps, then charges'); assert(Math.min(...near) > 110, `keeps clear while lapping: ${Math.min(...near) | 0}`); seen.clear(); go(2, () => seen.add(e.mode)); assert(!seen.has('lap'), 'only one lap'); }
  { const { r, e } = fight(); r.hurt(e, 1e9, {}); const d = r.drops.find(d => d.kind === 'cooler'); assert(d); r.p.hp = 20; const c = r.coins; r.take(d); assert(r.p.hp >= 60 && r.coins >= c + 40); } }
// Every upgrade and pickup has a colour group, and every stat belongs to exactly one.
for (const k in D.STATS) assert.equal(Object.values(D.TYPES).filter(t => t.stats?.includes(k)).length, 1, `${k} has one colour group`);
for (const x of [...D.PASSIVES, ...D.DEALS, ...D.BOOSTS]) assert(D.TYPES[x.type || D.typeOf(x.mods)], x.id); for (const b of D.BOOSTS) assert(b.short || Object.keys(b.mods).length, b.id);
assert.equal(D.typeOf(D.byId(D.PASSIVES, 'cheeks').mods), 'health'); assert.equal(D.typeOf(D.byId(D.PASSIVES, 'fiber').mods), 'damage');
// Beaten bosses return small and weaker, one at a time, and never count as boss kills.
for (const st of D.STAGES) { const r = make({ stage: st.id }); r.eventAt = r.goblinAt = r.dealAt = r.eliteAt = r.hordeAt = 1e9; r.weapons = []; let real = 0, minis = 0;
  for (let i = 0; i < 715 * 20; i++) { r.p.hp = r.s.hp; r.pending = null; r.queue = []; r.drops = []; r.enemies = r.enemies.filter(e => e.boss && !e.secret); r.update(.05, {}); r.events.length = 0; const m = r.enemies.filter(e => e.mini && !e.dead), b = r.enemies.filter(e => e.boss && !e.mini && !e.secret && !e.dead); assert(m.length <= 1, 'one at a time');
    for (const e of b) { r.hurt(e, 1e9, {}); real++; } for (const e of m) { assert(e.max < e.slot.hp * r.s.foeHp * .5 && e.r < e.def.r && r.beaten.some(q => q.def === e.def)); e.age = (e.age || 0) + 1; if (e.age > 100) { r.hurt(e, 1e9, {}); minis++; } } }
  assert.equal(real, RIVALS[st.id] ? 4 : 3, st.id); assert.equal(r.bossKills, real); assert(minis >= 5 && minis <= 13, `${st.id}: ${minis} returns`); }
// The runner: a Golden Roach can be caught, and leaves by itself.
{ const r = make(), e = r.spawn(D.GOBLIN, 90, 0); e.left = 15; r.hurt(e, 1e6); assert.equal(r.goblins, 1); const q = r.spawn(D.GOBLIN, 90, 0); q.left = .05; for (let i = 0; i < 10; i++) r.update(1 / 60, {}); assert(q.dead); assert.equal(r.goblins, 1); }
console.log('Content, weapon, evolution, effect, deal and enemy checks passed.');

// Whole runs.
function bot(r) { const p = r.p; let x = 0, y = 0; for (const e of r.enemies) { const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy), gap = d - e.r; if (gap < 150) { const f = (e.boss ? 3 : 1) * (150 - gap) ** 2 / 9000; x += dx / d * f; y += dy / d * f; } } if (r.stage.patch === 'lava') for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4; if (r.patchAt(p.x + Math.cos(q) * 45, p.y + Math.sin(q) * 45)) { x -= Math.cos(q) * 3; y -= Math.sin(q) * 3; } } let best, near = 1e9; for (const g of r.drops) { const d = Math.hypot(g.x - p.x, g.y - p.y) * (g.kind === 'gem' ? 1 : .4); if (d < near) { near = d; best = g; } } if (best) { const d = Math.hypot(best.x - p.x, best.y - p.y) || 1; x += (best.x - p.x) / d * .9; y += (best.y - p.y) / d * .9; } return { x, y, dash: Math.hypot(x, y) > 4 }; }
const maxed = Object.fromEntries(D.PERMS.map(p => [p.id, p.max])); let wins = 0; const times = [];
const [part, parts] = (process.argv[2] || '1/1').split('/').map(Number); // e.g. 2/4 plays a quarter of the runs
let played = 0;
D.BUTTS.forEach((b, i) => {
  if (i % parts !== part - 1) return; played++;
  const r = make({ butt: b.id, stage: D.STAGES[i % D.STAGES.length].id, perms: maxed, seed: 31 + i }); let guard = 0;
  while (!r.over && r.t < 780 && guard++ < 60000) { if (r.pending) { const p = r.pending; if (p.type === 'win') { wins++; r.continueEndless(); } else if (p.options) r.choose(Math.max(0, p.options.findIndex(o => o.level > 1))); else r.close(); assert.equal(r.pending, null); continue; } r.update(1 / 30, bot(r)); assert(r.patchAt(r.p.x, r.p.y) !== undefined); r.events.length = 0; }
  sane(r); assert(r.t > 45, `${b.id} survives the opening`); assert(r.level > 1); assert(r.enemies.length <= 262); assert(r.payout() > 0); times.push((r.t / 60).toFixed(1));
});
assert(wins > 0, 'the final boss can be beaten');
console.log(`Full runs passed with ${played} butts: ${wins} wins, minutes survived ${times.join(', ')}.`);
