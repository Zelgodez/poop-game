// The big fights: entrances, transformations, tricks, last stands and rare variants, for every boss in the game.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { SECRETS, RIVALS } from '../dist/run-lore.mjs';
import { FILES, fileOf } from '../dist/run-dossier.mjs';
import { Run } from '../dist/run-sim.mjs';
import { arrive, modify, phaseName, MODIFIERS, SIZES, SMALL } from '../dist/run-boss.mjs';
import { MONSTERS, SLOT } from '../dist/run-monsters.mjs';
import { FIGHTS, ceiling, perform, signature } from '../dist/run-fight.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
const make = (o = {}) => { const r = new Run({ rng: seeded(o.seed || 5), ...o }); for (const k of ['dealAt', 'eventAt', 'goblinAt', 'hordeAt', 'eliteAt', 'jobAt', 'nextBoss', 'eruptClock', 'windClock']) r[k] = 1e9; r.met = 99; r.weapons = []; r.spawnClock = -1e9; r.bossIndex = 9; r.secretDone = true; r.s.dodge = 0; return r; };
const bring = (r, id, late = 2, a = 0) => { const def = D.byId([...D.BOSSES, ...SECRETS], id); return arrive(r, r.spawn(def, 300, 0, { boss: D.BOSS_SLOTS[late] }), a); };
const go = (r, sec, each, inp = { x: 0, y: 0 }) => { const seen = []; for (let i = 0; i < sec * 60; i++) { r.p.hp = r.s.hp; r.spawnClock = -1e9; r.pending = null; r.queue = []; r.update(1 / 60, inp); each?.(); for (const e of r.enemies) assert(Number.isFinite(e.x + e.y + e.hp + e.r), e.def.id); assert(Number.isFinite(r.p.x + r.p.y + r.p.hp)); seen.push(...r.events.map(e => e.e)); r.events.length = 0; } return seen; };

const at = r => ({ x: Math.cos(r.t * .7), y: Math.sin(r.t * .7) }), open = e => { e.guard = false; e.ghosted = false; e.shield = 0; if (e.plate) e.plate = 0; };
const [part, parts] = (process.argv[2] || '0/1').split('/').map(Number);
for (const [no, d] of [...D.BOSSES, ...SECRETS].entries()) { if (no % parts !== part) continue; const f = fileOf(d.id); assert(f?.p2 && f.p3 && f.act2 && f.trick, d.id);
  const r = make({ seed: d.id.length + 3 }), e = bring(r, d.id); assert(e.entry > r.t && e.shield >= e.entry); r.hurt(e, 1e9, {}); assert.equal(e.hp, e.max, 'cannot be hurt while arriving');
  const names = new Set(), used = new Set(); let seen = [];
  for (let ph = 1; ph < 5; ph++) { assert.equal(e.phase, ph, `${d.id} reaches phase ${ph}`); if (ph > 1) names.add(phaseName(d, ph)); const moves = new Set(), labels = new Set(); go(r, 16, () => { for (const x of r.events) if (x.e === 'sig' && x.def === d) labels.add(x.label); if (e.acting) moves.add(e.acting.cue); if (e.limb) assert(e.limb.holder === e && !e.limb.dead); }, at(r)); assert(labels.has(FIGHTS[d.id].m[ph - 1][0]), `${d.id} uses its attack of phase ${ph}: ${[...labels]}`); if (ph === 2) assert(labels.size > 1, `${d.id} remembers the one before`); labels.forEach(x => used.add(x)); assert(moves.size, `${d.id} moves with it`);
    if (ph === 2) { assert(e.limb, `${d.id} has a loose part`); e.limb.ghosted = false; r.hurt(e.limb, 1e9, {}); assert(!e.dead && e.lost && e.stun > 2 && !e.limb, `${d.id} snapped off: ${e.dead} ${e.lost} ${e.stun}`); assert(!r.ents.some(q => q.who === e) && !r.plans.some(q => q.who === e), 'and its attack stops'); go(r, 3); }
    assert(r.enemies.length < 80 && r.foeShots.length < 260 && r.zones.length < 200 && r.ents.length < 110 && r.scars.length < 50, `${d.id} ${ph}: ${r.enemies.length} enemies, ${r.foeShots.length} shots, ${r.zones.length} zones`);
    open(e); if (ph < 4) { r.hurt(e, e.max * 2, {}); assert(!e.dead && e.hp >= e.max * [.69, .39, .14][ph - 1], `${d.id} cannot skip a phase`); seen = go(r, .2); assert(seen.includes('phase'), `${d.id} transforms`); const hp = e.hp; r.hurt(e, 1e9, {}); assert.equal(e.hp, hp, 'cannot be hurt while changing'); e.hp = e.max * .69; } }
  assert.equal(names.size, 3, `${d.id} has a name for each phase`); assert.equal(used.size, 4);
  e.shield = 0; e.scene = null; for (let i = 0; i < 4 && !e.dead; i++) { open(e); r.hurt(e, e.max, {}); } assert(e.dead, d.id); const down = r.events.find(x => x.e === 'bossdown'); assert(down.how.time > 20 && down.how.phase === 4 && down.def === d); assert(!r.enemies.some(o => !o.dead && (o.decoy || o.def.side || o.holder)), 'copies and loose parts leave with it'); assert(!r.foeShots.some(b => b.by === d) && !r.ents.some(q => q.who === e) && !r.plans.some(q => q.who === e), 'nothing of it can still hurt you'); }
// Two at once: both keep to their own attacks, and the room does not fill up.
for (const pair of Object.values(RIVALS)) { const r = make({ seed: 11 }), a = bring(r, pair[0], 2), b = bring(r, pair[1], 2, Math.PI), by = { [pair[0]]: 0, [pair[1]]: 0 }; go(r, 30, () => { for (const x of r.events) if (x.e === 'sig') by[x.def.id]++; assert(r.foeShots.length < 330 && r.ents.length < 130); }, at(r)); assert(by[pair[0]] > 2 && by[pair[1]] > 2, pair.join()); open(a); a.phase = 4; a.hp = 1; r.hurt(a, 1e6, {}); assert(a.dead && !b.dead); }
// Healing never undoes a phase. In a rematch some of them change in another order.
{ const r = make(), e = bring(r, 'patty', 4); go(r, 3); open(e); r.hurt(e, e.max * 2, {}); go(r, 3); e.hp = e.max; assert(ceiling(e) === .7 && ceiling({ phase: 1 }) === 1 && ceiling({ phase: 4 }) === .15); }
{ let n = 0; for (let i = 0; i < 40; i++) { const r = make({ seed: i * 7 + 1, wild: true }), e = bring(r, 'coach'); go(r, 3); open(e); for (let k = 0; k < 6 && e.phase < 2; k++) { open(e); r.hurt(e, e.max * 2, {}); go(r, .1); } if (e.alt) { n++; assert.equal(signature(e, 2), FIGHTS.coach.m[2]); assert.equal(signature(e, 3), FIGHTS.coach.m[1]); assert.equal(signature(e, 4), FIGHTS.coach.m[3]); } } assert(n > 2 && n < 22, `${n} of 40`); }
// An attack can begin while its boss still cannot be touched, or be cut short: it must cope with missing its first step.
for (const d of [...D.BOSSES, ...SECRETS, ...MONSTERS]) for (let ph = 1; ph < 5; ph++) for (const cut of [.03, .5]) { const r = make({ seed: ph }), e = r.spawn(d, 260, 0, { boss: d.monster ? SLOT : D.BOSS_SLOTS[2] }); if (d.monster) { e.monster = true; r.monster = e; } e.phase = ph; e.chatAt = 1e9; e.clock = 99; e.shield = r.t + cut; perform(r, e, FIGHTS[d.id].m[ph - 1]); go(r, 4); }
// It talks about what you do.
{ const r = make(), e = bring(r, 'checkout', 3); r.addWeapon('ducks'); let said = new Set(); go(r, 60, () => { if (e.say) { said.add(e.say.text); e.say.left -= 1 / 60; } e.hp = e.max; if (r.t % 9 < .02) { r.p.x = e.x - 60; r.p.y = e.y; } }); assert(said.has(FIGHTS.checkout.say), [...said].join(' / ')); assert(said.size > 1); }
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
console.log('Entrance, four phases, attacks, loose parts, pairs, tricks, room and variant checks passed for every boss.');
