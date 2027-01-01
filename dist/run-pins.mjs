// Enamel pins: every badge in the game. A pin is a stamped shape with a metal rim, a flat enamel color and the badge's own picture.
// The shape says what kind of badge it is, the metal says how rare, and one you have not earned is bare steel with a padlock.
// A pin is an ordinary picture name, so it goes wherever an icon goes: 'pin/shape/tier/got/picture'.
import { categoryOf, tierOf } from './run-goals.mjs';

const TAU = Math.PI * 2, INK = '#10223c', turn = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU - Math.PI / 2, i).map(v => v.toFixed(1)).join(' ')), ball = (x, y, r, q = r) => `M${x - r} ${y}a${r} ${q} 0 1 0 ${2 * r} 0a${r} ${q} 0 1 0 ${-2 * r} 0Z`;
const burst = (n, a, b) => `M${turn(n * 2, (t, i) => [Math.cos(t) * (i % 2 ? b : a), Math.sin(t) * (i % 2 ? b : a)]).join('L')}Z`;
/** Outlines around 0,0, about 40 each way. Pieces that overlap melt into one. Then the enamel color, and where the picture sits: y and size. */
export const SHAPES = {
  seat: ['M-22 -41H22V-20H-22ZM-32 2C-32 -33 32 -33 32 2C32 28 18 41 0 41C-18 41 -32 28 -32 2Z', '#4aa8e8', 5, .46],
  splat: [burst(9, 42, 30), '#f0553f', 0, .5],
  cheeks: [ball(-17, 2, 25, 32) + ball(17, 2, 25, 32), '#ffc9a8', 1, .56],
  swirl: [ball(0, 24, 39, 17) + ball(0, 4, 31, 17) + ball(0, -15, 20, 15) + 'M-13 -22C-8 -32 4 -32 6 -43C16 -34 15 -24 12 -16Z', '#f6b73c', 6, .48],
  blob: [ball(0, 0, 29) + turn(6, a => [Math.cos(a) * 29, Math.sin(a) * 29]).map(p => { const [x, y] = p.split(' ').map(Number); return ball(x, y, 12); }).join(''), '#3cc7b0', 0, .5],
  horns: ['M-31 -23H31V4C31 24 16 36 0 43C-16 36 -31 24 -31 4ZM-31 -10C-43 -18 -44 -32 -39 -43C-34 -33 -26 -28 -14 -24ZM31 -10C43 -18 44 -32 39 -43C34 -33 26 -28 14 -24Z', '#c4405f', 5, .54],
  shirt: ['M-17 -35C-10 -24 10 -24 17 -35L43 -18L32 4L24 -1V39H-24V-1L-32 4L-43 -18Z', '#9a6ff0', 7, .46],
  cap: [`M${turn(56, a => { const r = 37.5 + 3.4 * Math.cos(a * 14); return [Math.cos(a) * r, Math.sin(a) * r]; }).join('L')}Z`, '#35b46a', 0, .52],
  crown: ['M-41 -24L-20 -8L0 -40L20 -8L41 -24L33 36H-33Z', '#7d55d8', 12, .44],
  flame: ['M3 -44C8 -25 37 -12 35 13C33 34 17 42 0 42C-17 42 -35 34 -35 12C-35 -3 -25 -12 -22 -25C-15 -21 -11 -16 -9 -10C-9 -24 -4 -36 3 -44Z', '#ff8a2a', 10, .48],
  marker: ['M0 45C-10 30 -35 14 -35 -8A35 35 0 0 1 35 -8C35 14 10 30 0 45Z', '#58b944', -8, .5],
  ghost: ['M-33 38V-5C-33 -51 33 -51 33 -5V38L21 28L11 39L0 28L-11 39L-21 28Z', '#5d5f9e', -3, .5],
  shield: ['M-33 -36C-18 -31 -8 -35 0 -41C8 -35 18 -31 33 -36V2C33 24 16 36 0 43C-16 36 -33 24 -33 2Z', '#3f86e0', 0, .52],
  rosette: [burst(14, 41, 34), '#e2475b', 0, .54],
  gem: ['M-25 -35H25L43 -11L0 43L-43 -11Z', '#2aa7d8', -7, .46],
  cup: ['M-27 -38H27V-10C27 8 16 15 8 18V28H22V41H-22V28H-8V18C-16 15 -27 8 -27 -10ZM-27 -31H-42C-42 -10 -34 -1 -22 2ZM27 -31H42C42 -10 34 -1 22 2Z', '#2b8f8a', -12, .48],
  pick: ['M0 42C-12 40 -41 -6 -39 -22C-37 -37 37 -37 39 -22C41 -6 12 40 0 42Z', '#ffd84f', -7, .58],
};
const METAL = [['#ffd2a0', '#c97b45', '#7c411f'], ['#ffffff', '#b9c8d8', '#6c7f95'], ['#fff6c0', '#f5bd2e', '#a66a0c'], ['#ffffff', '#7fe0ff', '#2c7fc4'], ['#ffffff', '#e6c4ff', '#8f6ae0'], ['#ffd6f6', '#b46cf0', '#4a2a9a']];
const KIND = { survival: 'seat', combat: 'splat', characters: 'cheeks', weapons: 'swirl', evolutions: 'blob', bosses: 'horns', collection: 'shirt', economy: 'cap', mastery: 'crown', challenges: 'flame', exploration: 'marker', secrets: 'ghost' };
const METALS = ['#d08a55', '#a9bccd', '#f2b526', '#39b4e6', '#9a6ff0'], MEDAL = { bronze: ['cap', 0], silver: ['shield', 1], gold: ['rosette', 2], diamond: ['gem', 3], trophy: ['cup', 4], crown: ['crown', 4] };

/** What goes on the pin of a goal that has no picture of its own. */
const PICTURE = { five: 'hourglass', nine: 'paper', twenty: 'plunger', thirty: 'monitor', fifteen: 'door', forty: 'dizzy', sixty: 'coffin', untouched: 'bubbles', untouched5: 'angel', kill500: 'swords', kill3000: 'skull', kill6000: 'bomb', level30: 'shower', level60: 'rocket', comeback: 'plaster', gentle: 'teddy',
  evolve: 'dna', evolve4: 'flask', evolve6: 'volcano', combo: 'chain', combo3: 'loop', perks: 'book', deals: 'hands', nodeal: 'nope', minimal: 'foe:dumbbell', spread: 'cardfan', bighit: 'burst', fireman: 'flame', poisoner: 'hazard', bodyblow: 'butt:classic', dashkill: 'gas', life10k: 'skull', life50k: 'swords', life250k: 'meteor', crits: 'target', million: 'dynamite', supers100: 'bolt', super: 'bolt', bestiary: 'foe:fly', dashes: 'shoe',
  boss: 'foe:throne', rivals: 'foe:plumber', rush: 'calendar', monster: 'foe:janitor', monsters4: 'imp', monstersall: 'imp', boss8: 'rage', bosses50: 'foe:flylord', bosses250: 'foe:kraken', babysitter: 'milk', secret: 'door', secrets: 'eye', secretsall: 'unseen', dares: 'ledger',
  win: 'flag', wins5: 'party', wins25: 'medal', wins100: 'trophy', stink3: 'cheese', stink5: 'hazard', tour: 'map', tourall: 'suitcase', daily: 'calendar', butts7: 'butt:jelly', buttsall: 'butt:galaxy', roach: 'foe:roach', props: 'wrench', jobs: 'check', overtime: 'clock', point: 'dice', pooponds: 'poopond', snacks: 'burger', snacks200: 'donut', lavafoot: 'volcano', sick: 'sick', nodash: 'boot', getaway: 'shield',
  runs10: 'toilet', runs50: 'plunger', hour: 'hourglass', hours10: 'clock', steps: 'shoe', deaths25: 'coffin', dress: 'hanger', dress100: 'leotard', dress300: 'necktie', whole1: 'gift', whole15: 'crown', hell: 'flame', web: 'cursor', bigone: 'dice' };
export const isPin = n => n.startsWith('pin/');
const pin = (shape, tier, got, art) => `pin/${shape}/${tier}/${got ? 1 : 0}/${art}`;
/** The pin of a goal. One that is still a secret shows a magnifying glass and nothing else. */
export const goalPin = (g, got) => pin(g.hush || g.secret ? 'ghost' : KIND[categoryOf(g)], tierOf(g), got, g.hush && !got ? 'search' : g.icon || PICTURE[g.id] || 'trophy');
/** A medal or a rank, by its metal. art is what it is for: the stage, or the butt. Without it the pin is plain, for the smallest sizes. */
export const medalPin = (id, got, art = '') => pin(`${MEDAL[id][0]}-${MEDAL[id][1]}`, MEDAL[id][1], got, art);
export const partPin = (k, art) => `pin/pick-${k}/2/1/${art}`;
const PART = { lead: '#ffd84f', comp: '#7fe3d2', bass: '#ff8fa8', drums: '#a9b8ff' };

const layer = size => { const k = document.createElement('canvas'); k.width = k.height = size; return k; };
function tinted(art, color) { const k = layer(art.width), c = k.getContext('2d'); c.drawImage(art, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, k.width, k.height); return k; }
/** Draws a pin around 0,0. one(c, name, size) draws an ordinary picture around 0,0. */
export function paintPin(c, name, size, one) {
  const [, kind, tier, was, ...rest] = name.split('/'), [shape, part] = kind.split('-'), got = was === '1', rare = +tier >= 3, [d, color, y, z] = SHAPES[shape], [hi, mid, lo] = METAL[tier], path = new Path2D(d), enamel = PART[part] || METALS[part] || color, plain = !rest.join('/');
  c.save(); c.scale(size / 108, size / 108); c.lineJoin = c.lineCap = 'round'; const line = (w, s) => { c.lineWidth = w; c.strokeStyle = s; c.stroke(path); };
  // The rim: dark outside, then metal that catches the light from the top left, then a thin dark groove.
  const rim = c.createLinearGradient(-38, -42, 34, 42); for (const [at, col] of got ? [[0, hi], [.3, mid], [.5, hi], [.62, mid], [1, lo]] : [[0, mid], [1, lo]]) rim.addColorStop(at, col);
  c.translate(0, 1); line(15, INK); if (!got) { line(10, '#52667f'); c.globalAlpha = .5; } line(10, rim); c.globalAlpha = 1; line(3.5, INK);
  c.save(); c.clip(path); c.fillStyle = got ? enamel : plain ? '#3a4f6b' : '#1b2d47'; c.fillRect(-52, -52, 104, 104);
  if (got) {
    if (+tier >= 2) { c.fillStyle = rare ? '#ffffff4d' : '#ffffff2e'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, y); c.arc(0, y, 80, i / 12 * TAU, (i + .5) / 12 * TAU); c.fill(); } }
    if (+tier === 5) { c.fillStyle = '#ffe9a8'; for (let i = 0; i < 9; i++) c.fill(new Path2D(ball(Math.sin(i * 7.1) * 32, Math.cos(i * 4.3) * 34, 1.6))); }
    c.fillStyle = '#0b1b3030'; c.fillRect(-52, 24, 104, 30);
  }
  for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? '#ffffff26' : '#0000001f'; c.fillRect((i * 37.7) % 96 - 48, (i * 61.3) % 96 - 48, 1.5, 1.5); } // the grain of the enamel
  c.restore();
  // The picture, with a cream edge so that it reads on any color; bare pins only have it stamped in.
  if (!plain) { const px = Math.round(size * z * 1.1), art = layer(px), a = art.getContext('2d'); a.translate(px / 2, px / 2); one(a, rest.join('/'), px * .86);
  const s = z * 104 * 1.1, put = (img, x = 0, v = 0) => c.drawImage(img, x - s / 2, y + v - s / 2, s, s);
  if (got) { const edge = tinted(art, '#fff8e6'); for (let i = 0; i < 12; i++) put(edge, Math.cos(i / 12 * TAU) * 2.6, Math.sin(i / 12 * TAU) * 2.6); put(art); } else { put(tinted(art, '#0a1626'), 0, -1.6); put(tinted(art, '#7f99b9')); } }
  if (got) { c.save(); c.clip(path); c.fillStyle = '#ffffff3d'; c.beginPath(); c.moveTo(-60, -10); c.lineTo(-6, -60); c.lineTo(12, -60); c.lineTo(-60, 12); c.fill(); c.restore(); }
  if (got && rare) { // a little something on top, and a glint
    const ty = shape === 'crown' ? -38 : -37, top = new Path2D(+tier === 4 ? 'M-13 7L-16 -9L-7 -2L0 -13L7 -2L16 -9L13 7Z' : +tier === 5 ? burst(5, 13, 6) : 'M-8 -9H8L14 -2L0 12L-14 -2Z');
    c.save(); c.translate(0, ty); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(top); c.fillStyle = +tier === 3 ? '#8feaff' : '#ffd84f'; c.fill(top); c.restore();
    c.fillStyle = '#fff'; for (const [x, v, r] of [[33, -24, 11], [-34, 26, 8]]) c.fill(new Path2D(`M${x} ${v - r}Q${x} ${v} ${x + r} ${v}Q${x} ${v} ${x} ${v + r}Q${x} ${v} ${x - r} ${v}Q${x} ${v} ${x} ${v - r}Z`));
  }
  if (!got && !plain) { c.save(); c.translate(30, 31); c.lineWidth = 4; c.strokeStyle = INK; c.fillStyle = '#dfe9f5'; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 3.4; c.beginPath(); c.arc(0, -3, 4.6, Math.PI, 0); c.stroke(); c.fillStyle = INK; c.fillRect(-7.5, -3, 15, 11); c.restore(); }
  c.restore();
}
