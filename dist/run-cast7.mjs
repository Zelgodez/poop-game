// The nine hidden butts, drawn. Rules are in run-secrets.mjs. kit holds the brushes from run-view.mjs.
const TAU = Math.PI * 2, PI = Math.PI, { cos, sin, floor, min, max, abs, hypot, sqrt } = Math, mix = n => { const x = sin(n * 127.1) * 43758.5453; return x - floor(x); };

/** Drawn below the crease, clipped to the body. */
export const UNDER7 = ['cob', 'patched', 'tables', 'maw'];
export const deco7 = ({ INK, oval, ink, circle, box, poly, stroke, star }) => {
  /** The disc of the flying saucer, with a hole in the middle for what sits in it. Its middle is at 0, 12. */
  const disc = c => {
    const hoop = (y, a, b, x, z, fill) => { c.beginPath(); c.ellipse(0, y, a, b, 0, 0, TAU); c.ellipse(0, y, x, z, 0, 0, TAU, true); c.fillStyle = fill; c.fill(); };
    hoop(19, 196, 52, 124, 15, INK); hoop(18, 188, 44, 131, 19, '#8ea3ba'); hoop(11, 188, 42, 131, 19, '#dfe8f2'); hoop(10, 180, 36, 134, 21, '#f6fbff');
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 51, y = 15 + sqrt(1 - (x / 172) ** 2) * 33; circle(c, x, y, 9.5); ink(c, ['#ffe25e', '#ff5f8a', '#7dff9a'][i % 3], 4.5); oval(c, x - 3, y - 3.5, 2.8, 2.8, '#fff'); }
  };
  const sh = (c, d, f, w) => { const p = new Path2D(d); c.lineJoin = 'round'; if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(p); } c.fillStyle = f; c.fill(p); };
  /** Draw in units of a hundredth of the radius. */
  const units = (c, r, fn) => { c.save(); c.scale(r / 100, r / 100); fn(); c.restore(); };
  const puff = (c, x, y, z) => { for (const [a, b, q] of [[-.5, .1, .55], [.5, .05, .55], [0, -.45, .6], [0, .4, .5]]) { circle(c, x + a * z, y + b * z, q * z); ink(c, '#fffbe6', z * .22); } for (const [a, b, q] of [[-.5, .1, .55], [.5, .05, .55], [0, -.45, .6], [0, .4, .5]]) oval(c, x + a * z, y + b * z, q * z, q * z, '#fffbe6'); oval(c, x, y + z * .05, z * .28, z * .2, '#e9a32a'); };
  return {
    // Corn on the cob, husk and all.
    'cob:back'(c, r) { units(c, r, () => { for (const s of [-1, 1]) { sh(c, `M${s * 40} 90Q${s * 170} 120 ${s * 196} -20Q${s * 150} 20 ${s * 108} 24Z`, '#7cb342', 5); sh(c, `M${s * 10} 96Q${s * 110} 170 ${s * 168} 78Q${s * 110} 84 ${s * 70} 50Z`, '#94cc52', 5); } }); },
    cob(c, r, body) { c.save(); c.clip(body); units(c, r, () => { for (let y = -110; y < 120; y += 27) for (let x = -176 + (floor(y / 27) & 1) * 14; x < 180; x += 29) { box(c, x, y, 25, 23, 9); c.fillStyle = mix(x * 3 + y) > .8 ? '#ffe98c' : mix(x + y * 7) > .75 ? '#f3b52c' : '#ffd23d'; c.fill(); c.strokeStyle = '#c98a16'; c.lineWidth = 2.5; c.stroke(); oval(c, x + 9, y + 7, 5, 3.5, '#fff8d0'); } c.globalAlpha = .22; oval(c, 0, 118, 190, 60, '#a45c00'); c.globalAlpha = 1; }); c.restore(); units(c, r, () => { puff(c, -92, -104, 24); puff(c, -44, -112, 28); puff(c, 60, -112, 25); puff(c, 104, -88, 19); sh(c, 'M-20 -98Q-4 -112 16 -98Q20 -66 10 -60Q2 -56 2 -72Q-4 -80 -8 -66Q-16 -58 -18 -74Z', '#ffeb7a', 4); }); },
    // A flying saucer all the way round the cheeks: the far side of the disc is behind them, the near side in front, and the driver has a small dome on top.
    'saucer:back'(c, r) { units(c, r, () => disc(c)); },
    saucer(c, r) { units(c, r, () => {
      for (const s of [-1, 1]) for (const [x, y] of [[106, -30], [86, -62]]) { circle(c, s * x, y, 4.5); c.fillStyle = '#2b3a5888'; c.fill(); }
      const dome = new Path2D('M-56 -74C-66 -190 66 -190 56 -74C32 -60 -32 -60 -56 -74Z'); c.fillStyle = '#1d4a63'; c.fill(dome); c.save(); c.clip(dome);
      oval(c, 0, -62, 32, 28, INK); oval(c, 0, -62, 27, 23, '#5cc24f'); c.beginPath(); c.moveTo(0, -78); c.bezierCurveTo(-26, -80, -41, -99, -38, -118); c.bezierCurveTo(-32, -147, 32, -147, 38, -118); c.bezierCurveTo(41, -99, 26, -80, 0, -78); c.closePath(); ink(c, '#7dea6c', 6);
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 17, -109, 10, 14.5, s * .5, 0, TAU); c.fillStyle = INK; c.fill(); oval(c, s * 17 - 2.5, -114, 3.6, 4.500, '#fff'); } c.beginPath(); c.arc(0, -94, 7, .2, PI - .2); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.restore();
      c.fillStyle = '#a6f4ff33'; c.fill(dome); c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke(dome); c.beginPath(); c.ellipse(-42, -122, 4.5, 15, .34, 0, TAU); c.fillStyle = '#ffffffcc'; c.fill();
      c.beginPath(); c.moveTo(-62, -80); c.quadraticCurveTo(0, -50, 62, -80); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 18; c.stroke(); c.strokeStyle = '#dfe8f2'; c.lineWidth = 8; c.stroke();
      c.save(); c.beginPath(); c.rect(-230, 12, 460, 120); c.clip(); c.beginPath(); c.ellipse(0, 26, 146, 42, 0, .25, PI - .25); c.strokeStyle = '#1d335855'; c.lineWidth = 24; c.stroke(); disc(c); c.restore();
    }); },
    // The hat, the glasses and the bandages are easy to see.
    outline(c, r, body) { units(c, r, () => { for (const [x, y, w, q] of [[-64, 46, 100, .16], [-60, 68, 92, .06], [66, 48, 96, -.12]]) { c.save(); c.translate(x, y); c.rotate(q); box(c, -w / 2, -9, w, 18, 5); ink(c, '#fffdf2', 5); stroke(c, '#d8d2bd', 2.5, [-w * .3, 0], [w * .3, 0]); c.restore(); }
      sh(c, 'M-116 -92Q0 -130 116 -92L112 -76Q0 -108 -112 -76Z', '#6a4a35', 7); sh(c, 'M-66 -98Q-72 -168 -30 -170Q0 -154 30 -170Q72 -168 66 -98Q0 -118 -66 -98Z', '#8a6246', 7); sh(c, 'M-68 -110Q0 -130 68 -110L66 -95Q0 -116 -66 -95Z', '#2b2233', 0);
      for (const s of [-1, 1]) { sh(c, `M${s * 14} -44H${s * 104}Q${s * 106} 8 ${s * 60} 8Q${s * 18} 8 ${s * 14} -44Z`, '#241c2e', 6); stroke(c, '#7b8cab', 7, [s * 36, -30], [s * 30, -12]); } stroke(c, INK, 9, [-18, -38], [18, -38]); }); void body; void star; },
    // Teeth all the way round, and stars going down.
    maw(c, r, body) { c.save(); c.clip(body); units(c, r, () => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .3 + k * 2.1, d = 8 + i * 1.7; c.lineTo(s * 74 + cos(a) * d * s, -42 + sin(a) * d * .8); } c.strokeStyle = '#8f6bbb'; c.lineWidth = 5; c.stroke(); } }); c.restore(); },
    // The seat of power, with a high back.
    'seated:back'(c, r) { units(c, r, () => { sh(c, 'M-112 60L-124 -120L-84 -150L-60 -120L-30 -164L0 -186L30 -164L60 -120L84 -150L124 -120L112 60Z', '#e0a526', 8); sh(c, 'M-86 40L-92 -98Q0 -146 92 -98L86 40Z', '#b8263c', 6); for (const [x, y] of [[-50, -88], [0, -104], [50, -88]]) { circle(c, x, y, 8); ink(c, '#ffd75e', 4); } for (const [x, y, f] of [[-124, -124, '#5fb0ff'], [0, -188, '#ff5f6e'], [124, -124, '#5fb0ff']]) { circle(c, x, y, 13); ink(c, f, 5); oval(c, x - 4, y - 4, 4, 4, '#fff'); } for (const s of [-1, 1]) { box(c, s * 146 - 15, 0, 30, 76, 10); ink(c, '#e0a526', 7); } }); },
    seated(c, r) { units(c, r, () => { for (const s of [-1, 1]) { box(c, s * 138 - 30, -20, 60, 28, 13); ink(c, '#ffd75e', 7); circle(c, s * 140, -6, 9); ink(c, '#b8263c', 4); } sh(c, 'M-52 -90L-60 -140L-30 -116L0 -150L30 -116L60 -140L52 -90Q0 -76 -52 -90Z', '#ffe27a', 7); for (const [x, f] of [[-30, '#ff5f6e'], [0, '#7dea9c'], [30, '#5fb0ff']]) { circle(c, x, -97, 7); ink(c, f, 3.5); } for (const [x, y] of [[-88, -44], [82, 36]]) star(c, x, y, 13, '#fffbe0'); }); },
    // Wings, a halo and a clean conscience.
    'halo:back'(c, r) { units(c, r, () => { c.globalAlpha = .5; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; poly(c, [cos(a) * 80, sin(a) * 80 - 10], [cos(a + .1) * 200, sin(a + .1) * 176 - 10], [cos(a - .1) * 200, sin(a - .1) * 176 - 10]); c.fillStyle = '#fff2b0'; c.fill(); } c.globalAlpha = 1; for (const s of [-1, 1]) { c.save(); c.scale(s, 1); sh(c, 'M104 20C96 -40 112 -116 178 -146Q196 -150 194 -130Q193 -112 182 -98Q198 -96 193 -76Q188 -58 172 -48Q188 -42 180 -24Q172 -8 154 -4Q166 6 154 18Q136 32 104 20Z', '#ffffff', 7); for (const d of ['M182 -98Q156 -88 140 -66', 'M172 -48Q150 -42 136 -26', 'M154 -4Q140 -2 130 6']) { c.beginPath(); c.stroke(new Path2D(d)); } c.restore(); } }); },
    halo(c, r) { units(c, r, () => { c.beginPath(); c.ellipse(0, -138, 60, 17, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 19; c.stroke(); c.strokeStyle = '#ffd84f'; c.lineWidth = 10; c.stroke(); sh(c, 'M-150 -20Q0 60 150 -20L146 10Q0 92 -146 10Z', '#ffd24a', 6); for (const x of [-96, -48, 48, 96]) star(c, x, 26 - (x / 40) ** 2 * 3, 10, '#fff8d8'); circle(c, 0, 48, 19); ink(c, '#fffdf2', 5); stroke(c, '#d79a1c', 6, [0, 37], [0, 60]); stroke(c, '#d79a1c', 6, [-8, 45], [8, 45]); for (const s of [-1, 1]) { stroke(c, INK, 5, [s * 82, -46], [s * 70, -39], [s * 58, -46]); oval(c, s * 96, -26, 12, 7, '#ffb7a8'); } }); },
    // Wood, steel, porcelain, and somebody's old trousers.
    patched(c, r, body) { c.save(); c.clip(body); units(c, r, () => {
      c.fillStyle = '#b98048'; c.fillRect(-190, -120, 190, 130); for (let i = 0; i < 5; i++) { stroke(c, '#7d4f28', 5, [-190, -92 + i * 26], [0, -96 + i * 26]); } oval(c, -96, -56, 13, 7, '#7d4f28'); oval(c, -96, -56, 7, 3.5, '#b98048');
      c.fillStyle = '#a9b7c6'; c.fillRect(0, -120, 190, 130); c.globalAlpha = .5; c.fillStyle = '#e8f0f8'; poly(c, [40, -120], [84, -120], [24, 10], [0, 10], [0, -20]); c.fill(); c.globalAlpha = 1; for (const [x, y] of [[24, -72], [64, -84], [108, -70], [134, -30], [24, -10], [110, -8]]) { circle(c, x, y, 6); ink(c, '#dfe8f2', 3); }
      c.fillStyle = '#4f7fc0'; c.fillRect(-190, 10, 190, 120); for (let i = 0; i < 9; i++) stroke(c, '#7fa9de', 3, [-180 + i * 22, 10], [-200 + i * 22, 120]); box(c, -108, 28, 54, 46, 6); c.fillStyle = '#e8584f'; c.fill(); c.setLineDash([8, 6]); c.strokeStyle = '#fff3c4'; c.lineWidth = 4; c.stroke(); c.setLineDash([]);
      c.fillStyle = '#fbfdff'; c.fillRect(0, 10, 190, 120); stroke(c, '#9db0c4', 4, [70, 12], [58, 40], [80, 56], [66, 92]); stroke(c, '#9db0c4', 4, [80, 56], [106, 60]); oval(c, 112, 34, 16, 9, '#dbe9f4');
      stroke(c, INK, 6, [-190, 10], [190, 10]); }); c.restore(); units(c, r, () => { for (let i = 0; i < 12; i++) { const x = -132 + i * 24; if (abs(x) > 8) stroke(c, '#fff3c4', 5, [x, 0], [x + 5, 20]); } circle(c, 126, -76, 17); ink(c, '#ffd24a', 5); oval(c, 126, -76, 6, 6, INK); }); },
    // One cheek plays cards and the other never stops spinning.
    tables(c, r, body) { c.save(); c.clip(body); units(c, r, () => {
      c.fillStyle = '#1f7a4a'; c.fillRect(-190, -120, 190, 250); c.strokeStyle = '#8fe0ae'; c.lineWidth = 4; c.beginPath(); c.ellipse(-68, -10, 74, 80, 0, 0, TAU); c.stroke(); c.save(); c.translate(-72, -12); for (const [q, red] of [[-.3, 1], [.12, 0]]) { c.save(); c.rotate(q); c.translate(q * 60, 0); box(c, -26, -36, 52, 72, 7); ink(c, '#fffdf4', 5); if (red) sh(c, 'M0 18L-18 -2Q-20 -18 -8 -18Q0 -18 0 -8Q0 -18 8 -18Q20 -18 18 -2Z', '#d8324f', 0); else sh(c, 'M0 -20L18 2Q20 16 8 14L4 10L8 22H-8L-4 10L-8 14Q-20 16 -18 2Z', INK, 0); c.restore(); } c.restore();
      c.save(); c.beginPath(); c.rect(0, -140, 200, 280); c.clip(); c.translate(68, -10); for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 118, i / 16 * TAU, (i + 1) / 16 * TAU); c.closePath(); c.fillStyle = i === 0 ? '#2fa55e' : i % 2 ? '#c8313f' : '#241c2e'; c.fill(); } circle(c, 0, 0, 58); c.fillStyle = '#8a4b22'; c.fill(); c.strokeStyle = '#ffd24a'; c.lineWidth = 6; c.stroke(); for (let i = 0; i < 4; i++) stroke(c, '#ffd24a', 7, [0, 0], [cos(i * PI / 2) * 40, sin(i * PI / 2) * 40]); circle(c, 0, 0, 13); ink(c, '#ffe88a', 4); circle(c, 60, -44, 9); ink(c, '#fff', 3); c.restore(); }); c.restore(); },
    'tables:back'(c, r) { units(c, r, () => { c.beginPath(); c.ellipse(0, -66, 116, 96, 0, PI, 0); c.closePath(); ink(c, '#a3203a', 8); for (let i = 0; i < 9; i++) { const a = PI + (i + .5) / 9 * PI; circle(c, cos(a) * 100, -66 + sin(a) * 80, 9); ink(c, i % 2 ? '#fff6c8' : '#ffd24a', 4); } }); },
    // Black shirt, black jeans, gold horn, and the mustache.
    vinnyfit(c, r, body) { c.save(); c.clip(body); units(c, r, () => {
      sh(c, 'M-200 4L-40 -14L0 58L40 -14L200 4V140H-200Z', '#2a2833', 6); c.fillStyle = '#23222e'; c.fillRect(-200, 70, 400, 90); stroke(c, INK, 5, [-200, 70], [200, 70]); c.setLineDash([8, 6]); stroke(c, '#5a5870', 3, [-160, 88], [-34, 88]); stroke(c, '#5a5870', 3, [160, 88], [34, 88]); c.setLineDash([]); stroke(c, '#16151e', 6, [0, 74], [0, 120]); box(c, -200, 60, 400, 17, 2); ink(c, '#14131b', 4); box(c, -16, 58, 32, 21, 4); ink(c, '#ffd24a', 4); }); c.restore();
      units(c, r, () => { oval(c, -46, -76, 28, 12, '#ffe6cf'); for (const s of [-1, 1]) sh(c, `M${s * 12} 34L${s * 34} -22L${s * 92} -34L${s * 84} 6L${s * 44} 14Z`, '#3a3745', 6);
        stroke(c, '#5a3a28', 3.5, [-10, 4], [-4, 14]); stroke(c, '#5a3a28', 3.5, [9, 6], [3, 16]); c.beginPath(); c.moveTo(-34, -8); c.quadraticCurveTo(0, 34, 34, -8); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#ffd24a'; c.lineWidth = 5; c.stroke(); sh(c, 'M-9 12H10Q19 34 3 58Q-2 66 -9 68Q1 46 -5 32Q-11 22 -9 12Z', '#ffd24a', 5); stroke(c, '#fff3b0', 3, [5, 20], [5, 38]);
        for (const s of [-1, 1]) { oval(c, s * 40, -56, 13, 14, '#fff'); oval(c, s * 40 + 3, -54, 7, 8, INK); oval(c, s * 40 + 5, -57, 2.5, 2.5, '#fff'); stroke(c, '#17151d', 10, [s * 62, -78], [s * 24, -74]); }
        sh(c, 'M0 -30Q-26 -48 -56 -26Q-74 -14 -92 -30Q-86 2 -50 0Q-18 0 0 -18Q18 0 50 0Q86 2 92 -30Q74 -14 56 -26Q26 -48 0 -30Z', '#17151d', 5); stroke(c, '#4a4658', 3.5, [-22, -28], [-48, -16]); stroke(c, '#4a4658', 3.5, [22, -28], [48, -16]); }); },
  };
};
/** What goes over the crease: the mouth of the Pit covers it. Drawn on the sprite last of all. */
export const last7 = (c, def, r, { INK, oval, ink, poly, star }) => {
  if (def.deco !== 'maw') return; c.save(); c.scale(r / 100, r / 100); c.beginPath(); c.ellipse(0, 22, 86, 50, 0, 0, TAU); ink(c, '#140a22', 9); c.save(); c.beginPath(); c.ellipse(0, 22, 82, 46, 0, 0, TAU); c.clip(); for (let i = 3; i > 0; i--) oval(c, 0, 30, 22 * i, 11 * i, ['#4a2f73', '#33205a', '#22143f'][i - 1]); for (const [x, y] of [[-44, 24], [34, 10], [12, 42], [-10, 16]]) star(c, x, y, 5, '#ffe98a');
  for (let i = 0; i < 7; i++) { const x = -72 + i * 24; poly(c, [x - 12, -36], [x + 12, -36], [x, 4 - abs(i - 3) * 2]); ink(c, '#fffdf0', 4); poly(c, [x - 12, 80], [x + 12, 80], [x, 44 + abs(i - 3) * 2]); ink(c, '#fffdf0', 4); } c.restore(); c.beginPath(); c.ellipse(0, 22, 86, 50, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); for (const s of [-1, 1]) { oval(c, s * 66, -60, 17, 18, '#fff'); oval(c, s * 62, -56, 8, 9, INK); } c.restore();
};

// ---- How they move -----------------------------------------------------------------
export function pose7(kind, p, t, o) {
  const on = p.moving, run = sin(t * 13);
  if (kind === 'popping') { o.y = -(p.air || 0) * 38 * (p.low || 1); o.rot = (p.air || 0) * sin(t * 9) * .22; o.sx = p.air ? 1 - .14 * p.air : on ? 1.2 : 1 + sin(t * 30) * .012; o.legs = 0; o.tuck = p.air; }
  if (kind === 'hover') { o.y = -17 - sin(t * 2.6) * 4; o.rot = p.vx * .0013 + sin(t * 1.9) * .05; o.sx = 1; o.show = false; }
  if (kind === 'sneak') { o.sx = on ? 1 + sin(t * 9) * .05 : 1; o.y = on ? -abs(sin(t * 9)) * 6 : 0; o.legs = on ? sin(t * 9) * 1.5 : 0; o.rot = on ? sin(t * 9) * .05 : 0; }
  if (kind === 'gulp') { o.y = on ? -abs(sin(t * 8)) * 5 : 0; o.rot = on ? sin(t * 8) * .09 : 0; o.sx = 1 + (p.chew || 0) * .5 + sin(t * 3) * .02; o.legs = on ? sin(t * 8) * 1.4 : 0; o.stance = .62; }
  if (kind === 'reign') { o.y = on ? -abs(sin(t * 7)) * 4 : 0; o.rot = on ? sin(t * 7) * .045 : 0; o.legs = on ? sin(t * 7) * 1.4 : 0; }
  if (kind === 'bless') { o.y = -13 - sin(t * 2) * 5; o.rot = p.vx * .0007; o.sx = 1; o.dangle = sin(t * 2.2); }
  if (kind === 'refit') { o.rot += on ? sin(t * 26) * .025 : 0; o.legs = on ? run * 1.1 : 0; }
  if (kind === 'croupier') { o.y = on ? -abs(sin(t * 10)) * 5 : -abs(sin(t * 4)) * 2; o.rot = on ? sin(t * 10) * .07 : 0; }
  if (kind === 'swagger') { o.y = on ? -abs(sin(t * 7.5)) * 5 : -abs(sin(t * 3.4)) * 1.5; o.rot = on ? sin(t * 7.5) * .13 : sin(t * 1.7) * .03; o.sx = on ? 1 + cos(t * 7.5) * .05 : 1; o.legs = on ? sin(t * 7.5) * 1.5 : 0; o.stance = .6; }
  return o;
}
/** Over the body: the parts of the Butt of Theseus, the game the House is playing. */
export function onTop7(c, kit, def, p, r, t, o, calm) {
  if (def.move === 'refit') (p.gear || []).forEach((g, i, l) => { const a = -PI / 2 + (i - (l.length - 1) / 2) * .62, z = r * (g.evo ? .92 : .74), x = p.x + cos(a) * r * 1.5, y = p.y + o.y + sin(a) * r * 1.35 + (calm ? 0 : sin(t * 3 + i) * 2); kit.stroke(c, kit.INK, r * .16, [p.x + cos(a) * r * .9, p.y + o.y + sin(a) * r * .8], [x, y]); kit.stroke(c, '#b9c4ce', r * .08, [p.x + cos(a) * r * .9, p.y + o.y + sin(a) * r * .8], [x, y]); if (g.evo) { kit.circle(c, x, y, z * .56); c.fillStyle = '#ffe25e'; c.fill(); } c.drawImage(kit.picture(g.icon, 64), x - z / 2, y - z / 2, z, z); });
  if (def.move === 'croupier' && p.game !== undefined) { const z = r * 1.05, y = p.y + o.y - r * 2.1; kit.circle(c, p.x, y, z * .62); kit.ink(c, '#fff6d8', 3); c.drawImage(kit.picture(['dice', 'cardfan', 'wheel', 'seven'][p.game], 64), p.x - z / 2, y - z / 2, z, z); }
  if (def.move === 'hover' && !calm) for (let i = 0; i < 3; i++) { const u = (t * 1.5 + i / 3) % 1; c.beginPath(); c.ellipse(p.x, p.y + o.y + r * (1.05 + u * .7), r * (.4 + u * .45), r * .16, 0, 0, TAU); c.strokeStyle = `rgba(125,255,154,${.8 * (1 - u)})`; c.lineWidth = 3; c.stroke(); }
}
export const shots7 = ({ ink, circle, oval }) => ({ popcorn: c => { const l = [[-10, 2, 12], [10, 0, 12], [0, -11, 13], [1, 10, 11]]; for (const [x, y, q] of l) { circle(c, x, y, q); ink(c, '#fffbe6', 4); } for (const [x, y, q] of l) oval(c, x, y, q, q, '#fffbe6'); oval(c, 0, 1, 6, 5, '#e9a32a'); } });
export const WAVE7 = { holy: '#fff2b0', popped: '#fff6bf' };
export function trail7(c, z, t, { oval }) {
  if (!['wine', 'whiskey', 'blaze'].includes(z.look)) return false; const u = z.life / z.max, k = min(1, (z.max - z.life) * 8 + .3), R = z.r * k;
  c.globalAlpha = min(1, u * 2) * .85; const [edge, fill, shine] = { wine: ['#5a0f28', '#a3264a', '#e2708f'], whiskey: ['#8a5210', '#e0962e', '#ffd98a'], blaze: ['#b5380e', '#ff8a2a', '#ffe07a'] }[z.look]; oval(c, 0, 0, R * 1.04, R * .74, edge); oval(c, 0, -1, R * .95, R * .65, fill); oval(c, -R * .3, -R * .22, R * .3, R * .1, shine); for (let i = 0; i < 5; i++) { const a = i * 1.26 + z.seed; oval(c, cos(a) * R * 1.12, sin(a) * R * .8, R * .1, R * .075, fill); }
  if (z.look === 'blaze') for (let i = 0; i < 5; i++) { const a = i * 1.26 + z.seed, h = R * (.42 + .12 * sin(t * 13 + i * 2)); c.beginPath(); const x = cos(a) * R * .55, y = sin(a) * R * .36; c.moveTo(x - h * .4, y); c.quadraticCurveTo(x - h * .5, y - h * .7, x, y - h * 1.5); c.quadraticCurveTo(x + h * .5, y - h * .7, x + h * .4, y); c.fillStyle = i % 2 ? '#ffd24a' : '#ff6a2a'; c.fill(); } return true;
}
/** Under everybody. */
export function under7(c, run, t, kit) {
  const p = run.p, s = run.sup;
  for (const e of run.enemies) if (e.taken && !e.dead) { const w = e.r * 1.15, h = 210; c.beginPath(); c.moveTo(e.x - w * .35, e.y - h); c.lineTo(e.x + w * .35, e.y - h); c.lineTo(e.x + w, e.y + e.r * .7); c.lineTo(e.x - w, e.y + e.r * .7); c.closePath(); c.fillStyle = '#7dff9a55'; c.fill(); kit.oval(c, e.x, e.y + e.r * .7, w, w * .32, '#b8ffc855'); }
  for (const e of run.ents) if (e.kind === 'abductor') { const k = min(1, e.age * 4, e.life * 4); kit.oval(c, e.x, e.y + 20, 150 * k, 88 * k, '#7dff9a44'); c.beginPath(); c.ellipse(e.x, e.y + 20, 150 * k, 88 * k, 0, 0, TAU); c.strokeStyle = '#b8ffc8'; c.lineWidth = 4; c.stroke(); }
  if (s?.id === 'pit') { const k = min(1, s.t * 3, (s.time - s.t) * 4); for (let i = 0; i < 5; i++) { const u = 1 - (t * .8 + i / 5) % 1; c.beginPath(); c.ellipse(p.x, p.y + 10, 430 * u * k, 300 * u * k, 0, 0, TAU); c.strokeStyle = `rgba(120,80,170,${(1 - u) * .7})`; c.lineWidth = 10; c.stroke(); } kit.oval(c, p.x, p.y + 10, 130 * k, 92 * k, '#1b1230cc'); for (let i = 0; i < 14; i++) { const u = 1 - (t * 1.1 + mix(i)) % 1, a = i * 2.4 + u * 3; kit.star(c, p.x + cos(a) * 300 * u * k, p.y + 10 + sin(a) * 210 * u * k, 9 * u + 3, '#ffe98a'); } }
  if (s?.id === 'holy') { const k = min(1, s.t * 4, (s.time - s.t) * 3); c.globalAlpha = .55 * k; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .3; kit.poly(c, [p.x, p.y], [p.x + cos(a) * 330, p.y + sin(a) * 250], [p.x + cos(a + .24) * 330, p.y + sin(a + .24) * 250]); c.fillStyle = '#fff2b0'; c.fill(); } c.globalAlpha = 1; }
  if (run.style.own && run.p.hidden > 0) { c.beginPath(); c.ellipse(p.x, p.y + 28, 34, 12, 0, 0, TAU); c.strokeStyle = '#cfe6f2'; c.lineWidth = 3; c.setLineDash([6, 7]); c.stroke(); c.setLineDash([]); }
}
/** Among and above everybody. */
export function over7(c, run, t, kit) {
  const { INK, oval, ink, circle, box, stroke, picture } = kit, p = run.p;
  for (const b of run.blasts) if (b.kind === 'popped') { const q = 1 - max(0, b.at - t) / max(.05, b.at - b.from), z = 26 + 44 * q; c.save(); c.translate(b.x, b.y - q * 12); c.rotate(b.x + q * 2); c.drawImage(picture('popcorn', 96), -z / 2, -z / 2, z, z); c.restore(); }
  for (const e of run.ents) {
    if (e.kind === 'toast' && !(e.wait > 0) && !e.done) { c.save(); c.translate(e.x, e.y - (e.high || 0)); c.rotate(e.age * 9); c.drawImage(picture(e.wine ? 'wineglass' : 'whiskey', 64), -20, -20, 40, 40); c.restore(); }
    if (e.kind === 'ally') { const k = min(1, e.age * 4, e.life * 2), z = 118, hop = e.hop && t - e.hop < .3 ? sin((t - e.hop) / .3 * PI) * -26 : -abs(sin(e.age * 7)) * 6; c.globalAlpha = k; oval(c, e.x, e.y + 42, 40, 11, '#0f203055'); c.beginPath(); c.ellipse(e.x, e.y + 42, 46, 14, 0, 0, TAU); c.strokeStyle = '#ffd84f'; c.lineWidth = 4; c.stroke(); c.save(); c.translate(e.x, e.y + hop); c.scale(e.face || 1, 1); c.drawImage(kit.foe(e.def), -z / 2, -z / 2, z, z); c.restore(); c.drawImage(picture('crown', 48), e.x - 13, e.y - 72 + hop, 26, 26); c.globalAlpha = 1; }
    if (e.kind === 'abductor') { const k = min(1, e.age * 3, e.life * 3), y = e.y - 190 - (1 - k) * 260, g = c.createLinearGradient(0, y, 0, e.y + 40); g.addColorStop(0, '#b8ffc8aa'); g.addColorStop(1, '#7dff9a22'); c.beginPath(); c.moveTo(e.x - 42, y + 20); c.lineTo(e.x + 42, y + 20); c.lineTo(e.x + 150 * k, e.y + 20); c.lineTo(e.x - 150 * k, e.y + 20); c.closePath(); c.fillStyle = g; c.fill(); c.drawImage(kit.still(run.butt), e.x - 110, y - 110, 220, 220); }
    if (e.kind === 'portable') portable(c, e, t, kit);
    if (e.kind === 'guy') guy(c, e, t, kit);
  }
  if (run.sup?.id === 'unseen') { c.globalAlpha = .5; for (let i = 0; i < 3; i++) { const u = (t * 2 + i / 3) % 1, a = i * 2.1 + floor(t * 2 + i / 3) * 1.7; c.drawImage(picture('unseen', 64), p.x + cos(a) * 120 * u - 16, p.y + sin(a) * 80 * u - 16, 32, 32); } c.globalAlpha = 1; }
  void stroke; void box; void circle; void ink; void INK;
}
/** A slot machine on a hand truck. */
function portable(c, e, t, { INK, oval, ink, circle, box, stroke, picture }) {
  const q = min(1, e.age / 1), x = e.x + e.from * (1 - q) ** 2, y = e.y, roll = q < 1, k = min(1, e.life * 2), paid = e.paid; c.save(); c.globalAlpha = k; c.translate(x, y); oval(c, 0, 30, 54, 12, '#0f203055'); if (roll) c.rotate(sin(t * 24) * .04 - Math.sign(e.from) * .12);
  stroke(c, INK, 11, [-44, 26], [-44, -92], [-58, -100]); stroke(c, '#5a6b80', 5, [-44, 26], [-44, -92], [-58, -100]); for (const s of [-1, 1]) { circle(c, s * 32, 26, 12); ink(c, '#3a4252', 4); oval(c, s * 32 + cos(t * 10) * 3, 26, 4, 4, '#c9d3dc'); } box(c, -40, -92, 80, 112, 12); ink(c, '#c8313f', 6); box(c, -34, -112, 68, 26, 10); ink(c, paid ? '#ffe25e' : '#ffd24a', 5); c.drawImage(picture('horn', 48), -11, -111, 22, 22); box(c, -33, -72, 66, 36, 5); ink(c, '#fffaf0', 4);
  for (let i = 0; i < 3; i++) { const spin = e.age < 1.1 + i * .35, id = spin ? ['coin', 'seven', 'bolt', 'wheel'][floor(t * 15 + i * 1.7) % 4] : e.face; c.drawImage(picture(id, 48), -30 + i * 21, -64, 19, 19); } box(c, -26, -22, 52, 20, 5); ink(c, '#8c1a2c', 4); const pull = e.age > .9 && e.age < 1.3; stroke(c, INK, 9, [40, -40], [56, pull ? -24 : -66]); stroke(c, '#c9d3dc', 4, [40, -40], [56, pull ? -24 : -66]); circle(c, 56, pull ? -24 : -68, 8); ink(c, '#ff4d4d', 4);
  if (paid) for (let i = 0; i < 6; i++) { const u = (t * 1.8 + i / 6) % 1; c.drawImage(picture('coin', 48), (mix(i) - .5) * 90 * u - 8, -10 - sin(u * PI) * 60 + u * 40, 17, 17); } c.restore();
}
/** Vinny on the phone. */
function guy(c, e, t, kit) {
  const v = { x: e.x, y: e.y, state: 'walk', step: e.step || 0, face: e.face || 1, drink: e.drink, cheer: e.state === 'wait' && (e.t || 0) - e.at > 1 ? t - .5 : undefined }; kit.vinny(c, v, t, kit.calm);
  if (e.state === 'call') { const s = v.face; kit.box(c, e.x - s * 18 - 6, e.y - 72, 12, 24, 4); kit.ink(c, '#2b3a58', 3); kit.oval(c, e.x - s * 18, e.y - 64, 3, 5, '#7df0ff'); for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(e.x - s * 18, e.y - 66, 9 + i * 6, s > 0 ? PI - .6 : -.6, s > 0 ? PI + .6 : .6); c.strokeStyle = `rgba(255,255,255,${.4 + .5 * abs(sin(t * 6 - i))})`; c.lineWidth = 3; c.stroke(); } }
  if (e.say) { c.font = '800 16px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(e.say).width + 26, y = e.y - 118; kit.box(c, e.x - w / 2, y - 17, w, 34, 12); kit.ink(c, '#fffdf4', 4); kit.poly(c, [e.x - 7, y + 16], [e.x + 8, y + 16], [e.x, y + 28]); c.fillStyle = '#fffdf4'; c.fill(); c.fillStyle = kit.INK; c.fillText(e.say, e.x, y + 1); }
  void hypot;
}
