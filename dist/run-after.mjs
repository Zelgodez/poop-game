// What a finished run leaves behind: its report, the discoveries, ranks and medals, and what is new behind each tab.
// It can run several times for one run (a win, then carrying on), so everything here replaces or adds only the difference.
import { goalPin, medalPin } from './run-pins.mjs';
import { drill, RANKS } from './run-classes.mjs';
import { medals } from './run-mastery.mjs';
import { attempt, tierOf } from './run-goals.mjs';
import { STAGES, WEAPONS, byId } from './run-data.mjs';
import { itemName } from './run-crapendium.mjs';
import { OUTFITS } from './run-lore.mjs';
import { endOf } from './run-stats.mjs';
import { TITLES, gold } from './run-dump.mjs';
import { tell, MAX_REPORTS } from './run-save.mjs';

/** How a run starts: what there was before it, to tell what is new afterwards. */
export const before = (save, run) => { run.was = { medals: Object.fromEntries(medals(save, run.stage).map(m => [m.id, m.done])), bosses: new Set(Object.keys(save.metAt)), beaten: new Set(Object.keys(save.trophies).filter(id => save.trophies[id].n)), facts: new Set(save.facts), deals: 0 }; run.gains = { ranks: [], items: [], medals: [], mets: [], downs: [], facts: [] }; };
export function report(run, { title = '', goals = [], loot = [], worn = [] } = {}) {
  const y = run.tally; return { b: run.butt.id, s: run.stage.id, m: run.mode || (run.marathon ? 'endless' : ''), o: endOf(run), killer: run.over ? run.killer?.id || (typeof run.killer === 'string' ? run.killer : '') || 'other' : '', title, n: run.number || 0, at: run.began || 0, t: Math.floor(run.t), level: run.level, kills: run.kills, bosses: run.bossKills, dealt: Math.round(y.dealt), taken: Math.round(run.damageTaken), healed: Math.round(y.healed), coins: run.payout(), supers: y.supers, heat: run.heat || 0, dashes: y.dash, food: y.food,
    weapons: run.weapons.map(w => ({ id: w.id, l: w.level, e: w.evo ? 1 : 0, d: Math.round(y.by[w.id]?.d || 0), k: y.by[w.id]?.k || 0, g: y.got[w.id] || 0 })).sort((a, b) => b.d - a.d), items: run.passives.map(p => ({ id: p.id, l: p.level })), deals: [...run.deals].slice(0, 60), marks: y.marks.map(m => ({ ...m })), goals: goals.map(g => g.id), loot: loot.map(o => o.id), worn: [...worn] };
}
export function aftermath(save, run, o, now = Date.now()) {
  if (run.test || run.dojo) return run.gains; const g = run.gains, was = run.was, add = (l, v) => { for (const x of v) if (!l.includes(x)) l.push(x); };
  const r = report(run, o); save.reports = [...save.reports.filter(q => !(q.n === r.n && q.at === r.at)), r].slice(-MAX_REPORTS);
  for (const id of run.deals.slice(was.deals)) save.deals[id] = (save.deals[id] || 0) + 1; was.deals = run.deals.length;
  for (const m of run.tally.marks) if (m.k === 'met') { save.metAt[m.id] = Math.max(save.metAt[m.id] || 0, (run.began || now) + m.t * 1000); if (!was.bosses.has(m.id)) add(g.mets, [m.id]); }
  add(g.downs, Object.keys(save.trophies).filter(id => save.trophies[id].n && !was.beaten.has(id)));
  add(save.facts, [...(run.metAll || []), ...run.passives.map(p => 'item:' + p.id)]); add(g.facts, save.facts.filter(f => !was.facts.has(f)));
  const up = drill(save, run); add(g.ranks, up.ranks.map(q => q.id)); add(g.items, up.items); attempt(save, run);
  add(g.medals, medals(save, run.stage).filter(m => m.done && !was.medals[m.id]).map(m => m.id));
  if (g.ranks.length) tell(save, 'butts', run.butt.id); tell(save, 'looks', [...g.items, ...o.loot.map(q => q.id)]); tell(save, 'goals', o.goals.map(q => q.id)); tell(save, 'crap', [...g.mets, ...g.downs]);
  tell(save, 'book', [...g.facts, ...Object.keys(run.tally.evolved).filter(id => !Object.values(save.stats.butts).some(b => (b.by[id]?.e || 0) > 1)).map(id => 'evo:' + id)]); return g;
}
/** The moments worth a small show, biggest last. Each: { art, name, title, line, kind }. */
export function moments(save, run, o) {
  const g = run.gains, out = []; if (!g) return out; const legend = ['veteran', 'expert', 'master', 'legend'];
  for (const q of o.goals.filter(q => tierOf(q) >= 3).slice(0, 2)) out.push({ kind: 'cup', art: goalPin(q, true), title: 'Achievement unlocked', name: q.name, line: q.text });
  for (const id of g.ranks.filter(id => legend.includes(id)).slice(-1)) { const r = byId(RANKS, id); out.push({ kind: 'medal', art: medalPin(r.medal, true, `butt:${run.butt.id}`), title: `${run.butt.name} mastery`, name: r.name, line: r.reward }); }
  for (const id of g.medals.slice(-1)) { const m = medals(save, run.stage).find(q => q.id === id); out.push({ kind: id === 'crown' ? 'crown' : 'medal', art: medalPin(id, true, run.stage.icon), title: run.stage.name, name: id === 'crown' ? 'The Porcelain Crown' : `${m.name} medal`, line: m.need }); }
  if (g.tapes?.length && gold(save, run.stage.id)) out.push({ kind: 'crown', art: 'goldvinyl', title: 'Gold record', name: TITLES[run.stage.id], line: `Every arrangement of ${run.stage.name}. It hangs above the jukebox now.` });
  for (const f of o.loot.filter(q => q.id.endsWith('_aura')).slice(0, 2)) out.push({ kind: 'frame', fit: f.id, title: 'Collection complete', name: itemName(byId(OUTFITS, f.id) || f), line: 'Everything it owned is yours now.' });
  for (const id of (g.arms || []).slice(0, 3)) { const w = byId(WEAPONS, id); out.push({ kind: 'cup', art: w.icon, title: 'New weapon', name: w.name, line: `${w.text} It can turn up in any run from now on.` }); }
  for (const b of o.met) out.push({ kind: 'butt', butt: b.id, title: 'Secret butt found', name: b.name, line: b.line || 'It was here all along.' }); return out;
}
export const stageOf = id => byId(STAGES, id);
