// Every run opens on a few seconds of walking: no introductions, no enemies and no fight until then.
import assert from 'node:assert/strict';
import { Run, CALM } from '../dist/run-sim.mjs';
import { STAGES } from '../dist/run-data.mjs';
assert(CALM >= 3);
for (const s of STAGES) for (const mode of ['', 'rush']) {
  const r = new Run({ butt: 'classic', stage: s.id, mode }); if (r.meal) continue; r.queue = []; r.pending = null; let first = 0;
  for (let i = 0; i < 60 * 14 && !first; i++) { r.queue = []; r.pending = null; r.update(1 / 60, { x: 1, y: 0 }); if (r.events.some(e => ['meet', 'boss', 'rivals'].includes(e.e)) || r.enemies.length) first = r.t; r.events.length = 0; }
  assert(first >= CALM, `${s.id} ${mode}: quiet until ${CALM}, not ${first}`); assert(first < CALM + 2, `${s.id} ${mode}: and then it begins`);
}
console.log('Calm start checks passed.');
