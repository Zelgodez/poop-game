// The sandbox replay: snapshots thirty times a second, only while something moves, played back at half speed
// with everything between two snapshots worked out, so it looks as smooth as the game itself.
export const RATE = 30, KEEP = 240, SPEED = .5, TAIL = .5;
const still = p => p.settled;
// Things that never change again are shared instead of copied. src says which thing a copy was made from.
const copy = p => still(p) ? p : { ...p, src: p };
export function snapshot(s) {
  return { grime: s.grime, aimOffset: s.aimOffset, wipe: s.wipe, bodySplats: s.bodySplats.slice(), anchored: s.anchored, body: { ...s.body }, springs: s.springs.map(n => ({ ...n })), aim: s.aim, gas: s.gas, room: s.room, material: s.material, clench: s.clench, target: { ...s.target }, particles: s.particles.map(copy), stains: s.stains.slice(), props: s.props.map(copy), clouds: s.clouds.map(copy), shards: s.shards.map(copy), emission: !!s.emission, settings: s.settings, elapsed: s.elapsed, level: s.level, mode: s.mode, shake: 0 };
}
/** Is anything going on worth showing again? */
export function busy(s, was) {
  return s.gas || !!s.emission || s.held >= 0 || s.wipe > 0 || s.clouds.length > 0 || s.shards.length > 0 || Math.abs(s.body.vx) + Math.abs(s.body.vy) > 12 || (was !== undefined && was !== s.aim) || s.springs.some(n => Math.abs(n.x) + Math.abs(n.y) > 1.5) || s.particles.some(p => !still(p));
}
export class Recorder {
  constructor() { this.clear(); }
  clear() { this.frames = []; this.clock = 0; this.idle = Infinity; this.aim = undefined; }
  step(s, dt) {
    this.clock += dt; if (this.clock < 1 / RATE - 1e-9) return; const passed = this.clock; this.clock = 0;
    const cut = this.idle > TAIL; this.idle = busy(s, this.aim) ? 0 : this.idle + passed; this.aim = s.aim; if (this.idle > TAIL) return;
    const f = snapshot(s); f.cut = cut; this.frames.push(f); if (this.frames.length > KEEP) this.frames.shift();
  }
}
const mix = (a, b, u) => a + (b - a) * u, turn = (a, b, u) => a + ((b - a + 540) % 360 - 180) * u;
const near = (a, b, far) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < far;
function blend(list, next, u) {
  const at = new Map(); for (const p of next) if (p.src) at.set(p.src, p); else at.set(p, p);
  return list.map(p => { const q = p.src && at.get(p.src); if (!q || !near(p, q, 200)) return p; const o = { ...p }; for (const k of ['x', 'y', 'rot', 'r', 'life', 'age']) if (Number.isFinite(p[k]) && Number.isFinite(q[k])) o[k] = mix(p[k], q[k], u); return o; });
}
/** The picture at a moment, in seconds of recorded time. Nothing once it is over. */
export function frameAt(frames, time) {
  const f = time * RATE, i = Math.floor(f), u = f - i, a = frames[i], b = frames[i + 1]; if (!a || !b) return null; if (b.cut || a.room !== b.room) return a;
  const o = { ...a, elapsed: mix(a.elapsed, b.elapsed, u), grime: mix(a.grime, b.grime, u), aim: turn(a.aim, b.aim, u), aimOffset: mix(a.aimOffset, b.aimOffset, u), wipe: b.wipe < a.wipe ? mix(a.wipe, b.wipe, u) : a.wipe };
  if (near(a.body, b.body, 120)) o.body = { ...a.body, x: mix(a.body.x, b.body.x, u), y: mix(a.body.y, b.body.y, u) };
  if (near(a.target, b.target, 60)) o.target = { ...a.target, x: mix(a.target.x, b.target.x, u), y: mix(a.target.y, b.target.y, u) };
  o.springs = a.springs.map((n, j) => { const m = b.springs[j]; return n.px === m.px && n.py === m.py ? { ...n, x: mix(n.x, m.x, u), y: mix(n.y, m.y, u) } : n; });
  for (const k of ['particles', 'props', 'clouds', 'shards']) o[k] = blend(a[k], b[k], u);
  return o;
}
