// Faces for the bosses, so they stop sharing one pair of angry eyes. While a boss is being painted, run-view.mjs
// says whose face it is and what it feels; the drawings call eyes() and grin() as before.
const INK = '#2b2033', TAU = Math.PI * 2;
/** style: one of the names below, or ''. feel: '', 'wind' (about to attack), 'hurt' or 'blink'. x, y: where it looks. rage: 0 to 3, by phase. */
export const mood = { style: '', feel: '', x: 0, y: 0, rage: 0 };
const X = r => mood.x * r * .3, Y = r => mood.y * r * .22;
const oval = (c, x, y, a, b, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(.01, a), Math.max(.01, b), rot, 0, TAU); c.fillStyle = f; c.fill(); };
const rim = (c, f, w = 3) => { c.strokeStyle = INK; c.lineWidth = w * 2; c.stroke(); c.fillStyle = f; c.fill(); };
const line = (c, q, w, d) => { c.strokeStyle = q; c.lineWidth = w; c.stroke(new Path2D(d)); };
const ball = (c, x, y, a, b, f) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); rim(c, f, 2.5); };
const EYES = {
  cool(c, s, x, y, r) { c.beginPath(); c.roundRect(x - r * 1.35, y - r * .9, r * 2.7, r * 1.8, [r * .3, r * .3, r * .9, r * .9]); rim(c, '#1d1a2b'); line(c, '#7fdcff', r * .28, `M${x - r * .7} ${y - r * .3}L${x - r * .1} ${y + r * .4}`); if (s < 0) line(c, INK, r * .4, `M${x + r} ${y - r * .5}h${r * 1.4}`); },
  tired(c, s, x, y, r) { oval(c, x, y + r * .75, r * 1.05, r * .55, '#6a4a7a88'); ball(c, x, y, r, r * 1.05, '#fff7ec'); oval(c, x + X(r), y + r * .4 + Y(r), r * .4, r * .45, INK); c.beginPath(); c.arc(x, y, r * 1.12, Math.PI, 0); c.closePath(); rim(c, '#9a7a8a', 2); },
  beady(c, s, x, y, r) { x += X(r) * .7; y += Y(r) * .7; oval(c, x, y, r * .55, r * .62, INK); oval(c, x - r * .15, y - r * .2, r * .18, r * .18, '#fff'); line(c, INK, r * .4, `M${x - s * r * .9} ${y - r * .7}L${x + s * r * .9} ${y - r * 1.15}`); },
  round(c, s, x, y, r) { ball(c, x, y, r * 1.35, r * 1.35, '#fff'); oval(c, x - s * r * .2 + X(r) * 1.5, y + Y(r) * 1.5, r * .38, r * .38, INK); },
  bug(c, s, x, y, r) { ball(c, x + s * r * .3, y, r * 1.3, r * 1.6, '#d8344e'); for (let i = 0; i < 7; i++) { const a = i * 1.047; oval(c, x + s * r * .3 + (i ? Math.cos(a) * r * .65 : 0), y + (i ? Math.sin(a) * r * .85 : 0), r * .24, r * .28, '#ff8a9c'); } },
  slit(c, s, x, y, r) { c.beginPath(); c.moveTo(x - s * r * 1.3, y + r * .5); c.quadraticCurveTo(x, y - r * 1.5, x + s * r * 1.4, y - r * .9); c.quadraticCurveTo(x + s * r, y + r, x - s * r * 1.3, y + r * .5); rim(c, '#ffe25e'); oval(c, x + s * r * .1 + X(r) * 1.4, y - r * .1, r * .2, r * .75, INK); },
  lash(c, s, x, y, r) { ball(c, x, y, r * .95, r * 1.15, '#fff'); oval(c, x + X(r), y + r * .2 + Y(r), r * .5, r * .65, '#3b6fb0'); oval(c, x + X(r) * 1.2, y + r * .2 + Y(r), r * .25, r * .35, INK); c.beginPath(); c.arc(x, y, r * 1.15, Math.PI * 1.02, -.06); c.closePath(); rim(c, '#c86ab0', 2); for (let i = 0; i < 3; i++) line(c, INK, r * .24, `M${x + s * r * (.5 + i * .25)} ${y - r * (.95 - i * .28)}l${s * r * .5} ${-r * .5}`); },
  square(c, s, x, y, r) { c.beginPath(); c.roundRect(x - r, y - r, r * 2, r * 2, r * .2); rim(c, '#14243a'); c.fillStyle = '#7dffb0'; c.fillRect(x - r * .55, y - r * .55, r * 1.1, r * 1.1); c.fillStyle = '#14243a'; c.fillRect(x - r * .25 + X(r), y - r * .25 + Y(r), r * .5, r * .5); },
  glow(c, s, x, y, r) { const g = c.createRadialGradient(x, y, 0, x, y, r * 2.1); g.addColorStop(0, '#ffb35c'); g.addColorStop(1, '#ff5a2a00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.1, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - s * r, y + r * .7); c.lineTo(x + s * r * 1.3, y - r * 1.1); c.lineTo(x + s * r * .7, y + r * .7); c.closePath(); c.fillStyle = '#fff6c8'; c.fill(); },
  uneven(c, s, x, y, r) { const k = s < 0 ? 1.5 : .75; ball(c, x, y, r * k, r * k * 1.1, '#fffbe6'); oval(c, x + r * .1 + X(r) * k, y + s * r * .2 + Y(r), r * k * .3, r * k * .34, INK); if (s > 0) line(c, INK, r * .4, `M${x - r} ${y - r * 1.6}l${r * 2.1} ${r * .3}`); },
  flat(c, s, x, y, r) { ball(c, x, y, r * 1.05, r, '#fff'); oval(c, x + X(r) * 1.4, y + r * .3 + Y(r), r * .42, r * .48, INK); c.beginPath(); c.rect(x - r * 1.25, y - r * 1.2, r * 2.5, r * 1.15); rim(c, '#7a6a8a', 2); },
  tusk(c, s, x, y, r) { oval(c, x, y, r * 1.15, r * .95, INK); oval(c, x + X(r), y + Y(r), r * .5, r * .5, '#ff9a3a'); oval(c, x + X(r), y + Y(r), r * .2, r * .2, '#fff'); line(c, INK, r * .85, `M${x - s * r * 1.1} ${y - r * .7}Q${x} ${y - r * 1.7} ${x + s * r * 1.4} ${y - r * .8}`); },
  fang(c, s, x, y, r) { oval(c, x, y + r * .1, r * 1.35, r * 1.2, '#5a1c44'); ball(c, x, y, r * .85, r * .95, '#ffe9ee'); oval(c, x + X(r), y + Y(r), r * .45, r * .5, '#d8222f'); oval(c, x + X(r), y + Y(r), r * .18, r * .25, INK); line(c, INK, r * .3, `M${x - s * r * .7} ${y - r * 1.3}Q${x + s * r * .4} ${y - r * 2.1} ${x + s * r * 1.5} ${y - r * 1.5}`); },
  hollow(c, s, x, y, r) { oval(c, x, y, r * 1.1, r * 1.45, INK, s * .2); oval(c, x + X(r) * 1.4, y + r * .2 + Y(r) * 1.8, r * .28, r * .28, '#8ff7ff'); },
  dot(c, s, x, y, r) { oval(c, x, y, r * .65, r * .9, INK); oval(c, x - r * .15, y - r * .35, r * .25, r * .28, '#fff'); oval(c, x + s * r * .8, y + r * 1.4, r * .7, r * .4, '#ff7a9a88'); },
  pip(c, s, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); rim(c, '#fffdf4', 2.5); oval(c, x + X(r) * .7, y + Y(r) * .7, r * .62, r * .62, '#d8222f'); oval(c, x - r * .2 + X(r), y - r * .2 + Y(r), r * .2, r * .2, '#fff'); },
};
export function faceEyes(c, x, y, gap, r) {
  c.save(); c.lineCap = c.lineJoin = 'round';
  for (const s of [-1, 1]) { const a = x + s * gap;
    if (mood.feel === 'hurt' && mood.style !== 'cool') { line(c, INK, r * .5, `M${a - s * r * .8} ${y - r * .8}L${a + s * r * .7} ${y}L${a - s * r * .8} ${y + r * .8}`); continue; }
    if (mood.feel === 'blink' && !['cool', 'glow', 'hollow', 'square'].includes(mood.style)) { line(c, INK, r * .5, `M${a - r} ${y}Q${a} ${y + r * .8} ${a + r} ${y}`); continue; }
    EYES[mood.style](c, s, a, y, r); if (mood.feel === 'wind') { oval(c, a, y, r * 1.5, r * 1.5, '#ff3b4f44'); oval(c, a + X(r), y + Y(r), r * .3, r * .3, '#ffe25e'); }
    if (mood.rage && !['cool', 'glow'].includes(mood.style)) { const k = mood.rage, up = k === 2 ? -.35 : .5 + k * .12; line(c, INK, r * .42, `M${a - s * r * 1.05} ${y - r * (1.25 - up)}L${a + s * r * 1.15} ${y - r * (1.45 + up * .5)}`); if (k > 2 && mood.style !== 'hollow') for (const q of [-.5, .4]) line(c, '#d8222f', r * .13, `M${a + s * r * .95} ${y + q * r * .6}l${-s * r * .4} ${r * .12}`); } }
  c.restore();
}
const mouth = (c, x, y, w, h, dark, curve = 2) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + h * curve, x + w, y); c.closePath(); rim(c, dark, 2); };
const fangs = (c, x, y, list) => { for (const [a, w, l] of list) { c.beginPath(); c.moveTo(x + a - w, y); c.lineTo(x + a + w, y); c.lineTo(x + a, y + l); c.closePath(); rim(c, '#fff', 1.2); } };
const teeth = (c, x, y, w, h, n) => { c.beginPath(); c.roundRect(x - w, y, w * 2, h, h * .3); rim(c, '#fffbe6', 2); for (let i = 1; i < n; i++) line(c, INK, 2.2, `M${x - w + i * w * 2 / n} ${y}v${h}`); };
const MOUTHS = {
  cool(c, x, y, w, h) { line(c, INK, 5, `M${x - w * .7} ${y + h * .5}Q${x + w * .2} ${y + h} ${x + w * .8} ${y}`); },
  tired(c, x, y, w, h) { line(c, INK, 4.5, `M${x - w} ${y + h * .8}q${w * .33} ${-h} ${w * .66} 0t${w * .66} 0t${w * .66} 0`); oval(c, x + w * .7, y + h * 1.1, 3, 5, '#8ed8ff'); },
  beady(c, x, y, w, h) { teeth(c, x, y, w * .7, h * .6, 5); },
  round(c, x, y, w, h, n, d) { c.beginPath(); c.ellipse(x, y + h * .7, w * .6, h * .95, 0, 0, TAU); rim(c, d, 2); oval(c, x, y + h * 1.2, w * .36, h * .36, '#ff7a8a'); },
  bug(c, x, y, w, h) { for (const s of [-1, 1]) line(c, INK, 5, `M${x + s * w * .2} ${y}Q${x + s * w * .9} ${y + h * .2} ${x + s * w * .25} ${y + h * 1.4}`); },
  slit(c, x, y, w, h, n, d) { mouth(c, x, y, w, h, d); fangs(c, x, y + 1, [[-w * .5, 4, h * .85], [w * .5, 4, h * .85]]); oval(c, x, y + h * .75, w * .22, h * .18, '#ff5f7a'); },
  lash(c, x, y, w, h) { c.beginPath(); c.ellipse(x, y + h * .5, w * .55, h * .5, 0, 0, TAU); rim(c, '#d8223f', 2); line(c, INK, 3, `M${x - w * .5} ${y + h * .5}q${w * .5} ${-h * .3} ${w} 0`); },
  square(c, x, y, w, h) { c.beginPath(); c.roundRect(x - w * .9, y, w * 1.8, h, 3); rim(c, '#14243a', 2.5); c.fillStyle = '#ff5f7a'; for (let i = 0; i < 6; i++) { const u = h * (.25 + (i * 7 % 4) * .16); c.fillRect(x - w * .75 + i * w * .26, y + h * .5 - u / 2, w * .16, u); } },
  glow(c, x, y, w, h) { c.beginPath(); c.moveTo(x - w, y); for (let i = 1; i <= 6; i++) c.lineTo(x - w + i * w / 3, y + (i % 2 ? h * .5 : 0)); for (let i = 6; i >= 0; i--) c.lineTo(x - w + i * w / 3, y + h * (i % 2 ? 1.2 : .8)); c.closePath(); c.strokeStyle = '#ff5a2a'; c.lineWidth = 7; c.stroke(); c.fillStyle = '#fff0a0'; c.fill(); },
  uneven(c, x, y, w, h, n, d) { mouth(c, x, y, w, h, d); for (const [a, k] of [[-.4, 1], [.35, .55]]) { c.beginPath(); c.roundRect(x + a * w - 5, y, 10, h * .6 * k + 3, 2); rim(c, '#fff6c8', 1.5); } },
  flat(c, x, y, w, h) { line(c, INK, 5.5, `M${x - w * .8} ${y + h * .4}h${w * 1.6}`); fangs(c, x, y + h * .4, [[-w * .5, 4, -h * .5], [w * .5, 4, -h * .5]]); },
  tusk(c, x, y, w, h, n, d) { mouth(c, x, y, w, h, d, 1.4); for (const s of [-1, 1]) { const p = new Path2D(`M${x + s * w * .55} ${y + h * .5}Q${x + s * w * 1.25} ${y + h * .3} ${x + s * w * 1.1} ${y - h * .9}Q${x + s * w * .7} ${y - h * .1} ${x + s * w * .3} ${y + h * .3}Z`); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(p); c.fillStyle = '#fff6dc'; c.fill(p); } },
  fang(c, x, y, w, h) { line(c, INK, 5, `M${x - w * .8} ${y}Q${x} ${y + h * .9} ${x + w * .8} ${y}`); fangs(c, x, y + h * .3, [[-w * .35, 3.5, h * .8], [w * .35, 3.5, h * .8]]); oval(c, x + w * .35, y + h * 1.4, 2.5, 4, '#d8222f'); },
  hollow(c, x, y, w, h) { oval(c, x, y + h * .8, w * .5, h * 1.2, INK); },
  dot(c, x, y, w, h) { line(c, INK, 4.5, `M${x - w * .6} ${y}q${w * .3} ${h} ${w * .6} 0q${w * .3} ${h} ${w * .6} 0`); },
  pip(c, x, y, w, h, n) { teeth(c, x, y, w, h * .9, n); },
};
export function faceMouth(c, x, y, w, h, n, dark) { c.save(); c.lineCap = c.lineJoin = 'round'; if (mood.feel === 'hurt') oval(c, x, y + h * .6, w * .45, h * .7, INK); else MOUTHS[mood.style](c, x, y, w, h, n, dark); c.restore(); }
