// The big scenery: every stage has its three pieces, and none of them stands on the start, in a puddle or on its neighbors.
import assert from 'node:assert/strict';
import { PIECES, sceneryIn, crowded } from '../dist/run-scenery.mjs';
import { STAGES, patchIn } from '../dist/run-data.mjs';
for (const s of STAGES) {
  if (s.pattern === 'temple') { assert.equal(sceneryIn(s, 3, 3), null, 'Commodus has its own slot machines'); continue; }
  assert.equal(PIECES[s.id]?.length, 3, s.id); const seen = new Set(), all = [];
  const puddles = []; for (let i = -30; i < 30; i++) for (let j = -30; j < 30; j++) { const q = patchIn(s, i, j); if (q) puddles.push(q); }
  for (let i = -12; i < 12; i++) for (let j = -12; j < 12; j++) { const o = sceneryIn(s, i, j); if (!o) continue; seen.add(o.n); all.push(o); assert.deepEqual(o, sceneryIn(s, i, j)); assert.ok(Math.hypot(o.x, o.y - 70) >= 300, s.id + ' start is clear'); assert.ok(crowded(s, o.x, o.y - 60)); for (const q of puddles) assert.ok(Math.hypot(o.x - q.x, o.y - 75 - q.y) > q.r, `${s.id} stands in a puddle`); }
  assert.equal(seen.size, 3, s.id + ' shows all three'); assert.ok(all.length > 100, s.id + ' has enough about');
  for (const a of all) for (const b of all) if (a !== b) assert.ok(Math.abs(a.x - b.x) > 180 || Math.abs(a.y - b.y) > 180, s.id + ' overlap');
}
console.log('Scenery checks passed.');
