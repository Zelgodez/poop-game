// The paint box for the rooms behind the menus (run-rooms.mjs): walls, floors, light and furniture, all drawn here.
// Everything is in "room" units: a room is 720 high on a wide screen and 390 wide on a phone. Lines are thick and dark,
// forms are rounded with a light and a shaded side, and the light is warm against cold tiles.
export const INK = '#1c1826', TAU = Math.PI * 2;
const { sin, cos, min, max, abs, floor, PI, hypot, atan2 } = Math;
export const mix = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
export const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (s.length - 1), c)); return q; };
export const rad = (g, x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (s.length - 1), c)); return q; };
export const rect = (g, x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
const P = d => typeof d === 'string' ? new Path2D(d) : d;
export const round = (x, y, w, h, r = 8) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const disc = (x, y, rx, ry = rx, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, TAU); return p; };
export const poly = (...l) => { const p = new Path2D(); l.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; };
export const line = (g, d, color = INK, w = 3) => { g.strokeStyle = color; g.lineWidth = w; g.stroke(P(d)); };
export const fill = (g, d, f) => { g.fillStyle = f; g.fill(P(d)); };
/** A thing with an outline. inner() paints on it without running over the edge. */
export function solid(g, d, f, lw = 3.4, inner) { const p = P(d); g.fillStyle = f; g.fill(p); if (inner) { g.save(); g.clip(p); inner(g); g.restore(); } if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(p); } }
export const at = (g, x, y, k, fn, a = 0, sx = 1) => { g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(k * sx, k); fn(g); g.restore(); };

/** Paints on a small canvas and blows it up, which makes every edge soft. It works in every browser, unlike a blur filter. */
export function soft(g, W, H, q, fn, mode = 'source-over', alpha = 1) {
  const s = document.createElement('canvas'); s.width = max(2, Math.ceil(W / q)); s.height = max(2, Math.ceil(H / q)); const c = s.getContext('2d'); c.scale(1 / q, 1 / q); c.lineCap = c.lineJoin = 'round'; fn(c);
  const m = document.createElement('canvas'); m.width = s.width * 2; m.height = s.height * 2; const d = m.getContext('2d'); d.imageSmoothingQuality = 'high'; d.drawImage(s, 0, 0, m.width, m.height);
  g.save(); g.globalCompositeOperation = mode; g.globalAlpha *= alpha; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, W, H); g.restore();
}
export const glow = (g, x, y, r, color, a = 1, mode = 'screen') => { g.save(); g.globalCompositeOperation = mode; g.globalAlpha *= a; g.fillStyle = rad(g, x, y, r, color, color.slice(0, 7) + '66', color.slice(0, 7) + '00'); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
export const shadow = (g, x, y, rx, ry, a = .5) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = rad(g, 0, 0, rx, [0, `rgba(6,16,26,${a})`], [.62, `rgba(6,16,26,${a * .8})`], [1, 'rgba(6,16,26,0)']); g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };

// ---- The room itself -------------------------------------------------------------------
/** A tiled wall. lit: where the light falls on it, as [x, y, radius]. */
export function wall(g, x, y, w, h, z, a, b, o = {}) {
  rect(g, x, y, w, h, lin(g, 0, y, 0, y + h, a, b)); let n = o.seed || 1;
  for (let j = 0; j * z < h; j++) for (let i = 0; i * z < w; i++) { const q = mix(n++); if (q > .72) rect(g, x + i * z, y + j * z, z, z, q > .9 ? '#ffffff12' : q > .82 ? '#ffffff0a' : '#00101c16'); }
  g.lineCap = 'butt'; for (let i = 0; i <= w / z; i++) { rect(g, x + i * z - 1.2, y, 2.4, h, o.grout || '#0a313a66'); rect(g, x + i * z + 1.2, y, 1.2, h, '#ffffff14'); } for (let j = 0; j <= h / z; j++) { rect(g, x, y + j * z - 1.2, w, 2.4, o.grout || '#0a313a66'); rect(g, x, y + j * z + 1.2, w, 1.2, '#ffffff14'); }
  n = 77; for (let j = 0; j * z < h; j++) for (let i = 0; i * z < w; i++) { const q = mix(n += 3); if (q < .05) { g.strokeStyle = '#ffffff26'; g.lineWidth = 2; const X = x + i * z, Y = y + j * z; g.beginPath(); g.moveTo(X + z * .18, Y + z * .5); g.lineTo(X + z * .5, Y + z * .18); g.moveTo(X + z * .3, Y + z * .56); g.lineTo(X + z * .56, Y + z * .3); g.stroke(); } } g.lineCap = 'round';
}
/** A skirting board where the wall meets the floor. */
export const skirt = (g, W, y, f = '#14505a', h = 26) => { rect(g, 0, y - h, W, h, lin(g, 0, y - h, 0, y, f, '#0a343c')); rect(g, 0, y - h, W, 3, INK); rect(g, 0, y - h + 3, W, 3, '#ffffff2b'); rect(g, 0, y - 2, W, 4, INK); };
/** A tiled floor that runs away from you. */
export function deck(g, W, H, y, a, b, o = {}) {
  rect(g, 0, y, W, H - y, lin(g, 0, y, 0, H, a, b)); const vx = o.vx ?? W / 2, vy = y - (H - y) * (o.far || .9), rows = o.rows || 6, step = o.step || 150, line = o.line || '#08303a8c';
  const Y = i => y + (H - y) * (i / rows) ** 1.55, X = (i, yy) => vx + i * step * (yy - vy) / (H - vy); let n = 5;
  for (let j = 0; j < rows; j++) for (let i = -16; i < 16; i++) { const q = mix(n++ * 1.7); if (q < .55) continue; g.fillStyle = q > .78 ? '#ffffff0e' : '#00121e1c'; fill(g, poly([X(i, Y(j)), Y(j)], [X(i + 1, Y(j)), Y(j)], [X(i + 1, Y(j + 1)), Y(j + 1)], [X(i, Y(j + 1)), Y(j + 1)]), g.fillStyle); }
  for (let j = 1; j <= rows; j++) { g.strokeStyle = line; g.lineWidth = 1.6 + j * .35; g.beginPath(); g.moveTo(0, Y(j)); g.lineTo(W, Y(j)); g.stroke(); g.strokeStyle = '#ffffff12'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, Y(j) + 2.4); g.lineTo(W, Y(j) + 2.4); g.stroke(); }
  for (let i = -16; i <= 16; i++) { g.strokeStyle = line; g.lineWidth = 2.2; g.beginPath(); g.moveTo(X(i, y), y); g.lineTo(X(i, H), H); g.stroke(); }
}
/** The floor is wet and shows what stands on it, upside down. */
export function reflect(g, W, H, y, deep, alpha = .3) {
  const k = g.canvas.height / H, s = document.createElement('canvas'), q = 5; s.width = Math.ceil(W / q); s.height = Math.ceil(deep / q); const c = s.getContext('2d'); c.imageSmoothingQuality = 'high'; c.save(); c.translate(0, s.height); c.scale(1, -1); c.drawImage(g.canvas, 0, (y - deep) * k, W * k, deep * k, 0, 0, s.width, s.height); c.restore();
  c.globalCompositeOperation = 'destination-in'; c.fillStyle = lin(c, 0, 0, 0, s.height, [0, '#000c'], [.5, '#0006'], [1, '#0000']); c.fillRect(0, 0, s.width, s.height); const m = document.createElement('canvas'); m.width = s.width; m.height = s.height; const d = m.getContext('2d'); for (const o of [-3, -1.5, 0, 1.5, 3]) { d.globalAlpha = .34; d.drawImage(s, 0, o); }
  g.save(); g.globalAlpha = alpha; g.imageSmoothingQuality = 'high'; g.beginPath(); g.rect(0, y + 2, W, H - y); g.clip(); g.drawImage(m, 0, y, W, deep); g.restore();
}
/** Sunlight through a window: soft beams that end in a bright patch on the floor. list: [x, width] at the top, moved sideways by `lean` on the way down. */
export function beams(g, W, H, list, y0, y1, lean, color = '#f5cf94', alpha = .5) {
  const paint = (c, f) => { for (const [x, w, a = 1] of list) { c.globalAlpha = a; fill(c, poly([x, y0], [x + w, y0], [x + w * 1.5 + lean, y1], [x - w * .1 + lean, y1]), lin(c, x, y0, x + lean, y1, [0, f], [.5, f + 'b0'], [1, f + '00'])); } };
  soft(g, W, H, 8, c => paint(c, color), 'source-over', alpha * .8); soft(g, W, H, 8, c => paint(c, '#ffe9c2'), 'soft-light', alpha * .7);
}
/** Patches of daylight on the floor. */
export const patch = (g, W, H, list, color = '#ffd093', alpha = .5) => { const paint = (c, f) => { for (const l of list) fill(c, poly(...l), f); }; soft(g, W, H, 5, c => paint(c, color), 'source-over', alpha * .8); soft(g, W, H, 5, c => paint(c, '#ffe9c2'), 'soft-light', alpha * .7); };
/** Dark at the edges, so the eye goes to the middle and words on top can be read. */
export function shade(g, W, H, o = {}) { const { left = 0, right = 0, top = 0, bottom = 0, color = '3,24,32' } = o, f = (x0, y0, x1, y1, a) => { g.fillStyle = lin(g, x0, y0, x1, y1, [0, `rgba(${color},${a})`], [.45, `rgba(${color},${a * .72})`], [1, `rgba(${color},0)`]); g.fillRect(0, 0, W, H); }; if (left) f(0, 0, o.lw || W * .5, 0, left); if (right) f(W, 0, W - (o.rw || W * .5), 0, right); if (top) f(0, 0, 0, o.th || H * .4, top); if (bottom) f(0, H, 0, H - (o.bh || H * .4), bottom); }
let noise = null;
/** A little grain over everything, like paint on paper. */
export function grain(g, W, H, alpha = .065) { if (!noise) { noise = document.createElement('canvas'); noise.width = noise.height = 180; const c = noise.getContext('2d'), d = c.createImageData(180, 180); for (let i = 0; i < d.data.length; i += 4) { const v = mix(i * .37) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); } g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = alpha; g.fillStyle = g.createPattern(noise, 'repeat'); g.fillRect(0, 0, W, H); g.restore(); }

// ---- Plants -------------------------------------------------------------------------------
export const leaf = (g, x, y, z, a, tone = 0) => at(g, x, y, z / 20, () => { const d = 'M0 -2C-5 -13 -19 -9 -17 4C-15 15 -4 20 0 27C4 20 15 15 17 4C19 -9 5 -13 0 -2Z', f = [['#c9e35a', '#74ae3c'], ['#9bcb47', '#4b8c36'], ['#6fae40', '#316d33'], ['#468a3b', '#1f5230']][tone % 4]; solid(g, d, lin(g, -12, -10, 14, 24, ...f), 2.8, () => { fill(g, 'M0 -2C4 -13 24 -9 20 6C14 18 4 20 0 27Z', '#0a2c1c33'); line(g, 'M0 -1V23M0 5L-9 0M0 5L9 0M0 13L-8 9M0 13L8 9', '#1d4a2599', 1.5); line(g, 'M-12 -3Q-9 -9 -4 -7', '#f2ffc27a', 2.4); }); }, a);
/** A strand of ivy that hangs from (x, y). */
export function strand(g, x, y, len, seed = 1, z = 17) { const n = max(2, Math.round(len / (z * 1.35))), px = i => x + sin(i * .8 + seed * 2) * z * .55 + (mix(seed) - .5) * i * 5, py = i => y + i * len / n; g.strokeStyle = '#22401f'; g.lineWidth = z * .16; g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= n; i++) g.lineTo(px(i), py(i)); g.stroke(); for (let i = 0; i <= n; i++) { const s = (i + seed | 0) % 2 ? 1 : -1, q = z * (1.16 - i / n * .5) * (.86 + mix(seed * 9 + i) * .3); leaf(g, px(i) + s * q * .72, py(i) - q * .2, q, s * -.62 + (mix(i + seed) - .5) * .5, floor(mix(seed + i * 3) * 2.99)); } leaf(g, px(n), py(n) + z * .2, z * .74, 0, 0); }
/** A tuft of ivy with strands under it. lens: how long each strand is. */
export function ivy(g, x, y, lens, seed = 3, z = 17) { lens.forEach((l, i) => strand(g, x + i * z * 1.7, y - z * .5, l, seed + i * 1.7, z)); for (let i = 0; i < lens.length * 3; i++) leaf(g, x + mix(seed + i * 5) * lens.length * z * 1.9 - z * .8, y - z * .6 + mix(seed + i) * z * 1.5, z * (.8 + mix(i) * .5), (mix(i * 3 + seed) - .5) * 2, floor(mix(seed * 3 + i) * 3.99)); }
/** A bush of pointed leaves in a corner. flip -1: leaning left. */
export function fronds(g, x, y, k, flip = 1, dark = false) { at(g, x, y, k, () => { const l = [[-1.62, 118], [-1.2, 138], [-.78, 132], [-.36, 112], [-.02, 84], [-1.9, 86]]; l.forEach(([a, r], i) => { const X = cos(a) * r, Y = sin(a) * r, nx = -sin(a) * r * .2, ny = cos(a) * r * .2, d = `M0 0Q${X * .5 + nx} ${Y * .5 + ny - 8} ${X} ${Y}Q${X * .5 - nx} ${Y * .5 - ny + 6} 0 0Z`; solid(g, d, dark ? ['#124a47', '#0f3f40', '#16524c'][i % 3] : lin(g, 0, 0, X, Y, '#245a33', i % 2 ? '#7fb548' : '#5c9c42'), dark ? 2.4 : 3, () => { if (!dark) fill(g, `M0 0Q${X * .5 - nx} ${Y * .5 - ny + 6} ${X} ${Y}Z`, '#0b2c1e3d'); }); line(g, `M0 0Q${X * .5} ${Y * .5 - 2} ${X * .94} ${Y * .94}`, dark ? '#0a3134' : '#1c472a', 2); }); }, 0, flip); }
export function potted(g, x, y, k, tone = '#c9744f') { fronds(g, x, y - 52 * k, k * .74); fronds(g, x, y - 52 * k, k * .66, -1); at(g, x, y, k, () => { solid(g, 'M-30 -56H30L24 0H-24Z', lin(g, -30, 0, 30, 0, '#e59a6c', tone, '#7c3c34'), 3.4, () => rect(g, -40, -56, 80, 12, '#3c1b2340')); solid(g, round(-35, -68, 70, 17, 5), lin(g, -35, 0, 35, 0, '#f0aa7a', tone, '#8a4238')); line(g, 'M-22 -38L-19 -12', '#ffffff55', 4); }); }

// ---- Laboratory ---------------------------------------------------------------------------
/** An Erlenmeyer flask, standing on (x, y). */
export function flask(g, x, y, k, a = '#ff6fa8', b = '#c93a79', level = .55, seed = 1) {
  at(g, x, y, k, () => {
    const d = 'M-14 -118V-78L-46 -12Q-52 0 -38 0H38Q52 0 46 -12L14 -78V-118Z', top = -level * 86, half = y => y > -78 ? 14 + (y + 78) / 66 * 32 : 14; shadow(g, 6, 2, 56, 9, .4);
    solid(g, d, lin(g, -46, 0, 46, 0, '#d9f6f5b8', '#a8dfe288', '#6db4bf9c'), 0); g.save(); g.clip(P(d)); rect(g, -60, top, 120, 130, lin(g, 0, top, 0, 0, a, b)); rect(g, 12, top, 50, 130, '#3a0b3430'); for (let i = 0; i < 8; i++) { const q = mix(seed * 7 + i), r = 2.5 + mix(seed + i * 3) * 5.5; fill(g, disc((mix(i + seed * 3) - .5) * 62, top + 10 + q * (-top - 18), r), '#ffffff40'); line(g, disc((mix(i + seed * 3) - .5) * 62, top + 10 + q * (-top - 18), r), '#ffffff59', 1.4); } g.restore();
    solid(g, disc(0, top, half(top) - 1.5, 5), lin(g, 0, top - 5, 0, top + 5, '#ffffff8c', a), 1.8); line(g, d, INK, 4); line(g, 'M-7 -108V-76L-31 -24', '#ffffffc9', 5); line(g, 'M-35 -15L-34 -12', '#ffffffc9', 5); solid(g, round(-20, -126, 40, 11, 5.5), lin(g, -20, 0, 20, 0, '#f4ffff', '#a9d5da'), 3.6); line(g, 'M-34 -32H-26M-29 -44H-22', '#ffffff80', 2);
  });
}
/** A jar with a lid. */
export const jar = (g, x, y, k, f = '#7cd3dc', lid = '#f4efe0') => at(g, x, y, k, () => { shadow(g, 4, 1, 30, 6, .35); solid(g, round(-24, -52, 48, 52, 9), lin(g, -24, 0, 24, 0, '#e4f8f7', '#a9dadd'), 3.4, () => { rect(g, -24, -36, 48, 40, lin(g, 0, -36, 0, 0, f, f)); rect(g, 10, -52, 16, 52, '#123b4a2b'); }); solid(g, round(-17, -32, 34, 20, 3), '#fff8e6', 2); line(g, 'M-10 -25H9M-10 -19H4', '#8a93a0', 2); solid(g, round(-20, -64, 40, 14, 4), lin(g, -20, 0, 20, 0, '#fff', lid, '#b9b3a5'), 3.2); line(g, 'M-17 -44V-12', '#ffffffb0', 3.5); });
/** A bottle with a pump. */
export const pump = (g, x, y, k, f = '#59b9c9') => at(g, x, y, k, () => { shadow(g, 4, 1, 26, 5, .35); solid(g, 'M-20 0V-44Q-20 -58 -8 -60H8Q20 -58 20 -44V0Z', lin(g, -20, 0, 20, 0, '#dff6f4', f, '#2f7c90'), 3.4); line(g, 'M-12 -44V-10', '#ffffffb5', 4); solid(g, round(-8, -72, 16, 13, 3), '#f6f1e2', 3); line(g, 'M0 -72V-84', INK, 7); line(g, 'M0 -72V-84', '#f6f1e2', 3); solid(g, 'M-10 -94H16Q24 -94 24 -86H-10Z', '#f6f1e2', 3); });
/** A steel table on legs. (x, y) is the left end of its feet. */
export function bench(g, x, y, w, h, o = {}) {
  const a = o.top || '#b4bccb', b = o.side || '#6d7790'; shadow(g, x + w / 2, y + 4, w * .6, 13, .45); for (const [lx, back] of [[x + 50, 1], [x + w - 78, 1], [x + 14, 0], [x + w - 42, 0]]) { const H = h - 26, yy = back ? y - 15 : y; solid(g, round(lx, y - h + 20, 26, H - (back ? 15 : 0), 3), lin(g, lx, 0, lx + 26, 0, back ? '#59627a' : '#a3adbf', back ? '#3a4359' : '#566079'), 3.4); solid(g, round(lx - 3, yy - 24, 32, 20, 4), lin(g, lx, 0, lx + 28, 0, '#8b95a9', '#4b556c'), 3.2); }
  solid(g, round(x, y - h, w, 32, 9), lin(g, 0, y - h, 0, y - h + 32, a, b), 4, () => { rect(g, x, y - h, w, 9, '#ffffff52'); rect(g, x + w - 26, y - h, 12, 40, '#ffffff33'); });
}
/** A cart on wheels with a few things on it. (x, y): the floor under its left wheel. */
export function cart(g, x, y, k) {
  at(g, x, y, k, () => {
    shadow(g, 104, 2, 138, 13, .5); for (const lx of [10, 184]) solid(g, round(lx, -196, 13, 176, 4), lin(g, lx, 0, lx + 13, 0, '#b3bccd', '#5d6880'), 3.2);
    solid(g, round(20, -74, 74, 20, 7), '#fbf4e4', 3); solid(g, round(16, -56, 82, 20, 7), '#efe5d0', 3); solid(g, round(22, -92, 68, 20, 7), '#fff', 3); line(g, 'M34 -66H80M30 -48H84M36 -84H78', '#b9ab93', 2);
    solid(g, 'M108 -112H196V-36H108Z', lin(g, 108, 0, 196, 0, '#c9955f', '#8b5a3a'), 3.4, () => { rect(g, 108, -112, 90, 14, '#e7ba80'); rect(g, 145, -112, 13, 26, '#f0d3a0'); }); solid(g, 'M152 -82Q140 -64 140 -57A12 12 0 0 0 164 -57Q164 -64 152 -82Z', '#0000', 2.6);
    jar(g, 52, -192, 1.02); jar(g, 103, -192, .72, '#d9f0ef'); pump(g, 150, -192, .98);
    for (const yy of [-196, -36]) solid(g, round(-6, yy, 224, 17, 7), lin(g, 0, yy, 0, yy + 17, '#c6cedb', '#68738b'), 3.6); line(g, 'M-4 -192Q-16 -196 -16 -182V-142', INK, 11); line(g, 'M-4 -192Q-16 -196 -16 -182V-142', '#a5afc1', 5);
    for (const wx of [16, 190]) { solid(g, round(wx - 9, -20, 18, 12, 3), '#59637a', 3); solid(g, disc(wx, 0, 15), '#39324a', 3.6); solid(g, disc(wx, 0, 6), '#aab4c4', 2.4); }
  });
}
/** Pipes along a wall. pts: corners. joints: how far along, from 0 to 1, a collar sits on each piece. */
export function pipe(g, pts, w, o = {}) {
  const r = o.r || w * 1.1, d = new Path2D(); d.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) d.arcTo(...pts[i], ...pts[i + 1], r); d.lineTo(...pts.at(-1)); const a = o.color || '#6e7b92', dk = o.dark || '#3c475d', hi = o.light || '#b8c4d4'; g.save(); g.lineCap = 'butt';
  for (const [c, q, dx, dy] of [[INK, w + 7, 0, 0], [dk, w, 0, 0], [a, w * .62, -w * .1, -w * .1], [hi, w * .14, -w * .22, -w * .22]]) { g.save(); g.translate(dx, dy); line(g, d, c, q); g.restore(); } g.restore();
  for (const [i, u] of o.joints || []) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], A = atan2(y1 - y0, x1 - x0); at(g, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 1, () => { solid(g, round(-w * .24, -w * .68, w * .48, w * 1.36, 5), lin(g, 0, -w * .68, 0, w * .68, '#c0cad8', a, dk), 3.4); line(g, `M${-w * .08} ${-w * .4}V${w * .3}`, '#ffffff66', 2.4); }, A); }
}
/** A note taped to the wall: a flask and two cheeks make a better pair of cheeks. */
export function memo(g, x, y, k, a = 0) {
  at(g, x, y, k, () => {
    solid(g, 'M-96 -52L-40 -56L10 -53L62 -57L96 -52L94 -8L97 20L93 54L40 50L-8 54L-60 50L-95 54L-92 14L-96 -18Z', lin(g, -90, -50, 90, 50, '#d9b795', '#b28b73'), 3.4, () => { rect(g, -100, 34, 200, 30, '#5d3a3626'); }); const i = '#3a2a3b', w = 3.2; line(g, 'M-72 -28V-12L-84 18Q-86 26 -78 26H-50Q-42 26 -44 18L-56 -12V-28M-76 -28H-52M-80 8H-48', i, w);
    line(g, 'M-34 4H-20M-27 -3V11', i, w); const cheeks = (X, z) => at(g, X, 4, z, () => line(g, 'M0 -9C-4 -16 -21 -15 -21 1C-21 15 -6 17 0 9C6 17 21 15 21 1C21 -15 4 -16 0 -9ZM0 -9Q-3 2 0 9', i, w / z)); cheeks(4, .78); line(g, 'M28 4H42M37 -2L43 4L37 10', i, w); cheeks(68, .9); line(g, 'M68 -18V-28M50 -12L43 -20M86 -12L93 -20M68 26V34M50 20L43 28M86 20L93 28', i, w - .4);
    for (const [X, Y, A] of [[-92, -48, -.7], [90, -50, .7], [-90, 48, .7], [90, 48, -.7]]) at(g, X, Y, 1, () => solid(g, round(-21, -9, 42, 18, 1.5), '#e0a765dd', 2.4, () => rect(g, -21, 2, 42, 8, '#8a573433')), A);
  }, a);
}
/** A barred window with daylight behind it. w, h: its size. lean: how much its top edge climbs to the right, as on a side wall. */
export function pane(g, x, y, w, h, cols, rows, o = {}) {
  const s = o.lean || 0, p = (u, v) => [x + w * u, y + h * v - s * u * (1 - v * (o.flat || 0))], quad = (u0, v0, u1, v1) => poly(p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)); solid(g, quad(-.03, -.05, 1.03, 1.05), '#163e49', 4.4); g.save(); g.clip(quad(0, 0, 1, 1)); rect(g, x - 20, y - abs(s) - 20, w + 40, h + abs(s) * 2 + 40, lin(g, x, y, x + w, y + h, ...(o.sky || ['#fff3c9', '#ffe2a0', '#ffcf86'])));
  if (o.trees) for (let i = 0; i < 26; i++) fill(g, disc(x + mix(i + 3) * w * 1.1, y + h * (.45 + mix(i + 9) * .75), 16 + mix(i) * 22), ['#c5cf6a', '#a5bf58', '#e0dc86'][i % 3] + 'b0'); rect(g, x - 20, y, w + 40, h, lin(g, x, y, x + w, y + h, '#ffffff66', '#ffffff00')); g.restore();
  for (let i = 0; i <= cols; i++) { const d = poly(p(i / cols - .008, 0), p(i / cols + .008, 0), p(i / cols + .008, 1), p(i / cols - .008, 1)); line(g, d, INK, i % cols ? 5 : 7); fill(g, d, '#27606b'); } for (let j = 0; j <= rows; j++) { const [a, b] = [p(0, j / rows), p(1, j / rows)]; line(g, `M${a}L${b}`, INK, j % rows ? 8 : 10); line(g, `M${a}L${b}`, '#2d6a75', j % rows ? 3.4 : 4.4); }
}
/** The round platform in the middle of the lab. It lights up. */
export function pedestal(g, x, y, r, o = {}) {
  const h = r * .2, ry = r * .22; shadow(g, x, y + h * 1.3, r * 1.28, ry * 1.25, .55); const body = (a, t, b) => `M${x - r * a} ${y + t}C${x - r * a} ${y + t + ry * 1.32} ${x + r * a} ${y + t + ry * 1.32} ${x + r * a} ${y + t}L${x + r * b} ${y}C${x + r * b} ${y + ry * 1.3} ${x - r * b} ${y + ry * 1.3} ${x - r * b} ${y}Z`;
  solid(g, body(1, h, .9), lin(g, x - r, 0, x + r, 0, ...(o.metal || ['#6a7790', '#414d66', '#323c54', '#45516a', '#232b40'])), 4.4); solid(g, `M${x - r * .32} ${y + ry * .92}Q${x} ${y + ry * 1.04} ${x + r * .32} ${y + ry * .92}L${x + r * .35} ${y + h + ry * .9}Q${x} ${y + h + ry * 1.06} ${x - r * .35} ${y + h + ry * .9}Z`, '#3a4660', 3.2); line(g, `M${x - r * .19} ${y + h * .5 + ry * .98}Q${x} ${y + h * .5 + ry * 1.04} ${x + r * .19} ${y + h * .5 + ry * .98}`, INK, 8);
  for (const s of [-1, 1]) { const d = `M${x + s * r * .78} ${y + ry * .58}L${x + s * r * .54} ${y + ry * .8}L${x + s * r * .565} ${y + h * .5 + ry * .84}L${x + s * r * .82} ${y + h * .5 + ry * .6}Z`; solid(g, d, '#ffe9a6', 3.2); glow(g, x + s * r * .68, y + h * .3 + ry * .72, r * .36, '#ffb949', .75); }
  solid(g, disc(x, y, r * .9, ry), lin(g, x - r, 0, x + r, 0, '#8d99ae', '#5c6880', '#48536b'), 4.2); solid(g, disc(x, y, r * .78, ry * .84), rad(g, x, y, r * .8, '#fff6d2', '#ffe39a', '#e9b65a'), 3.4); line(g, disc(x, y, r * .6, ry * .62), '#ffffff8c', 3);
}

// ---- Wood, cloth and lamps -----------------------------------------------------------------
export const grainy = (g, x, y, w, h, seed = 1, n = 9, color = '#2b131c2e') => { for (let i = 0; i < n; i++) { const Y = y + h * (i + .5 + (mix(seed + i) - .5) * .7) / n; line(g, `M${x + mix(i + seed * 3) * w * .2} ${Y}C${x + w * .3} ${Y + (mix(seed * 5 + i) - .5) * 9} ${x + w * .6} ${Y + (mix(seed * 7 + i) - .5) * 9} ${x + w * (.75 + mix(i * 7) * .25)} ${Y}`, color, 1.6 + mix(i) * 2); } };
export const plank = (g, x, y, w, h, a = '#9a5a3c', b = '#5f3029', r = 4, lw = 4) => solid(g, round(x, y, w, h, r), lin(g, 0, y, 0, y + h, a, b), lw, () => { rect(g, x, y, w, min(7, h * .22), '#ffd9a83d'); grainy(g, x, y, w, h, x + y, max(2, h / 12 | 0)); });
/** A curtain that hangs from a rail, gathered to one side. */
export function curtain(g, x, y, w, h, side = 1, a = '#b32f4a', b = '#5e1230') {
  const X = u => x + (side > 0 ? u : 1 - u) * w, tie = .6, n = 7; const edge = v => v < tie ? 1 - (v / tie) ** 2 * .54 : .46 + ((v - tie) / (1 - tie)) * .2, path = () => { const p = new Path2D(); p.moveTo(X(0), y); p.lineTo(X(1), y); for (let v = 0; v <= 1.001; v += .05) p.lineTo(X(edge(v)), y + h * v); p.lineTo(X(0), y + h); p.closePath(); return p; };
  solid(g, path(), lin(g, X(0), 0, X(1), 0, b, a, b), 4.4, () => { for (let i = 0; i < n; i++) for (const [o, c, q] of [[0, '#2d0618', 9], [.055, '#ff7f8a', 4]]) { const p = new Path2D(), u = (i + .6) / n + o; p.moveTo(X(u), y); for (let v = 0; v <= 1.001; v += .1) p.lineTo(X(u * edge(v)), y + h * v); g.globalAlpha = o ? .22 : .42; line(g, p, c, q * (w / 200)); g.globalAlpha = 1; } }); const e = X(edge(tie)), m = X(0), yy = y + h * tie; solid(g, `M${m} ${yy - 13}Q${(e + m) / 2} ${yy + 4} ${e + side * 3} ${yy - 9}L${e + side * 3} ${yy + 9}Q${(e + m) / 2} ${yy + 22} ${m} ${yy + 6}Z`, lin(g, 0, yy - 12, 0, yy + 16, '#f0c04e', '#a8692a'), 3.4);
}
/** A hanging lamp with a warm cone under it. */
export function lamp(g, x, y, k, drop = 90, lit = 1) { line(g, `M${x} ${y}V${y + drop}`, INK, 6 * k); line(g, `M${x} ${y}V${y + drop}`, '#59647b', 2.4 * k); if (lit) { g.save(); g.globalCompositeOperation = 'screen'; fill(g, poly([x - 46 * k, y + drop + 46 * k], [x + 46 * k, y + drop + 46 * k], [x + 210 * k, y + drop + 420 * k], [x - 210 * k, y + drop + 420 * k]), lin(g, 0, y + drop + 40 * k, 0, y + drop + 420 * k, `rgba(255,214,130,${.34 * lit})`, 'rgba(255,214,130,0)')); g.restore(); glow(g, x, y + drop + 50 * k, 150 * k, '#ffcf73', .75 * lit); } at(g, x, y + drop, k, () => { solid(g, round(-12, -12, 24, 20, 5), '#4d576e', 3.4); solid(g, 'M-62 44Q-56 4 -16 4H16Q56 4 62 44Z', lin(g, -60, 0, 60, 0, '#566179', '#2e3850', '#1b2236'), 4); solid(g, disc(0, 44, 62, 10), '#28324a', 3.6); solid(g, disc(0, 45, 40, 6.5), lit ? '#fff3c4' : '#8b93a5', 2.6); line(g, 'M-44 26Q-36 13 -18 11', '#ffffff55', 4); }); }
