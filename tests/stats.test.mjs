// Statistics and goals: every kill and point of damage is put down to something, and runs add up.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { oracle } from '../dist/run-commodus.mjs';
import { Run } from '../dist/run-sim.mjs';
import { skipToMonster } from '../dist/run-monsters.mjs';
import { SOURCES, newStats, loadStats, withRun, total, record, statsHtml } from '../dist/run-stats.mjs';
import { GOALS, GOAL_GROUPS, reached, goalsHtml } from '../dist/run-goals.mjs';
import { hasIcon } from '../dist/run-art.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296, sum = o => Object.values(o).reduce((a, b) => a + b, 0), near = (a, b, why) => assert(Math.abs(a - b) <= Math.max(2, b * .001), `${why}: ${a} ${b}`);
const known = id => D.byId(D.WEAPONS, id) || D.byId(SOURCES, id), pic = n => `<i>${n}</i>`, blank = () => ({ kills: 0, runs: 0, wins: 0, best: 0, goals: [], cleared: {}, secrets: [], monsters: [], outfits: [], perms: {}, stats: newStats() });
for (const s of SOURCES) assert(hasIcon(s.icon) || s.icon.startsWith('butt:'), s.icon);
assert(GOALS.length > 110); for (const g of GOALS) { assert(g.name && g.text && g.pay > 0 && D.byId(GOAL_GROUPS, g.group), g.id); assert(g.have ? g.of > 0 : g.test, g.id); }
assert.equal(new Set(GOALS.map(g => g.id)).size, GOALS.length); assert.equal(new Set(GOALS.map(g => g.name)).size, GOALS.length);

// Every butt fights for a while on some stage, using its super, objects, dash and body.
let stats = newStats(); const seen = new Set(), runs = [];
D.BUTTS.forEach((b, i) => {
  const r = new Run({ rng: seeded(i + 5), butt: b.id, stage: D.STAGES[i % 17].id }); if (i % 3 === 0) skipToMonster(r); r.test = false; if (r.oracle || r.stage.slots) oracle(r).queue.push({ triple: 'seven' });
  for (let n = 0; n < 60 * 45 && !r.over; n++) { r.p.hp = r.s.hp; if (n === 60) r.level = Math.max(r.level, D.SUPER_LEVEL); if (n % 300 === 299) { r.charge = 1; } const o = r.props[0]; if (o && n % 500 > 250) { r.p.x = o.x; r.p.y = o.y; } r.update(1 / 60, { x: Math.cos(n / 90), y: Math.sin(n / 90), dash: n % 170 === 0, super: n % 300 === 0 }); r.events.length = 0; for (let g = 0; r.pending && g < 30; g++) { if (r.pending.type === 'level' || r.pending.type === 'deal') r.choose(0); else r.close(); } }
  const y = r.tally; near(sum(Object.fromEntries(Object.entries(y.by).map(([k, v]) => [k, v.k]))), r.kills, `${b.id}: every kill has a cause`); near(sum(Object.fromEntries(Object.entries(y.by).map(([k, v]) => [k, v.d]))), y.dealt, `${b.id} damage`); near(sum(y.hurtBy), r.damageTaken, `${b.id} harm`); near(sum(y.kinds), r.kills, `${b.id} kinds`);
  for (const k in y.by) { assert(known(k), `unknown source ${k}`); seen.add(k); } const was = JSON.stringify(stats), one = withRun(stats, r); assert.equal(JSON.stringify(stats), was, 'the old record is left alone'); assert.deepEqual(withRun(stats, r), one, 'saving twice changes nothing'); stats = one; runs.push(r);
});
for (const s of SOURCES) if (!['poison', 'burn', 'boom', 'thorns', 'boost'].includes(s.id)) assert(seen.has(s.id), `${s.id} is used`);
const t = total(stats); assert.equal(t.runs, D.BUTTS.length); assert.equal(t.kills, runs.reduce((a, r) => a + r.kills, 0)); assert.equal(total(stats, 'classic').kills, runs[0].kills); assert.equal(sum(Object.fromEntries(Object.entries(t.stages).map(([k, v]) => [k, v.runs]))), t.runs); assert.equal(t.best, Math.max(...runs.map(r => Math.floor(r.t)))); assert.equal(stats.log.length, Math.min(100, D.BUTTS.length));
assert.deepEqual(loadStats(JSON.parse(JSON.stringify(stats))), stats, 'survives saving'); for (const bad of [null, 5, [], { butts: [] }, { butts: { classic: 3, nobody: {} }, log: 'x' }, { butts: { classic: { by: { lob: null }, kills: 'a' } }, log: [null, {}] }]) assert.doesNotThrow(() => { const s = loadStats(bad); total(s); statsHtml({ ...blank(), runs: 1, stats: s }, { butt: '', sort: {}, all: {}, open: '', run: '' }, pic); });
for (let i = 0; i < 110; i++) stats = withRun(stats, runs[i % runs.length]); assert.equal(stats.log.length, 100); assert(JSON.stringify(stats).length < 260000, 'stays small');

// The screen, for everything and for one butt, in every order.
const save = { ...blank(), runs: 90, kills: 1e6, stats }; for (const butt of ['', 'gold']) for (const key of ['kills', 'time', 'k', 'd', 'n', 'per', 'e', 'best', 'wins']) { const html = statsHtml(save, { butt, sort: { butts: key, attacks: key, stages: key, harm: key }, all: { attacks: true }, open: 'attacks:lob', run: '' }, pic); assert(!/NaN|undefined|Infinity|null/.test(html), `${butt} ${key}: ${html.match(/.{40}(NaN|undefined|Infinity|null).{20}/)?.[0]}`); }
assert(/Nothing to count/.test(statsHtml(blank(), { butt: '', sort: {}, all: {}, open: '', run: '' }, pic)));

// Goals: none are met by nothing, lifetime ones count up, special modes do not count as ordinary wins.
const fresh = new Run({ rng: seeded(1) }); for (const g of GOALS) assert(!reached(g, fresh, blank()), `${g.id} is not free`);
fresh.won = true; assert(reached(D.byId(GOALS, 'butt-classic'), fresh, blank())); fresh.mode = 'rush'; assert(!reached(D.byId(GOALS, 'butt-classic'), fresh, blank())); assert(reached(D.byId(GOALS, 'life50k'), fresh, save)); assert(!record(fresh).full);
const max = structuredClone(save); max.wins = 1e3; max.kills = 1e9; max.runs = 1e3; max.cleared = Object.fromEntries(D.STAGES.map(s => [s.id, 0])); max.secrets = max.monsters = Array(99).fill('x'); max.outfits = Array(400).fill('x_aura'); max.trophies = Object.fromEntries(D.BOSSES.map(b => [b.id, { dare: true }])); const big = { ...record(runs[0]), full: 5 }; for (const k of ['time', 'bosses', 'crits', 'dashes', 'supers', 'steps', 'snacks', 'dealt', 'deaths']) big[k] = 1e9; big.kinds = Object.fromEntries([...D.ENEMIES, ...D.BOSSES].map(e => [e.id, 999])); big.by = Object.fromEntries(D.WEAPONS.map(w => [w.id, { k: 999 }])); for (const b of D.BUTTS) max.stats.butts[b.id] = big;
for (const g of GOALS) if (g.have) assert(reached(g, fresh, max), `${g.id} can be reached`); assert(!/NaN|undefined/.test(goalsHtml(blank(), pic) + goalsHtml(max, pic)));
console.log(`Stats checks passed: ${GOALS.length} goals, ${seen.size} attack sources over ${D.BUTTS.length} butts.`);
