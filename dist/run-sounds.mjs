// Sound effects for supers, stage objects, jobs and secrets. Each is a tiny score:
// tones that slide, bursts of noise, bubbles and toots, placed on a timeline.
import { AMBIENCE } from './run-ambience.mjs';
export function sfx(sound, name, force = 1) {
  if (!sound?.ctx || sound.muted || !SCORES[name]) return false; const c = sound.ctx, t = c.currentTime + .005; force *= TRIM[name] || 1;
  const tone = (at, f, to, len, level, type = 'triangle') => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + at + len * .9); g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(level * force, t + at + Math.min(.02, len * .2)); g.gain.setTargetAtTime(level * force * .6, t + at + .02, len * .4); g.gain.setTargetAtTime(.0001, t + at + len * .75, len * .12); o.connect(g); g.connect(sound.master); o.start(t + at); o.stop(t + at + len + .3); o.onended = () => g.disconnect(); };
  const noise = (at, len, from, to, level, q = .8) => sound.burst(t + at, len, from, to, q, level * force);
  const pop = (at, level = .15) => sound.bubble(t + at, level * force);
  const toot = (at, f, to, len, level) => { const o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), v = c.createGain(), p = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(to, t + at + len); l.type = 'square'; l.frequency.setValueAtTime(24, t + at); l.frequency.linearRampToValueAtTime(38, t + at + len); lg.gain.value = .45; v.gain.value = .55; p.type = 'lowpass'; p.frequency.value = 780; p.Q.value = 5; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(level * force, t + at + .03); g.gain.setTargetAtTime(.0001, t + at + len * .8, len * .1); l.connect(lg); lg.connect(v.gain); o.connect(v); v.connect(p); p.connect(g); g.connect(sound.master); for (const x of [o, l]) { x.start(t + at); x.stop(t + at + len + .3); } o.onended = () => g.disconnect(); };
  SCORES[name]({ tone, noise, pop, toot }); return true;
}
// Loud ones are turned down so they sit with the rest.
const TRIM = { monster: .75, rage: .65, monsterdown: .75, omen: .85, fatass: .65, classic: .78, chili: .8, skunky: .75, galaxy: .78, bell: .6, stomp: .7, rivals: .85, shark: .85, cannon: .85, gumball: 1.5, vat: 1.4, beachball: 1.3, quack: 1.5, gold: 1.2, roulette: .45, board: .7, carts: 1.7 };
const seq = (list, gap, fn) => list.forEach((f, i) => fn(i * gap, f, i));
export const SCORES = {
  ...AMBIENCE,
  // Supers, one per butt.
  classic({ tone, noise, toot }) { toot(0, 70, 120, .7, .5); tone(.55, 160, 40, .9, .4, 'sine'); noise(.55, 1.6, 260, 90, .7, 1); seq([0, .16, .32, .48, .64, .8], 1, (_, at) => noise(.7 + at, .1, 500, 150, .4)); },
  jelly({ tone }) { seq([1, 1.12, 1.26, 1.41, 1.59, 1.78], .45, (at, k) => { tone(at, 180 * k, 520 * k, .16, .22, 'sine'); tone(at + .15, 520 * k, 140 * k, .24, .22, 'sine'); }); },
  stone({ tone, noise }) { noise(0, 3, 160, 90, .6, 1.4); for (let i = 0; i < 12; i++) { noise(.3 + i * .24, .22, 900 - i * 30, 120, .5); tone(.3 + i * .24, 130, 45, .2, .22, 'sine'); } },
  balloon({ tone, toot }) { for (let i = 0; i < 9; i++) toot(i * .32, 210 + Math.sin(i * 2) * 70, 130 + Math.cos(i * 3) * 50, .32, .32); tone(0, 900, 300, 2.8, .06, 'square'); },
  cactus({ tone, noise }) { for (let k = 0; k < 3; k++) { for (let i = 0; i < 6; i++) tone(.02 + k * .42 + i * .025, 1900 + i * 160, 700, .09, .09, 'square'); noise(k * .42, .16, 5000, 1500, .5); } },
  frost({ tone, noise }) { noise(0, .8, 3000, 8000, .35); seq([2093, 1760, 2349, 1568, 2637], .07, (at, f) => tone(at, f, f, .5, .1, 'sine')); noise(1.85, .5, 6000, 1800, .8); seq([3136, 2349, 2794, 1975, 1568, 2093], .05, (at, f) => tone(1.85 + at, f, f * .9, .35, .11)); },
  chili({ tone, noise, toot }) { toot(0, 60, 180, .5, .5); noise(.3, 3.6, 500, 900, .5, .6); for (let i = 0; i < 14; i++) tone(.4 + i * .25, 300 + i % 3 * 90, 90, .2, .13, 'sawtooth'); },
  robot({ tone, noise }) { tone(0, 220, 1760, .35, .16, 'square'); tone(.32, 110, 104, 2.4, .2, 'sawtooth'); tone(.32, 659, 640, 2.4, .1, 'square'); tone(.32, 663, 676, 2.4, .1, 'square'); noise(.32, 2.4, 2600, 1800, .22); },
  gold({ tone }) { for (let i = 0; i < 26; i++) { const f = [1319, 1568, 1976, 2637][i * 7 % 4]; tone(i * .115, f, f, .13, .1); tone(i * .115 + .04, f * 1.335, f * 1.335, .2, .09); } },
  // The second dozen.
  kernel({ tone, noise, pop }) { for (let i = 0; i < 34; i++) { const at = i * .085 + (i % 3) * .02; pop(at, .3); noise(at, .05, 2400, 900, .22); } noise(3, .5, 700, 90, .5); tone(3, 180, 50, .5, .3, 'sine'); },
  abduct({ tone, noise }) { for (let i = 0; i < 18; i++) { tone(i * .24, 420 + 260 * (i % 2), 680 - 260 * (i % 2), .24, .13, 'sine'); } tone(0, 90, 130, 4.2, .14, 'sine'); noise(0, 4.2, 900, 2600, .06); },
  unseen({ tone, noise }) { noise(0, .8, 4000, 300, .25); seq([988, 932, 880, 831], .16, (at, f) => tone(at, f, f, .14, .13, 'sine')); for (let i = 0; i < 9; i++) noise(1 + i * .42, .09, 1500, 500, .3); },
  pit({ tone, noise, toot }) { tone(0, 160, 38, 3.1, .35, 'sine'); noise(0, 3.1, 1600, 80, .3); for (let i = 0; i < 9; i++) noise(.5 + i * .3, .1, 500, 160, .45); toot(3.2, 120, 60, .9, .5); },
  goldthrone({ tone, noise }) { seq([392, 392, 392, 523, 659, 784], .13, (at, f) => { tone(at, f, f, .2, .16, 'square'); tone(at, f / 2, f / 2, .2, .1); }); noise(.85, .5, 300, 70, .5); },
  holy({ tone, noise }) { for (const f of [523, 659, 784, 1047]) { tone(0, f, f, 1.3, .09, 'sine'); tone(1.1, f * 1.122, f * 1.122, 1.5, .09, 'sine'); } noise(.4, 2, 700, 2400, .22); noise(1.6, 1, 900, 90, .35); },
  theseus({ tone, noise, pop }) { for (let i = 0; i < 6; i++) { const at = i * .6; noise(at, .1, 2600, 600, .4); tone(at, 900 - i * 60, 220, .16, .18, 'square'); tone(at + .1, 130 + i * 30, 60, .3, .3, 'sine'); pop(at + .2, .25); } },
  house({ tone, noise }) { for (let i = 0; i < 14; i++) noise(i * .06, .04, 3000, 1800, .24); seq([523, 659, 784, 1047, 1319, 1568], .1, (at, f) => tone(.9 + at, f, f, .16, .14, 'square')); for (let i = 0; i < 12; i++) tone(1.6 + i * .11, i % 2 ? 1976 : 1568, i % 2 ? 1976 : 1568, .08, .08); },
  made({ tone, noise }) { seq([220, 262, 294, 311, 294, 262, 220], .17, (at, f) => { tone(at, f, f, .2, .16); tone(at, f / 2, f / 2, .2, .14, 'sine'); }); for (let i = 0; i < 2; i++) for (let k = 0; k < 7; k++) tone(1.5 + i * .5 + k * .045, k % 2 ? 480 : 440, k % 2 ? 480 : 440, .045, .07, 'square'); noise(0, .3, 400, 1500, .2); },
  clink({ tone, noise }) { tone(0, 2637, 2637, .12, .07, 'sine'); tone(.03, 3520, 3520, .16, .05, 'sine'); noise(0, .05, 5000, 2500, .1); },
  lucky({ tone, noise }) { noise(0, .3, 400, 1600, .3); for (let i = 0; i < 24; i++) { const f = [988, 1319, 1175, 1568, 1760][i * 3 % 5]; tone(.25 + i * .15, f, f, .12, .1); tone(.31 + i * .15, f * 1.5, f * 1.5, .1, .05); } seq([523, 659, 784, 1047], .12, (at, f) => tone(3.2 + at, f, f, .4, .12)); },
  twoply({ tone, noise }) { for (let i = 0; i < 16; i++) noise(i * .15, .14, 2600 + i * 180, 4200, .22, .9); tone(0, 320, 900, 2.3, .06, 'sine'); noise(2.5, .4, 4000, 300, .6); tone(2.55, 300, 80, .35, .3, 'sine'); },
  polar({ tone, noise }) { tone(0, 55, 220, 1.8, .22, 'sawtooth'); tone(0, 56.5, 226, 1.8, .16, 'square'); for (let i = 0; i < 9; i++) noise(.1 + i * .19, .05, 5200, 3800, .25); tone(1.88, 420, 46, .6, .35, 'sine'); noise(1.88, .5, 3500, 200, .6); },
  plunge({ tone, noise, pop }) { for (let i = 0; i < 4; i++) { const t = .55 + i * .5; tone(t, 210, 62, .16, .34, 'sine'); noise(t, .12, 700, 200, .4); tone(t + .2, 90, 420, .13, .22, 'sine'); pop(t + .32, .2); } },
  flex({ tone, noise }) { tone(0, 98, 147, .7, .24, 'sawtooth'); tone(0, 147, 220, .7, .14, 'sawtooth'); for (let i = 0; i < 13; i++) { tone(.4 + i * .42, 84, 34, .24, .4, 'sine'); noise(.4 + i * .42, .14, 300, 90, .5); } },
  ghostly({ tone, noise }) { for (const [at, f] of [[0, 587], [.25, 554], [.6, 466], [1, 440]]) { tone(at, f, f * 1.12, .8, .1, 'sine'); tone(at + .04, f * 1.01, f * .9, .9, .07, 'sine'); } noise(0, 1.8, 900, 400, .16, 3); },
  corp({ tone, noise }) { seq([880, 698, 587], .2, (at, f) => tone(at, f, f, .22, .14)); for (let i = 0; i < 9; i++) { noise(.65 + i * .08, .04, 1700, 700, .45); tone(.65 + i * .08, 190, 110, .05, .18, 'square'); } },
  octo({ tone, noise, pop }) { for (let i = 0; i < 12; i++) { pop(i * .11, .22); tone(i * .11, 130 + i * 14, 240 + i * 20, .12, .12, 'sine'); } noise(0, 1.4, 500, 1100, .22); tone(1.48, 170, 36, .6, .46, 'sine'); noise(1.48, .5, 900, 120, .7); },
  butter({ tone, noise, pop }) { noise(0, 4.6, 5200, 6800, .16, .7); for (let i = 0; i < 20; i++) pop(.1 + i * .23, .13); tone(0, 520, 130, 1.1, .14, 'sine'); },
  tumble({ tone, noise }) { noise(0, 3.8, 260, 900, .5, 1.6); noise(.3, 3, 900, 300, .3, 2.4); tone(0, 659, 587, .5, .09, 'sine'); tone(.5, 880, 830, .9, .09, 'sine'); },
  glitch({ tone, noise }) { for (let i = 0; i < 14; i++) tone(i * .055, [220, 1760, 440, 98, 990][i % 5], [1760, 110, 880, 700, 60][i % 5], .05, .13, 'square'); noise(.3, .3, 7000, 900, .3); seq([392, 523, 659, 1047], .1, (at, f) => tone(.9 + at, f, f, .35, .1, 'sine')); },
  diamond({ tone, noise }) { tone(0, 62, 330, 1.15, .26, 'sawtooth'); noise(0, 1.1, 200, 3200, .28, 2); noise(1.18, .5, 7800, 3000, .65); seq([2093, 2637, 3136, 3951, 3136, 4186], .06, (at, f) => tone(1.18 + at, f, f, .55, .09, 'sine')); },
  zombie({ tone, noise }) { for (let i = 0; i < 4; i++) tone(i * .3, 120 + i * 16, 80 + i * 9, .75, .22, 'sawtooth'); noise(0, 1, 300, 120, .5); tone(.2, 740, 698, 1.4, .06, 'sine'); tone(.2, 784, 740, 1.4, .06, 'sine'); },
  peach({ tone }) { seq([523, 659, 784, 1047, 1319, 1047, 1319, 1568], .13, (at, f) => { tone(at, f, f, .7, .1, 'sine'); tone(at, f * 2.01, f * 2, .3, .04, 'sine'); }); tone(0, 196, 262, 2.4, .13); },
  bee({ tone }) { for (let i = 0; i < 7; i++) { tone(i * .05, 190 + i * 13, 260 + i * 17, 1.6, .055, 'sawtooth'); tone(1.2 + i * .05, 260 + i * 17, 170 + i * 11, 1, .05, 'sawtooth'); } },
  royal({ tone, noise }) { seq([[0, 392, .16], [.18, 392, .1], [.3, 523, .3], [.62, 659, .2], [.84, 784, .75]], 1, (_, [at, f, l]) => { for (const k of [1, 1.5]) { tone(at, f * k, f * k, l, .1, 'sawtooth'); } tone(at, f / 2, f / 2, l, .12, 'square'); }); for (let i = 0; i < 8; i++) noise(1 + i * .2, .06, 1800, 700, .35); },
  galaxy({ tone, noise }) { tone(0, 700, 40, 3.1, .22, 'sine'); tone(0, 1050, 55, 3.1, .1); noise(0, 3.1, 200, 1800, .3, 2); tone(3.2, 90, 28, 1.1, .5, 'sine'); noise(3.2, .9, 1500, 80, .9); },
  cow({ tone, noise }) { for (const [at, f] of [[0, 180], [.35, 150], [.6, 205]]) { tone(at, f, f * 1.25, .3, .17, 'sawtooth'); tone(at + .28, f * 1.25, f * .8, .65, .17, 'sawtooth'); } for (let i = 0; i < 20; i++) noise(.5 + i * .09 + Math.random() * .03, .07, 420, 120, .5); seq([880, 660], .2, (at, f) => tone(1.2 + at, f, f, .25, .09, 'square')); },
  pumpkin({ tone }) { for (const [at, f] of [[0, 330], [.2, 311], [.4, 294], [.62, 247]]) { tone(at, f, f * .94, .22, .18, 'sawtooth'); tone(at, f * 1.19, f * 1.12, .22, .1, 'sawtooth'); } seq([1175, 1397, 1661, 2093], .08, (at, f) => tone(.95 + at, f, f, .5, .09)); },
  donut({ tone, noise }) { for (let i = 0; i < 5; i++) tone(i * .1, 260 + i * 60, 130, .4, .18, 'sine'); for (let i = 0; i < 16; i++) noise(.3 + i * .16, .12, 500 + i * 25, 240, .28); seq([523, 784, 659], .14, (at, f) => tone(.05 + at, f, f, .3, .1)); },
  shark({ tone, noise }) { seq([82, 87, 82, 87, 82, 87], .13, (at, f) => tone(at, f * 2, f * 2, .11, .24, 'sawtooth')); for (const at of [.45, .95, 1.45]) { noise(at, .1, 3200, 900, 1); tone(at, 260, 60, .18, .35, 'square'); } },
  skunky({ noise, toot }) { toot(0, 130, 62, 1.5, .5); noise(.1, 2.6, 2600, 700, .4, .5); toot(1.6, 95, 150, .25, .4); toot(1.95, 90, 60, .6, .4); },
  disco({ tone, noise }) { for (let i = 0; i < 10; i++) { const at = i * .5; tone(at, 150, 45, .16, .4, 'sine'); noise(at + .25, .05, 8000, 6000, .4); const f = [220, 220, 294, 262][i % 4]; tone(at + .125, f, f, .1, .13, 'sawtooth'); tone(at + .375, f * 2, f * 2, .09, .11, 'sawtooth'); } tone(0, 440, 1760, .5, .1, 'sawtooth'); },
  fatass({ tone, noise, toot }) { tone(0, 180, 1100, .55, .22, 'sine'); tone(.6, 1300, 160, .62, .2, 'sine'); tone(1.25, 95, 24, 1.2, .75, 'sine'); noise(1.25, 1, 700, 60, 1.2); noise(1.25, .12, 2600, 900, 1); toot(1.9, 75, 50, .5, .4); },
  // Stage objects.
  vat({ noise, pop }) { noise(0, .12, 5000, 2200, .8); noise(.05, .5, 900, 250, .6); for (let i = 0; i < 12; i++) pop(.1 + i * .08, .16); },
  shredder({ tone, noise }) { tone(0, 95, 120, 3.8, .13, 'sawtooth'); for (let i = 0; i < 20; i++) noise(i * .19, .15, 3600, 1500, .3); },
  cannon({ tone, noise }) { for (let i = 0; i < 5; i++) { tone(i * .28, 210, 70, .16, .4, 'sine'); noise(i * .28, .08, 1500, 400, .7); tone(i * .28 + .1, 420, 640, .09, .1, 'sine'); } },
  porta({ tone, noise, pop }) { tone(0, 260, 180, .5, .14, 'sawtooth'); noise(.5, .35, 700, 120, 1.1); tone(.5, 110, 45, .35, .45, 'sine'); noise(.7, .9, 1300, 260, .5); for (let i = 0; i < 9; i++) pop(.7 + i * .09, .18); },
  fryer({ noise, tone, pop }) { tone(0, 1568, 1568, .12, .16, 'square'); tone(.16, 1568, 1568, .12, .16, 'square'); noise(.25, 2.4, 6500, 4000, .5, .5); for (let i = 0; i < 14; i++) pop(.3 + i * .12, .12); },
  valve({ tone, noise }) { for (let i = 0; i < 3; i++) tone(i * .13, 900 + i * 180, 1300 + i * 200, .11, .1, 'sawtooth'); noise(.4, 1.7, 400, 900, 1, .7); tone(.4, 70, 110, 1.5, .25, 'sawtooth'); },
  beachball({ tone }) { tone(0, 190, 480, .1, .35, 'sine'); tone(.09, 480, 260, .2, .22, 'sine'); },
  snowball({ noise, tone }) { noise(0, 2.2, 240, 520, .7, 1.2); tone(0, 60, 120, 2.2, .18, 'sine'); },
  organ({ tone }) { seq([[220, 262, 311], [233, 277, 349], [208, 247, 294, 415]], .6, (at, chord) => { for (const f of chord) { tone(at, f, f, .85, .09, 'square'); tone(at, f * 2, f * 2, .85, .05, 'sine'); } }); },
  gumball({ tone, noise }) { noise(0, .1, 6000, 3000, .7); for (let i = 0; i < 16; i++) { const f = 700 + (i * 7 % 5) * 170; tone(.03 + i * .055, f, f * 1.5, .06, .13, 'sine'); } },
  airlock({ noise, tone }) { tone(0, 880, 880, .14, .14, 'square'); tone(.18, 880, 880, .14, .14, 'square'); noise(.3, 2.3, 700, 3800, .9, .8); tone(.3, 300, 90, 2.2, .14, 'sine'); noise(2.55, .12, 500, 200, 1); },
  roulette({ tone, noise }) { noise(0, 4, 900, 500, .3, 2); for (let i = 0, at = .1; at < 4; i++, at += .05 + i * .0032) tone(at, 2300 - i % 2 * 500, 1700, .025, .16, 'square'); tone(4.1, 988, 988, .3, .14, 'sine'); tone(4.2, 1319, 1319, .4, .14, 'sine'); },
  board({ tone, noise, pop }) { for (let k = 0; k < 3; k++) { const at = .15 + k * .95; seq([1, .8, .64, .5], .05, (q, f) => tone(at + q, 190 * f + 60, 330 * f + 60, .07, .2, 'sawtooth')); tone(at + .2, 1200, 320, .58, .1, 'sine'); noise(at + .8, .55, 2600, 300, 1.1); tone(at + .8, 130, 40, .25, .4, 'sine'); pop(at + 1, .15); } },
  carts({ tone, noise }) { for (let i = 0; i < 26; i++) { noise(i * .17, .06, 3800 - i % 3 * 700, 1800, .42); tone(i * .17, 1500 + i % 4 * 210, 1300, .05, .05, 'square'); } noise(0, .25, 1800, 300, .9); tone(.3, 2300, 2700, 3.8, .012, 'sawtooth'); },
  power({ tone, noise }) { noise(0, .06, 2600, 900, .9); tone(.04, 700, 40, 1.1, .2, 'sawtooth'); seq([523, 784, 1047, 1568], .09, (at, f) => tone(1.3 + at, f, f, .5, .12, 'sine')); noise(1.3, .5, 900, 5000, .3); },
  // Commodus: three ceramic clicks, a lever, a tray, and one gold horn on a chain.
  lever({ tone, noise }) { noise(0, .05, 2400, 700, .7); tone(0, 210, 120, .09, .22, 'square'); tone(.09, 520, 300, .14, .1); noise(.12, .3, 700, 1900, .16); },
  reel1({ tone, noise }) { noise(0, .03, 4600, 2100, .6); tone(0, 880, 820, .07, .17); },
  reel2({ tone, noise }) { noise(0, .03, 4600, 2100, .6); tone(0, 988, 930, .07, .17); },
  reel3({ tone, noise }) { noise(0, .04, 4600, 1700, .7); tone(0, 1175, 1100, .12, .19); },
  ping({ tone }) { tone(0, 1760, 1760, .1, .045, 'sine'); },
  win({ tone, noise }) { seq([784, 988, 1319], .07, (at, f) => tone(at, f, f, .22, .13)); for (let i = 0; i < 4; i++) noise(.16 + i * .06, .03, 6000, 3000, .3); },
  bigwin({ tone, noise }) { seq([523, 659, 784, 1047, 1319, 1568], .075, (at, f) => { tone(at, f, f, .3, .13); tone(at, f / 2, f / 2, .2, .07, 'square'); }); for (let i = 0; i < 12; i++) { noise(.4 + i * .05, .03, 6500, 3000, .35); tone(.4 + i * .05, 2093 + i % 3 * 300, 2093, .05, .05, 'sine'); } },
  jackpot({ tone, noise }) { for (let k = 0; k < 3; k++) seq([784, 988, 1175, 1568], .08, (at, f) => { tone(k * .42 + at, f, f, .22, .13); tone(k * .42 + at, f * 1.5, f * 1.5, .16, .05); }); seq([523, 659, 784], 0, (_, f) => tone(1.3, f, f, 1, .1, 'sawtooth')); for (let i = 0; i < 30; i++) { noise(.6 + i * .055, .03, 7000, 3200, .34); tone(.6 + i * .055, 1760 + i * 7 % 5 * 180, 1760, .06, .05, 'sine'); } },
  favor({ tone, noise }) { for (let i = 0; i < 3; i++) noise(i * .05, .03, 6500, 4200, .3); tone(.1, 659, 988, .2, .14, 'sine'); tone(.24, 1319, 1319, .3, .1); },
  nope({ tone }) { tone(0, 220, 200, .1, .13, 'square'); tone(.13, 175, 160, .16, .13, 'square'); },
  ward({ tone, noise }) { noise(0, .08, 3600, 1600, .7); tone(0, 1245, 1245, .5, .13, 'sine'); tone(0, 1865, 1865, .35, .06, 'sine'); },
  plate({ tone, noise }) { noise(0, .05, 2900, 1200, .5); tone(0, 420, 380, .16, .14, 'square'); },
  wheel({ tone, noise }) { for (let i = 0; i < 9; i++) tone(i * .055, 2100 - i % 2 * 400, 1700, .025, .1, 'square'); noise(0, .5, 900, 600, .2, 2); },
  payline({ tone }) { seq([659, 784, 659, 784], .13, (at, f) => tone(at, f, f, .11, .09, 'square')); tone(1.38, 160, 60, .25, .3, 'sine'); },
  change({ tone, noise }) { for (let i = 0; i < 6; i++) { tone(i * .13, 900 - i * 60, 700 - i * 60, .1, .12); noise(i * .13, .05, 2600, 1200, .35); } },
  belts({ tone, noise }) { tone(0, 90, 130, 1.4, .16, 'sawtooth'); for (let i = 0; i < 8; i++) noise(.1 + i * .16, .06, 1700, 700, .4); },
  sacks({ tone, noise }) { for (let i = 0; i < 3; i++) { tone(1.6 + i * .6, 140, 55, .22, .4, 'sine'); noise(1.6 + i * .6, .22, 5200, 2200, .45); } tone(0, 1100, 500, .9, .08, 'sine'); },
  flush({ tone, noise }) { noise(0, .25, 500, 1500, .4); noise(.25, 2, 1800, 260, .8, .7); tone(.3, 260, 80, 1.8, .14, 'sine'); },
  gift({ tone }) { seq([587, 740, 880, 1175], .08, (at, f) => tone(at, f, f, .25, .13)); },
  horn({ tone, noise }) { for (let i = 0; i < 7; i++) { noise(i * .06, .025, 7800, 5200, .3); tone(i * .06, 2637 + i * 5 % 3 * 420, 2500, .06, .05, 'sine'); } tone(.5, 1319, 1319, .4, .08, 'sine'); },
  tap({ noise, tone }) { noise(0, .04, 1600, 600, .8); tone(0, 260, 150, .08, .24, 'sine'); },
  pastdue({ tone }) { tone(0, 440, 415, .16, .13, 'square'); tone(.2, 440, 415, .16, .13, 'square'); tone(.4, 330, 294, .4, .14, 'square'); },
  page({ noise }) { noise(0, .11, 1500, 4200, .45); noise(.09, .09, 3800, 1700, .35); },
  stamp({ noise, tone }) { noise(0, .09, 1300, 260, 1); tone(0, 190, 70, .14, .4, 'sine'); tone(.14, 988, 988, .2, .08); },
  throneflush({ tone, noise }) { tone(0, 420, 300, .1, .2, 'square'); noise(.1, 2, 2000, 220, 1, .7); tone(.15, 330, 60, 1.8, .2, 'sine'); for (let i = 0; i < 6; i++) tone(1.4 + i * .1, 260 + i * 30, 420 + i * 30, .07, .12, 'sine'); },
  // House rules.
  rattle({ noise, tone }) { for (let i = 0; i < 9; i++) noise(i * .055, .035, 3600 - i % 2 * 900, 1700, .5); for (const [at, v] of [[.72, .8], [.86, .6], [1.02, .7], [1.14, .4], [1.24, .3]]) { noise(at, .05, 1900, 600, v); tone(at, 330, 170, .05, v * .3, 'sine'); } },
  // Dice for a new look: they clatter, settle, and something good comes out.
  tumble({ tone, noise }) { [0, .1, .19, .3, .38, .5, .58, .69, .8, .9].forEach((at, i) => { const f = 900 + i * 7 % 5 * 170; noise(at, .035, 4200, 1600, .5 - i * .025); tone(at, f, f * .7, .05, .13, 'square'); }); [784, 988, 1175, 1568].forEach((f, i) => tone(1.06 + i * .055, f, f, .35, .12)); noise(1.06, .3, 5000, 9000, .12); },
  // Fabric, then a pop.
  swish({ tone, noise }) { noise(0, .24, 900, 4200, .28, .7); tone(.3, 420, 980, .1, .16, 'sine'); tone(.36, 1320, 1320, .16, .07); },
  unswish({ tone, noise }) { noise(0, .24, 4200, 800, .28, .7); tone(.28, 820, 360, .13, .15, 'sine'); },
  // Paying for something: a handful of coins dropped on the counter, and one that spins to a stop.
  coins({ tone, noise }) { const clink = (at, f, l) => { tone(at, f, f * .998, .22, l, 'sine'); tone(at, f * 2.76, f * 2.75, .12, l * .5, 'sine'); tone(at, f * 5.4, f * 5.39, .05, l * .25, 'sine'); noise(at, .015, 9000, 6000, l * 1.6); }; clink(0, 1976, .16); clink(.08, 2637, .2); [.2, .27, .33, .41].forEach((at, i) => clink(at, [2349, 1865, 2489, 2093][i], .1)); for (let i = 0, at = .5, g = .075; i < 7; i++, at += g, g *= .78) clink(at, 2217, .07 - i * .007); },
  sizzle({ tone, noise }) { noise(0, .55, 7000, 3500, .55, .6); noise(.03, .2, 1800, 700, .5); tone(0, 260, 120, .14, .12, 'sawtooth'); },
  // The Big One is in the building. Somewhere far away, one toilet flushes.
  bigflush({ tone, noise, pop }) { noise(0, .5, 340, 620, .22, 1.2); noise(.35, 2.3, 620, 130, .3, 1); tone(.4, 150, 48, 2, .12, 'sine'); for (let i = 0; i < 5; i++) pop(2 + i * .17, .09 - i * .012); },
  squelch({ tone, noise, pop }) { noise(0, .2, 700, 180, .7); tone(.02, 190, 80, .2, .2, 'sine'); pop(.14, .16); pop(.22, .12); },
  slide({ tone }) { tone(0, 520, 1150, .3, .1, 'sine'); tone(.28, 1150, 420, .22, .08, 'sine'); },
  cash({ tone, noise }) { noise(0, .06, 6000, 3000, .6); tone(.05, 1319, 1319, .1, .13, 'square'); seq([1568, 2093, 2637, 3136], .07, (at, f) => { tone(.14 + at, f, f, .35, .1, 'sine'); tone(.14 + at, f * 1.5, f * 1.5, .2, .04, 'sine'); }); },
  sevenout({ tone }) { seq([392, 370, 349, 311], .19, (at, f) => { tone(at, f, at > .5 ? f * .8 : f, at > .5 ? .7 : .17, .13, 'sawtooth'); tone(at, f / 2, f / 2, .2, .1); }); },
  whistle({ tone, noise }) { for (const [at, l] of [[0, .16], [.24, .65]]) { for (let i = 0; i < l / .035; i++) tone(at + i * .035, 2350 + i % 2 * 190, 2250 + i % 2 * 190, .045, .1, 'sine'); noise(at, l, 3000, 2600, .16); } },
  offline({ tone, noise }) { tone(0, 880, 880, .13, .11, 'square'); tone(.16, 587, 587, .13, .11, 'square'); tone(.32, 392, 370, .45, .11, 'square'); noise(.32, .4, 1500, 700, .2); },
  online({ tone, noise }) { for (let i = 0; i < 8; i++) tone(i * .045, i % 2 ? 1270 : 2100, i % 2 ? 1330 : 2050, .045, .07, 'square'); noise(.1, .3, 1800, 2600, .2); seq([784, 1175], .1, (at, f) => tone(.42 + at, f, f, .2, .12, 'sine')); },
  scan({ tone }) { tone(0, 1245, 1245, .12, .15, 'square'); seq([1047, 1319, 1568], .07, (at, f) => tone(.2 + at, f, f, .2, .1, 'sine')); },
  bell({ tone }) { for (let i = 0; i < 3; i++) for (const [k, l] of [[1, .24], [2.01, .12], [2.4, .1], [3.02, .07], [.5, .16]]) tone(i * .7, 196 * k, 195 * k, 1.5, l, 'sine'); },
  // Everything else.
  count({ tone }) { tone(0, 784, 784, .1, .12); },
  ready({ tone }) { seq([659, 880, 1319], .09, (at, f) => { tone(at, f, f, .28, .15); tone(at, f * 2, f * 2, .18, .05, 'sine'); }); },
  open({ tone, noise }) { seq([392, 523, 659, 784, 1047], .11, (at, f) => { tone(at, f, f, .4, .13, 'sawtooth'); tone(at, f * 1.5, f * 1.5, .4, .07); }); noise(.45, .8, 5000, 9000, .25); },
  secret({ tone, noise }) { // Three knocks, a creak, then the secret theme.
    for (const at of [0, .22, .44]) { noise(at, .07, 500, 160, 1.1); tone(at, 160, 70, .1, .4, 'sine'); } tone(.75, 240, 520, .5, .08, 'sawtooth'); tone(1.25, 98, 98, 2.3, .18, 'sawtooth'); seq([[1.3, 392, .4], [1.7, 587, .3], [2, 554, .18], [2.2, 466, .3], [2.5, 440, .22], [2.72, 392, 1.1]], 1, (_, [at, f, l]) => { tone(at, f, f, l, .2, 'triangle'); tone(at, f * 2, f * 2, l, .07, 'sine'); }); noise(1.25, .9, 900, 90, 1); },
  // Overtime: a shift bell, then something large getting out of bed.
  overtime({ tone, noise }) { seq([523, 659, 523, 784], .15, (at, f) => { tone(at, f, f, .3, .16, 'triangle'); tone(at, f * 2, f * 2, .16, .05, 'sine'); }); tone(.6, 196, 196, .9, .14, 'sawtooth'); tone(.6, 233, 233, .9, .1, 'sawtooth'); noise(.6, .5, 3000, 6000, .12); },
  cry({ tone, noise }) { tone(0, 420, 760, .16, .14, 'sawtooth'); tone(.13, 760, 470, .4, .16, 'sawtooth'); tone(.13, 1140, 700, .4, .06, 'triangle'); noise(.02, .45, 1500, 900, .1); },
  omen({ tone, noise }) { seq([0, .75, 1.5], 1, (_, at) => { tone(at, 92, 34, .5, .5, 'sine'); noise(at, .4, 300, 70, .5, 1); }); tone(1.7, 65, 98, 1.5, .16, 'sawtooth'); tone(1.7, 69, 104, 1.5, .12, 'sawtooth'); },
  monster({ tone, noise, toot }) { // Three footsteps, one enormous belly rumble, then its own theme.
    seq([0, .5, 1], 1, (_, at) => { tone(at, 110, 30, .45, .5, 'sine'); noise(at, .35, 420, 70, .6, 1); }); toot(1.35, 48, 70, 1.3, .5); noise(1.35, 1.5, 200, 700, .4, 1);
    seq([[2.7, 131, .22], [2.95, 131, .22], [3.2, 196, .5], [3.75, 208, .3], [4.1, 196, .3], [4.45, 156, .9]], 1, (_, [at, f, l]) => { tone(at, f, f, l, .2, 'sawtooth'); tone(at, f * 1.5, f * 1.5, l, .09, 'sawtooth'); tone(at, f / 2, f / 2, l, .2, 'triangle'); }); },
  rage({ tone, noise, toot }) { toot(0, 90, 42, .9, .5); noise(0, .9, 900, 120, .5, 1); tone(.1, 220, 60, .8, .2, 'sawtooth'); tone(.1, 233, 63, .8, .16, 'sawtooth'); },
  // A slurp and one deep swallow, then what follows a good meal.
  gulp({ tone, noise }) { noise(0, .34, 500, 3200, .3, 2); tone(0, 180, 620, .33, .14, 'sine'); tone(.36, 260, 70, .16, .5, 'sine'); tone(.5, 130, 48, .22, .45, 'sine'); noise(.36, .12, 700, 160, .3); },
  burp({ tone, noise, toot }) { toot(0, 96, 58, .75, .5); tone(0, 98, 60, .7, .14, 'sawtooth'); noise(.02, .6, 420, 180, .22, 2); seq([[.62, 523], [.72, 784], [.82, 1047]], 1, (_, [at, f]) => tone(at, f, f, .2, .1)); },
  monsterdown({ tone, noise, toot }) { toot(0, 80, 30, 1.4, .5); seq([0, .25, .45, .6, .75, .9, 1.1], 1, (_, at) => noise(at, .25, 900, 80, .45, 1)); tone(1.1, 90, 28, 1, .5, 'sine'); seq([[1.6, 392], [1.78, 523], [1.96, 659], [2.14, 784], [2.44, 659], [2.62, 784], [2.8, 1047]], 1, (i, [at, f]) => { const l = i === 6 ? 1.1 : .24; tone(at, f, f, l, .14, 'sawtooth'); tone(at, f / 2, f / 2, l, .12, 'square'); tone(at, f * .75, f * .75, l, .07, 'triangle'); }); },
  secretdown({ tone, noise }) { seq([523, 659, 784, 1047, 784, 1047, 1319, 1568], .11, (at, f) => { tone(at, f, f, .35, .12, 'sawtooth'); tone(at, f / 2, f / 2, .35, .1, 'square'); }); noise(.75, 1.2, 4000, 9000, .4); },
  rivals({ tone, noise }) { seq([[0, 294], [.18, 440], [.36, 294], [.54, 415], [.9, 220], [1.08, 330], [1.26, 220], [1.44, 311]], 1, (_, [at, f]) => tone(at, f, f, .17, .17, at < .8 ? 'square' : 'sawtooth')); for (const at of [1.75, 1.95]) { noise(at, .1, 2600, 800, 1); tone(at, 180, 60, .2, .4, 'sine'); } for (const k of [1, 1.06, 1.5]) tone(2.15, 233 * k, 220 * k, 1, .13, 'sawtooth'); },
  job({ tone }) { seq([784, 988, 784], .1, (at, f) => tone(at, f, f, .14, .14, 'sine')); },
  jobdone({ tone }) { seq([523, 659, 784, 1047], .08, (at, f) => { tone(at, f, f, .25, .14); tone(at, f * 1.25, f * 1.25, .25, .07); }); },
  jobfail({ tone, toot }) { tone(0, 330, 311, .2, .16, 'square'); tone(.22, 262, 247, .2, .16, 'square'); toot(.46, 110, 62, .5, .35); },
  unclog({ noise, pop, tone }) { tone(0, 140, 420, .16, .3, 'sine'); noise(.12, .5, 1500, 300, .6); for (let i = 0; i < 6; i++) pop(.15 + i * .06, .2); },
  shatter({ noise, tone }) { noise(0, .4, 7000, 2500, .7); seq([2637, 2093, 3136, 1760], .04, (at, f) => tone(at, f, f * .9, .25, .09)); },
  stomp({ tone, noise }) { tone(0, 120, 30, .5, .6, 'sine'); noise(0, .4, 600, 80, .9); },
  quack({ tone }) { for (const at of [0, .13]) tone(at, 620, 430, .11, .16, 'sawtooth'); },
};

// ---- Bosses ----------------------------------------------------------------
// Each boss belongs to a family of sounds and has a short tune of its own, worked out from its name, so no two
// sound alike. kind: intro, wind (an attack is coming), phase, finale, trick, crack or down.
const VOICES = {
  engine: (k, at, f, l, v) => { k.tone(at, f * .5, f * .62, l, v * .9, 'sawtooth'); k.tone(at, f * .51, f * .6, l, v * .7, 'square'); }, metal: (k, at, f, l, v) => { for (const [m, q] of [[1, 1], [2.76, .5], [5.4, .25]]) k.tone(at, f * m, f * m * .99, l * 1.4, v * q, 'sine'); },
  glass: (k, at, f, l, v) => { k.tone(at, f * 2, f * 2, l * 1.6, v * .7, 'sine'); k.tone(at, f * 5.02, f * 5, l, v * .2, 'sine'); }, buzz: (k, at, f, l, v) => { k.tone(at, f, f * 1.06, l, v * .6, 'sawtooth'); k.tone(at, f * 1.03, f * .98, l, v * .6, 'sawtooth'); },
  beast: (k, at, f, l, v) => { k.toot(at, f * .5, f * .34, l * 1.5, v * 1.7); k.noise(at, l, 700, 160, v, 1.5); }, choir: (k, at, f, l, v) => { for (const m of [1, 1.26, 1.5]) k.tone(at, f * m, f * m, l * 1.7, v * .45, 'sine'); },
  chip: (k, at, f, l, v) => { k.tone(at, f, f, l * .5, v * .6, 'square'); k.tone(at + l * .5, f * 1.5, f * 1.5, l * .5, v * .5, 'square'); }, whistle: (k, at, f, l, v) => { k.tone(at, f * 4, f * 4.3, l, v * .5, 'sine'); k.noise(at, l, 5200, 6200, v * .35, 6); },
  bass: (k, at, f, l, v) => { k.tone(at, f * .5, f * .25, l * 1.3, v * 2.2, 'sine'); k.tone(at, f, f * .5, l, v * .5, 'square'); }, wet: (k, at, f, l, v) => { k.tone(at, f * .8, f * 1.7, l * .7, v * 1.2, 'sine'); k.pop(at + l * .3, v); k.noise(at, l, 900, 300, v * .5, 3); },
  squeak: (k, at, f, l, v) => { k.tone(at, f * 2.4, f * 3.6, l * .5, v * .7, 'sine'); k.tone(at + l * .5, f * 3.4, f * 2.2, l * .5, v * .7, 'sine'); }, drum: (k, at, f, l, v) => { k.tone(at, f * .8, f * .28, .22, v * 2.4, 'sine'); k.noise(at, .09, 1700, 500, v); },
  brass: (k, at, f, l, v) => { k.tone(at, f * .97, f, l, v * .8, 'sawtooth'); k.tone(at, f * 1.5, f * 1.5, l, v * .4, 'sawtooth'); }, wind: (k, at, f, l, v) => { k.noise(at, l * 1.7, f * 2, f * 5, v * 1.5, 5); k.tone(at, f, f * 1.1, l * 1.4, v * .3, 'sine'); },
  bell: (k, at, f, l, v) => { for (const [m, q] of [[1, 1], [2.4, .4], [3.02, .25]]) k.tone(at, f * m, f * m, l * 2.2, v * .8 * q, 'sine'); }, ghost: (k, at, f, l, v) => { k.tone(at, f * 1.5, f * 1.33, l * 1.6, v * .8, 'sine'); k.tone(at + .05, f * 1.52, f * 1.31, l * 1.6, v * .5, 'triangle'); },
  theremin: (k, at, f, l, v) => { k.tone(at, f * 1.8, f * 2.1, l * 1.4, v * .9, 'sine'); k.tone(at, f * .9, f * 1.05, l * 1.4, v * .4, 'triangle'); },
};
const STEPS = [0, 1, 3, 5, 6, 7, 8, 11, 12], hash = id => [...id].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const bossTune = id => { let n = hash(id); return Array.from({ length: 5 }, (_, i) => { n = Math.imul(n ^ n >>> 13, 1540483477) >>> 0; return i ? STEPS[n % STEPS.length] : 0; }); };
const EVEN = { wind: 2, whistle: 1.7, chip: 1.35, buzz: 1.3, brass: 1.3, squeak: 1.25, drum: .75, bass: .75 };
export const voiceOf = v => VOICES[v] ? v : 'brass';
export function bossSfx(sound, id, voice, kind, force = 1) {
  const V = VOICES[voiceOf(voice)], root = 130 * 2 ** (hash(id) % 9 / 12), tune = bossTune(id), note = s => root * 2 ** (s / 12);
  SCORES['~boss'] = k => {
    if (kind === 'intro') { tune.forEach((s, i) => V(k, i * .19, note(s), i === 4 ? .8 : .2, .2)); V(k, .76, note(tune[4] - 12), .9, .16); }
    if (kind === 'wind') { V(k, 0, note(tune[1]), .12, .13); V(k, .1, note(tune[1] + 5), .16, .15); }
    if (kind === 'phase') { k.noise(0, .8, 1300, 110, .45, 1); [0, 1, 6].forEach((s, i) => V(k, i * .05, note(s), .7, .16)); tune.slice(0, 4).forEach((s, i) => V(k, .75 + i * .12, note(s + 12), .16, .15)); }
    if (kind === 'finale') { for (let i = 0; i < 8; i++) V(k, i * .1, note(tune[i % 5] + (i > 3 ? 12 : 0)), .12, .15); k.toot(.8, 70, 44, .8, .35); }
    if (kind === 'trick') { V(k, 0, note(12), .14, .13); V(k, .14, note(tune[2]), .28, .14); }
    if (kind === 'crack') { k.noise(0, .35, 6500, 1800, .5); V(k, .05, note(18), .3, .12); }
    if (kind === 'down') { [...tune].reverse().forEach((s, i) => V(k, i * .17, note(s - i * 2), i === 4 ? .9 : .18, .17)); k.noise(.6, .8, 900, 70, .4, 1); }
  }; return sfx(sound, '~boss', force * (EVEN[voiceOf(voice)] || 1));
}
Object.assign(SCORES, {
  cheer({ tone, noise }) { noise(0, 1.1, 1100, 2300, .34, .7); noise(.1, .9, 2400, 3300, .18, 1); seq([523, 659, 784, 1047, 1319], .08, (at, f) => tone(at, f, f, .22, .1)); for (let i = 0; i < 8; i++) noise(.2 + i * .09, .03, 3000, 1500, .3); },
  groan({ tone, noise }) { for (const f of [196, 233, 277]) tone(0, f, f * .62, .9, .1, 'sawtooth'); noise(0, .8, 700, 260, .25, 1); },
  seven({ tone }) { for (let i = 0; i < 3; i++) { tone(i * .34, 740, 740, .16, .13, 'square'); tone(i * .34 + .17, 523, 523, .16, .13, 'square'); } },
  drop({ tone }) { seq([784, 1175, 1568], .07, (at, f) => { tone(at, f, f, .35, .11); tone(at, f * 1.5, f * 1.5, .35, .05, 'sine'); }); },
});
