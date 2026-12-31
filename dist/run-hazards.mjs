// How boss attacks look on the floor. Where they hurt is decided in run-fight.mjs; this only draws them.
// Every warning reads without its color: a dashed edge, chevrons that run the way it will go, and a fill that grows
// until it strikes. The safe spot is always the drawn sign in a solid ring.
import { place, armAt, holeAt } from './run-fight.mjs';
const TAU = Math.PI * 2, { sin, cos, min, max, abs, ceil } = Math, INK = '#1b1530', clamp = n => max(0, min(1, n));
/** look: [body, highlight, what it is made of, a picture that rides along]. */
const LOOKS = {
  oil: ['#3a3346', '#8f84ad', 'wet'], suds: ['#8fd6ea', '#ffffff', 'wet', 'bubbles'], wire: ['#3c3f4c', '#ffd24a', 'rope'], ink: ['#24304f', '#7fa2ea', 'wet'], tape: ['#ffd84a', '#1b1530', 'tape'], stamp: ['#c43a48', '#ffd6d6', 'stamp'], glass: ['#a8def0', '#ffffff', 'shard', 'crystal'], crack: ['#4a3a4a', '#d9c7e8', 'crack'],
  water: ['#3b9ad8', '#d6f4ff', 'wet', 'drop'], chalk: ['#e9eef4', '#ffffff', 'dust'], swarm: ['#4d5b34', '#c9e27a', 'crowd', 'foe:fly'], rats: ['#5f5562', '#d9cfe0', 'crowd', 'foe:rat'], grease: ['#d9a13c', '#fff0b0', 'wet'], fire: ['#e8602a', '#ffe06a', 'fire', 'flame'], junk: ['#7d7455', '#d9cfa0', 'gas'], gas: ['#7fae3c', '#e2f7a0', 'gas'], tentacle: ['#8a4f9c', '#f0b8f0', 'limb'], trunk: ['#9a6a4a', '#e0b890', 'limb'],
  snow: ['#cfe6f4', '#ffffff', 'dust'], ice: ['#7fcdf0', '#f0fcff', 'shard', 'ice'], glitter: ['#f08ad0', '#fff3b0', 'spark', 'star'], mane: ['#f27ac0', '#bff0ff', 'hair'], light: ['#ffe9a0', '#ffffff', 'beam'], rope: ['#b8324a', '#ffd0a0', 'rope'], felt: ['#1f8a5a', '#bdf5d0', 'cloth', 'chip'], poop: ['#8a5630', '#e2b07a', 'wet', 'poop'], sewage: ['#7d6a2e', '#dccf7a', 'wet'], sound: ['#6a58d8', '#e6dcff', 'sound', 'note'], dirt: ['#8a7a4e', '#dfd3a0', 'dust'],
  cut: ['#dfe8f0', '#ffffff', 'cut'], dots: ['#f4efe4', '#8a7f9a', 'dots'], metal: ['#8d9cac', '#eef4fa', 'solid', 'nut'], laser: ['#ff3a5a', '#ffe0e6', 'beam'], paper: ['#f6f1e4', '#b9ae97', 'cloth', 'paper'], data: ['#2f6fe0', '#c6f3ff', 'pixel', 'pixel'], text: ['#ffffff', '#3b6fe8', 'text'], red: ['#ff4d5e', '#ffd8dc', 'pixel'], green: ['#3fc46a', '#d8ffe4', 'pixel'], blue: ['#4a7cff', '#d8e4ff', 'pixel'], acid: ['#8bd130', '#f0ffb0', 'wet', 'petri'], marker: ['#fff25a', '#c9b800', 'stroke'], wall: ['#8e93a8', '#e2e6f2', 'solid'], redact: ['#1c1b26', '#6a6880', 'stroke'],
  belt: ['#3a3d48', '#a8b0c0', 'belt'], coffee: ['#6b4226', '#d9a878', 'wet', 'coffee'], cheese: ['#ffc53a', '#fff2a8', 'wet', 'cheese'], steam: ['#e4edf4', '#ffffff', 'gas'], sand: ['#e2c07a', '#fff0c4', 'dust', 'shell'], tube: ['#ff8a5a', '#ffe0c8', 'solid', 'floaty'], line: ['#dfe8f0', '#ffffff', 'rope'], brush: ['#4a8ae0', '#d0e4ff', 'hair'], claw: ['#e23b5e', '#ffd0dc', 'cut'], crumb: ['#b9793e', '#f4cf9a', 'dust'], icing: ['#ffb8d8', '#ffffff', 'wet', 'candy'], silk: ['#e2467c', '#ffd24a', 'cloth'],
  air: ['#bfe0ee', '#ffffff', 'air'], hose: ['#5f6a7a', '#c4d0de', 'limb'], void: ['#4a2f8a', '#c9a8ff', 'gas'], nova: ['#ffb84a', '#fff6d0', 'spark', 'star'], brick: ['#b8513a', '#f0b090', 'brick'], teeth: ['#f7f2e4', '#d8324a', 'teeth', 'fangs'], chain: ['#7d8794', '#e0e8f0', 'rope', 'chain'], wood: ['#9a6638', '#e0b47c', 'solid'], hands: ['#6a7f8a', '#c8dce4', 'crowd', 'glove'], gold: ['#e8ae2c', '#fff2b0', 'solid', 'coin'], string: ['#ffd24a', '#ffffff', 'string'], fret: ['#7a4a2a', '#ffe0a0', 'belt', 'note'], gravy: ['#8f5a30', '#e6b884', 'wet'],
  bone: ['#efe8d4', '#ffffff', 'teeth', 'bone'], chili: ['#d8402a', '#ffc27a', 'wet', 'chili'], warm: ['#e0c23c', '#fff6b0', 'wet'], bolt: ['#ffe14a', '#ffffff', 'bolt', 'bolt'], door: ['#3f8fc0', '#d4eefc', 'solid', 'door'], cart: ['#9aa8b8', '#eef4fa', 'solid', 'cart'], syrup: ['#a8481e', '#ffc88a', 'wet'], chips: ['#c43a4a', '#ffffff', 'chips', 'chip'],
  // Commodus
  payline: ['#ffd24a', '#fff7cf', 'beam', 'seven'], ticket: ['#fffdf4', '#ffd24a', 'tape', 'ticket'], lint: ['#b04fc0', '#ffd6fb', 'rope', 'handbag'], cable: ['#ff8a2a', '#fff27a', 'spark', 'bolt'], golden: ['#f0c03a', '#fff3b0', 'solid', 'coin'], reel: ['#7a4ab0', '#ffe98a', 'solid', 'seven'], gaze: ['#6fd07a', '#e6ffd0', 'beam', 'eye'], marble: ['#d8d0de', '#ffffff', 'shard', 'column'],
  thunder: ['#ffd84f', '#ffffff', 'bolt', 'bolt'], tide2: ['#3fc3cf', '#e2fbff', 'wet', 'wave'], ledgerink: ['#2f5fc0', '#9fdcff', 'wet', 'book'], pastdue: ['#c43a48', '#ffd9d9', 'stamp', 'ticket'], payout: ['#f0c03a', '#fff3b0', 'chips', 'coin'],
};
const icons = kit => name => kit.picture(name === 'glove' ? 'foe:glove' : name, 72);
const lookOf = h => LOOKS[h.look] || [h.color || '#e2574a', '#ffffff', 'solid'];
const DASH = [16, 11], NONE = [];
/** The outline of a warning, on dark and on light floors. */
function edge(c, color, t, w = 4) { c.strokeStyle = INK; c.lineWidth = w + 5; c.setLineDash(DASH); c.lineDashOffset = -t * 40; c.stroke(); c.strokeStyle = color; c.lineWidth = w; c.stroke(); c.setLineDash(NONE); }
function chevron(c, x, y, a, s, color) { const ux = cos(a), uy = sin(a); for (const [w, q] of [[s * .62, INK], [s * .3, color]]) { c.beginPath(); c.moveTo(x - ux * s * .5 - uy * s * .7, y - uy * s * .5 + ux * s * .7); c.lineTo(x + ux * s * .5, y + uy * s * .5); c.lineTo(x - ux * s * .5 + uy * s * .7, y - uy * s * .5 - ux * s * .7); c.strokeStyle = q; c.lineWidth = w; c.stroke(); } }
const rough = (i, seed, t, k) => sin(i * 1.7 + seed * 5 + t) * k;
/** A strip along x from x0 to x1, half w wide, made of whatever the attack is made of. */
function strip(c, x0, x1, w, h, t, kit) {
  const [body, light, made, ride] = lookOf(h), len = x1 - x0, wavy = ['wet', 'gas', 'dust', 'fire', 'air', 'crowd', 'hair', 'limb'].includes(made), n = max(3, ceil(len / 34)); if (len < 2) return;
  c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(x0 + len * i / n, -w + (wavy ? rough(i, h.seed, t * 14, w * .16) : 0)); for (let i = n; i >= 0; i--) c.lineTo(x0 + len * i / n, w + (wavy ? rough(i + 3, h.seed, -t * 14, w * .16) : 0)); c.closePath();
  if (made === 'beam') { c.globalAlpha *= .92; c.fillStyle = body; c.fill(); c.fillStyle = light; c.fillRect(x0, -w * .45, len, w * .9); return; }
  if (made === 'string') { for (const q of [-1, 0, 1]) { c.beginPath(); for (let i = 0; i <= n * 2; i++) c.lineTo(x0 + len * i / n / 2, q * w * .6 + sin(i * 1.4 + t * 60) * w * .3); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = body; c.lineWidth = 3; c.stroke(); } return; }
  c.fillStyle = body; c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.fill(); c.save(); c.clip(); c.strokeStyle = light; c.fillStyle = light;
  if (made === 'wet' || made === 'air' || made === 'hair') { c.lineWidth = max(3, w * .14); for (let j = -1; j < 2; j++) { c.beginPath(); for (let i = 0; i <= n * 2; i++) c.lineTo(x0 + len * i / n / 2, j * w * .5 + sin(i * .9 + j * 2 - t * 16) * w * .14); c.stroke(); } }
  else if (made === 'solid' || made === 'cloth') { c.globalAlpha *= .7; c.fillRect(x0, -w * .8, len, w * .22); for (let x = x0 + 22; x < x1; x += 46) { c.fillStyle = INK; c.fillRect(x, -w, 3, w * 2); } }
  else if (made === 'brick') { c.lineWidth = 3; for (let x = x0; x < x1; x += 26) for (const q of [-1, 0]) { c.beginPath(); c.moveTo(x + q * 13, q * w); c.lineTo(x + q * 13, (q + 1) * w); c.stroke(); } c.beginPath(); c.moveTo(x0, 0); c.lineTo(x1, 0); c.stroke(); }
  else if (made === 'tape') { c.lineWidth = 9; for (let x = x0 - w * 2; x < x1 + w; x += 26) { c.beginPath(); c.moveTo(x, w); c.lineTo(x + w * 2, -w); c.stroke(); } }
  else if (made === 'belt') { c.lineWidth = 5; for (let x = x0 + (t * 260 % 30); x < x1; x += 30) { c.beginPath(); c.moveTo(x, -w); c.lineTo(x, w); c.stroke(); } }
  else if (made === 'pixel') for (let i = 0; i < len / 13; i++) { c.globalAlpha = .35 + .65 * abs(sin(i * 7.3 + t * 9)); c.fillRect(x0 + i * 13, ((i * 37) % (w * 2)) - w, 11, 11); }
  else if (made === 'text') { c.lineWidth = 5; for (let y = -w + 9; y < w; y += 13) for (let x = x0 + ((y * 7) % 20 + 20) % 20; x < x1; x += 44) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y); c.stroke(); } }
  else if (made === 'chips') { c.lineWidth = w * .22; for (let x = x0 + 8; x < x1; x += 22) { c.beginPath(); c.moveTo(x, -w * .75); c.lineTo(x, w * .75); c.stroke(); } }
  else if (made === 'fire') { for (let i = 0; i < n * 2; i++) { const x = x0 + len * (i + .5) / n / 2, s = w * (.5 + .3 * sin(i * 3 + t * 22)); c.beginPath(); c.ellipse(x, rough(i, 1, t * 9, w * .3), s * .5, s, 0, 0, TAU); c.fill(); } }
  else if (made === 'crack' || made === 'shard' || made === 'cut' || made === 'bolt') { c.lineWidth = max(3, w * .2); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(x0 + len * i / n, (i % 2 ? 1 : -1) * w * (made === 'cut' ? .1 : .45)); c.stroke(); }
  else if (made === 'teeth') { c.fillStyle = light; c.fillRect(x0, -w * .3, len, w * .6); }
  else if (made === 'rope') { c.lineWidth = 4; for (let x = x0; x < x1; x += 15) { c.beginPath(); c.moveTo(x, w); c.lineTo(x + 11, -w); c.stroke(); } }
  else if (made === 'limb') { c.globalAlpha *= .85; for (let x = x0 + 16; x < x1; x += 30) { c.beginPath(); c.ellipse(x, w * .35, w * .24, w * .3, 0, 0, TAU); c.fill(); } }
  else if (made === 'sound') { c.lineWidth = 5; for (let x = x0 + (t * 380 % 34); x < x1; x += 34) { c.beginPath(); c.ellipse(x, 0, 9, w, 0, -TAU / 4, TAU / 4); c.stroke(); } }
  else if (made === 'dots') { for (let x = x0; x < x1; x += 20) c.fillRect(x, -3, 11, 6); }
  else for (let i = 0; i < n * 2; i++) { c.globalAlpha = .5; c.beginPath(); c.arc(x0 + len * (i + .5) / n / 2, rough(i * 3, h.seed, t * 4, w * .7), 4 + (i % 3) * w * .09, 0, TAU); c.fill(); }
  c.restore(); if (made === 'teeth') for (let x = x0 + 9; x < x1; x += 22) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x - 10, s * w); c.lineTo(x + 10, s * w); c.lineTo(x, s * (w + 15)); c.closePath(); c.fillStyle = body; c.strokeStyle = INK; c.lineWidth = 3; c.fill(); c.stroke(); }
  if (ride && made !== 'pixel') { const pic = icons(kit)(ride), z = min(52, max(24, w * 1.5)), gap = made === 'crowd' ? 34 : 96; for (let x = x0 + gap / 2; x < x1; x += gap) { const y = rough(x, h.seed, t * (made === 'crowd' ? 18 : 3), w * (made === 'crowd' ? .5 : .2)); c.save(); c.translate(x, y); c.rotate(-(h.turned || 0) + sin(t * 7 + x) * .2); c.drawImage(pic, -z / 2, -z / 2, z, z); c.restore(); } }
}
function fanPath(c, r, half) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, -half, half); c.closePath(); }
function safeSign(c, m, t, kit) { const u = min(1, m.age * 6, m.life * 6), z = 40 * u, r = 30 * u; if (u <= 0) return; c.save(); c.translate(m.x, m.y); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#eafff0dd'; c.fill(); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#5fe08a'; c.lineWidth = 5; c.stroke(); c.drawImage(icons(kit)(m.look), -z / 2, -z / 2, z, z); const y = -r - 13 - abs(sin(t * 6)) * 7; for (const [w, q] of [[9, INK], [5, '#fff']]) { c.beginPath(); c.moveTo(-9, y - 7); c.lineTo(0, y + 3); c.lineTo(9, y - 7); c.strokeStyle = q; c.lineWidth = w; c.stroke(); } c.restore(); }
/** Where somebody is about to run: an outline and arrows, so it reads without the red. */
export function runway(c, x, y, a, len, w, t) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -w); c.lineTo(len, -w); c.arc(len, 0, w, -TAU / 4, TAU / 4); c.lineTo(0, w); edge(c, '#ffd6da', t, 3); for (let q = w + 20 + (t * 160 % 78); q < len; q += 78) chevron(c, q, 0, 0, min(26, w * .7), '#fff'); c.restore(); }
/** Marks left by the fight: dents, cracks and splashes in the color of whoever made them. */
export function scars(c, run, seen) { for (const s of run.scars) { if (!seen(s, s.r)) continue; const u = min(1, (run.t - s.at) * 6); c.save(); c.translate(s.x, s.y); c.scale(u, u * .72); c.globalAlpha = .24; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, d = s.r * (.62 + .3 * sin(s.seed + i * 2.3)); c.lineTo(cos(a) * d, sin(a) * d); } c.closePath(); c.fillStyle = '#161022'; c.fill(); c.globalAlpha = .4; c.strokeStyle = s.tint; c.lineWidth = 3; c.stroke(); c.globalAlpha = .38; c.strokeStyle = '#161022'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = s.seed + i * 1.7; c.beginPath(); c.moveTo(cos(a) * s.r * .3, sin(a) * s.r * .3); c.lineTo(cos(a + .14) * s.r * .85, sin(a + .14) * s.r * .85); c.lineTo(cos(a) * s.r * 1.3, sin(a) * s.r * 1.3); c.stroke(); } c.restore(); } }
/** What a flood is made of, and its waves. Called by run-extras.mjs with the safe spots already cut out of the path. */
export const tone = look => LOOKS[look] || null;
/** All of it, under everybody's feet. */
export function hazards(c, run, t, kit) {
  c.lineCap = c.lineJoin = 'round'; const calm = kit.calm;
  for (const h of run.ents) {
    const wait = h.warm && h.age < h.warm, u = h.warm ? clamp(h.age / h.warm) : 1, [body, light] = lookOf(h), left = min(1, (h.warm + h.live - h.age) * 6);
    if (h.look === 'payline') continue; // drawn with its name on it by run-temple.mjs
    if (h.kind === 'lane' || h.kind === 'cone' || h.kind === 'arm') {
      c.save(); c.translate(h.x, h.y);
      if (h.kind === 'lane') {
        h.turned = h.a; c.rotate(h.a); const x0 = -h.rear, len = h.len + h.rear; if (wait) { c.beginPath(); c.rect(x0, -h.wide, len, h.wide * 2); c.globalAlpha = .2; c.fillStyle = body; c.fill(); c.globalAlpha = .34; c.fillRect(x0, -h.wide * u, len, h.wide * 2 * u); c.globalAlpha = 1; edge(c, light, calm ? 0 : t, 3.5); for (let x = x0 + 40 + (calm ? 0 : t * 130 % 90); x < h.len - 12; x += 90) chevron(c, x, 0, 0, min(26, h.wide * .8), light); }
        else { c.globalAlpha = left; const grow = clamp((h.age - h.warm) * 14); strip(c, x0, x0 + len * grow, h.wide, h, t, kit); if (h.tip) { const z = h.wide * 2.7 + 14, q = h.tip === true ? h.look : h.tip; c.save(); c.translate(x0 + len * grow * .82, 0); c.rotate(-h.a + t * 5); c.drawImage(icons(kit)(q), -z / 2, -z / 2, z, z); c.restore(); } } }
      else if (h.kind === 'cone') {
        c.rotate(h.a); fanPath(c, h.len, h.half); if (wait) { c.globalAlpha = .2; c.fillStyle = body; c.fill(); c.globalAlpha = .34; fanPath(c, h.len * u, h.half); c.fill(); c.globalAlpha = 1; fanPath(c, h.len, h.half); edge(c, light, calm ? 0 : t, 3.5); const s = (h.shove || 0) < 0 ? -1 : 1; for (let i = 0; i < 3; i++) for (const q of h.half > .45 ? [-.5, .5] : [0]) { const d = h.len * (.3 + ((calm ? 0 : t * s * .5) % 1 + 1 + i / 3) % 1 * .6); chevron(c, cos(q * h.half) * d, sin(q * h.half) * d, q * h.half + (s < 0 ? TAU / 2 : 0), 20, light); } }
        else { c.globalAlpha = left; c.fillStyle = body; c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.fill(); c.save(); c.clip(); for (let i = 0; i < 6; i++) { const d = h.len * (((h.age - h.warm) * ((h.shove || 0) < 0 ? -3 : 3) + i / 6 + 9) % 1); c.beginPath(); for (let j = 0; j <= 14; j++) { const a = -h.half + j / 7 * h.half, q = d + sin(j * 2 + i) * 9; c.lineTo(cos(a) * q, sin(a) * q); } c.strokeStyle = light; c.lineWidth = 7; c.stroke(); } const ride = h.tip || lookOf(h)[3]; if (ride) for (let i = 0; i < 6; i++) { const d = h.len * (.3 + ((h.age - h.warm) * 2 + i * .37) % 1 * .65), a = (i / 5 - .5) * 1.5 * h.half; c.save(); c.translate(cos(a) * d, sin(a) * d); c.rotate(t * 6 + i); c.drawImage(icons(kit)(ride), -20, -20, 40, 40); c.restore(); } c.restore(); } }
      else {
        const a = armAt(h, h.age), way = Math.sign(h.sweep), parts = h.gap ? [[34, h.gap[0]], [h.gap[1], h.len]] : [[34, h.len]];
        // The whole reach of it, so you see where it will be able to go.
        c.globalAlpha = wait ? 1 : .55; c.beginPath(); c.arc(0, 0, h.len, h.a, h.a + h.sweep, way < 0); c.strokeStyle = INK; c.lineWidth = 7; c.setLineDash(DASH); c.stroke(); c.strokeStyle = light; c.lineWidth = 3; c.stroke(); c.setLineDash(NONE);
        if (h.gap) { const m = (h.gap[0] + h.gap[1]) / 2; c.beginPath(); c.arc(0, 0, m, h.a, h.a + h.sweep, way < 0); c.globalAlpha = .3; c.strokeStyle = '#7dff9a'; c.lineWidth = h.gap[1] - h.gap[0] - 26; c.lineCap = 'butt'; c.stroke(); c.lineCap = 'round'; }
        c.globalAlpha = 1; if (wait) for (let i = 1; i < 5; i++) { const b = h.a + way * (.16 + (calm ? .1 : t * 1.2 % 1 * .24)), d = h.len * i / 5; chevron(c, cos(b) * d, sin(b) * d, b + way * TAU / 4, 18, light); }
        c.rotate(a); h.turned = a; for (const [x0, x1] of parts) if (wait) { c.beginPath(); c.rect(x0, -h.wide, x1 - x0, h.wide * 2); c.globalAlpha = .25 + u * .3; c.fillStyle = body; c.fill(); c.globalAlpha = 1; edge(c, light, calm ? 0 : t, 3); } else { c.globalAlpha = left; strip(c, x0, x1, h.wide, h, t, kit); }
        if (h.tip) { const z = 66; c.save(); c.translate(h.len - 14, 0); c.rotate(-a); c.globalAlpha = wait ? .6 : left; c.drawImage(icons(kit)(h.tip), -z / 2, -z / 2, z, z); c.restore(); }
      }
      c.restore();
    } else if (h.kind === 'tide') {
      c.save(); c.translate(h.x, h.y); c.rotate(h.a); h.turned = h.a + TAU / 4; const x = h.v * max(0, h.age - h.warm), q = holeAt(h, h.age), wall = (y0, y1) => { c.save(); c.translate(x, 0); c.rotate(TAU / 4); c.globalAlpha = wait ? .35 + u * .4 : min(1, left); strip(c, y0, y1, 17, h, t, kit); c.restore(); };
      wall(-h.span, q - h.open); wall(q + h.open, h.span); c.globalAlpha = wait ? 1 : .7;
      for (let i = 0; i < 9; i++) { const y = -h.span + (i + .5) * h.span * 2 / 9; if (abs(y - q) > h.open + 8) chevron(c, x + 40 + (calm ? 0 : t * 60 % 26), y, 0, 17, light); }
      c.beginPath(); c.moveTo(x - 6, q); c.lineTo(x + 175, q); c.strokeStyle = INK; c.lineWidth = 9; c.setLineDash(DASH); c.stroke(); c.strokeStyle = '#7dff9a'; c.lineWidth = 5; c.stroke(); c.setLineDash(NONE); c.restore();
      safeSign(c, { x: h.x + cos(h.a) * x - sin(h.a) * q, y: h.y + sin(h.a) * x + cos(h.a) * q, age: h.age, life: h.life, look: h.mark || 'check' }, t, kit);
    } else if (h.kind === 'roller' || h.kind === 'orb') {
      const pic = icons(kit)(h.look || 'rock'), [x, y] = place(h, h.age), z = h.r * 2.7;
      if (h.kind === 'roller') { c.save(); if (wait || h.back) { const l = h.back ? h.v * h.back / 2 : 210; c.translate(h.x, h.y); c.rotate(h.a); c.globalAlpha = wait ? 1 : .4; c.beginPath(); c.moveTo(h.r, 0); c.lineTo(l, 0); c.strokeStyle = INK; c.lineWidth = 9; c.setLineDash(DASH); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.setLineDash(NONE); chevron(c, l, 0, 0, 22, '#fff'); if (h.back) chevron(c, l - 34, 0, TAU / 2, 16, '#fff'); } c.restore(); if (h.cord && !wait) { c.beginPath(); c.moveTo(h.who.x, h.who.y); c.lineTo(x, y); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#ffe9c0'; c.lineWidth = 3; c.stroke(); } }
      else if (wait && h.first !== false) { c.beginPath(); c.arc(h.x, h.y, h.d, h.a, h.a + h.spin * .5, h.spin < 0); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); }
      const k = wait ? .55 + u * .45 : min(1, (h.warm + h.live - h.age) * 5); if (k <= 0) continue; c.save(); c.translate(x, y); c.beginPath(); c.ellipse(0, h.r * .95, h.r * k, h.r * .3 * k, 0, 0, TAU); c.fillStyle = '#0f203055'; c.fill();
      c.beginPath(); c.arc(0, 0, h.r * 1.12 * k, 0, TAU); c.fillStyle = '#fff6e8ee'; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = h.color; c.lineWidth = 3; c.stroke(); c.rotate(h.kind === 'roller' ? (h.v * max(0, h.age - h.warm)) / h.r * (cos(h.a) < 0 ? -1 : 1) : sin(t * 5 + h.a) * .3); c.globalAlpha = wait ? .7 : 1; c.drawImage(pic, -z / 2 * k, -z / 2 * k, z * k, z * k); c.restore();
    }
  }
  for (const h of run.ents) if (h.kind === 'mark') safeSign(c, h, t, kit);
  c.globalAlpha = 1;
}
/** From the third phase on, the later bosses take the room over: what they fight with creeps in from the edges. */
export function takeover(c, e, t, kit, { ox, oy, vx, vy }, look) {
  if (!look) return; // it has to hit something first
  const from = e.changed ?? t, u = clamp((t - from) / 2.2), deep = (e.phase > 3 ? 44 : 26) * u; if (deep < 1) return; const h = { look, seed: 1, color: e.def.color, turned: 0 }, beat = kit.calm ? 0 : t * .35; c.save(); c.globalAlpha = .8;
  for (const [x, y, a, l] of [[ox, oy - vy, 0, vx], [ox, oy + vy, TAU / 2, vx], [ox - vx, oy, -TAU / 4, vy], [ox + vx, oy, TAU / 4, vy]]) { c.save(); c.translate(x, y); c.rotate(a); h.turned = a; strip(c, -l - 20, l + 20, deep + sin(beat * 6 + a) * deep * .12, h, beat, kit); c.restore(); } c.restore();
}
/** What an attack is made of, for its sound: 'wet', 'fire', 'solid' and so on. */
export const matter = look => LOOKS[look]?.[2] || 'solid';
