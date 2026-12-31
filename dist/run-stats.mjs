// Statistics: what one run adds up to, how runs are kept, and the Stats tab.
// Everything is stored per butt, so any figure can be shown for one butt or for all of them together.
import { PAPER } from './run-ledger.mjs';
import { BUTTS, WEAPONS, ENEMIES, BOSSES, STAGES, GOBLIN, byId } from './run-data.mjs';
import { SECRETS } from './run-lore.mjs';
import { MONSTERS } from './run-monsters.mjs';

export const FOES = [...ENEMIES, ...BOSSES, ...SECRETS, ...MONSTERS, GOBLIN];
/** Attacks that are not weapons. */
export const SOURCES = [
  { id: 'super', name: 'Supers', icon: 'star' },
  { id: 'body', name: 'Butt to the face', icon: 'butt:classic' },
  { id: 'dash', name: 'Dash', icon: 'gas' },
  { id: 'object', name: 'Stage objects', icon: 'bell' },
  { id: 'slots', name: 'The slot machine', icon: 'seven' },
  { id: 'burn', name: 'Fire', icon: 'flame' },
  { id: 'floor', name: 'Lava pools', icon: 'flame' },
  { id: 'poison', name: 'Poison', icon: 'skull' },
  { id: 'boom', name: 'Chain explosions', icon: 'bomb' },
  { id: 'thorns', name: 'Thorns', icon: 'butt:cactus' },
  { id: 'boost', name: 'Pickups', icon: 'gift' },
  { id: 'foe', name: 'Accidents and friendly fire', icon: 'dice' },
];
export const HAZARDS = { lava: 'Lava', meteor: 'Falling rocks', dice: 'Falling dice', fire: 'Fire from below', sludge: 'Sludge', spark: 'Electric sparks', steam: 'Hot steam', cans: 'Flying drinks', suds: 'Suds', sack: 'Sacks of coins', payline: 'Live paylines', change: 'Giant coins', other: 'Unknown causes' };
const SUMS = ['runs', 'wins', 'full', 'deaths', 'time', 'kills', 'bosses', 'levels', 'dealt', 'taken', 'healed', 'crits', 'coins', 'snacks', 'dashes', 'supers', 'steps', 'deals', 'objects', 'jobs', 'monsters', 'shots', 'paper', 'farts', 'air', 'still', 'dirt', 'vinny', 'jackpots', 'poor', 'quit', 'flawless', 'gifts', 'bonus'], TOPS = ['best', 'top', 'level', 'hit', 'fart'];
const add = (a, b) => { for (const k in b) a[k] = (a[k] || 0) + b[k]; return a; };
const bucket = () => ({ ...Object.fromEntries([...SUMS, ...TOPS].map(k => [k, 0])), by: {}, kinds: {}, hurtBy: {}, killedBy: {}, stages: {}, foes: {}, brief: 0 });
const rows = (a, b, tops = []) => { for (const id in b) { const x = a[id] ||= {}; for (const k in b[id]) x[k] = tops.includes(k) ? Math.max(x[k] || 0, b[id][k]) : (x[k] || 0) + b[id][k]; } return a; };
/** Adds bucket b to bucket a. */
export function mix(a, b) {
  for (const k of SUMS) a[k] += b[k] || 0; for (const k of TOPS) a[k] = Math.max(a[k], b[k] || 0);
  add(a.kinds, b.kinds); add(a.hurtBy, b.hurtBy); add(a.killedBy, b.killedBy); rows(a.by, b.by); rows(a.stages, b.stages, ['best']); rows(a.foes, b.foes); if (b.brief && (!a.brief || b.brief < a.brief)) a.brief = b.brief; return a;
}
export const newStats = () => ({ butts: {}, log: [], days: {} });
export const LOG = 100, DAYS = 400;
/** Saved statistics can be missing or damaged; anything unreadable starts empty. */
export function loadStats(x) {
  const s = newStats(), obj = v => v && typeof v === 'object' && !Array.isArray(v), num = v => Number.isFinite(v) ? v : 0; if (!obj(x)) return s;
  const flat = v => Object.fromEntries(Object.entries(obj(v) ? v : {}).map(([k, n]) => [k, num(n)])), deep = v => Object.fromEntries(Object.entries(obj(v) ? v : {}).map(([k, n]) => [k, flat(n)]));
  for (const id in obj(x.butts) ? x.butts : {}) if (byId(BUTTS, id) && obj(x.butts[id])) { const b = x.butts[id], c = bucket(); for (const k of [...SUMS, ...TOPS]) c[k] = num(b[k]); for (const k of ['kinds', 'hurtBy', 'killedBy']) c[k] = flat(b[k]); for (const k of ['by', 'stages', 'foes']) c[k] = deep(b[k]); c.brief = num(b.brief); s.butts[id] = c; }
  if (Array.isArray(x.log)) s.log = x.log.filter(l => obj(l) && byId(BUTTS, l.b) && byId(STAGES, l.s)).slice(-LOG).map(l => ({ b: l.b, s: l.s, t: num(l.t), k: num(l.k), w: l.w ? 1 : 0, m: ['daily', 'rush'].includes(l.m) ? l.m : '', ...(ENDS.includes(l.o) ? { o: l.o } : {}), ...(num(l.n) ? { n: num(l.n) } : {}), ...(num(l.at) ? { at: num(l.at) } : {}) }));
  s.days = Object.fromEntries(Object.entries(deep(x.days)).filter(([k]) => /^\d{4}-\d\d-\d\d$/.test(k)).sort(([a], [b]) => a < b ? -1 : 1).slice(-DAYS)); return s;
}
/** How a run ended: wiped out, won, won and carried on, or given up. */
export const ENDS = ['d', 'w', 'e', 'a'];
export const endOf = r => r.won ? r.endless ? 'e' : 'w' : r.over ? 'd' : 'a';
const total1 = (o, ids = Object.keys(o)) => ids.reduce((n, id) => n + (o[id] || 0), 0);
/** One run as a bucket. */
export function record(r) {
  const b = bucket(), y = r.tally, t = Math.floor(r.t), won = r.won ? 1 : 0;
  Object.assign(b, { runs: 1, wins: won, full: r.mode ? 0 : won, deaths: r.over ? 1 : 0, time: t, best: t, kills: r.kills, top: r.kills, bosses: r.bossKills, levels: r.level, level: r.level, dealt: Math.round(y.dealt), taken: Math.round(r.damageTaken), healed: Math.round(y.healed), crits: y.crits, hit: Math.round(y.big), coins: r.payout(), snacks: y.food, dashes: y.dash, supers: y.supers, steps: Math.round(r.p.walkedAll / 40), deals: r.deals.length, objects: y.props, jobs: y.jobs, monsters: y.monsters, kinds: { ...y.kinds },
    shots: total1(y.shots), paper: total1(y.shots, PAPER) * 12, farts: y.dash + total1(y.fired, ['cloud', 'skunk']), air: Math.round(y.air), still: y.stillKills, dirt: total1(y.fired, ['spray', 'skunk', 'corn']), vinny: y.vinny, gifts: y.vinnyGift, bonus: y.bonus, jackpots: y.jackpots, poor: r.over && (!r.killer || typeof r.killer === 'string') ? 1 : 0, quit: endOf(r) === 'a' ? 1 : 0, flawless: y.flawless, brief: r.over && t > 0 ? t : 0, fart: y.got.cloud === undefined ? 0 : t - y.got.cloud });
  for (const m of y.marks) if (m.k === 'met') (b.foes[m.id] ||= { m: 0, d: 0 }).m++; for (const id in y.foes) (b.foes[id] ||= { m: 0, d: 0 }).d = Math.round(y.foes[id]);
  for (const id in y.by) { const q = y.by[id]; b.by[id] = { k: q.k, d: Math.round(q.d), n: 1 }; for (const k of ['b', 'ed', 'ek']) if (q[k]) b.by[id][k] = Math.round(q[k]); }
  for (const w of r.weapons) { const x = b.by[w.id] ||= { k: 0, d: 0, n: 1 }; x.e = w.evo ? 1 : 0; x.w = won; x.r = 1; x.g = y.got[w.id] || 0; x.t = Math.max(1, t - x.g); x.l = w.level; x.td = Math.round(x.d); if (w.evo) x.et = Math.max(1, t - (y.evolved[w.id] ?? t)); }
  for (const id in y.hurtBy) b.hurtBy[id] = Math.round(y.hurtBy[id]);
  if (r.over) b.killedBy[r.killer?.id || r.killer || 'other'] = 1;
  b.stages[r.stage.id] = { runs: 1, wins: won, time: t, best: t, kills: r.kills }; return b;
}
/** The statistics from before a run plus that run. Safe to repeat: it always starts from `base`. */
export function withRun(base, r) {
  const s = structuredClone(base), id = r.butt.id; mix(s.butts[id] ||= bucket(), record(r));
  const at = r.began || 0, n = r.number || 0; s.log = [...s.log, { b: id, s: r.stage.id, t: Math.floor(r.t), k: r.kills, w: r.won ? 1 : 0, m: r.mode || '', o: endOf(r), ...(n ? { n } : {}), ...(at ? { at } : {}) }].slice(-LOG);
  if (at) { const k = dayOf(at), d = (s.days ||= {})[k] ||= { n: 0, t: 0, best: 0, k: 0, w: 0 }; d.n++; d.t += Math.floor(r.t); d.best = Math.max(d.best, Math.floor(r.t)); d.k += r.kills; d.w += r.won ? 1 : 0; const keys = Object.keys(s.days).sort(); while (keys.length > DAYS) delete s.days[keys.shift()]; } return s;
}
export const dayOf = at => { const d = new Date(at), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
export function total(stats, butt = '') { const a = bucket(); for (const id in stats.butts) if (!butt || id === butt) mix(a, stats.butts[id]); return a; }

// ---- The Stats tab ------------------------------------------------------------
const int = n => Math.round(n).toLocaleString('en-US');
const short = n => n >= 1e9 ? (n / 1e9).toFixed(1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e5 ? Math.round(n / 1e3) + 'K' : int(n);
const mins = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const span = t => t >= 3600 ? `${Math.floor(t / 3600)}h ${Math.floor(t % 3600 / 60)}m` : mins(t);
const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '0%';
export const foe = id => { const f = byId(FOES, id); return f ? { name: f.name, icon: `foe:${id}` } : { name: HAZARDS[id] || id[0].toUpperCase() + id.slice(1), icon: 'skull' }; };
export const source = id => byId(WEAPONS, id) || byId(SOURCES, id);
/** Each list: how to get its rows, and what it can be sorted by. */
export const LISTS = {
  butts: { title: 'By butt', by: { kills: ['Kills', int], time: ['Time played', span], best: ['Best run', mins], mean: ['Average run', mins], rate: ['Kills a minute', n => n.toFixed(1)], wins: ['Wins', int] },
    rows: (b, s) => Object.entries(s.butts).map(([id, x]) => ({ id, name: byId(BUTTS, id).name, icon: `butt:${id}`, ...x, mean: x.time / x.runs, rate: x.kills / Math.max(1, x.time) * 60 })),
    more: x => [`${int(x.runs)} ${x.runs === 1 ? 'run' : 'runs'}`, `${int(x.wins)} won`, `${int(x.kills)} kills`, `${span(x.time)} played`, `Best run ${mins(x.best)}`, `Average run ${mins(x.mean)}`, `${x.rate.toFixed(1)} kills a minute`, `${short(x.dealt)} damage dealt`, `Highest level ${x.level}`] },
  attacks: { title: 'By weapon and attack', by: { k: ['Kills', int], d: ['Damage', short], n: ['Runs used', int], per: ['Damage a run', short], e: ['Evolved', int] },
    rows: b => Object.entries(b.by).filter(([id]) => source(id)).map(([id, x]) => ({ id, name: source(id).name, icon: source(id).icon, weapon: !!byId(WEAPONS, id), k: 0, d: 0, e: 0, w: 0, ...x, per: x.d / x.n })),
    more: (x, b) => [`${int(x.k)} kills`, `${pct(x.k, b.kills)} of all kills`, `${short(x.d)} damage`, `${pct(x.d, b.dealt)} of all damage`, `Used in ${int(x.n)} ${x.n === 1 ? 'run' : 'runs'}`, `${short(x.per)} damage a run`, ...(x.weapon ? [`Evolved ${int(x.e)} times`, `Won ${pct(x.w, x.n)} of runs with it`] : [])] },
  kinds: { title: 'Enemies killed', by: { n: ['Kills', int] }, rows: b => Object.entries(b.kinds).map(([id, n]) => ({ id, ...foe(id), n })), more: (x, b) => [`${pct(x.n, b.kills)} of all kills`, `Did ${short(b.hurtBy[x.id] || 0)} damage to you`, `Finished you ${int(b.killedBy[x.id] || 0)} times`] },
  harm: { title: 'What gets you', by: { d: ['Damage to you', short], n: ['Finished you', int] }, rows: b => [...new Set([...Object.keys(b.hurtBy), ...Object.keys(b.killedBy)])].map(id => ({ id, ...foe(id), d: b.hurtBy[id] || 0, n: b.killedBy[id] || 0 })), more: (x, b) => [`${pct(x.d, b.taken)} of the damage you took`, `Finished you ${int(x.n)} times`, `You killed ${int(b.kinds[x.id] || 0)}`] },
  stages: { title: 'By stage', by: { best: ['Best run', mins], time: ['Time played', span], kills: ['Kills', int], wins: ['Wins', int], runs: ['Runs', int] }, rows: b => Object.entries(b.stages).filter(([id]) => byId(STAGES, id)).map(([id, x]) => ({ id, name: byId(STAGES, id).name, icon: byId(STAGES, id).icon, ...x })), more: x => [`${int(x.runs)} ${x.runs === 1 ? 'run' : 'runs'}`, `${int(x.wins)} won`, `${int(x.kills)} kills`, `${span(x.time)} played`, `Average run ${mins(x.time / x.runs)}`] },
};
const TOP = 8;
export function listHtml(key, b, s, ui, pic) {
  const def = LISTS[key], sort = def.by[ui.sort[key]] ? ui.sort[key] : Object.keys(def.by)[0], [label, show] = def.by[sort], all = def.rows(b, s).filter(x => x[sort] > 0).sort((p, q) => q[sort] - p[sort]), most = all[0]?.[sort] || 1, list = ui.all[key] ? all : all.slice(0, TOP), keys = Object.entries(def.by);
  return `<section class="rs-list"><h4>${def.title}</h4>${keys.length > 1 ? `<div class="rs-sort" role="group" aria-label="${def.title}, measured by">${keys.map(([k, [n]]) => `<button data-sort="${key}:${k}" aria-pressed="${k === sort}">${n}</button>`).join('')}</div>` : ''}${list.length ? `<ul>${list.map(x => { const id = `${key}:${x.id}`, on = ui.open === id; return `<li><button data-row="${id}" aria-expanded="${on}"><i>${pic(x.icon)}</i><span class="rs-name">${x.name}</span><b>${show(x[sort])}</b><span class="rs-line"><u style="width:${Math.max(1, x[sort] / most * 100)}%"></u></span></button>${on ? `<div class="rs-chips">${def.more(x, b).map(t => `<span>${t}</span>`).join('')}</div>` : ''}</li>`; }).join('')}</ul>${all.length > TOP ? `<button data-all="${key}">${ui.all[key] ? 'Show fewer' : `Show all ${all.length}`}</button>` : ''}` : `<p>Nothing under ${label.toLowerCase()} yet.</p>`}</section>`;
}
