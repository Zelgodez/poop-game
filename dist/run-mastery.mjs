// What there is to know and to win on each stage: its tagline, its hazards in a few words, how hard it is, who feels at
// home there, the medals and the mastery objectives. Rules only; run-stages.mjs puts it on screen.
import { STAGES, BUTTS, ROSTER, slotsOf, monsterAt, byId } from './run-data.mjs';
import { turf } from './run-homes.mjs';
import { SECRETS } from './run-lore.mjs';
import { MONSTERS } from './run-monsters.mjs';
import { collection } from './run-drops.mjs';

/** line: under the name. hard: one to five. perils: [icon, a few words]. */
export const PLACES = {
  lab: { line: 'Ninety-nine percent sterile. Mind the rest.', hard: 1, perils: [['check', 'No floor hazards'], ['flask', 'Vats you can break']] },
  office: { line: 'Where the real decisions get made.', hard: 1, perils: [['check', 'No floor hazards'], ['briefcase', 'Tougher staff']] },
  locker: { line: 'Nobody has opened number 12 since spring.', hard: 2, perils: [['steam', 'Steam jets from the floor']] },
  porta: { line: 'Three days, two stages, one roll left.', hard: 2, perils: [['boot', 'Deep mud slows you'], ['foe:mudling', 'It slows enemies too']] },
  diner: { line: 'Health inspection pending since 1987.', hard: 3, perils: [['foe:fries', 'Slippery grease puddles'], ['foe:burger', 'Enemies also lose traction']] },
  store: { line: 'Clean-up on every aisle.', hard: 2, perils: [['milk', 'Spilled milk is slippery'], ['poopond', 'Pooponds buy odd offers']] },
  sewer: { line: 'Everything ends up here eventually.', hard: 3, perils: [['hazard', 'Sludge geysers']] },
  beach: { line: 'Sun, sand and one working stall.', hard: 3, perils: [['tornado', 'Gusts push everybody'], ['parasol', 'Shots drift in the wind']] },
  pool: { line: 'Please do not add to the water.', hard: 3, perils: [['drop', 'You drift in deep water'], ['floaty', 'Your floaty bumps enemies'], ['whistle', 'A whistle clears the pool']] },
  frozen: { line: 'The seat is exactly as cold as you think.', hard: 4, perils: [['ice', 'Ice under everybody'], ['tornado', 'Gusts push everybody']] },
  haunted: { line: 'Occupied. For three hundred years.', hard: 4, perils: [['candle', 'Dark beyond your candle']] },
  candy: { line: 'Smells like strawberries. Do not ask why.', hard: 3, perils: [['lolly', 'Sticky syrup slows you'], ['foe:gummy', 'It slows enemies too']] },
  craps: { line: 'The house always goes.', hard: 4, perils: [['dice', 'The table rolls: win or duck'], ['chip', 'Dice fall from above']] },
  space: { line: 'In space, everybody hears you flush.', hard: 4, perils: [['rocket', 'Low gravity: you slide'], ['meteor', 'Falling meteors']] },
  web: { line: 'One man\'s pixel is another man\'s butthole.', hard: 5, perils: [['monitor', 'Dropped connections'], ['bolt', 'Sparks from the floor']] },
  hell: { line: 'The hand dryer never stops.', hard: 5, perils: [['volcano', 'Lava burns you and them'], ['flame', 'Fire from the floor']] },
  commodus: { line: 'All roads lead to the men\'s room.', hard: 5, perils: [['seven', 'A giant slot spins for all'], ['bigcoin', 'A miss fires a payline'], ['clock', 'Twice as long: 29 minutes']] },
};

// ---- Medals --------------------------------------------------------------------
const five = t => Math.max(300, Math.round(t / 300) * 300);
/** Bronze and silver come at a third and two thirds of the way to the win, to the nearest five minutes. */
export const marks = x => { const end = slotsOf(x).at(-1).at; return { bronze: five(end / 3), silver: five(end * 2 / 3), gold: end, diamond: monsterAt(x) }; };
export const MEDALS = [['bronze', 'Bronze'], ['silver', 'Silver'], ['gold', 'Gold'], ['diamond', 'Diamond'], ['crown', 'Porcelain Crown']];
const mins = t => `${Math.round(t / 60)} minutes`;
export const beastOf = x => MONSTERS.find(m => m.stage === x.id), secretOf = x => SECRETS.find(s => s.stage === x.id), finalOf = x => x.bosses.at(-1);
const blank = () => ({ butts: [], fast: false, clean: false });
const recordOf = (save, x) => save.mastery?.[x.id] || blank();
/** Every butt that has won here. Older saves only have it in their statistics. */
export const winners = (save, x) => BUTTS.filter(b => recordOf(save, x).butts.includes(b.id) || (save.stats?.butts?.[b.id]?.stages?.[x.id]?.wins || 0) > 0).map(b => b.id);
export const victories = (save, x) => Math.max(Object.values(save.stats?.butts || {}).reduce((n, b) => n + (b.stages?.[x.id]?.wins || 0), 0), save.cleared[x.id] === undefined ? 0 : 1);
export const wardrobe = x => x.bosses.flatMap(id => collection(id));
/** What the Porcelain Crown asks for: [{ id, text, have, of, done }]. */
export function objectives(save, x) {
  const r = recordOf(save, x), won = winners(save, x), known = ROSTER.filter(b => won.includes(b.id)).length, home = turf(x).map(h => h.butt.id), items = wardrobe(x), have = items.filter(o => save.outfits.includes(o.id)).length, one = (id, text, ok) => ({ id, text, have: ok ? 1 : 0, of: 1, done: !!ok });
  return [
    one('fast', 'Win without picking up or eating anything that heals', r.fast), one('clean', 'Win without the final boss hurting you', r.clean), one('secret', 'Defeat the secret boss', save.secrets.includes(secretOf(x)?.id)),
    ...(home.length ? [one('home', 'Win with a Home Turf butt', home.some(id => won.includes(id)))] : []),
    { id: 'wardrobe', text: 'Collect everything the bosses drop', have, of: items.length, done: have >= items.length }, { id: 'all', text: 'Win with every butt', have: known, of: ROSTER.length, done: known >= ROSTER.length },
  ];
}
/** The five medals of a stage: [{ id, name, need, done }]. */
export function medals(save, x) {
  const m = marks(x), best = save.reached[x.id] || 0, won = save.cleared[x.id] !== undefined, done = { bronze: won || best >= m.bronze, silver: won || best >= m.silver, gold: won, diamond: save.monsters.includes(beastOf(x)?.id), crown: objectives(save, x).every(o => o.done) };
  const need = { bronze: `Survive ${mins(m.bronze)}`, silver: `Survive ${mins(m.silver)}`, gold: 'Defeat the final boss', diamond: 'Defeat the overtime monster', crown: 'Finish every mastery objective' };
  return MEDALS.map(([id, name]) => ({ id, name, need: need[id], done: !!done[id] }));
}
export const mastered = (save, x) => medals(save, x).every(m => m.done);
/** Have you met this one? The places in the lineup stay dark until you have. */
export const discovered = (save, x, id) => !!(save.met?.includes(id) || save.trophies?.[id] || save.seen?.[id] || (save.reached[x.id] || 0) >= slotsOf(x)[x.bosses.indexOf(id)]?.at);

/** Writes down what a win proved. run.tally.win is filled in at the moment the final boss falls. */
export function master(save, run, now = 0) {
  const w = run.tally.win; if (!w || run.test || run.mode) return; const r = save.mastery[run.stage.id] ||= blank();
  if (!r.butts.includes(run.butt.id)) r.butts.push(run.butt.id); r.fast ||= !w.fed; r.clean ||= !w.hurt; if (!run.stamped) { run.stamped = true; save.lastWin = { stage: run.stage.id, at: now, seen: false }; }
}
const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, known = l => [...new Set(Array.isArray(l) ? l : [])].filter(id => byId(STAGES, id));
export const loadMastery = x => Object.fromEntries(Object.entries(obj(x)).filter(([id, r]) => byId(STAGES, id) && obj(r) === r).map(([id, r]) => [id, { butts: (Array.isArray(r.butts) ? r.butts : []).filter((b, i, l) => byId(BUTTS, b) && l.indexOf(b) === i), fast: r.fast === true, clean: r.clean === true }]));
export const loadPlaces = known;
export const loadLast = x => byId(STAGES, obj(x).stage) ? { stage: x.stage, at: Number.isFinite(x.at) ? x.at : 0, seen: x.seen === true } : null;
export const loadTimes = x => Object.fromEntries(Object.entries(obj(x)).filter(([id, t]) => byId(STAGES, id) && Number.isFinite(t) && t > 0).map(([id, t]) => [id, Math.floor(t)]));

// ---- Filters -----------------------------------------------------------------------
/** How far the next medal is: { name, id, text, part }. Nothing once every one of them is yours. */
export function nextMedal(save, x) { const m = medals(save, x).find(q => !q.done); if (!m) return null; const best = save.reached[x.id] || 0, at = marks(x)[m.id], t = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; if (m.id === 'crown') { const l = objectives(save, x), n = l.filter(o => o.done).length; return { ...m, text: `${n} of ${l.length} objectives`, part: n / l.length }; } return { ...m, text: `${t(Math.min(best, at))} of ${t(at)}`, part: Math.min(1, best / at) }; }
export const HARD = ['', 'Comfortable', 'Mild Discomfort', 'Trouble Brewing', 'Emergency', 'Catastrophic'];
/** How long a run is, in this mode. */
export const lasts = (x, mode, rush = 10) => mode === 'endless' ? 'Unlimited' : mode === 'rush' ? `${rush} bosses` : `${Math.round(slotsOf(x).at(-1).at / 60)} min`;
/** Stages worth playing next, and why: [{ x, why }]. links: what your tracked goals point at, such as 'stage:hell'. */
export function suggested(save, open, haunts = [], links = []) {
  const out = [], add = (x, why) => { if (x && open(x) && !out.some(o => o.x === x)) out.push({ x, why }); };
  for (const id of haunts) add(byId(STAGES, id), 'Bounty here'); for (const l of links) add(byId(STAGES, l.replace('stage:', '')), 'Tracked goal here'); if (!out.length) add(STAGES.find(x => open(x) && save.cleared[x.id] === undefined), 'Beat this next'); return out.slice(0, 4);
}
export const FILTERS = [['all', 'All'], ['fav', 'Favorites'], ['unbeaten', 'Unbeaten'], ['unlocked', 'Unlocked'], ['unmastered', 'Unmastered'], ['home', 'Home Turf'], ['recent', 'Recently Played'], ['pick', 'Recommended']];
export const passes = (filter, save, x, open) => filter === 'recent' ? save.recent.includes(x.id) : filter === 'fav' ? save.favs.includes(x.id) : filter === 'unbeaten' ? save.cleared[x.id] === undefined : filter === 'unlocked' ? open : filter === 'unmastered' ? !mastered(save, x) : filter === 'home' ? turf(x).some(h => h.butt.id === save.butt) : true;
export const MODES = [['standard', 'Standard', 'flag'], ['daily', 'Daily Run', 'calendar'], ['rush', 'Boss Rush', 'skull'], ['endless', 'Endless', 'hourglass'], ['sandbox', 'Sandbox', 'flask']];
