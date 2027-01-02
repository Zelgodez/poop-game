// The fitting room: the big preview on the Outfits tab, its twirl when something changes, and the dice.
import { preview } from './run-view.mjs';
const TAU = Math.PI * 2, INK = '#241c2e', TWIRL = .55, ROLL = 1.05;
let show = null; // what is being acted out: { kind, at, was, now, tries }

/** Something was put on or taken off. */
export function changed(was, now, at) { show = { kind: 'twirl', at, was, now }; }
/** The dice were thrown. `tries` are the looks that flash by before they settle. */
export function rolled(was, now, tries, at) { show = { kind: 'roll', at, was, now, tries, face: Math.floor(Math.random() * 24) }; }
export const still = () => { show = null; };

/** One frame. With less movement the new look is simply there. */
export function fitting(canvas, def, t, worn, calm, o = {}) {
  let look = worn, pose = { calm }, dice = null, burst = -1; const u = show ? Math.max(0, t - show.at) : 9; if (show && (calm || u > 2.4)) show = null; if (calm) t = o.act === 'run' ? .5 : .8;
  if (show?.kind === 'twirl') { look = u < TWIRL * .28 ? show.was : show.now; pose = spin(u / TWIRL); burst = u - TWIRL * .8; }
  if (show?.kind === 'roll') {
    if (u < ROLL) { const n = Math.floor(u / .13), q = u / .13 % 1; look = show.tries[n % show.tries.length]; pose = { lift: Math.sin(q * Math.PI) * 5, small: .94, squash: q < .25 ? .5 : 0 }; }
    else { look = show.now; pose = spin((u - ROLL) / TWIRL); burst = u - ROLL - .1; }
    dice = u;
  }
  // spot: where it stands and how large, as [x, feet, r]. Without one it fills the picture.
  const c = canvas.getContext('2d'), k = o.spot ? o.spot[2] / 81 : Math.min(canvas.width, canvas.height) / 320, left = o.spot ? o.spot[0] - 160 * k : (canvas.width - 320 * k) / 2, top = o.spot ? o.spot[1] - 299 * k : (canvas.height - 320 * k) * .8, z = o.zoom || 1; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); o.back?.(c, canvas); c.setTransform(k, 0, 0, k, left, top); c.lineJoin = c.lineCap = 'round';
  if (!o.back && !o.spot) rays(c, calm ? 0 : t); if (!show && o.act) pose[o.act === 'stand' ? 'still' : 'going'] = true; preview(canvas, def, o.act === 'run' ? t * 2.1 : t, look, { ...pose, at: [left + 160 * k, top + (o.spot ? 168 - 131 * (z - 1) : z > 1 ? 178 : 168) * k, k * z] });
  c.setTransform(k, 0, 0, k, left, top);
  if (worn.length) [[36, 92, 13, 0], [286, 66, 11, 1.3], [292, 208, 9, 2.6]].forEach(([x, y, r, o]) => twinkle(c, x, y, r * (calm ? .8 : .55 + .45 * Math.sin(t * 2.4 + o)), '#fff6b8'));
  if (burst > 0 && burst < .7) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2, d = 60 + 120 * (1 - (1 - burst / .7) ** 3); twinkle(c, 160 + Math.cos(a) * d, 158 + Math.sin(a) * d * .85, 13 * (1 - burst / .7) + 1, ['#ffd84f', '#ffffff', '#ff7ab8'][i % 3]); }
  if (dice !== null) for (const s of [0, 1]) die(c, dice - s * .07, s, show.face);
  c.setTransform(1, 0, 0, 1, 0, 0);
}
/** A jump with one full turn, a squashed landing and a wobble. */
function spin(q) { if (q >= 2) return {}; if (q >= 1) return { squash: Math.cos((q - 1) * 15) * .9 * (2 - q) ** 2 }; return { lift: Math.sin(q * Math.PI) * 13, small: 1 - .2 * Math.sin(q * Math.PI), turn: Math.cos(q * TAU), squash: q < .12 ? .6 : 0 }; }
function rays(c, t) { c.save(); c.translate(160, 170); c.rotate(t * .06); c.fillStyle = '#ffffff1f'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 157, Math.sin(a) * 157); c.lineTo(Math.cos(a + .24) * 157, Math.sin(a + .24) * 157); c.fill(); } c.restore(); }
function twinkle(c, x, y, r, color) { if (r < .5) return; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = i % 2 ? r * .34 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); c.fillStyle = color; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.min(2, r * .16); c.stroke(); }

// A real cube, turned in three directions and seen from the front. Opposite sides add up to seven.
const SIDES = [[[0, 0, 1], 1], [[0, 0, -1], 6], [[1, 0, 0], 2], [[-1, 0, 0], 5], [[0, 1, 0], 3], [[0, -1, 0], 4]];
const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [1, -1], [-1, 1]], [[-1, -1], [1, 1], [1, -1], [-1, 1], [0, 0]], [[-1, -1], [1, 1], [1, -1], [-1, 1], [-1, 0], [1, 0]]];
function die(c, u, s, face) {
  if (u < 0 || u > 2.1) return; const q = Math.min(1, u / .95), left = (1 - q) ** 2, from = s ? 380 : -60, to = s ? 262 : 58, x = to + (from - to) * left, bounce = Math.abs(Math.cos(q * Math.PI * 2.5)) * (1 - q) ** 1.3 * 150, y = 268 - bounce, fade = Math.min(1, (2.1 - u) * 4), size = 23;
  const rest = Math.floor(face / (s ? 4 : 1)) % 4 * Math.PI / 2, ax = left * 13 + rest + .42, ay = left * 17 * (s ? -1 : 1) + (s ? -.5 : .5), az = left * 6;
  const turn = ([X, Y, Z]) => { let a = Math.cos(ax), b = Math.sin(ax), y1 = Y * a - Z * b, z1 = Y * b + Z * a; a = Math.cos(ay); b = Math.sin(ay); const x2 = X * a + z1 * b, z2 = -X * b + z1 * a; a = Math.cos(az); b = Math.sin(az); return [x2 * a - y1 * b, x2 * b + y1 * a, z2]; };
  c.save(); c.globalAlpha = fade; c.beginPath(); c.ellipse(x, 296, size * (1.35 - bounce / 300), 7, 0, 0, TAU); c.fillStyle = '#0f203044'; c.fill(); c.translate(x, y);
  for (const [n, count] of SIDES) {
    const f = turn(n); if (f[2] < .02) continue; const e = n[0] ? [0, 1, 0] : [1, 0, 0], g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]], A = turn(e), B = turn(g);
    c.save(); c.transform(A[0], A[1], B[0], B[1], f[0] * size, f[1] * size); c.beginPath(); c.roundRect(-size, -size, size * 2, size * 2, 6); c.fillStyle = f[1] < -.4 ? '#ffffff' : f[2] > .7 ? '#f6f0ff' : '#d9cdf2'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = count === 1 ? '#e23b5e' : INK; for (const [i, j] of PIPS[count]) { c.beginPath(); c.arc(i * 11.5, j * 11.5, count === 1 ? 7 : 4.4, 0, TAU); c.fill(); } c.restore();
  }
  c.restore();
}
