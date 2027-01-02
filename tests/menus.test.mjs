// The menus around the runs: goals, tracking, run reports, upgrades and refunds, the build planner, shared cards' data.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { Run } from '../dist/run-sim.mjs';
import { newStats, withRun } from '../dist/run-stats.mjs';
import { extras, loadExtras, TRACKED, MAX_REPORTS } from '../dist/run-save.mjs';
import * as G from '../dist/run-goals.mjs';
import { track, trophyScreen } from '../dist/run-trophies.mjs';
import { before, aftermath, report, moments } from '../dist/run-after.mjs';
import { reportHtml, culprit } from '../dist/run-report.mjs';
import * as P from '../dist/run-program.mjs';
import { study, planned, planScreen } from '../dist/run-plan.mjs';
import { hasIcon } from '../dist/run-art.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296, pic = n => { for (const q of n.split('+')) assert(hasIcon(q) || q.includes(':'), 'no picture: ' + n); return `<i>${n}</i>`; };
const blank = () => ({ ...extras(), coins: 0, butts: [], perms: {}, best: 0, kills: 0, runs: 0, wins: 0, butt: 'classic', stage: 'lab', reached: {}, cleared: {}, outfits: [], worn: [], goals: [], secrets: [], monsters: [], trophies: {}, mastery: {}, endless: {}, daily: {}, rush: 0, met: [], stats: newStats() });
let shape = ''; const el = { scrollTop: 0, classList: { contains: k => shape.split(' ').includes(k) }, querySelector: () => null, querySelectorAll: () => [], focus() {}, scrollIntoView() {}, addEventListener() {} }, env = s => ({ $: () => el, pic, save: () => s, persist() {}, redraw() {}, fx() {}, root: () => el, visible: () => true, outfit() {}, calm: () => true, zoom: () => 1 }), clean = (h, n) => assert(!/NaN|undefined|\[object/.test(h), `${n}: ${h.match(/.{50}(NaN|undefined|\[object).{20}/)?.[0]}`);

// ---- Goals: each has a place, a rarity, a kind and a line of its own.
const cats = new Set(G.CATEGORIES.map(c => c[0])), lines = new Set();
for (const g of G.GOALS) { assert(cats.has(G.categoryOf(g)), g.id); assert(G.TIERS[G.tierOf(g)]); assert(G.kindOf(g)); const q = G.quipOf(g); assert(q && !lines.has(q), `${g.id}: "${q}"`); lines.add(q); if (g.icon) pic(g.icon); }
for (const c of cats) { pic(G.CATEGORIES.find(x => x[0] === c)[2]); assert(G.GOALS.some(g => G.categoryOf(g) === c), c); }
{ const s = blank(); assert.equal(track(s, 'five'), ''); track(s, 'nine'); track(s, 'win'); assert(track(s, 'boss')); assert.equal(s.tracked.length, TRACKED); track(s, 'nine'); assert.deepEqual(s.tracked, ['five', 'win']); }
{ // The last goal asks for everything that counts, and nothing that does not.
  const s = blank(), last = D.byId(G.GOALS, 'finalwipe'), must = G.GOALS.filter(g => g !== last && !g.secret && !g.later); s.goals = must.slice(1).map(g => g.id); assert(!G.reached(last, null, s)); s.goals.push(must[0].id); assert(G.reached(last, null, s)); assert.equal(last.of, must.length);
}
for (shape of ['full', 'up low', 'up']) for (const s of [blank(), { ...blank(), goals: G.GOALS.slice(0, 90).map(g => g.id), tracked: ['win', 'life50k'], vanity: ['cup_duck'], kills: 40000 }]) { const t = trophyScreen(env(s)); clean(t.html(), 'bowl'); for (const c of [...cats, 'all']) { t.ui.cat = c; for (const show of ['all', 'todo', 'done']) { t.ui.show = show; clean(t.html(), c); } } }

// ---- A run and what it leaves behind.
const play = (o, secs = 60) => { const r = new Run({ rng: seeded(5), butt: 'classic', stage: 'lab', ...o }); for (let n = 0; n < secs * 60 && !r.over; n++) { r.p.hp = r.s.hp; r.update(1 / 60, { x: Math.cos(n / 90), y: Math.sin(n / 90), dash: n % 200 === 0 }); r.events.length = 0; for (let g = 0; r.pending && g < 9; g++) r.pending.options ? r.choose(0) : r.close(); } return r; };
{
  const s = blank(); let first; for (let i = 0; i < MAX_REPORTS + 3; i++) { const r = i ? first : play({}); first = r; r.number = i + 1; r.began = 1e12 + i * 1e6; before(s, r); const base = s.stats; s.stats = withRun(base, r); const o = { title: 'A <b>name</b>', goals: [G.GOALS[0]], loot: [], met: [] }; aftermath(s, r, o); const once = JSON.stringify(s); aftermath(s, r, o); assert.equal(JSON.stringify(s), once, 'counting a run twice changes nothing'); moments(s, r, o); }
  assert.equal(s.reports.length, MAX_REPORTS); assert(s.tries.nine >= 55 && s.tries.kill500 > 0); assert(s.facts.every(f => f.includes(':')));
  const back = loadExtras(JSON.parse(JSON.stringify(s)), G.GOALS); assert.deepEqual(back.reports.map(r => ({ ...r, title: '' })), s.reports.map(r => ({ ...r, title: '' })), 'reports survive saving'); assert.deepEqual(back.tries, s.tries); const html = reportHtml(back.reports[0], pic); clean(html, 'report'); assert(!html.includes('<b>name'));
  assert.doesNotThrow(() => loadExtras({ reports: [{ b: 'classic', s: 'lab', weapons: [null, { id: 'nope' }], marks: [5], goals: 'x' }], tries: { nine: 'x' }, facts: [1, null] }, G.GOALS)); const odd = loadExtras({ reports: [{ b: 'classic', s: 'lab' }] }, G.GOALS).reports[0]; clean(reportHtml(odd, pic), 'an old report');
  const t = play({}, 5); t.test = true; before(s, t); const n = s.reports.length; aftermath(s, t, { goals: [], loot: [], met: [] }); assert.equal(s.reports.length, n, 'test runs are not kept');
  for (const id of ['lava', 'other', 'janitor', 'germ']) assert(culprit(id).name); const run = play({}, 3); for (const g of G.GOALS) { const [a, b] = G.live(g, run, s); assert(a >= 0 && b > 0 && a <= b, g.id); }
}

// ---- Upgrades: what you pay is what you get back, and each new one does something.
for (const p of D.PERMS) { const s = blank(); s.coins = 1e6; const a = P.affordable(s, p); assert.equal(a.levels, p.max); assert.equal(a.cost, P.costTo(p, p.max)); s.perms[p.id] = p.max; assert.equal(P.invested(s), a.cost); assert(p.line && D.PERM_GROUPS.some(g => g[0] === p.group), p.id); }
for (shape of ['full', 'up low', 'up']) { const s = blank(); s.coins = 1e6; s.vanity = ['gold_offense']; const x = P.programScreen(env(s)); for (const page of ['perms', 'suite']) { x.ui.page = page; clean(x.html(), page); } for (const p of D.PERMS) { x.ui.page = 'perms'; x.ui.at = p.id; clean(x.html(), p.id); } assert.equal(new Set(P.GOODS.map(g => g.id)).size, P.GOODS.length); }
{ const s = o => new Run({ rng: seeded(1), perms: o }).s, was = s({}); for (const p of D.PERMS) if (Object.keys(p.mods).length) { const now = s({ [p.id]: 1 }); for (const k in p.mods) assert.notEqual(now[k], was[k], `${p.id} ${k}`); } const r = new Run({ rng: seeded(1), perms: { pass: 1, bulk: 1, reserve: 1, reroll: 1 } }), q = new Run({ rng: seeded(1) }); assert(r.banishes > q.banishes && r.rerolls > q.rerolls && r.dealRolls === 1); }
{ // The emergency snack is thrown to you once.
const r = new Run({ rng: seeded(2), perms: { reserve: 1 } }); for (let i = 0; i < 4; i++) { r.p.hp = r.s.hp * .2; r.p.inv = 0; r.hitPlayer(2, null, null, 'germ'); r.update(1 / 60, { x: 0, y: 0 }); } assert.equal(r.reserve, 0); assert.equal(r.events.filter(e => e.e === 'reserve').length, 1); assert(r.drops.some(d => d.kind === 'food'));
}

// ---- The Build Planner.
{
  const ex = study({ butt: 'classic', stage: 'lab', weapons: ['cloud', 'snake', 'clap', 'bidet', 'corn'], items: ['fiber', 'beans'] }); assert.equal(ex.rows.length, 6); assert.equal(ex.rows.filter(r => r.evo).length, 2); assert.equal(ex.free.weapons, 0); assert.equal(ex.free.items, 4); const full = study({ butt: 'classic', stage: 'lab', weapons: ['cloud', 'snake', 'clap', 'bidet', 'corn'], items: ex.guns.map(w => w.with) }); assert.equal(full.missing.length, 0); assert(full.rows.find(r => r.w.id === 'lob').dmg > ex.rows.find(r => r.w.id === 'lob').dmg * .9);
  for (const b of D.BUTTS) for (const x of D.STAGES) { const w = [D.WEAPONS[(b.id.length * 7) % D.WEAPONS.length].id], q = study({ butt: b.id, stage: x.id, weapons: w, items: ['fiber'] }); for (const r of q.rows) assert(r.dmg > 0 && r.cd > 0); }
  const s = blank(), p = planScreen(env(s)); p.use({ butt: 'classic', stage: 'lab', weapons: ['lob', 'cloud', 'snake', 'clap', 'bidet', 'corn', 'roll'], items: ['fiber'], name: 'x' }); clean(p.html(), 'planner'); assert.equal(p.ui.b.weapons.length, 5); el.value = 'My "plan"'; p.click({ act: 'plSave' }); assert.equal(s.builds.length, 1); assert.equal(s.builds[0].name, 'My plan'); assert(!planned(s, 'weapon', 'cloud')); p.click({ act: 'plUse' }); assert(planned(s, 'weapon', 'cloud') && planned(s, 'weapon', 'lob') && planned(s, 'passive', 'fiber') && !planned(s, 'passive', 'beans')); p.click({ cell: 'items:0' }); p.click({ add: 'items:beans' }); assert.deepEqual(p.ui.b.items, ['beans']); p.click({ act: 'plDrop' }); assert.equal(s.builds.length, 1); p.click({ act: 'plDrop' }); assert.equal(s.builds.length, 0); assert.equal(s.plan, '');
  const a = new Run({ rng: seeded(9) }), b = new Run({ rng: seeded(9) }); s.builds = [{ id: 'b1', name: 'x', butt: 'classic', stage: 'lab', weapons: ['cloud'], items: [] }]; s.plan = 'b1'; assert.deepEqual(a.s, b.s); assert(!('plan' in a), 'the run knows nothing about plans');
}
console.log(`Menu checks passed: ${G.GOALS.length} goals, ${D.PERMS.length} upgrades, ${D.BUTTS.length * D.STAGES.length} plans.`);
