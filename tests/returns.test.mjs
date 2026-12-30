// Beaten bosses return small and weaker, one at a time, and never count as boss kills.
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
const [part, parts] = (process.argv[2] || '1/1').split('/').map(Number); // e.g. 1/2 plays half of the stages
for (const st of D.STAGES.filter((_, i) => i % parts === part - 1)) { const r = make({ stage: st.id }); r.eventAt = r.goblinAt = r.dealAt = r.eliteAt = r.hordeAt = 1e9; r.weapons = []; let real = 0, minis = 0;
  for (let i = 0; i < 895 * 20; i++) { r.p.hp = r.s.hp; r.pending = null; r.queue = []; r.drops = []; r.enemies = r.enemies.filter(e => e.boss && !e.secret); r.update(.05, {}); r.events.length = 0; const m = r.enemies.filter(e => e.mini && !e.dead), b = r.enemies.filter(e => e.boss && !e.mini && !e.secret && !e.dead); assert(m.length <= 1, 'one at a time');
    for (const e of b) { r.hurt(e, 1e9, {}); if (e.dead) real++; } for (const e of m) { assert(e.max < e.slot.hp * r.s.foeHp * .5 && e.r < e.def.r && r.beaten.some(q => q.def === e.def)); e.age = (e.age || 0) + 1; if (e.age > 100) { r.hurt(e, 1e9, {}); minis++; } } }
  assert.equal(real, RIVALS[st.id] ? 5 : 4, st.id); assert.equal(r.bossKills, real); assert(minis >= 7 && minis <= 17, `${st.id}: ${minis} returns`); }
console.log('Returning boss checks passed.');
