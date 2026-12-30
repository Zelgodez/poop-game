// The sandbox replay: smooth, only the action, and never in the way of the saved game.
import assert from 'node:assert/strict';
import { Recorder, frameAt, RATE, KEEP } from '../dist/replay.mjs';
const make = () => ({ grime: 0, aimOffset: 0, wipe: 0, bodySplats: [], anchored: false, body: { x: 100, y: 100, vx: 0, vy: 0, r: 46 }, springs: [{ x: 0, y: 0, px: 0, py: 0 }], aim: 90, gas: false, room: 'lab', target: { x: 0, y: 0 }, particles: [], stains: [], props: [{ x: 1, y: 1 }], clouds: [], shards: [], emission: null, settings: {}, elapsed: 0, held: -1 });
const s = make(), r = new Recorder(), run = (sec, each) => { for (let i = 0; i < sec * 120; i++) { s.elapsed += 1 / 120; each?.(); r.step(s, 1 / 120); } };
run(5); assert.equal(r.frames.length, 0, 'standing still is not recorded');
const p = { id: 1, x: 0, y: 0, rot: 0, settled: false }; s.particles.push(p, { id: 2, x: 9, y: 9, settled: true }); s.body.vx = 60;
run(2, () => { p.x += 1; s.body.x += .5; s.aim = (s.aim + 2) % 360; }); assert(Math.abs(r.frames.length - 2 * RATE) <= 2);
let last = null; for (let t = .01; t < 1.9; t += .008) { const f = frameAt(r.frames, t), x = f.particles[0].x; if (last) { assert(x > last.x && x - last.x < 1.4, `even steps at ${t}`); const d = Math.abs(f.aim - last.aim); assert(Math.min(d, Math.abs(d - 360)) < 4, 'turns the short way'); } last = { x, aim: f.aim }; }
assert.equal(r.frames[0].particles[1], s.particles[1], 'what lies still is shared, not copied'); assert.notEqual(r.frames[0].particles[0], p);
s.body.vx = 0; p.settled = true; const n = r.frames.length; run(10); assert(r.frames.length - n <= RATE * .5 + 2, 'a short tail, then nothing');
s.gas = true; s.body.x = 900; run(1); assert(r.frames.some(f => f.cut)); const c = r.frames.findIndex((f, i) => i && f.cut); assert.equal(frameAt(r.frames, (c - .5) / RATE).body.x, r.frames[c - 1].body.x, 'no sliding across a cut');
run(30); assert.equal(r.frames.length, KEEP); assert.equal(frameAt(r.frames, KEEP / RATE), null, 'it ends'); r.clear(); assert.equal(frameAt(r.frames, 0), null);
console.log('Replay checks passed.');
