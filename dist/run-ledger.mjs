// What a run writes down about itself, for the run report, the statistics and the butt challenges.
// It only ever counts: nothing in the game reads these numbers to decide anything.
export const newLedger = () => ({
  got: {}, evolved: {}, fired: {}, shots: {}, foes: {}, marks: [], // when a weapon came and evolved, how often it fired, damage to each boss, the timeline
  dashRun: 0, calmest: 0, rooted: 0, flawless: 0, leeched: 0, shells: 0, lastHp: 0, air: 0, stillKills: 0, vinny: 0, vinnyGift: 0, wipeBoss: 0, blazed: 0, robbed: 0, bonus: 0,
});
/** Attacks made of paper. */
export const PAPER = ['roll', 'wipe'];
const mark = (r, kind, id) => { if (r.tally.marks.length < 90) r.tally.marks.push({ t: Math.floor(r.t), k: kind, id }); };
export const gained = (r, id) => { r.tally.got[id] ??= Math.floor(r.t); };
export const evolved = (r, id) => { r.tally.evolved[id] = Math.floor(r.t); mark(r, 'evo', id); };
export const fired = (r, w) => { const f = r.tally.fired; f[w.id] = (f[w.id] || 0) + 1; };
export const thrown = (r, id) => { const f = r.tally.shots; f[id] = (f[id] || 0) + 1; };
/** Damage that landed. `row` is the attack's own line in the tally. */
export function landed(r, e, real, row, w) { if (e.boss && !e.mini) { row.b = (row.b || 0) + real; r.tally.foes[e.def.id] = (r.tally.foes[e.def.id] || 0) + real; } if (w?.evo) row.ed = (row.ed || 0) + real; }
export function felled(r, src, row) { if (!r.p.moving) r.tally.stillKills++; if (r.weapons.some(w => w.id === src && w.evo)) row.ek = (row.ek || 0) + 1; }
export const arrived = (r, e) => { e.walk0 = r.p.walkedAll; mark(r, 'met', e.def.id); };
/** A boss went down. */
export function beaten(r, e, src) { const y = r.tally; mark(r, 'down', e.def.id); if (e.since === r.damageTaken) { y.flawless++; e.spotless = true; } if (e.walk0 !== undefined && r.p.walkedAll - e.walk0 < 160) y.rooted++; if (PAPER.includes(src)) y.wipeBoss++; }
export const victory = r => { r.tally.lastHp = r.p.hp; mark(r, 'win', r.stage.id); };
/** Once a step. */
export function tick(r, dt) { const y = r.tally, p = r.p; if (p.air > 0 || p.high > 0 || r.style.fly) y.air += dt; if (y.cleanDash > y.dashRun) y.dashRun = y.cleanDash; if (r.t > 300) y.calmest = Math.max(y.calmest, r.t - Math.max(300, y.lastHit)); }
