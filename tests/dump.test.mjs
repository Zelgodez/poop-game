// The Audio Dump: how tracks are earned, what old saves prove, what is locked, and that the band can really play all of it.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import * as A from '../dist/run-dump.mjs';
import { Music, TUNES, lineup } from '../dist/run-music.mjs';
import { extras, loadExtras } from '../dist/run-save.mjs';
import { newStats } from '../dist/run-stats.mjs';
import { Run } from '../dist/run-sim.mjs';
import { dice } from '../dist/run-tasks.mjs';
import { pack, unpack } from '../dist/run-keep.mjs';
import { secretOf, beastOf } from '../dist/run-mastery.mjs';
import { hasIcon } from '../dist/run-art.mjs';
import { moments } from '../dist/run-after.mjs';
const blank = () => ({ ...extras(), runs: 0, reached: {}, cleared: {}, endless: {}, secrets: [], monsters: [], trophies: {}, seen: {}, met: [], stats: newStats() }), lab = D.byId(D.STAGES, 'lab');
const step = (o, ev = []) => A.listen(o, ev), fake = o => ({ t: 0, p: { hp: 100 }, s: { hp: 100 }, ...o });

// ---- Earning.
{ const r = fake(); assert.deepEqual(step(r), []); r.t = 119.9; assert.deepEqual(step(r), []); r.t = 120; assert.deepEqual(step(r), ['calm']); r.t = 130; assert.deepEqual(step(r), [], 'once a run'); }
{ const r = fake({ t: 100 }); step(r, [{ e: 'banner', text: 'Germ horde!' }]); r.t = 115; assert.deepEqual(step(r), []); r.t = 116; assert.deepEqual(step(r), ['horde']); const d = fake({ t: 100 }); step(d, [{ e: 'banner', text: 'Germ horde!' }]); d.t = 117; d.over = true; assert.deepEqual(step(d), [], 'you have to live through it'); }
{ const r = fake(); r.p.hp = 35; step(r); r.p.hp = 60; assert.deepEqual(step(r), [], 'exactly 35 is not below 35'); r.p.hp = 34.9; assert.deepEqual(step(r), []); r.p.hp = 44.9; assert.deepEqual(step(r), []); r.p.hp = 45; assert.deepEqual(step(r), ['low']); }
{ const r = fake(); assert.deepEqual(step(r, [{ e: 'bossdown', def: D.BOSSES[0] }, { e: 'secretdown' }, { e: 'monsterdown' }]), ['boss', 'secret', 'monster']); for (const k of ['test', 'dojo']) assert.deepEqual(step(fake({ t: 500, [k]: true }), [{ e: 'bossdown' }]), [], k); }
{ // A real run: the horde comes, and what is under way survives being put away and picked up again.
  const r = new Run({ rng: dice('day', 3), butt: 'classic', stage: 'lab' }), got = []; let q = r, kept = false; for (let n = 0; n < 200 * 60 && q.t < 122 && !q.over; n++) { q.p.hp = q.t > 108 && q.t < 110 ? q.s.hp * .2 : q.s.hp; q.update(1 / 60, { x: Math.cos(n / 90), y: Math.sin(n / 90) }); if (q.pending) { if (q.pending.options) q.choose(0); else q.close(); } got.push(...A.listen(q, q.events)); q.events.length = 0; if (!kept && q.t > 109) { kept = true; assert(q.tape.low && q.tape.horde); q = unpack(JSON.parse(JSON.stringify(pack(q)))); } }
  assert.deepEqual([...got].sort(), ['calm', 'horde', 'low']); }

// ---- Old saves, and saves full of nonsense.
{ const s = blank(); assert.deepEqual(A.catchUp(s), []); s.reached.lab = 119; assert.deepEqual(A.catchUp(s), []); s.reached.lab = 125; assert.deepEqual(A.catchUp(s), ['lab:calm', 'lab:horde']); s.cleared.hell = 0; s.secrets = [secretOf(lab).id]; s.monsters = [beastOf(lab).id]; assert.deepEqual(A.catchUp(s).sort(), ['hell:boss', 'hell:calm', 'hell:horde', 'lab:monster', 'lab:secret']); assert.deepEqual(A.catchUp(s), []); assert(!A.collected(s).some(k => k.endsWith(':low')), 'never proven'); }
{ const s = blank(); s.dump = { got: { lab: ['calm', 'calm', 'evil'], nope: ['calm'] }, favs: ['lab:calm', 'lab:nope', 5, 'lab:calm'], mixes: [{ stage: 'lab', sec: 'boss', low: 1, guest: 'nobody', parts: ['bass', 'x'] }, null, { stage: 'x' }], menu: { stage: 'lab', sec: 'drop' }, vol: 900 }; const d = loadExtras(JSON.parse(JSON.stringify(s))).dump; assert.deepEqual(d, { got: { lab: ['calm'] }, favs: ['lab:calm'], mixes: [{ stage: 'lab', sec: 'boss', low: false, guest: '', parts: ['bass'] }], menu: null, vol: 100 }); for (const junk of [null, 5, 'x', [], { got: 5 }]) assert.deepEqual(A.loadDump(junk), A.newDump()); }

// ---- What is locked.
{ const s = blank(), m = (sec, low = false, guest = '') => ({ stage: 'lab', sec, low, guest, parts: [...A.PARTS] }); assert.deepEqual(A.lacks(s, m('calm')), ['calm']); assert.deepEqual(A.lacks(s, m('boss', true)), ['boss', 'low']); A.grant(s, 'lab', ['low']); assert.deepEqual(A.lacks(s, m('calm', true)), []); assert.deepEqual(A.lacks(s, m('calm')), ['calm']); assert.deepEqual(A.lacks(s, m('boss', true)), ['boss']); s.dump.menu = m('boss'); assert.equal(A.menuMix(s), null); A.grant(s, 'lab', ['boss']); assert(A.menuMix(s));
  for (const x of D.STAGES) { assert.equal(A.hidden(s, x, A.track('secret')), true); assert.equal(A.hidden(s, x, A.track('monster')), true); assert.equal(A.hidden(s, x, A.track('low')), false); } s.secrets = [secretOf(lab).id]; assert.equal(A.hidden(s, lab, A.track('secret')), false);
  assert.match(A.track('monster').need(lab), /30:00/); assert.match(A.track('monster').need(D.byId(D.STAGES, 'commodus')), new RegExp(`${D.monsterAt(D.byId(D.STAGES, 'commodus')) / 60}:00`));
  assert(!A.gold(s, 'lab')); A.grant(s, 'lab', A.TRACKS.map(t => t.id)); assert(A.gold(s, 'lab')); assert.deepEqual(A.golds(s), ['lab']); const g = { ranks: [], medals: [], items: [], tapes: ['low'] }; assert(moments(s, { gains: g, stage: lab, butt: D.BUTTS[0] }, { goals: [], loot: [], met: [] }).some(o => o.name === A.TITLES.lab)); }
assert.equal(new Set(Object.values(A.TITLES)).size, D.STAGES.length); for (const i of ['vinyl', 'goldvinyl', 'note']) assert(hasIcon(i));

// ---- The band. A stand-in for the speakers counts what would sound.
class Ear extends Music { constructor() { super({}); this.on = true; this.ctx = { currentTime: 0 }; this.next = 0; this.n = {}; } voice(k, t, f, len) { assert(Number.isFinite(t) && f > 15 && f < 9000 && len > 0, `${this.id} ${k} ${f}`); this.n[k] = (this.n[k] || 0) + 1; } thump() { this.n.thump = (this.n.thump || 0) + 1; } puff() { this.n.puff = (this.n.puff || 0) + 1; } beat() { this.n.beat = (this.n.beat || 0) + 1; } clear() {} mix() {} tick() {} play(...a) { super.play(...a); clearInterval(this.timer); this.timer = null; } bars(n) { for (let i = 0; i < n * (TUNES[this.id].beats || 4) * 4; i++) this.schedule(); } get sum() { return Object.values(this.n).reduce((a, b) => a + b, 0); } }
const prints = new Set(); for (const x of D.STAGES) for (const t of A.TRACKS) { const e = new Ear(); A.perform(e, { stage: x.id, sec: t.sec, low: !!t.low, guest: '', parts: [...A.PARTS] }); e.bars(8); assert(e.sum > 60, `${x.id} ${t.id}`); assert.equal(e.now, t.sec); assert.equal(e.hot, !!t.low); assert.equal(e.waiting, ''); prints.add(x.id + JSON.stringify(e.n)); const L = lineup(x.id, t.sec, !!t.low, null); for (const k of ['lead', 'comp', 'bass']) { assert(A.TONE[L[k]], L[k]); assert(e.n[{ arp: 'pluck', chiparp: 'chip', chug: 'fuzz' }[L[k]] || L[k]], `${x.id} ${t.id}: says ${L[k]}, plays ${Object.keys(e.n)}`); } }
assert(prints.size > 95, 'the arrangements differ: ' + prints.size);
for (const only of A.PARTS) for (const sec of ['calm', 'fight', 'boss', 'monster']) { const e = new Ear(); e.log = []; A.perform(e, { stage: 'lab', sec, low: true, guest: '', parts: [only] }); e.bars(8); assert(e.sum > 0, only); assert(e.log.every(q => q.k === only || q.k === 'beat'), `${sec} ${only}`); if (only === 'drums') assert.deepEqual(Object.keys(e.n).filter(k => !['beat', 'puff', 'thump'].includes(k)), []); else assert(!e.n.beat && !e.n.puff && !e.n.thump); }
{ const e = new Ear(); A.perform(e, { stage: 'lab', sec: 'boss', low: false, guest: '', parts: [] }); e.bars(8); assert.equal(e.sum, 0, 'nobody plays'); }
{ // Changes wait for the bar line, guests included, and the guest keeps its habits wherever it goes.
  const e = new Ear(), m = { stage: 'lab', sec: 'calm', low: false, guest: '', parts: [...A.PARTS] }; A.perform(e, m); for (let i = 0; i < 5; i++) e.schedule(); A.perform(e, { ...m, sec: 'boss', guest: 'janitor' }); assert.equal(e.waiting, 'bar'); e.schedule(); assert.equal(e.now, 'calm'); assert(!e.boss); for (let i = 0; i < 11; i++) e.schedule(); assert.equal(e.now, 'boss'); assert.equal(e.boss.id, 'janitor'); assert.equal(e.waiting, ''); A.perform(e, { ...m, sec: 'boss', guest: 'janitor', low: true }); assert.equal(e.waiting, 'roll'); for (let i = 0; i < 9; i++) e.schedule(); assert(e.hot); A.perform(e, m); assert.equal(e.waiting, 'bar'); e.bars(1); assert(!e.hot && e.now === 'calm' && !e.boss);
  for (const b of D.BOSSES) { assert.deepEqual(A.starFor(b.id), A.starFor(b.id)); assert.equal(A.habits(b.id).length, 3); } }
{ // The Settings switch, and the Audio Dump overriding it for a while.
  const e = new Ear(); e.on = false; assert(!e.live); e.force = true; assert(e.live); }

// ---- The soundboard.
{ const s = blank(); for (const [k] of A.BOARDS) { const b = A.board(s, k); assert.equal(b.list.length, 0, k); assert(b.need && b.of > 7); } const j = D.byId(D.BOSSES, 'janitor'); s.met = ['janitor']; let b = A.board(s, 'voices'); assert.equal(b.list.length, 1); assert.deepEqual(b.list[0].lines.map(l => l[0]), ['intro', 'wind']); assert(b.list[0].lines[0][2].includes(j.quote)); s.trophies = { janitor: { n: 1 } }; assert.equal(A.board(s, 'voices').list[0].lines.length, 3); assert.deepEqual(A.board(s, 'jingles').list.map(o => o.id), ['win']); assert.deepEqual(A.guests(s).map(o => o.id), ['janitor']); }
console.log(`Audio Dump checks passed: ${A.TOTAL} arrangements, ${prints.size} different, ${D.BOSSES.length} guests.`);
