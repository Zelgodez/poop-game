// What can be worn together, in which order it is painted, and where each thing sits when it has to share the space.
import { OUTFITS } from './run-lore.mjs';

/** One thing from each group at a time, except the extras, which stack as long as they do not hide each other. */
export const LOOKS = [['hat', 'Hats'], ['eyes', 'Eyes'], ['face', 'Around the mouth'], ['neck', 'Ties and chains'], ['cheek', 'On one cheek'], ['pants', 'Belts and bottoms'], ['back', 'On the back'], ['extra', 'Extras'], ['trail', 'Trails'], ['aura', 'Glows']];
const ORDER = ['aura', 'trail', 'seatmark', 'slime', 'back', 'pants', 'mirror', 'extra', 'cheek', 'neck', 'face', 'eyes', 'hat', 'mosaic'];
const byId = new Map(OUTFITS.map(o => [o.id, o])), rank = id => { const i = ORDER.indexOf(id); return i < 0 ? ORDER.indexOf(byId.get(id)?.slot ?? 'mosaic') : i; };
const fills = (id, slot) => { const o = byId.get(id); return !!o && (o.slot === slot || o.also === slot); };

/** Pairs that would hide each other even after making room. */
const CLASH = {
  undies: 'face mirror', champbelt: 'mirror tusks monocle errorbox saletag', mirror: 'reaperhood', slime: 'sheet sweatband',
  sweatband: 'eyes visor wig reaperhood', stucktp: 'goldtie powertie goldchain whistlecord errorbox', tusks: 'cheek', monocle: 'cheek', beard: 'neck', errorbox: 'goldtie powertie',
};
// Hats that reach down over a cheek, and things on a cheek that hang down over a mustache.
const DEEP = ['earmuffs', 'visor', 'reaperhood', 'hairclog', 'wig'], HANGS = ['saletag', 'fuzzydice', 'errorbox'];
const DEEP_SHAPES = ['bob', 'pharaoh', 'hood2', 'trapper', 'peak', 'cap3', 'curls', 'muffs'];
const pairs = Object.entries(CLASH).flatMap(([a, list]) => list.split(' ').map(b => [a, b]));
const hits = (rule, id) => rule === id || rule === byId.get(id)?.gear?.shape || fills(id, rule);
export function clashes(a, b) {
  const A = byId.get(a), B = byId.get(b); if (!A || !B || a === b) return false;
  for (const slot of [A.slot, A.also]) if (slot && slot !== 'extra' && fills(b, slot)) return true;
  return pairs.some(([x, y]) => (hits(x, a) && hits(y, b)) || (hits(x, b) && hits(y, a)));
}
/** Puts something on. Whatever does not go with it comes off. */
export function putOn(worn, id) { const off = worn.filter(w => clashes(w, id)); return { worn: [...worn.filter(w => w !== id && !off.includes(w)), id], off }; }
/** Only known things that go together: used on every save that is loaded. */
export const tidy = list => { const out = []; for (const id of Array.isArray(list) ? list : []) if (byId.has(id) && !out.includes(id) && !out.some(w => clashes(w, id))) out.push(id); return out; };
export const layered = worn => [...worn].sort((a, b) => rank(a) - rank(b));
/** Shift right, shift down (both in sprite widths) and size, given everything else that is worn. */
export function place(id, worn) {
  const o = byId.get(id), on = slot => worn.some(w => w !== id && fills(w, slot)); if (!o) return [0, 0, 1];
  if (o.slot === 'neck') return on('face') ? [0, .21, .68] : on('eyes') || on('cheek') ? [0, .19, .8] : on('hat') || on('back') ? [0, .07, .95] : [0, 0, 1];
  if (o.slot === 'cheek' && on('eyes')) return on('face') ? [.06, .17, .6] : [.035, .13, .75];
  if (o.slot === 'cheek' && worn.some(w => DEEP.includes(w) || DEEP_SHAPES.includes(byId.get(w)?.gear?.shape))) return [.02, .09, .8];
  if (HANGS.includes(id) && on('face')) return [.03, -.05, .7];
  if (o.slot === 'pants' && id === 'undies' && on('eyes')) return [0, .075, .86];
  if (id === 'receipt' && on('eyes')) return [-.02, .08, .8];
  return [0, 0, 1];
}
/** The bug eyes that come with the wings make way for a hat or other eyes. */
export const shows = (id, worn) => id !== 'wings' || !worn.some(w => fills(w, 'hat') || fills(w, 'eyes') || w === 'mirror');
