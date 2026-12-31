// Pictures for the Audio Dump: a sleeve for every stage's record, and the toilet that plays them.
import { STAGES, byId } from './run-data.mjs';
import { scene } from './run-scenes.mjs';
import { STUDIO } from './run-view.mjs';
import { TITLES, PARTS } from './run-dump.mjs';

const INK = '#241c2e', TAU = Math.PI * 2, { sin, cos, min, max, PI } = Math, FONT = 'system-ui,sans-serif';
// Background, second color, title color, layout. No two are alike.
const LOOK = {
  lab: ['#0f5e6b', '#7fe3d2', '#f4ffd8', 'round'], office: ['#5a3a22', '#d9b36a', '#fff1cf', 'bands'], locker: ['#b23c2a', '#ffc94d', '#fff', 'slant'], porta: ['#2f6b2c', '#ffe25a', '#fff', 'rays'], diner: ['#d63a3a', '#fff4e2', '#ffe25a', 'checks'], store: ['#2c4fa8', '#ff8f3c', '#fff', 'tag'],
  sewer: ['#25331f', '#8fbf3f', '#d9ff8a', 'rings'], beach: ['#f2a13c', '#1d8fa8', '#fff8dc', 'sun'], pool: ['#118ab2', '#9be8f5', '#fff', 'waves'], frozen: ['#cfe6f5', '#4f86b8', '#1c3f63', 'round'], haunted: ['#2a1a3d', '#8f5fc0', '#f0ddff', 'arch'], candy: ['#ff8fc4', '#fff0a8', '#7a1f5c', 'rays'],
  craps: ['#0f6b40', '#e3b341', '#fff6d0', 'tag'], commodus: ['#12525a', '#f0c65a', '#fff2c0', 'arch'], space: ['#131c3f', '#6b7fe0', '#e6ecff', 'rings'], web: ['#101a36', '#3fe0b0', '#c8fff0', 'window'], hell: ['#3a0d12', '#ff5a2b', '#ffe0b0', 'slant'],
};
const box = (c, x, y, w, h, r, f, line = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); } };
const oval = (c, x, y, a, b, f, line = 0) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); } };
/** Where the picture of the stage shows through, on a 300 x 300 sleeve. */
const WINDOW = {
  round: c => c.arc(150, 134, 106, 0, TAU), rings: c => c.arc(150, 134, 84, 0, TAU), sun: c => { c.moveTo(24, 206); c.arc(150, 206, 126, PI, 0); c.closePath(); }, arch: c => { c.moveTo(40, 218); c.lineTo(40, 120); c.arc(150, 128, 110, PI, 0); c.lineTo(260, 218); c.closePath(); },
  bands: c => c.roundRect(28, 56, 244, 150, 10), slant: c => { c.moveTo(0, 62); c.lineTo(300, 16); c.lineTo(300, 184); c.lineTo(0, 224); c.closePath(); }, rays: c => { for (let i = 0; i < 24; i++) { const r = i % 2 ? 96 : 116, a = i / 24 * TAU; c[i ? 'lineTo' : 'moveTo'](150 + cos(a) * r, 128 + sin(a) * r); } c.closePath(); },
  checks: c => c.roundRect(34, 34, 232, 176, 8), tag: c => { c.moveTo(20, 44); c.lineTo(238, 22); c.lineTo(284, 116); c.lineTo(238, 206); c.lineTo(20, 206); c.closePath(); }, waves: c => { c.moveTo(0, 30); c.lineTo(300, 30); c.lineTo(300, 196); for (let x = 300; x >= 0; x -= 6) c.lineTo(x, 200 + sin(x / 19) * 10); c.closePath(); }, window: c => c.roundRect(20, 50, 260, 160, [0, 0, 10, 10]),
};
function backdrop(c, kind, a, b) {
  c.fillStyle = a; c.fillRect(0, 0, 300, 300); c.fillStyle = b; c.globalAlpha = .5;
  if (kind === 'round') for (let y = 12; y < 300; y += 22) for (let x = y / 22 % 2 < 1 ? 11 : 22; x < 300; x += 22) { c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); }
  if (kind === 'bands') for (let i = 0; i < 12; i++) c.fillRect(0, i * 26, 300, 8 + i % 3 * 4);
  if (kind === 'slant') for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 40, 300); c.lineTo(i * 40 + 18, 300); c.lineTo(i * 40 + 118, 0); c.lineTo(i * 40 + 100, 0); c.fill(); }
  if (kind === 'rays' || kind === 'sun') for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(150, kind === 'sun' ? 206 : 128); c.arc(150, kind === 'sun' ? 206 : 128, 330, i / 16 * TAU, (i + .5) / 16 * TAU); c.fill(); }
  if (kind === 'checks') for (let y = 0; y < 15; y++) for (let x = y % 2; x < 15; x += 2) c.fillRect(x * 20, y * 20, 20, 20);
  if (kind === 'rings') { c.strokeStyle = b; c.lineWidth = 11; for (let r = 104; r < 260; r += 24) { c.beginPath(); c.arc(150, 134, r, 0, TAU); c.stroke(); } }
  if (kind === 'waves') { c.strokeStyle = b; c.lineWidth = 7; for (let y = 218; y < 310; y += 20) { c.beginPath(); for (let x = 0; x <= 300; x += 6) c.lineTo(x, y + sin(x / 19) * 7); c.stroke(); } }
  if (kind === 'tag') { c.beginPath(); c.moveTo(0, 300); c.lineTo(300, 0); c.lineTo(300, 300); c.fill(); }
  if (kind === 'arch') for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 37 - 14, 0); c.lineTo(i * 37 + 4, 34); c.lineTo(i * 37 + 22, 0); c.fill(); }
  if (kind === 'window') { for (let x = 0; x < 300; x += 25) c.fillRect(x, 0, 2, 300); for (let y = 0; y < 300; y += 25) c.fillRect(0, y, 300, 2); }
  c.globalAlpha = 1;
}
/** Words over as few lines as fit. */
function lines(c, text, wide) { const out = ['']; for (const w of text.split(' ')) { const t = (out.at(-1) + ' ' + w).trim(); if (c.measureText(t).width > wide && out.at(-1)) out.push(w); else out[out.length - 1] = t; } return out; }
/** A sleeve, filling a square canvas. */
export function sleeve(canvas, id, gold = false) {
  const c = canvas.getContext('2d'), k = canvas.width / 300, x = byId(STAGES, id), [a, b, ink, kind] = LOOK[id], art = document.createElement('canvas'); art.width = 480; art.height = 300; scene(art, x, 3.1, { small: true, calm: true });
  c.setTransform(k, 0, 0, k, 0, 0); c.lineJoin = c.lineCap = 'round'; backdrop(c, kind, a, b); c.save(); c.beginPath(); WINDOW[kind](c); c.clip(); c.drawImage(art, 70, 20, 340, 280, 0, 0, 300, 247); c.restore(); c.beginPath(); WINDOW[kind](c); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = b; c.lineWidth = 4; c.stroke();
  if (kind === 'window') { box(c, 20, 28, 260, 24, [10, 10, 0, 0], b, 4); ['#ff6b6b', '#ffd84f', '#7ee081'].forEach((f, i) => oval(c, 36 + i * 17, 40, 5, 5, f)); }
  let size = 40, rows; do { c.font = `900 ${size}px ${FONT}`; rows = lines(c, TITLES[id].toUpperCase(), 272); size -= 2; } while ((rows.length > 2 || rows.some(r => c.measureText(r).width > 276)) && size > 16);
  const step = size * 1.02, top = (gold ? 274 : 286) - step * (rows.length - 1); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; rows.forEach((r, i) => { c.strokeStyle = ink === '#1c3f63' || ink === '#7a1f5c' ? '#fff' : INK; c.lineWidth = 9; c.strokeText(r, 150, top + i * step); c.fillStyle = ink; c.fillText(r, 150, top + i * step); });
  c.save(); c.translate(262, 38); oval(c, 0, 0, 29, 29, '#fffdf4', 4); c.drawImage(STUDIO.picture(x.icon, 96), -21, -21, 42, 42); c.restore();
  if (gold) { const g = c.createLinearGradient(0, 0, 300, 300); g.addColorStop(0, '#fff3b0'); g.addColorStop(.35, '#e0a51c'); g.addColorStop(.55, '#fff0a0'); g.addColorStop(1, '#b57a12'); c.strokeStyle = g; c.lineWidth = 20; c.strokeRect(6, 6, 288, 288); c.strokeStyle = '#6b4308'; c.lineWidth = 2; c.strokeRect(17, 17, 266, 266); }
  c.setTransform(1, 0, 0, 1, 0, 0);
}
/** A record, seen from above at a slant. turn spins the label. */
function disc(c, x, y, r, flat, turn, id, gold) {
  const [a, b] = LOOK[id] || ['#444', '#999']; c.save(); c.translate(x, y); c.scale(1, flat); oval(c, 0, 4 / flat, r, r, INK); oval(c, 0, 0, r, r, gold ? '#e8ab24' : '#2f2c40', 5);
  c.strokeStyle = gold ? '#b57a12' : '#5a5672'; c.lineWidth = 1.6; for (const q of [.86, .74, .62, .5]) { c.beginPath(); c.arc(0, 0, r * q, 0, TAU); c.stroke(); }
  c.rotate(turn); c.fillStyle = '#ffffff30'; for (const s of [0, PI]) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * .94, s, s + .42); c.fill(); }
  oval(c, 0, 0, r * .38, r * .38, a, 3); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * .36, 0, PI); c.fillStyle = b; c.fill(); oval(c, 0, 0, r * .06, r * .06, '#fff'); c.restore();
}
const NAMES = { lead: 'Melody', comp: 'Chords', bass: 'Bass', drums: 'Drums' }, HUES = { lead: '#ffd84f', comp: '#7fe3d2', bass: '#ff8fa8', drums: '#a9b8ff' };
export const partName = k => NAMES[k];
/** The jukebox. o: { id, playing, turn, pulse: {lead..}, beat, golds: [stage], calm, swap: 0..1 while records change, guest: canvas, come: 0..1, parts: [], taste: 0..1 } */
export function jukebox(canvas, o) {
  const c = canvas.getContext('2d'), k = canvas.width / 480, H = canvas.height / k, [a, b] = LOOK[o.id] || ['#335', '#99b']; c.setTransform(k, 0, 0, k, 0, 0); c.lineJoin = c.lineCap = 'round'; const low = H - 62, kick = o.calm ? 0 : o.pulse.drums || 0;
  // A tiled wall in the colors of the sleeve, with the gold records on it.
  c.fillStyle = a; c.fillRect(0, 0, 480, H); c.fillStyle = '#ffffff14'; for (let y = 0; y < low; y += 26) for (let x = (y / 26 % 2) * 24 - 24; x < 480; x += 48) box(c, x + 1.5, y + 1.5, 45, 23, 3, '#ffffff12'); c.fillStyle = '#0b1b3066'; c.fillRect(0, low, 480, 62); c.fillStyle = INK; c.fillRect(0, low - 3, 480, 5);
  o.golds.forEach((id, i) => { const x = 18 + i * 27; if (x < 470) { oval(c, x, 17, 11, 11, '#e8ab24', 2.5); oval(c, x, 17, 4.500, 4.500, LOOK[id][0]); } });
  // Four pipes, one for each part of the band. They fill to what is sounding.
  PARTS.forEach((p, i) => { const x = 22 + i * 32, on = o.playing && o.parts.includes(p), v = on ? o.calm ? .7 : .18 + .82 * (o.pulse[p] || 0) : 0, y0 = 62, h = low - 88; box(c, x, y0, 22, h, 8, '#0b1b30', 4); if (v) { const q = h * v; c.save(); c.beginPath(); c.roundRect(x + 3, y0 + 3, 16, h - 6, 6); c.clip(); c.fillStyle = HUES[p]; c.fillRect(x, y0 + h - q, 22, q); c.fillStyle = '#ffffff55'; c.fillRect(x + 5, y0 + h - q, 4, q); c.restore(); } box(c, x - 3, y0 + h - 6, 28, 12, 4, on ? HUES[p] : '#5b6b80', 3); });
  // The throne: tank, bowl, seat, and the record on the seat.
  const x = 254, y = low - 30, bump = kick * 3; c.save(); c.translate(x, y - bump); box(c, -46, -112, 92, 78, 12, '#f4f7f6', 5); box(c, -52, -122, 104, 17, 7, '#fff', 5); box(c, 24, -94, 24, 9, 4, '#d9b13c', 3); oval(c, -14, -76, 13, 13, '#26364a', 3); oval(c, 14, -76, 0, 0, INK); for (const [u, r] of [[-14, 9 + kick * 2.5], [-14, 4]]) oval(c, u, -76, r, r, r > 5 ? '#4b607a' : '#ffd84f');
  c.beginPath(); c.moveTo(-74, -14); c.bezierCurveTo(-70, 30, -44, 34, -34, 58); c.lineTo(34, 58); c.bezierCurveTo(44, 34, 70, 30, 74, -14); c.closePath(); c.fillStyle = '#e8eeee'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.fillStyle = '#c8d4d8'; c.beginPath(); c.moveTo(20, 54); c.bezierCurveTo(34, 26, 60, 24, 68, -6); c.bezierCurveTo(60, 34, 40, 36, 34, 54); c.fill();
  oval(c, 0, -14, 84, 27, '#fff', 5); oval(c, 0, -14, 66, 19, '#5cc0de', 3);
  if (o.swap < 1) { const u = o.swap; if (u < .5) disc(c, 0, -16 + u * 14, 74 * (1 - u * 1.9), .32, o.turn + u * 26, o.was || o.id, false); else disc(c, 0, -16 - (1 - u) * 150, 74, .32, o.turn, o.id, o.golds.includes(o.id)); for (let i = 0; i < 6 && u < .6; i++) oval(c, sin(i * 2.4) * 56, -20 - u * 60 - i * 3, 5, 5, '#bfefff', 2); }
  else disc(c, 0, -16, 74, .32, o.turn, o.id, o.golds.includes(o.id));
  // A toilet brush for a tone arm.
  c.save(); c.translate(84, -66); c.rotate(o.playing && o.swap >= 1 ? .62 + (o.calm ? 0 : kick * .02) : .12); box(c, -7, -4, 14, 14, 5, '#ffd84f', 3); c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, 44); c.stroke(); c.strokeStyle = '#7fb0d8'; c.lineWidth = 5; c.stroke(); box(c, -9, 40, 18, 21, 6, '#fff', 3.5); c.strokeStyle = '#b9c6d2'; c.lineWidth = 2; for (const q of [-4, 0, 4]) { c.beginPath(); c.moveTo(q, 44); c.lineTo(q, 57); c.stroke(); } c.restore(); c.restore();
  // The guest has a spot of light and a rug of its own.
  if (o.guest) { const u = min(1, o.come), slide = (1 - u) ** 3 * 160, hop = o.calm ? 0 : kick * 9, s = 142 + (o.calm ? 0 : kick * 6); c.fillStyle = '#fff6c422'; c.beginPath(); c.moveTo(396, 0); c.lineTo(424, 0); c.lineTo(474, low + 34); c.lineTo(346, low + 34); c.fill(); oval(c, 410, low + 30, 62, 15, b, 4); c.drawImage(o.guest, 403 - s / 2 + slide, low + 40 - s - hop * .4 - 6, s, s - (o.calm ? 0 : kick * 6)); }
  // Counting the bar.
  if (o.playing) for (let i = 0; i < (o.beats || 4); i++) oval(c, 210 + i * 22, H - 12, 6, 6, i === o.beat ? '#ffd84f' : '#0b1b30', 2.5);
  if (o.taste !== undefined) { box(c, 19, 40, 124, 11, 5, '#0b1b30', 3); box(c, 21, 42, max(6, 120 * o.taste), 7, 3, '#ff8fa8'); } c.setTransform(1, 0, 0, 1, 0, 0);
}
for (const s of STAGES) if (!LOOK[s.id]) throw Error('No sleeve for ' + s.id);
