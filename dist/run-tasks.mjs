// Things in a run that happen a little later, and dice that remember where they are. Both can be written down, so a run
// can be put away and picked up again. A plan with `do` is only a name and some data. A plan with `fn` (what a boss is in
// the middle of) cannot be written down; run-keep.mjs has the boss start that attack over instead.
export const TASKS = {};
/** Do `name` after `wait` seconds. Everything in d must be plain data or something from the run. */
export const task = (r, wait, name, d = {}, more) => r.plans.push({ at: r.t + wait, do: name, d, ...more });
export const carryOut = (r, q) => q.fn ? q.fn() : TASKS[q.do](r, q.d);

const KINDS = {
  reels: s => { s = Math.imul(s, 1664525) + 1013904223 | 0; return [s, (s >>> 0) / 4294967296]; },
  day: a => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return [a, ((t ^ t >>> 14) >>> 0) / 4294967296]; },
};
/** Random numbers from a seed. f.dice says which kind and how far along, and dice(...f.dice) carries on from there. */
export function dice(kind, seed) { let s = seed; const next = KINDS[kind], f = () => { const [a, v] = next(s); s = a; return v; }; Object.defineProperty(f, 'dice', { get: () => [kind, s] }); return f; }
