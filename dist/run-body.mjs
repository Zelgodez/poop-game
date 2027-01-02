// The skeleton kit: joints, limbs, ropes, faces and small effects that every boss body is built from.
// The bodies themselves are in run-bodies1.mjs to run-bodies7.mjs, one entry per boss: how it moves, and how it goes.
// run-rig.mjs works out the pose P from the fight and calls them.
//
// P: t      seconds                    ph     phase, 1 to 4
//    wind   0 to 1 before an attack    act    1 to 0 right after it        on    1 during a long attack
//    cue    what kind of attack        hit    1 to 0 after being hit       look  where the player is, [x, y]
//    go     how fast it walks, 0 to 1  gait   angle of the walk            sway, bob   lagging behind, like a spring
//    fid    0 to 1 to 0 now and then, for a habit of its own              taunt 1 when the player is beaten
//    since  seconds since the last phase began                            lost  its breakable part is gone
import { tools } from './run-cast2.mjs';
import { mood, faceEyes, faceMouth } from './run-faces.mjs';
const TAU = Math.PI * 2, { sin, cos, abs, max, min, floor, PI, hypot, sqrt, atan2 } = Math;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ease = u => 1 - (1 - clamp(u)) ** 3, rnd = i => { const v = sin(i * 127.1) * 43758.5453; return v - floor(v); };
/** How far along u is between a and b, 0 to 1 and smooth. */
export const ramp = (u, a, b) => { const v = clamp((u - a) / (b - a)); return v * v * (3 - 2 * v); };
export const REST = { t: .6, ph: 1, wind: 0, act: 0, on: 0, cue: '', hit: 0, look: [.25, .15], go: 0, gait: 0, sway: 0, bob: 0, fid: 0, taunt: 0, since: 9, lost: false, calm: false };

/** Where hands go for each kind of attack, from their resting place. s is the side: 1 is in front. */
function reach(p, s) {
  const { t, wind: w, act: a, cue, on } = p; let x = sin(t * 1.7 + s) * 2 + p.sway * -5, y = cos(t * 2 + s) * 2.5 + p.bob * 5, r = p.sway * .1;
  x += s * sin(p.gait) * 9 * p.go; y -= abs(cos(p.gait)) * 3 * p.go; x += s * p.hit * 10; y -= p.hit * 12;
  if (p.taunt) { y -= p.taunt * (38 + sin(t * 11 + s) * 9); x += s * 6 * p.taunt; return [x, y, sin(t * 11) * .4 * p.taunt]; }
  if (cue === 'throw') { if (s > 0) { x += -20 * w + 24 * a; y += -34 * w - 4 * a; r += -.9 * w + 1.1 * a; } else { x += 8 * w - 6 * a; y += 4 * w; } }
  else if (cue === 'slam') { x -= s * 12 * w; y += -54 * w + 20 * a; r += -.4 * w * s + .9 * a * s; }
  else if (cue === 'point') { if (s > 0) { x += 18 * max(w, a); y -= 18 * max(w, a); r += .8 * max(w, a); } else y += 5 * w; }
  else if (cue === 'call') { if (s > 0) { const u = max(w, a, on); x -= 14 * u; y -= 30 * u; r -= .3 * u; } else { y -= 40 * a; x -= 10 * a; } }
  else if (cue === 'spin') { const u = max(w, on, a); x += s * 14 * u; y += (sin(t * 13 + s * 1.6) * 16 - 10) * u; r += t * 9 * on; }
  else if (cue === 'sweep') { x += -28 * w + 32 * a + sin(t * 4) * 16 * on; y -= 8 * w; r += -.7 * w + 1 * a + sin(t * 4) * .5 * on; }
  else if (cue === 'guard') { const u = max(w, on, a); x -= s * 24 * u; y -= 10 * u; }
  else if (cue === 'rush') { x -= 16 * max(w, on); y += s * 7 * w - 10 * on; r -= .5 * on; }
  else if (cue === 'jump') { x += s * (6 * w + 14 * on); y += 12 * w - 34 * on; }
  else if (cue === 'inhale' || cue === 'blow') { const u = max(w, on); x += s * 9 * u; y -= 14 * u + sin(t * 20) * 2 * on; }
  else { y += -16 * w + 14 * a; r += (-.4 * w + .6 * a) * s; }
  return [x, y, r];
}

export const bodyKit = kit => {
  const { INK, oval, ink, circle, box, poly, stroke, star } = kit, T = tools(kit), { sh, li, at, body: torso } = T, limb3 = T.arm;
  /** Turns whatever is drawn by fn around the point x, y. Drawings keep their own coordinates. */
  const J = (c, x, y, rot, fn, sx = 1, sy = sx, dx = 0, dy = 0) => { c.save(); c.translate(x + dx, y + dy); c.rotate(rot); c.scale(sx, sy); c.translate(-x, -y); fn(); c.restore(); };
  /** Two bones from a shoulder to a hand. They stretch before they come off. */
  const bones = (x, y, a, b, len, bend) => { const d = hypot(a - x, b - y) || 1, l = max(len, d / 1.97), h = sqrt(max(0, l * l - d * d / 4)) * bend; return [(x + a) / 2 - (b - y) / d * h, (y + b) / 2 + (a - x) / d * h]; };
  const bend3 = (c, x, y, e, a, b, col, w) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (e[0] - x) * .55, y + (e[1] - y) * .55, ...e); c.quadraticCurveTo(e[0] + (a - e[0]) * .2, e[1] + (b - e[1]) * .2, a, b); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const limb = (c, q, w, x, y, a, b, len, bend = 1, edge = 4) => { const e = bones(x, y, a, b, len, bend); bend3(c, x, y, e, a, b, INK, w + edge * 2); bend3(c, x, y, e, a, b, q, w); return e; };
  /** What the body wears right now, and its outline if it is known, so that arms can grow out of it. Set by chest(), wear() or dress(), cleared before every drawing. */
  const suit = { q: '', path: null, at: null };
  const dress = (q, c, path) => { suit.q = q; suit.path = path ? typeof path === 'string' ? new Path2D(path) : path : null; suit.at = path && c.getTransform ? c.getTransform() : null; };
  const wear = (c, d, q, w = 4) => { sh(c, d, q, w); dress(q, c, d); };
  const PLANE = 'M-900 -900H900V900H-900Z';
  /** Paints everywhere but on the body near the shoulder x, y. There an arm and its body share one outline; farther along, the arm may cross the body. */
  const beyond = (c, x, y, r, paint) => {
    if (!suit.at) return paint(); const ring = k => { const p = new Path2D(); p.arc(x, y, k, 0, TAU); return p; }, rest = new Path2D(PLANE); rest.addPath(ring(r));
    c.save(); c.clip(rest, 'evenodd'); paint(); c.restore();
    const off = new Path2D(PLANE), m = c.getTransform(); off.addPath(suit.path); c.save(); c.clip(ring(r + 1)); c.setTransform(suit.at); c.clip(off, 'evenodd'); c.setTransform(m); paint(); c.restore();
  };
  /** A short sleeve from the shoulder x, y towards e. */
  const cuff = (c, w, x, y, e, coat) => { const d = hypot(e[0] - x, e[1] - y) || 1, l = min(d * .8, w * .95), u = [(e[0] - x) / d, (e[1] - y) / d], line = (col, z, n) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + u[0] * n, y + u[1] * n); c.lineCap = 'butt'; c.strokeStyle = col; c.lineWidth = z; c.stroke(); c.lineCap = 'round'; }; beyond(c, x, y, w * .5 + 11, () => line(INK, w + 12, l + 4)); line(coat, w + 4, l); circle(c, x, y, w * .5 + 1); c.fillStyle = coat; c.fill(); };
  /** A limb that grows out of a body that is already there, and covers nothing on it. In the coat's color it opens straight into the body, in any
      other color it comes out of a short sleeve, or with vest out of an armhole. */
  const sleeve = (c, q, w, x, y, a, b, len, bend, coat = suit.q, vest = false) => {
    if (!coat) return limb(c, q, w, x, y, a, b, len, bend); const e = bones(x, y, a, b, len, bend), one = coat === q;
    beyond(c, x, y, w * .5 + 11, () => bend3(c, x, y, e, a, b, INK, w + 8)); if (one) bend3(c, x, y, e, a, b, q, w); else { beyond(c, x, y, w * .5 + 11, () => bend3(c, x, y, e, a, b, q, w)); if (!vest) cuff(c, w, x, y, e, coat); } return e;
  };
  /** An arm with a hand, posed by the attack. o: skin, r, len, item(c) drawn in the hand, still (0-1, less pose), by [x, y] a push of its own,
      on the color it grows out of when that is not the chest, behind when the body is painted over the shoulder afterwards. */
  const arm = (c, p, s, q, w, x, y, hx, hy, o = {}) => {
    const coat = o.behind ? '' : o.on || suit.q; if (!o.fixed) { if (coat) x -= s * 2; else { x -= s * 5; y -= 3; } if (!o.still) { const d = hypot(hx - x, hy - y) || 1, far = min(40, w * 2.700); if (d < far) { hx = x + (hx - x) * far / d; hy = y + (hy - y) * far / d; } } }
    const [dx, dy, r] = reach(p, s), k = 1 - (o.still || 0), a = hx + dx * k + (o.by?.[0] || 0), b = hy + dy * k + (o.by?.[1] || 0), turn = (o.rot || 0) + r * k; sleeve(c, q, w, x, y, a, b, o.len || max(w * 1.500, hypot(hx - x, hy - y) * .58), o.bend ?? -s, coat, o.vest);
    if (o.item && !o.over) at(c, a, b, 1, () => o.item(c), turn); circle(c, a, b, o.r || w * .68); ink(c, o.skin || q, 4); if (o.item && o.over) at(c, a, b, 1, () => o.item(c), turn); return [a, b, turn];
  };
  /** A plunger held cup out: the stick goes into the round top and the wide rim faces away. Gripped at 0, 0, pointing up. */
  const plunger = (c, back = 24, reach = 30, k = 1) => at(c, 0, 0, k, () => { const y = -reach; stroke(c, INK, 13, [0, back], [0, y]); stroke(c, '#d09a5a', 6, [0, back], [0, y]); sh(c, `M-8 ${y + 3}Q-22 ${y - 1} -21 ${y - 20}H21Q22 ${y - 1} 8 ${y + 3}Z`, '#d8463c', 4.5); li(c, '#ff9a88', 4, `M-13 ${y - 12}Q-12 ${y - 6} -7 ${y - 4}`); box(c, -27, y - 29, 54, 11, 5.5); ink(c, '#b43c32', 4.5); });
  /** A hand on top of what it holds. */
  const fist = (c, x, y, r, q) => { circle(c, x, y, r); ink(c, q, 4); };
  const body = (c, coat, skin, w = 38) => { const p = new Path2D(); p.roundRect(-w, -8, w * 2, 62, 18); dress(coat, c, p); torso(c, coat, skin, w); };
  /** Two legs that take steps. y is the hip, len the length down to the floor. */
  const legs = (c, p, q, w, y, gap, len, shoe = INK, o = {}) => { for (const s of [-1, 1]) { const g = p.gait + (s > 0 ? PI : 0), lift = max(0, sin(g)) * 11 * p.go + (p.cue === 'jump' ? p.on * 8 : 0), step = cos(g) * 12 * p.go, x = s * gap, fx = x * (o.wide || 1.1) + step + (p.cue === 'rush' && p.wind ? (s > 0 ? -1 : 1) * p.wind * 8 * abs(sin(p.t * 20)) : 0), fy = y + len - lift; limb(c, q, w, x, y, fx, fy, len * .56, s * .7 + .3); box(c, fx - w * .8, fy - 4, w * 2.1, 10, 5); ink(c, shoe, 3.5); } };
  /** The usual torso, breathing. */
  const chest = (c, p, coat, w = 38, y = -8, h = 60) => { const b = sin(p.t * 2.4) * 1.2 + p.wind * 2, o = new Path2D(); o.roundRect(-w - b, y - b * .6, (w + b) * 2, h, 18); dress(coat, c, o); box(c, -w - b, y - b * .6, (w + b) * 2, h, 18); ink(c, coat); };
  /** The head: tilts, lags behind the body and follows the player. */
  const head = (c, p, fn, x = 0, y = -8, k = 1) => J(c, x, y, (p.look[0] * .07 + p.sway * .13 + sin(p.t * 1.6) * .035) * k - p.hit * .22 + (p.cue === 'rush' ? p.on * .12 : 0), fn, 1 + p.act * .03, 1 - p.wind * .05 + p.bob * .04, p.look[0] * 2, p.wind * 3 - p.act * 3 + p.look[1] * 1.5);
  /** Its own eyes and mouth, from run-faces.mjs. */
  const eyes = (c, p, x, y, gap, r) => { if (mood.style) faceEyes(c, x, y, gap, r); else kit.eyes(c, x, y, gap, r); };
  const mouth = (c, p, x, y, w, h, n = 5, dark = '#4b1420') => { const o = 1 + p.wind * .5 + p.act * .7 + (p.on ? .3 : 0); if (mood.style) faceMouth(c, x, y - (o - 1) * h * .3, w * (1 + p.act * .08), h * o, n, dark); else T.grin(c, x, y, w, h * o, n, dark); };
  /** A chain, tail, hose or tentacle that hangs and swings. Returns its points. */
  const tail = (c, q, w, x, y, len, ang, o = {}) => {
    const n = o.n || 7, pts = [[x, y]]; let a = ang; for (let i = 1; i <= n; i++) { const u = i / n; a += (o.curl || 0) / n + sin((o.t || 0) - u * (o.lag || 3)) * (o.amp ?? .3) / n * (1 + u); x += cos(a) * len / n; y += sin(a) * len / n; pts.push([x, y]); }
    const d = new Path2D(); d.moveTo(...pts[0]); for (let i = 1; i < n; i++) d.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); d.lineTo(...pts[n]);
    if (o.taper) { for (const [col, add] of [[INK, o.edge ?? 8], [q, 0]]) for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(...pts[i]); c.lineTo(...pts[i + 1]); c.strokeStyle = col; c.lineWidth = w * (1 - i / n * (1 - o.taper)) + add; c.stroke(); } }
    else { c.strokeStyle = INK; c.lineWidth = w + (o.edge ?? 8); c.stroke(d); c.strokeStyle = q; c.lineWidth = w; c.stroke(d); if (o.rib) { c.setLineDash(o.dash || [3, 8]); c.strokeStyle = o.rib; c.stroke(d); c.setLineDash([]); } }
    pts.angle = a; return pts;
  };
  const chain = (c, x, y, a, b, n, t = 0, sag = 12) => { for (let i = 0; i <= n; i++) { const u = i / n, px = x + (a - x) * u, py = y + (b - y) * u + sin(u * PI) * (sag + sin(t * 3 + i) * 3); c.beginPath(); c.ellipse(px, py, 6.5, 4, i % 2 ? 1.2 : .1, 0, TAU); c.strokeStyle = INK; c.lineWidth = 6.5; c.stroke(); c.strokeStyle = '#c3ccd4'; c.lineWidth = 2.5; c.stroke(); } };
  const flame = (c, x, y, k, t, a = '#ff8a2a', b = '#ffe25e') => { if (k > .02) at(c, x, y, k, () => { const s = sin(t * 13 + x) * 5, h = sin(t * 9 + x * 2) * 5; sh(c, `M-13 8Q-16 -8 ${-4 + s} ${-28 + h}Q${2 + s * .4} -16 7 -20Q17 -5 12 9Q0 18 -13 8Z`, a, 2.5); sh(c, `M-6 8Q-8 -2 ${s * .4} ${-12 + h}Q8 -2 6 8Q0 13 -6 8Z`, b, 0); }); };
  const drip = (c, x, y, len, t, q, w = 7) => { const u = (t * .8 + rnd(x) * 3) % 1, l = len * (.6 + .4 * u); stroke(c, INK, w + 5, [x, y], [x, y + l]); stroke(c, q, w, [x, y], [x, y + l]); if (u > .6) oval(c, x, y + len + (u - .6) * 60, w * .5, w * .8, q); };
  const glow = (c, x, y, r, q) => { const g = c.createRadialGradient(x, y, 0, x, y, max(1, r)); g.addColorStop(0, q); g.addColorStop(1, q.slice(0, 7) + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, max(1, r), 0, TAU); c.fill(); };
  const wheel = (c, x, y, r, a, o = {}) => at(c, x, y, 1, () => { if (o.flat) { c.translate(0, r * .3); c.scale(1.15, .7); } c.rotate(o.off || 0); circle(c, 0, 0, r); ink(c, o.tire || '#2b2b38'); c.rotate(a); circle(c, 0, 0, r * .55); c.fillStyle = o.hub || '#c3ccd4'; c.fill(); for (let i = 0; i < 4; i++) { c.rotate(PI / 4); li(c, o.spoke || '#5b6480', 2.5, `M${-r * .5} 0H${r * .5}`); } });
  const crack = (c, d, q = INK, w = 4) => li(c, q, w, d);
  /** A stream of small things: n of them travel from x, y along an angle. fn(u, i) draws one, moved into place. */
  const spray = (c, t, x, y, n, ang, len, spread, fn, fall = 0, speed = 1.4) => { for (let i = 0; i < n; i++) { const u = (t * speed + i / n) % 1, a = ang + (rnd(i * 3 + 1) - .5) * spread; at(c, x + cos(a) * len * u, y + sin(a) * len * u + fall * u * u, 1, () => fn(u, i)); } };
  const steam = (c, t, x, y, n = 3, q = '#ffffff', len = 46) => { for (let i = 0; i < n; i++) { const u = (t * .7 + i / n + rnd(x) * .5) % 1; c.globalAlpha *= (1 - u) * .7; oval(c, x + sin(t * 2 + i * 2 + u * 4) * 7, y - u * len, 4 + u * 9, 4 + u * 8, q); c.globalAlpha /= (1 - u) * .7; } };
  const drop = (c, x, y, k = 1, f = '#6fd0ff', rot = 0) => at(c, x, y, k, () => sh(c, 'M0 -12Q10 2 8 7Q5 13 0 13Q-5 13 -8 7Q-10 2 0 -12Z', f, 2.5), rot);
  const chip = (c, x, y, r, f) => { circle(c, x, y, r); ink(c, f, r * .1); c.save(); circle(c, x, y, r); c.clip(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; oval(c, x + cos(a) * r, y + sin(a) * r, r * .22, r * .22, '#fff'); } c.restore(); circle(c, x, y, r * .55); c.strokeStyle = '#fff'; c.lineWidth = r * .12; c.stroke(); };
  const smile = (c, x, y, w, h = 6) => li(c, INK, 5, `M${x - w} ${y}Q${x} ${y + h * 2} ${x + w} ${y}`);
  const sweat = (c, p, x, y, n = 2) => { for (let i = 0; i < n; i++) { const u = (p.t * .9 + i * .47) % 1; drop(c, x + (i % 2 ? 1 : -1) * (24 + u * 8), y + u * 26, .42 * (1 - u * .4), '#8fdcff'); } };
  const vein = (c, x, y, k = 1) => at(c, x, y, k, () => { for (let i = 0; i < 4; i++) { c.rotate(PI / 2); li(c, '#c4202f', 3.5, 'M3 9Q3 3 9 3'); } });
  /** Pieces that come off and fly. u is 0 to 1. */
  const fly = (c, u, x, y, vx, vy, spin, fn, g = 180) => { if (u < 1) at(c, x + vx * u, y + vy * u + g * u * u, 1, () => { const was = c.globalAlpha; c.globalAlpha = was * clamp((1 - u) * 3); fn(); c.globalAlpha = was; }, spin * u); };
  const poof = (c, u, x, y, r, q = '#fff') => { if (u <= 0 || u >= 1) return; const was = c.globalAlpha; for (let i = 0; i < 9; i++) { c.globalAlpha = was * (1 - u); oval(c, x + cos(i * .7) * u * r, y + sin(i * .7) * u * r * .8, r * .38 * (1 - u * .4), r * .34 * (1 - u * .4), i % 2 ? q : '#dfe6ea'); } c.globalAlpha = was; };
  const sign = (c, x, y, text, z = 14, u = 1, q = '#c4304e') => { if (u > 0) at(c, x, y, u, () => { c.font = `900 ${z}px system-ui`; const w = max(z * 2, c.measureText(text).width / 1 + 14); box(c, -w / 2, -z * .85, w, z * 1.7, 4); ink(c, '#fffdf4', 3); T.word(c, text, 0, 1, z, q); }); };
  return { ...kit, ...T, torso, limb3, J, bones, limb, sleeve, cuff, beyond, wear, dress, suit, fist, plunger, body, arm, legs, chest, head, eyes, mouth, tail, chain, flame, drip, glow, wheel, crack, spray, steam, drop, chip, smile, sweat, vein, fly, poof, sign, clamp, ease, ramp, rnd, TAU, sin, cos, abs, max, min, floor, PI, still: kit.eyes };
};
