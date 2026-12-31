// What bosses leave behind, and what the lobby remembers about each: save.trophies[boss] = { n, best, deaths, miss, dare, rare }.
//   n     times beaten            best  fastest win in tenths of a second, 0 for none
//   deaths times it got you       miss  wins in a row without a new drop
//   dare  the secret challenge is done    rare  a rare variant was beaten
import { OUTFITS } from './run-lore.mjs';
export const CHANCE = .6, MERCY = 2, BOUNTY_PAY = 40, WHOLE_PAY = 150, SPARE_PAY = 25;
/** What a boss can drop, signature first. The glow for a complete collection is not among them. */
const lists = new Map(); for (const o of OUTFITS) if (o.boss && !o.whole) lists.set(o.boss, [...(lists.get(o.boss) || []), o]);
const glows = new Map(OUTFITS.filter(o => o.whole).map(o => [o.boss, o]));
export const collection = id => lists.get(id) || [], glowOf = id => glows.get(id);
export const progress = (save, id) => { const all = collection(id), have = all.filter(o => save.outfits.includes(o.id)).length; return { have, of: all.length, whole: all.length > 0 && have === all.length }; };
export const trophy = (save, id) => save.trophies[id] ||= { n: 0, best: 0, deaths: 0, miss: 0, dare: false, rare: false, run: 0, streak: 0, clean: 0 };
const count = (v, top = 1e6) => Number.isFinite(v) && v > 0 ? Math.min(top, Math.floor(v)) : 0;
/** Reads trophies from a save, keeping only what makes sense. */
export function loadTrophies(x) { const out = {}; if (x && typeof x === 'object') for (const id of lists.keys()) { const q = Object.hasOwn(x, id) && x[id]; if (q && typeof q === 'object') out[id] = { n: count(q.n), best: count(q.best), deaths: count(q.deaths), miss: count(q.miss, MERCY), dare: q.dare === true, rare: q.rare === true, run: count(q.run), streak: count(q.streak), clean: count(q.clean) }; } return out; }
export const loadBounty = id => typeof id === 'string' && lists.has(id) ? id : '';

/**
 * A boss is beaten. Adds what it drops to the save and says what that was: { items, whole, coins, first, dare, bounty }.
 * The first win always gives its signature piece and the second another one; after that 60%, and never three misses in a row.
 */
export function award(save, id, { rng = Math.random, time = 0, twice = false, sure = false, rare = false, dare = false, darePay = 60, clean = false } = {}) {
  const T = trophy(save, id), bounty = save.bounty === id, left = () => collection(id).filter(o => !save.outfits.includes(o.id)), out = { items: [], whole: null, coins: 0, dare: false, bounty };
  T.n++; T.run = (T.run || 0) + 1; T.streak = Math.max(T.streak || 0, T.run); if (clean) T.clean = (T.clean || 0) + 1; if (time > 0) { const q = Math.max(1, Math.round(time * 10)); T.best = T.best ? Math.min(T.best, q) : q; } if (rare) T.rare = true; if (dare && !T.dare) { T.dare = out.dare = true; out.coins += darePay; } if (bounty) out.coins += BOUNTY_PAY;
  if (!left().length) { out.coins += SPARE_PAY; T.miss = 0; }
  else if (T.n <= 2 || bounty || sure || twice || T.miss >= MERCY || rng() < CHANCE) { T.miss = 0; for (let i = 0; i < (twice ? 2 : 1); i++) { const list = left(); if (!list.length) break; const o = T.n === 1 || list.length === 1 ? list[0] : list[Math.min(list.length - 1, Math.floor(rng() * list.length))]; save.outfits.push(o.id); out.items.push(o); } }
  else T.miss++;
  const glow = glowOf(id); if (glow && !left().length && !save.outfits.includes(glow.id)) { save.outfits.push(glow.id); out.whole = glow; out.coins += WHOLE_PAY; if (bounty) save.bounty = ''; }
  save.coins += out.coins; return out;
}
