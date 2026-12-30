// Plays Butt Survivors headlessly with a simple bot and a seeded random source.
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { hasIcon } from '../dist/run-art.mjs';
import { SECRETS, RIVALS, cast } from '../dist/run-lore.mjs';
import { GOALS } from '../dist/run-goals.mjs';
import { Run, ELITES } from '../dist/run-sim.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
const make = (o = {}) => new Run({ rng: seeded(o.seed || 7), ...o });
const sane = r => { for (const v of [r.p.x, r.p.y, r.p.hp, r.xp, r.coins, ...Object.values(r.s)]) assert(Number.isFinite(v), 'numbers stay finite'); for (const e of r.enemies) assert(Number.isFinite(e.x + e.y + e.hp), `${e.def.id} stays finite`); };

// Whole runs.
function bot(r) { const p = r.p; let x = 0, y = 0; for (const e of r.enemies) { const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy), gap = d - e.r; if (gap < 150) { const f = (e.boss ? 3 : 1) * (150 - gap) ** 2 / 9000; x += dx / d * f; y += dy / d * f; } } if (r.stage.patch === 'lava') for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4; if (r.patchAt(p.x + Math.cos(q) * 45, p.y + Math.sin(q) * 45)) { x -= Math.cos(q) * 3; y -= Math.sin(q) * 3; } } let best, near = 1e9; for (const g of r.drops) { const d = Math.hypot(g.x - p.x, g.y - p.y) * (g.kind === 'gem' ? 1 : .4); if (d < near) { near = d; best = g; } } if (best) { const d = Math.hypot(best.x - p.x, best.y - p.y) || 1; x += (best.x - p.x) / d * .9; y += (best.y - p.y) / d * .9; } return { x, y, dash: Math.hypot(x, y) > 4 }; }
const maxed = Object.fromEntries(D.PERMS.map(p => [p.id, p.max])); let wins = 0; const times = [];
const [part, parts] = (process.argv[2] || '1/1').split('/').map(Number); // e.g. 2/4 plays a quarter of the runs
let played = 0;
D.BUTTS.forEach((b, i) => {
  if (i % parts !== part - 1) return; played++;
  const r = make({ butt: b.id, stage: D.STAGES[i % D.STAGES.length].id, perms: maxed, seed: 31 + i }); let guard = 0;
  while (!r.over && r.t < 960 && guard++ < 60000) { if (r.pending) { const p = r.pending; if (p.type === 'win') { wins++; r.continueEndless(); } else if (p.options) r.choose(Math.max(0, p.options.findIndex(o => o.level > 1))); else r.close(); assert.equal(r.pending, null); continue; } r.update(1 / 30, bot(r)); assert(r.patchAt(r.p.x, r.p.y) !== undefined); r.events.length = 0; }
  sane(r); assert(r.t > 45, `${b.id} survives the opening`); assert(r.level > 1); assert(r.enemies.length <= 262); assert(r.payout() > 0); times.push((r.t / 60).toFixed(1));
});
assert(wins > 0, 'the final boss can be beaten');
console.log(`Full runs passed with ${played} butts: ${wins} wins, minutes survived ${times.join(', ')}.`);
