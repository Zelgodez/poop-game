// Which weapons have to be found first, and what finds them. Fifteen are open from the start, of many kinds and as strong as
// the others on average (measured: see docs/WEAPON_LOCKS.md). The rest // join the level-ups for good once their goal is met, in the middle of the run if need be. They are different, not stronger.
// A butt always carries its own weapon, found or not, and the daily run is the same for everybody, so nothing is shut there.
import { WEAPONS, BUTTS, BOSSES, byId } from './run-data.mjs';

const kills = (...ids) => r => ids.reduce((n, id) => n + (r.tally.by[id]?.k || 0), 0), down = id => r => r.tally.kinds[id] || 0, stay = id => r => r.stage.id === id ? Math.floor(r.t) : 0;
const beat = (id, hint) => ({ of: 1, boss: id, text: `Beat ${byId(BOSSES, id).name}`, hint, count: down(id) }), last = (id, where, min = 5) => ({ of: min * 60, top: true, time: true, stage: id, text: `Survive ${min} minutes ${where}`, count: stay(id) });
/** of: how much of it. count(run): what one run adds. top: the best single run counts, not the sum. hint: for who has not met the boss. */
export const ARMS = Object.entries({
  brush: beat('janitor', 'Beat the first boss of the Sanitation Lab'),
  swarm: { of: 1000, text: 'Defeat 1,000 Bathroom Flies', count: down('fly') },
  vortex: { of: 30, top: true, text: 'Reach level 30 in one run', count: r => r.level },
  poles: { of: 1, text: 'Set off a combo: carry two weapons that go together', count: r => Math.min(1, r.combos.length) },
  phantom: { of: 5, text: 'Get wiped out 5 times', count: r => r.over ? 1 : 0 },
  skunk: { of: 1000, text: '1,000 kills with Fart Cloud', count: kills('cloud') },
  wipe: { of: 500, text: '500 kills with Loo Roll Boomerang', count: kills('roll') },
  paperwork: beat('hr', 'Beat the second boss of the Executive Washroom'),
  bidet: last('porta', 'at the Festival Porta-Potties'),
  plunger: beat('plumber', 'Beat the third boss of the Sanitation Lab'),
  drain: last('sewer', 'in The Sewers'),
  rainbow: last('candy', 'in the Unicorn Powder Room'),
  squeeze: beat('coach', 'Beat the last boss of the Gym Locker Room'),
  laser: { of: 5, text: 'Evolve 5 weapons, over any number of runs', count: r => r.weapons.filter(w => w.evo).length },
  loaded: last('craps', 'at The Craps Table'),
  prism: { of: 1, text: 'Win a run', count: r => r.won ? 1 : 0 },
  packet: last('web', 'in World Wide Wipe'),
  drinks: { of: 1, text: 'Get a visit from Vinny in Commodus', stage: 'commodus', count: r => r.tally.vinny },
}).map(([id, a]) => ({ id, ...a }));

const everything = () => WEAPONS.map(w => w.id);
export const armOf = id => byId(ARMS, id);
/** got: found for good. n: how far along the others are. */
export const newArms = () => ({ got: [], n: {} }), allArms = () => ({ got: ARMS.map(a => a.id), n: {} });
/** Who played before weapons could be locked keeps every one of them. */
export function loadArms(x) {
  const a = x?.arms; if (!a || typeof a !== 'object' || !Array.isArray(a.got)) return x?.runs > 0 || x?.kills > 0 ? allArms() : newArms();
  return { got: [...new Set(a.got)].filter(id => armOf(id)), n: Object.fromEntries(Object.entries(a.n && typeof a.n === 'object' ? a.n : {}).filter(([id, n]) => armOf(id) && Number.isFinite(n) && n > 0)) };
}
/** Still locked? Without a save, nothing is. */
export const shut = (save, id) => !!save?.arms && !!armOf(id) && !save.arms.got.includes(id);
export const shutNow = save => ARMS.filter(a => shut(save, a.id)).map(a => a.id);
export const foundOf = save => everything().filter(id => !shut(save, id)).length;
/** How far along: [have, of]. */
export const part = (save, id) => { const a = armOf(id); return !a || !shut(save, id) ? [1, 1] : [Math.min(a.of, save.arms.n[id] || 0), a.of]; };
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
/** In words, without giving away a boss you have not met. */
export const goalText = (save, id, knows) => { const a = armOf(id); return a ? a.hint && knows && !knows(save, byId(BOSSES, a.boss)) ? a.hint : a.text : ''; };
export const partText = (save, id) => { const a = armOf(id), [n, of] = part(save, id), say = a?.time ? clock : v => Math.floor(v).toLocaleString('en-US'); return of > 1 ? `${say(n)} of ${say(of)}` : ''; };
/** Counts a run. `was` is how things stood before it, so it can be counted again and again. Returns what has just been found. */
export function countArms(save, run, was) {
  const out = []; for (const a of ARMS) { if (!shut(save, a.id)) continue; const before = was?.n?.[a.id] || 0, one = a.count(run) || 0, n = a.top ? Math.max(before, one) : before + one; if (n >= a.of) { save.arms.got.push(a.id); delete save.arms.n[a.id]; out.push(a.id); } else if (n) save.arms.n[a.id] = n; } return out;
}
/** Everybody who carries it from the start. */
export const carriers = id => BUTTS.filter(b => b.weapon === id);
