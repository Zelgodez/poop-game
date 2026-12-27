// Perianal anatomy, shared by the campaign renderer (render.mjs) and the stretch
// lab (game.js).
//
// The previous version pasted a flat, uniformly-coloured ellipse with eight
// straight spokes on top of the cheeks and then scaled that shape horizontally
// while the skin was pulled. That read as a 2-D sticker that merely got bigger,
// never as tissue that belongs to the body.
//
// This version grows the anatomy out of the skin instead, as an anatomically
// plausible perianal region:
//   * a feathered perianal zone whose tones are drawn from the cheek gradient
//   * short radiating perianal folds (natural rugose wrinkles, not starfish arms)
//   * a realistic vertical cleft opening that puckers when clenched and distends
//     when emitting
//   * every point is pushed through the caller's map(), so the whole region follows
//     the soft-body springs and skews with the stretch instead of scaling as a layer
//   * nothing has a hard outline. Each edge is a feathered gradient that fades into
//     the surrounding flesh, and the caller clips the region to the body silhouette
//   * tones are derived from the cheek gradient already on screen, so the region
//     always matches the active material (rubber, jelly, stone, balloon)
export const TAU = Math.PI * 2;

// Cheek gradients, kept here so the anatomy and the flesh can never drift apart.
export const BODY_TONES = {
  rubber: ['#ffdfb9', '#ff9676', '#c04459'],
  jelly: ['#e0acd1', '#b472b1', '#6a447c'],
  stone: ['#d2d0bd', '#999e91', '#555f55'],
  balloon: ['#f2c79b', '#dd9878', '#985c46'],
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
// Deterministic jitter: wrinkles must not shimmer or re-roll between frames.
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const parse = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const blend = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp(a, 0, 1).toFixed(3)})`;

/**
 * Draw the perianal region.
 *
 * @param ctx    2D context to paint into (already transformed by the caller).
 * @param o.x    centre of the region, in the caller's local units.
 * @param o.y    ditto.
 * @param o.r    scale of the region; the folds and opening are fractions of it.
 * @param o.map  (dx, dy) => {x, y}. Maps a local offset to destination space.
 *               The caller supplies its own deform()/warp here so the anatomy
 *               follows the same springs as the flesh around it.
 * @param o.open 0..1 how revealed the anatomy is (replaces the old hard scale).
 * @param o.clench 0..1 sphincter squeeze: puckers the opening, tightens the folds.
 * @param o.emit  0..1 passage in progress: distends the opening, stretches skin.
 * @param o.gas   0..1 sustained gas: adds a slow breathing pulse to the skin.
 * @param o.time  seconds, drives the pulse.
 * @param o.seed  per-body variation so no two specimens look stamped from a mould.
 * @param o.tone [light, mid, dark] cheek gradient the anatomy is derived from.
 */
export function drawAnus(ctx, o) {
  const { x = 0, y = 0, r = 10, map, open = 0, clench = 0, emit = 0, gas = 0, time = 0, seed = 1, tone = BODY_TONES.rubber, alpha = 1 } = o;
  const t = clamp(open, 0, 1) * clamp(alpha, 0, 1);
  if (t <= 0.004 || !map || !(r > 0)) return;

  const [light, mid, dark] = tone.map(parse);
  // Tissue tones, all derived from the cheek gradient so the region belongs to
  // the same body: perianal skin is deeper and rosier than the cheek itself.
  const zone = blend(mid, dark, 0.22);
  const rugose = blend(mid, dark, 0.44);
  const fold = blend(dark, [46, 21, 17], 0.42);
  const throat = blend(dark, [16, 8, 7], 0.62);
  const sheen = blend(light, [255, 246, 234], 0.35);

  // Local offset (fractions of r) -> destination space, through the caller's warp.
  const P = (lx, ly) => map(x + lx * r, y + ly * r);
  const o0 = P(0, 0), oX = P(1, 0), oY = P(0, 1);
  const ex = [oX.x - o0.x, oX.y - o0.y], ey = [oY.x - o0.x, oY.y - o0.y];
  const sx = Math.hypot(ex[0], ex[1]), sy = Math.hypot(ey[0], ey[1]);
  const rot = Math.atan2(ex[1], ex[0]);
  const breathe = 1 + 0.022 * gas * Math.sin(time * 7.5) + 0.05 * emit;

  // Soft, fully feathered blob. Drawn as a unit-circle gradient under a transform
  // so the falloff always matches the shape: there is no edge to see.
  const blob = (lx, ly, rx, ry, col, a) => {
    const p = P(lx, ly), rad = Math.max(sx * rx, 0.01);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(rot);
    // sx/sy are already world units per local unit, so no extra r here.
    ctx.scale(sx * rx, sy * ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, css(col, a));
    g.addColorStop(0.45, css(col, a * 0.55));
    g.addColorStop(0.78, css(col, a * 0.16));
    g.addColorStop(1, css(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  // A. Perianal skin. Layered gradients that fade to nothing, so the region is
  //    discoloured flesh rather than a shape sitting on top of it.
  blob(0, 0.05, 1.75 * breathe, 1.95 * breathe, zone, 0.28 * t);
  blob(0, 0.02, 1.20 * breathe, 1.34 * breathe, rugose, 0.32 * t);
  blob(0, 0, 0.80 * breathe, 0.92 * breathe, blend(rugose, fold, 0.35), 0.34 * t);
  // Mottling: real perianal skin is uneven, not a smooth airbrushed disc.
  for (let i = 0; i < 7; i++) {
    const a = hash(seed + i * 3.1) * TAU, d = 0.5 + hash(seed * 2 + i) * 0.85;
    blob(Math.cos(a) * d, Math.sin(a) * d * 1.1, 0.34, 0.30, i % 2 ? rugose : blend(zone, sheen, 0.18), 0.10 * t);
  }

  // B. Intergluteal cleft. Soft occlusion where the cheeks meet, running up from
  //    the opening; it grounds the anatomy in the body instead of floating.
  {
    const top = P(0, -2.1), bottom = P(0, -0.55);
    const g = ctx.createLinearGradient(top.x, top.y, bottom.x, bottom.y);
    g.addColorStop(0, css(fold, 0));
    g.addColorStop(0.65, css(fold, 0.20 * t));
    g.addColorStop(1, css(fold, 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = Math.max(0.8, r * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.quadraticCurveTo(P(0.06, -1.3).x, P(0.06, -1.3).y, bottom.x, bottom.y);
    ctx.stroke();
    blob(0, -1.5, 0.42, 1.5, fold, 0.16 * t);
  }

  // C. Perianal folds. Natural radiating wrinkles around the opening: short,
  //    softly curved creases that fade at both ends into the skin. Deliberately
  //    NOT starfish arms - real perianal skin is rugose, not radial-petalled.
  const rot0 = (hash(seed) - 0.5) * TAU;
  const folds = 14;
  ctx.lineCap = 'round';
  for (let i = 0; i < folds; i++) {
    const a = rot0 + (i / folds) * TAU + (hash(seed + i) - 0.5) * 0.22;
    const ca = Math.cos(a), sa = Math.sin(a) * 1.05;
    const inner = 0.30 + 0.05 * hash(seed * 7 + i);
    const len = (0.22 + 0.26 * hash(seed * 3 + i)) * (1 - 0.22 * clench) * (1 + 0.14 * emit);
    const bend = (hash(seed * 11 + i) - 0.5) * 0.30;
    const p0 = P(ca * inner, sa * inner);
    const p2 = P(ca * (inner + len), sa * (inner + len));
    const pm = P(ca * (inner + len * 0.55) - sa * bend, sa * (inner + len * 0.55) + ca * bend);
    const g = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
    g.addColorStop(0, css(fold, 0));
    g.addColorStop(0.3, css(fold, 0.22 * t));
    g.addColorStop(0.7, css(fold, 0.14 * t));
    g.addColorStop(1, css(fold, 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = Math.max(0.6, r * 0.05);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.quadraticCurveTo(pm.x, pm.y, p2.x, p2.y);
    ctx.stroke();
    // A faint raised ridge beside each crease catches the light.
    const hx = -sa * r * 0.04, hy = ca * r * 0.04;
    const g2 = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
    g2.addColorStop(0, css(sheen, 0));
    g2.addColorStop(0.5, css(sheen, 0.07 * t));
    g2.addColorStop(1, css(sheen, 0));
    ctx.strokeStyle = g2;
    ctx.lineWidth = Math.max(0.5, r * 0.028);
    ctx.beginPath();
    ctx.moveTo(p0.x + hx, p0.y + hy);
    ctx.quadraticCurveTo(pm.x + hx, pm.y + hy, p2.x + hx, p2.y + hy);
    ctx.stroke();
  }

  // D. The opening. A realistic vertical cleft: taller than wide at rest, puckering
  //    to a small rounded slit when clenched, distending when emitting. Mild
  //    irregularity only - no star lobes. Built point by point through map() so it
  //    genuinely deforms with the body.
  const apW = (0.15 + 0.05 * t) * (1 - 0.34 * clench) * (1 + 0.12 * emit);
  const apH = apW * lerp(1.65, 1.0, clench) * (1 + 0.30 * emit);
  const ph1 = seed * 1.7, ph3 = seed * 5.1;
  const rim = [], harm = [];
  for (let i = 0; i < 72; i++) {
    const th = (i / 72) * TAU;
    const k = 1 + 0.06 * Math.sin(3 * th + ph1) + 0.04 * Math.sin(5 * th + ph3) + 0.03 * Math.sin(2 * th + seed * 7.7);
    harm.push(k);
    rim.push(P(Math.cos(th) * k * apW, Math.sin(th) * k * apH));
  }
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo((rim[0].x + rim[rim.length - 1].x) / 2, (rim[0].y + rim[rim.length - 1].y) / 2);
    for (let i = 0; i < rim.length; i++) {
      const p = rim[i], n = rim[(i + 1) % rim.length];
      ctx.quadraticCurveTo(p.x, p.y, (p.x + n.x) / 2, (p.y + n.y) / 2);
    }
    ctx.closePath();
  };
  const a0 = P(0, 0);

  // Stretched skin just outside the opening catches a little light.
  ctx.save();
  trace();
  ctx.strokeStyle = css(sheen, 0.07 * t);
  ctx.lineWidth = Math.max(1, r * 0.13);
  ctx.stroke();
  ctx.restore();

  // Interior. Clipped to the opening, then painted with a gradient aligned to it
  // so the throat recedes instead of looking like a flat brown disc.
  ctx.save();
  trace();
  ctx.clip();
  ctx.translate(a0.x, a0.y);
  ctx.rotate(rot);
  ctx.scale(sx * apW * breathe, sy * apH * breathe);
  const g = ctx.createRadialGradient(0, -0.2, 0, 0, 0, 1.3);
  g.addColorStop(0, css(throat, 0.98 * t));
  g.addColorStop(0.4, css(blend(throat, fold, 0.55), 0.94 * t));
  g.addColorStop(0.78, css(blend(fold, rugose, 0.45), 0.8 * t));
  g.addColorStop(1, css(rugose, 0));
  ctx.fillStyle = g;
  ctx.fillRect(-2.5, -2.5, 5, 5);
  ctx.restore();

  // Depth and moisture, both clipped to the opening.
  ctx.save();
  trace();
  ctx.clip();
  blob(0, -0.16, apW * 0.85, apH * 0.6, blend(throat, [0, 0, 0], 0.35), 0.5 * t);
  trace();
  const mg = ctx.createLinearGradient(a0.x, a0.y - sy * apH * r, a0.x, a0.y + sy * apH * r);
  mg.addColorStop(0, css(sheen, 0));
  mg.addColorStop(0.72, css(sheen, 0.12 * t));
  mg.addColorStop(1, css(sheen, 0.30 * t));
  ctx.strokeStyle = mg;
  ctx.lineWidth = Math.max(0.8, r * 0.06);
  ctx.stroke();
  ctx.restore();

  // E. Clench: concentric puckering rings tighten around the opening. They reuse
  //    the same harmonic irregularity as the opening, so they follow its shape.
  if (clench > 0.03) {
    for (let i = 0; i < 3; i++) {
      const k = 1.3 + i * 0.36;
      ctx.beginPath();
      for (let j = 0; j <= rim.length; j++) {
        const n = j % rim.length, th = (n / rim.length) * TAU;
        const p = P(Math.cos(th) * harm[n] * apW * k, Math.sin(th) * harm[n] * apH * k);
        j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.strokeStyle = css(fold, (0.15 - i * 0.04) * clench * t);
      ctx.lineWidth = Math.max(0.6, r * 0.028);
      ctx.stroke();
    }
  }
}