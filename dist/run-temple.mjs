// How Commodus looks: marble, carpets, slot banks, statues, the Oracle of Odds, Vinny, and the reels at the top of the
// screen. What any of it does is decided in run-commodus.mjs.
import { bank, statue, medal, CELL_W, CELL_H, MEDAL, STRIP, STOPS, EVERY_SPIN, HIS } from './run-commodus.mjs';
import { tools } from './run-cast2.mjs';
const TAU = Math.PI * 2, { sin, cos, min, max, floor, abs, PI } = Math, INK = '#1b1530', GOLD = '#ffd24a', DEEP = '#b07a16', PURPLE = '#5b2a86', NIGHT = '#36175a', STONE = '#f3efe6', VEIN = '#c5bed0', clamp = v => max(0, min(1, v));

export const temple = kit => {
  const { oval, ink, circle, box, poly, stroke } = kit, { sh, li, at, word, poo } = tools(kit), kept = new Map();
  /** Draws something once and keeps it. w and h are its size around 0,0. */
  const keep = (c, id, x, y, w, h, fn, z = 2) => { let s = kept.get(id); if (!s) { s = document.createElement('canvas'); s.width = Math.ceil(w * z); s.height = Math.ceil(h * z); const g = s.getContext('2d'); g.scale(z, z); g.translate(w / 2, h / 2); g.lineCap = g.lineJoin = 'round'; fn(g); kept.set(id, s); } c.drawImage(s, x - w / 2, y - h / 2, w, h); };
  const key = (c, x, y, n, z, q, w = .17) => { let d = ''; for (let i = 0; i < n; i++) d += `M${x + i * z} ${y + z}V${y}H${x + i * z + z * .75}V${y + z * .7}H${x + i * z + z * .4}V${y + z * .4}`; li(c, q, z * w, d); };
  const icon = (c, n, x, y, z) => c.drawImage(kit.picture(n, z > 40 ? 112 : 64), x - z / 2, y - z / 2, z, z);
  const FACE = { coin: 'coin', bolt: 'bolt', wave: 'wave', shield: 'shield', wheel: 'wheel', seven: 'seven' };

  // ---- Furniture ---------------------------------------------------------------
  const rug = g => { box(g, -128, -52, 256, 104, 0); g.fillStyle = NIGHT; g.fill(); g.fillStyle = DEEP; g.fillRect(-128, -52, 256, 5); g.fillRect(-128, 47, 256, 5); g.fillStyle = '#4c2374'; g.fillRect(-128, -24, 256, 48); key(g, -124, -42, 16, 16, '#a87726', .17); key(g, -124, 27, 16, 16, '#a87726', .17); for (let i = 0; i < 4; i++) { const x = -96 + i * 64; poly(g, [x, -16], [x + 22, 0], [x, 16], [x - 22, 0]); g.strokeStyle = '#7440a6'; g.lineWidth = 3; g.stroke(); oval(g, x, 0, 4, 4, '#a87726'); } };
  const cabinet = (g, n, bare) => {
    oval(g, 0, 4, 38, 9, '#0f203055'); box(g, -31, -84, 62, 88, 7); ink(g, PURPLE, 3.5); for (const s of [-1, 1]) { box(g, s * 26 - 5, -80, 10, 80, 3); ink(g, GOLD, 2.5); li(g, DEEP, 1.5, `M${s * 26} -76V-4`); } sh(g, 'M-36 -82H36L26 -98H-26Z', GOLD, 3); word(g, ['LOOT', '777', 'FLUSH'][n], 0, -90, 9, '#7a1f2c'); circle(g, 0, -104, 6); ink(g, n === 1 ? '#ff5f7c' : '#7fe9ff', 2.5); box(g, -20, -74, 40, 24, 3); ink(g, '#fffdf4', 3); for (const s of [-1, 1]) li(g, '#8d99a6', 1.5, `M${s * 6.7} -73V-51`); for (let i = 0; i < 3; i++) icon(g, [['coin', 'seven', 'wave'], ['seven', 'seven', 'coin'], ['wave', 'bolt', 'shield']][n][i], (i - 1) * 13.3, -62, 12); sh(g, 'M-22 -42H22L26 -32H-26Z', '#7a4ab0', 2.5); for (const [i, x] of [-14, -4, 6, 16].entries()) oval(g, x, -37, 3.5, 2.5, ['#ff5f7c', '#ffe25e', '#8fe04a', '#7fe9ff'][i]); box(g, -18, -27, 36, 20, 3); ink(g, '#241038', 2.5); key(g, -14, -23, 3, 10, '#8a4fc0'); if (bare) return; li(g, INK, 7, 'M33 -52H40V-72'); li(g, '#c3ccd4', 3, 'M33 -52H40V-72'); circle(g, 40, -75, 5); ink(g, '#e23b5e', 2.5);
  };
  const stool = g => { oval(g, 0, 17, 14, 4, '#0f203055'); li(g, INK, 8, 'M0 -2V15M-9 16H9'); li(g, '#c3ccd4', 3.5, 'M0 -2V15M-9 16H9'); box(g, -15, -10, 30, 11, 5); ink(g, '#d8323f', 3); oval(g, -4, -7, 7, 2, '#ff8a92'); };
  const statues = [
    g => { sh(g, 'M-16 -14Q-20 -50 0 -52Q20 -50 16 -14Q22 10 18 34H-18Q-22 10 -16 -14Z', STONE, 3.5); circle(g, 0, -64, 13); ink(g, STONE, 3.5); sh(g, 'M-14 -66Q-12 -82 2 -80Q16 -78 14 -64Q4 -72 -14 -66Z', '#dcd5c6', 3); sh(g, 'M-18 -2Q0 10 18 -2L16 16Q0 24 -17 16Z', '#dcd5c6', 2.5); li(g, INK, 13, 'M14 -40Q34 -44 34 -66'); li(g, STONE, 7, 'M14 -40Q34 -44 34 -66'); icon(g, 'coin', 34, -76, 20); li(g, INK, 13, 'M-14 -40Q-28 -30 -20 -12'); li(g, STONE, 7, 'M-14 -40Q-28 -30 -20 -12'); },
    g => { sh(g, 'M-24 34Q-26 6 -10 -2H10Q28 6 24 34Z', STONE, 3.5); circle(g, 0, -20, 15); ink(g, STONE, 3.5); li(g, INK, 13, 'M18 14Q30 -4 12 -12'); li(g, STONE, 7, 'M18 14Q30 -4 12 -12'); sh(g, 'M-15 -24Q-12 -40 2 -38Q18 -36 15 -22Q4 -30 -15 -24Z', '#dcd5c6', 3); box(g, -16, 22, 32, 12, 4); ink(g, '#dcd5c6', 3); },
    g => { for (const y of [-60, 24]) { box(g, -24, y, 48, 12, 3); ink(g, STONE, 3.5); } box(g, -17, -48, 34, 72, 2); ink(g, STONE, 3.5); for (const x of [-9, 0, 9]) li(g, VEIN, 3, `M${x} -44V20`); at(g, 0, -72, .8, () => poo(g, 0, 0, 1)); },
    g => { sh(g, 'M-24 30Q-22 -8 0 -8Q24 -8 24 30Z', STONE, 3.5); circle(g, 0, -24, 17); ink(g, STONE, 3.5); sh(g, 'M-16 -16Q0 -24 17 -16Q16 8 0 12Q-16 8 -16 -16Z', '#dcd5c6', 3); sh(g, 'M-18 -26Q-20 -48 0 -46Q20 -46 18 -26Q0 -36 -18 -26Z', '#dcd5c6', 3); },
  ];
  const plinth = g => { box(g, -30, 34, 60, 22, 4); ink(g, NIGHT, 3.5); key(g, -23, 39, 5, 10, GOLD); };
  /** The brass inlay in the floor. */
  const inlay = g => { circle(g, 0, 0, 56); g.fillStyle = '#8a6a2acc'; g.fill(); circle(g, 0, 0, 50); g.fillStyle = '#123f48'; g.fill(); circle(g, 0, 0, 38); g.strokeStyle = '#c79a3a'; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 16; i++) at(g, cos(i / 16 * TAU) * 44, sin(i / 16 * TAU) * 44, 1, () => box(g, -3, -3, 6, 6, 1) || (g.fillStyle = '#c79a3a', g.fill()), i / 16 * TAU); word(g, '777', 0, 1, 24, '#c79a3a'); };

  /** One reel window. spin: seconds since the lever, or null. */
  const reel = (c, x, y, w, h, face, moving, t, i, calm) => {
    c.save(); box(c, x - w / 2, y - h / 2, w, h, w * .1); c.fillStyle = '#fffdf4'; c.fill(); c.clip(); if (moving && !calm) { const u = t * 13 + i * 3.3, n = floor(u), f = u - n; for (const q of [-1, 0, 1]) icon(c, FACE[STRIP[(n - q + 1000) % 10]], x, y + (q + f) * h * .82, w * .78); c.fillStyle = '#ffffff55'; c.fillRect(x - w / 2, y - h / 2, w, h); } else if (moving) word(c, '?', x, y, w * .7, PURPLE); else icon(c, FACE[face], x, y, w * .84);
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#1b153088'); g.addColorStop(.3, '#1b153000'); g.addColorStop(.7, '#1b153000'); g.addColorStop(1, '#1b153088'); c.fillStyle = g; c.fillRect(x - w / 2, y - h / 2, w, h); c.restore(); box(c, x - w / 2, y - h / 2, w, h, w * .1); c.strokeStyle = INK; c.lineWidth = max(2, w * .07); c.stroke();
  };
  const showing = O => O.spin ? O.spin.faces.map((f, i) => [f, !O.spin.stopped[i]]) : (O.last?.faces || ['seven', 'coin', 'wheel']).map(f => [f, false]);

  /** The big machine: a temple with a mind of its own. */
  function machine(c, O, t, calm) {
    const awake = O.awake, spin = O.spin, beat = calm ? 0 : sin(t * (awake ? 2.6 : 1)) * (awake ? .13 : .03), won = O.last && O.last.out.kind && t - O.last.at < 2;
    c.save(); c.translate(O.x, O.y); oval(c, 0, 10, 150, 24, '#0f203066');
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.translate(98, -96); c.rotate(-beat); sh(c, 'M0 34Q6 -30 92 -66Q88 -44 74 -36Q98 -36 100 -18Q90 -8 74 -8Q90 0 84 16Q72 24 58 20Q66 34 52 42Q26 48 0 40Z', GOLD, 5); li(c, DEEP, 4, 'M14 20Q36 -18 76 -46M20 28Q44 0 82 -20M24 34Q46 18 72 8'); c.restore(); }
    for (let i = 0; i < 3; i++) { box(c, -128 + i * 9, -6 - i * 9, 256 - i * 18, 11, 3); ink(c, i % 2 ? '#dcd5c6' : STONE, 3); } box(c, -100, -140, 200, 116, 6); ink(c, PURPLE, 5); for (const s of [-1, 1]) { box(c, s * 91 - 12, -146, 24, 124, 4); ink(c, STONE, 4); for (const q of [-5, 1, 7]) li(c, VEIN, 2.5, `M${s * 91 + q - 1} -140V-28`); box(c, s * 91 - 16, -152, 32, 11, 3); ink(c, GOLD, 3.5); }
    box(c, -76, -132, 152, 74, 8); ink(c, '#241038', 4); if (won) { c.fillStyle = GOLD + (calm ? '88' : sin(t * 14) > 0 ? 'cc' : '55'); box(c, -76, -132, 152, 74, 8); c.fill(); }
    if (O.taken) { word(c, 'OUT', 0, -104, 26, '#ff8a92', INK); word(c, 'back in a bit', 0, -80, 12, '#fff', INK); } else for (const [i, [f, moving]] of showing(O).entries()) reel(c, (i - 1) * 48, -95, 44, 62, f, moving, t, i, calm);
    sh(c, 'M-70 -52H70L78 -34H-78Z', '#7a4ab0', 3.5); for (let i = 0; i < 6; i++) { circle(c, -50 + i * 20, -43, 5); ink(c, (floor(t * 3) + i) % 3 && !calm ? '#8a5fc0' : ['#ff5f7c', '#ffe25e', '#8fe04a'][i % 3], 2.5); }
    sh(c, 'M-116 -152H116L0 -206Z', GOLD, 5); sh(c, 'M-84 -159H84L0 -196Z', NIGHT, 0); word(c, 'COMMODUS', 0, -168, 19, '#ffe98a', INK);
    if (!O.taken) at(c, 0, -214, 1, () => { sh(c, 'M-26 10Q-24 -8 0 -8Q26 -8 26 10Z', STONE, 4); circle(c, 0, -26, 19); ink(c, STONE, 4); sh(c, 'M-20 -20Q0 -26 20 -20Q20 8 0 13Q-20 8 -20 -20Z', '#dcd5c6', 3.5); sh(c, 'M-21 -28Q-24 -52 0 -50Q24 -52 21 -28Q0 -38 -21 -28Z', '#dcd5c6', 3.5); for (const s of [-1, 1]) if (awake) { oval(c, s * 7, -27, 4.5, 4, '#fff'); oval(c, s * 7, -26.5, 2, 2.5, '#3f8fff'); } else li(c, INK, 3, `M${s * 7 - 4} -26q4 3 8 0`); });
    const pull = spin ? max(0, 1 - spin.age * 2.4) : 0; at(c, 112, -76, 1, () => { li(c, INK, 13, 'M-8 0H4V-34'); li(c, '#c3ccd4', 6, 'M-8 0H4V-34'); circle(c, 4, -42, 11); ink(c, '#e23b5e', 4); oval(c, 1, -46, 3.5, 2.5, '#ffb0b8'); }, pull * 1.5); c.restore();
  }

  /** The machine Vinny sits at, while he sits there: his reels, his lever, his lamps. x, y is the foot of the cabinet. */
  function hisMachine(c, x, y, g, t, calm) {
    const u = t - g.at, spin = g.next && u >= 0, won = g.won && t - g.wonAt < 1.1, pull = pulling(g, t); at(c, x, y, 1, () => {
      if (won || spin) { c.globalAlpha = won ? .75 : .4; oval(c, 0, -62, won ? 44 : 34, won ? 34 : 26, won ? '#ffe98a' : '#ffd24a'); c.globalAlpha = 1; box(c, -20, -74, 40, 24, 3); c.fillStyle = '#fffdf4'; c.fill(); }
      for (let i = 0; i < 3; i++) reel(c, (i - 1) * 13.3, -62, 13, 23, (spin ? g.next : g.faces)[i], spin && u < HIS.stops[i], t, i, calm);
      const lit = calm ? 0 : floor(t * (spin || won ? 9 : 2)) % 4; for (const [i, q] of [-14, -4, 6, 16].entries()) if (spin || won || i === lit) oval(c, q, -37, 4.5, 3.4, i === lit || won ? '#fff' : ['#ff5f7c', '#ffe25e', '#8fe04a', '#7fe9ff'][i]);
      circle(c, 0, -104, 6); ink(c, won || (spin && lit % 2) ? '#fff27a' : '#ff5f7c', 2.5); at(c, 32, -34, 1, () => { li(c, INK, 7, 'M-2 0H7V-20'); li(c, '#c3ccd4', 3, 'M-2 0H7V-20'); circle(c, 7, -24, 5.5); ink(c, '#e23b5e', 2.5); }, pull * 1.25);
      if (won && !calm) for (let i = 0; i < (g.won > 2 ? 9 : 4); i++) { const q = min(1, (t - g.wonAt) * 1.1), a = -PI / 2 + (i - (g.won > 2 ? 4 : 1.5)) * .32; c.globalAlpha = 1 - q; icon(c, 'coin', cos(a) * 60 * q, -60 + sin(a) * 60 * q + q * q * 40, 13); } c.globalAlpha = 1;
    });
  }
  /** How far down his lever is, 0 to 1. */
  const pulling = (g, t) => { const u = t - g.at + HIS.pull; return u < 0 || u > HIS.pull + .5 ? 0 : u < HIS.pull ? u / HIS.pull : 1 - (u - HIS.pull) / .5; };

  // ---- People --------------------------------------------------------------------
  const glass = (c, kind) => { if (kind === 'wine') { sh(c, 'M-8 -20H8Q9 -4 0 -3Q-9 -4 -8 -20Z', '#e8f7fa', 2.5); sh(c, 'M-7.5 -14H7.5Q7 -4 0 -4Q-7 -4 -7.500 -14Z', '#8d1c3c', 0); li(c, INK, 3, 'M0 -3V8M-6 9H6'); li(c, '#e8f7fa', 1.4, 'M0 -3V7'); } else { box(c, -8, -14, 16, 16, 3); ink(c, '#e8f7fa', 2.5); c.fillStyle = '#d98a2a'; c.fillRect(-6.5, -7, 13, 7.500); box(c, -4, -10, 7, 7, 1.5); c.fillStyle = '#ffffffaa'; c.fill(); } };
  const SKIN = '#e0a87e', BLACK = '#2a2833', JEANS = '#23222e';
  /** Vinny with his back to you and one hand on the lever. */
  function atPlay(c, v, t, calm) {
    const pull = pulling(v.game, t), br = calm ? 0 : sin(t * 2) * .8, up = (t - v.game.at) < .2 ? 1 : max(0, 1 - (t - v.game.at - .2) * 3), limb = (q, w, d) => { li(c, INK, w + 6, d); li(c, q, w, d); }, lean = up * 5;
    c.save(); c.translate(v.x, v.y); c.scale(.66, .66); oval(c, 0, 26, 34, 8, '#0f203055'); c.translate(0, -12 - lean); for (const s of [-1, 1]) { limb(JEANS, 15, `M${s * 9} 2Q${s * 25} 4 ${s * 20} ${26 + lean}`); box(c, s * 20 - 11, 24 + lean, 22, 11, 4); ink(c, '#14131b', 3); }
    const a = pull * 1.25, hx = 48 + (cos(a) * 7 + sin(a) * 24) / .66 + 0, hy = (-34 - 38 + sin(a) * 7 - cos(a) * 24) / .66 + 12 + lean; if (up > 0) limb(BLACK, 12, `M20 -42Q${44} ${-52} ${20 + (hx - 20) * up} ${-20 + (hy + 20) * up}`); else limb(BLACK, 12, 'M22 -42Q38 -30 26 -14');
    limb(BLACK, 12, 'M-22 -42Q-46 -34 -40 -18'); circle(c, -40, -18, 7.5); ink(c, SKIN, 3); at(c, -41, -24, 1, () => glass(c, v.drink));
    sh(c, `M-27 6Q-32 ${-44 - br} -14 ${-52 - br}H14Q32 ${-44 - br} 27 6Q0 13 -27 6Z`, BLACK, 4); li(c, '#45424f', 3, `M0 ${-46 - br}V0M-16 -28Q-18 -14 -15 0M16 -28Q18 -14 15 0`); box(c, -26, 1, 52, 8, 2); ink(c, '#14131b', 2.5); box(c, -13, 4, 26, 9, 3); ink(c, '#1b1a24', 2.5);
    if (up > 0) { circle(c, 20 + (hx - 20) * up, -20 + (hy + 20) * up, 7.5); ink(c, SKIN, 3); }
    c.translate(0, -br); for (const s of [-1, 1]) { oval(c, s * 18, -72, 7, 8, INK); oval(c, s * 18, -72, 4, 5, SKIN); sh(c, `M${s * 12} -62Q${s * 24} -64 ${s * 25} -56Q${s * 18} -58 ${s * 12} -58Z`, '#17151d', 1.5); } circle(c, 0, -74, 19); ink(c, SKIN, 4); oval(c, 6, -86, 7, 4, '#ffe0c4', .4); li(c, '#cf9468', 2.5, 'M-7 -62q7 4 14 0'); sh(c, 'M-24 -48L-21 -64Q0 -56 21 -64L24 -48Q0 -40 -24 -48Z', '#3a3745', 3.5); c.restore();
  }
  /** Vinny "The Horn". Bald, mustache, collar up, three buttons open, one gold horn. He faces right at scale 1. */
  function vinny(c, v, t, calm) {
    const g = v.game, busy = v.state === 'sit' && g && !v.say && !(v.toss && t - v.toss < .9) && !(v.tapAt && !v.done) && (t > g.at - HIS.pull && t < g.at + HIS.stops[2]); if (busy) return atPlay(c, v, t, calm);
    const sit = v.state === 'sit', step = v.step * .07, cheer = v.cheer !== undefined && t - v.cheer < 3.2, tap = v.tapAt && t - v.tapAt < 1.1 ? abs(sin((t - v.tapAt) / .45 * PI)) : 0, toss = v.toss && t - v.toss < .6 ? 1 - (t - v.toss) / .6 : 0, nod = v.nod && t - v.nod < 1.2 ? abs(sin((t - v.nod) * 5)) * 5 : 0, br = calm ? 0 : sin(t * 2) * .8, limb = (q, w, d) => { li(c, INK, w + 6, d); li(c, q, w, d); };
    c.save(); c.translate(v.x, v.y); c.scale(.66 * (sit ? 1 : v.face), .66); oval(c, 0, 26, 34, 8, '#0f203055');
    if (sit) { c.translate(0, -12); for (const s of [-1, 1]) { limb(JEANS, 15, `M${s * 9} 2Q${s * 25} 2 ${s * 22} 30`); box(c, s * 22 - 11, 28, 24, 10, 4); ink(c, '#14131b', 3); } }
    else { c.translate(0, -8); for (const s of [-1, 1]) { const g = step + (s > 0 ? PI : 0), x = s * 8 + cos(g) * 12, y = 28 - max(0, sin(g)) * 8; limb(JEANS, 15, `M${s * 8} -4L${x} ${y}`); box(c, x - 8, y - 2, 24, 10, 4); ink(c, '#14131b', 3); } }
    sh(c, `M-27 6Q-32 ${-44 - br} -14 ${-52 - br}H14Q32 ${-44 - br} 27 6Q0 13 -27 6Z`, BLACK, 4); li(c, '#45424f', 3, 'M-18 -30Q-20 -14 -17 0M18 -24V-2'); box(c, -26, 1, 52, 8, 2); ink(c, '#14131b', 2.5); box(c, -6, 1, 12, 8, 2); ink(c, GOLD, 2);
    sh(c, `M-11 ${-54 - br}H11L1 ${-22 - br}Z`, SKIN, 3); li(c, '#5a3a28', 1.8, 'M-3 -40l2 4M3 -42l-2 5M0 -34l1 4'); li(c, GOLD, 2.8, `M-10 ${-52 - br}Q0 ${-30 - br} 10 ${-52 - br}`); at(c, 0, -38 - br, .3, () => { sh(c, 'M-7 0H7Q14 20 4 40Q2 48 -8 52Q2 34 -4 22Q-9 10 -7 0Z', GOLD, 4); }, calm ? 0 : sin(t * 2.4 + v.step * .1) * .16); for (const y of [-17, -7]) oval(c, 1, y, 1.8, 1.8, '#6a6676');
    // One hand on the machine or in a pocket, the other holds the glass.
    if (sit) limb(BLACK, 12, `M-22 -40Q-46 ${-40 - tap * 6} -44 ${-60 - tap * 10}`), circle(c, -44, -63 - tap * 10, 7.5), ink(c, SKIN, 3); else limb(BLACK, 12, `M-22 -40Q-36 -22 ${-26 + cos(step) * 8} -8`), circle(c, -26 + cos(step) * 8, -6, 7.5), ink(c, SKIN, 3);
    const up = cheer ? 1 : 0, gx = 40 + toss * 16, gy = -26 - up * 50 - toss * 34; limb(BLACK, 12, `M22 -42Q${44 + up * 4} ${-24 - up * 20} ${gx} ${gy}`); circle(c, gx, gy, 7.5); ink(c, SKIN, 3); if (!toss) at(c, gx + 1, gy - 6, 1, () => glass(c, v.drink), cheer ? sin(t * 5) * .1 : 0);
    c.translate(0, nod - br); for (const s of [-1, 1]) { oval(c, s * 18, -72, 7, 8, INK); oval(c, s * 18, -72, 4, 5, SKIN); } circle(c, 0, -74, 19); ink(c, SKIN, 4); oval(c, -6, -86, 7, 4, '#ffe0c4', -.4);
    for (const s of [-1, 1]) sh(c, `M${s * 5} -46L${s * 21} -47L${s * 25} -68L${s * 13} -60Z`, '#3a3745', 3.5); // the collar stays up
    const lx = sit ? 0 : 3; for (const s of [-1, 1]) { if ((t * .31) % 1 < .04 || cheer) li(c, INK, 3, `M${lx + s * 7 - 4} -75q4 ${cheer ? -4 : 2} 8 0`); else { oval(c, lx + s * 7, -75, 3.8, 4, '#fff'); oval(c, lx + s * 7 + (sit ? -1 : 1), -74.500, 2, 2.5, INK); } li(c, '#1d1a22', 4, `M${lx + s * 12} -83L${lx + s * 4} -81`); } sh(c, `M${lx - 3} -72Q${lx} -76 ${lx + 3} -72L${lx + 4} -66H${lx - 4}Z`, '#cf9468', 2); sh(c, `M${lx} -65Q${lx - 9} -68 ${lx - 15} -58Q${lx - 7} -57 ${lx} -61Q${lx + 7} -57 ${lx + 15} -58Q${lx + 9} -68 ${lx} -65Z`, '#17151d', 2); if (cheer) li(c, INK, 3, `M${lx - 5} -56Q${lx} -52 ${lx + 5} -56`); c.restore();
    if (toss) icon(c, 'horn', v.x + 34, v.y - 60 - (1 - toss) * 20, 22);
  }
  /** Bench One. He has been here since the doors opened. */
  function sleeper(c, b, t) {
    const br = sin(t * 1.4) * 2; at(c, b.x, b.y, .62, () => { oval(c, 0, 34, 52, 10, '#0f203055'); at(c, -6, 24, 1.7, () => stool(c)); for (const s of [-1, 1]) { li(c, INK, 17, `M${s * 10} 6L${s * 22} 40`); li(c, s < 0 ? '#fff' : '#3f8f9a', 9, `M${s * 10} 6L${s * 22} 40`); box(c, s * 22 - 10, 38, 24, 11, 4); ink(c, '#8d99a6', 3); } sh(c, `M-30 8Q-36 ${-40 + br} 0 ${-42 + br}Q36 ${-40 + br} 30 8Z`, '#d8463c', 5); for (const [x, y] of [[-18, -22], [14, -10], [-8, -2]]) at(c, x, y, .5, () => { sh(c, 'M0 0Q-18 -14 -20 4Q-12 -2 0 0Q-6 -20 10 -18Q2 -10 0 0Q18 -12 20 4Q10 0 0 0Z', '#ffe98a', 0); }); circle(c, 20, -48 + br, 22); ink(c, '#e8b48e', 5); sh(c, `M0 ${-56 + br}Q-6 ${-78 + br} 14 ${-72 + br}L20 ${-88 + br}L26 ${-72 + br}L40 ${-80 + br}L38 ${-60 + br}Q20 ${-68 + br} 0 ${-56 + br}Z`, '#6b4a30', 4); for (const x of [14, 28]) li(c, INK, 4, `M${x - 4} ${-46 + br}q4 4 8 0`); oval(c, 22, -34 + br, 5, 4 + sin(t * 1.4) * 2, '#4b1420'); }); for (let i = 0; i < 3; i++) { const u = (t * .35 + i / 3) % 1; c.globalAlpha = 1 - u; word(c, 'z', b.x + 26 + u * 22, b.y - 42 - u * 40, 12 + u * 9, '#fff', INK); } c.globalAlpha = 1;
  }

  // ---- What goes where --------------------------------------------------------------
  /** Everything that lies or stands on the floor, under the fight. */
  function floorOf(c, run, t, k, { ox, oy, vx, vy }) {
    const O = run.oracle, calm = k.calm, i0 = floor((ox - vx) / CELL_W), i1 = floor((ox + vx) / CELL_W) + 1, j0 = floor((oy - vy) / CELL_H), j1 = floor((oy + vy) / CELL_H) + 1;
    for (let j = j0; j <= j1; j++) { const y = j * CELL_H; if (y > oy - vy - 60 && y < oy + vy + 60) for (let x = floor((ox - vx) / 256) * 256; x < ox + vx + 128; x += 256) keep(c, 'rug', x, y, 256.6, 104, rug); }
    for (let i = i0; i <= i1; i++) { const x = i * CELL_W; if (x > ox - vx - 60 && x < ox + vx + 60) { c.save(); c.translate(x, 0); c.rotate(PI / 2); for (let y = floor((oy - vy) / 256) * 256; y < oy + vy + 128; y += 256) keep(c, 'rug', y, 0, 256.6, 104, rug); c.restore(); } }
    for (let x = floor((ox - vx) / MEDAL) * MEDAL + MEDAL / 2; x < ox + vx + 60; x += MEDAL) for (let y = floor((oy - vy) / MEDAL) * MEDAL + MEDAL / 2; y < oy + vy + 60; y += MEDAL) keep(c, 'medal', x, y, 116, 116, inlay);
    if (!O) return; const m = medal(run.p.x, run.p.y); if (m.d < 130) { circle(c, m.x, m.y, 54 + (calm ? 0 : sin(t * 5) * 3)); c.fillStyle = '#ffd24a44'; c.fill(); c.strokeStyle = GOLD; c.lineWidth = 6; c.stroke(); }
    for (let i = i0 - 1; i <= i1; i++) for (let j = j0 - 1; j <= j1; j++) {
      const s = statue(i, j), b = bank(i, j); if (abs(s.x - ox) < vx + 60 && abs(s.y - oy) < vy + 100) { oval(c, s.x, s.y + 56, 38, 9, '#0f203055'); keep(c, 'plinth', s.x, s.y, 80, 130, plinth); const wake = O.awake && !calm ? sin(t * 2 + s.x) * .03 : 0; c.save(); c.translate(s.x, s.y + 34); c.rotate(wake); c.translate(0, -34); keep(c, 'statue' + s.n, 0, 0, 130, 190, statues[s.n]); if (O.awake && s.n !== 2) for (const q of [-1, 1]) { const ey = [-64, 0, -20, -26][s.n]; oval(c, q * 5, ey, 3, 3, '#fff'); oval(c, q * 5 + max(-1, min(1, (run.p.x - s.x) / 150)), ey, 1.5, 2, INK); } c.restore(); }
      if (abs(b.x - ox) > vx + 140 || abs(b.y - oy) > vy + 130) continue; for (let n = 0; n < 3; n++) { const x = b.x + (n - 1) * 70, v = O.vinny.here, his = v?.state === 'sit' && v.game && abs(v.x - x) < 5 && abs(v.y - b.y) < 60; keep(c, (his ? 'his' : 'cab') + n, x, b.y - 50, 100, 124, g => { g.translate(0, 50); cabinet(g, n, his); }); if (his) hisMachine(c, x, b.y, v.game, t, calm); } for (const q of b.seats) keep(c, 'stool', q.x, q.y, 44, 46, stool);
    }
    if (abs(O.x - ox) < vx + 220 && O.y - oy < vy + 260 && oy - O.y < vy + 40) machine(c, O, t, calm);
    if (O.bed && k.seen(O.bed, 80)) sleeper(c, O.bed, t);
    for (const h of run.ents) if (h.house) { if (h.kind === 'belt') belt(c, h, t, calm); if (h.kind === 'surge') surge(c, h, t, calm); if (h.look === 'payline') payline(c, h, t, calm); }
    const H = O.hunt; if (H && !O.ledger) { for (const [i, b] of H.banks.entries()) if (b.state < 2 && k.seen(b, 90)) { for (let n = 0; n < 1; n++) keep(c, 'cab1', b.x, b.y - 50, 100, 124, g => { g.translate(0, 50); cabinet(g, 1); }); at(c, b.x, b.y - 46, 1, () => { box(c, -36, -11, 72, 22, 3); ink(c, '#c43a48', 3); word(c, 'PAST DUE', 0, 1, 12, '#fff'); }, -.22 + i * .1); circle(c, b.x, b.y + 6, 84); c.strokeStyle = '#7fd0ff'; c.lineWidth = 4; c.setLineDash([12, 9]); c.stroke(); c.setLineDash([]); } if (H.cage && k.seen(H.cage, 120)) cage(c, H, t); }
  }
  function cage(c, H, t) { const { x, y } = H.cage; circle(c, x, y, 62); c.fillStyle = '#2b4a9a55'; c.fill(); c.strokeStyle = '#7fd0ff'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(x, y, 62, -PI / 2, -PI / 2 + TAU * H.stand); c.strokeStyle = '#fff'; c.lineWidth = 9; c.stroke(); at(c, x, y - 62, 1, () => { box(c, -52, -70, 104, 84, 6); ink(c, '#1d1830', 5); for (let i = -4; i < 5; i++) li(c, '#8d99a6', 4, `M${i * 11} -66V10`); box(c, -44, -84, 88, 20, 4); ink(c, NIGHT, 4); word(c, 'COLLECTIONS', 0, -73, 11, '#9fdcff'); box(c, -26, -4, 52, 28, 3); ink(c, '#2f6a4a', 4); box(c, -22, -1, 21, 20, 1); ink(c, '#fffdf4', 2); box(c, 1, -1, 21, 20, 1); ink(c, '#fffdf4', 2); }); word(c, 'Stand here to open the ledger', x, y + 82, 13, '#fff', INK); void t; }
  function belt(c, h, t, calm) { const on = h.age >= h.warm, fade = min(1, h.life * 3, h.age * 5); c.save(); c.globalAlpha = fade * (on ? .92 : .6); h.dirs.forEach((dir, i) => { const y = h.y + (i - 1.5) * h.tall; c.save(); box(c, h.x - h.len, y + 3, h.len * 2, h.tall - 6, 10); c.fillStyle = dir ? '#3a2a5c' : '#1f6a4a'; c.fill(); c.strokeStyle = dir ? GOLD : '#8dffb0'; c.lineWidth = 4; if (!on) c.setLineDash([14, 10]); c.stroke(); c.setLineDash([]); c.clip(); for (let q = -6; q < 7; q++) { const x = h.x + q * 74 + (on && dir && !calm ? (t * 90 * dir) % 74 : 0), my = y + h.tall / 2; if (dir) li(c, '#ffd24a99', 8, `M${x - 12 * dir} ${my - 26}L${x + 14 * dir} ${my}L${x - 12 * dir} ${my + 26}`); else if (q % 2 === 0) icon(c, 'check', x, my, 34); } c.restore(); }); c.restore(); }
  /** A payline says what it is, all the way along. */
  function payline(c, h, t, calm) { const on = h.age >= h.warm, u = min(1, h.age / h.warm); c.save(); c.translate(h.x, h.y); c.rotate(h.a); c.globalAlpha = min(1, h.life * 6, h.age * 6); box(c, -h.rear, -h.wide, h.len + h.rear, h.wide * 2, 6); c.fillStyle = on ? '#fff3b0' : '#c4304e66'; c.fill(); c.strokeStyle = on ? '#fff' : '#ff8a92'; c.lineWidth = 4; c.stroke(); if (!on) { c.fillStyle = '#c4304e99'; c.fillRect(-h.rear, h.wide - h.wide * 2 * u, h.len + h.rear, h.wide * 2 * u); } for (let i = -3; i <= 3; i++) { word(c, 'PAYLINE', i * 230, 1, 24, '#fff', INK); icon(c, 'seven', i * 230 + 115, 0, on ? 36 : 28); } c.restore(); void t; void calm; }
  function surge(c, h, t, calm) { const on = h.age >= h.warm, fade = min(1, h.life * 2.5); c.save(); c.translate(h.x, h.y); c.rotate(h.a); box(c, -h.len, -h.wide, h.len * 2, h.wide * 2, 14); c.fillStyle = on ? `rgba(60,205,215,${.62 * fade})` : '#3ccdd733'; c.fill(); c.strokeStyle = '#d6fbff'; c.lineWidth = 4; if (!on) { c.setLineDash([16, 12]); c.stroke(); c.setLineDash([]); } for (let i = 0; i < 9; i++) { const q = calm ? 0 : t * (on ? 330 : 90), x = (i * 138 + q) % (h.len * 2) - h.len; c.globalAlpha = on ? fade : .7; li(c, '#ffffffcc', 6, `M${x - 14} -34L${x + 12} 0L${x - 14} 34`); if (on) li(c, '#ffffff99', 4, `M${x - 60} ${-h.wide * .7}q18 -9 36 0M${x - 30} ${h.wide * .66}q18 -9 36 0`); } c.restore(); }
  /** What belongs among the actors: Vinny, his luck in flight, the marks on a marked pack, and where the reels aim. */
  function people(c, run, t, k) {
    const O = run.oracle; if (!O) return; const v = O.vinny.here; if (v && k.seen(v, 90)) vinny(c, v, t, k.calm);
    for (const e of run.enemies) if (e.marked && !e.dead && k.seen(e)) { const y = e.y - e.r * 1.6 - 12; icon(c, 'ticket', e.x, y, 24); }
    for (const g of run.ents) if (g.kind === 'lucky' && g.life > 0) { kit.oval(c, g.x, g.y, 24, 24, '#ffd24a55'); icon(c, { guard: 'shield', fire: 'horn', wheel: 'wheel' }[g.gift], g.x, g.y, 34); word(c, 'From Vinny', g.x, g.y + 30, 13, '#ffe98a', INK); for (let i = 0; i < 4; i++) kit.star(c, g.x + cos(t * 6 + i * 1.57) * 22, g.y + sin(t * 6 + i * 1.57) * 22, 5, '#ffe98a'); }
    for (const q of [O.spin?.target, O.last?.out.kind && t - O.last.at < .5 ? O.last : null]) if (q) { circle(c, q.x, q.y, 46); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke(); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; stroke(c, GOLD, 5, [q.x + cos(a) * 34, q.y + sin(a) * 34], [q.x + cos(a) * 58, q.y + sin(a) * 58]); } }
    if (v?.say && k.seen(v, 60)) { c.font = '800 15px system-ui,sans-serif'; const w = c.measureText(v.say.text).width + 24, x = max(k.frame.ox - k.frame.vx + w / 2 + 6, min(k.frame.ox + k.frame.vx - w / 2 - 6, v.x)), y = v.y - 98; poly(c, [v.x - 8, y + 12], [v.x + 10, y + 12], [v.x, y + 30]); ink(c, '#fff', 3); box(c, x - w / 2, y - 16, w, 32, 12); ink(c, '#fff', 3); c.fillStyle = '#fff'; c.fillRect(max(x - w / 2 + 10, v.x - 7), y + 9, 14, 6); word(c, v.say.text, x, y, 15); }
  }
  /** What just happened, in words, under the reels. */
  function card(c, text, why, color, face, grow, a) { c.save(); c.globalAlpha = a; c.translate(0, 32); c.scale(1, grow); c.font = '900 16px system-ui'; const z = max(c.measureText(text).width + (face ? 34 : 0), (c.font = '700 12px system-ui', c.measureText(why || '').width)) + 24, h = why ? 46 : 30; box(c, -z / 2, 0, z, h, 11); c.fillStyle = '#14202ff2'; c.fill(); c.strokeStyle = color; c.lineWidth = 2.5; c.stroke(); c.font = '900 16px system-ui'; const tw = c.measureText(text).width; if (face) icon(c, face, -tw / 2 - 5, 16, 24); word(c, text, face ? 13 : 0, 16, 16, '#fff'); if (why) word(c, why, 0, 35, 12, color); c.restore(); }
  /** A line from the reels to whatever they are doing, so it is never a mystery where a thing came from. */
  function links(c, run, t, view, hx, hy) {
    const O = run.oracle, f = view.kit.frame, s = O.spin, l = O.last, age = l ? t - l.at : 9, z = view.w / 2 / f.vx, spot = q => [view.w / 2 + (q.x - f.ox) * z, view.h / 2 + (q.y - f.oy) * z]; c.save(); c.setTransform(view.d, 0, 0, view.d, 0, 0); c.lineCap = 'round';
    const beam = (q, color, from, to, wide) => { const [x, y] = spot(q), p = u => [hx + (x - hx) * u, hy + (y - hy) * u]; stroke(c, INK, wide + 5, p(from), p(to)); stroke(c, color, wide, p(from), p(to)); return p(to); };
    if (s?.target && !view.calm) { const [x, y] = spot(s.target); for (let i = 0; i < 9; i++) { const u = (i / 9 + t * .7) % 1; oval(c, hx + (x - hx) * u, hy + (y - hy) * u, 5, 5, INK); oval(c, hx + (x - hx) * u, hy + (y - hy) * u, 3.4, 3.4, GOLD); } }
    if (l && age < .6) { const mine = ['coin', 'shield', 'seven'].includes(l.out.kind), miss = !l.out.kind, lanes = run.ents.filter(h => h.look === 'payline' && h.life > 0), u = min(1, age * 3.4); c.globalAlpha = min(1, (.6 - age) * 5); if (miss) { for (const h of lanes) beam(h, '#ff4d63', 0, u, 5); } else { const [x, y] = beam(mine ? run.p : l, GOLD, max(0, u - .55), u, 9); c.drawImage(kit.picture(l.out.kind === 'seven' && l.out.n < 3 ? 'wheel' : l.out.kind, 64), x - 22, y - 22, 44, 44); } }
    c.restore();
  }
  /** Three reels at the top of the screen, whether or not the machine is in sight. */
  function hud(c, run, t, view) {
    const O = run.oracle; if (!O) return; const { d, w, h } = view, calm = view.calm, low = h < 520, k = (w < 620 ? max(.78, w / 480) : low ? .8 : 1) * d, hx = w * (low ? .3 : .5), hy = w < 620 ? 148 : low ? 92 : 114, age = O.last ? t - O.last.at : 9; links(c, run, t, view, hx, hy + 24 * k / d); c.save(); c.setTransform(k, 0, 0, k, d * hx, hy * d); c.lineCap = c.lineJoin = 'round';
    const won = O.last?.out.kind && t - O.last.at < 2.2, big = won && O.last.out.n > 2; sh(c, 'M-86 -27H86L66 -41H-66Z', GOLD, 3); word(c, O.bonus > 0 ? `BONUS PULL ${4 - O.bonus} OF 3` : 'COMMODUS', 0, -33.500, 9.500, '#7a1f2c'); if (O.bonus > 0) { box(c, -60, -40, 120, 13, 2); c.fillStyle = GOLD; c.fill(); word(c, `BONUS PULLS LEFT: ${O.bonus}`, 0, -33.500, 9.500, '#7a1f2c'); } box(c, -92, -27, 184, 54, 9); ink(c, big && !calm && view.flashOn && sin(t * 16) > 0 ? '#e0a51c' : PURPLE, 3.5);
    for (const [i, [f, moving]] of showing(O).entries()) reel(c, (i - 1) * 42, 0, 38, 42, f, moving, t, i, calm);
    for (let i = 0; i < 3; i++) { circle(c, -77, -15 + i * 15, 5); ink(c, i < O.pips ? '#8dffb0' : NIGHT, 2); } // misses toward the next favor
    const u = O.spin ? 0 : clamp(O.next / EVERY_SPIN); circle(c, 77, 0, 11); ink(c, NIGHT, 2); c.beginPath(); c.moveTo(77, 0); c.arc(77, 0, 9, -PI / 2, -PI / 2 + TAU * (1 - u)); c.closePath(); c.fillStyle = GOLD; c.fill(); if (!O.spin) word(c, String(Math.ceil(O.next)), 77, .5, 11, '#fff', INK);
    const miss = O.last && !O.last.out.kind && !/free/.test(O.last.text); if (miss && age < 1.4) { box(c, -64, -4, 128, 8, 4); ink(c, '#ff4d63', 2); }
    if (O.last?.text && age < 3.4) card(c, O.last.text, O.last.why, miss ? '#ff8a92' : GOLD, miss ? null : { coin: 'coin', bolt: 'bolt', wave: 'wave', shield: 'shield', wheel: 'wheel', seven: O.last.out.n > 2 ? 'seven' : 'wheel' }[O.last.out.kind] || 'wheel', min(1, age * 7), min(1, (3.4 - age) * 4));
    else if (O.note && t - O.note.at < 2.8) card(c, O.note.text, '', '#ff8a92', 'nope', min(1, (t - O.note.at) * 7), min(1, (O.note.at + 2.8 - t) * 4));
    for (let i = 0; i < run.ward; i++) icon(c, 'shield', 104 + i * 20, 0, 22);
    if (big && !calm) for (let i = 0; i < 34; i++) { const q = ((t - O.last.at) * .5 + (i * .618) % 1) % 1, x = ((i * .377) % 1 - .5) * 560; c.globalAlpha = 1 - q; icon(c, i % 3 ? 'coin' : O.last.out.kind === 'seven' ? 'seven' : 'coin', x, 10 + q * 420, 20); } c.restore();
  }
  return { floorOf, people, hud, vinny, sleeper, machine, hisMachine, cabinet, stool, statues, key };
};
