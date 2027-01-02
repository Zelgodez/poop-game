// The newer parts of the save, in one place: what each field is, and how to read it back without trusting it.
// Everything here is optional. A save from any earlier version loads with these empty and loses nothing.
import { BUTTS, STAGES, WEAPONS, PASSIVES, DEALS, PERMS, BOSSES, byId } from './run-data.mjs';
import { OUTFITS, SECRETS } from './run-lore.mjs';
import { MONSTERS } from './run-monsters.mjs';
import { LOOKS, tidy } from './run-looks.mjs';
import { loadRanks } from './run-classes.mjs';
import { newDump, loadDump } from './run-dump.mjs';
import { newArms, loadArms } from './run-arms.mjs';

export const MAX_LOOKS = 24, MAX_REPORTS = 30, MAX_BUILDS = 12, TRACKED = 3;
export const NEWS = ['butts', 'looks', 'stages', 'goals', 'crap', 'book', 'dump'];
export const extras = () => ({
  favButts: [], ranks: {}, recent: [],        // butts: favorites, mastery; stages played last, newest first
  locks: [], trackSet: '',                    // wardrobe: slots the dice may not touch, the collection you follow
  tracked: [],                                // up to three goals to keep an eye on
  pins: [], spent: { perms: 0, butts: 0, fits: 0, vanity: 0 }, vanity: [], frame: '', theme: '', // upgrades: pinned, what coins went on, showing off
  favBosses: [], metAt: {}, deals: {},        // bosses you like, when you last met each, how often you took each deal
  facts: [], tries: {}, // 'item:fiber', 'event:rush': what you have come across, for the Guide
  live: null,                                 // what the latest run has been paid so far, so that one picked up again is never paid twice
  dump: newDump(),                            // the Audio Dump: tracks collected, favorites, mixes, the menu tune
  arms: newArms(),                            // weapons found, and how far along the others are
  warned: [],                                 // whose introduction you have seen to the end: from then on it can be skipped
  mode: 'standard',                           // what kind of run the setup is for
  reports: [], builds: [], plan: '',          // detailed runs, planned builds, the plan in use
  news: Object.fromEntries(NEWS.map(k => [k, []])), // what is new behind each tab
});
const obj = v => v && typeof v === 'object' && !Array.isArray(v), num = v => Number.isFinite(v) && v > 0 ? v : 0, text = (v, n) => typeof v === 'string' ? v.replace(/[<>&"]/g, '').slice(0, n) : '';
const known = (list, all, most = 999) => [...new Set(Array.isArray(list) ? list : [])].filter(id => typeof id === 'string' && byId(all, id)).slice(0, most), everyBoss = [...BOSSES, ...SECRETS, ...MONSTERS];
/** Looks used to be plain lists of things to wear. Now each has a name, may be a favorite and may belong to one butt. */
export const loadLooks = x => (Array.isArray(x) ? x : []).map((l, i) => Array.isArray(l) ? { name: `Look ${i + 1}`, items: tidy(l), fav: false, butt: '' } : obj(l) ? { name: text(l.name, 28) || `Look ${i + 1}`, items: tidy(l.items), fav: l.fav === true, butt: byId(BUTTS, l.butt) ? l.butt : '' } : null).filter(l => l?.items.length).slice(0, MAX_LOOKS);
const flat = (v, ok = () => true) => Object.fromEntries(Object.entries(obj(v) ? v : {}).filter(([k, n]) => ok(k) && num(n)).map(([k, n]) => [k, num(n)]));
export const loadBuild = b => obj(b) ? { id: text(b.id, 24) || 'b' + Math.floor(Math.random() * 1e9), name: text(b.name, 28) || 'Untitled Mess', butt: byId(BUTTS, b.butt) ? b.butt : 'classic', stage: byId(STAGES, b.stage) ? b.stage : 'lab', weapons: known(b.weapons, WEAPONS, 6), items: known(b.items, PASSIVES, 6) } : null;
function loadReport(r) {
  if (!obj(r) || !byId(BUTTS, r.b) || !byId(STAGES, r.s)) return null; const rows = (l, all, keys) => (Array.isArray(l) ? l : []).filter(q => obj(q) && byId(all, q.id)).slice(0, 8).map(q => ({ id: q.id, ...Object.fromEntries(keys.map(k => [k, num(q[k])])) }));
  return { b: r.b, s: r.s, m: text(r.m, 8), o: text(r.o, 1), killer: text(r.killer, 30), title: text(r.title, 60), ...Object.fromEntries(['n', 'at', 't', 'level', 'kills', 'bosses', 'dealt', 'taken', 'healed', 'coins', 'supers', 'heat', 'dashes', 'food'].map(k => [k, num(r[k])])),
    weapons: rows(r.weapons, WEAPONS, ['l', 'e', 'd', 'k', 'g']), items: rows(r.items, PASSIVES, ['l']), deals: (Array.isArray(r.deals) ? r.deals : []).filter(id => byId(DEALS, id)).slice(0, 60), marks: (Array.isArray(r.marks) ? r.marks : []).filter(obj).slice(0, 90).map(q => ({ t: num(q.t), k: text(q.k, 4), id: text(q.id, 30) })), goals: (Array.isArray(r.goals) ? r.goals : []).map(g => text(g, 40)).slice(0, 60), loot: known(r.loot, OUTFITS, 60), worn: tidy(r.worn) };
}
const loadLive = l => obj(l) && text(l.id, 24) ? { id: text(l.id, 24), paid: num(l.paid), kills: num(l.kills), won: l.won === true, over: l.over === true } : null;
/** The oldest fields: plain numbers, and which butt and stage are picked. */
export const loadBasics = x => ({ ...Object.fromEntries(['coins', 'best', 'kills', 'runs', 'wins', 'heat'].map(k => [k, num(x[k])])), butt: byId(BUTTS, x.butt) ? x.butt : 'classic', stage: byId(STAGES, x.stage) ? x.stage : 'lab' });
/** Saves from before this was kept: whoever you have met or beaten counts as introduced. */
const loadWarned = x => [...new Set(Array.isArray(x.warned) ? x.warned : [...(Array.isArray(x.met) ? x.met : []), ...Object.keys(obj(x.metAt) ? x.metAt : {}), ...Object.keys(obj(x.trophies) ? x.trophies : {}), ...Object.values(obj(x.stats) && obj(x.stats.butts) ? x.stats.butts : {}).flatMap(b => Object.keys(obj(b?.kinds) ? b.kinds : {}))])].filter(id => typeof id === 'string').map(id => text(id, 30)).slice(0, 600);
/** Reads all of the above from a save. */
export function loadExtras(x, goals = []) {
  const e = extras(); if (!obj(x)) return e; const s = obj(x.spent) ? x.spent : {}, n = obj(x.news) ? x.news : {}, words = (l, most) => [...new Set(Array.isArray(l) ? l : [])].filter(v => typeof v === 'string').map(v => text(v, 40)).slice(0, most);
  return { mode: ['standard', 'daily', 'rush', 'endless', 'sandbox'].includes(x.mode) ? x.mode : 'standard', arms: loadArms(x), warned: loadWarned(x), live: loadLive(x.live), dump: loadDump(x.dump), favButts: known(x.favButts, BUTTS), ranks: loadRanks(x.ranks), recent: known(x.recent, STAGES, 5), locks: [...new Set(Array.isArray(x.locks) ? x.locks : [])].filter(k => LOOKS.some(([id]) => id === k)), trackSet: byId(everyBoss, x.trackSet) ? x.trackSet : '',
    tracked: known(x.tracked, goals, TRACKED), pins: known(x.pins, PERMS), spent: { perms: num(s.perms), butts: num(s.butts), fits: num(s.fits), vanity: num(s.vanity) }, vanity: words(x.vanity, 60), frame: text(x.frame, 20), theme: text(x.theme, 20),
    favBosses: known(x.favBosses, everyBoss), metAt: flat(x.metAt, k => byId(everyBoss, k)), deals: flat(x.deals, k => byId(DEALS, k)), reports: (Array.isArray(x.reports) ? x.reports : []).slice(-MAX_REPORTS).map(loadReport).filter(Boolean), facts: words(x.facts, 400), tries: flat(x.tries, k => byId(goals, k)), builds: (Array.isArray(x.builds) ? x.builds : []).map(loadBuild).filter(Boolean).slice(0, MAX_BUILDS), plan: text(x.plan, 24), news: Object.fromEntries(NEWS.map(k => [k, words(n[k], 200)])) };
}
/** Something new to look at behind a tab. */
export function tell(save, tab, ids) { for (const id of [].concat(ids)) if (!save.news[tab].includes(id)) save.news[tab].push(id); if (save.news[tab].length > 200) save.news[tab].splice(0, save.news[tab].length - 200); }
export const told = (save, tab, id) => { const l = save.news[tab], i = l.indexOf(id); if (i < 0) return false; l.splice(i, 1); return true; };
