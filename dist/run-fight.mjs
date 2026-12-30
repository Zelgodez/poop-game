// How boss attacks work. run-fights.mjs says what each boss does with them, one signature attack per phase.
// Every attack announces itself with a shape on the floor first, keeps the direction it announced, and leaves a way out.
//
// Everything on the floor is an entry in run.ents with a kind from HAZARDS. Where it hurts depends only on its age,
// so harm() can be asked about the future too: run-bot.mjs uses that to dodge, and the tests use the bot to check
// that every attack in the game can be avoided. No drawing here: that is run-hazards.mjs.
import { ENEMIES, byId } from './run-data.mjs';
import { FIGHTS } from './run-fights.mjs';
const TAU = Math.PI * 2, { sin, cos, abs, max, min, hypot, atan2, floor } = Math;
export const HAZARDS = new Set(['lane', 'tide', 'arm', 'cone', 'roller', 'orb']);
/** The share of its health at which phases 2, 3 and 4 begin. */
export const STEPS = [.7, .4, .15];
/** A boss never heals past the start of the phase it is in. */
export const ceiling = e => e.phase > 1 ? STEPS[e.phase - 2] : 1;
const wrap = a => atan2(sin(a), cos(a));
const fold = (x, w) => { const u = (((x + w) % (4 * w)) + 4 * w) % (4 * w); return u < 2 * w ? u - w : 3 * w - u; };

// ---- Shapes ----------------------------------------------------------------------
/** Where a moving one is at a given age: [x, y]. */
export function place(h, age) {
  const u = max(0, age - h.warm);
  if (h.kind === 'orb') { const a = h.a + h.spin * u, d = h.d + h.out * u; return [h.x + cos(a) * d, h.y + sin(a) * d]; }
  if (h.kind === 'roller') { const s = h.back ? h.v * h.back / 2 * sin(min(1, u / h.back) * Math.PI) : h.v * u; let x = h.x + cos(h.a) * s, y = h.y + sin(h.a) * s; if (h.box) { x = h.bx + fold(x - h.bx, h.box); y = h.by + fold(y - h.by, h.box * .8); } return [x, y]; }
  return [h.x, h.y];
}
export const armAt = (h, age) => h.a + h.sweep * clamp((age - h.warm) / h.time);
const clamp = n => max(0, min(1, n));
export const holeAt = (h, age) => h.hole + h.drift * sin(max(0, age - h.warm) * 1.6);
/** Does it hurt somebody of this size, standing there, at that age? Rings, beams and floods from run-monsters.mjs included. */
export function harm(h, x, y, pad, age = h.age) {
  const dx = x - h.x, dy = y - h.y;
  if (h.kind === 'shock') { const r = h.r + h.v * (age - h.age), d = hypot(dx, dy), off = abs(wrap(atan2(dy, dx) - h.gap)); return r < h.max && abs(d - r) < 15 + pad && off > h.open; }
  if (h.kind === 'beam') { if (age < h.warm || age > h.age + h.life) return false; const w = h.ang + h.spin * (age - max(h.age, h.warm)); for (let i = 0; i < h.n; i++) { const a = w + i / h.n * TAU, al = dx * cos(a) + dy * sin(a); if (al > 0 && al < h.len && abs(dy * cos(a) - dx * sin(a)) < h.wide + pad) return true; } return false; }
  if (h.kind === 'flood') return age > h.age + h.life - .25 && !h.safe.some(q => hypot(x - q.x, y - q.y) < q.r - 4);
  if (age < h.warm || age > h.warm + h.live) return false;
  if (h.kind === 'lane') { const al = dx * cos(h.a) + dy * sin(h.a); return al > -h.rear - pad * .5 && al < h.len + pad * .5 && abs(dy * cos(h.a) - dx * sin(h.a)) < h.wide + pad; }
  if (h.kind === 'cone') return hypot(dx, dy) < h.len + pad && (hypot(dx, dy) < pad || abs(wrap(atan2(dy, dx) - h.a)) < h.half + pad / max(pad * 2, hypot(dx, dy)));
  if (h.kind === 'arm') { const a = armAt(h, age), al = dx * cos(a) + dy * sin(a); return al > 0 && al < h.len + pad * .5 && !(h.gap && al > h.gap[0] + pad * .4 && al < h.gap[1] - pad * .4) && abs(dy * cos(a) - dx * sin(a)) < h.wide + pad; }
  if (h.kind === 'tide') { const al = dx * cos(h.a) + dy * sin(h.a), side = dy * cos(h.a) - dx * sin(h.a); return abs(al - h.v * (age - h.warm)) < 15 + pad && abs(side) < h.span && abs(side - holeAt(h, age)) > h.open - pad * .5; }
  const [px, py] = place(h, age); return hypot(x - px, y - py) < h.r + pad;
}
/** Once per frame for each of them. The harm is checked against the feet, not the whole sprite. */
export function stepHazard(r, h) {
  if (h.who.dead) { h.life = 0; return; }
  if (!h.struck && h.age >= h.warm) { h.struck = true; r.events.push({ e: 'strike', look: h.look, kind: h.kind, def: h.who.def }); if (['lane', 'cone'].includes(h.kind)) scar(r, h.who, h.x + cos(h.a) * min(h.len, 190) * .7, h.y + sin(h.a) * min(h.len, 190) * .7, 34); if (h.shove && harm(h, r.p.x, r.p.y, 20)) { r.p.vx += cos(h.a) * h.shove; r.p.vy += sin(h.a) * h.shove; } }
  if (h.kind === 'tide' && r.p.air > .35) return;
  if (harm(h, r.p.x, r.p.y, r.radius * .55)) r.hitPlayer(h.dmg, h.who.def.ail, null, h.who.def);
}
/** Damage to the room. The later the boss, the more of it stays. */
export function scar(r, e, x, y, size = 40) { const n = e.monster ? 46 : 8 + (e.late || 0) * 8; if (e.mini || r.rng() > .25 + (e.monster ? .75 : (e.late || 0) * .18) || r.scars.some(q => hypot(q.x - x, q.y - y) < (q.r + size) * .55)) return; r.scars.push({ x, y, r: size * (.8 + r.rng() * .5), at: r.t, seed: r.rng() * 90, tint: e.def.color }); while (r.scars.length > n) r.scars.shift(); }

// ---- The vocabulary ----------------------------------------------------------------
/** What a signature attack is written with. Times are seconds from its start; angles turn away from the player. */
export function verbs(r, e) {
  const p = r.p, beats = [], f = { r, e, p, way: r.rng() < .5 ? -1 : 1, busy: 0 }, rnd = (a, b) => a + r.rng() * (b - a), shift = rnd(-45, 45);
  const aim = f.aim = (from = e) => atan2(p.y - from.y, p.x - from.x), dmg = k => e.dmg * (k ?? .8), brisk = .92 + (e.late ?? 4) * .03;
  const ent = (kind, o) => { if (r.ents.length > 90) return null; const h = { kind, who: e, x: e.x, y: e.y, vx: 0, vy: 0, age: 0, warm: .9, live: .3, hit: new Map(), seed: r.rng() * 9, color: e.def.color, ...o }; h.dmg = dmg(o.dmg); h.life = h.warm + h.live; r.ents.push(h); return h; };
  const beat = (t, wait, live = .3) => { beats.push([t, t + wait, t + wait + live]); f.busy = max(f.busy, t + wait + live); };
  const at = f.at = (t, fn) => { r.plans.push({ at: r.t + t, who: e, fn: () => { if (!e.dead && !r.over && !(e.shield > r.t)) fn(); } }); f.busy = max(f.busy, t); };
  const angle = (o, from) => o.a ?? aim(from) + (o.turn || 0), spot = o => o.on === 'you' ? { x: p.x + p.vx * .3 + (o.dx || 0), y: p.y + p.vy * .3 + (o.dy || 0) } : o.x !== undefined ? { x: o.x, y: o.y } : { x: e.x + (o.dx || 0) * e.r, y: e.y + (o.dy || 0) * e.r };
  const mark = (x, y, look, life) => r.ents.push({ kind: 'mark', who: e, x, y, vx: 0, vy: 0, look, life, max: life, age: 0, hit: new Map(), seed: 0 });
  Object.assign(f, {
    beats, rnd, mark, say: (t, text) => at(t, () => { e.say = { text, left: 2 }; }), pick: list => list[floor(r.rng() * list.length)],
    /** A strip on the floor. mid: it runs through the spot instead of starting there. off: sideways. */
    lane(t, o = {}) { const warm = o.warm ?? .95, live = o.live ?? .3; beat(t, warm, live); at(t, () => { const q = spot(o), a = angle(o, o.on === 'you' ? e : q), len = o.len ?? 620, off = o.off || 0; ent('lane', { ...o, x: q.x - sin(a) * off, y: q.y + cos(a) * off, a, len: o.mid ? len / 2 : len, rear: o.mid ? len / 2 : 0, wide: o.wide ?? 30, warm, live }); }); },
    lanes(t, turns, o = {}, gap = 0) { turns.forEach((turn, i) => f.lane(t + i * gap, { ...o, turn })); },
    /** Lanes side by side across the room, one of them free. */
    rows(t, o = {}) { const n = o.n ?? 5, gap = o.gap ?? 92, free = o.free ?? floor(rnd(1, n - 1)), warm = o.warm ?? 1.15, every = o.every || 0; beat(t, warm, .3 + every * n); at(t, () => { const q = spot({ on: 'you', ...o }), a = o.a ?? (o.turn !== undefined ? angle(o) : floor(r.rng() * 2) * Math.PI / 2); for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * gap, x = q.x - sin(a) * off, y = q.y + cos(a) * off; if (i === free) mark(x, y, o.mark || 'check', warm + .3); else ent('lane', { ...o, x, y, a, len: 420, rear: 420, wide: gap * .43, warm: warm + i * every, live: .3 }); } }); },
    /** A wall that rolls across the room. The hole in it is marked. */
    tide(t, o = {}) { const warm = o.warm ?? .95, v = (o.v ?? 175) * brisk, start = o.start ?? 270, live = (start + 330) / v; beat(t, warm, .5); f.busy = max(f.busy, t + warm + live * .6); at(t, () => { const a = angle(o), q = o.from === 'boss' ? { x: e.x, y: e.y } : { x: p.x - cos(a) * start, y: p.y - sin(a) * start }; ent('tide', { ...o, x: q.x, y: q.y, a, v, warm, live, span: o.span ?? 460, hole: o.hole ?? rnd(-110, 110), open: o.open ?? 74, drift: o.drift || 0 }); }); },
    /** An arm that sweeps round the boss. gap: from and to where along it you are safe. */
    arm(t, o = {}) { if (!o.gap && (o.sweep ?? 2.4) > 2.5 && (o.len ?? 460) > 300) o = { ...o, gap: [165, 295] }; const open = !o.gap, warm = o.warm ?? (open ? 1.3 : 1), time = o.time ?? 2; beat(t, warm, time); at(t, () => { const way = o.way ?? f.way, sweep = (o.sweep ?? 2.4) * way, g0 = o.gap && max(o.gap[0] + shift, e.r * .8 + 48), gap = o.gap ? [g0, max(o.gap[1] + shift, g0 + 124)] : null; ent('arm', { ...o, ...spot(o), a: o.a ?? aim() + (o.turn ?? -way * (open ? .62 : .95)), sweep, time, live: time, warm, len: o.len ?? 460, wide: o.wide ?? 20, gap }); }); },
    cone(t, o = {}) { const warm = o.warm ?? .95, live = o.live ?? .35; beat(t, warm, live); at(t, () => { const q = spot(o); ent('cone', { ...o, ...q, a: angle(o, q), half: o.half ?? .5, len: o.len ?? 340, warm, live }); }); },
    /** A ring that rolls outwards with one gap. */
    wave(t, o = {}) { const warm = o.warm ?? .75; beat(t, warm, .2); at(t, () => { const q = spot(o), gap = aim(q) + (o.turn ?? rnd(-.75, .75)), open = o.open ?? .52; mark(q.x + cos(gap) * (e.r + 70), q.y + sin(gap) * (e.r + 70), o.mark || 'check', warm + .35); r.ents.at(-1).ring = { kind: 'shock', x: q.x, y: q.y, r: o.on ? 20 : e.r * .7, max: o.far ?? 640, v: (o.v ?? 215) * brisk, gap, open, age: 0, warm }; at(warm, () => { ent('shock', { x: q.x, y: q.y, r: o.on ? 20 : e.r * .7, max: o.far ?? 640, v: (o.v ?? 215) * brisk, gap, open, color: o.color || e.def.color, look: o.look, warm: 0, live: 3.4, dmg: o.dmg ?? .7 }); r.events.push({ e: 'land', big: true }); scar(r, e, q.x, q.y, e.r); }); }); },
    /** Marked circles that something falls into. chase: where the player is each time. path: along a line. */
    rain(t, o = {}) { const n = o.n ?? 7, every = o.every ?? .13, warm = o.warm ?? 1; beat(t, warm, n * every); const turn = r.rng() * TAU; let a0 = 0, q0; const settle = () => { if (q0) return; q0 = spot({ on: 'you', ...o }); a0 = angle({ turn: 0, ...o }); }; at(t, settle); for (let i = 0; i < n; i++) at(t + .001 + i * every, () => { settle(); const far = o.far ?? 200; let x, y; if (o.chase) { x = p.x + p.vx * .2; y = p.y + p.vy * .2; } else if (o.path) { const l = e.r + 40 + i * o.path; x = e.x + cos(a0) * l; y = e.y + sin(a0) * l; } else if (o.ringed) { const b = turn + i / n * TAU; if (i === 0 || o.exits === 2 && i === n >> 1) { mark(q0.x + cos(b) * o.ringed, q0.y + sin(b) * o.ringed, o.mark || 'check', warm + n * every); return; } x = q0.x + cos(b) * o.ringed; y = q0.y + sin(b) * o.ringed; } else { const b = turn + i * 2.4, d = i ? 55 + (far - 55) * ((i * .618) % 1) : 0; x = q0.x + cos(b) * d; y = q0.y + sin(b) * d; } r.warn(x, y, o.r ?? 48, warm, dmg(o.dmg ?? .75), { ail: e.def.ail, by: e.def, look: o.look || e.def.rain, spill: o.after === 'slick' || o.after === 'stink', stink: o.after === 'stink', burn: o.after === 'fire' ? e.dmg * .3 : 0, lag: o.after === 'lag', scars: e }); }); },
    /** Something that rolls, bounces off the edges of the room, or comes back. */
    roll(t, o = {}) { const n = o.n ?? 1, warm = o.warm ?? .8, time = o.time ?? 2.8; beat(t, warm, .4); f.busy = max(f.busy, t + warm + time * .6); at(t, () => { const q = spot(o), a = angle(o, q); for (let i = 0; i < n; i++) ent('roller', { ...o, ...q, a: a + (n > 1 ? (i - (n - 1) / 2) * (o.arc ?? .5) : 0), v: (o.v ?? 270) * brisk, r: o.r ?? 24, warm: warm + i * (o.gap || 0), live: o.back ? o.back : time, back: o.back, box: o.bounce ? 300 : 0, bx: p.x, by: p.y, look: o.look || e.def.rain }); }); },
    /** Things that circle and drift outwards, one place empty. */
    orbit(t, o = {}) { const n = o.n ?? 7, warm = o.warm ?? .8, live = o.time ?? 3.2; beat(t, warm, live * .5); f.busy = max(f.busy, t + warm + live * .7); at(t, () => { const q = spot(o), a = aim(q), way = o.way ?? f.way; for (let i = 0; i < n; i++) if (!(o.free ?? [0]).includes(i)) ent('orb', { ...o, ...q, a: a + i / n * TAU, d: o.d ?? e.r + 26, spin: (o.spin ?? 1.1) * way, out: o.out ?? 95, r: o.r ?? 19, warm, live, look: o.look || e.def.rain }); }); },
    shot(a, v = 200, o = {}) { if (r.foeShots.length < 150) r.foeShots.push({ x: o.x ?? e.x, y: o.y ?? e.y, vx: cos(a) * v * brisk, vy: sin(a) * v * brisk, r: o.r ?? 9, life: o.life ?? 4.5, dmg: dmg(o.dmg ?? .75), ail: e.def.ail, by: e.def, color: e.def.color, look: o.look }); },
    fan(t, o = {}) { const n = o.n ?? 5, warm = o.warm ?? .6; beat(t, warm, .2); at(t, () => { const a = o.a, step = (o.arc ?? .8) / max(1, n - 1), turn = (o.turn || 0) + (o.skip !== undefined && abs(o.skip - (n - 1) / 2) < 1 ? f.way * step * 1.2 : 0); at(warm, () => { const q = spot(o), b = a ?? aim(q) + turn; for (let i = 0; i < n; i++) if (i !== o.skip) f.shot(b + (i - (n - 1) / 2) * step, o.v ?? 215, { ...o, ...q }); }); }); },
    fans(t, n, gap, o = {}) { for (let i = 0; i < n; i++) f.fan(t + i * gap, typeof o === 'function' ? o(i) : o); },
    /** Turning streams. Every turn a tooth is missing. */
    spiral(t, o = {}) { const arms = o.arms ?? 3, time = o.time ?? 2.8, every = o.every ?? .17, warm = o.warm ?? .7; beat(t, warm, time); let a = 0; at(t, () => { a = r.rng() * TAU; e.whirl = o.still ? 0 : r.t + warm + time; }); for (let i = 0; i < time / every; i++) if (i % (o.tooth ?? 5) !== 4) at(t + warm + i * every, () => { for (let j = 0; j < arms; j++) f.shot(a + f.way * i * (o.turn ?? .2) * (o.flip && i * every > time / 2 ? -1 : 1) + j / arms * TAU, o.v ?? 155, o); }); },
    /** A run in a marked lane. trail: what it leaves behind. */
    dash(t, o = {}) { const wait = o.wait ?? .75, len = o.len ?? 460; beat(t, wait, len / 560); at(t, () => { e.mode = 'wind'; e.timer = wait; e.lane = len; e.hold = 0; e.dir = o.a ?? atan2(p.y + p.vy * .3 - e.y, p.x + p.vx * .3 - e.x) + (o.turn || 0); e.rushV = max(430, len / .95) * brisk; e.trail = o.trail; e.trailAt = 0; }); },
    dashes(t, n, gap, o = {}) { for (let i = 0; i < n; i++) f.dash(t + i * gap, typeof o === 'function' ? o(i) : o); },
    /** Jumps, and comes down on the marked spot. */
    hop(t, o = {}) { const wait = o.wait ?? 1.05; beat(t, wait, .25); at(t, () => { const q = spot({ on: 'you', ...o }); e.mode = 'leap'; e.leap = e.timer = wait; e.from = { x: e.x, y: e.y }; e.to = q; e.hold = 0; r.warn(q.x, q.y, o.r ?? min(170, e.r + 42), wait, dmg(1), { ail: e.def.ail, by: e.def, scars: e }); }); },
    /** Vanishes and steps out where the sign was. */
    blink(t, o = {}) { const wait = o.wait ?? .8; beat(t, wait, .15); at(t, () => { const b = o.a ?? r.rng() * TAU, d = o.far ?? 235; let x = p.x + cos(b) * d, y = p.y + sin(b) * d; mark(x, y, o.look || 'eye', wait); at(wait, () => { if (hypot(x - p.x, y - p.y) < e.r + 70) { const q = atan2(y - p.y, x - p.x); x = p.x + cos(q) * (e.r + 100); y = p.y + sin(q) * (e.r + 100); } r.waves.push({ x: e.x, y: e.y, r: 90, life: .3, max: .3, kind: 'blink' }); e.x = x; e.y = y; }); }); },
    pull(t, s = 1.6) { beat(t, .4, s); at(t + .4, () => { e.pull = s; }); }, push(t, s = 1.4) { beat(t, .4, s); at(t + .4, () => { e.push = s; }); },
    /** Eats what is lying around, and loose enemies too. */
    suck(t, s = 2.4) { beat(t, .3, s); at(t + .3, () => { e.sucking = r.t + s; }); },
    adds(t, ids, n = 1, o = {}) { beat(t, .5, .2); at(t + .5, () => { const list = ids.split(','); for (let i = 0; i < n * list.length; i++) { if (r.enemies.length > 90 || r.enemies.filter(q => q.own === e && !q.dead).length > 13) return; const a = o.a ?? i / (n * list.length) * TAU + f.way, d = e.r + 34, q = r.spawn(byId(ENEMIES, list[i % list.length]), e.x + cos(a + (o.a !== undefined ? (i - n / 2) * .35 : 0)) * d, e.y + sin(a + (o.a !== undefined ? (i - n / 2) * .35 : 0)) * d, { child: !!e.mini }); if (q) q.own = e; } }); },
    fakes(t, n = 2) { beat(t, .4, .2); at(t + .4, () => r.fakes(e, n)); },
    /** Something on the floor for a while: slick, stink, fire or lag. */
    patch(t, kind, o = {}) { const n = o.n ?? 1; beat(t, .3, .2); at(t, () => { const q = spot(o), a = r.rng() * TAU; for (let i = 0; i < n; i++) { const d = i || o.far0 ? (o.far ?? 110) * (.7 + .3 * (i % 2)) + e.r * (o.on ? 0 : 1) : 0; f.lay(kind, q.x + cos(a + i / n * TAU) * d, q.y + sin(a + i / n * TAU) * d, o.r, o.life); } }); },
    lay: (kind, x, y, size, life) => lay(r, e, kind, x, y, size, life),
    /** The whole room, except for a few marked spots. */
    flood(t, o = {}) { const warm = o.warm ?? 2.6, n = o.n ?? 2; beat(t, warm, .2); at(t, () => { const a = r.rng() * TAU, safe = []; for (let i = 0; i < n; i++) { const b = a + i / n * TAU + rnd(-.3, .3), d = rnd(110, 185); safe.push({ x: p.x + cos(b) * d, y: p.y + sin(b) * d, r: 76 }); } r.ents.push({ kind: 'flood', who: e, x: p.x, y: p.y, vx: 0, vy: 0, r: 20, safe, life: warm, max: warm, age: 0, hit: new Map(), seed: 0, dmg: dmg(1.1), color: e.def.color, look: o.look }); }); },
    beam(t, o = {}) { const time = o.time ?? 3.4, n = o.n ?? 1; beat(t, 1.2, time); at(t, () => { const way = o.way ?? f.way; r.ents.push({ kind: 'beam', who: e, x: e.x, y: e.y, vx: 0, vy: 0, r: 20, n, ang: aim() - way * min(1.1, Math.PI / n * .8), spin: way * (o.spin ?? .42), warm: 1.2, life: 1.2 + time, age: 0, len: 1100, wide: o.wide ?? 20, hit: new Map(), seed: 0, dmg: dmg(.8), color: o.color || e.def.color }); }); },
    guard(t, s = 1.6) { beat(t, .2, s); at(t, () => { e.guard = true; e.guardUntil = r.t + s; }); },
    /** Out of breath, with everything hanging out: the time to hit it. */
    rest(t, s = 1.2) { at(t, () => { e.stun = s; e.immune = max(e.immune || 0, s); }); f.busy = max(f.busy, t + s); },
    /** An old move from run-sim.mjs. */
    move(t, what, wait = 1) { beat(t, wait, .3); at(t, () => { const c = e.clock; r.bossAct(e, aim(), what); e.clock = max(c, e.clock); }); },
    dark(t, s = 3) { at(t, () => { r.darkUntil = r.t + s; }); },
  });
  return f;
}
export function lay(r, e, kind, x, y, size, life) {
  if (r.zones.length > 110) return;
  if (kind === 'fire') r.zones.push({ x, y, r: size ?? 30, life: life ?? 4, max: life ?? 4, kind: 'ember', by: e.def, dmg: e.dmg * .35, warm: r.t + .6, seed: r.rng() * 9 });
  else if (kind === 'lag') r.zones.push({ x, y, r: size ?? 66, life: life ?? 6, max: life ?? 6, kind: 'glitch', warm: r.t + 1, seed: r.rng() * 9 });
  else r.zones.push({ x, y, r: size ?? 36, life: life ?? 6, max: life ?? 6, kind: 'spill', stink: kind === 'stink', own: e, seed: r.rng() * 9 });
}

// ---- Turns -------------------------------------------------------------------------
/** The signature of a phase. In an unusual rematch the second and third phase trade places. */
export const signature = (e, ph = e.phase) => FIGHTS[e.def.id]?.m[(e.alt && (ph === 2 || ph === 3) ? 5 - ph : ph) - 1];
/** Starts one signature attack and returns how long it takes. */
export function perform(r, e, move) {
  const [label, cue, write, rest = .55] = move, f = verbs(r, e); write(f); e.hold = 0; e.moving = label; e.busyTo = r.t + f.busy; const keep = !f.beats.length;
  f.beats.sort((a, b) => a[1] - b[1]); let free = 0;
  for (const [t, hit, until] of f.beats) { const from = max(t, free, hit - 1.1); if (hit - from < .12 && from > 0) continue; free = until; r.plans.push({ at: r.t + from, who: e, fn: () => { if (!e.dead) e.acting = { cue, from: r.t, hit: r.t + hit - from, until: r.t + max(until - from, hit - from + .25) }; } }); }
  if (!keep && cue !== 'rush' && cue !== 'jump') r.plans.push({ at: r.t + .01, who: e, fn: () => { if (!e.dead && !e.mode) e.hold = r.t + min(f.busy, 4.5) - .1; } });
  r.events.push({ e: 'sig', def: e.def, label, cue, phase: e.phase }); return f.busy + rest;
}
/** Whose turn it is: the signature of this phase, what it already knew, and what it learned before. */
export function turn(r, e, old) {
  const own = signature(e); if (!own || e.mini) return false; const n = e.turnNo = (e.turnNo || 0) + 1, past = signature(e, max(1, e.phase - 1)), known = e.phase === 2 && e.lost ? null : own;
  const plan = [[known, 0, 0], [known, 0, past, 0], [known, 0, past, 0], [known, past, 0]][e.phase - 1], move = plan[(n - 1) % plan.length]; if (!move) { e.moving = ''; old(); return true; }
  e.clock = perform(r, e, move) * (e.tempo || 1); return true;
}
/** Clears everything a boss has in the air and on the floor. */
export const clear = (r, e) => { r.plans = r.plans.filter(q => q.who !== e); r.ents = r.ents.filter(q => q.who !== e); e.acting = null; e.whirl = 0; e.trail = null; e.guard = false; };

// ---- Parts that come off -------------------------------------------------------------
/** One part comes loose in the second phase. Shoot it off, and the boss reels and forgets what it did with it. */
export function loosen(r, e) { const L = FIGHTS[e.def.id]?.limb; if (!L || e.limb || e.mini) return; const o = r.spawn({ id: 'limb', name: L[1], hp: 1, speed: 0, dmg: 0, r: 20, xp: 0, color: e.def.color, ai: 'none', side: true, icon: L[0] }, e.x, e.y); if (!o) return; o.hp = o.max = e.max * (e.monster ? .012 : .05); o.r = e.monster ? 32 : max(19, e.r * .42); o.holder = e; o.own = e; e.limb = o; }
export function hangOn(r, o) { const e = o.holder; if (e.dead || e.scene) { o.dead = true; return; } const s = -(e.face || 1); o.x = e.x + s * e.r * 1.12; o.y = e.y + e.r * .3 + sin(r.t * 3) * 5 - (e.high || 0); o.ghosted = e.ghosted || e.entry > r.t; }
export function snapOff(r, o) { o.dead = true; const e = o.holder; r.waves.push({ x: o.x, y: o.y, r: 90, life: .35, max: .35, kind: 'pop' }); r.events.push({ e: 'snap', def: e.def, name: o.def.name, icon: o.def.icon, x: o.x, y: o.y }); if (e.dead) return; clear(r, e); e.lost = true; e.limb = null; e.mode = ''; e.high = e.air = 0; e.hold = 0; e.stun = 2.4; e.immune = 4; e.clock = 3; e.say = { text: `My ${o.def.name.toLowerCase()}!`, left: 2.2 }; if (e.phase > 1) e.hp = max(e.hp - e.max * .02, e.phase < 4 ? e.max * STEPS[e.phase - 1] : 1); }

// ---- Talk --------------------------------------------------------------------------
const GEAR = { lob: 'You throw it? With your hands?', cloud: 'I can taste that.', pellets: 'More fiber would fix that.', snake: 'Is that thing attached?', spray: 'You should see somebody about that.', corn: 'Corn. Of course there is corn.', clap: 'Nobody asked for applause.', rainbow: 'Why is it so pretty?', boulder: 'That must have hurt you more than me.', roll: 'Give that back when you are done.', plunger: 'Plungers? In my own house?', bidet: 'Very European of you.', ducks: 'Call off the ducks.', vortex: 'You flushed. Twice.', bubble: 'Bubbles will not wash this off.', soda: 'Shaken. How original.', skunk: 'Tell your friend to stop smiling.', laser: 'Hands off my hair.', swarm: 'Your flies are open.', brush: 'I know where that brush has been.' };
const WOUND = ['', '', 'That was my good side.', 'You will pay for the repairs.', 'I can do this all night. I cannot.'];
/** Now and then it remarks on what you carry, how you look, or how it feels. Quiet while an attack is being announced. */
export function chat(r, e) {
  if (r.t < (e.chatAt ??= r.t + 6) || e.say?.left > 0 || e.entry > r.t) return; e.chatAt = r.t + 9 + r.rng() * 5; const p = r.p, own = FIGHTS[e.def.id]?.say, near = hypot(p.x - e.x, p.y - e.y) < e.r + 190, list = [];
  if (own && near) list.push(own, own); const w = r.weapons[floor(r.rng() * r.weapons.length)]; if (w && GEAR[w.id]) list.push(GEAR[w.id]); if (e.phase > 1) list.push(WOUND[e.phase]); if (e.lost) list.push('I was using that.'); if (p.hp < r.s.hp * .3) list.push('You look flushed.'); if (r.tally.lastHit < r.t - 20) list.push('Stand still!'); if (e.alt) list.push('I tried something new this time.'); if (own) list.push(own);
  if (list.length) e.say = { text: list[floor(r.rng() * list.length)], left: 2.2 };
}
/** Everything a boss can do, for the Crapendium and the boss map. */
export const movesOf = def => (FIGHTS[def.id]?.m || []).map(([label, cue], i) => ({ label, cue, phase: i + 1 }));
export const limbOf = def => FIGHTS[def.id]?.limb;
export { FIGHTS };
