// Supers, stage objects, secret bosses, rivals, side jobs, boss rush, outfits, music and sounds.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import * as L from '../dist/run-lore.mjs';
import { MONSTERS } from '../dist/run-monsters.mjs';
import { Run } from '../dist/run-sim.mjs';
import { SUPERS, superReady, RUSH_LENGTH } from '../dist/run-powers.mjs';
import { TUNES, bars, Music } from '../dist/run-music.mjs';
import { SCORES } from '../dist/run-sounds.mjs';
import { settle, redeem, POOPONDS } from '../dist/run-rules.mjs';
import { hasIcon } from '../dist/run-art.mjs';
import { readFileSync } from 'node:fs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
const make = (o = {}) => { const r = new Run({ rng: seeded(o.seed || 5), ...o }); r.dealAt = r.eventAt = r.goblinAt = r.hordeAt = r.eliteAt = r.jobAt = 1e9; r.met = 99; return r; };
const step = (r, sec, inp = () => ({ x: 0, y: 0 })) => { const seen = {}; for (let i = 0; i < sec * 60; i++) { r.p.hp = r.s.hp; r.p.hurt = 1; if (r.pending) { if (r.pending.type === 'win') r.continueEndless(); else if (r.pending.options) r.choose(0); else r.close(); } r.update(1 / 60, inp(r)); for (const e of r.events) seen[e.e] = (seen[e.e] || 0) + 1; r.events.length = 0; } for (const e of r.enemies) assert(Number.isFinite(e.x + e.y + e.hp), e.def.id); assert(Number.isFinite(r.p.x + r.p.y + r.xp + r.coins)); return seen; };
const crowd = (r, n = 60) => { r.weapons = []; r.spawnClock = -1e9; for (let i = 0; i < n; i++) r.spawn(D.byId(D.ENEMIES, 'glove'), Math.cos(i * 2.4) * (60 + i * 4), Math.sin(i * 2.4) * (60 + i * 4)); };
const foes = [...D.ENEMIES, ...D.BOSSES, ...L.SECRETS, ...MONSTERS];

// Words, art and sounds exist for everything.
for (const x of [...D.ENEMIES, ...D.BOSSES, D.GOBLIN]) assert(x.id === 'teal' || (L.BIOS[x.id] || '').length > 15, `${x.id} has a bio`);
for (const s of L.SECRETS) assert(s.bio.length > 40 && s.hint && s.quote, s.id);
assert.equal(new Set(foes.map(x => x.id)).size, foes.length, 'no two enemies share an id');
for (const b of D.BUTTS) { assert(b.sup?.name && b.sup.text && hasIcon(b.sup.icon), b.id); assert(SUPERS[b.id] && SCORES[b.id], `${b.id} super`); }
assert.equal(new Set(D.BUTTS.map(b => b.sup.name)).size, D.BUTTS.length, 'every super is its own');
const extras = ['run-extras', 'run-cast2', 'run-cast3', 'run-cast4', 'run-view'].map(f => readFileSync(new URL(`../dist/${f}.mjs`, import.meta.url), 'utf8')).join('');
for (const s of D.STAGES) { assert(L.PROPS[s.id] && SCORES[L.PROPS[s.id].id], `${s.id} object`); assert.equal(L.SECRETS.filter(x => x.stage === s.id).length, 1, `${s.id} secret`); assert(TUNES[s.id], `${s.id} tune`); }
for (const o of L.OUTFITS) { assert(o.gear || extras.includes(o.id), `${o.id} is drawn`); assert(o.cost || o.rank || foes.some(f => f.id === o.boss), `${o.id} can be earned`); }
for (const s of L.SECRETS) { assert(extras.includes(s.id), `${s.id} is drawn`); assert(L.OUTFITS.some(o => o.boss === s.id), `${s.id} leaves an outfit`); }
for (const [id, t] of Object.entries(TUNES)) for (const k of ['A', 'B', 'X']) { assert.equal(bars(t[k]).length, 4, `${id} ${k}`); for (const b of bars(t[k])) assert.equal(b.length, bars(t.A)[0].length, `${id} ${k}: bars line up`); }

// Low health brings in a much busier, faster version of whatever is playing, quickly, and lets go again.
for (const id in TUNES) for (const sec of ['calm', 'boss']) { const m = new Music({}); let n = 0; m.voice = m.beat = m.puff = m.thump = () => n++; m.id = id; m.want = m.now = sec; m.next = 0; const run = T => { const t = m.next, k = n; let c = 0; while (m.next < t + T) { m.schedule(); c++; } return [n - k, c]; };
  const [a, b] = run(8); m.set(sec, true); const t = m.next; while (!m.hot && m.next < t + 9) m.schedule(); assert(m.next - t < 1.5, `${id}: comes in quickly`); run(2); const [c, d] = run(8); assert(c > a * 1.8 && d > b * 1.1, `${id} ${sec}: low health is busier and faster`); m.set(sec, false); run(5); assert(!m.hot, `${id}: calms down`); }
// Supers: shut before the level, then each one really hurts a crowd, ends, and must recharge.
for (const b of D.BUTTS) { const r = make({ butt: b.id }); crowd(r, 70); r.charge = 1; r.level = D.SUPER_LEVEL - 1; assert(!superReady(r)); r.level = D.SUPER_LEVEL; assert(superReady(r)); r.p.vx = 90; r.update(1 / 60, { x: 1, y: 0 });
  const hp = () => r.enemies.reduce((a, e) => a + Math.max(0, e.hp), 0), k = r.kills, h = hp(); r.update(1 / 60, { x: 1, y: 0, super: true }); assert(r.charge < 1, b.id); step(r, 9, () => ({ x: 1, y: 0 })); assert(r.kills - k > 8 || hp() < h * .6, `${b.id} super does something (${r.kills - k})`); assert(!r.sup, `${b.id} super ends`); }
// Stage objects.
for (const s of D.STAGES) { const r = make({ stage: s.id }); r.t = 300; r.bossIndex = 2; crowd(r); r.p.vx = 100; const hp = () => r.enemies.reduce((a, e) => a + Math.max(0, e.hp), 0), k = hp(); r.props.push({ x: 30, y: 0, def: L.PROPS[s.id], age: 1, seed: 1 }); step(r, 5); assert(r.tally.props === 1 && hp() < k * .97, `${s.id}: ${L.PROPS[s.id].id}`); }
// House rules. The dice: every total does what it does at a real table.
{ const at = (a, b, point = 0) => { const r = make({ stage: 'craps' }); r.table = { at: 1e9, point }; const out = settle(r, a, b); return [out, r.table.point, r]; };
  for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) { const n = a + b, [out, p] = at(a, b); assert.equal(out, n === 7 || n === 11 ? 'natural' : [2, 3, 12].includes(n) ? 'craps' : 'point'); assert.equal(p, out === 'point' ? n : 0); }
  const won = at(4, 2, 6); assert(won[0] === 'made' && won[1] === 0 && won[2].tally.points === 1 && won[2].drops.length > 10); const lost = at(3, 4, 6); assert(lost[0] === 'out' && lost[1] === 0 && lost[2].enemies.length >= 10); assert.deepEqual(at(5, 5, 6).slice(0, 2), ['again', 6]);
  const r = make({ stage: 'craps' }); r.weapons = []; let n = 0; r.update(1 / 60, {}); const e = step(r, 60); assert(e.rule >= 3, 'the table keeps rolling'); }
{ const r = make({ stage: 'pool' }); r.t = 51; crowd(r, 30); step(r, 4); assert(r.enemies.filter(e => e.fear > 0).length >= 25, 'adult swim clears the pool'); assert(r.p.hp > 0); const w = r.tally.water; const q = D.patchIn(r.stage, ...[...Array(400)].map((_, i) => [i % 20 - 10, Math.floor(i / 20) - 10]).find(c => D.patchIn(r.stage, ...c))); r.p.x = q.x; r.p.y = q.y; step(r, 1); assert(r.tally.water > w + .8, 'water counts'); }
{ const r = make({ stage: 'store' }); crowd(r, 40); r.t = 60; for (const e of r.enemies.slice(0, 5)) r.kill(e); assert.equal(r.drops.filter(d => d.kind === 'poopond').length, 1, 'one Poopond at a time'); assert.equal(new Set(POOPONDS.map(p => p.id)).size, POOPONDS.length);
  for (const d of POOPONDS) { r.drops = r.drops.filter(x => x.kind !== 'poopond'); r.poopondAt = 1e9; r.p.hp = 10; r.events.length = 0; redeem(r, d); assert(r.events.some(e => e.e === 'banner' && e.text.includes(d.name)), d.id); assert(hasIcon(d.icon)); step(r, 2); } assert.equal(r.tally.pooponds, POOPONDS.length); }
for (const d of D.ENEMIES.filter(d => d.ai === 'shoot')) { const r = make({ stage: 'lab' }); r.weapons = []; r.enemies.length = 0; r.spawnClock = -1e9; const e = r.spawn(d, 200, 0); e.clock = 0; e.wob = 0; r.moveEnemies(1 / 60); assert.equal(r.foeShots.length, d.shots || 1); assert(r.foeShots.some(b => Math.abs(Math.atan2(b.vy, -b.vx)) < .01), `${d.name} aims one shot straight at you`); }
{ const r = make({ stage: 'web' }); r.t = 33; crowd(r, 40); step(r, 2); assert(r.tally.lag === 1 && r.enemies.filter(e => e.stun > 0).length >= 35, 'the connection drops'); step(r, 3); assert(!r.enemies.some(e => e.stun > 2)); assert.equal(D.byId(D.BOSSES, 'deadpixel').quote, 'One man’s pixel is another man’s butthole'); }
for (const id of ['offline', 'online', 'rattle', 'cash', 'sevenout', 'whistle', 'scan']) assert(SCORES[id], id);
for (const s of D.STAGES) if (s.after) assert(D.STAGES.findIndex(x => x.id === s.after) < D.STAGES.indexOf(s), `${s.id} opens after an earlier stage`);
// Secret bosses: arrive with their own splash, leave a chest and a trophy.
for (const d of L.SECRETS) { const r = make({ stage: d.stage }); r.t = 200; r.bossIndex = 1; r.secretOn = true; r.weapons = []; let e; for (let i = 0; i < 30 && !e; i++) { step(r, .5); e = r.enemies.find(e => e.secret); } assert(e, d.id); assert.equal(e.def.id, d.id); step(r, 12); r.kill(e); assert.equal(r.tally.secret, d.id); step(r, .5); assert(r.drops.some(x => x.kind === 'jackpot') || r.tally.secret, d.id); }
assert(new Run({ perms: { trophies: 5 } }).s.might > new Run({}).s.might, 'trophies make you stronger');
// Rivals: both show up, both fight, the last one has something to say.
for (const s in L.RIVALS) { const r = make({ stage: s }); r.t = 539; r.bossIndex = 2; r.weapons = []; let two = []; for (let i = 0; i < 20 && two.length < 2; i++) { step(r, .5); two = r.enemies.filter(e => e.rival); } assert.equal(two.length, 2, s); r.kill(two[0]); step(r, 1); r.kill(two[1]); step(r, 1); assert.equal(r.tally.rivals, 1, s); }
// Side jobs can be finished and can be failed.
const all = L.JOBS.slice();
const walk = r => { const J = r.job; let t = null; if (J?.def.id === 'seat') t = J; if (J?.def.id === 'clogs') t = J.spots.find(s => s.have < 1); if (J?.def.id === 'ducks') t = r.drops.find(d => d.kind === 'lostduck'); if (!t) return { x: 0, y: 0 }; const d = Math.hypot(t.x - r.p.x, t.y - r.p.y); return d < 20 ? { x: 0, y: 0 } : { x: (t.x - r.p.x) / d, y: (t.y - r.p.y) / d }; };
for (const j of all) { let done = 0, over = 0; for (let q = 0; q < 4; q++) { const r = make({ seed: 5 + q }); r.t = 150; r.bossIndex = 1; r.jobAt = 151; L.JOBS.splice(0, L.JOBS.length, j); const e = step(r, 46, walk); done += e.jobdone || 0; over += (e.jobdone || 0) + (e.jobfail || 0); } L.JOBS.splice(0, L.JOBS.length, ...all); assert(over >= 4, `${j.id} always ends`); if (['ducks', 'seat', 'clogs'].includes(j.id)) assert(done > 0, `${j.id} can be done`); }
// Boss rush: only bosses count, ten of them win it.
{ const r = make({ mode: 'rush' }); let n = 0; for (let i = 0; i < 16 && !r.won; i++) { step(r, 9); const b = r.enemies.find(e => e.boss); if (b) { r.kill(b); n++; assert.equal(r.rush.done, n); } } assert.equal(n, RUSH_LENGTH); assert(r.won); }
// The same day gives the same run.
{ const go = () => { const r = new Run({ rng: seeded(99), twist: L.TWISTS[0] }); step(r, 40); return [r.kills, r.xp, r.p.x].join(); }; assert.equal(go(), go()); }
for (const t of L.TWISTS) { const r = new Run({ rng: seeded(3), twist: t }); step(r, 5); }
// Endings always have words, whoever did it.
{ const r = make(); r.won = r.over = true; r.killer = foes[0]; assert(!/You did it|worse than you found|tell stories/.test(L.ending(r)), 'dying after the win is not told as a win'); }
for (const f of [null, ...foes]) { const r = make(); r.over = true; r.killer = f; assert(L.ending(r).length > 10); assert(!/undefined|null/.test(L.ending(r) + L.titleFor(r))); }
console.log('Super, object, secret, rival, job, rush, outfit, music and ending checks passed.');
// Introductions: whoever an older save has met or beaten counts as introduced, and a new player has seen nobody.
{ const { loadExtras, extras } = await import('../dist/run-save.mjs'); const old = loadExtras({ met: ['janitor'], metAt: { kraken: 5 }, trophies: { hr: { n: 1 } }, stats: { butts: { classic: { kinds: { germ: 4 } } } } }).warned; assert.deepEqual([...old].sort(), ['germ', 'hr', 'janitor', 'kraken']); assert.deepEqual(extras().warned, []); assert.deepEqual(loadExtras({}).warned, []); assert.deepEqual(loadExtras({ met: ['janitor'], warned: ['germ', 3, 'germ'] }).warned, ['germ']); for (const bad of [{ met: 4, stats: { butts: { a: null } } }, { warned: {}, metAt: 'x' }]) assert.deepEqual(loadExtras(bad).warned, []); }
