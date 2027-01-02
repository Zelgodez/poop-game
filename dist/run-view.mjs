// Butt Survivors artwork. Everything is drawn by code: each creature is painted once
// to a small canvas in the sandbox's ink-outline cartoon style, then reused.
import { runway, scars, takeover } from './run-hazards.mjs';
import { FIGHTS } from './run-fights.mjs';
import { foeShots } from './run-bolts.mjs';
import { TYPES, typeOf, describe, STYLES, BUTTS, WEAPONS, ENEMIES, BOSSES, GOBLIN, PATCHES, PATCH_CELL, patchIn, mix, byId } from './run-data.mjs';
import { hasIcon, paintIcon } from './run-art.mjs';
import { isPin, paintPin } from './run-pins.mjs';
import { moreFoes, moreDeco } from './run-cast.mjs';
import { deco6, UNDER_CREASE, pose6, behind, onTop, shots6, WAVE6, trail6, under6, over6 } from './run-cast6.mjs';
import { deco7, UNDER7, last7, pose7, onTop7, shots7, WAVE7, trail7, under7, over7 } from './run-cast7.mjs';
import { secretFoes, outfits, objects, under, over, above } from './run-extras.mjs';
import { moreFoes2, outfits2, objects2 } from './run-cast2.mjs';
import { moreFoes3, outfits3 } from './run-cast3.mjs';
import { moreFoes4, outfits4 } from './run-cast4.mjs';
import { moreFoes5 } from './run-cast5.mjs';
import { temple } from './run-temple.mjs';
import { scenery, crowded, soften } from './run-scenery.mjs';
import { errands } from './run-commodus.mjs';
import { layered, place, shows } from './run-looks.mjs';
import { GEAR, fileOf } from './run-dossier.mjs';
import { gearArt, trail, aura } from './run-gear.mjs';
import { rigs, DYING } from './run-rig.mjs';
import { mood, faceEyes } from './run-faces.mjs';
import { SECRETS, OUTFITS } from './run-lore.mjs';
import { MONSTERS } from './run-monsters.mjs';
const TAU = Math.PI * 2, INK = '#2b2033';
const cache = new Map();
function sprite(key, size, draw) {
  if (!cache.has(key)) { const el = document.createElement('canvas'); el.width = el.height = size; const c = el.getContext('2d'); c.translate(size / 2, size / 2); c.lineJoin = c.lineCap = 'round'; draw(c); cache.set(key, el); }
  return cache.get(key);
}
const oval = (c, x, y, rx, ry, fill, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU); c.fillStyle = fill; c.fill(); };
function ink(c, fill, width = 5) { c.strokeStyle = INK; c.lineWidth = width * 2; c.stroke(); c.fillStyle = fill; c.fill(); }
const circle = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const box = (c, x, y, w, h, r = 6) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const poly = (c, ...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
function stroke(c, color, width, ...p) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
function star(c, x, y, r, fill) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = i % 2 ? r * .32 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.closePath(); c.fillStyle = fill; c.fill(); }
function eyes(c, x, y, gap = 13, r = 8, mad = true) {
  if (mood.style) return faceEyes(c, x, y, gap, r);
  for (const s of [-1, 1]) { oval(c, x + s * gap, y, r, r * 1.15, '#fff'); oval(c, x + s * gap + 2, y + 2, r * .5, r * .6, INK); if (mad) stroke(c, INK, 4, [x + s * (gap + r), y - r * 1.5], [x + s * (gap - r * .8), y - r * .7]); }
}

const KIT = { INK, oval, ink, circle, box, poly, stroke, star, eyes, TAU };
// ---- Butts ---------------------------------------------------------------
// The silhouette matches the sandbox body in render.mjs, minus springs.
function smooth(pts) { const p = new Path2D(); const l = pts.at(-1); p.moveTo((pts[0][0] + l[0]) / 2, (pts[0][1] + l[1]) / 2); pts.forEach((q, i) => { const n = pts[(i + 1) % pts.length]; p.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2); }); p.closePath(); return p; }
const hips = [[-.7, -.84], [-.35, -.86], [0, -.8], [.35, -.86], [.7, -.84], [.7, .3], [.3, .56], [0, .6], [-.3, .56], [-.7, .3]];
const DECO = {
  bubbles(c, r) { for (const [x, y, s] of [[-.9, .1, .1], [-.5, .4, .06], [.5, .25, .09], [.95, -.1, .07], [.75, .5, .05], [-.35, -.05, .05]]) { circle(c, x * r, y * r, s * r); c.strokeStyle = '#fff9'; c.lineWidth = r * .03; c.stroke(); oval(c, (x - .03) * r, (y - .03) * r, s * r * .3, s * r * .3, '#fffc'); } },
  cracks(c, r) { stroke(c, '#3c4140', r * .035, [-.95 * r, -.5 * r], [-.72 * r, -.3 * r], [-.8 * r, -.1 * r], [-.55 * r, .1 * r]); stroke(c, '#3c4140', r * .035, [.6 * r, .55 * r], [.7 * r, .3 * r], [.95 * r, .2 * r]); for (const [x, y] of [[-1, .35], [-.8, .5], [.45, -.6], [.6, -.66]]) oval(c, x * r, y * r, r * .13, r * .07, '#7d9b55'); },
  knot(c, r) { stroke(c, '#722c2a', r * .05, [0, .72 * r], [.08 * r, .9 * r], [-.05 * r, 1.05 * r]); poly(c, [-.12 * r, .78 * r], [.12 * r, .78 * r], [0, .6 * r]); ink(c, '#db6547', r * .035); for (const s of [-1, 1]) { c.save(); c.translate(s * .85 * r, -.45 * r); c.rotate(-.6 * s); oval(c, 0, 0, r * .09, r * .2, '#fff8'); c.restore(); } },
  spikes(c, r) { for (const [x, y] of [[-1.05, -.3], [-.7, -.55], [-.95, .2], [-.5, .1], [-.65, .55], [.5, -.45], [.95, -.4], [.7, 0], [1.05, .15], [.55, .5]]) for (const a of [-.6, 0, .6]) stroke(c, '#fbffe0', r * .03, [x * r, y * r], [(x + Math.sin(a) * .13) * r, (y - Math.cos(a) * .13) * r]); c.save(); c.translate(.35 * r, -.92 * r); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; circle(c, Math.cos(a) * r * .12, Math.sin(a) * r * .12, r * .09); ink(c, '#ff7fb0', r * .018); } oval(c, 0, 0, r * .08, r * .08, '#ffe25e'); c.restore(); },
  ice(c, r) { for (let i = 0; i < 9; i++) { const x = (-1.05 + i * .262) * r, l = (.16 + (i * 7 % 4) * .06) * r, y = (.62 - Math.abs(Math.abs(x / r) - .6) * .25) * r; poly(c, [x - r * .08, y], [x + r * .08, y], [x, y + l]); ink(c, '#e4fbff', r * .02); } for (const [x, y] of [[-.75, -.2], [.85, .1], [.45, -.5]]) for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; stroke(c, '#fff', r * .03, [x * r - Math.cos(a) * r * .1, y * r - Math.sin(a) * r * .1], [x * r + Math.cos(a) * r * .1, y * r + Math.sin(a) * r * .1]); } },
  flames(c, r) { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 1.2 * r, .55 * r); c.quadraticCurveTo(s * 1.25 * r, 0, s * .95 * r, -.25 * r); c.quadraticCurveTo(s * 1.0 * r, .05 * r, s * .8 * r, .1 * r); c.quadraticCurveTo(s * .82 * r, -.1 * r, s * .6 * r, -.2 * r); c.quadraticCurveTo(s * .7 * r, .3 * r, s * .35 * r, .72 * r); c.closePath(); c.fillStyle = '#ffc93d'; c.fill(); oval(c, s * .8 * r, .5 * r, r * .2, r * .25, '#fff0a0'); } },
  panel(c, r) { box(c, -1.05 * r, -.35 * r, .62 * r, .45 * r, r * .06); ink(c, '#2e4a62', r * .03); [['#ff5d5d', 0], ['#ffd84f', 1], ['#6dff8d', 2]].forEach(([f, i]) => oval(c, (-.92 + i * .18) * r, -.2 * r, r * .06, r * .06, f)); stroke(c, '#7fe3ff', r * .04, [-.95 * r, 0], [-.55 * r, 0]); for (const [x, y] of [[-1.1, .35], [1.12, .3], [.35, -.68], [.95, -.55], [.5, .6]]) { oval(c, x * r, y * r, r * .06, r * .06, '#23384c'); oval(c, (x - .015) * r, (y - .015) * r, r * .03, r * .03, '#dcebf5'); } stroke(c, '#23384c', r * .05, [.6 * r, -.85 * r], [.7 * r, -1.2 * r]); oval(c, .7 * r, -1.22 * r, r * .09, r * .09, '#ff5d5d'); },
  sparkle(c, r) { for (const [x, y, s] of [[-.85, -.4, .2], [.6, .3, .16], [1, -.35, .24], [-.45, .35, .12], [-1.05, .25, .1]]) star(c, x * r, y * r, s * r, '#fffef0'); },
  stitches(c, r) { const seam = (x, y, a, n) => { c.save(); c.translate(x * r, y * r); c.rotate(a); stroke(c, '#333f33', r * .035, [0, 0], [n * .11 * r, 0]); for (let i = 0; i < n; i++) stroke(c, '#333f33', r * .03, [(i + .5) * .11 * r, -.07 * r], [(i + .5) * .11 * r, .07 * r]); c.restore(); }; seam(-1.05, -.25, .5, 5); seam(.5, .35, -.5, 5); oval(c, .8 * r, -.35 * r, r * .2, r * .15, '#7d4458'); oval(c, .8 * r, -.35 * r, r * .12, r * .08, '#a85d6e'); },
  leaf(c, r) { stroke(c, '#5f3b22', r * .1, [0, -.72 * r], [.05 * r, -1.08 * r]); c.save(); c.translate(.32 * r, -1.02 * r); c.rotate(-.35); c.beginPath(); c.ellipse(0, 0, r * .33, r * .14, 0, 0, TAU); ink(c, '#79c34d', r * .035); stroke(c, '#3f7a32', r * .025, [-.25 * r, 0], [.25 * r, 0]); c.restore(); for (const s of [-1, 1]) oval(c, s * .85 * r, .2 * r, r * .22, r * .15, '#ff5f6e55'); },
  stripes(c, r, body) { c.save(); c.clip(body); for (const y of [-.42, .02, .46]) { c.beginPath(); c.moveTo(-1.6 * r, y * r); c.quadraticCurveTo(0, (y + .16) * r, 1.6 * r, y * r); c.strokeStyle = '#3a2a1c'; c.lineWidth = r * .19; c.stroke(); } c.restore(); },
  crown(c, r) { poly(c, [-.42 * r, -.8 * r], [-.5 * r, -1.28 * r], [-.22 * r, -1.02 * r], [0, -1.4 * r], [.22 * r, -1.02 * r], [.5 * r, -1.28 * r], [.42 * r, -.8 * r]); ink(c, '#ffd24a', r * .045); [['#e23b5e', 0], ['#4cbde4', -.25], ['#4cbde4', .25]].forEach(([f, x]) => oval(c, x * r, -.91 * r, r * .06, r * .06, f)); for (const [x, y] of [[-.5, -1.3], [0, -1.42], [.5, -1.3]]) oval(c, x * r, y * r, r * .06, r * .06, '#fff3a9'); },
  'stars:back'(c, r) { ringed(c, r, false); },
  stars(c, r) { for (const [x, y, s] of [[-.9, -.3, .12], [-.5, .3, .07], [.5, -.4, .08], [1, -.28, .14], [.56, .68, .06], [-1.05, .3, .06], [-.6, -.6, .06]]) star(c, x * r, y * r, s * r, '#fff'); ringed(c, r, true); },
};
/** The ring of Uranus: all of it behind the planet, then its near half again in front, so it goes the whole way round. */
function ringed(c, r, near) {
  c.save(); c.scale(r / 100, r / 100); c.translate(0, 4); c.rotate(-.2); if (near) { c.beginPath(); c.rect(-230, 0, 460, 90); c.clip(); c.beginPath(); c.ellipse(0, 11, 150, 44, 0, .2, Math.PI - .2); c.strokeStyle = '#19153955'; c.lineWidth = 18; c.stroke(); }
  const hoop = (x, y, x2, y2, fill) => { c.beginPath(); c.ellipse(0, 0, x, y, 0, 0, TAU); c.ellipse(0, 0, x2, y2, 0, 0, TAU, true); c.fillStyle = fill; c.fill(); };
  hoop(193, 55, 147, 29, '#191539'); hoop(187, 50, 168, 39.500, '#7ae9df'); hoop(187, 50, 180, 46, '#c5fbf4'); hoop(163.500, 36.500, 153, 33, '#ffb98a'); c.restore();
}
Object.assign(DECO, moreDeco(KIT), deco6(KIT), deco7(KIT));
const CLIPPED = ['stripes', 'disco', ...UNDER_CREASE, ...UNDER7];
function paintButt(c, def, r) {
  const [base, shade, light, line] = def.tones; c.save(); c.scale(def.w || 1, def.h || 1); c.lineJoin = c.lineCap = 'round';
  const place = (k, oy) => smooth(hips.map(([x, y]) => [x * k * r, (y * k + oy) * r]));
  const lobe = (s, k, ox, oy) => smooth(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, u = Math.sin(a), v = Math.cos(a); return [(s * (.6 + .03 * u) + v * (.8 + .07 * u) * k + ox) * r, (u * .9 * k + oy) * r]; }));
  const body = new Path2D(); body.addPath(place(1, 0)); for (const s of [-1, 1]) body.addPath(lobe(s, 1, 0, 0));
  DECO[def.deco + ':back']?.(c, r, body); c.globalAlpha = def.sheer || 1; c.strokeStyle = line; c.lineWidth = r * .13; if (def.sheer) c.setLineDash([r * .2, r * .17]); c.stroke(body); c.setLineDash([]); c.fillStyle = shade; c.fill(body); c.save(); c.clip(body);
  c.fillStyle = base; c.fill(place(.95, -.06)); for (const s of [-1, 1]) c.fill(lobe(s, .93, -.04, -.08));
  c.globalAlpha = .5 * (def.sheer || 1); c.fillStyle = light; for (const s of [-1, 1]) c.fill(lobe(s, .5, -.16, -.26)); c.restore(); c.globalAlpha = 1;
  if (CLIPPED.includes(def.deco)) DECO[def.deco](c, r, body);
  const [seam, long] = def.crease || [line, 1.12], crease = []; for (let i = 0; i <= 16; i++) { const t = i / 16; crease.push([-Math.sin(t * Math.PI) * r * .035, (-.5 + t * long) * r]); } for (let i = 16; i >= 0; i--) { const t = i / 16; crease.push([Math.sin(t * Math.PI) * r * .03, (-.5 + t * long) * r]); }
  c.fillStyle = seam; c.fill(smooth(crease)); last7(c, def, r, KIT); if (!CLIPPED.includes(def.deco)) DECO[def.deco]?.(c, r, body); c.restore();
}
const buttSprite = def => def.tint ? repaint(def) : sprite('butt' + def.id, 320, c => paintButt(c, def, 78));
/** Mastery colors: 1 turns every color around, 2 casts the whole butt in gold (or in porcelain, if it was gold already). Done by hand, as not every browser can filter a canvas. */
function repaint(def) {
  const key = `butt${def.id}~${def.tint}`; if (cache.has(key)) return cache.get(key); const { tint, ...plain } = def, from = buttSprite({ ...plain, tint: 0, tones: def.old || def.tones }), out = document.createElement('canvas'); out.width = from.width; out.height = from.height; const c = out.getContext('2d'); c.drawImage(from, 0, 0);
  const img = c.getImageData(0, 0, out.width, out.height), d = img.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) [d[i], d[i + 1], d[i + 2]] = shade(d[i], d[i + 1], d[i + 2], def); c.putImageData(img, 0, 0); cache.set(key, out); return out;
}
const CAST = { ink: [[8, 9, 16], [34, 36, 56], [84, 90, 128], [214, 224, 255]], candy: [[96, 30, 84], [240, 122, 184], [255, 190, 224], [240, 250, 255]], gold: [[58, 32, 12], [196, 128, 30], [255, 214, 84], [255, 250, 214]], bowl: [[38, 44, 66], [142, 160, 190], [226, 236, 246], [255, 255, 255]] };
function shade(r, g, b, def) {
  const l = (r * .3 + g * .59 + b * .11) / 255; if (def.tint >= 2) { const m = CAST[def.tint === 3 ? 'ink' : def.tint === 4 ? 'candy' : ['gold', 'goldthrone', 'butter', 'bee', 'holy'].includes(def.id) ? 'bowl' : 'gold'], u = Math.min(2.999, l * 3), i = Math.floor(u), k = u - i; return m[i].map((v, n) => v + (m[i + 1][n] - v) * k); }
  const top = Math.max(r, g, b), low = Math.min(r, g, b), span = top - low; if (span < 30 && def.grey) { const [p, q, o] = def.grey; return [r * p, g * q, b * o].map(v => Math.min(255, v)); } if (span < 14) return [r, g, b]; const turn = def.hue || 150, a = turn * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), y = l * 255, u = r - y, w = b - y, u2 = u * cs - w * sn, w2 = u * sn + w * cs; return [y + u2, y - (u2 * .3 + w2 * .11) / .59, y + w2].map(v => Math.max(0, Math.min(255, v)));
}
const dyes = new Map(), hex = v => '#' + v.map(n => Math.round(n).toString(16).padStart(2, '0')).join('');
/** The same butt in one of its mastery colors. Only the paint changes. */
export function dyed(def, tint) { if (!tint) return def; const key = def.id + tint; if (!dyes.has(key)) { const next = { ...def, tint, old: def.tones, hue: 110 + def.id.length * 37 % 140 }; { const [p, q, o] = [1, 3, 5].map(i => parseInt(def.tones[0].slice(i, i + 2), 16)); if (Math.max(p, q, o) - Math.min(p, q, o) < 40) next.grey = [[1.12, .72, .6], [.62, .95, 1.15], [.95, .7, 1.12]][def.id.length % 3]; } next.tones = def.tones.map(t => hex(shade(...[1, 3, 5].map(i => parseInt(t.slice(i, i + 2), 16)), next))); dyes.set(key, next); } return dyes.get(key); }
// Outfits, painted once each; run-looks.mjs decides what goes together and where it sits. Some also have a part that goes behind.
const WEAR = { ...outfits(KIT), ...outfits2(KIT), ...outfits3(KIT), ...outfits4(KIT), ...gearArt({ ...KIT, picture: (n, z) => picture(n, z) }, GEAR) };
/** Trails and glows move, so they are painted live: `floor` is the part that lies behind you, on the ground. */
const MOVING = new Map(GEAR.filter(o => o.slot === 'trail' || o.slot === 'aura').map(o => [o.id, o.gear])), AROUND = ['swarm', 'orbit', 'rays', 'rings'], fxKit = { ...KIT, picture: (n, z) => picture(n, z) };
function effects(c, fit, x, y, r, t, path, calm, floor) { for (const id of fit || []) { const g = MOVING.get(id); if (!g) continue; if (g.shape === 'aura') { if (floor !== true) aura(c, fxKit, g, x, y, r, t, calm); } else if (floor === undefined || floor !== AROUND.includes(g.way)) trail(c, fxKit, g, x, y, r, t, path, calm); } }
const following = (x, y, dir, t, r, k = 1) => Array.from({ length: 16 }, (_, i) => { const n = Math.floor(t * 9) - i, u = i + (t * 9) % 1; return { x: x - dir * u * r * .23 * k, y, n: n + 1e4 }; });
const fitSprite = (id, back) => WEAR[id + (back ? ':back' : '')] && sprite('fit' + id + (back ? 'b' : ''), 400, c => WEAR[id + (back ? ':back' : '')](c));
// Googly eyes: each pupil is loose in its eye, falls, gets thrown about by every move and bounces off the rim.
const REST = [[-40, -23, 33, 17, -.25, .97], [40, -17, 29, 14, .5, .86]]; // x, y, eye, pupil, where it sits when still
const EYES = { t: 0, vx: 0, vy: 0, y: 0, eyes: REST.map(e => ({ x: e[4], y: e[5], vx: 0, vy: 0 })) };
function rattle(p, o, t) {
  const dt = Math.min(.05, t - EYES.t), fresh = dt < 0 || t - EYES.t > .5, vy = (p.vy || 0) + (fresh || dt <= 0 ? 0 : (o.y - EYES.y) / dt); if (dt === 0) return;
  const ax = fresh ? 0 : (EYES.vx - p.vx) * .035 / dt, ay = fresh ? 0 : (EYES.vy - vy) * .035 / dt; EYES.t = t; EYES.vx = p.vx; EYES.vy = vy; EYES.y = o.y; if (fresh) return;
  const cap = v => Math.max(-160, Math.min(160, v)), gx = cap(ax), gy = cap(ay) + 26, cos = Math.cos(-o.rot), sin = Math.sin(-o.rot);
  EYES.eyes.forEach((e, i) => { const k = i ? 1.25 : .9, n = 3, h = dt / n; for (let j = 0; j < n; j++) {
    e.vx += (gx * cos - gy * sin) * k * h; e.vy += (gx * sin + gy * cos) * k * h; e.vx *= 1 - 1.6 * h; e.vy *= 1 - 1.6 * h; e.x += e.vx * h; e.y += e.vy * h;
    const d = Math.hypot(e.x, e.y); if (d > 1) { const nx = e.x / d, ny = e.y / d, into = e.vx * nx + e.vy * ny; e.x = nx; e.y = ny; if (into > 0) { e.vx -= into * nx * 1.6; e.vy -= into * ny * 1.6; } } } });
}
function pupils(c, def, z, live) { c.save(); c.scale(z / 320 * (def.w || 1), z / 320); REST.forEach(([x, y, r, q, rx, ry], i) => { const e = live ? EYES.eyes[i] : { x: rx, y: ry }, room = r - q - 4; oval(c, x + e.x * room, y + e.y * room, q, q, '#1b1530'); oval(c, x + e.x * room - q * .35, y + e.y * room - q * .4, q * .28, q * .28, '#ffffffcc'); }); c.restore(); }
/** Television rules: whatever is under this square gets the big pixels. */
let speck;
function mosaic(c, r) {
  if (!speck) { speck = document.createElement('canvas'); speck.width = speck.height = 6; }
  const m = c.getTransform(), at = m.transformPoint({ x: 0, y: .36 * r }), k = Math.hypot(m.a, m.b) * r * .4, s = speck.getContext('2d'), x = at.x - k, y = at.y - k; if (k < 1 || x < 0 || y < 0 || x + k * 2 > c.canvas.width || y + k * 2 > c.canvas.height) return;
  s.clearRect(0, 0, 6, 6); s.imageSmoothingEnabled = true; s.drawImage(c.canvas, x, y, k * 2, k * 2, 0, 0, 6, 6); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(speck, x, y, k * 2, k * 2);
  const z = k / 3; for (let i = 0; i < 36; i++) { const q = '213021302301120332101203302112030213'[i], w = Math.max(Math.abs(i % 6 - 2.5), Math.abs((i / 6 | 0) - 2.5)); c.fillStyle = q > 1 ? `rgba(120,30,30,${(q - 1) * (w < 1 ? .2 : .11)})` : `rgba(255,255,255,${(1 - q) * .16})`; c.fillRect(x + i % 6 * z, y + (i / 6 | 0) * z, z + .5, z + .5); }
  c.restore();
}
/** Eyewear reacts while you play: a glint wanders across it, lit lenses pulse, hits knock it up and low health cracks it. */
const LIVE = { t: 0, jolt: 0, weak: false, calm: false }, LOOKING = new Set(OUTFITS.filter(o => o.slot === 'eyes' && !['patch2', 'googly'].includes(o.gear?.shape || o.id)).map(o => o.id)), HATS = new Set(OUTFITS.filter(o => o.slot === 'hat').map(o => o.id)), isHat = id => HATS.has(id), GEAR_OF = new Map(GEAR.map(o => [o.id, o.gear])), LIT = ['glow', 'scope', 'pixelshades', 'alieneyes', 'galaxyeyes', 'spiral2', 'shutters2'];
function lenses(c, id) {
  const { t } = LIVE, g = GEAR_OF.get(id), one = ['monocle2', 'emblem'].includes(g?.shape) || id === 'monocle'; if (!LIVE.calm) { const u = (t * .32) % 1; if (u < .22) { const x = -74 + u / .22 * 148; star(c, x, -28 + Math.sin(u * 20) * 5, 15 * Math.sin(u / .22 * Math.PI), '#ffffffee'); } }
  if (g && LIT.includes(g.shape)) { const p = LIVE.calm ? .3 : .28 + .24 * Math.sin(t * 5), lit = LIVE.weak ? '#ff3b4f' : g.a; for (const s of [-1, 1]) { const q = c.createRadialGradient(s * 44, -23, 0, s * 44, -23, 48); q.addColorStop(0, lit); q.addColorStop(1, lit.slice(0, 7) + '00'); c.globalAlpha = p; c.fillStyle = q; c.beginPath(); c.arc(s * 44, -23, 48, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  if (LIVE.weak) { c.save(); for (const s of one ? [1] : [-1, 1]) { for (const [w, q] of [[6, INK], [2.5, '#fff']]) { stroke(c, q, w, [s * 26, -42], [s * 38, -26], [s * 30, -14], [s * 46, -2]); stroke(c, q, w, [s * 38, -26], [s * 58, -30], [s * 64, -18]); } } c.restore(); }
}
function dress(c, def, fit, z, back, live) {
  const worn = (fit || []).filter(Boolean), tilt = live && LIVE.weak, k = z * 400 / 320, w = def.w || 1;
  for (const id of layered(worn)) {
    if (id === 'mosaic') { if (!back) mosaic(c, z * 78 / 320); continue; } if (!back && !shows(id, worn)) continue;
    const im = fitSprite(id, back); if (!im) continue; const [x, y0, size] = place(id, worn), q = k * size, y = y0 - (def.deco === 'saucer' && !back && isHat(id) ? .14 : 0); // a hat goes on top of the dome
    const eyewear = live && !back && LOOKING.has(id), hop = live && !back && (eyewear || isHat(id)) ? LIVE.jolt * k * .045 : 0; if (tilt && !back && isHat(id)) { c.save(); c.rotate(.16); c.drawImage(im, x * k * w - q / 2 * w, y * k - q / 2 - hop, q * w, q); c.restore(); } else c.drawImage(im, x * k * w - q / 2 * w, y * k - q / 2 - hop, q * w, q); if (eyewear) { c.save(); c.translate(x * k * w, y * k - hop); c.scale(q * w / 400, q / 400); lenses(c, id); c.restore(); } if (id === 'googly') pupils(c, def, z, live);
  }
}
/** As in the sandbox: the cheeks stay put and a small opening shows low in the crease for a moment. */
function gape(c, def, r, open) {
  const [, shade, , line] = def.tones, y = .4 * r, k = Math.min(1, open * 1.3), w = .115 * r * k, h = .215 * r * (.55 + .45 * k), a = c.globalAlpha;
  c.save(); c.translate(0, y); c.scale(1, 1.15); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * .42); g.addColorStop(0, line); g.addColorStop(.45, shade); g.addColorStop(1, shade + '00'); c.globalAlpha = a * .6 * k; c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .42, 0, TAU); c.fill(); c.restore();
  c.globalAlpha = a * .45 * k; for (const s of [-1, 1]) for (const q of [-.75, -.1, .5]) stroke(c, line, r * .022, [s * (w + Math.cos(q) * r * .05), y + Math.sin(q) * h], [s * (w + Math.cos(q) * r * .19), y + Math.sin(q) * (h + r * .15)]);
  c.globalAlpha = a; c.beginPath(); c.ellipse(0, y, w * 1.35, h * 1.12, 0, 0, TAU); c.fillStyle = line; c.fill(); c.beginPath(); c.ellipse(0, y + h * .06, w, h * .9, 0, 0, TAU); c.fillStyle = '#1d0b12'; c.fill();
}
/** How a butt holds itself right now. p needs: moving, clock, air, turn, rush, lunge, vx, fx, fy. */
function pose(kind, p, t) {
  const on = p.moving, run = Math.sin(t * 13), o = { y: on ? -Math.abs(run) * 3 : -Math.sin(t * 3), rot: p.vx * .00035, sx: on ? 1 + Math.sin(t * 26) * .04 : 1 + Math.sin(t * 3) * .015, legs: on ? run : 0, stance: .5, show: true };
  const beat = n => Math.abs(Math.sin(p.clock / n * Math.PI));
  if (kind === 'bounce' || kind === 'leap') { const big = kind === 'leap' ? 62 : 34; o.y = -p.air * big * (p.low || 1); o.sx = p.air ? 1 - .16 * p.air : on ? 1.22 : o.sx; o.legs = 0; o.tuck = p.air; }
  if (kind === 'stomp') { const u = beat(.55); o.y = on ? -u * 9 : 0; o.sx = on ? 1.1 - u * .12 : 1; o.rot = on ? Math.sin(p.clock / .55 * Math.PI) * .1 : 0; o.legs = on ? Math.sin(p.clock / .55 * Math.PI) * 1.7 : 0; o.stance = .62; }
  if (kind === 'float') { o.y = -15 - Math.sin(t * 2.4) * 5; o.rot = p.vx * .0016 + Math.sin(t * 1.7) * .06; o.sx = 1; o.dangle = Math.sin(t * 3); }
  if (kind === 'roll' || kind === 'wheel') { o.rot = p.turn; o.y = 5; o.sx = 1; o.show = !on && Math.abs(p.vx) + Math.abs(p.vy || 0) < 40; if (o.show) { o.rot = 0; o.y = 0; } }
  if (kind === 'skate') { o.y = 0; o.rot = p.vx * .0014; o.sx = 1; o.legs = 0; o.stance = on ? .5 + Math.sin(t * 5) * .32 : .5; }
  if (kind === 'panic') { o.y = -Math.abs(Math.sin(t * 24)) * 5; o.rot = Math.sin(t * 24) * .13; o.legs = Math.sin(t * 24) * 1.5; o.stance = .6; }
  if (kind === 'march') { const q = Math.sign(Math.sin(t * 11)); o.y = on ? -(q + 1) * 2 : 0; o.rot = 0; o.sx = 1; o.legs = on ? q * 1.3 : 0; }
  if (kind === 'waddle') { o.rot = on ? Math.sin(t * 8) * .22 : 0; o.legs = on ? Math.sin(t * 8) : 0; o.stance = .65; }
  if (kind === 'lurch') { const q = Math.max(0, Math.sin(p.clock * 6.5)); o.rot = on ? (p.fx < 0 ? -1 : 1) * (q * .3 - .06) : .05; o.legs = on ? Math.sin(p.clock * 6.5) : 0; o.y = on ? q * 3 : 0; }
  if (kind === 'stroll') { o.y = on ? -Math.abs(Math.sin(t * 7)) * 3 : 0; o.legs = on ? Math.sin(t * 7) * .8 : 0; o.rot = Math.sin(t * 3.5) * .05; }
  if (kind === 'buzz') { o.y = -13 - Math.sin(t * 9) * 4; o.rot = p.vx * .0013; o.show = false; o.wings = Math.sin(t * 60); }
  if (kind === 'strut') { o.y = on ? -Math.abs(Math.sin(t * 6)) * 6 : 0; o.rot = on ? Math.sin(t * 6) * .13 : 0; o.legs = on ? Math.sin(t * 6) * 1.5 : 0; o.stance = .36; o.carpet = true; }
  if (kind === 'warp') { const u = on ? Math.min(1, p.clock / .14) : 1; o.y = -8 - Math.sin(t * 4) * 3; o.sx = .35 + .65 * u; o.rot = 0; o.show = false; }
  if (kind === 'stampede') { const q = t * (9 + p.rush * 9); o.y = on ? -Math.abs(Math.sin(q)) * (3 + p.rush * 7) : 0; o.rot = on ? Math.sin(q) * (.05 + p.rush * .14) : 0; o.legs = on ? Math.sin(q) * 1.4 : 0; }
  if (kind === 'sit') { const q = Math.sin(t * 5); o.y = on ? Math.abs(q) * -2 : -Math.sin(t * 2) * 1.5; o.rot = p.turn || (on ? q * .09 : 0); o.sx = on ? 1.04 + Math.abs(q) * .05 : 1.02 + Math.sin(t * 2) * .025; o.legs = on ? q * .7 : 0; o.stance = .72; o.show = !p.turn; }
  if (kind === 'surge') { o.show = false; o.y = p.lunge ? -7 : 6; o.rot = p.lunge ? p.vx * .0011 : Math.sin(t * 5) * .08; o.sx = p.lunge ? 1.26 : 1; o.water = true; }
  if (kind === 'tiptoe') { o.y = -7 - (on ? Math.abs(Math.sin(t * 6)) * 2 : 0); o.legs = on ? Math.sin(t * 6) * .9 : 0; o.stance = .24; o.rot = Math.sin(t * 3) * .05; }
  if (kind === 'dance') { const n = Math.floor(t * 2), u = Math.abs(Math.sin(t * 2 * Math.PI)); o.y = -u * 7; o.rot = (n % 2 ? 1 : -1) * u * .24; o.sx = 1.06 - u * .1; o.legs = (n % 2 ? 1 : -1) * u * 1.5; o.stance = .55; }
  return pose7(kind, p, t, pose6(kind, p, t, o));
}
/** Draw a butt on the move, legs, wings and all, centred on p.x, p.y. */
function walker(c, def, p, r, t, squash = 0, fit = null, open = 0) {
  const o = pose(def.move, p, t), [, skin, , ink3] = def.tones, base = def.legs || skin, z = r / 78 * 320, q = squash * .28;
  if (o.carpet) { box(c, p.x - r * 1.5, p.y + r * 1.12, r * 3, r * .5, r * .2); c.fillStyle = '#c4304e'; c.fill(); c.strokeStyle = '#ffd84f'; c.lineWidth = 2; c.stroke(); }
  behind(c, KIT, def, p, r, t, o, LIVE.calm); if (o.wings) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(p.x + s * r * 1.05, p.y - r * .7 + o.y, r * .85, r * .38, s * (-.5 + o.wings * .45), 0, TAU); ink(c, '#e3f6ffcc', r * .07); }
  if (o.show) for (const s of [-1, 1]) {
    const lift = Math.max(0, o.legs * s) * r * .28 + (o.tuck || 0) * r * .35 - Math.min(0, o.dangle === undefined ? 0 : -4), high = o.dangle !== undefined || o.tuck ? o.y : 0, x = p.x + s * r * o.stance + (o.dangle || 0) * s * 2, y = p.y + r * 1.25 - lift + high, top = p.y + r * .5 + high;
    stroke(c, ink3, r * .34, [p.x + s * r * Math.min(.5, o.stance), top], [x, y]); stroke(c, base, r * .2, [p.x + s * r * Math.min(.5, o.stance), top], [x, y]); c.beginPath(); c.ellipse(x + p.fx * r * .1, y + r * .06, r * .3, r * .17, 0, 0, TAU); ink(c, def.move === 'skate' ? '#8fd4f2' : '#fffdf4', r * .06);
    if (def.move === 'skate') stroke(c, '#e9f6ff', r * .09, [x - r * .3, y + r * .28], [x + r * .36, y + r * .28]);
  }
  c.save(); c.translate(p.x, p.y + o.y); c.rotate(o.rot); c.scale(o.sx + q, 2 - o.sx - q > .4 ? Math.min(1.2, 2 - o.sx - q) : .4); if (fit) dress(c, def, fit, z, true); c.drawImage(buttSprite(def), -z / 2, -z / 2, z, z); if (open > .02) { c.save(); c.scale(def.w || 1, def.h || 1); gape(c, def, r, open); c.restore(); } if (fit) { if (fit.includes('googly')) rattle(p, o, t); dress(c, def, fit, z, false, true); } c.restore(); onTop(c, { ...KIT, picture }, def, p, r, t, o, LIVE.calm); onTop7(c, { ...KIT, picture }, def, p, r, t, o, LIVE.calm);
  if (o.water) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; c.beginPath(); c.ellipse(p.x, p.y + r * .95, r * (1 + u * .8), r * (.26 + u * .2), 0, 0, Math.PI); c.strokeStyle = `rgba(190,235,255,${1 - u})`; c.lineWidth = 3; c.stroke(); }
}
/** The lobby preview: the chosen butt moving the way it does in a run. */
export function preview(canvas, def, t, fit, move) {
  const c = canvas.getContext('2d'), s = 320, big = canvas.width / s, m = STYLES[def.move], u = t % 5, moving = move?.still ? false : m.restless || move?.going || u < 3.8, dir = Math.floor(t / 5) % 2 ? -1 : 1, hop = m.hop ? (t / m.hop.time) % 1 : 0, surge = m.surge && moving && t % m.surge.every < m.surge.time ? 1 : 0, rush = m.rush ? Math.min(1, u / m.rush.time) * moving : 0;
  if (!move) c.clearRect(0, 0, canvas.width, canvas.height); c.save(); if (move?.at) { const [X, Y, K] = move.at; c.setTransform(K, 0, 0, K, X - 160 * K, Y - 168 * K); } else c.setTransform(big, 0, 0, big, 0, 0); const low = m.hop && !move?.even; c.translate(s / 2, s / 2 + (move ? (low ? -10 : 17) : 0) + (low ? 58 : 8)); c.scale(low ? 2.5 : 3, low ? 2.5 : 3); c.lineCap = c.lineJoin = 'round';
  const x = m.skip && moving ? (mix(Math.floor(t * 6.5)) - .5) * 15 : m.warp && moving ? [-12, 12, 0][Math.floor(t / m.warp.every) % 3] : surge * dir * 8, p = { x, y: 0, vx: moving ? dir * 150 * (1 + surge) : 0, vy: 0, fx: dir, fy: 0, moving, clock: m.warp ? t % m.warp.every : t, air: m.hop && moving && hop < m.hop.up ? Math.sin(hop / m.hop.up * Math.PI) : 0, turn: moving ? dir * t * (3 + rush * 4) : 0, rush, lunge: surge, hop: moving ? hop : 0, pole: Math.floor(t / 2.5) % 2 ? 1 : -1, junk: rush * .8, pump: .5, shell: 2 };
  p.low = .6; oval(c, x, 38, 32 - (move?.lift || 0) * .4, 8, '#0f203044'); if (move) { c.translate(x, -(move.lift || 0)); const w = move.turn ?? 1, high = ['float', 'buzz', 'leap'].includes(def.move), low = ['roll', 'wheel', 'sit', 'strut'].includes(def.move), n = move.even ? 1 : (move.small || 1) * (high ? .84 : low ? .82 : 1), foot = low ? 4 : 38; c.translate(0, foot); c.scale((Math.abs(w) < .06 ? .06 : w) * n, n); c.translate(-x, -foot); } effects(c, fit, x, 0, 27, t, following(x, 0, dir, t, 27), move?.calm); walker(c, def, p, 27, t, move?.squash || 0, fit); c.restore();
}
/** Draw a butt portrait on a card's canvas. */
/** Butts with something sticking out on both sides are drawn a little smaller, so that all of it is in the picture. */
const WIDE = ['stars', 'saucer', 'halo'], room = def => WIDE.includes(def.deco) ? 1.02 : 1.18;
export function portrait(canvas, def, dark) { const c = canvas.getContext('2d'), s = canvas.width, z = s * room(def); c.clearRect(0, 0, s, s); if (dark) c.filter = 'brightness(.6)'; c.drawImage(buttSprite(def), (s - z) / 2, s * .54 - z / 2, z, z); c.filter = 'none'; }

// ---- Enemies -------------------------------------------------------------
// Painted at radius ~50 on a 160px canvas.
const FOES = {
  dummy(c, f) { stroke(c, INK, 13, [0, 30], [0, 62]); stroke(c, '#9a6b3f', 7, [0, 30], [0, 62]); oval(c, 0, 62, 26, 7, INK); oval(c, 0, 61, 22, 4.5, '#9a6b3f'); stroke(c, INK, 13, [-52, 6], [52, 6]); stroke(c, '#9a6b3f', 7, [-50, 6], [50, 6]); box(c, -34, -36, 68, 74, 26); ink(c, f); circle(c, 0, 4, 20); ink(c, '#fff', 3); circle(c, 0, 4, 12); ink(c, '#ff5f6e', 3); oval(c, 0, 4, 4, 4, '#fff'); eyes(c, 0, -22, 11, 6); for (const y of [-6, 14, 28]) stroke(c, '#a5803f', 3, [-32, y], [-25, y + 3]); },
  germ(c, f) { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = 42 + Math.sin(a * 9) * 7; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); ink(c, f); oval(c, -14, -20, 14, 8, '#fff5'); oval(c, 20, 22, 7, 7, '#4d9a3d'); oval(c, -26, 18, 5, 5, '#4d9a3d'); eyes(c, 0, -2); stroke(c, INK, 5, [-10, 20], [0, 15], [10, 20]); },
  fly(c, f) { for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 32, -20, 32, 16, s * -.5, 0, TAU); ink(c, '#d9efffcc', 3); } c.beginPath(); c.ellipse(0, 6, 28, 36, 0, 0, TAU); ink(c, f); stroke(c, '#2b3145', 6, [-22, 14], [22, 14]); stroke(c, '#2b3145', 6, [-18, 28], [18, 28]); for (const s of [-1, 1]) { circle(c, s * 14, -18, 14); ink(c, '#e2475b', 3); oval(c, s * 14 - 4, -23, 4, 4, '#fff'); } },
  soap(c, f) { box(c, -46, -28, 92, 60, 24); ink(c, f); box(c, -32, -20, 64, 18, 9); c.fillStyle = '#ffd3e5'; c.fill(); eyes(c, 0, 8, 14, 7); for (const [x, y, r] of [[-40, -36, 9], [-22, -44, 6], [38, -38, 11]]) { circle(c, x, y, r); ink(c, '#eefaff', 2.5); } },
  sponge(c, f) { box(c, -42, -44, 84, 88, 10); ink(c, f); box(c, -42, -44, 84, 20, 8); c.fillStyle = '#5fae58'; c.fill(); for (const [x, y, r] of [[-28, 18, 7], [28, 28, 8], [-20, 34, 4], [30, -12, 5], [-32, -12, 4]]) oval(c, x, y, r, r, '#c79b2b'); eyes(c, 0, 0); stroke(c, INK, 5, [-12, 24], [12, 24]); },
  spritz(c, f) { poly(c, [-30, 48], [-30, 0], [-12, -18], [12, -18], [30, 0], [30, 48]); ink(c, f); box(c, -34, -46, 54, 22, 6); ink(c, '#f2f5f8'); box(c, -52, -42, 20, 12, 3); ink(c, '#ff8059', 3); stroke(c, INK, 7, [14, -22], [26, -8]); box(c, -22, 24, 44, 18, 4); c.fillStyle = '#fff'; c.fill(); eyes(c, 0, 6, 11, 7); },
  brush(c, f) { box(c, -8, -58, 16, 60, 7); ink(c, '#5a8fd0'); c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = i % 2 ? 40 : 31; c.lineTo(Math.cos(a) * r, 14 + Math.sin(a) * r); } c.closePath(); ink(c, f, 4); eyes(c, 0, 12); stroke(c, INK, 5, [-9, 34], [9, 34]); },
  glove(c, f) { c.beginPath(); c.moveTo(-26, 50); c.lineTo(-28, 0); for (const [x, y] of [[-32, -34], [-12, -48], [10, -46], [28, -30]]) { c.lineTo(x - 8, y + 6); c.arc(x, y, 9, Math.PI, 0); c.lineTo(x + 8, -2); } c.lineTo(30, 8); c.lineTo(48, -6); c.arc(50, 4, 9, -Math.PI / 2, Math.PI / 2); c.lineTo(28, 34); c.lineTo(26, 50); c.closePath(); ink(c, f); stroke(c, '#c97a12', 5, [-24, 40], [24, 40]); eyes(c, 0, 12, 12, 7); },
  blob(c, f) { c.beginPath(); c.moveTo(-50, 38); c.bezierCurveTo(-58, -20, -30, -50, 0, -48); c.bezierCurveTo(34, -50, 58, -16, 50, 38); c.quadraticCurveTo(34, 26, 22, 42); c.quadraticCurveTo(8, 28, -8, 44); c.quadraticCurveTo(-24, 28, -50, 38); c.closePath(); ink(c, f); oval(c, -20, -24, 12, 8, '#fff'); eyes(c, 2, -4, 15, 9); oval(c, 2, 20, 9, 7, '#497f86'); },
  roomba(c, f) { circle(c, 0, 0, 48); ink(c, f); circle(c, 0, 0, 36); c.fillStyle = '#6b7890'; c.fill(); box(c, -30, -10, 60, 20, 9); c.fillStyle = '#1a2030'; c.fill(); for (const s of [-1, 1]) oval(c, s * 14, 0, 9, 5, '#ff4d5e'); for (const s of [-1, 1]) for (let i = -1; i < 2; i++) stroke(c, '#e8eef4', 4, [s * 38, 32], [s * 54, 38 + i * 10]); oval(c, 0, -24, 5, 5, '#7dff9a'); },
  mask(c, f) { box(c, -30, -12, 60, 62, 18); ink(c, '#f1f4f6'); circle(c, 0, -18, 32); ink(c, '#f1c6a2'); c.beginPath(); c.arc(0, -24, 34, Math.PI, 0); c.closePath(); ink(c, f); box(c, -24, -12, 48, 24, 9); ink(c, '#bfe9f2', 3); eyes(c, 0, -20, 12, 6); stroke(c, '#d8445a', 6, [-8, 30], [8, 30]); stroke(c, '#d8445a', 6, [0, 22], [0, 38]); },
  mop(c, f) { box(c, -6, -64, 12, 50, 5); ink(c, '#b7834b'); c.beginPath(); c.moveTo(-34, -22); c.quadraticCurveTo(0, -46, 34, -22); for (let i = 0; i < 7; i++) c.quadraticCurveTo(50 - i * 14, 40 + (i % 2) * 10, 38 - i * 14, 46 - (i % 2) * 8); c.closePath(); ink(c, f); for (let i = -2; i < 3; i++) stroke(c, '#8668b8', 4, [i * 10, 12], [i * 14, 36]); eyes(c, 0, -4, 14, 9); },
  tank(c, f) { box(c, -38, -32, 76, 80, 8); ink(c, f); for (let i = -1; i < 2; i++) stroke(c, '#48645a', 6, [i * 20, 14], [i * 20, 40]); box(c, -46, -48, 92, 20, 8); ink(c, '#8daa94'); box(c, -12, -60, 24, 12, 5); ink(c, '#8daa94', 4); eyes(c, 0, -10, 16, 9); for (const s of [-1, 1]) oval(c, s * 30, 40, 4, 4, '#dfe9df'); },
  janitor(c, f) { box(c, 34, -58, 8, 104, 3); ink(c, '#b7834b', 4); box(c, 22, 36, 32, 16, 5); ink(c, '#e8edf0', 4); box(c, -34, -8, 66, 58, 16); ink(c, f); box(c, -20, 6, 36, 22, 4); ink(c, '#86ace0', 3); circle(c, 0, -26, 25); ink(c, '#e9b48e'); box(c, -28, -52, 56, 18, 8); ink(c, '#35527f'); stroke(c, INK, 8, [-32, -36], [-8, -36]); eyes(c, 0, -24, 10, 6); c.beginPath(); c.ellipse(0, -10, 15, 6, 0, 0, TAU); c.fillStyle = '#6b4530'; c.fill(); },
  inspector(c, f) { box(c, -36, -8, 72, 58, 14); ink(c, f); poly(c, [-6, -6], [6, -6], [9, 26], [0, 34], [-9, 26]); ink(c, '#c43f54', 3); circle(c, 0, -28, 25); ink(c, '#f2cba9'); c.beginPath(); c.arc(0, -36, 26, Math.PI, 0); c.closePath(); ink(c, '#4a3a4f', 4); for (const s of [-1, 1]) { circle(c, s * 11, -25, 9); ink(c, '#dff4ff', 3); oval(c, s * 11, -24, 3, 3, INK); } box(c, 24, 4, 30, 40, 4); ink(c, '#c79a5b', 4); box(c, 29, 10, 20, 28, 2); c.fillStyle = '#fff'; c.fill(); stroke(c, '#d8445a', 5, [33, 18], [45, 32]); stroke(c, '#d8445a', 5, [45, 18], [33, 32]); },
  plumber(c, f) { box(c, -40, -6, 80, 58, 18); ink(c, f); box(c, -24, 8, 48, 44, 8); ink(c, '#3b63a8', 4); for (const s of [-1, 1]) oval(c, s * 16, 14, 5, 5, '#ffd84f'); circle(c, 0, -26, 27); ink(c, '#efbd97'); c.beginPath(); c.arc(0, -34, 29, Math.PI, 0); c.closePath(); ink(c, '#b43c32'); box(c, -34, -38, 68, 9, 4); ink(c, '#b43c32', 3); eyes(c, 0, -24, 11, 6); c.beginPath(); c.moveTo(-22, -8); c.quadraticCurveTo(0, -24, 22, -8); c.quadraticCurveTo(10, 0, 0, -6); c.quadraticCurveTo(-10, 0, -22, -8); c.fillStyle = '#3e2720'; c.fill(); c.save(); c.translate(-46, 6); c.rotate(-.5); box(c, -5, -32, 10, 52, 3); ink(c, '#a7b3bd', 4); box(c, -14, -44, 28, 16, 4); ink(c, '#a7b3bd', 4); c.restore(); },
  throne(c, f) { box(c, -38, -62, 76, 52, 10); ink(c, '#dfe5de'); box(c, -44, -68, 88, 13, 5); ink(c, f, 4); poly(c, [-26, -68], [-30, -80], [-13, -73], [0, -80], [13, -73], [30, -80], [26, -68]); ink(c, '#ffd24a', 3); c.beginPath(); c.moveTo(-50, 0); c.bezierCurveTo(-50, 40, -28, 46, -24, 60); c.lineTo(24, 60); c.bezierCurveTo(28, 46, 50, 40, 50, 0); c.closePath(); ink(c, f); c.beginPath(); c.ellipse(0, 0, 54, 20, 0, 0, TAU); ink(c, '#fbfbf3'); oval(c, 0, 1, 40, 13, '#3c1530'); for (let i = -3; i < 4; i++) poly(c, [i * 11 - 5, -10 + Math.abs(i)], [i * 11 + 5, -10 + Math.abs(i)], [i * 11, 1]), c.fillStyle = '#fff', c.fill(); eyes(c, 0, -34, 17, 10); },
};
Object.assign(FOES, moreFoes(KIT), secretFoes(KIT), moreFoes2(KIT), moreFoes3(KIT), moreFoes4(KIT), moreFoes5(KIT));
export const RIG = rigs(KIT); Object.assign(FOES, RIG.still);
const SCALE = 1 / 50, FOE_SIZE = 180;
const OBJECTS = { ...objects(KIT), ...objects2(KIT) }, object = id => sprite('obj' + id, 240, c => { c.scale(2, 2); OBJECTS[id](c); });
const foeSprite = (def, white, turn = 0, flip = false) => sprite(`foe${def.id}${white === 'gold' ? 'g' : white ? 'w' : ''}${turn}${flip ? 'f' : ''}`, FOE_SIZE * (def.monster ? 4 : 1), c => { if (def.monster) c.scale(3.7, 3.7); mood.style = fileOf(def.id).face || ''; mood.feel = ''; FOES[def.id](c, def.color, turn, flip); mood.style = ''; if (white) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = white === 'gold' ? '#ffd84f' : '#fff'; c.fillRect(0, 0, FOE_SIZE, FOE_SIZE); } });
/** One outfit on a given butt, for the wardrobe. */
/** One outfit on its own, cut out and centred. */
const cuts = {};
export function outfitIcon(canvas, id) {
  const c = canvas.getContext('2d'), s = canvas.width; c.clearRect(0, 0, s, s);
  if (id === 'mosaic') { const n = 5, q = s * .8 / n; for (let i = 0; i < n * n; i++) { c.fillStyle = ['#ffc3a0', '#f29a78', '#ffae8a', '#c96a58'][(i * 7 + (i / n | 0) * 3) % 4]; c.fillRect(s * .1 + i % n * q, s * .1 + (i / n | 0) * q, q + .5, q + .5); } return; }
  const cut = cuts[id] ??= (() => {
    const t = document.createElement('canvas'); t.width = t.height = 400; const g = t.getContext('2d', { willReadFrequently: true }); g.lineCap = g.lineJoin = 'round'; g.translate(200, 200); WEAR[id + ':icon']?.(g); dress(g, BUTTS[0], [id], 320, true); dress(g, BUTTS[0], [id], 320);
    const d = g.getImageData(0, 0, 400, 400).data; let l = 400, r = 0, a = 400, b = 0; for (let y = 0; y < 400; y += 2) for (let x = 0; x < 400; x += 2) if (d[(y * 400 + x) * 4 + 3] > 40) { if (x < l) l = x; if (x > r) r = x; if (y < a) a = y; if (y > b) b = y; }
    const w = Math.max(8, r - l + 2), h = Math.max(8, b - a + 2), z = Math.min(1, 190 / Math.max(w, h)), q = document.createElement('canvas'); q.width = Math.ceil(w * z); q.height = Math.ceil(h * z); const x = q.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(t, l, a, w, h, 0, 0, q.width, q.height); return { t: q, w, h };
  })(), k = Math.min(s * .94 / cut.w, s * .94 / cut.h, s / 60);
  c.drawImage(cut.t, (s - cut.w * k) / 2, (s - cut.h * k) / 2, cut.w * k, cut.h * k);
}
export function outfitPortrait(canvas, def, fit) { fit = [].concat(fit); const c = canvas.getContext('2d'), s = canvas.width; c.clearRect(0, 0, s, s); c.save(); c.translate(s / 2, s * .6); const z = s * .92; effects(c, fit, 0, 0, z * 78 / 320, 1.3, following(0, 0, 1, 1.3, z * 78 / 320, 1.25)); dress(c, def, fit, z, true); c.drawImage(buttSprite(def), -z / 2, -z / 2, z, z); dress(c, def, fit, z); c.restore(); }
export function objectPortrait(canvas, id) { const c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); c.drawImage(object(id), 0, 0, canvas.width, canvas.height); }
export function foePortrait(canvas, def, hidden) { const c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); c.filter = hidden ? 'brightness(0) opacity(.7)' : 'none'; c.drawImage(foeSprite(def), 0, 0, canvas.width, canvas.height); c.filter = 'none'; }

// ---- Bosses ----------------------------------------------------------------
const stage = (o = {}) => ({ pic: n => picture(n, 64), calm: false, flash: false, player: null, beaten: false, ...o });
/** What a preview can show besides standing around: every kind of attack, and a few states. */
const SHOWN = { walk: { go: 1 }, hurt: { hit: 1 }, stunned: { stun: true }, taunt: { taunt: 1 } };
/** A boss moving in a frame of its own: introductions, the Crapendium, the boss map. o.phase 1 to 4; o.act a kind of attack
    (see run-fight.mjs), 'walk', 'hurt', 'stunned', 'taunt', 'enter' or 'death'; none means standing, with an attack now and then. */
export function bossPreview(canvas, def, t, o = {}) {
  if (typeof o === 'number') o = { phase: o }; const { phase = 1, calm = false, act = '', lost = false, alt = false, zoom = 1 } = o, c = canvas.getContext('2d'), w = canvas.width, h = canvas.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round';
  const k = Math.min(w, h) / 300 * zoom, e = canvas.boss?.def === def ? canvas.boss : canvas.boss = { def, id: 0, face: 1, shown: true }, x = w / 2 / k, y = h / 2 / k + 8, key = phase + act; c.scale(k, k); if (canvas.shown !== key) { canvas.shown = key; canvas.from = t; } const s = t - canvas.from;
  Object.assign(e, { r: def.monster ? 62 : 58, x, y, phase, lost, alt, monster: !!def.monster, entry: 0, stun: 0, acting: null, pose: { gait: t * 6, ...(act ? SHOWN[act] : {}) } }); const cast = stage({ calm, player: { x: x + 200 * Math.cos(t * .6), y: y + 90 * Math.sin(t * .9) } });
  if (act === 'death') { const u = (s % (DYING + .7)) / DYING; if (u < 1) RIG.drawDeath(c, { def, x, y, r: e.r, face: 1, phase: 4 }, u, cast); return; }
  if (act === 'enter') { const u = s % 2.6; Object.assign(e, { born: t - u, entry: t - u + 1.4 }); }
  else if (act === 'hurt') e.pose.hit = Math.max(0, 1 - (s % 1.1) * 3); else if (act === 'stunned') e.stun = 1;
  else if (!SHOWN[act]) { const n = act ? 2.4 : 5.5, u = s % n, a = t - u + (act ? .2 : 3), cue = act || FIGHTS[def.id].m[phase - 1][1]; e.acting = { cue, from: a, hit: a + .8, until: a + 1.5 }; e.high = cue === 'jump' && t > a + .8 && t < a + 1.3 ? Math.sin((t - a - .8) / .5 * Math.PI) * 60 : 0; }
  RIG.drawBoss(c, e, t, cast);
}

// ---- Small things --------------------------------------------------------
/** Any drawn thing by name: an icon, 'foe:id', 'butt:id', two of them joined with '+', or a pin (run-pins.mjs). */
const picture = (name, size = 64) => sprite('i' + name + size, size, c => isPin(name) ? paintPin(c, name, size, paint) : paint(c, name, size));
function paint(c, name, size) {
  const one = n => { const [kind, id] = n.split(':'); if (hasIcon(n)) paintIcon(c, n, size); else if (kind === 'butt') { const def = byId(BUTTS, id), z = size * room(def) * .95; c.drawImage(buttSprite(def), -z / 2, size * .02 - z / 2, z, z); } else if (kind === 'foe') c.drawImage(foeSprite({ id, color: [...ENEMIES, ...BOSSES, GOBLIN, ...SECRETS, ...MONSTERS].find(f => f.id === id).color }), -size * .62, -size * .62, size * 1.24, size * 1.24); else throw Error('No art for ' + n); };
  const parts = name.split('+'); if (parts.length === 1) return one(name);
  parts.forEach((n, i) => { c.save(); c.translate(size * (i ? .17 : -.17), size * (i ? .15 : -.15)); c.scale(.66, .66); one(n); c.restore(); });
}
let sheet; const known = new Set();
/** The same drawing as an inline HTML element. Each one becomes a CSS rule once, so the HUD can redraw freely. */
export function pic(name) {
  const cls = 'i-' + name.replace(/[:+/]/g, '_');
  if (!known.has(cls)) { known.add(cls); if (!sheet) { sheet = document.createElement('style'); document.head.append(sheet); } sheet.sheet.insertRule(`.${cls}{background-image:url(${picture(name, isPin(name) ? 160 : 112).toDataURL()})}`, sheet.sheet.cssRules.length); } // a rule at a time: adding text would make the browser read every icon again
  return `<ic-n class="${cls}${isPin(name) ? ' pin' : ''}"></ic-n>`;
}
const lump = (c, r, seed, fill, dark = '#2f1c14') => { const pts = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU, k = .92 + .14 * Math.sin(seed * 7 + i * 2.7); return [Math.cos(a) * r * k, Math.sin(a) * r * k]; }), p = smooth(pts); c.strokeStyle = dark; c.lineWidth = r * .28; c.stroke(p); c.fillStyle = fill; c.fill(p); oval(c, -r * .3, -r * .35, r * .3, r * .18, '#ffffff55'); };
const SHOTS = {
  lob: c => { c.scale(1, 1.25); lump(c, 20, 1, '#8a5630'); stroke(c, '#5b351d', 3, [-14, 4], [0, 9], [14, 3]); },
  lobE: c => { c.rotate(Math.PI / 2); box(c, -14, -28, 28, 56, 12); ink(c, '#9a6236', 3); stroke(c, '#6b4022', 4, [-6, -16], [-5, 14]); stroke(c, '#c8925c', 4, [5, -18], [6, 8]); },
  pellets: c => lump(c, 20, 2, '#7a4d2e'), boulder: c => { lump(c, 22, 5, '#6d5140'); stroke(c, '#3e2a1f', 3, [-10, -6], [0, 2], [-3, 12]); },
  roll: c => { box(c, -20, -20, 40, 40, 11); ink(c, '#fffdf4', 3); circle(c, 0, 0, 8); ink(c, '#c99e6d', 2); stroke(c, '#c5ccd1', 3, [-14, 12], [14, 12]); },
  plunger: (c, x, [stick, cup, shine, rim] = ['#d9a866', '#d8463c', '#ff9a88', '#b43c32']) => { box(c, -30, -4, 36, 8, 3); ink(c, stick, 2.5); c.beginPath(); c.moveTo(-1, -6); c.quadraticCurveTo(3, -16, 18, -16); c.lineTo(18, 16); c.quadraticCurveTo(3, 16, -1, 6); c.closePath(); ink(c, cup, 3); stroke(c, shine, 3, [6, -8], [13, -10]); box(c, 17, -20, 9, 40, 4); ink(c, rim, 3); },
  plungerE: c => SHOTS.plunger(c, 0, ['#fff0c2', '#ffc93c', '#fff6cf', '#e89a1c']),
  bubble: c => { circle(c, 0, 0, 27); c.fillStyle = '#c9f4ff66'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); circle(c, 0, 0, 23); c.strokeStyle = '#ff9fe077'; c.stroke(); oval(c, -9, -11, 8, 5, '#fff'); },
  swarm: c => { for (const s of [-1, 1]) oval(c, -2, s * 13, 9, 14, '#e6f6ffdd', s * .4); c.beginPath(); c.ellipse(0, 0, 20, 12, 0, 0, TAU); ink(c, '#55607a', 3); oval(c, 14, -5, 5, 5, '#e2475b'); oval(c, 14, 5, 5, 5, '#e2475b'); },
  spine: c => { poly(c, [-22, -5], [28, 0], [-22, 5]); ink(c, '#fbffe0', 3); },
  dodgeball: c => { circle(c, 0, 0, 23); ink(c, '#e23b5e', 3); oval(c, -8, -9, 7, 5, '#ffb3c0'); stroke(c, '#8d1c3c', 3, [-20, 6], [0, 12], [20, 6]); },
  ...Object.fromEntries(['#ff5f6e', '#7fe6e0', '#fff27a', '#9b7bff', '#79c34d'].map((f, i) => ['gum' + i, c => { circle(c, 0, 0, 23); ink(c, f, 3); oval(c, -8, -9, 7, 5, '#fffc'); }])),
  pearl: c => { circle(c, 0, 0, 20); ink(c, '#fff', 3); oval(c, 6, 6, 8, 6, '#c9d3dc'); },
  ducks: c => { circle(c, 0, 0, 20); ink(c, '#bff2ffcc', 2.5); oval(c, -7, -7, 6, 4, '#fff'); },
  ...shots6(KIT), ...shots7(KIT),
};
const shotSprite = b => { const k = b.evo && SHOTS[b.kind + 'E'] ? b.kind + 'E' : b.kind; return sprite('s' + k, 72, SHOTS[k]); };
/** A boss drawn small, for the arrows. Shrinking the big picture on the fly would look jagged. */
const face = def => sprite('face' + def.id, 128, c => { c.imageSmoothingQuality = 'high'; c.drawImage(foeSprite(def), -64, -64, 128, 128); });
const gas = i => sprite('gas' + i, 128, c => { for (let k = 0; k < 12; k++) { const a = k * 2.4 + i, d = 8 + k * 13 % 30, g = c.createRadialGradient(Math.cos(a) * d, Math.sin(a) * d, 0, Math.cos(a) * d, Math.sin(a) * d, 26); g.addColorStop(0, '#8fdc4d66'); g.addColorStop(1, '#4fae3a00'); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); } });
const duckSprite = () => sprite('duck', 72, c => { c.beginPath(); c.ellipse(-3, 10, 22, 15, 0, 0, TAU); ink(c, '#ffd53d', 3); circle(c, 8, -8, 12); ink(c, '#ffd53d', 3); poly(c, [18, -9], [32, -5], [18, -1]); ink(c, '#ff8a2a', 2.5); oval(c, 11, -11, 3, 3, INK); });
const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const dieFace = n => sprite('die' + n, 64, c => { box(c, -25, -25, 50, 50, 11); ink(c, '#e8443f', 3); for (const i of PIPS[n - 1]) oval(c, (i % 3 - 1) * 14, (Math.floor(i / 3) - 1) * 14, 5.5, 5.5, '#fff'); });
const WAVE = { boom: '#ffb04d', clap: '#ffd9c4', thunder: '#fff27a', fart: '#9be24f', pop: '#ffe27a', soda: '#ffb3e6', steam: '#ffffff', sludge: '#a7e04c', meteor: '#ff9a4d', fire: '#ff6a2a', blink: '#c79bff', heal: '#8dffb0', suds: '#bfe9ff', cans: '#8fe3dc', dice: '#ff9a8a', spark: '#7df0ff', ...WAVE6, ...WAVE7 };
const TEMPLE = temple({ ...KIT, picture }), SCENERY = scenery({ ...KIT, picture, has: hasIcon });
const ERUPT = { sack: 'sack', steam: 'steam', sludge: 'hazard', meteor: 'meteor', dice: 'dice', spark: 'bolt', fire: 'flame', suds: 'bubbles', cans: 'soda' };

export class RunView {
  constructor(canvas) { this.canvas = canvas; this.c = canvas.getContext('2d', { alpha: false }); this.bits = []; this.texts = []; this.stains = []; this.path = []; this.steps = 0; this.shake = this.pan = 0; this.squash = 0; this.open = 0; this.fallen = []; this.fit = null; this.shakeOn = this.flashOn = true; this.quiet = 0;
    this.kit = { ...KIT, picture, object, gas, butt: id => byId(BUTTS, id), still: buttSprite, walker, foe: foeSprite, vinny: TEMPLE.vinny }; }
  size() { const r = this.canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.75); this.w = r.width; this.h = r.height; const W = Math.round(r.width * d), H = Math.round(r.height * d); if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; } this.d = d; this.k = Math.max(.6, Math.sqrt(r.width * r.height / 500000)); return Math.hypot(r.width, r.height) / 2 / this.k; }
  floorTile(stage) {
    return sprite('floor' + stage.id, 256, c => {
      c.translate(-128, -128); const [a, b] = stage.floor, kind = stage.pattern || 'tile'; c.fillStyle = a; c.fillRect(0, 0, 256, 256); c.strokeStyle = stage.line; c.lineWidth = 2;
      if (kind === 'tile' || kind === 'checker' || kind === 'metal') { const n = kind === 'metal' ? 2 : 4, z = 256 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = stage.floor[(i + j) % 2]; c.fillRect(i * z, j * z, z, z); c.strokeStyle = stage.line; c.strokeRect(i * z, j * z, z, z); c.strokeStyle = '#ffffff22'; c.strokeRect(i * z + 3, j * z + 3, z - 6, z - 6); if (kind === 'metal') for (const [x, y] of [[12, 12], [z - 12, 12], [12, z - 12], [z - 12, z - 12]]) { oval(c, i * z + x, j * z + y, 4, 4, stage.line); oval(c, i * z + x - 1, j * z + y - 1, 2, 2, '#ffffff66'); } } }
      if (kind === 'plank') for (let j = 0; j < 8; j++) { c.fillStyle = stage.floor[j % 2]; c.fillRect(0, j * 32, 256, 32); c.strokeStyle = stage.line; c.strokeRect(-4, j * 32, 264, 32); const x = j * 97 % 256; stroke(c, stage.line, 2, [x, j * 32], [x, j * 32 + 32]); stroke(c, stage.line + '66', 2, [20, j * 32 + 12], [110, j * 32 + 14]); stroke(c, stage.line + '66', 2, [140, j * 32 + 22], [230, j * 32 + 20]); }
      if (kind === 'brick') for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const x = i * 64 + (j % 2) * 32; c.fillStyle = (i + j * 3) % 4 ? a : b; c.fillRect(x, j * 32, 64, 32); c.strokeStyle = stage.line; c.lineWidth = 3; c.strokeRect(x, j * 32, 64, 32); }
      if (kind === 'grass') for (let i = 0; i < 60; i++) { const x = 8 + mix(i) * 240, y = 14 + mix(i + 80) * 236; stroke(c, i % 3 ? stage.line : '#9ccb70', 3, [x, y], [x - 3, y - 9]); stroke(c, i % 3 ? stage.line : '#9ccb70', 3, [x, y], [x + 4, y - 8]); }
      if (kind === 'temple') { // teal marble in big slabs, with gold and white veins
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = stage.floor[(i + j) % 2]; c.fillRect(i * 128, j * 128, 128, 128); } for (let i = 0; i < 14; i++) { const x = mix(i + 5) * 256, y = mix(i + 60) * 256; c.save(); c.translate(x, y); c.rotate(mix(i) * 3); oval(c, 0, 0, 34, 9, i % 2 ? '#ffffff0d' : '#0b3a4218'); c.restore(); }
        for (const [d, q, w] of [['M-10 60Q40 40 60 74T130 60T190 96T266 70', '#ffffff30', 3], ['M40 -10Q30 50 70 90T60 180T96 266', '#ffffff24', 2.5], ['M150 -10Q176 40 150 90T200 170T186 266', stage.line + '66', 2.5], ['M-10 200Q50 176 90 206T180 190T266 214', stage.line + '4d', 2]]) { c.strokeStyle = q; c.lineWidth = w; c.stroke(new Path2D(d)); }
        c.strokeStyle = '#14454c'; c.lineWidth = 2.5; c.strokeRect(0, 0, 128, 128); c.strokeRect(128, 128, 128, 128); c.strokeRect(128, 0, 128, 128); c.strokeRect(0, 128, 128, 128); for (const x of [0, 128, 256]) for (const y of [0, 128, 256]) { poly(c, [x, y - 11], [x + 11, y], [x, y + 11], [x - 11, y]); c.fillStyle = stage.line; c.fill(); c.stroke(); } }
      if (kind === 'felt') { for (let i = 0; i < 420; i++) { const x = mix(i) * 256, y = mix(i + 500) * 256; stroke(c, i % 2 ? b : '#ffffff0d', 2, [x, y], [x + 5, y + 3]); } c.lineWidth = 3; c.strokeStyle = stage.line; for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256], [128, 128]]) { poly(c, [x, y - 40], [x + 26, y], [x, y + 40], [x - 26, y]); c.stroke(); poly(c, [x, y - 24], [x + 15, y], [x, y + 24], [x - 15, y]); c.fillStyle = stage.line + '66'; c.fill(); } }
      if (kind === 'circuit') { c.lineWidth = 4; for (const d of ['M0 40H70L100 70V140L130 170H256', 'M40 0V60L20 80V256', 'M256 40H190L160 70V110', 'M200 256V210L170 180', 'M0 200H60L90 230V256M40 256V256', 'M90 0V26', 'M256 200H226']) { c.strokeStyle = stage.line + 'aa'; c.stroke(new Path2D(d)); } for (const [x, y] of [[160, 110], [170, 180], [90, 26], [226, 200]]) { circle(c, x, y, 6); c.fillStyle = stage.line; c.fill(); } box(c, 186, 100, 44, 44, 4); c.fillStyle = b; c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.fillStyle = stage.line; c.fillRect(180, 105 + i * 10, 6, 4); c.fillRect(230, 105 + i * 10, 6, 4); } }
      if (kind === 'pool') for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = mix(i * 7 + j * 13) > .82 ? '#a9dbe6' : stage.floor[(i + j) % 2]; c.fillRect(i * 32, j * 32, 32, 32); c.strokeStyle = stage.line; c.strokeRect(i * 32, j * 32, 32, 32); c.fillStyle = '#ffffff44'; c.fillRect(i * 32 + 4, j * 32 + 4, 10, 4); }
      if (kind === 'lino') { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = stage.floor[(i + j) % 2]; c.fillRect(i * 128, j * 128, 128, 128); c.strokeStyle = stage.line + '99'; c.strokeRect(i * 128, j * 128, 128, 128); } for (let i = 0; i < 70; i++) oval(c, mix(i + 3) * 256, mix(i + 300) * 256, 2.4, 1.5, i % 3 ? stage.line + '88' : '#d9b98a88', i); }
      if (kind === 'sand' || kind === 'snow') { for (let i = 0; i < 9; i++) { const x = 30 + mix(i) * 170, y = 20 + mix(i + 40) * 215; c.beginPath(); c.moveTo(x - 24, y); c.quadraticCurveTo(x - 10, y - 9, x + 4, y); c.quadraticCurveTo(x + 18, y + 9, x + 32, y); c.strokeStyle = i % 2 ? b : stage.line + '88'; c.lineWidth = 4; c.stroke(); } for (let i = 0; i < 50; i++) oval(c, mix(i + 9) * 256, mix(i + 200) * 256, 1.6, 1.6, kind === 'snow' ? '#fff' : stage.line); }
    });
  }
  reset() { this.eye = this.lag = null; this.path = []; this.steps = 0; this.bits = []; this.texts = []; this.stains = []; this.shake = this.pan = 0; }
  text(x, y, t, color = '#fff', size = 15) { if (this.texts.length > 70) this.texts.shift(); this.texts.push({ x: x + (Math.random() - .5) * 16, y, t, color, size, life: .7 }); }
  event(e, run) {
    if (e.e === 'home') { this.text(run.p.x, run.p.y - 66, e.text + '!', '#c3f966', 19); this.texts.at(-1).life = 1.3; } if (e.e === 'shell' && e.hit) { this.text(run.p.x, run.p.y - 45, e.left ? 'Cracked' : 'Shattered', '#c9f1ff', 18); this.shake = 6; } if (e.e === 'flex') { this.text(run.p.x, run.p.y - 60, 'Flex!', '#ffe25e', 24); this.squash = 1; } if (e.e === 'land' && e.roll) this.text(run.p.x, run.p.y - 44, String(e.roll), '#ffd84f', 18); if (e.e === 'hired') this.text(e.x, e.y - 30, 'Hired', '#7dff9a', 18);
    if (e.e === 'hit') { if (e.crit || Math.random() < .5) this.text(e.x, e.y, e.n + (e.crit ? '!' : ''), e.crit ? '#ffe25e' : '#fff', e.crit ? 21 : 14); }
    if (e.e === 'kill') { for (let i = 0; i < 5; i++) this.bits.push({ x: e.x, y: e.y, vx: (Math.random() - .5) * 230, vy: (Math.random() - .5) * 230, r: 2 + Math.random() * 4, color: e.color, life: .5 }); if (this.bits.length > 260) this.bits.splice(0, this.bits.length - 260); this.stains.push({ x: e.x, y: e.y, r: e.r * (.6 + Math.random() * .5), color: e.color, seed: Math.random() * 9 }); if (this.stains.length > 130) this.stains.shift(); }
    if (e.e === 'floor') { const [word, tone] = e.free ? [e.kind === 'lava' ? 'Nice and warm' : run.style.solid ? 'Too heavy to care' : 'Not a problem', '#ffffff'] : { mud: ['Stuck in mud', '#e9c69a'], syrup: ['Sticky', '#ffd0e6'], grease: ['Greasy!', '#ffe28a'], milk: ['Slippery!', '#ffffff'], water: ['Drifting', '#c8f1ff'], lava: ['Hot! Get off!', '#ffb35c'] }[e.kind]; this.text(run.p.x, run.p.y - 62, word, tone, 20); this.texts.at(-1).life = 1.3; }
    if (e.e === 'ouch') { this.shake = 9; this.text(run.p.x, run.p.y - 45, '-' + e.n, '#ff6b72', 20); }
    if (e.e === 'take' && (e.kind === 'food' || e.kind === 'cooler')) this.text(run.p.x, run.p.y - 50, e.kind === 'food' ? `+${Math.round((run.home?.food ? 37.5 : 25) * run.s.mend)} health` : '+50% health', '#a6f58f', 20);
    if (e.e === 'twice') this.text(e.x, e.y - 20, 'x2', '#ffe15a', 16);
    if (e.e === 'dodge') this.text(e.x, e.y, 'Dodged', '#a8f3ff', 16);
    if (e.e === 'dash' || e.e === 'clap') this.squash = 1; if (e.e === 'land') this.squash = .6; if (e.big) this.shake = 14; if (e.e === 'fire' && ['lob', 'pellets', 'spray', 'corn', 'boulder', 'skunk', 'swarm'].includes(e.id)) this.open = 1; if (e.e === 'super') { this.open = 1; this.shake = 14; this.squash = .8; } if (e.e === 'flop') { this.shake = 30; this.squash = 1; } if (e.e === 'prop') this.shake = 8; if (e.e === 'omen') this.shake = 22; if (e.e === 'rage' || e.e === 'monsterdown') this.shake = 34; if (e.e === 'bite' || e.e === 'shatter') this.shake = 12;
    if (e.e === 'prop' && e.def) this.text(e.x, e.y - 60, e.def.name + '!', '#ffe25e', 18); if (e.e === 'jobdone') this.text(run.p.x, run.p.y - 60, 'Job done!', '#c3f966', 24); if (e.e === 'kicked') this.shake = 20;
    if (e.e === 'mealstart') this.shake = 18; if (e.e === 'mealland') this.shake = 34; if (e.e === 'burp') { this.shake = 14; this.text(run.p.x, run.p.y + 70, 'You keep the reward!', '#ffe25e', 22); this.texts.at(-1).life = 1.6; for (let i = 0; i < 26; i++) { const a = Math.PI / 2 + (Math.random() - .5) * 1.9, v = 90 + Math.random() * 330; this.bits.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 5 + Math.random() * 11, color: ['#b8f56a', '#9be24f', '#d9f7a0'][i % 3], life: .5 + Math.random() * .4 }); } }
    if (e.how && e.def && ['bossdown', 'corpse'].includes(e.e)) this.fallen.push({ def: e.def, at: run.t, ...e.how }); if (e.e === 'phase') { this.shake = 26; this.text(e.x, e.y - 120, e.name + '!', '#ffe25e', 26); this.texts.at(-1).life = 1.7; } if (e.e === 'strike') { this.took = { id: e.def.id, look: e.look }; if (e.kind !== 'orb' && e.kind !== 'roller') this.shake = Math.max(this.shake, 6); } if (e.e === 'snap') { this.shake = 18; this.text(e.x, e.y - 40, `${e.name} came off!`, '#ffe25e', 22); this.texts.at(-1).life = 1.5; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, v = 90 + Math.random() * 180; this.bits.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.random() * 5, color: i % 2 ? e.def.color : '#fff6dc', life: .7 }); } } if (e.e === 'decoy') this.text(e.x, e.y - 30, 'Fake!', '#d9c2ff', 20); if (e.e === 'boss-cue' && e.what === 'finale') this.shake = 18;
    if (e.e === 'boss' || e.e === 'bossdown' || e.e === 'revive') this.shake = 16; if (e.e === 'rematch') this.shake = 7;
  }
  draw(run, dt) {
    this.zoom ??= 1; this.zoom += ((run.wide ? .8 : 1) - this.zoom) * Math.min(1, dt * 1.5); const k = this.k * this.zoom, { c, w, h, d } = this, p = run.p, t = run.t, s = run.s; this.shake *= Math.exp(-dt * 7); this.squash *= Math.exp(-dt * 6); this.open *= Math.exp(-dt * 5.5);
    this.pan += ((run.meal ? 130 : 0) - this.pan) * (1 - Math.exp(-dt * 5)); // look up while the monster eats
    // Behind a menu time stands still (dt is 0), so the shake would never fade: hold the camera steady instead.
    const shaky = this.shakeOn && dt > 0, sx = shaky ? (Math.random() - .5) * this.shake : 0, sy = shaky ? (Math.random() - .5) * this.shake : 0;
    const from = this.eye || p, jump = Math.hypot(p.x - from.x, p.y - from.y); this.lag ||= { x: 0, y: 0 }; if (jump > (run.style.skip ? 12 : 45) && jump < 400) { this.lag.x += from.x - p.x; this.lag.y += from.y - p.y; } this.eye = { x: p.x, y: p.y }; const ease = Math.exp(-dt * 11); this.lag.x *= ease; this.lag.y *= ease;
    const vx = w / 2 / k, vy = h / 2 / k, ox = p.x + sx + this.lag.x, oy = p.y + sy + this.lag.y - this.pan, seen = (o, r = 60) => Math.abs(o.x - ox) < vx + r && Math.abs(o.y - oy) < vy + r;
    c.setTransform(d * k, 0, 0, d * k, d * w / 2 - ox * d * k, d * h / 2 - oy * d * k); c.lineCap = c.lineJoin = 'round';
    // Floor, fixtures and stains.
    const tile = this.floorTile(run.stage); for (let x = Math.floor((ox - vx) / 256) * 256; x < ox + vx; x += 256) for (let y = Math.floor((oy - vy) / 256) * 256; y < oy + vy; y += 256) c.drawImage(tile, x, y, 256.5, 256.5);
    const marble = run.stage.pattern === 'temple'; this.kit.seen = seen; this.kit.calm = this.calm; this.kit.frame = { ox, oy, vx, vy };
    if (marble) TEMPLE.floorOf(c, run, t, this.kit, this.kit.frame); else for (let i = Math.floor((ox - vx) / 320) - 1; i <= (ox + vx) / 320; i++) for (let j = Math.floor((oy - vy) / 320) - 1; j <= (oy + vy) / 320; j++) this.fixture(c, i, j, run.stage);
    if (!marble) SCENERY.draw(c, run.stage, this.kit.frame);
    if (run.stage.patch) { const look = PATCHES[run.stage.patch]; for (let i = Math.floor((ox - vx) / PATCH_CELL) - 1; i <= (ox + vx) / PATCH_CELL + 1; i++) for (let j = Math.floor((oy - vy) / PATCH_CELL) - 1; j <= (oy + vy) / PATCH_CELL + 1; j++) { const q = patchIn(run.stage, i, j); if (q && seen(q, q.r)) this.patch(c, q, look, run.stage.patch, t); } }
    for (const q of this.stains) if (seen(q)) { c.save(); c.translate(q.x, q.y); c.globalAlpha = .28; for (let i = 0; i < 4; i++) oval(c, Math.cos(q.seed + i * 2) * q.r * .5, Math.sin(q.seed + i * 2) * q.r * .35, q.r * .6, q.r * .42, q.color); c.restore(); }
    scars(c, run, seen); for (const z of run.zones) if (seen(z, z.r)) this.zone(c, z, t);
    for (const b of run.blasts) if (b.kind === 'meteor') { const q = 1 - (b.at - t) / Math.max(.1, b.at - b.from); oval(c, b.x, b.y, b.r * q, b.r * q * .7, '#0005'); c.drawImage(sprite('sboulder', 72, SHOTS.boulder), b.x - 40 + (1 - q) * 120, b.y - 40 - (1 - q) * 420, 80, 80); }
    // Aura under everyone's feet.
    const cloud = run.weapons.find(o => o.id === 'cloud'); if (cloud) { const r = 74 * run.stat(cloud).area; c.globalAlpha = .75; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * .5, q = r * .62; c.save(); c.translate(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q); c.rotate(t * .4 + i); const z = r * 1.05; c.drawImage(gas(i % 3), -z / 2, -z / 2, z, z); c.restore(); } c.globalAlpha = .4; circle(c, p.x, p.y, r); c.strokeStyle = cloud.evo ? '#d6a4ff' : '#b8f56a'; c.lineWidth = 2; c.setLineDash([7, 8]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    if (this.fit?.length && !run.meal) { const last = this.path[0]; if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 13) { if (last && Math.hypot(p.x - last.x, p.y - last.y) > 260) this.path = []; this.path.unshift({ x: p.x, y: p.y, n: this.steps++, t }); if (this.path.length > 22) this.path.pop(); } while (this.path.length > 1 && t - this.path.at(-1).t > 1.6) this.path.pop(); effects(c, this.fit, p.x, p.y, 23 * s.size, t, this.path, this.calm, true); }
    under(c, run, t, this.kit); under6(c, run, t, this.kit); under7(c, run, t, this.kit);
    for (const m of run.mines) if (seen(m)) c.drawImage(picture(m.w.evo ? 'popcorn' : 'corn', 48), m.x - 13, m.y - 13, 26, 26);
    for (const o of run.drops) if (seen(o)) this.drop(c, o, t);
    // Enemies back to front.
    const list = run.enemies.filter(e => !e.dead && seen(e, 90)).sort((a, b) => a.y - b.y);
    const boss = run.enemies.find(e => e.phase && !e.dead && !e.mini && !e.scene), cast = this.cast = stage({ calm: this.calm, flash: this.flashOn, player: p, beaten: run.over && !run.won }); if (boss) { RIG.ambience(c, boss, t, cast, { ox, oy, vx, vy }); if (boss.phase > 2 && (boss.late > 1 || boss.monster) && !boss.fake) takeover(c, boss, t, this.kit, { ox, oy, vx, vy }, this.took?.id === boss.def.id ? this.took.look : ''); } if (run.monster && !this.calm) this.tremble(c, run.monster, t, { ox, oy, vx, vy });
    this.fallen = this.fallen.filter(g => t - g.at < DYING && t >= g.at); for (const g of this.fallen) RIG.drawDeath(c, g, (t - g.at) / DYING, cast);
    for (const e of list) this.enemy(c, e, t, run);
    const snake = run.weapons.find(o => o.id === 'snake'); if (snake) for (const q of run.coil(snake)) { oval(c, q.x, q.y, q.r + 2.5, q.r + 2.5, '#50331e'); oval(c, q.x, q.y, q.r, q.r, snake.evo ? '#d9a13c' : '#916537'); oval(c, q.x - q.r * .3, q.y - q.r * .35, q.r * .35, q.r * .22, '#e2bd86'); }
    const ducks = run.weapons.find(o => o.id === 'ducks'); if (ducks) { const n = run.stat(ducks).n; for (let i = 0; i < n; i++) { const q = run.duck(i, n); c.drawImage(duckSprite(), q.x - 17, q.y - 17 + Math.sin(t * 6 + i) * 3, 34, 34); } }
    const beam = run.weapons.find(o => o.id === 'bidet'); if (beam) { const st = run.stat(beam), len = 175 * st.area, wide = 13 * Math.sqrt(st.area); for (let i = 0; i < st.n; i++) { const a = beam.angle + i / st.n * TAU, ex = p.x + Math.cos(a) * len, ey = p.y + Math.sin(a) * len; stroke(c, '#4cbde477', wide * 2, [p.x, p.y], [ex, ey]); stroke(c, '#dff8ff', wide * .8, [p.x, p.y], [ex, ey]); for (let j = 0; j < 3; j++) { const q = (t * 2.2 + j / 3) % 1; oval(c, p.x + Math.cos(a) * len * q, p.y + Math.sin(a) * len * q, wide * .5, wide * .5, '#fff'); } } }
    over(c, run, t, this.kit); over6(c, run, t, this.kit); over7(c, run, t, this.kit); if (marble) TEMPLE.people(c, run, t, this.kit);
    for (const o of run.drops) if (o.kind !== 'gem' && o.kind !== 'coin' && seen(o)) this.dropLabel(c, o);
    for (const o of run.props) if (seen(o)) this.dropLabel(c, { ...o, y: o.y + 16 });
    if (run.hint) { const a = Math.atan2(run.hint.y, run.hint.x), n = run.radius + 24 + (this.calm ? 0 : Math.sin(t * 7) * 4); c.save(); c.translate(p.x, p.y); c.rotate(a); c.beginPath(); c.moveTo(n, -11); c.lineTo(n + 26, -11); c.lineTo(n + 26, -24); c.lineTo(n + 54, 0); c.lineTo(n + 26, 24); c.lineTo(n + 26, 11); c.lineTo(n, 11); c.closePath(); c.fillStyle = '#c3f966'; c.strokeStyle = '#12243f'; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(); c.fill(); c.restore(); }
    this.player(c, run);
    // What you fire comes out in front of you: drawn underneath, anything aimed up seemed to go through the butt.
    for (const b of run.shots) if (seen(b)) { if (b.face) { const z = b.r * 2.6; c.save(); c.translate(b.x, b.y); if (b.age < .12) c.scale(.45 + b.age * 4.6, .45 + b.age * 4.6); if (!this.calm) c.rotate(b.rot * 1.4); c.drawImage(dieFace(b.face), -z / 2, -z / 2, z, z); c.restore(); continue; } const z = b.r * (b.kind === 'bubble' ? 2.7 : b.kind === 'swarm' ? 5 : 3.6), spin = b.kind === 'plunger' || b.kind === 'swarm' || (b.kind === 'lob' && b.evo) ? Math.atan2(b.vy, b.vx) : b.rot; c.save(); c.translate(b.x, b.y); if (b.age < .12) c.scale(.45 + b.age * 4.6, .45 + b.age * 4.6); c.rotate(spin); c.drawImage(shotSprite(b), -z / 2, -z / 2, z, z); c.restore(); }
    if (run.ward) for (let i = 0; i < run.ward; i++) { const a = i / run.ward * TAU + (this.calm ? 0 : t * 1.6), z = run.radius + 22; c.drawImage(picture('shield', 64), p.x + Math.cos(a) * z - 11, p.y + Math.sin(a) * z * .75 - 11, 22, 22); } above(c, run, t, this.kit); // On top, so you never lose yourself in the crowd.
    foeShots(c, run.foeShots, t, this.kit, seen);
    for (const q of run.waves) if (q.kind === 'swing') { const u = q.life / q.max; c.beginPath(); c.arc(q.x, q.y, q.r, q.a - q.half, q.a + q.half); c.arc(q.x, q.y, q.r * (.45 + .3 * (1 - u)), q.a + q.half, q.a - q.half, true); c.closePath(); c.globalAlpha = u; c.fillStyle = '#e9f6ff'; c.fill(); c.strokeStyle = '#5a8fd0'; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1; } else { const a = q.life / q.max, r = q.r * (1 - a * .6); c.globalAlpha = a * .8; circle(c, q.x, q.y, r); c.strokeStyle = WAVE[q.kind] || '#fff'; c.lineWidth = 5 + a * 9; c.stroke(); c.globalAlpha = a * .25; c.fillStyle = WAVE[q.kind] || '#fff'; c.fill(); c.globalAlpha = 1; }
    for (const b of run.bolts) if (b.laser) { const [m, n] = b.path, u = b.life / .22; stroke(c, b.hue === undefined ? `rgba(255,60,120,${u * .6})` : `hsla(${b.hue},95%,62%,${u * .8})`, b.laser * 2.4 * u + 3, [m.x, m.y], [n.x, n.y]); stroke(c, `rgba(255,240,250,${u})`, b.laser * .8 * u + 1, [m.x, m.y], [n.x, n.y]); } else b.path.slice(1).forEach((q, i) => { const o = b.path[i], mx = (o.x + q.x) / 2 + (Math.random() - .5) * 26, my = (o.y + q.y) / 2 + (Math.random() - .5) * 26, hue = (i * 47 + t * 300) % 360; stroke(c, `hsla(${hue},90%,62%,${b.life * 3})`, 8, [o.x, o.y], [mx, my], [q.x, q.y]); stroke(c, `rgba(255,255,255,${b.life * 4})`, 3, [o.x, o.y], [mx, my], [q.x, q.y]); });
    for (const b of this.bits) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.max(0, Math.min(1, b.life * 3)); oval(c, b.x, b.y, b.r, b.r, b.color); } this.bits = this.bits.filter(b => b.life > 0);
    c.textAlign = 'center'; c.strokeStyle = '#1b1530'; for (const q of this.texts) { q.life -= dt; q.y -= 34 * dt; c.globalAlpha = Math.max(0, Math.min(1, q.life * 3)); c.font = `900 ${q.size}px system-ui,sans-serif`; c.lineWidth = 4; c.strokeText(q.t, q.x, q.y); c.fillStyle = q.color; c.fillText(q.t, q.x, q.y); } this.texts = this.texts.filter(q => q.life > 0); c.globalAlpha = 1;
    for (const e of run.enemies) if (e.say && (e.say.left -= dt) > 0) { c.font = '800 15px system-ui,sans-serif'; const w = c.measureText(e.say.text).width + 24, y = e.y - e.r - 46 - (e.def.tall || 0) * e.r / e.def.r, x = Math.max(ox - vx + w / 2 + 6, Math.min(ox + vx - w / 2 - 6, e.x)); poly(c, [e.x - 8, y + 12], [e.x + 10, y + 12], [e.x, y + 32]); ink(c, '#fff', 3); box(c, x - w / 2, y - 16, w, 32, 12); ink(c, '#fff', 3); c.fillStyle = '#fff'; c.fillRect(Math.max(x - w / 2 + 10, e.x - 7), y + 9, 14, 6); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e.say.text, x, y); }
    // Wind and darkness sit above the fight but below the pointers.
    if (run.wind) { const g = run.wind, fade = Math.min(1, g.left); for (let i = 0; i < 26; i++) { const u = (t * 1.3 + mix(i)) % 1, a = ox + (mix(i + 50) - .5) * vx * 2.4 + g.x * (u - .5) * 420, b = oy + (mix(i + 90) - .5) * vy * 2.4 + g.y * (u - .5) * 420; stroke(c, `rgba(255,255,255,${Math.sin(u * Math.PI) * .6 * fade})`, 3, [a, b], [a + g.x * 46, b + g.y * 46]); } }
    if (run.stage.dark || run.blackout || run.darkUntil > t) { const sight = run.home?.sight || 1; if (sight < 9) { const q = (run.monster ? 430 : 250) * sight + Math.sin(t * 3) * 5, g = c.createRadialGradient(p.x, p.y, q * .5, p.x, p.y, q * 1.25); g.addColorStop(0, '#0d071c00'); g.addColorStop(1, '#0d071ce0'); c.fillStyle = g; c.fillRect(ox - vx - 5, oy - vy - 5, vx * 2 + 10, vy * 2 + 10); for (const e of list) if (Math.hypot(e.x - p.x, e.y - p.y) > q * .8) for (const m of [-1, 1]) oval(c, e.x + m * e.r * .26, e.y - e.r * .1, 3, 4, '#ffe27a'); } }
    if (run.stage.id === 'casino' || run.table) this.hush(c, run, t, { ox, oy, vx, vy });
    // Edge arrows for things worth walking to, and for bosses.
    for (const o of [...run.drops.filter(o => ['deal', 'chest', 'cooler', 'jackpot', 'lostduck'].includes(o.kind)), ...(run.job?.spots?.filter(q => q.have < 1) || (run.job?.x !== undefined ? [run.job] : [])).map(q => ({ x: q.x, y: q.y, mark: run.job.def.icon })), ...errands(run), ...run.enemies.filter(e => (e.boss || e.def.ai === 'flee') && !e.scene)]) if (!seen(o, -20)) this.pointer(c, o, { ox, oy, vx, vy, k, bars: run.enemies.filter(e => e.boss && !e.mini && !(e.scene && e.monster)).length });
    if (run.table && !run.meal) this.crowd(c, run, t); if (run.oracle && !run.meal) TEMPLE.hud(c, run, t, this);
    // Danger tint when nearly dead.
    if (p.hp < s.hp * .3 && !run.over) { c.setTransform(d, 0, 0, d, 0, 0); const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .65); g.addColorStop(0, '#e0203a00'); g.addColorStop(1, `rgba(224,32,58,${.32 + (this.flashOn ? Math.sin(t * 6) * .1 : .06)})`); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  }
  /** The Craps Table's rail: the puck with the point on it, the last roll, and five regulars who take it personally. */
  crowd(c, run, t) {
    const { d, w } = this, T = run.table, L = T.last, ago = L ? t - L.at : 99, won = ago < 3 && ['natural', 'made'].includes(L.out), lost = ago < 3 && ['craps', 'out'].includes(L.out), seven = ago < 2.6 && L.out === 'out', k = (w < 620 ? Math.max(.75, w / 520) : this.h < 520 ? .8 : 1) * d;
    c.save(); c.setTransform(k, 0, 0, k, d * w * (this.h < 520 ? .3 : .5), w < 620 ? 138 * d : 58 * d + 57 * k);
    if (seven) { const on = this.flashOn && !this.calm ? .5 + .5 * Math.sin(t * 9) : .8; c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.strokeStyle = `rgba(232,46,60,${.3 + on * .5})`; c.lineWidth = 16; c.strokeRect(0, 0, this.w, this.h); c.restore(); }
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 38, wild = won ? Math.abs(Math.sin(t * 9 + i)) * 13 : T.rolling ? Math.abs(Math.sin(t * 16 + i)) * 4 : Math.sin(t * 2 + i) * 1.5, y = -20 - wild + (lost ? 7 : 0), skin = ['#f2cba9', '#b57a50', '#e9b48e', '#8a5630', '#f4d9c0'][i]; if (won) for (const s of [-1, 1]) { stroke(c, INK, 9, [x + s * 11, y + 12], [x + s * 18, y - 14]); stroke(c, skin, 5, [x + s * 11, y + 12], [x + s * 18, y - 14]); } circle(c, x, y, 14); ink(c, skin, 2.5); if (i === 0) { box(c, x - 16, y - 19, 32, 8, 3); ink(c, '#1d5a3c', 2); } if (i === 1) { box(c, x - 11, y - 25, 22, 14, 3); ink(c, '#2b2b38', 2); } if (i === 3) { circle(c, x, y - 15, 7); ink(c, '#dfe6ea', 2); } if (i === 4) { poly(c, [x - 14, y - 9], [x, y - 28], [x + 14, y - 9]); ink(c, '#c04fd0', 2); }
      for (const s of [-1, 1]) { if (lost) stroke(c, INK, 2.5, [x + s * 7, y - 4], [x + s * 3, y]); else oval(c, x + s * 5, y - 2, T.rolling ? 3 : 2, T.rolling ? 3.4 : 2.6, INK); } if (won) { c.beginPath(); c.arc(x, y + 3, 6, 0, Math.PI); c.closePath(); c.fillStyle = '#8d1c3c'; c.fill(); } else if (lost || T.rolling) oval(c, x, y + 7, 3, lost ? 4.5 : 3, INK); else stroke(c, INK, 2.5, [x - 4, y + 6], [x + 4, y + 6]); }
    box(c, -112, -10, 224, 40, 13); ink(c, '#6b3a20', 3); box(c, -106, -4, 212, 28, 9); c.fillStyle = '#1f7a4c'; c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle';
    circle(c, -80, 10, 17); ink(c, T.point ? '#fff' : '#1b1530', 3); c.fillStyle = T.point ? INK : '#fff'; c.font = `900 ${T.point ? 19 : 11}px system-ui,sans-serif`; c.fillText(T.point || 'OFF', -80, 11); c.font = '800 12px system-ui,sans-serif'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(T.point ? 'Roll it again' : 'Come-out roll', -56, 4); c.fillStyle = '#c9f0d8'; c.fillText(T.rolling ? 'Rolling' : `Next in ${Math.max(0, Math.ceil(T.at - t))}`, -56, 18);
    if (T.rolling || L) [-1, 1].forEach((s, i) => { const v = T.rolling ? 1 + Math.floor(t * 15 + i * 3) % 6 : i ? L.b : L.a, x = 66 + s * 15; c.save(); c.translate(x, 10); if (T.rolling && !this.calm) c.rotate(Math.sin(t * 20 + i) * .4); c.drawImage(dieFace(v), -13, -13, 26, 26); c.restore(); });
    if (won && !this.calm) for (let i = 0; i < 46; i++) { const u = (ago * .5 + mix(i) * .7) % 1, x = (mix(i + 7) - .5) * 620, y = -60 + u * 560; c.save(); c.globalAlpha = Math.min(1, (3 - ago)) * (1 - u * .6); c.translate(x, y); if (i % 2) c.drawImage(picture('coin', 64), -10, -10, 20, 20); else { c.rotate(t * 6 + i); c.fillStyle = ['#ffd84f', '#ff5fa2', '#7fe9ff', '#fff'][i >> 1 & 3]; c.fillRect(-4, -7, 8, 14); } c.restore(); }
    c.restore(); c.textBaseline = 'alphabetic';
  }
  /** An arrow at the edge of the screen. It keeps clear of the bars and buttons, and shows which boss it means. */
  pointer(c, o, { ox, oy, vx, vy, k, bars }) {
    if (o.boss && Math.abs(o.x - ox) < vx + o.r * .3 && Math.abs(o.y - oy) < vy + o.r * .3 - (o.y > oy ? 40 / k : 0)) return; // big enough to be seen without help
    const r = !o.boss ? 17 : o.mini ? 19 : 25, color = o.boss ? '#e23b5e' : '#ffd84f', gap = r + 16, up = 62 / k + gap, low = (bars ? 26 + Math.min(2, bars) * 36 : 8) / k + gap, dx = o.x - ox, dy = o.y - oy;
    const q = Math.min((vx - gap) / Math.abs(dx || 1), (vy - (dy < 0 ? up : low)) / Math.abs(dy || 1)), x = ox + dx * q; let y = oy + dy * q; if (x > ox + vx - 112 / k - r) y = Math.min(y, oy + vy - 200 / k - r);
    c.save(); c.translate(x, y); c.save(); c.rotate(Math.atan2(o.y - y, o.x - x)); poly(c, [r + 1, -r * .55], [r + 14, 0], [r + 1, r * .55]); ink(c, color, 2); c.restore(); circle(c, 0, 0, r); ink(c, color, 2.5);
    if (o.boss) c.drawImage(face(o.def), -r * .98, -r * .98, r * 1.96, r * 1.96); else c.drawImage(picture(o.mark ? o.mark : o.kind === 'lostduck' ? 'duck' : o.kind === 'jackpot' ? 'star' : o.def ? 'foe:roach' : o.kind === 'deal' ? 'door' : o.kind === 'cooler' ? 'cooler' : 'gift', 48), -12, -12, 24, 24); c.restore();
  }
  patch(c, q, look, kind, t) {
    const path = k => smooth(Array.from({ length: 15 }, (_, i) => { const a = i / 15 * TAU, z = q.r * k * (.95 + .09 * Math.sin(q.seed + i * 2.3)); return [q.x + Math.cos(a) * z, q.y + Math.sin(a) * z * .8]; }));
    c.fillStyle = look.edge; c.fill(path(1.07)); c.fillStyle = look.color; c.fill(path(.96));
    if (kind === 'water') { for (let i = 0; i < 5; i++) { const a = q.seed + i * 1.3, x = q.x + Math.cos(a) * q.r * .5 + Math.sin(t * 1.4 + i) * 5, y = q.y + Math.sin(a * 1.7) * q.r * .45; c.beginPath(); c.moveTo(x - 16, y); c.quadraticCurveTo(x - 8, y - 7, x, y); c.quadraticCurveTo(x + 8, y + 7, x + 16, y); c.strokeStyle = '#ffffffaa'; c.lineWidth = 3; c.stroke(); } return; }
    if (kind === 'lava') { c.fillStyle = `rgba(255,214,90,${.35 + .2 * Math.sin(t * 2 + q.seed)})`; c.fill(path(.6)); } else oval(c, q.x - q.r * .3, q.y - q.r * .35, q.r * .3, q.r * .1, '#ffffff44');
    for (let i = 0; i < 4; i++) { const u = (t * .5 + i * .25 + q.seed) % 1, a = q.seed + i * 1.9; circle(c, q.x + Math.cos(a) * q.r * .55, q.y + Math.sin(a) * q.r * .4, 2 + u * 7); c.strokeStyle = kind === 'lava' ? `rgba(255,240,160,${1 - u})` : `rgba(255,255,255,${(1 - u) * .4})`; c.lineWidth = 2; c.stroke(); }
  }
  fixture(c, i, j, stage) {
    const n = mix(i * 13.7 + j * 71.3); if (n > .42 || (!i && !j)) return; const x = i * 320 + 60 + mix(i + j * 9) * 180, y = j * 320 + 60 + mix(i * 5 + j) * 180; if (crowded(stage, x, y)) return;
    if (n < .1 && stage.signs) this.sign(c, x, y, stage.signs[Math.floor(n * 997) % stage.signs.length], stage);
    else if (n < .1) { oval(c, x, y, 20, 20, stage.line); oval(c, x, y, 16, 16, '#24384a'); for (let q = -1; q < 2; q++) stroke(c, '#8ea2ae', 3, [x - 11, y + q * 7], [x + 11, y + q * 7]); }
    else if (n < .16 && stage.signs) this.sign(c, x, y, stage.signs[Math.floor(n * 997) % stage.signs.length], stage);
    else if (n < .16) { box(c, x - 46, y - 28, 92, 56, 14); c.fillStyle = stage.accent + '77'; c.fill(); box(c, x - 38, y - 20, 76, 40, 9); c.strokeStyle = '#ffffff77'; c.lineWidth = 3; c.stroke(); }
    else { oval(c, x, y + 17, 19, 6, '#0f203026'); c.globalAlpha = .85; c.drawImage(this.print(stage, stage.decor[Math.floor(n * 97) % stage.decor.length]), x - 22, y - 22, 44, 44); c.globalAlpha = 1; }
  }
  /** A small thing lying about: in full color, but with a softer outline than anything you can pick up, break or fight. */
  print(stage, icon) { return sprite(`print${stage.id}${icon}`, 96, c => { c.drawImage(picture(icon, 128), -48, -48, 96, 96); soften(c.canvas, stage.line, .8, .12); }); }
  /** Words painted on the floor. */
  sign(c, x, y, text, stage) {
    c.save(); c.translate(x, y); c.font = '900 25px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(text).width / 2 + 20, felt = stage.pattern === 'felt', edge = felt ? '#f6f0d0b0' : stage.pattern === 'pool' ? '#2f86b0aa' : stage.pattern === 'circuit' ? '#7dff9a90' : '#d8503caa';
    box(c, -w, -27, w * 2, 54, felt ? 3 : 10); if (!felt) { c.fillStyle = stage.pattern === 'circuit' ? '#0b1838cc' : '#ffffff88'; c.fill(); } c.strokeStyle = edge; c.lineWidth = 3; c.stroke(); if (felt) { box(c, -w + 5, -22, w * 2 - 10, 44, 2); c.lineWidth = 1.5; c.stroke(); } c.fillStyle = edge; c.fillText(text, 0, 2); c.restore();
  }
  zone(c, z, t) {
    if (z.fuse) { const q = 1 - z.life / (z.max || .9); circle(c, z.x, z.y, z.r); c.fillStyle = `rgba(255,50,70,${.16 + .1 * Math.sin(t * 15)})`; c.fill(); c.strokeStyle = '#ff4d60'; c.lineWidth = 3; c.stroke(); circle(c, z.x, z.y, z.r * Math.max(.02, q)); c.fillStyle = '#ff4d6055'; c.fill(); if (z.look) { const u = (1 - q) * 260; c.drawImage(picture(z.look, 64), z.x - 20, z.y - 20 - u, 40, 40); } if (z.erupt === 'dice') { const up = (1 - q) * 300, x = z.x + up * .3, y = z.y - up; circle(c, z.x, z.y, z.r); c.strokeStyle = '#ffe25e'; c.lineWidth = 6; c.setLineDash([14, 9]); c.lineDashOffset = -t * 60; c.stroke(); c.setLineDash([]); oval(c, z.x, z.y, 20 * q + 4, 12 * q + 3, '#0f2030aa'); circle(c, x, y, 31); c.fillStyle = '#ffe25ecc'; c.fill(); c.save(); c.translate(x, y); if (!this.calm) c.rotate(t * 7 + z.x); c.drawImage(dieFace(1 + Math.floor(t * 9 + z.x * .1 + 600) % 6), -23, -23, 46, 46); c.restore(); } else if (z.erupt) { const up = z.erupt === 'meteor' ? (1 - q) * 300 : 0; c.drawImage(picture(ERUPT[z.erupt], 64), z.x - 17 + up * .3, z.y - 17 - up, 34, 34); } return; }
    if (z.kind === 'skunk') { if (z.on) for (let i = 0; i < 5; i++) { const q = (t * 2.4 + i / 5) % 1, w = 26 + q * z.r * .75; c.globalAlpha = (1 - q) * .9; const a = z.a + Math.sin(i * 9) * .25; c.drawImage(gas(i % 3), z.x + Math.cos(a) * q * z.r - w / 2, z.y + Math.sin(a) * q * z.r - w / 2, w, w); } c.globalAlpha = Math.min(1, z.life * 2); oval(c, z.x, z.y + 15, 15, 5, '#0f203044'); c.drawImage(picture('skunkling', 64), z.x - 18, z.y - 20 + Math.sin(t * 8) * 1.5, 36, 36); c.globalAlpha = 1; return; }
    if (z.kind === 'ember') { const on = t > z.warm; oval(c, z.x, z.y, z.r, z.r * .7, on ? '#ff5a2a77' : '#ff4d6033'); c.strokeStyle = '#ff4d60'; c.lineWidth = 3; c.beginPath(); c.ellipse(z.x, z.y, z.r, z.r * .7, 0, 0, TAU); c.stroke(); if (on) for (let i = 0; i < 3; i++) { const h = 30 + Math.sin(t * 13 + i * 2) * 5; c.drawImage(picture('flame', 64), z.x + (i - 1) * z.r * .5 - h / 2, z.y - h * .8 + (i % 2) * 8, h, h); } return; }
    if (z.kind === 'glitch') { const on = t > z.warm, n = 6, q = z.r * 2 / n; c.globalAlpha = Math.min(1, z.life * 2) * (on ? .62 : .3); for (let i = 0; i < n * n; i++) { const m = mix(i + Math.floor(t * (this.calm ? 1 : 5)) * 41 + Math.floor(z.seed * 10)); c.fillStyle = m > .8 ? '#ff2fa8' : m > .6 ? '#2fffe0' : m > .5 ? '#fff27a' : i % 2 ? '#1b1530' : '#3a2a5c'; c.fillRect(z.x - z.r + i % n * q, z.y - z.r + Math.floor(i / n) * q, q + .5, q + .5); } c.globalAlpha = 1; c.strokeStyle = '#ff4d60'; c.lineWidth = 3; c.setLineDash([10, 8]); c.strokeRect(z.x - z.r, z.y - z.r, z.r * 2, z.r * 2); c.setLineDash([]); return; }
    const a = Math.min(1, z.life * 2, (z.max - z.life) * 6 + .2); c.save(); c.translate(z.x, z.y); c.globalAlpha = a * .8;
    if (z.kind === 'trail' && (trail6(c, z, t, KIT) || trail7(c, z, t, KIT))) { /* one of the second dozen */ } else if (z.kind === 'trail') { const u = z.life / z.max; c.globalAlpha = Math.min(1, u * 1.6) * .75; if (z.look === 'ice') { oval(c, 0, 0, z.r, z.r * .6, '#c9f1ff'); stroke(c, '#fff', 2, [-z.r * .5, -2], [z.r * .3, -5]); } else if (z.look === 'acid' || z.look === 'muck') { const acid = z.look === 'acid'; oval(c, 0, 0, z.r * 1.04, z.r * .82, acid ? '#4d8a2a' : '#4a3018'); oval(c, 0, 0, z.r * .95, z.r * .73, acid ? '#8ee04a' : '#74502f'); for (let i = 0; i < 6; i++) { const q = (t * .7 + i * .17) % 1; circle(c, Math.cos(i * 1.7 + z.seed) * z.r * .6, Math.sin(i * 2.3) * z.r * .45, 2 + q * 9); c.strokeStyle = `rgba(230,255,190,${1 - q})`; c.lineWidth = 2.5; c.stroke(); } }
      else if (z.look === 'fire') { const h = z.r * (1.1 + .25 * Math.sin(t * 16 + z.seed)) * (.5 + u * .5); c.drawImage(picture('flame', 64), -h, -h * 1.3, h * 2, h * 2); } else { const h = z.r * (1.4 - u * .3); c.drawImage(gas(Math.floor(z.seed) % 3), -h, -h, h * 2, h * 2); } }
    else if (z.kind === 'spill') { c.fillStyle = z.stink ? '#5d4a22' : '#4fc3c4'; const blob = k => smooth(Array.from({ length: 12 }, (_, i) => { const q = i / 12 * TAU, r = z.r * k * (.92 + .14 * Math.sin(z.seed + i * 2.6)); return [Math.cos(q) * r, Math.sin(q) * r * .8]; })); c.fill(blob(1.05)); c.fillStyle = z.stink ? '#9a8a3a' : '#a5f0e6'; c.fill(blob(.88)); oval(c, -z.r * .3, -z.r * .3, z.r * .28, z.r * .1, '#fff'); for (let i = 0; i < 4; i++) { const u = (t * .7 + i / 4 + z.seed) % 1; circle(c, Math.cos(i * 1.8 + z.seed) * z.r * .5, Math.sin(i * 1.8) * z.r * .35, 1 + u * 4); c.strokeStyle = `rgba(255,255,255,${1 - u})`; c.lineWidth = 2; c.stroke(); } }
    else if (z.kind === 'puddle') { const pts = Array.from({ length: 13 }, (_, i) => { const q = i / 13 * TAU, r = z.r * (.9 + .16 * Math.sin(z.seed + i * 2.6)); return [Math.cos(q) * r, Math.sin(q) * r * .82]; }), path = smooth(pts); c.fillStyle = z.evo ? '#6b4a1e' : '#87702c'; c.fill(path); c.strokeStyle = '#4c3a17'; c.lineWidth = 3; c.stroke(path); for (let i = 0; i < 4; i++) { const q = (t * .8 + i * .27) % 1, u = z.seed + i * 2; circle(c, Math.cos(u) * z.r * .5, Math.sin(u) * z.r * .4, 2 + q * 6); c.strokeStyle = `rgba(222,196,104,${1 - q})`; c.lineWidth = 2; c.stroke(); } }
    else { c.rotate(-t * 4); for (let i = 0; i < 4; i++) { c.beginPath(); for (let q = 0; q <= 14; q++) { const r = z.r * q / 14, u = i * TAU / 4 + q * .24; c.lineTo(Math.cos(u) * r, Math.sin(u) * r); } c.strokeStyle = z.evo ? '#7a4de0' : '#4cbde4'; c.lineWidth = z.r * .16; c.stroke(); } oval(c, 0, 0, z.r * .22, z.r * .22, z.evo ? '#120a26' : '#0f3a5c'); circle(c, 0, 0, z.r); c.strokeStyle = '#dff8ff88'; c.lineWidth = 3; c.stroke(); }
    c.restore();
  }
  drop(c, o, t) {
    const y = o.y + Math.sin(t * 4 + o.x) * 2.5;
    if (o.kind === 'gem') { const r = o.value >= 20 ? 11 : o.value >= 4 ? 8 : 6, f = o.value >= 20 ? '#ff7ad1' : o.value >= 4 ? '#63e07b' : '#58cfff'; c.save(); c.translate(o.x, y); poly(c, [0, -r * 1.25], [r, 0], [0, r * 1.25], [-r, 0]); ink(c, f, 2); poly(c, [0, -r * .8], [r * .3, 0], [-r * .5, 0]); c.fillStyle = '#fff9'; c.fill(); c.restore(); return; }
    if (o.kind === 'coin') { circle(c, o.x, y, 7); ink(c, '#ffd24a', 2); oval(c, o.x - 2, y - 2, 2, 3, '#fff6c8'); return; }
    // Everything else stands on a coloured disc in a beam of light, with a label saying what it does.
    const look = this.dropLook(o), big = ['chest', 'deal', 'cooler', 'jackpot'].includes(o.kind), r = big ? 25 : 20, beam = c.createLinearGradient(0, o.y - 95, 0, o.y + 12); beam.addColorStop(0, look.color + '00'); beam.addColorStop(1, look.color + 'aa');
    c.beginPath(); c.moveTo(o.x - r * .75, o.y - 95); c.lineTo(o.x + r * .75, o.y - 95); c.lineTo(o.x + r, o.y + r * .7); c.lineTo(o.x - r, o.y + r * .7); c.closePath(); c.fillStyle = beam; c.fill();
    const u = (t * .9 + o.x * .01) % 1; c.beginPath(); c.ellipse(o.x, o.y + r * .8, r * (.9 + u * .9), r * (.35 + u * .35), 0, 0, TAU); c.globalAlpha = 1 - u; c.strokeStyle = look.color; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1;
    circle(c, o.x, y, r); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = look.color; c.lineWidth = 4; c.stroke();
    const z = r * 1.45; c.drawImage(picture(look.icon, 64), o.x - z / 2, y - z / 2, z, z);
    if (look.heal) { const x = o.x + r * .75, q = y - r * .7; circle(c, x, q, 9); ink(c, look.color, 3); c.fillStyle = '#fff'; c.fillRect(x - 5, q - 1.7, 10, 3.4); c.fillRect(x - 1.7, q - 5, 3.4, 10); }
  }
  dropLook(o) {
    if (o.def) return { color: '#ffe25e', text: o.def.name };
    if (o.kind === 'lostduck') return { icon: 'duck', color: '#c3f966', text: 'Lost duck' };
    if (o.kind === 'poopond') return { icon: 'poopond', color: '#ffd24a', text: o.deal.name };
    if (o.kind === 'ticket') return { icon: 'ticket', color: '#7fd0ff', text: 'Stamped ticket' };
    if (o.kind === 'jackpot') return { icon: 'gift+star', color: '#ffcf3f', text: 'Secret stash' };
    if (o.kind === 'food') return { icon: o.candy ? 'candy' : 'burrito', color: TYPES.health.color, text: '+25 health', heal: true };
    if (o.kind === 'cooler') return { icon: 'cooler', color: TYPES.health.color, text: '+50% health', heal: true };
    if (o.kind === 'chest') return { icon: 'gift', color: TYPES.weapon.color, text: 'Free upgrade' };
    if (o.kind === 'deal') return { icon: 'door', color: TYPES.effect.color, text: 'Risky deal' };
    const b = o.boost; return { icon: b.icon, color: TYPES[b.type || typeOf(b.mods)].color, text: b.short || describe(b.mods)[0].text };
  }
  /** Names float over the crowd, so you can read them from a distance. */
  dropLabel(c, o) {
    const { text, color } = this.dropLook(o); c.font = '800 13px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(text).width + 16, y = o.y + 38; box(c, o.x - w / 2, y - 11, w, 22, 11); c.fillStyle = '#14202fe6'; c.fill(); c.strokeStyle = color; c.lineWidth = 2; c.stroke(); c.fillStyle = '#fff'; c.fillText(text, o.x, y + .5);
  }
  /** When The Big One walks in, the whole casino goes quiet: the lights go down and only it is left in the light. */
  hush(c, run, t, { ox, oy, vx, vy }) {
    const e = run.enemies.find(q => q.def.id === 'bigone' && q.boss && !q.dead && !q.mini); if (!e || !e.born && e.born !== 0) return; const u = t - e.born, k = Math.min(1, u * 2, Math.max(0, 5 - u)); if (k <= 0) return; const g = c.createRadialGradient(e.x, e.y, e.r, e.x, e.y, 420); g.addColorStop(0, '#05030c00'); g.addColorStop(1, `rgba(5,3,12,${.74 * k})`); c.fillStyle = g; c.fillRect(ox - vx - 5, oy - vy - 5, vx * 2 + 10, vy * 2 + 10);
    for (let i = 0; i < 5; i++) { const x = ox - vx * .72 + i * vx * .36, y = oy - vy * .55; c.globalAlpha = k; box(c, x - 34, y - 22, 68, 44, 8); ink(c, '#4a4358', 4); for (let j = 0; j < 3; j++) { box(c, x - 29 + j * 20, y - 14, 18, 28, 3); c.fillStyle = '#d9d2e0'; c.fill(); c.drawImage(picture('toilet', 48), x - 28 + j * 20, y - 8, 16, 16); } } c.globalAlpha = 1;
  }
  /** The ground cannot stand a monster: cracks, dust and hopping gravel, in time with its steps. */
  tremble(c, e, t, { ox, oy, vx, vy }) {
    const beat = Math.abs(Math.sin(t * 2.2)) ** 6; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; let x = e.x, y = e.y + e.r * .8; c.beginPath(); c.moveTo(x + Math.cos(a) * e.r * .6, y + Math.sin(a) * e.r * .3); for (let j = 1; j < 6; j++) { const l = e.r * (.6 + j * .55), b = a + (mix(i * 9 + j) - .5) * .5; c.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l * .8); } c.strokeStyle = '#0f203055'; c.lineWidth = 7; c.stroke(); c.strokeStyle = e.def.color + '66'; c.lineWidth = 2.5; c.stroke(); }
    for (let i = 0; i < 34; i++) { const x = ox + (mix(i) * 2 - 1) * vx, y = oy + (mix(i + 60) * 2 - 1) * vy, h = beat * (10 + mix(i + 9) * 34), r = 3 + mix(i + 30) * 5; oval(c, x, y + 3, r, r * .4, '#0f203044'); oval(c, x, y - h, r, r * .8, i % 3 ? '#8a7f8e' : e.def.color); } for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; c.beginPath(); c.ellipse(e.x, e.y + e.r * .8, e.r + u * 520, (e.r + u * 520) * .7, 0, 0, TAU); c.strokeStyle = `rgba(255,255,255,${(1 - u) * .28})`; c.lineWidth = 6; c.stroke(); }
  }
  enemy(c, e, t, run) {
    if (e.holder) { this.limb(c, e, t); return; }
    const alive = (e.boss || e.decoy) && (!e.scene || e.def.monster);
    const z = e.r * SCALE * FOE_SIZE * (e.def.monster ? .9 : 1.12), hop = (e.high || 0) + (e.dance > t ? Math.abs(Math.sin(t * 12 + e.id)) * 12 : 0) + (e.def.ai === 'hop' ? (e.air || 0) * 24 : Math.abs(Math.sin(e.wob * 1.1)) * 4); if (e.secret) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .8; poly(c, [e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r], [e.x + Math.cos(a + .1) * e.r * 2.1, e.y + Math.sin(a + .1) * e.r * 2.1], [e.x + Math.cos(a + .2) * e.r, e.y + Math.sin(a + .2) * e.r]); c.fillStyle = '#ffcf3f66'; c.fill(); } } if (e.foe && e.boss) { const g = Math.sin(t * 9) * 4; c.drawImage(picture('rage', 48), e.x - 14, e.y - e.r * 1.7 - 20 + g, 28, 28); } const act = e.scene, dim = act && e.monster ? 1.25 * act.shade : act?.shade ?? 1; if (dim && (!alive || act)) oval(c, e.x, e.y + e.r * .9, e.r * .9 * dim, e.r * .3 * dim, act && e.monster ? '#0f203088' : '#0f203044'); if (e.high > 1000) return;
    if (e.elite && !e.boss) { const z = e.r * SCALE * FOE_SIZE * 1.12, white = foeSprite(e.def, 'gold'); c.save(); c.translate(e.x, e.y - hop); c.rotate(Math.sin(e.wob) * .07); c.scale(e.face || 1, 1); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.drawImage(white, -z / 2 + Math.cos(a) * 4, -z / 2 + Math.sin(a) * 4, z, z); } c.restore(); for (let i = 0; i < 5; i++) { const u = (t * .9 + i / 5 + e.id * .1) % 1; star(c, e.x + Math.sin(i * 2.6 + e.id) * e.r, e.y + e.r * .6 - u * e.r * 2, 8 * (1 - u), '#ffe98a'); } }
    if (e.elite) { circle(c, e.x, e.y, e.r * 1.35); c.strokeStyle = '#ffd84f'; c.lineWidth = 3; c.setLineDash([9, 7]); c.lineDashOffset = -t * 30; c.stroke(); c.setLineDash([]); }
    if (e.mode === 'wind') { const l = e.lane || (e.boss ? 320 : 150); stroke(c, '#ff4d6055', e.r * 1.6, [e.x, e.y], [e.x + Math.cos(e.dir) * l, e.y + Math.sin(e.dir) * l]); if (e.boss) runway(c, e.x, e.y, e.dir, l, e.r * .8, this.calm ? 0 : t); }
    if (e.mode === 'fuse') { circle(c, e.x, e.y, 88); c.fillStyle = `rgba(255,50,70,${.14 + (this.flashOn ? .12 * Math.sin(t * 15) : .08)})`; c.fill(); c.strokeStyle = '#ff4d60'; c.lineWidth = 3; c.stroke(); }
    if (e.push > 0) for (let i = 0; i < 4; i++) { const u = (t * 1.8 + i / 4) % 1; circle(c, e.x, e.y, e.r + u * 300); c.strokeStyle = `rgba(255,255,255,${(1 - u) * .75})`; c.lineWidth = 5; c.stroke(); }
    if (e.pull > 0) for (let i = 0; i < 4; i++) { const u = 1 - (t * 1.6 + i / 4) % 1; circle(c, e.x, e.y, e.r + u * 260); c.strokeStyle = `rgba(200,160,255,${(1 - u) * .7})`; c.lineWidth = 4; c.stroke(); }
    if (e.hype > t) c.drawImage(picture('rage', 48), e.x - 10, e.y - e.r * 1.5 - 16, 20, 20); if (alive && act) { c.save(); c.translate(e.x, e.y - (e.high || 0)); c.rotate(act.spin); c.translate(0, (1 - act.sy) * e.r * .9); c.scale(act.k * act.sx, act.k * act.sy); c.translate(-e.x, -e.y + (e.high || 0)); RIG.drawBoss(c, e, t, this.cast); c.restore(); } else if (alive) RIG.drawBoss(c, e, t, this.cast); else if (e.def.id === 'photocopy') { const z = e.r * 4.6; c.save(); c.translate(e.x, e.y - hop); c.rotate(Math.sin(e.wob) * .16); c.drawImage(this.copy(run.butt), -z / 2, -z / 2, z, z); c.restore(); } else { if (e.ghosted) c.globalAlpha = .28; if (e.shield > t) { circle(c, e.x, e.y, e.r * (1.5 + Math.sin(t * 20) * .06)); c.fillStyle = '#fff6'; c.fill(); c.strokeStyle = '#ffe25e'; c.lineWidth = 6; c.stroke(); }
    c.save(); c.translate(e.x, e.y - hop); c.rotate(e.def.trike && e.stun > 1 ? (3 - e.stun) * (3 - e.stun) * Math.PI * 1.5 : Math.sin(e.dance > t ? t * 12 + e.id : e.wob) * (e.def.trike ? .025 : e.dance > t ? .4 : .07) + (e.kneel > t ? (e.face || 1) * .45 : 0)); c.scale(e.face || 1, e.kneel > t ? .8 : 1); if (act) { c.rotate(act.spin); c.translate(0, (1 - act.sy) * z * .4); c.scale(act.k * act.sx, act.k * act.sy); } const turn = e.def.wheels ? Math.floor((e.turn || 0) / 5) % 4 : 0, flip = !!(e.def.wheels || e.def.words) && e.face < 0; c.drawImage(foeSprite(e.def, (e.flash > 0 && !e.boss && this.flashOn) || (e.mode === 'fuse' && this.flashOn && Math.sin(t * 15) > 0), turn, flip), -z / 2, -z / 2, z, z); if (e.boss && e.flash > 0) { c.globalAlpha = .35; c.drawImage(foeSprite(e.def, true, turn, flip), -z / 2, -z / 2, z, z); c.globalAlpha = 1; } c.restore(); c.globalAlpha = 1; }
    if (e.fear > 0) for (const s of [-1, 1]) oval(c, e.x + s * e.r * .9, e.y - e.r * (.7 + (t * 2 + s) % .5), 3, 5, '#8de8ff'); if (e.root > t) c.drawImage(picture('leaf', 48), e.x - 12, e.y + e.r * .4, 24, 24);
    if (e.scald > t - .1) for (let i = 0; i < 3; i++) { const q = (t * 1.8 + i / 3) % 1; oval(c, e.x + (i - 1) * e.r * .5, e.y + e.r * .7 - q * e.r, 5 * (1 - q) + 1, 6 * (1 - q) + 1, i % 2 ? '#ffd24a' : '#ff7a2a'); }
    const tint = e.stun > 0 ? '#fff27a' : e.chill > 0 ? '#7fdcff' : e.burn > 0 ? '#ff7a3d' : e.poison > 0 ? '#9be24f' : ''; if (tint) for (let i = 0; i < 3; i++) { const q = (t * 1.4 + i / 3 + e.id * .13) % 1; oval(c, e.x + Math.sin(i * 2.4 + e.id) * e.r * .7, e.y + e.r * .4 - q * e.r * 1.5, 3.5 * (1 - q) + 1, 3.5 * (1 - q) + 1, tint); }
    if (e.mini || (e.elite && !e.boss)) { const w = e.r * 2, top = e.y - e.r * (e.mini ? 1.75 : 1.6) - (e.def.tall || 0) * .35; c.fillStyle = '#1b1530'; c.fillRect(e.x - w / 2 - 1, top - 1, w + 2, 6); c.fillStyle = '#ffd84f'; c.fillRect(e.x - w / 2, top, w * Math.max(0, e.hp / e.max), 4); }
  }
  /** A part that has come loose: it dangles from its owner until somebody shoots it off. */
  limb(c, e, t) { const o = e.holder, z = e.r * 2.3, a = Math.sin(t * 3.4) * .3; if (e.ghosted) c.globalAlpha = .28; stroke(c, INK, 9, [o.x - (o.face || 1) * o.r * .7, o.y + o.r * .1 - (o.high || 0)], [e.x, e.y - e.r * .5]); stroke(c, o.def.color, 4, [o.x - (o.face || 1) * o.r * .7, o.y + o.r * .1 - (o.high || 0)], [e.x, e.y - e.r * .5]); c.save(); c.translate(e.x, e.y); c.rotate(this.calm ? 0 : a); circle(c, 0, 0, e.r * 1.12); c.fillStyle = e.flash > 0 && this.flashOn ? '#fff' : '#fff6dce6'; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#ffd84f'; c.lineWidth = 3; c.stroke(); c.drawImage(picture(e.def.icon, 96), -z / 2, -z / 2, z, z); c.restore(); const w = e.r * 2, y = e.y + e.r * 1.4; c.fillStyle = '#1b1530'; c.fillRect(e.x - w / 2 - 2, y - 2, w + 4, 9); c.fillStyle = '#ffd84f'; c.fillRect(e.x - w / 2, y, w * Math.max(0, e.hp / e.max), 5); c.globalAlpha = 1; }
  /** You, according to the Copier. */
  copy(butt) { return sprite('copy' + butt.id, 200, c => { box(c, -62, -74, 124, 148, 3); ink(c, '#f4f6f8', 3); c.filter = 'grayscale(1) contrast(1.35)'; c.drawImage(buttSprite(butt), -78, -66, 156, 156); c.filter = 'none'; for (const s of [-1, 1]) { stroke(c, INK, 6, [s * 34, -52], [s * 10, -40]); oval(c, s * 17, -30, 5, 6, INK); } for (let i = 0; i < 9; i++) stroke(c, '#2b203322', 3, [-60, -70 + i * 17], [60, -68 + i * 17]); }); }
  player(c, run) {
    const p = run.p, t = run.t, r = 23 * run.s.size, high = 1 - .4 * (p.air || 0); if (p.lunge) for (let i = 1; i < 4; i++) oval(c, p.x - p.vx * .035 * i, p.y - p.vy * .035 * i, r * (1.1 - i * .2), r * (.9 - i * .2), '#dff4ff44');
    if (p.rush > .65) for (let i = 1; i < 4; i++) { c.globalAlpha = .3 / i; c.drawImage(gas(3 % 3), p.x - p.vx * .06 * i - r, p.y - p.vy * .06 * i - r * .3, r * 2, r * 2); c.globalAlpha = 1; }
    oval(c, p.x, p.y + r * 1.35, r * 1.2 * high, r * .32 * high, '#0f203055');
    if (p.dash > 0 && !p.high) for (let i = 1; i < 4; i++) { c.globalAlpha = .6 / i; const z = r * 3; c.drawImage(gas(i % 3), p.x - p.vx * .03 * i - z / 2, p.y - p.vy * .03 * i - z / 2, z, z); } c.globalAlpha = 1;
    if (p.hurt > 0 && Math.floor(t * 18) % 2 && !run.over) c.globalAlpha = .45;
    LIVE.t = t; LIVE.calm = this.calm; LIVE.weak = p.hp < run.s.hp * .3 && !run.over; if (p.hurt > (this.wasHurt || 0) + .2) LIVE.jolt = 1; this.wasHurt = p.hurt; LIVE.jolt = Math.max(0, LIVE.jolt - .06);
    if (!run.meal) effects(c, this.fit, p.x, p.y, r, t, null, this.calm, false);
    if (run.glitched > t) for (let i = 0; i < 7; i++) { const q = i + Math.floor(t * 12) * 5; c.fillStyle = ['#ff2fa8aa', '#2fffe0aa', '#fff27aaa'][i % 3]; c.fillRect(p.x + (mix(q) - .5) * r * 3.4, p.y + (mix(q + 9) - .5) * r * 3.2, 6 + mix(q + 3) * 20, 5); }
    if (p.hidden > 0) c.globalAlpha *= .3; if (p.ghosted > 0 || run.butt.id === 'ghostly') c.globalAlpha *= p.ghosted > 0 ? .42 : .86; if (p.ghosted > 0) { circle(c, p.x, p.y, r * 1.8); c.strokeStyle = '#a9f5ec'; c.lineWidth = 3; c.setLineDash([7, 8]); c.stroke(); c.setLineDash([]); }
    const high0 = p.high || 0, z0 = 1 + high0 / 900; walker(c, this.skin?.id === run.butt.id ? this.skin : run.butt, high0 ? { ...p, y: p.y - high0 } : p, r * z0 * (1 + (p.junk || 0) * .22), t, this.squash, run.stage.fit ? [...this.fit || [], run.stage.fit] : this.fit, this.open); c.globalAlpha = 1;
    // Standing in something: it comes up over the feet.
    if (p.floor && p.floor !== 'ice' && !p.high && !(p.air > .2) && PATCHES[p.floor] && !run.butt.proof?.floors?.includes(p.floor) && !(run.style.solid && p.floor !== 'lava' && !run.style.sit)) { const look = PATCHES[p.floor], y = p.y + r * 1.22, moving = Math.min(1, Math.hypot(p.vx, p.vy) / 120); oval(c, p.x, y, r * 1.05, r * .34, look.color); c.strokeStyle = look.edge; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 5; i++) { const u = (t * 1.6 + i * .2) % 1, a = i * 2.4 + 1, h = p.floor === 'lava' ? 1 : moving; if (h > .15) oval(c, p.x + Math.cos(a) * r * (.7 + u * .7), y - Math.sin(u * Math.PI) * r * .8 * h, 4.5 * (1 - u) + 1, 4.5 * (1 - u) + 1, look.edge); } }
    if (run.s.taken <= 0) { circle(c, p.x, p.y, r * 1.75); c.strokeStyle = '#ffd84f'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#ffd84f33'; c.fill(); }
    const w = 52, y = p.y + r * 1.75; c.fillStyle = '#1b1530'; c.fillRect(p.x - w / 2 - 2, y - 2, w + 4, 9); c.fillStyle = p.hp < run.s.hp * .3 ? '#ff5f6e' : '#8df25f'; c.fillRect(p.x - w / 2, y, w * Math.max(0, p.hp / run.s.hp), 5);
  }
}
/** The same brushes for the pictures of the stages: see run-scenes.mjs. */
export const STUDIO = { ...KIT, picture, object, foe: foeSprite, butt: buttSprite, walker, effects, following, temple: TEMPLE, styles: STYLES, scenery: SCENERY, die: dieFace, duck: duckSprite, has: n => hasIcon(n) || n.includes(':') };
export { BUTTS, WEAPONS, byId };
