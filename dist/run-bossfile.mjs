// What the Crapendium knows: how far you are with each boss, how its attacks work, how you two get along, and the bounty board.
// How to read an attack is worked out from the attack itself (run-fights.mjs), so the advice is always about what really happens.
import { STAGES, AILMENTS, monsterAt, byId } from './run-data.mjs';
import { SECRETS } from './run-lore.mjs';
import { collection, glowOf, progress } from './run-drops.mjs';
import { FIGHTS } from './run-fights.mjs';
import { fileOf, DARES } from './run-dossier.mjs';
import { phaseName } from './run-boss.mjs';
import { EVERY, homes, knows, itemName } from './run-crapendium.mjs';

const isSecret = d => SECRETS.includes(d);
/** Where a boss can turn up: [{ stage, at }]. Secret ones have no time, monsters come after the win. */
export const places = d => d.monster || isSecret(d) ? [{ stage: byId(STAGES, d.stage), at: d.monster ? monsterAt(byId(STAGES, d.stage)) : 0 }] : homes(d.id);
export const tally = (save, id) => { const o = { met: 0, n: save.trophies[id]?.n || 0, deaths: save.trophies[id]?.deaths || 0, dealt: 0, taken: 0 }; let n = 0, k = 0; for (const b of Object.values(save.stats.butts)) { o.met += b.foes?.[id]?.m || 0; o.dealt += b.foes?.[id]?.d || 0; o.taken += b.hurtBy?.[id] || 0; n += b.kinds?.[id] || 0; k += b.killedBy?.[id] || 0; } o.n = Math.max(o.n, n); o.deaths = Math.max(o.deaths, k); o.met = Math.max(o.met, o.n + o.deaths); return o; };
/** Have you met? Older saves did not write it down, so having been there at the right time counts. */
export function met(save, d) { if (d.monster || isSecret(d)) return knows(save, d) || tally(save, d.id).n > 0; if (save.met.includes(d.id) || save.metAt[d.id] || save.seen[d.id] > 1) return true; if (tally(save, d.id).met) return true; return places(d).some(h => (save.reached[h.stage.id] || 0) >= h.at); }
/** '' unknown, met, beaten, near (one or two pieces left), whole, master (whole set and the secret challenge). */
export function standing(save, d) { const p = progress(save, d.id), T = save.trophies[d.id] || {}, n = tally(save, d.id).n; if (p.whole) return T.dare || !DARES[fileOf(d.id).dare] ? 'master' : 'whole'; if (!met(save, d)) return ''; if (n && p.of - p.have <= 2 && p.have) return 'near'; return n ? 'beaten' : 'met'; }
export const LEVELS = ['Unpleasant', 'Concerning', 'Severe', 'Dire', 'Catastrophic', 'Classified', 'Biblical'];
export const danger = d => d.monster ? 6 : isSecret(d) ? 5 : Math.max(0, ...homes(d.id).map(h => h.late));

// ---- How to read an attack ------------------------------------------------------------------
/** One line of trouble, one line of advice for each building block of an attack. Biggest worries first. */
const READ = {
  flood: ['the whole floor except a few marked spots', 'Run to a marked spot as soon as it shows'], beam: ['a beam that turns slowly', 'Walk the same way round as the beam and stay ahead of it'], tide: ['a wall that rolls across the room', 'The hole in the wall is marked. Line up with it early'],
  arm: ['a sweep all the way round', 'Stay close in or far out, wherever the arm has its gap, or get behind the swing'], rows: ['lanes side by side, one of them free', 'Find the empty lane, then stand still'], cone: ['a wide swing in front', 'Get behind it. It cannot turn halfway'], dash: ['a charge down a marked lane', 'Step sideways, never straight back'],
  spiral: ['streams of shots that turn', 'Each stream has a tooth missing. Slip through there'], wave: ['a ring that rolls outwards', 'The ring has one gap, and it is marked before it starts'], orbit: ['things circling it and drifting out', 'One place in the circle is empty. Move round with it'], roll: ['something heavy that rolls and bounces', 'Watch where it comes back from'],
  rain: ['falling things, each spot marked first', 'Keep walking one way. They land where you were'], hop: ['a jump on top of you', 'Leave the marked circle and hit it when it lands'], lane: ['strips on the floor that go off', 'Step off the strip. The next one starts where you stand now'], fan: ['a spread of shots', 'Step to the side, or through the widest gap'],
  pull: ['being dragged in', 'Walk away before it starts, and save your dash'], push: ['being pushed away', 'Do not stand with your back to a wall'], blink: ['stepping out next to you', 'A sign marks where it comes out. Be elsewhere'], fakes: ['copies of itself', 'Only one of them has a health bar'], adds: ['helpers', 'Clear the helpers while it catches its breath'], dark: ['the lights going out', 'Remember where things were'], suck: ['eating what lies around to heal', 'Pick things up before it does, or hit it while it eats'], patch: ['something on the floor', ''], guard: ['blocking', 'Shots bounce off for a moment. Save your super'],
}, ORDER = Object.keys(READ), ALIAS = { lanes: 'lane', dashes: 'dash', fans: 'fan' };
const CUE = { rush: 'It scrapes a foot and leans forward.', sweep: 'It swings back with its whole body.', throw: 'It winds an arm up behind itself.', spin: 'It starts to turn on the spot.', point: 'It stops and points straight at you.', slam: 'It rises up tall before it comes down.', jump: 'It squats low.', blow: 'It takes a deep breath and swells.', call: 'It throws its head back and shouts.', inhale: 'It opens up and everything drifts towards it.', guard: 'It covers itself.' };
const FLOOR = { slick: 'It leaves the floor slippery', stink: 'It leaves a stink that hurts', fire: 'It leaves the floor burning', lag: 'It leaves spots where your weapons slow down' };
const cap = s => s[0].toUpperCase() + s.slice(1), read = new Map();
/** Runs an attack against a notebook instead of a room, and writes down what it is made of. */
function parts(id, phase) {
  const key = id + phase; if (read.has(key)) return read.get(key); const out = { used: new Set(), floor: new Set(), rest: false }, note = (k, a) => { const o = a.find(q => q && typeof q === 'object'); if (o?.trail) out.floor.add(o.trail); if (o?.after) out.floor.add(o.after); };
  const f = new Proxy({ way: 1, e: { r: 40, x: 0, y: 0 }, r: {}, p: {}, beats: [], rnd: (a, b) => (a + b) / 2, aim: () => 0 }, { get: (t, k) => k in t ? t[k] : typeof k !== 'string' ? undefined : (...a) => { const v = ALIAS[k] || k; if (v === 'rest') out.rest = true; if (v === 'patch') out.floor.add(a[1]); if (READ[v]) out.used.add(v); note(v, a); if (k === 'dashes' || k === 'fans') { const o = a[3]; note(v, [typeof o === 'function' ? o(0) : o]); } return 0; } });
  FIGHTS[id].m[phase - 1][2](f); read.set(key, out); return out;
}
/** { name, danger, warning, counter, chance, floor } for one phase of one boss. */
export function tactics(d, phase) {
  const [name, cue] = FIGHTS[d.id].m[phase - 1], q = parts(d.id, phase), used = ORDER.filter(k => q.used.has(k)), main = used.filter(k => k !== 'patch').slice(0, 2), [icon, limb] = FIGHTS[d.id].limb, ail = d.ail && byId(AILMENTS, d.ail);
  return { name, cue, used, danger: cap((main.length ? main : ['patch']).map(k => READ[k][0]).join(', and ')) + '.', warning: CUE[cue] || 'It stops and takes aim.', counter: main.map(k => READ[k][1]).filter(Boolean).map(t => t + '.').join(' ') || 'Stay off the marked floor.', limb: phase === 2 ? { icon, name: limb } : null, floor: [...q.floor].map(k => FLOOR[k]).filter(Boolean).join('. '), ail,
    chance: q.used.has('hop') ? 'It needs a moment to get up after landing.' : q.rest ? 'It is out of breath afterwards, with everything hanging out.' : 'It cannot do anything else until the attack is over.' };
}
export const SPAN = [[100, 70], [70, 40], [40, 15], [15, 0]];
const titled = s => s.replace(/(^|\s)([a-z])(?=(\S*))/g, (m, a, b, rest, at) => at && /^(a|an|the|of|on|in|to|for|and|at|it|is|with|off)$/.test(b + rest.slice(1)) ? m : a + b.toUpperCase());
export const phaseTitle = (d, i) => i === 1 ? 'Fresh' : titled(phaseName(d, i));

// ---- You and it ---------------------------------------------------------------------------------
/** What the two of you are to each other: [label, why]. */
export function relation(save, d) {
  const t = tally(save, d.id), p = progress(save, d.id); if (t.n >= 100) return ['Restraining Order', 'You have beaten it a hundred times. Please stop.']; if (t.deaths >= 3 && t.deaths >= t.n) return ['Your Nemesis', 'It has your number, and it calls.'];
  if (t.n && p.of - p.have === 1) return ['Unfinished Business', 'One thing left in its closet.']; if (t.met >= 25) return ['Old Friends', 'You do not even need to say hello.']; if (t.n >= 8 && t.deaths * 8 <= t.n) return ['Personal Punching Bag', 'It has started to flinch.']; if (t.n && t.deaths) return ['It Is Complicated', 'You take turns.']; if (t.n) return ['One-Sided', 'So far it has only been one way.']; if (t.deaths) return ['A Bad First Impression', 'You did not make it out.']; return t.met || met(save, d) ? ['Barely Acquainted', 'You ran.'] : ['Total Strangers', 'Not for long.'];
}

// ---- The bounty board ----------------------------------------------------------------------------
/** Good ones to go after: known, reachable, and closest to finished. */
export const recommended = (save, open = () => true, n = 3) => EVERY.filter(d => d.id !== save.bounty && !d.monster && met(save, d) && !progress(save, d.id).whole && places(d).some(h => open(h.stage))).map(d => { const p = progress(save, d.id); return { d, left: p.of - p.have, p }; }).sort((a, b) => a.left - b.left || danger(a.d) - danger(b.d)).slice(0, n).map(q => q.d);
/** Whether the bounty can be met in this place at all. */
export const reachable = (save, stage, mode = '') => { const d = save.bounty && byId(EVERY, save.bounty); return !d || mode === 'rush' || places(d).some(h => h.stage.id === stage); };

// ---- Finding, filtering, sorting -------------------------------------------------------------------
export const FILTERS = [['all', 'All Bosses'], ['known', 'Discovered'], ['dark', 'Undiscovered'], ['beaten', 'Defeated'], ['alive', 'Undefeated'], ['open', 'Incomplete'], ['near', 'Almost Complete'], ['secret', 'Secret Bosses'], ['monster', 'Overtime Monsters'], ['bounty', 'Active Bounty'], ['fav', 'Favorites']];
export function passes(save, d, filter) { const s = () => standing(save, d), p = () => progress(save, d.id); return { all: () => true, known: () => met(save, d), dark: () => !met(save, d), beaten: () => tally(save, d.id).n > 0, alive: () => !tally(save, d.id).n, open: () => !p().whole, near: () => s() === 'near', secret: () => isSecret(d), monster: () => !!d.monster, bounty: () => save.bounty === d.id, fav: () => save.favBosses.includes(d.id) }[filter](); }
export const SORTS = [['name', 'Name'], ['done', 'Collection'], ['threat', 'Threat'], ['beaten', 'Times beaten'], ['deaths', 'Times it got you'], ['recent', 'Last met'], ['left', 'Clothes left']];
export function sorted(save, list, by) { const p = d => progress(save, d.id), bare = d => d.name.replace(/^The /, ''), f = { name: () => 0, done: d => p(d).have / (p(d).of || 1), threat: danger, beaten: d => tally(save, d.id).n, deaths: d => tally(save, d.id).deaths, recent: d => save.metAt[d.id] || 0, left: d => p(d).of - p(d).have }[by], rows = list.map(d => [d, f(d), met(save, d) ? 0 : 1]); return rows.sort((a, b) => b[1] - a[1] || a[2] - b[2] || (bare(a[0]) < bare(b[0]) ? -1 : 1)).map(r => r[0]); }
const KIND = { lane: 'lane strip', arm: 'sweep arm', cone: 'swing cone', dash: 'charge dash', rain: 'falling rain', rows: 'rows lanes', tide: 'wall', wave: 'ring wave', orbit: 'circle orbit', spiral: 'spiral', roll: 'roll bounce', hop: 'jump slam', fan: 'shots spread', pull: 'pull drag', beam: 'beam laser', flood: 'flood floor', fakes: 'copies fakes', adds: 'helpers summon', blink: 'teleport blink', dark: 'dark', suck: 'eat heal', push: 'push', guard: 'block guard' };
/** Everything a search looks at, for bosses you know. Of the rest, only the stage. */
export function words(save, d) { const at = places(d).map(h => h.stage.name); if (!met(save, d)) return at.join(' ').toLowerCase(); const ail = d.ail && byId(AILMENTS, d.ail), m = [1, 2, 3, 4].flatMap(i => { const t = tactics(d, i); return [t.name, ...t.used.map(k => KIND[k] || ''), t.floor]; }); return [d.name, fileOf(d.id).sub, ...at, ...[...collection(d.id), glowOf(d.id)].filter(Boolean).map(itemName), ail?.name, ...m, LEVELS[danger(d)], isSecret(d) ? 'secret' : '', d.monster ? 'monster overtime' : ''].filter(Boolean).join(' ').toLowerCase(); }
export const search = (save, d, q) => { const w = words(save, d); return q.toLowerCase().split(/\s+/).filter(Boolean).every(x => w.includes(x)); };
/** The numbers on the front page. */
export function counts(save) { const all = EVERY.filter(d => collection(d.id).length), sum = { have: 0, of: 0, whole: 0, all: all.length, met: 0, beaten: 0, secrets: 0, secretsOf: SECRETS.length, monsters: 0, monstersOf: 0, legend: 0, legendOf: 0, dares: 0 }; for (const d of all) { const p = progress(save, d.id); sum.have += p.have; sum.of += p.of; sum.whole += p.whole ? 1 : 0; if (met(save, d)) sum.met++; if (tally(save, d.id).n) sum.beaten++; if (isSecret(d) && knows(save, d)) sum.secrets++; if (d.monster) { sum.monstersOf++; if (knows(save, d)) sum.monsters++; } for (const o of collection(d.id)) if (o.legend) { sum.legendOf++; if (save.outfits.includes(o.id)) sum.legend++; } if (save.trophies[d.id]?.dare) sum.dares++; } return sum; }
