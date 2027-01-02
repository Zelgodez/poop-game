// Statistics and goals: every kill and point of damage is put down to something, and runs add up.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { oracle } from '../dist/run-commodus.mjs';
import { Run } from '../dist/run-sim.mjs';
import { skipToMonster } from '../dist/run-monsters.mjs';
import { SOURCES, newStats, loadStats, withRun, total, record } from '../dist/run-stats.mjs';
import { GOALS, GOAL_GROUPS, reached } from '../dist/run-goals.mjs';
import { hasIcon } from '../dist/run-art.mjs';
import { careerScreen, PAGES, trend, periods, weekOf, gunRow } from '../dist/run-career.mjs';
import { extras } from '../dist/run-save.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296, sum = o => Object.values(o).reduce((a, b) => a + b, 0), near = (a, b, why) => assert(Math.abs(a - b) <= Math.max(2, b * .001), `${why}: ${a} ${b}`);
const known = id => D.byId(D.WEAPONS, id) || D.byId(SOURCES, id), pic = n => `<i>${n}</i>`, blank = () => ({ ...extras(), coins: 0, butts: [], trophies: {}, mastery: {}, reached: {}, endless: {}, daily: {}, rush: 0, kills: 0, runs: 0, wins: 0, best: 0, goals: [], cleared: {}, secrets: [], monsters: [], outfits: [], perms: {}, stats: newStats() });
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
assert.deepEqual(loadStats(JSON.parse(JSON.stringify(stats))), stats, 'survives saving'); for (const bad of [null, 5, [], { butts: [] }, { butts: { classic: 3, nobody: {} }, log: 'x' }, { butts: { classic: { by: { lob: null }, kills: 'a' } }, log: [null, {}] }]) assert.doesNotThrow(() => { const s = loadStats(bad); total(s); screens({ ...blank(), runs: 1, stats: s }); });
for (let i = 0; i < 110; i++) stats = withRun(stats, runs[i % runs.length]); assert.equal(stats.log.length, 100); assert(JSON.stringify(stats).length < 260000, 'stays small');

// The screen: every page, for everything and for one butt, in every order.
function screens(save, butt = '') {
  const el = { scrollTop: 0, querySelector: () => null, focus() {}, addEventListener() {} }, env = { $: () => null, pic, save: () => save, redraw() {}, stageOpen: () => true, daily: () => ({ day: 'x' }), root: () => el, fx() {}, calm: () => true }, c = careerScreen(env); let all = ''; c.ui.butt = butt;
  for (const [page] of PAGES) { c.ui.page = page; for (const range of page === 'runs' ? ['10', '100', 'day', 'week'] : ['30']) for (const table of [false, true]) for (const form of page === 'guns' ? ['all', 'base', 'evo'] : ['all']) { Object.assign(c.ui, { range, table, form, low: table, more: table }); const h = c.html(); if (['over', 'runs'].includes(page) && /ca-plot|ca-scroll/.test(h)) { assert.equal(/data-act="caLow"/.test(h), table, 'the chart\'s switches show when they are opened'); assert(/class="ca-tools">(?:(?!<\/div>).)*caMore/.test(h), 'and sit on the same line as their button'); } assert(!/NaN|undefined|Infinity|>null/.test(h), `${page} ${range} ${form}: ${h.match(/.{60}(NaN|undefined|Infinity|>null).{20}/)?.[0]}`); all += h; } } return all;
}
const save = { ...blank(), runs: 90, kills: 1e6, stats }; for (const butt of ['', 'gold']) assert(screens(save, butt).length > 9000); assert(/Nothing to count/.test(screens(blank())));
{ const l = trend([10, 20, 30, 40, 50, 60]); assert.deepEqual(l, [10, 15, 20, 25, 30, 40]); assert.equal(weekOf('2026-12-31'), '2026-12-28'); const p = periods({ '2026-12-28': { n: 1, t: 60, best: 60, k: 5, w: 0 }, '2026-12-31': { n: 2, t: 300, best: 200, k: 9, w: 1 } }, true); assert.equal(p.length, 1); assert.equal(p[0].best, 200); assert.equal(p[0].mean, 120); }
{ const x = { n: 10, d: 1000, k: 50, e: 5, w: 2, r: 4, g: 400, l: 24, t: 200, td: 800, b: 300, ed: 500, ek: 20, et: 50 }, a = gunRow('lob', x), b = gunRow('lob', x, 'base'), e = gunRow('lob', x, 'evo'); assert.equal(a.dps, 4); assert.equal(e.dps, 10); assert.equal(b.dps, 2); assert.equal(b.d + e.d, a.d); assert.equal(b.k + e.k, a.k); assert.equal(a.boss + a.rest, 800); assert.equal(a.got, 100); assert.equal(a.level, 6); }

// Goals: none are met by nothing, lifetime ones count up, special modes do not count as ordinary wins.
const fresh = new Run({ rng: seeded(1) }); for (const g of GOALS) assert(!reached(g, fresh, blank()), `${g.id} is not free`);
fresh.won = true; assert(reached(D.byId(GOALS, 'butt-classic'), fresh, blank())); fresh.mode = 'rush'; assert(!reached(D.byId(GOALS, 'butt-classic'), fresh, blank())); assert(reached(D.byId(GOALS, 'life50k'), fresh, save)); assert(!record(fresh).full);
const max = structuredClone(save); max.wins = 1e3; max.kills = 1e9; max.runs = 1e3; max.cleared = Object.fromEntries(D.STAGES.map(s => [s.id, 0])); max.secrets = max.monsters = Array(99).fill('x'); max.outfits = Array(400).fill('x_aura'); max.trophies = Object.fromEntries(D.BOSSES.map(b => [b.id, { dare: true }])); const big = { ...record(runs[0]), full: 5 }; for (const k of ['time', 'bosses', 'crits', 'dashes', 'supers', 'steps', 'snacks', 'dealt', 'deaths', 'coins', 'gifts', 'bonus']) big[k] = 1e9; big.kinds = Object.fromEntries([...D.ENEMIES, ...D.BOSSES].map(e => [e.id, 999])); big.by = Object.fromEntries(D.WEAPONS.map(w => [w.id, { k: 9999, ek: 99999 }])); for (const b of D.BUTTS) max.stats.butts[b.id] = big;
max.goals = GOALS.map(g => g.id); for (const g of GOALS) if (g.have && g.id !== 'crown1') assert(reached(g, fresh, max), `${g.id} can be reached`);
console.log(`Stats checks passed: ${GOALS.length} goals, ${seen.size} attack sources over ${D.BUTTS.length} butts.`);
