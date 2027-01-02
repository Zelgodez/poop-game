// The rooms behind the menus: every page has its own. A room is painted once for the size of the window and kept; the air
// in it (dust in the light, blinking bulbs, leaves that stir) is a thin layer drawn over it while the page is open.
// A room is 720 high on a wide screen. On a phone held upright it is 390 wide.
import * as P from './run-paint.mjs';
const { INK, TAU, mix, lin, rad, rect, round, disc, poly, line, fill, solid, at, soft, glow, shadow, wall, skirt, deck, reflect, beams, patch, shade, grain, leaf, strand, ivy, fronds, potted, flask, jar, pump, bench, cart, pipe, memo, pane, pedestal, grainy, plank, curtain, lamp } = P, { sin, cos, min, max, floor, PI } = Math;

const TILE = ['#3f8b95', '#1d5864'], FLOOR = ['#2f7c88', '#0c3540'];
/** Dark at the right, where the words are, with a soft edge. */
const panel = (g, W, H, x, w = 190) => { g.fillStyle = lin(g, x - w, 0, x, 0, 'rgba(4,38,48,0)', 'rgba(4,38,48,.97)'); g.fillRect(x - w, 0, w + 1, H); rect(g, x, 0, W - x, H, lin(g, 0, 0, 0, H, '#052a35', '#042029')); };
/** What stands on a shelf: bottles and jars, drawn small. */
const shelf = (g, x, y, w, k = 1, seed = 1) => { for (let i = 0, X = x + 14 * k; X < x + w - 20 * k; i++) { const q = mix(seed + i * 3); q > .6 ? jar(g, X + 12 * k, y, .62 * k, ['#7cd3dc', '#f0b45a', '#e88aa8'][i % 3]) : q > .25 ? flask(g, X + 15 * k, y, .42 * k, ...[['#ff6fa8', '#c93a79'], ['#4fd0e6', '#1f8fb4'], ['#a8e05c', '#5f9a2f']][i % 3], .6, seed + i) : pump(g, X + 10 * k, y, .56 * k); X += (34 + mix(seed * 2 + i) * 16) * k; } solid(g, round(x, y, w, 13 * k, 3), lin(g, 0, y, 0, y + 13 * k, '#a5b2c0', '#566378'), 3.2); for (const s of [.12, .88]) line(g, `M${x + w * s} ${y + 13 * k}v${15 * k}`, INK, 6 * k); };
/** A metal locker. open: how far its door stands open. */
const locker = (g, x, y, w, h, tone = ['#3f808c', '#1f4f5e'], badge = '') => { solid(g, round(x, y, w, h, 5), lin(g, x, 0, x + w, 0, tone[0], tone[1]), 4, () => { rect(g, x + w - 10, y, 10, h, '#00121e38'); rect(g, x + 4, y + 4, 5, h, '#ffffff24'); }); line(g, round(x + 10, y + 12, w - 20, h - 26, 4), '#0d313c88', 2.6); for (let i = 0; i < 5; i++) { line(g, `M${x + w * .28} ${y + 34 + i * 11}H${x + w * .72}`, INK, 5); line(g, `M${x + w * .28} ${y + 36.500 + i * 11}H${x + w * .72}`, '#ffffff2e', 1.6); } solid(g, round(x + w * .74, y + h * .47, 9, 34, 3), lin(g, 0, y + h * .47, 0, y + h * .47 + 34, '#e6c987', '#9c7238'), 2.8); if (badge) { solid(g, round(x + w * .34, y + 100, w * .32, 18, 3), '#e9e2cf', 2.4); g.fillStyle = INK; g.font = '800 13px Rubik,system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(badge, x + w * .5, y + 114); } };
const books = (g, x, y, w, h, seed = 1, tones = ['#7a2f35', '#2f5f6b', '#a8692f', '#4b6a38', '#5b3d6b', '#c29a53', '#34495f']) => { let X = x + 3, i = 0; while (X < x + w - 9) { const q = mix(seed + i * 1.7), bw = min(x + w - X - 2, 9 + q * 13), bh = h * (.7 + mix(seed * 3 + i) * .27), f = tones[floor(mix(seed * 5 + i * 2) * tones.length)], lean = mix(i * 9 + seed) > .9 ? .12 : 0; at(g, X, y + h, 1, () => { solid(g, round(0, -bh, bw, bh, 2), lin(g, 0, 0, bw, 0, f, f), 2.4, () => { rect(g, bw * .62, -bh, bw, bh, '#0000002e'); rect(g, 2, -bh, 2, bh, '#ffffff33'); rect(g, 0, -bh * .84, bw, 3, '#f0d9a277'); rect(g, 0, -bh * .18, bw, 3, '#f0d9a277'); }); }, lean); X += bw + (mix(i * 4 + seed) > .93 ? 12 : 0); i++; } };
/** Thin spines, packed tight: records. */
const vinyls = (g, x, y, w, h, seed = 1) => { for (let i = 0, X = x + 2; X < x + w - 4; i++) { const bw = 4 + mix(seed + i) * 5, f = ['#a84a3e', '#d9b777', '#3e6f7c', '#e3d6bd', '#6a4a7a', '#83914d', '#c97f45', '#39485e'][floor(mix(seed * 7 + i * 3) * 8)]; rect(g, X, y + 3 + mix(i * 5) * 5, bw, h, f); rect(g, X + bw - 1.6, y + 2, 1.8, h, '#1c1826b0'); X += bw; } };
/** A wooden cupboard of shelves. fill_(x, y, w, h, n) puts things on them. */
const rack = (g, x, y, w, h, rows, fill_, tone = ['#7a4634', '#43242a']) => { solid(g, round(x, y, w, h, 5), lin(g, x, 0, x + w, 0, tone[0], tone[1]), 4.4); const t = 13, rh = (h - t) / rows; for (let i = 0; i < rows; i++) { const Y = y + t + i * rh, H = rh - t; rect(g, x + t, Y, w - t * 2, H, lin(g, 0, Y, 0, Y + H, '#150d1b', '#2b1a24')); g.save(); g.beginPath(); g.rect(x + t, Y, w - t * 2, H); g.clip(); fill_(x + t, Y, w - t * 2, H, i); g.fillStyle = lin(g, 0, Y, 0, Y + H * .5, '#0a0612aa', '#0a061200'); g.fillRect(x, Y, w, H * .5); g.restore(); line(g, `M${x + t} ${Y}V${Y + H}H${x + w - t}V${Y}Z`, INK, 3); rect(g, x + t, Y + H + 2, w - t * 2, 2.4, '#ffcf9a44'); } };
/** Warm light on a dark wall. */
const warm = (g, W, H, x, y, r, a = .5) => glow(g, x, y, r, '#ffbf66', a);
const gauge = (g, x, y, r, v = .3) => { solid(g, disc(x, y, r), lin(g, x - r, 0, x + r, 0, '#d1b06a', '#8a6232'), 3.6); solid(g, disc(x, y, r * .78), '#f6efd9', 2.6); for (let i = 0; i <= 6; i++) { const a = PI * .8 + i / 6 * PI * 1.4; line(g, `M${x + cos(a) * r * .6} ${y + sin(a) * r * .6}L${x + cos(a) * r * .72} ${y + sin(a) * r * .72}`, i > 4 ? '#d5483f' : INK, 2.4); } const a = PI * .8 + v * PI * 1.4; line(g, `M${x} ${y}L${x + cos(a) * r * .55} ${y + sin(a) * r * .55}`, '#d5483f', 3); fill(g, disc(x, y, r * .1), INK); };
const wheel = (g, x, y, r, f = '#c8453f') => { for (let i = 0; i < 3; i++) { const a = i * PI / 3 + .3; line(g, `M${x - cos(a) * r} ${y - sin(a) * r}L${x + cos(a) * r} ${y + sin(a) * r}`, INK, r * .28); line(g, `M${x - cos(a) * r} ${y - sin(a) * r}L${x + cos(a) * r} ${y + sin(a) * r}`, f, r * .13); } line(g, disc(x, y, r), INK, r * .34); line(g, disc(x, y, r), f, r * .18); line(g, disc(x, y - 1, r), '#ffffff3b', r * .05); solid(g, disc(x, y, r * .24), '#e0c58a', 3); };

// Each room: paint(g, W, H, tall, at) and, if it has any, dust: where its light falls, as [x, y, w, h] in parts of the window.
// spot: where on the page somebody stands, when the page says so: { x, y, r }, y being the floor under them.
const HALL = {
  /** A tiled corridor with daylight from above, for pages that are mostly pictures. */
  paint(g, W, H, tall, spot, o = {}) {
    const y = tall ? H * .78 : 590; wall(g, 0, 0, W, y, tall ? 46 : 64, '#2f7884', '#124653', { seed: 3 }); beams(g, W, H, tall ? [[W * .5, 60], [W * .78, 90]] : [[W * .42, 70], [W * .53, 130, .8], [W * .7, 60]], -20, H * .98, tall ? -230 : -430, undefined, .42); skirt(g, W, y); deck(g, W, H, y, ...FLOOR, { step: tall ? 90 : 170, rows: tall ? 5 : 3, far: tall ? 1.2 : 2.3 });
    pipe(g, tall ? [[W + 20, 26], [W - 60, 26], [W - 60, -20]] : [[W * .4, -20], [W * .4, 40], [W * .62, 40], [W * .62, -20]], tall ? 15 : 24, { joints: tall ? [] : [[0, .45], [1, .55]] }); if (tall) ivy(g, W - 74, 6, [66, 104, 48], 5, 12); else ivy(g, W * .53, 12, [70, 122, 96, 50], 5, 17);
    patch(g, W, H, [[[W * .1, H * .9], [W * .42, H * .84], [W * .55, H], [W * .15, H]]], '#ffe2a0', .5); reflect(g, W, H, y, H - y, .5); shade(g, W, H, { left: .78, lw: W * .5, bottom: .5, bh: H * .4, right: .5, rw: W * .4, top: .35, th: H * .2 });
    if (!tall) { fronds(g, -6, H + 20, 1, 1, true); fronds(g, W + 10, H + 24, 1.1, -1, true); } grain(g, W, H);
  }, dust: [.2, 0, .6, .9],
};
export const ROOMS = {
  butts: {
    paint(g, W, H, tall, spot) {
      if (tall) { // A dark lab with one lamp on.
        const s = spot || { x: W / 2, y: 300, r: 104 }, y = s.y - 34, t = max(56, s.y - 250); wall(g, 0, 0, W, H, 46, '#1f5e69', '#0c3743', { seed: 4 }); rect(g, 0, y, W, H - y, lin(g, 0, y, 0, y + 190, '#15505c', '#062731')); line(g, `M0 ${y}H${W}`, '#062731', 3);
        bench(g, -40, y + 8, 176, 92); flask(g, 34, y - 82, .62, '#ff6fa8', '#c93a79', .55, 2); flask(g, 82, y - 82, .56, '#4fd0e6', '#1f8fb4', .6, 3); pipe(g, [[W + 20, t + 24], [W - 66, t + 24], [W - 66, y + 4]], 15); solid(g, round(W - 74, y - 128, 110, 140, 14), lin(g, W - 74, 0, W, 0, '#5d7f92', '#2c4b5d'), 4); gauge(g, W - 46, y - 96, 15, .3); gauge(g, W - 12, y - 96, 13, .7); solid(g, round(W - 58, y - 62, 15, 15, 3), '#ff8f5c', 2.6); solid(g, round(W - 36, y - 62, 15, 15, 3), '#ffd23f', 2.6); line(g, `M${W - 60} ${y - 26}H${W}M${W - 60} ${y - 14}H${W}`, '#173848', 4);
        rect(g, 0, 0, W, H, '#05263180'); g.save(); g.globalCompositeOperation = 'screen'; soft(g, W, H, 5, c => fill(c, poly([s.x - 46, t], [s.x + 46, t], [s.x + s.r * 1.5, s.y + 12], [s.x - s.r * 1.5, s.y + 12]), lin(c, 0, t, 0, s.y + 12, '#fff3c6', '#ffe9b022')), 'source-over', .5); g.restore();
        glow(g, s.x, s.y, s.r * 1.9, '#ffdf9a', .5); pedestal(g, s.x, s.y, s.r * 1.16, { metal: ['#dfe3e6', '#b9c3cb', '#98a5b1', '#b6c0c9', '#7d8b99'] }); solid(g, `M${s.x - 50} ${t - 18}H${s.x + 50}L${s.x + 56} ${t}H${s.x - 56}Z`, lin(g, s.x - 50, 0, s.x + 50, 0, '#566179', '#2e3850'), 3.6); solid(g, disc(s.x, t, 56, 9), '#fff2bd', 3); glow(g, s.x, t + 6, 90, '#ffe6a0', .7);
        g.fillStyle = lin(g, 0, s.y + 20, 0, s.y + 120, '#05263100', '#052631f2'); g.fillRect(0, s.y + 20, W, 102); rect(g, 0, s.y + 121, W, H, '#052631f2'); shade(g, W, H, { top: .7, th: 90 }); grain(g, W, H); return;
      }
      const y = 356, right = W - 440, s = spot || { x: 440, y: 400, r: 190 }; wall(g, 0, 0, W, y, 62, ...TILE, { seed: 2 }); beams(g, W, H, [[right - 120, 30], [right - 78, 100], [right + 34, 40]], 40, 560, -430, undefined, .62); skirt(g, W, y, '#1c5f6b', 24); deck(g, W, 720, y, ...FLOOR, { step: 130, rows: 6, far: 1.1, vx: s.x });
      pipe(g, [[-20, 172], [44, 172], [44, 40], [44, -20]], 44, { r: 54, joints: [[0, .3], [1, .55]] }); pipe(g, [[330, -20], [330, 46], [560, 46], [620, 46]], 24, { joints: [[0, .2], [1, .22]] }); memo(g, 402, 122, .86, -.04); pane(g, right - 142, 34, 170, 118, 4, 2, { lean: 34, sky: ['#fffbe6', '#ffeeb8', '#ffdc97'] }); ivy(g, 512, 8, [60, 104, 130, 62], 7, 18);
      bench(g, -60, 372, 312, 128); flask(g, 105, 245, 1, '#ff6fa8', '#c93a79', .5, 2); flask(g, 186, 245, .92, '#4fd0e6', '#1f8fb4', .55, 5); cart(g, right - 196, 366, .86);
      reflect(g, W, H, y, 250, .6); patch(g, W, H, [[[s.x + 60, 420], [s.x + 320, 388], [s.x + 360, 420], [s.x + 90, 470]], [[s.x - 300, 470], [s.x - 40, 440], [s.x, 500], [s.x - 280, 540]]], undefined, .5); glow(g, s.x, s.y - 90, 330, '#ffe3a0', .34); pedestal(g, s.x, s.y, s.r * 1.2);
      soft(g, W, H, 10, c => fill(c, poly([s.x - s.r * .9, s.y], [s.x + s.r * .9, s.y], [s.x + s.r * 1.1, 90], [s.x - s.r * 1.1, 90]), lin(c, 0, s.y, 0, 90, '#ffdf96', '#ffdf9600')), 'screen', .3);
      panel(g, W, H, right + 26); shade(g, W - 540, H, { top: .5, th: 120, left: .4, lw: 340 }); const b = 512; rect(g, 0, b, W, H - b, lin(g, 0, b, 0, H, '#0a3d49', '#062a34')); rect(g, 0, b, W, 2.4, '#3f8792'); grain(g, W, H);
    }, dust: [.1, .05, .55, .6],
  },
  stages: HALL,
  setup: { paint(g, W, H, tall, spot) { HALL.paint(g, W, H, tall, spot); if (tall) rect(g, 0, 0, W, H, '#05263199'); }, dust: [.2, 0, .6, .9] },
  more: {
    /** The corridor behind the scenes: doors, and a light over each of them. */
    paint(g, W, H, tall) {
      const y = tall ? H * .84 : 588; wall(g, 0, 0, W, y, tall ? 46 : 64, '#2b6f7c', '#0f414e', { seed: 9 }); skirt(g, W, y); deck(g, W, H, y, ...FLOOR, { step: tall ? 90 : 170, rows: 3, far: 2.2 }); if (!tall) { for (const x of [W - 250, W - 92]) { locker(g, x, 196, 128, y - 200, ['#4b8d96', '#215260'], x < W - 200 ? '12' : '13'); } potted(g, W - 320, y + 54, 1.05); lamp(g, W - 180, 0, .95, 64); pipe(g, [[-20, 34], [W * .3, 34], [W * .3, -20]], 26, { joints: [[0, .5]] }); ivy(g, W * .3 - 30, 30, [44, 88, 60], 4, 15); } else { lamp(g, W - 62, 0, .66, 40); ivy(g, 6, 4, [60, 30, 84], 4, 12); }
      reflect(g, W, H, y, H - y, .3); shade(g, W, H, { left: .84, lw: W * .6, bottom: .5, top: .3, th: 160 }); grain(g, W, H);
    }, dust: [.55, .1, .4, .8],
  },
  looks: {
    paint(g, W, H, tall, spot) {
      const s = spot || (tall ? { x: W / 2, y: 330, r: 100 } : { x: 300, y: 530, r: 150 }), k = tall ? .62 : 1, edge = tall ? W : max(620, s.x * 2 + 20), top = tall ? 46 : 74; wall(g, 0, 0, W, H, tall ? 46 : 62, '#1d5b66', '#0c3a46', { seed: 6 }); rect(g, 0, 0, edge, s.y, lin(g, 0, 0, 0, s.y, '#3a1a2e', '#5c2a36')); for (let i = 0; i < edge; i += 46 * k) rect(g, i, 0, 20 * k, s.y, '#ffffff09');
      warm(g, W, H, s.x, s.y - 200 * k, 420 * k, .55); const mw = s.r * 1.34, mh = min(s.y - top, mw * 1.72), mx = s.x, arch = (q, d = 0) => { const a = mw - q; return `M${mx - a} ${s.y - d}V${s.y - mh + mw}C${mx - a} ${s.y - mh + mw - a * 1.33} ${mx + a} ${s.y - mh + mw - a * 1.33} ${mx + a} ${s.y - mh + mw}V${s.y - d}Z`; };
      curtain(g, -30, -10, s.x - mw * .74, s.y + 30, 1); curtain(g, s.x + mw * .82, -10, edge - s.x - mw * .82 + (tall ? 30 : 6), s.y + 30, -1);
      solid(g, arch(0), lin(g, mx - mw, 0, mx + mw, 0, '#f0bf62', '#d79a45', '#a8692f'), 5, () => line(g, arch(7), '#ffe9ae88', 4)); solid(g, arch(34 * k), lin(g, mx - mw, s.y - mh, mx + mw, s.y, '#bfe2ea', '#7fb9cb', '#a9d5de', '#5f9bb1'), 4.4, () => { for (const [a, b] of [[-.62, .2], [-.3, .09], [.34, .14]]) fill(g, poly([mx + a * mw, s.y], [mx + (a + b) * mw, s.y], [mx + (a + b + .62) * mw, s.y - mh], [mx + (a + .62) * mw, s.y - mh]), '#ffffff30'); });
      const n = 11, run = s.y - 24 * k - (s.y - mh + mw); for (const [x, y] of bulbs(mx, s.y, mw, mh, k)) { glow(g, x, y, 52 * k, '#ffd985', .75); solid(g, disc(x, y, 13.500 * k), rad(g, x - 2, y - 3, 14 * k, '#ffffff', '#fff3c4', '#ffd873'), 2.8 * max(.8, k)); }
      const d = tall ? 32 : 44, L = tall ? -10 : 10, D = (tall ? W + 20 : edge - 24) - L; if (!tall) solid(g, round(L + 20, s.y + 8, D - 40, H - s.y + 20, 6), lin(g, 0, s.y, 0, H, '#5b2f35', '#2b1622'), 4.4, () => grainy(g, L, s.y, D, 200, 4, 8)); solid(g, round(L, s.y - 10, D, d, 8), lin(g, 0, s.y - 10, 0, s.y + d, '#d08a55', '#a2603d', '#6b3830'), 4.6, () => { rect(g, L, s.y - 10, D, 7, '#ffdca64d'); grainy(g, L, s.y, D, d, 9, 3); });
      if (!tall) { const x = L + D - 214; solid(g, round(x, s.y + 52, 170, 66, 6), lin(g, 0, s.y + 50, 0, s.y + 120, '#774044', '#4a2630'), 3.6); line(g, `M${x + 62} ${s.y + 82}q23 16 46 0`, INK, 10); line(g, `M${x + 62} ${s.y + 82}q23 16 46 0`, '#e3b251', 5); solid(g, round(x, s.y + 128, 170, 90, 6), lin(g, 0, s.y + 128, 0, s.y + 200, '#6b383e', '#40202a'), 3.6); line(g, `M${x + 62} ${s.y + 160}q23 16 46 0`, INK, 10); line(g, `M${x + 62} ${s.y + 160}q23 16 46 0`, '#e3b251', 5); }
      const q = s.y - 2; potted(g, max(30 * k, mx - mw - 92 * k), q + 4, .98 * k, '#c9744f'); at(g, mx + mw + 46 * k, q, k, () => { shadow(g, 10, 0, 70, 9, .4); solid(g, round(-26, -48, 50, 48, 7), lin(g, -26, 0, 24, 0, '#ffd3df', '#f08fae', '#b9567c'), 3.4); line(g, 'M-16 -38V-10', '#ffffffaa', 4); solid(g, round(-9, -62, 16, 15, 3), '#e9c067', 3); solid(g, disc(-1, -68, 9, 8), '#f4dc98', 3); solid(g, round(32, -84, 34, 84, 6), lin(g, 32, 0, 66, 0, '#f6ead8', '#c9a7ad', '#8b6077'), 3.4); line(g, 'M40 -72V-14', '#ffffffaa', 4); solid(g, round(38, -104, 22, 22, 4), '#40283a', 3); }); at(g, mx - mw - 20 * k, q, k * .9, () => { solid(g, 'M-56 -6Q-58 -22 -40 -22H12Q24 -22 24 -12Q40 -14 58 -11Q64 -6 58 -2Q34 2 -40 0Q-54 0 -56 -6Z', lin(g, 0, -22, 0, 0, '#a8613d', '#633329'), 3.2); for (let i = 0; i < 9; i++) line(g, `M${-46 + i * 7.5} -22V-33`, INK, 4); });
      if (tall) { g.fillStyle = lin(g, 0, s.y + d - 8, 0, s.y + d + 70, '#3a1d28', '#06272f'); g.fillRect(0, s.y + d - 8, W, H); } else { panel(g, W, H, edge + 46, 120); } shade(g, W, H, { top: .62, th: tall ? 90 : 120 }); grain(g, W, H);
    }, dust: [.05, .05, .45, .7], live(c, W, H, t, tall, s) { if (!s) return; const k = tall ? .62 : 1, mw = s.r * 1.34, mh = min(s.y - (tall ? 46 : 74), mw * 1.72); bulbs(s.x, s.y, mw, mh, k).forEach(([x, y], i) => { const a = .16 + .16 * sin(t * 2.2 + i * 1.3); glow(c, x, y, 44 * k, '#ffe9a8', a, 'source-over'); }); },
  },
  shop: {
    paint(g, W, H, tall, spot) {
      const y = tall ? H * .8 : 596; wall(g, 0, 0, W, y, tall ? 46 : 62, '#1f616d', '#0f434f', { seed: 12 }); if (!tall) { beams(g, W, H, [[W * .72, 90], [W * .82, 60]], -10, 700, -330, undefined, .4); for (let i = 0; i < 3; i++) locker(g, -34 + i * 0, 120, 1, 1); locker(g, -46, 118, 122, y - 118, ['#3b7c88', '#1b4b59'], '7'); for (const i of [0, 1, 2]) locker(g, W - 196 + i * 96, 66, 98, y - 66, ['#4a909a', '#225866'], String(21 + i)); } else { locker(g, W - 58, 90, 88, y - 90, ['#2f6f7a', '#17444f']); locker(g, -50, 90, 84, y - 90, ['#2f6f7a', '#17444f']); }
      skirt(g, W, y, '#185561', 20); deck(g, W, H, y, '#2b7380', '#0b303b', { step: tall ? 90 : 170, rows: 3, far: 2.2 });
      if (!tall) { lamp(g, 92, 0, .96, 76); 
        const s = spot || { x: W - 300, y: 520, r: 150 }, bw = s.r * 2.3, x0 = s.x - bw / 2; shadow(g, s.x, 676, bw * .58, 20, .55); at(g, s.x + 6, 664, .78, () => { shadow(g, 0, 2, 118, 14, .5); line(g, 'M-44 -78Q-40 -140 0 -140Q40 -140 44 -78', INK, 15); line(g, 'M-44 -78Q-40 -140 0 -140Q40 -140 44 -78', '#4a556c', 8); solid(g, 'M-104 -66Q-98 -92 -70 -92H70Q98 -92 104 -66L108 -12Q106 0 92 0H-92Q-106 0 -108 -12Z', lin(g, 0, -92, 0, 0, '#67738c', '#39445b', '#222b3f'), 4, () => { rect(g, -62, -92, 16, 100, '#c9893f'); rect(g, 46, -92, 16, 100, '#c9893f'); rect(g, -110, -92, 220, 9, '#ffffff22'); }); line(g, 'M-92 -76H92', INK, 4); solid(g, round(-26, -56, 52, 30, 5), '#2b3550', 3); }); for (const u of [.14, .84]) { const X = x0 + bw * u; solid(g, poly([X - 12, s.y + 42], [X + 16, s.y + 42], [X + 34, 668], [X + 8, 668]), lin(g, X, 0, X + 30, 0, '#a3aebf', '#59647a'), 3.8); solid(g, poly([X - 12, s.y + 42], [X + 16, s.y + 42], [X - 20, 668], [X - 46, 668]), lin(g, X - 40, 0, X, 0, '#c3ccd8', '#6f7b91'), 3.8); solid(g, round(X - 56, 660, 100, 18, 6), '#4c566c', 3.6); } solid(g, round(x0 + 10, s.y + 32, bw - 20, 24, 5), lin(g, 0, s.y + 32, 0, s.y + 56, '#8d99ad', '#4c576e'), 3.8); for (let i = 1; i < 6; i++) fill(g, disc(x0 + bw * i / 6, s.y + 44, 4), INK); solid(g, `M${x0 + 8} ${s.y - 14}H${x0 + bw - 8}Q${x0 + bw + 12} ${s.y - 10} ${x0 + bw + 12} ${s.y + 12}Q${x0 + bw + 12} ${s.y + 36} ${x0 + bw - 8} ${s.y + 36}H${x0 + 8}Q${x0 - 12} ${s.y + 36} ${x0 - 12} ${s.y + 12}Q${x0 - 12} ${s.y - 10} ${x0 + 8} ${s.y - 14}Z`, lin(g, 0, s.y - 14, 0, s.y + 36, '#d9574f', '#a8323f', '#6b1c32'), 4.6, () => { rect(g, x0 - 20, s.y - 14, bw + 40, 10, '#ff9a8655'); line(g, `M${x0 - 10} ${s.y + 14}H${x0 + bw + 10}`, '#5a1428', 2.4); });
        const tx = x0 + bw * .8; solid(g, `M${tx} ${s.y - 20}Q${tx + 40} ${s.y - 30} ${tx + 82} ${s.y - 18}L${tx + 92} ${s.y + 92}Q${tx + 70} ${s.y + 104} ${tx + 46} ${s.y + 96}Q${tx + 24} ${s.y + 106} ${tx + 4} ${s.y + 96}Z`, lin(g, tx, 0, tx + 90, 0, '#fdf7ea', '#e9ddc8', '#c9b9a6'), 4, () => { rect(g, tx - 10, s.y + 56, 120, 9, '#d5574f'); rect(g, tx - 10, s.y + 72, 120, 5, '#d5574f'); line(g, `M${tx + 30} ${s.y - 14}Q${tx + 24} ${s.y + 40} ${tx + 32} ${s.y + 94}M${tx + 58} ${s.y - 14}Q${tx + 66} ${s.y + 40} ${tx + 60} ${s.y + 94}`, '#a8947f66', 4); });
      } else lamp(g, 40, 0, .6, 46);
      reflect(g, W, H, y, H - y, .26); shade(g, W, H, { top: .55, th: 130, bottom: .35, bh: 200 }); if (tall) rect(g, 0, 0, W, H, '#05263166'); grain(g, W, H);
    }, dust: [.5, .05, .5, .9],
  },
  dump: {
    paint(g, W, H, tall, spot) {
      const low = spot ? spot.y : tall ? 330 : 430; wall(g, 0, 0, W, H, tall ? 46 : 62, '#1d5a64', '#0c3a45', { seed: 15 });
      if (!tall) { warm(g, W, H, W - 210, 130, 380, .5); warm(g, W, H, 320, 300, 360, .25); rack(g, -26, 78, 128, low - 70, 3, (x, y, w, h, i) => vinyls(g, x, y, w, h, 3 + i * 9)); rack(g, W - 106, 96, 140, low - 88, 3, (x, y, w, h, i) => vinyls(g, x, y, w, h, 21 + i * 9)); lamp(g, W - 196, 0, .9, 42); ivy(g, 62, 84, [70, 150, 190, 96, 50], 8, 16);
        plank(g, -10, low, W + 20, 26, '#a5643f', '#6a3830', 3, 4.4); rect(g, 0, low + 26, W, H - low - 26, lin(g, 0, low + 26, 0, H, '#3a1f27', '#1f1119')); g.fillStyle = lin(g, 0, low + 26, 0, low + 70, '#0a0610c0', '#0a061000'); g.fillRect(0, low + 26, W, 46); grainy(g, 0, low + 40, W, H - low - 60, 7, 9, '#00000030'); plank(g, -10, H - 34, W + 20, 44, '#94583a', '#542c2a', 3, 4.4); potted(g, W - 84, low + 2, .96, '#8a5a48'); }
      else { rack(g, -40, 66, 84, low - 66, 3, (x, y, w, h, i) => vinyls(g, x, y, w, h, 3 + i * 9)); rack(g, W - 40, 66, 90, low - 66, 3, (x, y, w, h, i) => vinyls(g, x, y, w, h, 21 + i * 9)); lamp(g, W - 74, 0, .58, 30); ivy(g, 30, 50, [60, 110, 40], 8, 12); plank(g, -10, low, W + 20, 18, '#a5643f', '#6a3830', 3, 4); rect(g, 0, low + 18, W, H, lin(g, 0, low + 18, 0, H, '#2a1720', '#0b2029')); }
      shade(g, W, H, { top: .6, th: tall ? 80 : 110, color: '4,22,30' }); grain(g, W, H);
    }, dust: [.55, .08, .4, .6],
  },
  crap: {
    /** A reading desk, seen from above, for the book that lies on it. */
    paint(g, W, H, tall, spot) {
      rect(g, 0, 0, W, H, lin(g, 0, 0, W, H, '#7b4733', '#54302b', '#3a2027')); const n = tall ? 5 : 6; for (let i = 0; i < n; i++) { const y = H / n * i; rect(g, 0, y, W, H / n, i % 2 ? '#00000014' : '#ffd9a80a'); line(g, `M0 ${y}H${W}`, '#1c0f17aa', 4); line(g, `M0 ${y + 4}H${W}`, '#ffd9a81a', 2); grainy(g, 0, y, W, H / n, i * 7 + 2, 7, '#1c0f1738'); }
      glow(g, W * .5, H * .3, H * .9, '#ffbf66', .42); if (!tall) { at(g, W - 58, 86, 1.05, () => { shadow(g, 12, 14, 84, 76, .5); solid(g, 'M44 -22Q92 -30 88 10Q84 44 40 32L40 14Q66 20 66 4Q66 -8 44 -2Z', '#e9e6da', 4.4); solid(g, disc(0, 0, 54), lin(g, -50, -50, 50, 50, '#ffffff', '#d5d2c8', '#9c9aa0'), 4.6); solid(g, disc(0, 0, 41), rad(g, -6, -8, 46, '#8a5533', '#5c331f', '#3a1f16'), 3.4); line(g, 'M-24 -14Q-10 -30 12 -26', '#ffffff66', 5); }); at(g, W - 30, 470, 1, () => { shadow(g, 8, 6, 24, 150, .4); solid(g, round(-10, -140, 20, 230, 10), lin(g, -10, 0, 10, 0, '#4a5f86', '#22304d'), 4); rect(g, -10, -24, 20, 9, '#e2b65a'); solid(g, 'M-9 88L0 132L9 88Z', '#e2b65a', 3.4); line(g, 'M10 -130V-52', '#e2b65a', 5); }, .1); leaf(g, 30, 636, 30, .8, 1); leaf(g, 74, 676, 24, 1.9, 0); leaf(g, 22, 690, 26, -.4, 2); }
      shade(g, W, H, { left: .5, right: .4, top: .62, bottom: .5, lw: W * .3, rw: W * .3, color: '20,10,18', th: 110 });
      if (spot?.h > 100) tome(g, spot.x - spot.r, spot.y - spot.h, spot.r * 2, spot.h, !tall);
      grain(g, W, H);
    }, dust: [.2, .05, .6, .8],
  },
  goals: {
    /** The trophy cabinet of a school nobody is proud of. */
    paint(g, W, H, tall) {
      rect(g, 0, 0, W, H, lin(g, 0, 0, 0, H, '#3b1f2c', '#24121f')); const t = tall ? 9 : 14, top = tall ? 60 : 84, rows = tall ? 5 : 3, rh = (H - top) / rows; rect(g, 0, top, W, H - top, lin(g, 0, top, 0, H, '#15444f', '#0a2c36')); for (let i = 0; i < 9; i++) glow(g, W * (i + .5) / 9, top + 10, tall ? 60 : 150, '#ffcf7a', .2);
      for (let i = 1; i <= rows; i++) { const y = top + rh * i - t - (i === rows ? 6 : 0); g.fillStyle = lin(g, 0, y - 60, 0, y, '#00000000', '#00000055'); g.fillRect(0, y - 60, W, 60); plank(g, -10, y, W + 20, t + 8, '#a5643f', '#5f3029', 2, 4); g.fillStyle = lin(g, 0, y + t + 8, 0, y + t + 50, '#0a061088', '#0a061000'); g.fillRect(0, y + t + 8, W, 44); }
      plank(g, -10, -10, W + 20, top + 8, '#8a4f38', '#542b2b', 2, 4.4); rect(g, 0, top - 2, W, 5, '#e3b251'); line(g, `M0 ${top + 4}H${W}`, INK, 3); shade(g, W, H, { left: .5, right: .5, lw: W * .2, rw: W * .2, bottom: .4, color: '10,10,20' }); grain(g, W, H);
    }, dust: [.1, .1, .8, .8],
  },
  stats: {
    /** The record office: filing cabinets, a desk lamp and a wall of cork. */
    paint(g, W, H, tall) {
      wall(g, 0, 0, W, H, tall ? 46 : 62, '#1f5d68', '#0d3c47', { seed: 21 }); const cab = (x, y, w, h, n) => { solid(g, round(x, y, w, h, 5), lin(g, x, 0, x + w, 0, '#5d8f8f', '#2b5760'), 4.2); for (let i = 0; i < n; i++) { const Y = y + 10 + i * (h - 14) / n, q = (h - 14) / n - 9; solid(g, round(x + 9, Y, w - 18, q, 4), lin(g, 0, Y, 0, Y + q, '#6fa09c', '#3c6c72'), 3.2); solid(g, round(x + w * .32, Y + q * .2, w * .36, 15, 2), '#f1ead6', 2.4); line(g, `M${x + w * .36} ${Y + q * .7}H${x + w * .64}`, INK, 9); line(g, `M${x + w * .36} ${Y + q * .7}H${x + w * .64}`, '#d8c48c', 4); } };
      if (!tall) { cab(-30, 250, 118, 480, 3); cab(W - 84, 220, 130, 510, 3); solid(g, poly([-14, 250], [74, 250], [66, 196], [-14, 196]), lin(g, 0, 196, 0, 250, '#c99256', '#8a5533'), 3.8); for (let i = 0; i < 6; i++) rect(g, 2 + i * 10, 184 + i % 2 * 5, 7, 20, '#f6efdc'); potted(g, W - 20, 222, .9); lamp(g, W * .5, 0, .8, 10); } warm(g, W, H, W / 2, 0, H * .9, .3); shade(g, W, H, { top: .6, th: 120, bottom: .55, left: .4, lw: 260, right: .4, rw: 260 }); grain(g, W, H);
    }, dust: [.3, 0, .4, .9],
  },
  book: {
    /** A classroom: the guide is taught here. */
    paint(g, W, H, tall) {
      wall(g, 0, 0, W, H, tall ? 46 : 62, '#256873', '#0f434e', { seed: 24 }); const m = tall ? 8 : 34, t = tall ? 62 : 82, b = tall ? 10 : 44; solid(g, round(m, t, W - m * 2, H - t - b, 8), lin(g, 0, t, 0, H, '#a8663f', '#6a3a30'), 4.8, () => { rect(g, m, t, W, 6, '#ffdca644'); }); const i = tall ? 9 : 15; solid(g, round(m + i, t + i, W - (m + i) * 2, H - t - b - i * 2, 4), lin(g, 0, t, W, H, '#1f4a45', '#163a38', '#12302f'), 4, c => { for (let n = 0; n < 9; n++) { const x = mix(n + 5) * W, y = t + mix(n + 12) * (H - t); soft_(g, x, y, 120 + mix(n) * 160, .05); } });
      if (!tall) { solid(g, round(W * .5 - 130, H - b - 8, 260, 15, 4), '#8d5436', 3.6); for (const [x, f] of [[-90, '#fff'], [-52, '#ffe28a'], [-16, '#ffb0c4']]) solid(g, round(W * .5 + x, H - b - 17, 28, 9, 4), f, 2.4); solid(g, round(W * .5 + 54, H - b - 26, 56, 18, 4), '#d8cfc0', 3, () => rect(g, W * .5 + 54, H - b - 15, 56, 10, '#5d6b86')); } shade(g, W, H, { top: .5, th: 90 }); grain(g, W, H);
    }, dust: [.1, 0, .8, .5],
  },
  plan: {
    /** A workbench with a blueprint on it. */
    paint(g, W, H, tall) {
      rect(g, 0, 0, W, H, lin(g, 0, 0, W, H, '#7b4a33', '#4a2a2b')); for (let i = 0; i < 6; i++) { line(g, `M0 ${H / 6 * i}H${W}`, '#1c0f1799', 4); grainy(g, 0, H / 6 * i, W, H / 6, i * 5 + 3, 6, '#1c0f1733'); } const m = tall ? 6 : 26, t = tall ? 60 : 80; at(g, 0, 0, 1, () => { shadow(g, W / 2, H / 2 + 20, W * .56, H * .56, .5); solid(g, `M${m} ${t}L${W - m - 4} ${t - 6}L${W - m} ${H - 14}L${m + 8} ${H - 8}Z`, lin(g, 0, t, W, H, '#1f5f86', '#16466b', '#103755'), 4, () => { for (let x = m; x < W; x += tall ? 26 : 36) line(g, `M${x} 0V${H}`, '#9fd4f21f', x % 5 ? 1.4 : 2.4); for (let y = t; y < H; y += tall ? 26 : 36) line(g, `M0 ${y}H${W}`, '#9fd4f21f', 1.6); }); }); shade(g, W, H, { top: .6, th: 100, color: '20,10,18' }); grain(g, W, H);
    }, dust: [.2, 0, .6, .8],
  },
  settings: {
    /** The boiler room: this is where everything can be turned up and down. */
    paint(g, W, H, tall) {
      wall(g, 0, 0, W, H, tall ? 46 : 62, '#245f68', '#0c3742', { seed: 31 }); if (!tall) { pipe(g, [[-20, 120], [W - 60, 120], [W - 60, H + 20]], 40, { joints: [[0, .16], [0, .5], [0, .84], [1, .3], [1, .75]] }); pipe(g, [[30, H + 20], [30, 190], [150, 190], [150, -20]], 30, { color: '#a8693f', dark: '#5e3329', light: '#f0b27a', joints: [[0, .4], [1, .5]] }); wheel(g, 30, 420, 40); gauge(g, W - 60, 330, 40, .55); gauge(g, 150, 78, 32, .25); warm(g, W, H, W * .5, H, 520, .25); } else { pipe(g, [[-20, 74], [W - 14, 74], [W - 14, H + 20]], 20, { joints: [[0, .5]] }); }
      shade(g, W, H, { top: .5, th: 120, bottom: .5 }); rect(g, 0, 0, W, H, '#05263159'); grain(g, W, H);
    }, dust: [.2, .2, .6, .8],
  },
};
function soft_(g, x, y, r, a) { g.fillStyle = rad(g, x, y, r, `rgba(235,255,245,${a})`, 'rgba(235,255,245,0)'); g.fillRect(x - r, y - r, r * 2, r * 2); }
/** An old book, open: a cover, a stack of pages and the one or two you can read. */
function tome(g, x, y, w, h, two) {
  const m = two ? 15 : 7, mid = x + w / 2, n = two ? 4 : 3; g.save(); g.shadowColor = '#0009'; g.shadowBlur = 40; g.shadowOffsetY = 16; fill(g, round(x - m, y - m, w + m * 2, h + m * 2, 16), '#4b1626'); g.restore();
  solid(g, round(x - m, y - m, w + m * 2, h + m * 2, 16), lin(g, 0, y, 0, y + h, '#8f2f45', '#6b1f36', '#4a1428'), 4.6, () => { line(g, round(x - m + 6, y - m + 6, w + m * 2 - 12, h + m * 2 - 12, 11), '#e2b65a55', 2); });
  const side = (a, b, out) => { for (let i = n; i >= 0; i--) { const q = i * (two ? 3 : 1.6), L = out < 0 ? a - q : a, R = out > 0 ? b + q : b, top = y + 2 + i * .6, low = y + h - 4 + i * 1.5, e = []; for (let s = 0; s <= 24; s++) e.push([out < 0 ? L + mix(s + i * 7) * 3 : R - mix(s + i * 7 + 90) * 3, top + (low - top) * s / 24]); const edge = e.map(([X, Y]) => `L${X} ${Y}`).join(''), inn = out < 0 ? b : a, bow = two ? 9 : 0; const d = `M${inn} ${top + bow}Q${(inn + (out < 0 ? L : R)) / 2} ${top - bow} ${e[0][0]} ${e[0][1]}${edge}Q${(inn + (out < 0 ? L : R)) / 2} ${low - bow} ${inn} ${low + bow}Z`;
      solid(g, d, i ? i % 2 ? '#d9bf90' : '#eddab0' : lin(g, out < 0 ? a : b, y, out < 0 ? b : a, y + h, '#f3e4c0', '#fbf1d6', '#f0dfb8'), i ? 2 : 3.2, i ? null : () => { for (const [u, v, r, k] of [[.1, .08, 90, .2], [.92, .9, 120, .2], [.05, .95, 100, .24], [.75, .03, 60, .14], [.5, .6, 50, .07]]) glow(g, a + (b - a) * (out < 0 ? u : 1 - u), y + h * v, r, '#a8763a', k, 'multiply'); for (let s = 0; s < 26; s++) { g.fillStyle = '#8a5b2b33'; g.beginPath(); g.arc(a + (b - a) * mix(s + out * 9), y + h * mix(s * 3 + 40 + out), 1 + mix(s) * 2, 0, TAU); g.fill(); } if (two) { const f = lin(g, inn, 0, inn + out * 90, 0, '#5a351a88', '#8a5b2b33', '#8a5b2b00'); g.fillStyle = f; g.fillRect(Math.min(inn, inn + out * 90), y - 12, 90, h + 24); } }); } };
  if (two) { side(x, mid, -1); side(mid, x + w, 1); line(g, `M${mid} ${y + 9}V${y + h + 4}`, '#3c1f12', 3); } else side(x, x + w, 1);
}
/** Where the bulbs around the mirror sit. */
function bulbs(x, y, w, h, k) { const l = [], a = w - 17 * k, y0 = y - h + w, n = max(1, floor((y - 30 * k - y0) / (50 * k))), top = 7; for (let i = 0; i < n; i++) { const Y = y0 + (i + 1) * (y - 34 * k - y0) / n; l.push([x - a, Y], [x + a, Y]); } for (let i = 0; i < top; i++) { const q = PI + i / (top - 1) * PI; l.push([x + cos(q) * a, y0 + sin(q) * a * 1]); } return l; }

// ---- Showing them --------------------------------------------------------------------------------
const kept = new Map();
/** The painted room as a canvas: taken from the last few if it was painted before. spot: see above. */
export function room(id, w, h, q = 1, spot = null) {
  const tall = w < h * .8, k = tall ? w / 390 : h / 720, s = spot && { x: spot.x / k, y: spot.y / k, r: spot.r / k, h: (spot.h || 0) / k }, key = [id, w, h, q, s ? [s.x, s.y, s.r, s.h].map(Math.round) : ''].join(); let c = kept.get(key); if (c) { kept.delete(key); kept.set(key, c); return c; }
  c = document.createElement('canvas'); c.width = Math.round(w * q); c.height = Math.round(h * q); const g = c.getContext('2d'); g.scale(k * q, k * q); g.lineCap = g.lineJoin = 'round'; ROOMS[id].paint(g, w / k, h / k, tall, s); kept.set(key, c); while (kept.size > 7) kept.delete(kept.keys().next().value); return c;
}
/** Dust that hangs in the light, and whatever else in the room moves. */
export function air(el, id, t, spot = null) {
  const r = ROOMS[id], c = el.getContext('2d'), w = el.width, h = el.height, tall = w < h * .8, k = tall ? w / 390 : h / 720, W = w / k, H = h / k; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(k, 0, 0, k, 0, 0); r.live?.(c, W, H, t, tall, spot);
c.setTransform(1, 0, 0, 1, 0, 0); dust(el, t, r.dust || HALL.dust);
}
/** Specks that drift through a part of the picture, given as [x, y, w, h] from 0 to 1. */
export function dust(el, t, [x, y, dw, dh]) { const c = el.getContext('2d'), tall = el.width < el.height * .8, k = tall ? el.width / 390 : el.height / 720, W = el.width / k, H = el.height / k; c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = '#ffefc0'; for (let i = 0; i < (tall ? 12 : 26); i++) { const u = (mix(i + 3) + t * (.006 + mix(i) * .01)) % 1, v = (mix(i + 50) + t * (.004 + mix(i + 9) * .008)) % 1, a = sin(u * PI) * sin(v * PI) * (.35 + .35 * sin(t * .9 + i * 2)); if (a <= 0) continue; c.globalAlpha = a; c.beginPath(); c.arc((x + (1 - v) * dw) * W + sin(t * .5 + i) * 10, (y + u * dh) * H, 1 + mix(i + 20) * 2, 0, TAU); c.fill(); } c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0); }
/** Hangs the room of a page behind it: one canvas with the paint, one with the air. spot: the element somebody stands in. */
export function backdrop(box) {
  const back = document.createElement('canvas'), live = document.createElement('canvas'); back.id = 'rsRoom'; live.id = 'rsAir'; for (const c of [live, back]) { c.setAttribute('aria-hidden', 'true'); box.prepend(c); } let now = '', spot = null, odd = 0;
  return {
    show(id, el) {
      const has = !!ROOMS[id]; back.hidden = live.hidden = !has; now = has ? id : ''; if (!has) return; const r = box.getBoundingClientRect(), q = min(devicePixelRatio || 1, 1.5), e = el?.getBoundingClientRect(); spot = e?.width ? { x: e.left + e.width / 2 - r.left, y: e.bottom - r.top, r: e.width / 2, h: e.height } : null; const c = room(id, Math.round(r.width), Math.round(r.height), q, spot); if (back.width !== c.width || back.height !== c.height) { back.width = c.width; back.height = c.height; } back.getContext('2d').drawImage(c, 0, 0);
      const tall = r.width < r.height * .8, k = tall ? r.width / 390 : r.height / 720; if (spot) spot = { x: spot.x / k, y: spot.y / k, r: spot.r / k, h: spot.h / k }; live.width = Math.round(r.width); live.height = Math.round(r.height); air(live, id, 3, spot);
    },
    frame(t) { if (now && !(odd++ % 2)) air(live, now, t, spot); },
  };
}
