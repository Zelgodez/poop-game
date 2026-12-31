// After the win: endless upgrades, an event every three minutes, and the monster at 30:00.
import { FIGHTS } from '../dist/run-fight.mjs';
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import * as L from '../dist/run-lore.mjs';
import { Run } from '../dist/run-sim.mjs';
import { PERKS, OVERTIME, MONSTERS, MONSTER_AT, BIG, FANCY, perkOptions, openOvertime, startEvent, skipToMonster, summon, monsterAct } from '../dist/run-monsters.mjs';
import { hasIcon } from '../dist/run-art.mjs';
import { SCORES } from '../dist/run-sounds.mjs';
import { readFileSync } from 'node:fs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
const still = { x: 0, y: 0 }, art = readFileSync(new URL('../dist/run-cast3.mjs', import.meta.url), 'utf8') + readFileSync(new URL('../dist/run-bodies7.mjs', import.meta.url), 'utf8');
const gear = readFileSync(new URL('../dist/run-cast4.mjs', import.meta.url), 'utf8');
const make = (o = {}) => new Run({ rng: seeded(o.seed || 5), ...o });
const late = (o = {}) => { const r = make(o); skipToMonster(r); return r; };
/** Run on for a while without dying; collects the names of everything that happened. */
const step = (r, sec, inp = () => still, each) => { const seen = {}; for (let i = 0; i < sec * 60; i++) { r.p.hp = r.s.hp; r.queue = r.queue.filter(q => q !== 'level'); if (r.pending) r.close(); r.update(1 / 60, inp(r)); each?.(r); for (const e of r.events) (seen[e.e] ||= []).push(e); r.events.length = 0; } return seen; };

// Everything has a name, a drawing and a sound.
for (const p of [...PERKS, ...OVERTIME]) assert(hasIcon(p.icon) && p.name, p.id);
for (const k of ['overtime', 'omen', 'monster', 'rage', 'monsterdown', 'gulp', 'burp']) assert(SCORES[k], k);
assert.equal(MONSTERS.length, D.STAGES.length); for (const s of D.STAGES) assert.equal(MONSTERS.filter(m => m.stage === s.id).length, 1, `${s.id} has one monster`);
for (const m of MONSTERS) { assert(art.includes(`    ${m.id}(c, f)`) || art.includes(`    ${m.id}: { fit`), `${m.id} is drawn`); assert(m.quote && m.bio.length > 40 && m.lines.length === 3, m.id); assert(D.byId(D.AILMENTS, m.ail), m.ail); assert.equal(m.moves.length, 3); const o = L.OUTFITS.filter(o => o.boss === m.id && !o.gear); assert.equal(o.length, 1, `${m.id} leaves an outfit`); assert(art.includes(`    ${o[0].id}(c)`) || art.includes(` ${o[0].id}(c)`) || gear.includes(`    ${o[0].id}(c)`), o[0].id); if (m.rain.startsWith('foe:')) assert(D.byId(D.ENEMIES, m.rain.slice(4)), m.rain); else assert(hasIcon(m.rain), m.rain); }

// The eight older stages each have at least four enemies seen nowhere else.
for (const s of D.STAGES) { const plain = ['lab', 'office', 'locker', 'porta', 'diner', 'sewer', 'haunted', 'space'].includes(s.id), own = s.foes.filter(id => D.STAGES.every(q => q === s || !q.foes.includes(id))); assert(own.length >= (plain ? 4 : 1), `${s.id}: ${own.length} of its own`); }
// Bosses differ in toughness and in how hard they hit.
{ const r = make(), hp = id => { const e = r.spawn(D.byId(D.BOSSES, id), 500, 0, { boss: D.BOSS_SLOTS[1] }); return [e.max, e.dmg]; }, [slow, a] = hp('bigone'), [quick, b] = hp('ladyluck'); assert(slow > quick * 2 && b > a, 'The Big One is a wall, Lady Bad Luck is quick to fall'); }

// A full build gets three small upgrades instead of an empty screen, and they really add up.
{ const r = late(), o = r.levelOptions(); assert.equal(o.filter(x => x.kind === 'over').length, 3); assert.equal(new Set(o.map(x => x.id)).size, o.length); r.p.hp = 5; assert(r.levelOptions().some(x => x.kind === 'heal'), 'a snack when hurt');
  const might = r.might, hp = r.s.hp; r.apply({ kind: 'over', id: 'omight' }); r.apply({ kind: 'over', id: 'ohp' }); assert(r.might > might && r.s.hp > hp);
  for (const p of PERKS) r.perks[p.id] = p.max; assert.equal(perkOptions(r, 9).length, 0); r.perks = { oamount: 2 }; for (let i = 0; i < 300; i++) assert(!perkOptions(r, 3).some(x => x.id === 'oamount'), 'limits hold');
  const c = late(); c.passives.forEach(p => { p.level = 5; }); const got = c.openChest(3); assert(got.length >= 1 && got.every(x => x.kind === 'over' || x.kind === 'evo'), 'presents give them too'); }

const [part, parts] = (process.argv[2] || '0/1').split('/').map(Number);
// Every overtime event starts, does its thing, stops cleanly and leaves a present.
for (const [no, d] of OVERTIME.entries()) for (const stage of ['lab', 'space']) { if (no % parts !== part) continue; const r = make({ stage, seed: 9 }); r.won = true; r.t = 760; r.bossIndex = 5; r.weapons = []; r.continueEndless(); assert.equal(r.ot.at, 900); r.t = 901; if (d.ok && !d.ok(r)) continue; r.nextBoss = r.t + 500; r.ot.at = 1e9; startEvent(r, d);
  const before = r.enemies.length, seen = step(r, d.time - 1); assert(r.ot.def === d || seen.over, d.id); if (d.id === 'fancy') assert(r.enemies.some(e => e.elite === FANCY)); if (d.id === 'double') assert(r.enemies.filter(e => e.boss && !e.mini).length >= 2 && before >= 2); if (d.id === 'invasion') assert(r.guests.length > 5); if (d.id === 'reunion') assert(r.enemies.some(e => e.mini)); if (d.id === 'dark') assert(r.blackout); if (d.id === 'wax') assert(r.waxed);
  const end = step(r, 1.5); assert(end.overdone && r.tally.overtime === 1, `${d.id} ends`); assert(!r.fancy && !r.guests && !r.blackout && !r.waxed && !r.ot.def, `${d.id} cleans up`); }
// They come on their own at 15:00, 18:00 and so on, each one different.
{ const r = make({ seed: 3 }); r.won = true; r.t = 760; r.bossIndex = 5; r.continueEndless(); const got = []; for (let m = 0; m < 5; m++) { r.t = 899 + m * 180; r.enemies.length = 0; const s = step(r, 2); if (r.ot.def || s.over) got.push(s.over[0].def.id); r.ot.left = .01; step(r, .5); } assert.equal(got.length, 5); assert.equal(new Set(got).size, 5, 'no repeats'); }

// The monster: warned about, clears the room, four phases, dies, pays out, then the run goes on.
for (const [no, m] of MONSTERS.entries()) { if (no % parts !== part) continue;
  const r = late({ stage: m.stage }); r.ot.next = r.t + 31; r.nextBoss = r.t + 200; const calm = step(r, 32); assert(calm.omen, 'the ground shakes first'); const e = r.monster; assert(e && e.def === m && r.enemies.filter(q => !q.dead && q.boss).length === 1, m.id); assert(calm.boss?.at(-1).monster);
  const w = r.weapons; r.weapons = []; const sizes = new Set(); let early = [];
  for (let phase = 1; phase <= 4; phase++) { assert.equal(e.phase, phase, `${m.id} phase ${phase}`); const kinds = new Set(), labels = new Set(early.map(x => x.label)); step(r, 24, () => ({ x: Math.cos(r.t * .7), y: Math.sin(r.t * .7) }), () => { for (const x of r.events) if (x.e === 'sig') labels.add(x.label); for (const q of r.ents) kinds.add(q.kind); assert(r.foeShots.length < 260, `${m.id} shots`); });
    sizes.add(kinds.size); assert(labels.has(FIGHTS[m.id].m[phase - 1][0]), `${m.id} uses its attack of phase ${phase}: ${[...labels]}`); if (phase === 2) { assert(e.limb, `${m.id} has a loose part`); r.hurt(e.limb, 1e9, {}); assert(!e.dead && e.lost && !e.limb, `${m.id} loses it`); step(r, 3); } if (e.fake) step(r, 6); assert(phase === 1 || r.scars.length, 'the room shows it');
    if (phase < 4) { e.shield = 0; e.guard = false; assert.equal(r.hurt(e, e.max * 4, {}), undefined); r.update(1 / 60, still); if (m.id === 'numberthree' && phase === 3) { assert(e.fake && e.phase === 3, 'it plays dead'); const got = step(r, 5.4); assert(got.fakewin || got.fakerip, 'and tears up your victory screen'); assert(!e.fake && !r.over && e.faked); } assert(e.shield > r.t && e.hp >= e.max * [.69, .39, .14][phase - 1], `one phase at a time: ${m.id} ${phase} ${e.hp / e.max} ${e.shield - r.t}`); const hp = e.hp; r.hurt(e, 1e9, {}); assert.equal(e.hp, hp, 'cannot be hurt while changing'); early = step(r, 2.2).sig || []; } }
  r.weapons = w; const coins = r.coins, view = r.viewR; e.shield = 0; r.hurt(e, 1e12, {}); assert(e.dead && !r.monster && r.tally.monsters === 1 && r.coins >= coins + 250 && r.viewR < view); let asked = false; for (let i = 0; i < 240 && !asked; i++) { r.queue = r.queue.filter(q => q === 'legend'); r.p.hp = r.s.hp; r.update(1 / 60, still); asked = r.pending?.type === 'legend'; } assert(asked, 'a proper ending'); assert(L.ending(r).length > 20); assert.equal(L.titleFor(r), 'Living Legend of the Lavatory'); r.close(); step(r, 3); assert(r.ot.next > r.t + 800, 'the next one takes a while'); }
// Busy with a boss when it comes? The monster eats every one of them. You are safe meanwhile and get the whole reward once.
for (const who of [['teal'], ['phantom', 'baby'], ['teal', 'janitor*', 'kraken*']]) for (const at of [90, 900]) {
  const r = late(); r.weapons = []; r.t = MONSTER_AT - .5; const prey = who.map((id, i) => r.spawn(D.byId(D.BOSSES, id.replace('*', '')), r.p.x + at * (i ? -1 : 1), r.p.y + 40 * i, { boss: D.LATE_SLOT, mini: id.endsWith('*') })), kills = r.bossKills;
  step(r, .2, () => still, q => { q.spawnClock = -1e9; }); while (!r.meal) r.update(1 / 60, still); r.events.length = 0; r.p.hp = 5; const x = r.p.x, y = r.p.y, coins = r.coins, seen = []; let n = 0, most = 0;
  while (r.meal) { r.queue = r.queue.filter(q => q !== 'level'); if (r.pending) r.close(); r.update(1 / 60, { x: 1, y: 0, dash: true }); r.hitPlayer(1e6); for (const e of prey) r.hurt(e, 1e9, {}); most = Math.max(most, r.drops.length); seen.push(...r.events.map(e => e.e)); r.events.length = 0; assert(++n < 60 * 4, 'it ends'); }
  assert(!r.over && r.p.hp >= 5 && r.p.x === x && r.p.y === y, 'nobody is hurt or moved'); assert(prey.every(e => e.dead) && r.monster && !r.monster.scene && !r.monster.high);
  assert.equal(r.bossKills - kills, who.filter(id => !id.endsWith('*')).length); assert(most + r.coins - coins > 10 && r.enemies.filter(e => e.boss).length === 1); for (const k of ['mealland', 'gulp', 'burp', 'boss']) assert.equal(seen.filter(e => e === k).length, 1, k);
  assert(r.drops.every(d => !d.toss && Math.hypot(d.x - x, d.y - y) < 400), 'the reward lands near you'); const s = step(r, 6); assert(!s.mealstart && r.monster.hp > 0, 'then it fights'); }
// Bosses that charge sometimes charge back in when left behind, the others never do.
{ const back = id => { const r = late(); r.weapons = []; const e = r.spawn(D.byId(D.BOSSES, id), 0, 0, { boss: D.BOSS_SLOTS[1] }); let n = 0; for (let i = 0; i < 200; i++) { e.mode = ''; e.nextEntry = 0; e.x = r.p.x + 5000; e.y = r.p.y; r.moveEnemies(1 / 60); if (e.mode === 'wind') { n++; assert(e.lane > r.viewR && e.timer === 1); } } return n; }; const n = back('coach'); assert(n > 50 && n < 110, `${n}`); assert.equal(back('kraken') + back('phantom') + back('sludge'), 0); }
// Later monsters can be anybody's.
{ const r = late(); r.t = 3000; const got = new Set(); for (let i = 0; i < 40; i++) { got.add(summon(r).def.id); r.enemies.length = 0; } assert(got.size > 8); }
// Every big move can be survived by doing the right thing, and hurts when ignored.
{ const arena = (move, phase, inp) => { const r = late(); r.weapons = []; r.spawnClock = -1e9; const e = summon(r); e.phase = phase; e.x = 300; e.y = 0; r.p.x = r.p.y = 0; r.s.dodge = 0; e.clock = 1e9; BIG[move](r, e); let hits = 0; for (let i = 0; i < 60 * 9; i++) { r.spawnClock = -1e9; r.p.hp = r.s.hp; r.pending = null; r.queue = []; r.enemies = r.enemies.filter(q => q === e); e.speed = 0; const hp = r.p.hp; r.effects = []; r.p.hurt = Math.min(r.p.hurt, .05); r.update(1 / 60, inp(r, e)); if (r.p.hp < hp - 2) hits++; } return hits; };
  { const r = late(), e = summon(r); r.hurt(e, e.max * .5, { plain: true }); assert(e.hp > e.max * .9 && e.hp < e.max * .99, 'cannot be flushed in one go'); }
  const go = (r, x, y) => { const d = Math.hypot(x - r.p.x, y - r.p.y); return d < 6 ? still : { x: (x - r.p.x) / d, y: (y - r.p.y) / d }; };
  assert(arena('flood', 3, () => still) > 0); assert.equal(arena('flood', 3, r => { const f = r.ents.find(q => q.kind === 'flood'); if (!f) return still; const s = [...f.safe].sort((a, b) => Math.hypot(a.x - r.p.x, a.y - r.p.y) - Math.hypot(b.x - r.p.x, b.y - r.p.y))[0]; return go(r, s.x, s.y); }), 0, 'the green spots are safe and close enough');
  assert(arena('beam', 3, () => still) > 0, 'beams sweep over anybody who stands there'); }
// The Big Baby: diapers land, leave stinking patches, and some get up. A walking one bursts into a patch too.
{ const r = late({ stage: 'candy' }), quiet = () => { r.weapons = []; r.spawnClock = -1e9; r.enemies.length = 0; }; quiet(); r.p.x = r.p.y = 0; const e = r.spawn(D.byId(D.BOSSES, 'baby'), 260, 0, { boss: D.BOSS_SLOTS[0] }); r.bossAct(e, 0, 'diapers'); assert.equal(r.zones.filter(z => z.fuse && z.look === 'foe:dirtydiaper').length, 7);
  const seen = step(r, 2.6, () => still, q => { q.spawnClock = -1e9; e.clock = 9; }); assert(r.zones.filter(z => z.stink).length >= 5); assert(r.enemies.filter(q => q.def.id === 'dirtydiaper').length >= 1 || seen.kill); assert(r.has('smelly') || seen.ail, 'the patches stink');
  r.bossAct(e, 0, 'tantrum'); const cry = step(r, 3, () => still, q => { q.spawnClock = -1e9; }); assert(cry.cry.length === 4); }
// Standing in a puddle gives its ailment once, however long you stay.
for (const stink of [true, false]) { const r = late({ stage: 'candy' }); r.weapons = []; r.zones.push({ x: r.p.x, y: r.p.y, r: 60, life: 9, max: 9, kind: 'spill', stink, seed: 1 }); step(r, 2, () => still, q => { q.spawnClock = -1e9; q.enemies.length = 0; }); assert.equal(r.effects.filter(e => e.def.id === (stink ? 'smelly' : 'slippery')).length, 1, 'puddles do not stack'); }
// Beaten bosses come back tougher the longer a run goes, but never with more than half their health.
{ const back = (t, endless = true) => { const r = late(); r.t = t; r.endless = endless; const o = { boss: D.LATE_SLOT }, full = r.spawn(D.BOSSES[0], 200, 0, o).max; return r.spawn(D.BOSSES[0], 200, 0, { ...o, mini: true }).max / full; };
  for (const [t, share, endless] of [[600, .28, false], [900, .28], [1350, .39], [1800, .5], [3600, .5]]) assert(Math.abs(back(t, endless) - share) < 1e-9, `little boss at ${t}`); }
// Every shot has a picture of its own.
{ const { thrown } = await import('../dist/run-bolts.mjs'), bolts = readFileSync(new URL('../dist/run-bolts.mjs', import.meta.url), 'utf8'), { hasIcon } = await import('../dist/run-art.mjs'), { SECRETS } = await import('../dist/run-lore.mjs');
  for (const d of [...D.ENEMIES.filter(e => e.ai === 'shoot'), ...[...D.BOSSES, ...SECRETS, ...MONSTERS].filter(b => b.moves.flat().some(m => ['ring', 'aimed', 'spiral', 'wall', 'blink', 'tantrum', 'stream'].includes(m)))]) { assert(bolts.includes(`${d.id}: '`), `${d.id} throws something`); const n = thrown(d); assert(hasIcon(n) || new RegExp(`(^|[ {])${n}: (c =>|blob)`, 'm').test(bolts), n); } }
// Testing shortcut: such a run is marked, so nothing from it is kept.
assert(late().test && !make().test); { const r = make({ mode: 'rush' }); r.won = true; r.continueEndless(); assert.equal(r.ot.next, Infinity, 'boss rush has no monster'); }
assert(MONSTER_AT === 1800 && openOvertime && monsterAct);
console.log(`Overtime checks passed: ${PERKS.length} endless upgrades, ${OVERTIME.length} events, ${MONSTERS.length} monsters in four phases.`);
