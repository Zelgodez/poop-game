// The poses on the Butts screen that need no fight: standing around, moving, giving up and celebrating.
import { preview, STUDIO } from './run-view.mjs';
import { backdrop, spot } from './run-cards.mjs';
import { STYLES } from './run-data.mjs';
const { oval, star, picture, stroke, circle, INK, TAU } = STUDIO, { sin, cos, min, max, floor, PI, abs } = Math, wrap = (v, n) => ((v % n) + n) % n;

/** What each butt does when nobody is looking: [manner, icon]. snack: eats it. toss: juggles it. gas: lets one go. spark: shines. hop: gets bored. */
const HABIT = {
  classic: ['gas', 'gas'], jelly: ['hop'], stone: ['quake'], balloon: ['gas', 'gas'], cactus: ['toss', 'drop'], frost: ['spark'], chili: ['snack', 'pepper'], robot: ['toss', 'bolt'], gold: ['toss', 'coin'], zombie: ['snack', 'brain'], peach: ['spark'], bee: ['hop'],
  royal: ['spark'], galaxy: ['toss', 'rocket'], cow: ['snack', 'leaf'], pumpkin: ['toss', 'lolly'], donut: ['spark'], shark: ['snack', 'foe:fries'], skunky: ['gas', 'gas'], disco: ['hop'], fatass: ['feast', 'burger'], lucky: ['toss', 'dice'], twoply: ['toss', 'roll'], polar: ['toss', 'magnet'],
  plunge: ['toss', 'plunger'], flex: ['toss', 'foe:dumbbell'], ghostly: ['spark'], corp: ['snack', 'coffee'], octo: ['toss', 'duck'], butter: ['quake'], tumble: ['hop'], glitch: ['hop'], diamond: ['spark'], kernel: ['hop'], abduct: ['toss', 'foe:burger'], unseen: ['snack', 'coffee'], pit: ['feast', 'gift'],
  goldthrone: ['toss', 'coin'], holy: ['spark'], theseus: ['toss', 'wrench'], house: ['toss', 'chip'], made: ['snack', 'wineglass'],
};
const icon = (c, n, x, y, z, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(picture(n, 112), -z / 2, -z / 2, z, z); c.restore(); };
const gas = (c, x, y, r, a) => { c.globalAlpha = a; for (const [dx, dy, k] of [[0, 0, 1], [-.8, .2, .7], [.8, .3, .65], [.2, -.6, .7]]) oval(c, x + dx * r, y + dy * r, r * k, r * k, '#b9d868'); c.globalAlpha = 1; };

/** One frame of a pose on its backdrop. kind: 'idle' | 'move' | 'defeat' | 'victory'. size: how big the butt is, 1 for normal. */
export function stage(canvas, butt, t, fit, kind = 'idle', o = {}) {
  if (o.back !== false) backdrop(canvas, butt, t, o.calm); const c = canvas.getContext('2d'), [x, y, r] = o.spot || spot(canvas, 36 * (o.size || 1)), k = r / 81, cast = { calm: o.calm, at: [x, y, k], even: true }, m = STYLES[butt.move]; if (o.calm && !o.play) t = kind === 'move' ? 1.1 : .8;
  c.lineCap = c.lineJoin = 'round';
  if (kind === 'move') preview(canvas, butt, t, fit, { ...cast, going: true });
  if (kind === 'idle') {
    const [way, thing] = HABIT[butt.id], every = 6.5, u = wrap(t, every), on = u > 3.4 && !o.calm, q = on ? (u - 3.4) / 3.1 : 0, breath = sin(t * 2.1) * .09; let lift = 0, squash = breath;
    if (on && way === 'hop') { const h = wrap(q * 3, 1); lift = sin(h * PI) * 12 * (1 - q * .5); squash = h < .12 ? .7 : breath; }
    if (on && way === 'quake') squash = breath + sin(q * 40) * .5 * (1 - q); if (on && (way === 'snack' || way === 'feast') && q > .62) squash = sin((q - .62) * 34) * .6 * (1 - q);
    if (on && way === 'gas' && q < .3) squash = sin(q * 60) * .25;
    if (on && way === 'feast' && q > .6) { c.strokeStyle = INK; for (const s of [-1, 1]) for (const [dx, dy] of [[1, 6], [1.5, 0], [.8, 12]]) stroke(c, '#2b203388', r * .04, [x + s * r * .3, y + r * 1.3], [x + s * r * dx * .8, y + r * 1.32 + dy * k * 2], [x + s * r * dx * 1.35, y + r * 1.26 + dy * k * 4]); }
    if (on && way === 'gas') for (let i = 0; i < 3; i++) { const v = max(0, q - .25 - i * .1); if (v > 0) gas(c, x + r * (.3 + v * 1.7) * (i % 2 ? 1 : -1), y + r * (.9 - v * 1.6), r * (.14 + v * .3), max(0, .75 - v)); }
    preview(canvas, butt, t, fit, { ...cast, still: true, lift, squash });
    if (on && thing && (way === 'snack' || way === 'feast') && q < .62) { const v = q / .62, bite = v > .8 ? (v - .8) * 5 : 0; icon(c, thing, x + r * 2 * (1 - min(1, v * 1.3)) + r * .1, y + r * .1 - sin(min(1, v * 1.3) * PI) * r * 1.2, r * .75 * (1 - bite * .95), v * 3); }
    if (on && thing && way === 'toss') { const h = wrap(q * 3, 1); icon(c, thing, x + sin(q * 12) * r * .18, y - r * (.95 + sin(h * PI) * .75), r * .52, q * 14); }
    if (on && way === 'spark') for (let i = 0; i < 5; i++) { const v = wrap(q * 1.5 + i * .2, 1); star(c, x + cos(i * 2.4) * r * 1.15, y + sin(i * 2.4) * r * .85, r * .16 * sin(v * PI), i % 2 ? '#ffffff' : '#ffe98a'); }
  }
  if (kind === 'defeat') {
    const u = o.calm ? 1.6 : wrap(t, 4.2), hit = min(1, u / .5), flat = min(1, max(0, (u - .5) / .7)); preview(canvas, butt, t, fit, { ...cast, at: [x + (u < .5 ? sin(u * 70) * r * .08 : 0), y + flat * r * .28, k * (1 - flat * .1)], still: true, squash: flat * 1.5 + (u < .5 ? sin(u * 50) * .4 : 0), lift: u < .5 ? sin(hit * PI) * 8 : 0 });
    if (u > .5) for (let i = 0; i < 4; i++) gas(c, x + (i - 1.5) * r * .7 * (1 + (u - .5) * .25), y + r * (.7 - (u - .5) * .35), r * (.16 + (u - .5) * .1), max(0, .6 - (u - .5) * .2));
    if (u > .9) for (let i = 0; i < 4; i++) { const a = t * 2.6 + i * TAU / 4; star(c, x + cos(a) * r * .75, y - r * .72 + sin(a) * r * .18, r * .13, '#ffe25e'); }
    if (u > 1.2) { const v = min(1, (u - 1.2) * 2.4), fx = x + r * 1.25, fy = y + r * 1.15; stroke(c, INK, r * .1, [fx, fy], [fx, fy - r * 1.15 * v]); stroke(c, '#c99a5c', r * .05, [fx, fy], [fx, fy - r * 1.15 * v]); if (v > .5) { c.save(); c.translate(fx, fy - r * 1.12 * v); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .3, -r * .12 + sin(t * 5) * r * .06, r * .62, r * .02); c.lineTo(r * .6, r * .4); c.quadraticCurveTo(r * .3, r * .28 + sin(t * 5) * r * .06, 0, r * .4); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = r * .045; c.stroke(); c.restore(); } }
  }
  if (kind === 'victory') {
    const u = o.calm ? .6 : wrap(t, 1.5), up = sin(min(1, u / .9) * PI), spin = floor(t / 1.5) % 3 === 2 && u < .9 ? cos(u / .9 * TAU) : 1; preview(canvas, butt, t, fit, { ...cast, still: true, lift: u < .9 ? up * 17 : 0, turn: spin, squash: u > .9 ? cos((u - .9) * 16) * .8 * (1.5 - u) : u < .1 ? .6 : 0 });
    for (let i = 0; i < 26; i++) { const s = sin(i * 91.7) * 43758.5, q = s - floor(s), fall = wrap(q * 5 + (o.calm ? 1.2 : t) * (.5 + q * .4), 2.2) / 2.2; c.save(); c.translate(canvas.width * wrap(q * 7.13, 1), canvas.height * fall * 1.05); c.rotate(t * 4 + i); c.fillStyle = ['#ffd84f', '#ff7ab8', '#7fd4ee', '#c3f966', '#ffffff'][i % 5]; c.fillRect(-r * .06, -r * .035, r * .12, r * .07 * max(.3, abs(cos(t * 6 + i)))); c.restore(); }
    icon(c, 'trophy', x + r * 1.32, y + r * .72 - (u < .9 ? up * r * .3 : 0), r * .8, sin(t * 3) * .12);
  }
  c.setTransform(1, 0, 0, 1, 0, 0); return m;
}
/** A card: the backdrop and the butt standing on it. dark: locked, mystery: nobody has found it yet. */
export function portraitCard(canvas, butt, t, o = {}) {
  const c = canvas.getContext('2d'); if (o.mystery) { const g = c.createLinearGradient(0, 0, 0, canvas.height); g.addColorStop(0, '#26355a'); g.addColorStop(1, '#0c1530'); c.fillStyle = g; c.fillRect(0, 0, canvas.width, canvas.height); const [x, y, r] = spot(canvas, 33); c.save(); c.globalAlpha = .9; c.fillStyle = '#0a1024'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * .48, y, r * .66, 0, TAU); c.fill(); } c.restore(); c.fillStyle = '#ffd84f'; c.font = `900 ${r * 1.05}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x, y + (o.calm ? 0 : sin(t * 2) * r * .05)); return; }
  backdrop(canvas, butt, t, o.calm || o.dark); const [x, y, r] = spot(canvas, 36), im = STUDIO.butt(butt), z = r / 78 * 320, b = o.calm || o.dark ? 0 : sin(t * 2.1) * .018; oval(c, x, y + r * .93, r * 1.05, r * .17, '#0f203055'); c.save(); c.translate(x, y + r * .8); c.scale(1 + b, 1 - b); c.drawImage(im, -z / 2, -z / 2 - r * .8, z, z); c.restore();
  if (o.dark) { c.fillStyle = '#0b1a2e8c'; c.fillRect(0, 0, canvas.width, canvas.height); }
}
/** The butt by itself, on nothing. spot: where it stands, as [x, y, r]. */
export function figure(canvas, butt, t, o = {}) {
  const c = canvas.getContext('2d'); if (!o.spot) c.clearRect(0, 0, canvas.width, canvas.height); const [x, y, r] = o.spot || [canvas.width / 2, canvas.height * .47, Math.min(canvas.width * .29, canvas.height * .35)]; const tall = butt.id === 'abduct' && !o.spot ? .8 : 1;
  if (o.mystery) { c.fillStyle = '#08242c'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * .48, y, r * .72, 0, TAU); c.fill(); } c.fillStyle = '#ffd23f'; c.font = `${r * 1.2}px Shrikhand,system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x, y + (o.calm ? 0 : sin(t * 2) * r * .05)); return; }
  const im = STUDIO.butt(butt), z = r / 78 * 320 * tall, b = o.calm ? 0 : sin(t * 2.1) * .02; oval(c, x, y + r * .95, r * 1.05, r * .15, '#04141c66'); c.save(); c.translate(x, y + r * .8); c.scale(1 + b, 1 - b); if (o.dark) c.filter = 'grayscale(.7) brightness(.5)'; c.drawImage(im, -z / 2, -z / 2 - r * .8, z, z); c.restore(); c.filter = 'none';
}
for (const id in HABIT) if (HABIT[id][1] && !STUDIO.has(HABIT[id][1])) throw Error(`No picture of ${HABIT[id][1]}`);
