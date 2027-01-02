// The big things standing around each stage, taken from its picture on the stage screen: lockers, porta potties, a diner
// counter. Only for looking at: they are painted on the floor layer, under everybody, and nothing ever bumps into them.
// Pieces are drawn with the middle of the foot at 0, 0, and stay inside 176 wide and 176 tall.
import { tools } from './run-cast2.mjs';
import { mix, patchIn, PATCH_CELL } from './run-data.mjs';
const { floor, hypot, min, max, abs } = Math, CELL = 620, CLEAR = 300;

/** Where the pieces stand: one to a cell, never where you start and never in the mud, milk or lava. */
export function sceneryIn(stage, i, j) {
  if (!PIECES[stage.id] || mix(i * 31.7 + j * 87.1 + 5) > .82) return null;
  const x = (i + .5) * CELL + (mix(i * 3 + j * 11 + 2) - .5) * 300, y = (j + .5) * CELL + (mix(i * 7 + j * 5 + 9) - .5) * 300; if (hypot(x, y - 70) < CLEAR) return null;
  if (stage.patch) for (let a = floor((x - 260) / PATCH_CELL); a <= floor((x + 260) / PATCH_CELL); a++) for (let b = floor((y - 330) / PATCH_CELL); b <= floor((y + 260) / PATCH_CELL); b++) { const q = patchIn(stage, a, b); if (q && hypot(max(0, abs(x - q.x) - 80), max(0, abs(y - 75 - q.y) - 85)) < q.r) return null; }
  return { x, y, n: ((i + j * 2) % 3 + 3) % 3 };
}
/** True when a small decoration at x, y would end up behind a big piece. */
export const crowded = (stage, x, y) => { const a = floor(x / CELL), b = floor(y / CELL); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const s = sceneryIn(stage, i, j); if (s && abs(s.x - x) < 130 && y > s.y - 215 && y < s.y + 50) return true; } return false; };

/** Softens the black outline toward the color of the floor, so scenery sits back and everything that matters stands out. */
export function soften(el, line, much, wash = 0) {
  const c = el.getContext('2d', { willReadFrequently: true }), d = c.getImageData(0, 0, el.width, el.height), p = d.data, L = [1, 3, 5].map(i => parseInt(line.slice(i, i + 2), 16) * .78);
  for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const lum = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11, k = wash + (much - wash) * max(0, min(1, (100 - lum) / 50)); for (let q = 0; q < 3; q++) p[i + q] += (L[q] - p[i + q]) * k; }
  c.putImageData(d, 0, 0); return el;
}

let k; // the drawing tools, handed over by the view
const S = (c, d, f, w = 3) => k.sh(c, d, f, w), L = (c, f, w, d) => k.li(c, f, w, d), B = (c, x, y, w, h, r, f, e = 3) => { k.box(c, x, y, w, h, r); k.ink(c, f, e); }, O = (c, x, y, r, f, e = 2.5) => { k.circle(c, x, y, r); k.ink(c, f, e); }, E = (c, x, y, a, b, f, e = 2.5) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); k.ink(c, f, e); }, I = (c, n, x, y, z) => c.drawImage(k.picture(n, 112), x - z / 2, y - z / 2, z, z), W = (c, t, x, y, z, f, e) => k.word(c, t, x, y, z, f, e), R = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); }, loo = (c, x, y, z, o) => k.loo(c, x, y, z, o), G = (c, w, x = 0) => k.oval(c, x, 2, w, w * .15, '#0f203040'), each = (list, fn) => list.forEach((v, i) => fn(v, i));
const potty = (a, b, shut) => c => { G(c, 52); B(c, -42, -144, 84, 144, 6, a); S(c, 'M-48 -142L-38 -162H38L48 -142Z', '#e9eef2'); if (shut) { B(c, -30, -130, 60, 122, 4, b, 2.5); each([0, 1, 2], q => L(c, k.INK, 3, `M-14 ${-118 + q * 8}H14`)); O(c, 20, -66, 4, '#ffd24a', 2); W(c, 'FULL', 0, -84, 13, '#fff', k.INK); } else { B(c, -30, -130, 60, 122, 4, '#33223a', 2.5); loo(c, 0, -14, .78); S(c, 'M-34 -10Q-30 -22 -12 -16Q4 -24 14 -15Q32 -20 36 -8Q46 4 26 8H-28Q-46 4 -34 -10Z', '#7a4f2c', 2.5); } };
const shelf = (c, w, items, back = '#5f6f7c', lip = '#ffd24a') => { B(c, -w, -150, w * 2, 150, 4, '#8d99a6'); each([0, 1, 2, 3], j => { R(c, -w + 6, -143 + j * 35, w * 2 - 12, 28, back); const n = floor(w / 13); for (let i = 0; i < n; i++) I(c, items[(i * 3 + j * 2) % items.length], -w + 20 + i * (w * 2 - 40) / (n - 1), -128 + j * 35, 24); R(c, -w + 3, -116 + j * 35, w * 2 - 6, 5, lip); }); };
const flame = (c, x, y, z) => k.at(c, x, y, z, () => { S(c, 'M-12 0Q-17 -18 2 -40Q16 -18 12 0Q0 8 -12 0Z', '#f08a34', 2); c.fillStyle = '#ffd766'; c.fill(new Path2D('M-6 0Q-9 -10 1 -22Q9 -10 6 0Q0 4 -6 0Z')); });
const win = (c, x, y, w, h, t, f) => { B(c, x, y, w, h, 3, '#dfe4ee', 2.5); R(c, x + 2, y + 2, w - 4, 14, f); c.font = '800 10px system-ui,sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(t, x + 7, y + 9.5); R(c, x + w - 14, y + 4, 10, 10, '#e2536a'); };
const pine = (c, x, y, z) => k.at(c, x, y, z, () => { B(c, -6, -18, 12, 18, 2, '#7a4f2c'); for (const [a, b, w] of [[-14, -62, 40], [-44, -92, 32], [-74, -122, 23]]) { S(c, `M${-w} ${a}L0 ${b}L${w} ${a}Q0 ${a + 9} ${-w} ${a}Z`, '#3f8a62'); S(c, `M${-w * .42} ${b + (a - b) * .42}L0 ${b}L${w * .42} ${b + (a - b) * .42}Q${w * .2} ${b + (a - b) * .62} 0 ${b + (a - b) * .46}Q${-w * .2} ${b + (a - b) * .62} ${-w * .42} ${b + (a - b) * .42}Z`, '#fbfdff', 0); } });
const lolly = (c, x, y, h, r, f) => { L(c, k.INK, 11, `M${x} ${y}V${y - h}`); L(c, '#fff', 6, `M${x} ${y}V${y - h}`); O(c, x, y - h - r, r, f, 3); c.beginPath(); for (let i = 0; i < 46; i++) { const a = i * .3, q = i / 46 * (r - 4); c.lineTo(x + Math.cos(a) * q, y - h - r + Math.sin(a) * q); } c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); };
const chips = (c, x, y, n, f) => { for (let i = 0; i < n; i++) { const t = y - i * 9; S(c, `M${x - 24} ${t - 9}V${t}A24 9 0 0 0 ${x + 24} ${t}V${t - 9}Z`, f, 2); each([-15, 0, 15], q => R(c, x + q - 3, t - (abs(q) ? 2 : 0), 6, 7, '#fff')); E(c, x, t - 9, 24, 9, f, 2); } c.beginPath(); c.ellipse(x, y - n * 9, 14, 5, 0, 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); };

/** Three to a stage. */
export const PIECES = {
  lab: [
    c => { G(c, 84); each([-68, 68], x => B(c, x - 5, -44, 10, 44, 2, '#8d99a6')); each([[-50, '#8fd45a', 27], [2, '#ee82b4', 23], [50, '#7fd3ea', 26]], ([x, f, r]) => { S(c, `M${x - 7} ${-52 - r * 2.5}V${-52 - r * 1.5}L${x - r} -52H${x + r}L${x + 7} ${-52 - r * 1.5}V${-52 - r * 2.5}Z`, '#e6f5f7'); S(c, `M${x - r * .68} ${-52 - r * .62}L${x - r + 2} -53H${x + r - 2}L${x + r * .68} ${-52 - r * .62}Z`, f, 0); B(c, x - 10, -55 - r * 2.5, 20, 6, 3, '#e6f5f7', 2); each([[-7, -9, 3], [6, -14, 4], [1, -6, 2]], ([a, b, q]) => k.oval(c, x + a, -52 + b, q, q, '#ffffffaa')); }); B(c, -82, -54, 164, 12, 4, '#e4eaed'); },
    c => { G(c, 58); B(c, -52, -156, 104, 156, 12, '#6b8194'); B(c, -41, -144, 82, 104, 36, '#35566b'); loo(c, 0, -44, .95); L(c, '#bdf3ff66', 7, 'M-28 -112Q-26 -130 -12 -136'); B(c, -38, -32, 76, 24, 4, '#43586b', 2); each(['#ff7f92', '#ffe07a', '#9ddf6c', '#8fdcef'], (f, i) => k.oval(c, -24 + i * 16, -20, 4.500, 4.500, f)); W(c, 'SAMPLE NO. 2', 0, -165, 13, '#285566'); },
    c => { G(c, 64); shelf(c, 58, ['flask', 'bottle', 'petri', 'bubbles'], '#a9ccd2', '#e4eaed'); },
  ],
  office: [
    c => { G(c, 62); B(c, -54, -160, 108, 160, 5, '#99703f'); B(c, -43, -149, 86, 149, 2, '#dcc08a', 2); loo(c, 0, -8, 1.15, { body: '#f3c64c', seat: '#ffe28a', edge: '#c8901f', lever: '#fff' }); },
    c => { G(c, 76); B(c, -62, -164, 124, 76, 7, '#f0c552'); B(c, -52, -154, 104, 56, 3, '#cfe6ec', 2); L(c, '#ffffffcc', 6, 'M-38 -108L-4 -146M-16 -106L22 -146'); each([-60, 52], x => B(c, x, -44, 10, 44, 2, '#f0c552')); B(c, -74, -60, 148, 18, 6, '#f5efe2'); each([-34, 34], x => { E(c, x, -54, 24, 6, '#d0c5ae', 2); L(c, k.INK, 9, `M${x} -60V-74q0 -7 10 -6`); L(c, '#f0c552', 4.500, `M${x} -60V-74q0 -7 10 -6`); }); },
    c => { G(c, 82); B(c, -80, -62, 52, 62, 3, '#99703f'); each([-54, -28], y => { B(c, -74, y, 40, 21, 2, '#b98a52', 2); B(c, -60, y + 7, 12, 5, 2, '#f0c552', 1.500); }); B(c, 62, -62, 12, 62, 2, '#99703f'); B(c, -86, -74, 172, 14, 4, '#b98a52'); B(c, -38, -130, 66, 48, 5, '#4d5668'); B(c, -32, -124, 54, 36, 2, '#a7d3cf', 1.500); L(c, '#3f7a72', 4, 'M-24 -98L-10 -108L2 -100L14 -116'); B(c, -12, -82, 14, 8, 1, '#4d5668', 2); each([0, 1, 2, 3], i => B(c, -78 + (i % 2) * 3, -82 - i * 8, 34, 8, 1, i % 2 ? '#e9dcc0' : '#faf5e8', 1.500)); I(c, 'plant', 58, -98, 46); },
  ],
  locker: [
    c => { G(c, 86); each([0, 1, 2], i => { const x = -81 + i * 54; B(c, x, -156, 54, 156, 4, i % 2 ? '#5f9cc6' : '#4f8bb5'); each([0, 1, 2], q => L(c, '#2c5876', 3, `M${x + 14} ${-142 + q * 7}h26`)); W(c, String(i + 11), x + 27, -108, 14, '#e0efff'); B(c, x + 41, -84, 5, 16, 2, '#c3ccd4', 1.500); }); },
    c => { G(c, 62); B(c, -58, -160, 116, 160, 4, '#dfeae7'); for (let i = 1; i < 7; i++) { L(c, '#b6cfca', 1.500, `M${-58 + i * 16.500} -157V-3`); L(c, '#b6cfca', 1.500, `M-55 ${-160 + i * 23}H55`); } L(c, k.INK, 11, 'M-38 -150V-126h22'); L(c, '#c3ccd4', 5, 'M-38 -150V-126h22'); S(c, 'M-26 -126h20l6 12h-32Z', '#c3ccd4', 2); each([0, 1, 2, 3, 4], i => L(c, '#7fc8de', 3, `M${-25 + i * 5.500} ${-106 + i % 2 * 12}v${46 - i % 2 * 8}`)); S(c, 'M10 -157H55V-20Q46 -28 40 -20Q32 -28 25 -20Q18 -28 10 -20Z', '#e59a5f', 2.5); each([22, 34, 46], x => L(c, '#c97c45', 2.5, `M${x} -150V-30`)); E(c, -18, -12, 20, 5, '#8db5b5', 2); },
    c => { G(c, 82); each([-62, 62], x => B(c, x - 6, -36, 12, 36, 2, '#835a36')); B(c, -84, -48, 168, 14, 4, '#dfae70'); S(c, 'M-70 -50Q-72 -66 -56 -66H-26Q-14 -66 -14 -50V-18Q-24 -26 -32 -18Q-42 -26 -52 -18V-50Z', '#eef3f5'); L(c, '#e2737f', 4, 'M-50 -32H-16'); S(c, 'M10 -50Q8 -84 30 -86H58Q76 -84 74 -50Z', '#4f8bb5'); L(c, k.INK, 6, 'M28 -86Q28 -102 42 -102Q56 -102 56 -86'); L(c, '#8fc0de', 5, 'M14 -66H70'); W(c, 'GYM', 42, -74, 10, '#fff'); },
  ],
  porta: [
    potty('#3f9d97', '#5cb9b1', true), potty('#d98443', '#eea56a', false),
    c => { G(c, 76); each([-50, 50], x => { B(c, x - 25, -150, 50, 150, 4, '#3d3850'); each([-122, -76, -28], (y, i) => { O(c, x, y, i === 0 ? 13 : 19, '#686280', 2); k.oval(c, x, y, i === 0 ? 5 : 8, i === 0 ? 5 : 8, '#2b2638'); }); }); B(c, -25, -58, 50, 58, 3, '#5a5472'); each([0, 1, 2, 3, 4, 5], i => k.oval(c, -14 + i % 3 * 14, -42 + floor(i / 3) * 14, 4, 4, ['#ff8dc0', '#ffe07a', '#9ddf6c'][i % 3])); S(c, 'M-40 -152L-28 -168H28L40 -152Z', '#d9566a', 2.5); W(c, 'NO. 2 FEST', 0, -159, 10, '#fff'); },
  ],
  diner: [
    c => { G(c, 86); B(c, -80, -76, 160, 70, 4, '#c94a42'); each([0, 1, 2, 3, 4, 5, 6], i => L(c, '#e98178', 4, `M${-66 + i * 22} -62V-14`)); B(c, -86, -88, 172, 14, 6, '#dfe7ec'); each([-52, 0, 52], x => { L(c, k.INK, 12, `M${x} -34V4M${x - 13} 5H${x + 13}`); L(c, '#c3ccd4', 6, `M${x} -34V4M${x - 13} 5H${x + 13}`); B(c, x - 20, -46, 40, 14, 7, '#f0c552'); }); B(c, -66, -122, 58, 34, 4, '#aebac3'); L(c, k.INK, 4, 'M-37 -120V-92'); B(c, -60, -136, 46, 14, 4, '#8d99a6', 2.5); E(c, 40, -94, 30, 6, '#f5f1e8', 2); S(c, 'M18 -98Q20 -126 40 -126Q60 -126 62 -98Z', '#d8eef299', 2.5); O(c, 40, -129, 4, '#f0c552', 2); },
    c => { G(c, 54); S(c, 'M-48 0V-112Q-48 -166 0 -166Q48 -166 48 -112V0Z', '#a84a78'); S(c, 'M-36 -66V-110Q-36 -152 0 -152Q36 -152 36 -110V-66Z', '#f0c552', 2.5); S(c, 'M-25 -74V-108Q-25 -140 0 -140Q25 -140 25 -108V-74Z', '#4a3a66', 2); O(c, 0, -106, 17, '#2d2540', 2); k.oval(c, 0, -106, 6, 6, '#f08a7a'); B(c, -36, -60, 72, 18, 3, '#dfe7ec', 2); each([0, 1, 2, 3, 4], i => R(c, -28 + i * 12, -55, 8, 8, ['#e2737f', '#8fd0c0'][i % 2])); each([0, 1, 2, 3], i => L(c, ['#8fd0c0', '#f0c552'][i % 2], 6, `M${-27 + i * 18} -34V-8`)); },
    c => { G(c, 80); B(c, -84, -104, 168, 12, 5, '#c94a42'); each([-1, 1], s => { B(c, s * 62 - 20, -100, 40, 100, 6, '#c94a42'); each([0, 1], i => L(c, '#e98178', 4, `M${s * 62 - 8 + i * 16} -90V-40`)); B(c, s * 52 - 26, -36, 52, 36, 5, '#dc6a60'); }); L(c, k.INK, 14, 'M0 -50V-4M-14 0H14'); L(c, '#c3ccd4', 8, 'M0 -50V-4M-14 0H14'); B(c, -38, -60, 76, 11, 5, '#f5f1e8'); I(c, 'salt', -20, -73, 26); I(c, 'cheese', 12, -72, 28); },
  ],
  store: [
    c => { G(c, 88); shelf(c, 82, ['milk', 'soda', 'beans', 'broccoli', 'cheese', 'carton', 'roll', 'corn']); },
    c => { G(c, 68); B(c, -64, -132, 128, 132, 4, '#8fb6c4'); B(c, -56, -124, 54, 116, 2, '#d6ecf2', 2); B(c, 2, -124, 54, 116, 2, '#d6ecf2', 2); loo(c, -29, -14, .72); each([-100, -66, -32], y => { I(c, 'milk', 16, y, 28); I(c, 'carton', 42, y, 28); L(c, '#8fb6c4', 3, `M6 ${y + 15}H52`); }); L(c, '#ffffffaa', 5, 'M-46 -78L-20 -112M14 -50L44 -92'); B(c, -74, -164, 148, 30, 5, '#cf5148'); W(c, 'AISLE 2: REGRETS', 0, -148, 14, '#fff'); },
    c => { G(c, 84); B(c, -84, -56, 128, 56, 4, '#7fb071'); B(c, -84, -68, 128, 13, 4, '#4d5a5f'); each([[-66, 'bread'], [-36, 'broccoli'], [-8, 'milk']], ([x, n]) => I(c, k.has(n) ? n : 'cheese', x, -82, 32)); B(c, 44, -96, 40, 96, 4, '#9dbf92'); B(c, 48, -118, 32, 22, 3, '#4d5668', 2.5); W(c, '$2.22', 64, -106, 10, '#9df0a4'); L(c, k.INK, 6, 'M-76 -68V-142'); O(c, -76, -148, 15, '#f0c552'); W(c, '2', -76, -147, 18, '#8a3b34'); W(c, 'LANE CLOSED', -20, -28, 14, '#fff'); },
  ],
  sewer: [
    c => { O(c, 0, -84, 76, '#84937f', 4); O(c, 0, -84, 60, '#2c3a2d', 3); each([0, 1, 2, 3, 4, 5, 6, 7], i => k.oval(c, Math.cos(i * .785) * 68, -84 + Math.sin(i * .785) * 68, 4, 4, '#5f6d5b')); S(c, 'M-42 -52Q0 -64 42 -52L46 2Q20 14 -4 6Q-30 14 -46 2Z', '#93ab4a'); each([-24, -6, 14, 30], (x, i) => L(c, '#bcd076', 4, `M${x} ${-44 + i % 2 * 8}v30`)); },
    c => { G(c, 60); L(c, k.INK, 11, 'M-36 0V-118'); L(c, '#8a6a4a', 6, 'M-36 0V-118'); k.at(c, -30, -128, 1, () => { B(c, -44, -19, 88, 38, 4, '#cdb95a'); W(c, 'NO SWIM', 0, 1, 17, '#3a3328'); }, -.06); loo(c, 32, 0, 1.08, { body: '#c5ccab', seat: '#d6dcbf', edge: '#98a37e', water: '#8fa84a' }); },
    c => { G(c, 82); L(c, k.INK, 34, 'M-66 0V-98Q-66 -116 -46 -116H46Q66 -116 66 -98V0'); L(c, '#9c7b58', 27, 'M-66 0V-98Q-66 -116 -46 -116H46Q66 -116 66 -98V0'); L(c, '#b99670', 5, 'M-72 -4V-98Q-72 -122 -46 -122H44'); each([-66, 66], x => { B(c, x - 20, -52, 40, 13, 3, '#7c6147'); B(c, x - 20, -10, 40, 12, 3, '#7c6147'); }); L(c, k.INK, 9, 'M0 -116V-146'); O(c, 0, -152, 18, '#c0564c', 3); O(c, 0, -152, 8, '#8e9a86', 2.5); S(c, 'M-10 -102Q-8 -76 0 -70Q8 -76 10 -102Z', '#93ab4a', 2); },
  ],
  beach: [
    c => { G(c, 58); B(c, -48, -124, 96, 124, 4, '#dd8660'); each([0, 1, 2, 3], i => L(c, '#bf6b48', 2.5, `M${-36 + i * 24} -118V-4`)); S(c, 'M-62 -120L0 -164L62 -120Z', '#5fb0bd'); W(c, 'TOILET', 0, -133, 14, '#fff', k.INK); B(c, -32, -108, 64, 106, 3, '#41606d', 2.5); loo(c, 0, -6, 1); },
    c => { k.at(c, 24, 0, 1, () => { S(c, 'M-60 -12L36 -22L56 8L-44 18Z', '#7fc4d8', 2.5); L(c, '#fff', 7, 'M-28 -14L-10 14M6 -18L26 11'); }); L(c, k.INK, 9, 'M-22 2V-120'); L(c, '#d0a26a', 5, 'M-22 2V-120'); S(c, 'M-86 -84Q-76 -150 -22 -156Q32 -150 42 -84Q20 -98 0 -84Q-22 -98 -44 -84Q-66 -98 -86 -84Z', '#e26c7c'); each([-1, 1], s => S(c, `M${-22 + s * 43} ${-88}Q${-22 + s * 34} -138 -22 -156Q${-22 + s * 4} -120 ${-22 + s * 10} -90Q${-22 + s * 28} -96 ${-22 + s * 43} -88Z`, '#fbf4ea', 2)); O(c, -22, -158, 5, '#f0c552', 2); },
    c => { G(c, 66); L(c, k.INK, 13, 'M-54 0L-34 -96M54 0L34 -96M-46 -40H46M-48 -20L40 -76'); L(c, '#e9dcc0', 7, 'M-54 0L-34 -96M54 0L34 -96M-46 -40H46M-48 -20L40 -76'); B(c, -50, -104, 100, 13, 3, '#e9dcc0'); B(c, -36, -150, 72, 46, 4, '#d9655a'); S(c, 'M-52 -148L-36 -168H36L52 -148Z', '#fbf4ea'); W(c, 'ON BREAK', 0, -126, 13, '#fff'); O(c, 44, -78, 15, '#e07a50', 2.5); O(c, 44, -78, 7, '#efd9a0', 2); },
  ],
  pool: [
    c => { G(c, 76); each([0, 1], i => { L(c, k.INK, 11, `M${-60 + i * 30} 0V-128`); L(c, '#c3ccd4', 6, `M${-60 + i * 30} 0V-128`); }); each([0, 1, 2, 3, 4], i => { L(c, k.INK, 9, `M-60 ${-18 - i * 22}H-30`); L(c, '#dfe7ec', 4, `M-60 ${-18 - i * 22}H-30`); }); B(c, -74, -122, 160, 13, 5, '#f4f8fa'); L(c, '#6fc0d8', 5, 'M10 -115H78'); L(c, k.INK, 8, 'M-66 -122V-150H-14V-122'); L(c, '#c3ccd4', 4, 'M-66 -122V-150H-14V-122'); },
    c => { G(c, 76); S(c, 'M-82 -30L-66 -38L8 -30L62 -84L78 -76L22 -12H-78Z', '#6fc0d8'); each([0, 1, 2], i => L(c, '#eef8fa', 6, `M${-56 + i * 24} ${-34 + i * 3}L${-62 + i * 24} -14`)); each([-64, 12], x => B(c, x, -14, 9, 16, 2, '#dfe7ec', 2)); I(c, 'floaty', -28, -50, 46); I(c, 'soda', 58, -18, 40); },
    c => { G(c, 62); loo(c, 26, 0, 1.15); L(c, k.INK, 10, 'M-48 0V-100'); L(c, '#c3ccd4', 5, 'M-48 0V-100'); B(c, -84, -150, 112, 50, 5, '#fbfdfd'); W(c, 'NO NUMBER', -28, -134, 14, '#c4465c'); W(c, 'ONES', -28, -115, 16, '#c4465c'); },
  ],
  frozen: [
    c => { G(c, 60); B(c, -46, -122, 92, 122, 3, '#86684c'); each([0, 1, 2], i => L(c, '#6a5038', 2.5, `M${-24 + i * 24} -118V-4`)); B(c, -32, -104, 64, 104, 3, '#4a3a33', 2.5); loo(c, 0, -5, 1); S(c, 'M-62 -112Q-60 -150 0 -158Q60 -150 62 -112Q52 -104 46 -112L40 -94L33 -112L24 -98L16 -112L6 -90L-4 -112L-14 -99L-22 -112L-32 -92L-42 -112Q-54 -104 -62 -112Z', '#fafdff'); },
    c => { G(c, 76); pine(c, -46, -4, .86); pine(c, 44, -8, .98); pine(c, 2, 6, 1.18); },
    c => { G(c, 78); S(c, 'M-76 0Q-78 -104 0 -106Q78 -104 76 0Z', '#eaf5fa'); each([-26, -54, -80], (y, i) => L(c, '#a8c8d8', 3, `M${-73 + i * i * 6 + i * 2} ${y}Q0 ${y - 9} ${73 - i * i * 6 - i * 2} ${y}`)); each([[-44, 0], [44, 0], [-26, -33], [26, -33], [0, -60], [-52, -33], [52, -33]], ([x, y]) => L(c, '#a8c8d8', 3, `M${x} ${y - 3}v-25`)); S(c, 'M-32 2V-30Q-32 -62 0 -62Q32 -62 32 -30V2Z', '#d3e7f1'); S(c, 'M-20 2V-28Q-20 -48 0 -48Q20 -48 20 -28V2Z', '#46647a', 2.5); W(c, 'OCCUPIED', 0, -118, 14, '#3f6680', '#f4fafd'); },
  ],
  haunted: [
    c => { G(c, 82); each([-54, 54], x => S(c, `M${x - 12} -18Q${x - 16} 2 ${x - 4} 4H${x + 8}Q${x + 16} -4 ${x + 12} -18Z`, '#bfa05a', 2.5)); S(c, 'M-84 -76H84Q82 -12 46 -12H-46Q-82 -12 -84 -76Z', '#cfc9da'); each([[-52, 13], [-32, 17], [-8, 13], [14, 17], [38, 14], [58, 11]], ([x, r]) => O(c, x, -84, r, '#e9e6f2', 2)); B(c, -88, -84, 176, 13, 6, '#dedae8'); L(c, k.INK, 9, 'M70 -84V-112q0 -8 -14 -8v8'); L(c, '#bfa05a', 4.500, 'M70 -84V-112q0 -8 -14 -8v8'); },
    c => { G(c, 64); E(c, 0, -106, 50, 60, '#bfa05a', 3); E(c, 0, -106, 39, 49, '#7f87a8', 2.5); S(c, 'M-20 -70V-112Q-20 -136 0 -136Q20 -136 20 -112V-70L12 -78L4 -70L-4 -78L-12 -70Z', '#c8cde266', 0); each([-7, 7], x => k.oval(c, x, -112, 3.500, 6, '#3a3550')); B(c, -64, -50, 128, 13, 4, '#8a6a8f'); each([-52, 44], x => B(c, x, -38, 9, 38, 2, '#8a6a8f')); each([-46, 0, 46], x => { B(c, x - 6, -76, 12, 26, 3, '#ece6d6', 2); flame(c, x, -78, .5); }); },
    c => { G(c, 48); S(c, 'M-26 0L-42 -112L-20 -160H20L42 -112L26 0Z', '#7d5c48'); S(c, 'M-17 -12L-29 -110L-13 -146H13L29 -110L17 -12Z', '#94705a', 2.5); W(c, 'RIP', 0, -112, 19, '#e9dcc0', k.INK); loo(c, 0, -34, .5, { body: '#cfc9da', seat: '#dedae8', edge: '#9a93ad', water: '#9dc85f' }); },
  ],
  candy: [
    c => { G(c, 60); S(c, 'M-44 -96Q-58 -124 -34 -128Q-32 -150 -10 -144Q12 -156 30 -138Q56 -132 44 -96Z', '#fff8fc'); loo(c, 0, 0, 1.45, { body: '#f8a8cc', seat: '#fff', edge: '#f08fbc', water: '#c7a4f0', lever: '#9fe4f0' }); S(c, 'M-9 -142L9 -142L0 -172Z', '#f0c552', 2.5); },
    c => { G(c, 66); lolly(c, -44, 0, 56, 27, '#f08fbc'); lolly(c, 46, 0, 48, 24, '#8fcfee'); lolly(c, 2, 6, 88, 32, '#f3cf62'); },
    c => { G(c, 44); S(c, 'M-36 0L-26 -44H26L36 0Z', '#e2737f'); B(c, -30, -58, 60, 16, 5, '#f0c552', 2.5); O(c, 0, -102, 46, '#eef9fc', 3); c.save(); k.circle(c, 0, -102, 43); c.clip(); for (let i = 0; i < 26; i++) O(c, -38 + i % 7 * 12.500 + floor(i / 7) % 2 * 6, -64 - floor(i / 7) * 11, 7.500, ['#f08fbc', '#8fcfee', '#f3cf62', '#a8db82', '#c7a4f0'][(i * 3 + floor(i / 7)) % 5], 1.200); c.restore(); S(c, 'M-20 -146Q0 -166 20 -146Z', '#e2737f', 2.5); B(c, -10, -30, 20, 16, 4, '#8f4150', 2); },
  ],
  craps: [
    c => { G(c, 78); chips(c, -48, -2, 9, '#cc4a62'); chips(c, 48, -2, 6, '#4f83c4'); chips(c, 0, 6, 12, '#3d3448'); },
    c => { G(c, 60); B(c, -58, -20, 116, 22, 5, '#7b4630'); R(c, -54, -18, 108, 6, '#a8684a'); loo(c, 0, -20, 1.5, { body: '#b8465a', seat: '#f0c552', edge: '#8a3044' }); },
    c => { G(c, 84); each([-58, 58], x => S(c, `M${x - 11} -52L${x - 7} 2H${x + 7}L${x + 11} -52Z`, '#7b4630')); B(c, -86, -98, 172, 50, 24, '#8f5638', 4); B(c, -74, -90, 148, 34, 15, '#2f9c6c', 2.5); L(c, '#ffffff99', 2.5, 'M-58 -73H58M-20 -87V-59M20 -87V-59'); W(c, 'BUTT 6', -41, -80, 9, '#fff'); k.die(c, 34, -70, 17, 5, '#e2737f', '#fff', .2); k.die(c, 54, -76, 17, 2, '#e2737f', '#fff', -.3); L(c, k.INK, 5, 'M0 -176V-156'); S(c, 'M-46 -130Q-38 -158 0 -158Q38 -158 46 -130Z', '#4aa878'); },
  ],
  space: [
    c => { G(c, 78); S(c, 'M-78 0L-66 -58H66L78 0Z', '#5d7488'); S(c, 'M-68 -56L-56 -92H56L68 -56Z', '#8aa2b6'); each([-38, 0, 38], (x, i) => B(c, x - 14, -84, 28, 18, 3, ['#e2737f', '#f0c552', '#8fe0a4'][i], 2)); B(c, -48, -154, 96, 54, 7, '#4d6377'); B(c, -40, -146, 80, 38, 4, '#1f2f55', 2); O(c, 8, -126, 11, '#e0a060', 1.500); c.beginPath(); c.ellipse(8, -126, 19, 5, -.3, 0, 7); c.strokeStyle = '#f0d9a0'; c.lineWidth = 2.5; c.stroke(); each([[-28, -138], [-18, -118], [30, -140], [-34, -124]], ([x, y]) => k.oval(c, x, y, 1.600, 1.600, '#fff')); each([-44, -22, 0, 22, 44], (x, i) => k.oval(c, x, -28, 6, 6, i % 2 ? '#8fe0a4' : '#b9cad8')); },
    c => { G(c, 54); S(c, 'M-46 0L-34 -24H34L46 0Z', '#5d7488'); S(c, 'M-40 -22V-104Q-36 -152 0 -166Q36 -152 40 -104V-22Z', '#dbe5ec'); S(c, 'M-29 -126Q-18 -150 0 -159Q18 -150 29 -126Z', '#e2737f', 2); O(c, 0, -94, 25, '#8aa2b6', 3); O(c, 0, -94, 18, '#2b4568', 2); L(c, '#bfe6f0', 4, 'M-10 -96Q-8 -104 -1 -106'); W(c, 'POD 2', 0, -50, 15, '#3f5568'); L(c, '#8aa2b6', 3, 'M-36 -36H36'); },
    c => { G(c, 60); B(c, -58, -14, 116, 16, 5, '#5d7488'); each([-40, -20, 0, 20, 40], x => k.oval(c, x, -6, 4, 4, '#7ae9df')); S(c, 'M-44 -16L-54 -150H54L44 -16Z', '#7ae9df33', 2.5); loo(c, 0, -40, 1.05, { water: '#8fe0a4' }); B(c, -60, -164, 120, 16, 7, '#8aa2b6'); },
  ],
  web: [
    c => { win(c, -82, -128, 164, 112, 'Alert', '#c24a66'); k.at(c, -53, -38, .66, () => loo(c, 0, 0, 1)); W(c, 'You have (1)', 27, -88, 13, '#2b3450'); W(c, 'new bathroom', 27, -71, 13, '#2b3450'); B(c, -8, -52, 72, 25, 5, '#c3cad8', 2); W(c, 'Oh no', 28, -39, 14, '#2b3450'); },
    c => { G(c, 48); B(c, -46, -160, 92, 160, 5, '#40527a'); each([0, 1, 2, 3, 4], i => { B(c, -37, -150 + i * 28, 74, 21, 3, '#233259', 2); each([0, 1, 2], q => k.oval(c, -27 + q * 11, -139.500 + i * 28, 3.200, 3.200, ['#7dff9a', '#f0c552', '#e2737f'][(i * 2 + q) % 3])); L(c, '#5f78a8', 3, `M8 ${-143 + i * 28}H30M8 ${-136 + i * 28}H30`); }); W(c, 'BUTTSERVER', 0, -5, 9, '#c5d4f0'); },
    c => { G(c, 70); B(c, -14, -34, 28, 26, 2, '#9fb0cc'); B(c, -40, -12, 80, 13, 5, '#b9c8e0'); B(c, -78, -148, 156, 116, 9, '#b9c8e0'); B(c, -68, -138, 136, 92, 4, '#0f1f47', 2.5); W(c, '404', 0, -106, 36, '#7dff9a'); W(c, 'PAPER NOT FOUND', 0, -72, 13, '#7dff9a'); k.oval(c, 60, -39, 3.500, 3.500, '#7dff9a'); },
  ],
  hell: [
    c => { G(c, 60); k.at(c, 0, 0, 1.3, () => { S(c, 'M-26 -78Q-38 -108 -24 -118Q-12 -104 -12 -80Z', '#d8c4b4', 2.5); S(c, 'M26 -78Q38 -108 24 -118Q12 -104 12 -80Z', '#d8c4b4', 2.5); }); loo(c, 0, 0, 1.45, { body: '#57303c', seat: '#b04a50', edge: '#3d1f2a', water: '#f08a34', lever: '#57303c' }); each([-13, 13], x => { k.oval(c, x, -94, 7, 5, '#f3cf62'); k.oval(c, x, -94, 2.500, 4, '#2b2033'); }); flame(c, 0, -46, .7); },
    c => { G(c, 76); each([-50, 50], x => { B(c, x - 19, -92, 38, 92, 3, '#7a626a'); each([-66, -40, -16], (y, i) => L(c, '#5d484f', 2.5, `M${x - 17} ${y}H${x + 17}M${x + (i % 2 ? 7 : -5)} ${y}v22`)); B(c, x - 26, -106, 52, 15, 3, '#8f767e'); flame(c, x, -108, 1.25); }); I(c, 'skull', -50, -76, 30); I(c, 'skull', 50, -76, 30); },
    c => { G(c, 66); each([-34, 0, 34], (x, i) => flame(c, x, 2, i === 1 ? .9 : .7)); each([-50, 50], x => B(c, x - 7, -24, 14, 24, 2, '#3d2a33')); S(c, 'M-62 -96Q-84 -18 0 -14Q84 -18 62 -96Z', '#4d3843'); E(c, 0, -98, 68, 17, '#6a505c', 3); E(c, 0, -98, 56, 11, '#c0562f', 2); each([[-26, 9], [4, 12], [30, 8]], ([x, r]) => O(c, x, -102, r, '#e0853f', 2)); W(c, 'CHILI', 0, -52, 21, '#f0c552', '#2b2033'); I(c, 'chili', 40, -126, 38); },
  ],
};

export function scenery(kit) {
  const kept = new Map(), mine = { ...kit, ...tools(kit) };
  /** One piece, painted the first time it comes into view. */
  const piece = (stage, n) => { const id = stage.id + n; if (!kept.has(id)) { const el = document.createElement('canvas'); el.width = 400; el.height = 420; const c = el.getContext('2d', { willReadFrequently: true }); c.scale(2, 2); c.translate(100, 185); c.lineCap = c.lineJoin = 'round'; k = mine; PIECES[stage.id][n](c); kept.set(id, soften(el, stage.line, .5, .1)); } return kept.get(id); };
  const draw = (c, stage, { ox, oy, vx, vy }) => { if (!PIECES[stage.id]) return; const next = [0, 1, 2].find(n => !kept.has(stage.id + n)); if (next !== undefined) piece(stage, next); /* one a frame, so they are ready before you walk into one */ for (let i = floor((ox - vx) / CELL) - 1; i <= (ox + vx) / CELL + 1; i++) for (let j = floor((oy - vy) / CELL) - 1; j <= (oy + vy) / CELL + 1; j++) { const s = sceneryIn(stage, i, j); if (s && abs(s.x - ox) < vx + 100 && s.y > oy - vy - 30 && s.y < oy + vy + 190) c.drawImage(piece(stage, s.n), s.x - 100, s.y - 185, 200, 210); } };
  return { draw, piece };
}
