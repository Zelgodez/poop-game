// Statistics: what one run adds up to, how runs are kept, and the Stats tab.
// Everything is stored per butt, so any figure can be shown for one butt or for all of them together.
import { PAPER } from './run-ledger.mjs';
import { BUTTS, WEAPONS, ENEMIES, BOSSES, STAGES, GOBLIN, byId } from './run-data.mjs';
import { SECRETS } from './run-lore.mjs';
import { MONSTERS } from './run-monsters.mjs';

const FOES = [...ENEMIES, ...BOSSES, ...SECRETS, ...MONSTERS, GOBLIN];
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
const HAZARDS = { lava: 'Lava', meteor: 'Falling rocks', dice: 'Falling dice', fire: 'Fire from below', sludge: 'Sludge', spark: 'Electric sparks', steam: 'Hot steam', cans: 'Flying drinks', suds: 'Suds', sack: 'Sacks of coins', payline: 'Live paylines', change: 'Giant coins', other: 'Unknown causes' };
const SUMS = ['runs', 'wins', 'full', 'deaths', 'time', 'kills', 'bosses', 'levels', 'dealt', 'taken', 'healed', 'crits', 'coins', 'snacks', 'dashes', 'supers', 'steps', 'deals', 'objects', 'jobs', 'monsters', 'shots', 'paper', 'farts', 'air', 'still', 'dirt', 'vinny', 'jackpots', 'poor', 'quit', 'flawless'], TOPS = ['best', 'top', 'level', 'hit', 'fart'];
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
    shots: total1(y.shots), paper: total1(y.shots, PAPER) * 12, farts: y.dash + total1(y.fired, ['cloud', 'skunk']), air: Math.round(y.air), still: y.stillKills, dirt: total1(y.fired, ['spray', 'skunk', 'corn']), vinny: y.vinny, jackpots: y.jackpots, poor: r.over && (!r.killer || typeof r.killer === 'string') ? 1 : 0, quit: endOf(r) === 'a' ? 1 : 0, flawless: y.flawless, brief: r.over && t > 0 ? t : 0, fart: y.got.cloud === undefined ? 0 : t - y.got.cloud });
  for (const m of y.marks) if (m.k === 'met') (b.foes[m.id] ||= { m: 0, d: 0 }).m++; for (const id in y.foes) (b.foes[id] ||= { m: 0, d: 0 }).d = Math.round(y.foes[id]);
  for (const id in y.by) { const q = y.by[id]; b.by[id] = { k: q.k, d: Math.round(q.d), n: 1 }; for (const k of ['b', 'ed', 'ek']) if (q[k]) b.by[id][k] = Math.round(q[k]); }
  for (const w of r.weapons) { const x = b.by[w.id] ||= { k: 0, d: 0, n: 1 }; x.e = w.evo ? 1 : 0; x.w = won; x.r = 1; x.g = y.got[w.id] || 0; x.t = Math.max(1, t - x.g); x.l = w.level; if (w.evo) x.et = Math.max(1, t - (y.evolved[w.id] ?? t)); }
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
const foe = id => { const f = byId(FOES, id); return f ? { name: f.name, icon: `foe:${id}` } : { name: HAZARDS[id] || id[0].toUpperCase() + id.slice(1), icon: 'skull' }; };
const source = id => byId(WEAPONS, id) || byId(SOURCES, id);
/** Each list: how to get its rows, and what it can be sorted by. */
const LISTS = {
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
function listHtml(key, b, s, ui, pic) {
  const def = LISTS[key], sort = def.by[ui.sort[key]] ? ui.sort[key] : Object.keys(def.by)[0], [label, show] = def.by[sort], all = def.rows(b, s).filter(x => x[sort] > 0).sort((p, q) => q[sort] - p[sort]), most = all[0]?.[sort] || 1, list = ui.all[key] ? all : all.slice(0, TOP), keys = Object.entries(def.by);
  return `<section class="rs-list"><h4>${def.title}</h4>${keys.length > 1 ? `<div class="rs-sort" role="group" aria-label="${def.title}, measured by">${keys.map(([k, [n]]) => `<button data-sort="${key}:${k}" aria-pressed="${k === sort}">${n}</button>`).join('')}</div>` : ''}${list.length ? `<ul>${list.map(x => { const id = `${key}:${x.id}`, on = ui.open === id; return `<li><button data-row="${id}" aria-expanded="${on}"><i>${pic(x.icon)}</i><span class="rs-name">${x.name}</span><b>${show(x[sort])}</b><span class="rs-line"><u style="width:${Math.max(1, x[sort] / most * 100)}%"></u></span></button>${on ? `<div class="rs-chips">${def.more(x, b).map(t => `<span>${t}</span>`).join('')}</div>` : ''}</li>`; }).join('')}</ul>${all.length > TOP ? `<button data-all="${key}">${ui.all[key] ? 'Show fewer' : `Show all ${all.length}`}</button>` : ''}` : `<p>Nothing under ${label.toLowerCase()} yet.</p>`}</section>`;
}
function runsHtml(log, ui, pic) {
  const list = log.slice(-30); if (list.length < 2) return ''; const max = Math.max(...list.map(l => l.t), 60), step = [1, 2, 5, 10, 15, 20, 30, 60].find(m => max / 60 / m <= 4) || 120, top = Math.ceil(max / 60 / step) * step, at = list[ui.run] ? +ui.run : list.length - 1, l = list[at];
  const ticks = []; for (let m = 0; m <= top; m += step) ticks.push(`<span style="bottom:${m / top * 100}%">${m}</span>`);
  return `<section class="rs-list"><h4>Your last ${list.length} runs, minutes survived</h4><p class="rs-pick">${pic(`butt:${l.b}`)} <b>${mins(l.t)}</b> ${byId(BUTTS, l.b).name}, ${byId(STAGES, l.s).name}, ${int(l.k)} kills${l.w ? ', won' : ''}${l.m ? l.m === 'daily' ? ', daily run' : ', boss rush' : ''}</p><div class="rs-plot"><div class="rs-ticks">${ticks.join('')}</div><div class="rs-cols">${list.map((x, i) => `<button data-run="${i}" aria-pressed="${i === at}" aria-label="${mins(x.t)}, ${byId(BUTTS, x.b).name}, ${byId(STAGES, x.s).name}${x.w ? ', won' : ''}"><u style="height:${Math.max(1, x.t / 60 / top * 100)}%">${x.w ? pic('star') : ''}</u></button>`).join('')}</div></div><p class="rs-note">Oldest on the left. ${pic('star')} marks a win. Tap a run to see it.</p></section>`;
}
export function statsHtml(save, ui, pic) {
  const s = save.stats, played = BUTTS.filter(b => s.butts[b.id]), who = s.butts[ui.butt] ? ui.butt : '', b = total(s, who), old = !who && save.runs > b.runs;
  // Totals kept before the detailed statistics existed still count in the headline figures.
  const runs = who ? b.runs : Math.max(b.runs, save.runs), wins = who ? b.wins : Math.max(b.wins, save.wins), kills = who ? b.kills : Math.max(b.kills, save.kills), best = who ? b.best : Math.max(b.best, save.best);
  if (!runs) return `<p>Nothing to count yet. Finish a run and it all shows up here.</p>`;
  const tile = (n, v, more = '') => `<div><small>${n}</small><b>${v}</b>${more ? `<small>${more}</small>` : ''}</div>`, most = (o, f = x => x) => Object.entries(o).sort((p, q) => f(q[1]) - f(p[1]))[0];
  const pet = most(s.butts, x => x.time), gun = most(Object.fromEntries(Object.entries(b.by).filter(([id]) => byId(WEAPONS, id))), x => x.d), bully = most(b.hurtBy), prey = most(b.kinds), home = most(b.stages, x => x.time);
  const fact = (label, info, note) => `<li><i>${pic(info.icon)}</i><div><small>${label}</small><b>${info.name}</b><small>${note}</small></div></li>`;
  return `<label class="rs-who">Show <select data-who><option value="">All butts</option>${played.map(x => `<option value="${x.id}" ${x.id === who ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>
    <div class="rs-tiles big">${tile('Enemies killed', short(kills), b.time ? `${(b.kills / b.time * 60).toFixed(1)} a minute` : '')}${tile('Best run', mins(best), b.runs ? `Average ${mins(b.time / b.runs)}` : '')}${tile('Time played', span(b.time))}${tile('Runs', int(runs), `${int(wins)} won, ${pct(wins, runs)}`)}</div>
    ${old ? `<p class="rs-note">${b.runs ? 'Your earlier runs count' : 'Your runs so far count'} in kills, best run, runs and wins. Everything else is counted from this update on.</p>` : ''}
    ${b.runs ? `<ul class="rs-facts">${pet && !who ? fact('Most played', { name: byId(BUTTS, pet[0]).name, icon: `butt:${pet[0]}` }, span(pet[1].time)) : ''}${gun ? fact('Best weapon', source(gun[0]), `${short(gun[1].d)} damage`) : ''}${prey ? fact('Favorite victim', foe(prey[0]), `${int(prey[1])} killed`) : ''}${bully ? fact('Your bully', foe(bully[0]), `${short(bully[1])} damage to you`) : ''}${home ? fact('Home stage', byId(STAGES, home[0]), span(home[1].time)) : ''}</ul>
    ${runsHtml(s.log.filter(l => !who || l.b === who), ui, pic)}${who ? '' : listHtml('butts', b, s, ui, pic)}${['attacks', 'kinds', 'harm', 'stages'].map(k => listHtml(k, b, s, ui, pic)).join('')}
    <h4>Everything else</h4><div class="rs-tiles">${[['Damage dealt', short(b.dealt)], ['Damage taken', short(b.taken)], ['Health recovered', short(b.healed)], ['Biggest hit', short(b.hit)], ['Critical hits', short(b.crits)], ['Most kills in a run', int(b.top)], ['Highest level', int(b.level)], ['Bosses beaten', int(b.bosses)], ['Monsters beaten', int(b.monsters)], ['Times wiped out', int(b.deaths)], ['Supers used', int(b.supers)], ['Dashes', int(b.dashes)], ['Distance waddled', b.steps >= 1000 ? (b.steps / 1000).toFixed(1) + ' km' : int(b.steps) + ' m'], ['Snacks eaten', int(b.snacks)], ['Coins earned', short(b.coins)], ['Deals taken', int(b.deals)], ['Stage objects used', int(b.objects)], ['Side jobs done', int(b.jobs)]].map(([n, v]) => tile(n, v)).join('')}</div>` : ''}`;
}
