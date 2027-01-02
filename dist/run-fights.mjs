// What every boss does: one signature attack for each of its four phases, in the words of run-fight.mjs.
//
// m      [name, how the body moves while doing it, the attack, a breather afterwards]
// say    what it mutters when you come close
// limb   [icon, name] a part that comes loose in the second phase and can be shot off
const P = Math.PI, H = P / 2, Q = P / 4, TURN = P * 2 / 7;
const A = {
  // ---- Regulars of several stages
  teal: { say: 'Eyes on the road, sweetie.', limb: ['basket', 'Basket'], m: [
    ['Mirror Check', 'rush', f => { f.dash(0, { len: 520, trail: 'slick', every: .22 }); f.roll(1.2, { look: 'soda', n: 2, v: 220 }); }],
    ['Loose Basket', 'sweep', f => { f.dash(0, { len: 420 }); f.roll(.9, { look: 'cooler', n: 3, arc: 1.5, bounce: true, turn: P }); f.patch(1.1, 'slick', { n: 4, far: 90 }); }],
    ['One Wheel Up', 'rush', f => { f.arm(0, { gap: [70, 190], sweep: 2.8, look: 'oil', tip: 'tire' }); f.dash(3.1, { turn: .4 }); }],
    ['Victory Lap', 'rush', f => { f.dashes(0, 4, 1.35, i => ({ len: 540, wait: .7, turn: i % 2 ? .35 : -.35, trail: 'slick' })); f.rest(6, 1); }]] },
  janitor: { say: 'I just mopped there.', limb: ['tub', 'Bucket'], m: [
    ['Clean Strip', 'sweep', f => { f.cone(0, { half: .75, len: 300, look: 'suds' }); f.patch(1.1, 'slick', { n: 5, far: 170 }); }],
    ['Wring It Out', 'sweep', f => { f.arm(0, { sweep: 2.6, len: 330, look: 'suds', tip: 'bubbles' }); f.adds(2.2, 'sponge', 2); }],
    ['Dual Plungers', 'throw', f => { for (let i = 0; i < 4; i++) f.lane(i * .75, { off: (i % 2 ? 1 : -1) * 46, wide: 38, look: 'suds', tip: 'plunger' }); f.pull(1, 1); f.fan(3.3, { look: 'plunger', n: 4, skip: 1 }); }],
    ['Runaway Polisher', 'spin', f => { f.dashes(0, 3, 1.5, i => ({ len: 480, trail: 'slick', turn: [0, .5, -.5][i] })); f.arm(4.6, { sweep: 5, time: 2.6, len: 360, look: 'wire', gap: [90, 190] }); }]] },
  inspector: { say: 'I am writing that down.', limb: ['paper', 'Clipboard'], m: [
    ['Citation', 'point', f => { f.lane(0, { wide: 16, look: 'ink' }); f.fan(.7, { n: 3, arc: .2, look: 'paper', v: 260 }); }],
    ['Off Limits', 'slam', f => { f.patch(0, 'lag', { on: 'you', n: 5, far: 170 }); f.rain(.5, { n: 5, r: 58, look: 'nope' }); }],
    ['Tape Measure', 'sweep', f => { f.arm(0, { len: 520, sweep: 3.1, time: 2.6, look: 'tape', gap: [250, 380] }); f.lanes(1.2, [-.6, .6], { look: 'tape', wide: 14 }); }],
    ['CONDEMNED', 'slam', f => { for (let i = 0; i < 3; i++) f.rows(i * 1.7, { n: 5, gap: 100, a: i % 2 * H, look: 'stamp', mark: 'check' }); }]] },
  plumber: { say: 'That will be extra.', limb: ['nut', 'Tool Belt'], m: [
    ['Wrench Turn', 'rush', f => { f.roll(0, { back: 1.7, v: 420, look: 'nut', r: 26, tip: true }); f.dash(1.5, { len: 440 }); }],
    ['Burst Supply Line', 'spin', f => { f.fans(0, 4, .55, i => ({ n: 8, arc: 1.5, skip: 1 + i * 2, look: 'drop', turn: f.way * (i - 1.5) * .12 })); f.patch(1, 'slick', { n: 4 }); }],
    ['Pipe Bulge', 'jump', f => { f.rain(0, { n: 8, path: 62, r: 50, every: .2, look: 'drops', after: 'slick' }); f.rain(1.5, { n: 8, path: 62, r: 50, every: .16, look: 'drops' }); }],
    ['Full Bore', 'blow', f => { for (let i = 0; i < 3; i++) { f.dash(i * 1.7, { len: 560, wait: .85, trail: 'slick' }); f.fan(i * 1.7 + 1.1, { turn: P, n: 5, arc: 1, look: 'drop' }); } f.rest(5.4); }]] },
  throne: { say: 'You may kneel.', limb: ['toilet', 'Golden Lid'], m: [
    ['Rising Lid', 'call', f => { f.orbit(0, { n: 10, free: [0, 5], look: 'drops' }); f.fan(1.6, { n: 7, arc: P, skip: 3 }); }],
    ['Cracked Rim', 'slam', f => { f.wave(0, { look: 'glass', mark: 'crystal' }); f.wave(1.3, { look: 'glass', mark: 'crystal' }); f.lane(1.9, { look: 'crack', wide: 22 }); }],
    ['Tipping Tank', 'sweep', f => { f.cone(0, { half: .95, len: 390, warm: 1.15, look: 'water', shove: 260 }); f.tide(1.4, { look: 'water', mark: 'duck' }); f.cone(3.3, { half: .95, len: 390, look: 'water', turn: 0 }); }],
    ['Divine Flush', 'inhale', f => { f.pull(0, 4.4); f.arm(.2, { sweep: 6.4, time: 4.6, len: 470, look: 'water', wide: 30 }); f.arm(.2, { sweep: 6.4, time: 4.6, len: 470, look: 'water', wide: 30, turn: P * .7 }); f.wave(5, { open: .7, mark: 'crystal' }); }, 1]] },
  coach: { say: 'Give me twenty!', limb: ['clock', 'Whistle'], m: [
    ['On Your Marks', 'point', f => { f.dash(0, { len: 560, wait: .9 }); f.roll(1.6, { look: 'basketball', n: 1, bounce: true }); }],
    ['Dodgeball Drill', 'call', f => { f.roll(0, { look: 'basketball', n: 5, arc: 1.2, bounce: true, time: 3.6, v: 240 }); f.roll(1.2, { look: 'basketball', n: 2, arc: .5, bounce: true, time: 3 }); }],
    ['Starting Line', 'blow', f => { f.tide(0, { look: 'chalk', v: 210, mark: 'flag' }); f.tide(1.5, { look: 'chalk', v: 210, mark: 'flag' }); f.adds(.4, 'dodgeball', 2); }],
    ['Wind Sprints', 'rush', f => { for (let i = 0; i < 5; i++) f.dash(i * 1.1, { len: 340 + i * 40, wait: .62 }); f.rest(5.9, 1.4); }]] },
  flylord: { say: 'You smell divine.', limb: ['foe:fly', 'Left Wing'], m: [
    ['Wing Beat', 'spin', f => { f.fan(0, { turn: -.35, n: 5, look: 'foe:fly' }); f.fan(.7, { turn: .35, n: 5, look: 'foe:fly' }); f.fan(1.4, { n: 6, skip: 2, look: 'foe:fly' }); }],
    ['Hatching Crown', 'call', f => { f.orbit(0, { n: 12, free: [0, 1], out: 110, look: 'foe:fly', r: 16 }); f.adds(1, 'fly', 3); }],
    ['Two Clouds', 'inhale', f => { f.tide(0, { open: 95, look: 'swarm', mark: 'crystal', v: 150 }); f.tide(1.7, { open: 80, look: 'swarm', turn: H, mark: 'crystal', v: 150 }); }],
    ['Maggot Wheel', 'spin', f => { f.spiral(0, { arms: 3, time: 4.2, tooth: 5, look: 'huff' }); f.wave(4.6, { mark: 'foe:fly' }); }]] },
  chef: { say: 'Pink in the middle is fine.', limb: ['foe:glove', 'Oven Mitt'], m: [
    ['Pancake Toss', 'throw', f => { f.roll(0, { look: 'foe:pancake', back: 1.8, v: 380 }); f.cone(1.5, { half: .4, len: 320, look: 'grease' }); f.patch(2.6, 'slick', { on: 'you' }); }],
    ['Hot Pan', 'slam', f => { f.rain(0, { n: 7, look: 'foe:ketchup' }); f.adds(1.2, 'pancake,ketchup', 1); }],
    ['Apron on Fire', 'rush', f => { f.dashes(0, 3, 1.35, i => ({ trail: 'fire', every: .16, turn: i % 2 ? .5 : -.4, len: 420 })); }],
    ['Flip the Stove', 'slam', f => { f.rain(0, { n: 9, r: 52, look: 'plate', every: .16 }); f.rain(1.8, { n: 9, r: 52, look: 'chili', every: .12, after: 'fire' }); f.wave(3.6, { look: 'fire', mark: 'plate', open: .6 }); }, 1]] },
  sludge: { say: 'Room for one more.', limb: ['bottle', 'Bottle Cap'], m: [
    ['Slow Digestion', 'inhale', f => { f.suck(0, 2.4); f.rain(.4, { n: 5, r: 54, after: 'slick', look: 'huff' }); }],
    ['Belly Swell', 'slam', f => { f.adds(0, 'blob', 3); f.rain(.4, { n: 8, ringed: 165, r: 46, look: 'gas', exits: 2 }); }],
    ['Embedded Junk', 'point', f => { for (let i = 0; i < 4; i++) f.cone(i * .7, { half: .42, len: 330, look: 'junk', tip: ['bone', 'bottle', 'shoe', 'tire'][i], turn: [0, .5, -.5, 0][i] }); }],
    ['Three Belches', 'blow', f => { for (let i = 0; i < 3; i++) { f.wave(i * 1.9, { open: .66 - i * .04, look: 'gas', mark: 'bottle', v: 225 }); f.cone(i * 1.9 + .7, { half: .35, len: 260, look: 'gas', shove: 300 }); } }, 1]] },
  kraken: { say: 'Come in, the water is brown.', limb: ['loop', 'Tentacle'], m: [
    ['Grabbing Arm', 'sweep', f => { f.lane(0, { len: 430, wide: 34, look: 'tentacle', live: .5 }); f.suck(.4, 1.6); f.lane(1.3, { len: 430, wide: 34, look: 'tentacle', live: .5 }); }],
    ['Through the Floor', 'slam', f => { f.rain(0, { n: 9, r: 50, every: .16, look: 'loop' }); f.rain(1.8, { chase: true, n: 4, every: .35, r: 54, look: 'loop' }); }],
    ['Braided Sweep', 'sweep', f => { f.arm(0, { sweep: 2.5, len: 480, gap: [180, 290], look: 'tentacle', wide: 28 }); f.arm(0, { sweep: 2.5, len: 480, gap: [180, 290], look: 'tentacle', wide: 28, way: -f.way }); }],
    ['The Final Flush', 'inhale', f => { f.pull(0, 4.6); f.orbit(.2, { n: 9, free: [0, 3, 6], out: 70, spin: 1.5, time: 4.4, r: 24, look: 'loop' }); f.wave(3.6, { open: .65, look: 'water', mark: 'duck' }); f.wave(5, { open: .65, look: 'water', mark: 'duck' }); }, 1]] },
  yeti: { say: 'Bless me.', limb: ['foe:snowman', 'Left Mitten'], m: [
    ['Tickly Nose', 'blow', f => { f.cone(0, { half: .6, len: 400, warm: 1.1, look: 'snow', shove: 420 }); f.fan(1.4, { n: 5, look: 'ice' }); }],
    ['Shedding', 'spin', f => { f.rain(0, { n: 6, r: 52, look: 'foe:snowman' }); f.adds(1.2, 'snowman', 2); }],
    ['Snowbanks', 'slam', f => { f.tide(0, { look: 'snow', open: 84, v: 150 }); f.tide(1.4, { look: 'snow', open: 78, v: 150, turn: H }); f.wave(3, { look: 'ice', mark: 'pine' }); }],
    ['Whiteout Sneeze', 'blow', f => { for (let i = 0; i < 3; i++) { f.cone(i * 1.9, { half: .55, len: 380, look: 'snow', shove: 460 }); f.tide(i * 1.9 + .6, { look: 'snow', v: 200, mark: 'pine' }); } f.rest(5.8); }]] },
  phantom: { say: 'Occupied.', limb: ['chain', 'Ghostly Chain'], m: [
    ['Rippling Bowl', 'spin', f => { f.blink(0, { look: 'toilet' }); f.fan(1.1, { n: 5, look: 'roll' }); f.pull(1.2, 1); }],
    ['False Flushers', 'call', f => { f.dark(0, 4.5); f.fakes(.2, 3); f.fan(1.8, { n: 5, arc: .6 }); }],
    ['Rattling Lid', 'inhale', f => { for (let i = 0; i < 3; i++) { f.rain(i * 1.6, { n: 1, r: 92, warm: 1.05, look: 'toilet' }); f.wave(i * 1.6 + .5, { open: .75, far: 420, look: 'water', mark: 'toilet' }); } }],
    ['All of the Toilets', 'call', f => { f.dark(0, 5); for (let i = 0; i < 5; i++) f.lane(i * .8, { on: 'you', mid: true, a: i % 2 * H + i * .3, wide: 42, look: 'water', tip: 'toilet' }); f.flood(4.4, { look: 'water' }); }, 1]] },
  baby: { say: 'Uppies!', limb: ['foe:dirtydiaper', 'Diaper Tab'], m: [
    ['Pacifier Point', 'throw', f => { f.rain(0, { n: 4, path: 80, r: 50, look: 'foe:dirtydiaper', after: 'stink' }); f.dash(1.2, { len: 360, wait: .85 }); }],
    ['Loose Tabs', 'call', f => { f.adds(0, 'dirtydiaper', 3); f.hop(1, { r: 105 }); }],
    ['Heel Kicks', 'slam', f => { for (let i = 0; i < 4; i++) f.wave(i * 1.25, { open: .6, turn: [.4, -.74, -.3, .74][i], dx: i % 2 ? .6 : -.6, far: 420, v: 230, mark: 'moon' }); }],
    ['Full Tantrum', 'blow', f => { for (let i = 0; i < 4; i++) f.fan(i * 1, { n: 9, arc: 2.2, skip: 2 + (i * 3) % 5, look: 'drop', v: 230 }); f.wave(4.1, { look: 'water', mark: 'moon', open: .6 }); f.rest(5.3, 1.3); }]] },
  unicorn: { say: 'I can see your bones.', limb: ['flame', 'Golden Horn'], m: [
    ['Sparkle Charge', 'rush', f => { f.dash(0, { len: 560, trail: 'fire', every: .3 }); f.fan(1.6, { n: 5, look: 'rainbow' }); }],
    ['Mirror Ponies', 'rush', f => { f.fakes(0, 2); f.rows(.7, { n: 5, look: 'glitter', mark: 'heart', turn: 0 }); f.dash(1.6, { len: 480 }); }],
    ['Living Mane', 'sweep', f => { f.arm(0, { sweep: 3.4, time: 2.8, gap: [130, 230], look: 'mane', wide: 22 }); f.arm(.3, { sweep: 3.4, time: 2.8, gap: [250, 350], turn: P, look: 'mane', wide: 22 }); }],
    ['Rainbow in the Dark', 'spin', f => { f.dark(0, 5); f.spiral(0, { arms: 3, time: 4.6, flip: true, look: 'star', turn: .23 }); f.dash(5, { len: 600 }); }]] },
  devil: { say: 'Spicy enough?', limb: ['flame', 'Tail'], m: [
    ['Tail Hook', 'sweep', f => { f.arm(0, { sweep: 3.6, time: 1.8, len: 310, look: 'fire', gap: [70, 130] }); f.patch(1.6, 'fire', { n: 4, far: 150 }); }],
    ['Imp Drop', 'call', f => { f.rain(0, { n: 6, look: 'foe:imp' }); f.adds(1, 'imp', 3); }],
    ['Wing by Wing', 'blow', f => { f.tide(0, { turn: .5, look: 'fire', v: 160, mark: 'fork' }); f.tide(1.5, { turn: -.5, look: 'fire', v: 160, mark: 'fork' }); }],
    ['Nine Embers', 'spin', f => { f.orbit(0, { n: 9, free: [], out: 0, d: 130, spin: 1.8, time: 5, r: 16, look: 'flame' }); for (let i = 0; i < 3; i++) f.wave(.8 + i * 1.75, { look: 'fire', mark: 'fork', open: .55 }); }, 1]] },
  ufo: { say: 'Specimen approaching.', limb: ['nut', 'Hull Panel'], m: [
    ['Tracking Beam', 'point', f => { f.rain(0, { chase: true, n: 5, every: .42, r: 58, warm: .85, look: 'bulb' }); f.pull(1.4, 1.2); }],
    ['Loose Specimens', 'call', f => { f.adds(0, 'alien', 3); f.lane(.4, { look: 'light', wide: 40, live: .6 }); }],
    ['Damaged Tractor', 'sweep', f => { f.arm(0, { sweep: 4, time: 3, look: 'light', wide: 34, len: 420 }); f.orbit(.5, { n: 7, free: [0, 1], look: 'rock', out: 100 }); }],
    ['Self-Destruct', 'spin', f => { for (let i = 0; i < 3; i++) { f.wave(i * 1.5, { look: 'light', mark: 'satellite', open: .62 }); f.rain(i * 1.5 + .4, { n: 4, r: 44, look: 'nut' }); } }, 1]] },
  // ---- Craps Table
  pitboss: { say: 'House rules.', limb: ['chip', 'Cufflink'], m: [
    ['Chip Flick', 'throw', f => { f.fans(0, 3, .5, i => ({ n: 3, arc: .25, look: 'chip', turn: (i - 1) * .25, v: 250 })); f.suck(1.2, 1.3); }],
    ['Velvet Gate', 'point', f => { f.tide(0, { look: 'rope', mark: 'card', v: 150, open: 70 }); f.adds(.4, 'chip,card', 1); }],
    ['Spotlights', 'call', f => { f.rain(0, { chase: true, n: 6, r: 62, every: .38, look: 'eye', warm: .9 }); f.lanes(2.4, [-.5, 0, .5], { look: 'light', wide: 26 }); }],
    ['Six Signals', 'throw', f => { f.fans(0, 6, .72, i => ({ n: 5, arc: .9, skip: i % 5, turn: i % 2 ? .3 : -.3, look: 'chip' })); f.rest(5, 1.2); }]] },
  ladyluck: { say: 'Feeling lucky? Do not.', limb: ['card', 'Marked Deck'], m: [
    ['Bent Corner', 'throw', f => { f.blink(0, { look: 'card' }); f.fan(1, { n: 6, skip: 3, arc: 1, look: 'card' }); }],
    ['Two False Dealers', 'call', f => { f.fakes(0, 2); f.fans(1, 2, .8, { n: 5, look: 'card' }); }],
    ['Loaded Dice', 'spin', f => { f.orbit(0, { n: 4, free: [0], look: 'dice', r: 24, out: 80 }); f.orbit(0, { n: 4, free: [0], look: 'dice', r: 24, out: 80, way: -f.way }); f.rain(1.6, { n: 6, look: 'chip', far: 130 }); }],
    ['All Bets Are Off', 'throw', f => { for (let i = 0; i < 3; i++) f.rain(i * 1.4, { n: 8, r: 46, look: 'card', far: 230 }); f.fan(4.4, { n: 9, arc: 2, skip: 4, look: 'joker' }); }, 1]] },
  hardeight: { say: 'We only do pairs.', limb: ['dice', 'Lower Die'], m: [
    ['Missing Pip', 'slam', f => { f.wave(0, { mark: 'dice', open: .6 }); f.wave(.7, { mark: 'dice', open: .6, turn: .4 }); }],
    ['Split the Pair', 'jump', f => { f.hop(0, { turn: 0, dx: 140 }); f.adds(1.1, 'die', 3); f.rain(.2, { n: 1, r: 90, look: 'dice', warm: 1.1 }); }],
    ['Right-Angle Roll', 'rush', f => { f.lane(0, { look: 'felt', wide: 34, tip: 'dice' }); f.lane(.9, { on: 'you', mid: true, a: 0, look: 'felt', wide: 34, tip: 'dice' }); f.lane(1.6, { on: 'you', mid: true, a: H, look: 'felt', wide: 34, tip: 'dice' }); f.dash(2.4, { len: 420 }); }],
    ['Box Cars', 'rush', f => { for (let i = 0; i < 3; i++) { f.dash(i * 1.6, { len: 520 }); f.lane(i * 1.6 + .7, { on: 'you', mid: true, turn: H, look: 'felt', wide: 40, tip: 'dice' }); } f.rest(5, 1.2); }]] },
  bigone: { say: 'I have been holding this in.', limb: ['coin', 'Belt Buckle'], m: [
    ['Rocking Buckle', 'rush', f => { f.dash(0, { len: 600, wait: 1.05, trail: 'stink', every: .3 }); f.wave(1.9, { mark: 'coin', open: .6 }); }],
    ['A Piece Breaks Off', 'jump', f => { f.hop(0, { r: 125 }); f.rain(1.1, { n: 5, r: 58, look: 'poop', after: 'stink' }); f.adds(1.6, 'floater', 3); }],
    ['Pressure Bulge', 'call', f => { for (let i = 0; i < 4; i++) f.rain(i * .7, { n: 5, path: 74, r: 48, every: .1, turn: [0, .9, -.9, 0][i], look: 'gas' }); f.patch(3.4, 'stink', { n: 4, far: 150 }); }],
    ['Here It Comes', 'slam', f => { for (let i = 0; i < 4; i++) f.wave(i * 1.25, { open: .62 - i * .04, v: 200 + i * 18, mark: 'coin', dx: i % 2 ? .3 : -.3 }); f.flood(5, { look: 'poop', n: 3 }); }, 1.4]] },
  // ---- Public Pool
  lifeguard: { say: 'No running!', limb: ['whistle', 'Whistle'], m: [
    ['Rescue Throw', 'throw', f => { f.roll(0, { look: 'floaty', back: 1.7, v: 430, r: 28, cord: true }); f.roll(1.6, { look: 'floaty', back: 1.7, v: 430, r: 28, cord: true }); }],
    ['Adult Swim', 'call', f => { f.adds(0, 'armband,flipflop', 2); f.rows(.5, { n: 4, look: 'water', mark: 'floaty' }); }],
    ['Reel It In', 'sweep', f => { f.arm(0, { sweep: 5.8, time: 3.2, len: 440, gap: [70, 170], look: 'rope', tip: 'floaty' }); f.pull(1, 1.2); }],
    ['Out of the Pool', 'point', f => { for (let i = 0; i < 6; i++) f.lane(i * .7, { turn: [0, .5, -.5, .25, -.25, 0][i], warm: .8, look: 'sound', wide: 34 }); f.rest(4.8); }]] },
  carl: { say: 'Watch THIS.', limb: ['drops', 'Goggles'], m: [
    ['Nose Pinch', 'jump', f => { f.hop(0, { r: 120, wait: 1.2 }); f.wave(1.2, { warm: .2, look: 'water', far: 360 }); }],
    ['Slipping Trunks', 'jump', f => { f.hop(0, { r: 115 }); f.rain(1.05, { n: 6, ringed: 150, look: 'drops', after: 'slick', warm: .9 }); }],
    ['Springboard', 'jump', f => { f.hop(0, { r: 120, wait: 1.25 }); f.hop(1.5, { r: 84, wait: .75 }); f.hop(2.5, { r: 120, wait: 1.1 }); }],
    ['From the High Board', 'jump', f => { for (let i = 0; i < 3; i++) { f.hop(i * 1.9, { r: 125 + i * 12, wait: 1.3 }); f.wave(i * 1.9 + 1.3, { warm: .12, open: .65, look: 'water', mark: 'shoe' }); } f.rest(5.8, 1.4); }]] },
  filter: { say: 'Please keep hair out of the pool.', limb: ['tack', 'Grate'], m: [
    ['Intake', 'inhale', f => { f.cone(0, { half: .45, len: 460, look: 'water', shove: -380 }); f.pull(.9, 1.4); f.fan(2.2, { n: 5 }); }],
    ['Something Is Stuck', 'blow', f => { f.adds(0, 'bandage', 3); f.fans(.6, 3, .6, i => ({ n: 7, arc: 1.4, skip: i * 2 + 1, look: 'plaster' })); }],
    ['Slipping Belt', 'spin', f => { f.arm(0, { sweep: 3, time: 1.8, look: 'water' }); f.rest(2.8, .9); f.arm(3.8, { sweep: 3, time: 1.8, look: 'water', way: -f.way }); }],
    ['Backwash', 'blow', f => { for (let i = 0; i < 3; i++) f.wave(i * 1.35, { turn: .1 + i * .28, open: .5, look: 'dirt', mark: 'check', v: 235 }); f.push(1, 1.8); f.tide(4, { look: 'dirt', mark: 'check' }); }, 1]] },
  // ---- Grocery Store
  butcher: { say: 'How would you like to be cut?', limb: ['bone', 'Cleaver'], m: [
    ['Reflection', 'rush', f => { f.lane(0, { wide: 14, look: 'cut', warm: .8 }); f.dash(.5, { len: 520, wait: .8 }); }],
    ['Sharpening', 'slam', f => { f.fan(0, { n: 8, arc: P * 1.4, skip: 3, look: 'bolt' }); f.wave(.9, { look: 'cut', mark: 'bone' }); }],
    ['Sliding Strips', 'slam', f => { f.rows(0, { n: 6, gap: 80, look: 'cut', mark: 'bone' }); f.rows(1.6, { n: 6, gap: 80, look: 'cut', mark: 'bone' }); }],
    ['Closing Cuts', 'rush', f => { for (let i = 0; i < 3; i++) { f.rest(i * 2, .7); f.dash(i * 2 + .8, { len: 560, wait: .7 }); } f.lanes(5.9, [-.4, .4], { look: 'cut', wide: 24 }); }]] },
  queen: { say: 'I have a coupon for this.', limb: ['book', 'Coupon Book'], m: [
    ['Cavernous Purse', 'inhale', f => { f.suck(0, 2.2); f.fans(.4, 3, .5, { n: 3, arc: .5, look: 'paper' }); }],
    ['Double Coupons', 'throw', f => { f.adds(0, 'pricegun,expired', 1); f.fans(.4, 2, .8, { n: 7, arc: 1.3, skip: 3, look: 'paper' }); }],
    ['Along the Dotted Line', 'sweep', f => { for (const s of [-1, 1]) f.roll(0, { off: s * 60, dx: 0, turn: s * .25, look: 'paper', back: 2, v: 420, r: 30 }); f.lane(1.6, { look: 'dots', wide: 24 }); }],
    ['Clearance Sale', 'call', f => { f.rain(0, { n: 9, look: 'tag' }); f.rain(1.6, { n: 9, look: 'tag' }); f.rain(3.2, { n: 10, ringed: 170, r: 48, look: 'poopond' }); f.wave(4.3, { mark: 'tag' }); }, 1]] },
  manager: { say: 'Can I help you leave?', limb: ['note', 'Radio'], m: [
    ['Staff to Aisle Four', 'call', f => { f.adds(0, 'cart', 1); f.lane(.4, { look: 'sound', wide: 30 }); f.fan(1.5, { n: 5, look: 'tag' }); }],
    ['Cart Train', 'point', f => { f.roll(0, { look: 'cart', n: 3, arc: .7, v: 310, r: 28 }); f.roll(1.2, { look: 'cart', n: 2, arc: .4, v: 330, r: 28 }); }],
    ['Closing the Shutter', 'slam', f => { f.rows(0, { n: 7, gap: 78, every: .16, look: 'metal', mark: 'door' }); f.rows(2.2, { n: 7, gap: 78, every: .14, look: 'metal', mark: 'door' }); }],
    ['He Closes the Store', 'blow', f => { for (let i = 0; i < 6; i++) f.lane(i * .72, { turn: [-.4, .4, 0, .6, -.6, 0][i], look: 'sound', wide: 32, warm: .85 }); f.rest(5, 1.2); }]] },
  checkout: { say: 'Unexpected item in the baggage area.', limb: ['paper', 'Receipt Printer'], m: [
    ['Please Scan Your Item', 'sweep', f => { f.arm(0, { sweep: 2.2, time: 1.7, len: 480, wide: 10, look: 'laser' }); f.suck(1.4, 1.5); }],
    ['It Needs Approval', 'slam', f => { f.wave(0, { look: 'laser', mark: 'tag' }); f.arm(.9, { sweep: 2.4, len: 440, wide: 10, look: 'laser', way: -f.way }); }],
    ['Stuck Cash Drawer', 'throw', f => { f.roll(0, { look: 'coin', n: 5, arc: 1.2, bounce: true, v: 250, r: 16, time: 3.4 }); f.lanes(.8, [-.35, .35], { look: 'paper', wide: 28 }); }],
    ['Total System Error', 'throw', f => { f.fans(0, 5, .75, i => ({ n: 7, arc: 1.5, skip: (i * 2 + 1) % 7, look: 'paper', v: 235 })); f.patch(1, 'lag', { on: 'you', n: 3, far: 130 }); f.rest(4.4, 1.5); }]] },
  // ---- World Wide Wipe
  loading: { say: 'Almost there.', limb: ['pixel', 'Segment'], m: [
    ['Dark Segment', 'spin', f => { f.spiral(0, { arms: 2, time: 2.4, tooth: 4, look: 'pixel' }); }],
    ['99 Percent', 'slam', f => { f.wave(0, { look: 'data', mark: 'hourglass' }); f.wave(1.7, { look: 'data', mark: 'hourglass', warm: .9 }); }],
    ['Running Backward', 'spin', f => { f.orbit(0, { n: 8, free: [0, 4], look: 'pixel', way: -f.way, out: 85 }); f.patch(.8, 'lag', { n: 4, far: 130 }); }],
    ['Not Responding', 'spin', f => { for (const t of [0, 1.9, 3.8]) f.spiral(t, { arms: 3, time: 1.1, every: .16, tooth: 9, look: 'pixel' }); f.rest(5.6, 1.2); }]] },
  troll: { say: 'lol u mad?', limb: ['bulb', 'Glasses'], m: [
    ['Incoming Message', 'throw', f => { f.lanes(0, [-.3, .3], { look: 'text', wide: 24 }); f.lane(.7, { look: 'text', wide: 24 }); }],
    ['Alternate Accounts', 'call', f => { f.fakes(0, 2); f.fan(1.2, { n: 5, look: 'poop' }); f.rain(1.4, { n: 4, look: 'poop' }); }],
    ['Feeding Time', 'inhale', f => { f.suck(0, 1.8); f.rain(.6, { n: 8, look: 'sign', every: .18, r: 44 }); }],
    ['ALL CAPS', 'slam', f => { for (let i = 0; i < 3; i++) f.rain(i * 1.3, { n: 8, look: 'rage', r: 44, every: .08 }); f.orbit(4, { n: 14, free: [0, 1, 7], out: 170, spin: .3, look: 'bolt', time: 2.6 }); }, 1]] },
  bluescreen: { say: 'It is not you. It is you.', limb: ['cursor', 'Error Window'], m: [
    ['Progress Bar', 'sweep', f => { f.tide(0, { look: 'data', mark: 'cursor', warm: 1.3 }); f.fan(1.4, { n: 4, look: 'monitor' }); }],
    ['Two Windows', 'call', f => { f.fakes(0, 2); f.lane(1, { on: 'you', mid: true, a: 0, look: 'data' }); f.lane(1.5, { on: 'you', mid: true, a: H, look: 'data' }); }],
    ['Dumping Memory', 'throw', f => { f.rain(0, { n: 7, look: 'pixel', after: 'lag', r: 50 }); f.rain(1.6, { n: 5, look: 'pixel', r: 50, chase: true, every: .3 }); }],
    ['Fatal Exception', 'sweep', f => { f.rows(0, { n: 6, gap: 84, a: 0, look: 'data', mark: 'cursor', every: .1 }); f.lanes(2, [0, H, P, -H], { look: 'data', wide: 26 }); f.rows(3.2, { n: 6, gap: 84, a: 0, look: 'data', mark: 'cursor', every: .1 }); }, 1]] },
  deadpixel: { say: '.', limb: ['pixel', 'Corner'], m: [
    ['Next Position', 'spin', f => { f.blink(0, { look: 'pixel', wait: .7 }); f.fan(.9, { n: 9, arc: P * 1.5, skip: 4, look: 'pixel' }); }],
    ['Spreading', 'throw', f => { f.patch(0, 'lag', { on: 'you', n: 6, far: 180 }); f.rain(.5, { n: 6, r: 46, look: 'pixel' }); }],
    ['Color Shift', 'sweep', f => { f.lane(0, { on: 'you', mid: true, a: 0, off: -60, look: 'red', wide: 20 }); f.lane(.35, { on: 'you', mid: true, a: H, off: 60, look: 'green', wide: 20 }); f.lane(.7, { on: 'you', mid: true, a: Q, look: 'blue', wide: 20 }); f.fan(1.6, { n: 4, arc: P * 1.5, look: 'pixel' }); }],
    ['Zero by Zero', 'spin', f => { f.fakes(0, 3); for (let i = 0; i < 4; i++) f.fan(1 + i * .9, { n: 5, arc: .55, look: 'pixel', v: 245 }); f.blink(4.4, { look: 'pixel', wait: .7 }); f.orbit(5, { n: 10, free: [0, 5], look: 'pixel', out: 130 }); }, 1]] },
  // ---- Sanitation Lab
  professor: { say: 'Hold still, this is science.', limb: ['flask', 'Flask'], m: [
    ['Tipping the Flask', 'throw', f => { f.rain(0, { n: 5, path: 68, r: 46, look: 'flask', after: 'slick' }); f.fan(1.3, { n: 3, look: 'flask' }); }],
    ['Foaming Over', 'call', f => { f.rain(0, { n: 7, r: 60, look: 'bubbles', after: 'slick', every: .2, far: 230 }); }],
    ['He Drinks It', 'throw', f => { f.rain(0, { chase: true, n: 7, every: .36, r: 52, warm: .85, look: 'bubbles' }); f.lane(2.4, { look: 'acid', wide: 40 }); }],
    ['Three Hiccups', 'jump', f => { for (let i = 0; i < 3; i++) { f.wave(i * 1.5, { look: 'acid', mark: 'flask', open: .6 }); f.rain(i * 1.5 + .6, { n: 3, r: 50, look: 'flask', after: 'slick' }); } f.rest(4.6, 1.3); }]] },
  hr: { say: 'Do you have a minute?', limb: ['briefcase', 'Employee File'], m: [
    ['Highlighted Line', 'point', f => { f.lane(0, { look: 'marker', wide: 24 }); f.fan(.6, { n: 3, arc: .2, look: 'paper', v: 250 }); f.lane(1.2, { look: 'marker', wide: 24 }); }],
    ['Reply All', 'call', f => { f.adds(0, 'memo', 4); f.fan(1, { n: 9, arc: 1.8, skip: 4, look: 'paper' }); }],
    ['Cubicle Walls', 'sweep', f => { f.lane(0, { on: 'you', mid: true, a: 0, off: -120, look: 'wall', live: 2.2 }); f.lane(0, { on: 'you', mid: true, a: 0, off: 120, look: 'wall', live: 2.2 }); f.lane(.2, { on: 'you', mid: true, a: H, off: -150, look: 'wall', live: 2 }); f.rain(1.3, { n: 4, far: 100, r: 44, look: 'nope' }); }],
    ['Redacted', 'sweep', f => { for (let i = 0; i < 3; i++) f.rows(i * 1.5, { n: 5, gap: 88, a: i % 2 ? H : 0, look: 'redact', mark: 'note' }); f.lanes(4.6, [-.45, .45], { look: 'marker', wide: 20 }); }, 1]] },
  copier: { say: 'Have you tried being original?', limb: ['paper', 'Paper Tray'], m: [
    ['Scanner Bar', 'sweep', f => { f.arm(0, { sweep: 2, time: 1.6, wide: 15, look: 'laser', len: 440 }); f.lane(2.2, { look: 'laser', wide: 36 }); }],
    ['Paper Jam', 'throw', f => { f.at(.3, () => f.r.copies(f.e, 5)); f.fan(1, { n: 7, arc: 1.4, skip: 3, look: 'paper' }); }],
    ['Second Lid', 'sweep', f => { f.arm(0, { sweep: 1.25, time: 1.6, wide: 15, look: 'laser' }); f.arm(0, { sweep: 1.25, time: 1.6, wide: 15, look: 'laser', way: -f.way }); f.tide(2.6, { look: 'laser', mark: 'paper' }); }],
    ['It Duplicates Itself', 'call', f => { f.fakes(0, 3); f.fans(1.2, 3, 1, i => ({ n: 7, arc: 1.4, skip: 1 + i * 2, look: 'paper' })); f.fakes(4.4, 2); f.fan(5.4, { n: 7, arc: 1.4, skip: 3, look: 'paper' }); }, 1]] },
  auditor: { say: 'Do you have a receipt for that?', limb: ['coin', 'Calculator'], m: [
    ['Tap, Tap, Tap', 'point', f => { f.suck(0, 2); f.lanes(.2, [0, .25, -.25], { look: 'paper', wide: 20 }, .45); }],
    ['Collecting the Balance', 'call', f => { f.adds(0, 'necktie', 4); f.fan(.9, { n: 6, skip: 2, arc: 1.2, look: 'note' }); }],
    ['Stamp Arms', 'slam', f => { for (let i = 0; i < 2; i++) f.rows(i * 1.7, { n: 6, gap: 86, a: i * H, look: 'stamp', mark: 'money', every: .12 }); }],
    ['Full Audit', 'slam', f => { f.rows(0, { n: 7, gap: 80, a: 0, every: .15, look: 'stamp', mark: 'money' }); f.lane(2.2, { on: 'you', mid: true, a: H, look: 'ink', wide: 44 }); f.rows(3, { n: 7, gap: 80, a: 0, every: .15, look: 'stamp', mark: 'money' }); f.wave(5.2, { mark: 'coin' }); }, 1.2]] },
  // ---- Commodus
  humancondition: { say: 'You\'re blocking the light.', limb: ['ticket', 'Payout Ticket'], m: [
    ['Dotted Line', 'point', f => { f.lane(0, { look: 'ticket', wide: 24, len: 520, warm: 1.1 }); f.dash(1, { len: 500, wait: .8, trail: 'slick', every: .2 }); }],
    ['Two Machines at Once', 'rush', f => { f.dash(0, { len: 430, turn: .5, trail: 'slick', every: .15 }); f.roll(1.4, { look: 'soda', n: 3, arc: .9, v: 230 }); f.dash(2, { len: 430, turn: -.5, trail: 'slick', every: .15 }); }],
    ['Lanyard on a Mission', 'sweep', f => { f.arm(0, { len: 330, sweep: 2.4, look: 'ticket', tip: 'card' }); f.arm(1.9, { len: 330, sweep: 2.4, way: -f.way, look: 'ticket', tip: 'card' }); f.roll(1.5, { look: 'chip', n: 3, arc: 1, bounce: true }); }],
    ['Just One More Spin', 'spin', f => { f.spiral(0, { arms: 3, time: 3.4, tooth: 5 }); f.wave(1.2, { look: 'ticket', mark: 'ticket', open: .6 }); f.wave(3.6, { look: 'ticket', mark: 'ticket', open: .6 }); f.rest(5.2, 1.6); }]] },
  seatsaver: { say: 'That one is taken.', limb: ['handbag', 'Handbag'], m: [
    ['Handbag Down the Aisle', 'throw', f => { f.roll(0, { look: 'handbag', back: 1.7, v: 380, r: 32 }); f.fan(1.6, { n: 4, skip: 1 }); }],
    ['Cardigan Across Two Seats', 'sweep', f => { f.tide(0, { look: 'lint', open: 82, mark: 'check', v: 170 }); f.cone(1.8, { half: .5, len: 320, look: 'lint' }); }],
    ['In Order of Arrival', 'call', f => { ['handbag', 'boot', 'soda'].forEach((look, i) => f.roll(i * .95, { look, turn: [-.5, 0, .5][i], back: 1.6, v: 350, r: 30 })); f.adds(.6, 'stoolpigeon', 2); }],
    ['Party of Four', 'slam', f => { f.orbit(0, { n: 9, free: [0, 4], look: 'handbag', out: 80, time: 4.2 }); f.rain(.8, { n: 6, r: 54, look: 'handbag', every: .3 }); f.lanes(3, [0, H, P, -H], { look: 'lint', wide: 34 }); f.wave(4.3, { look: 'lint', mark: 'check' }); }, 1]] },
  slottech: { say: 'It was fine when I left it.', limb: ['lock', 'Key Ring'], m: [
    ['Service Panel', 'point', f => { f.lane(0, { look: 'metal', wide: 42, len: 420, warm: 1 }); f.lane(1.3, { look: 'cable', wide: 18, len: 560 }); }],
    ['Signal Test', 'sweep', f => { f.arm(0, { len: 500, sweep: 2.8, time: 2.6, look: 'cable', gap: [170, 290], tip: 'bolt' }); f.fan(2.9, { n: 6, skip: 2 }); }],
    ['Breakers in Sequence', 'slam', f => { for (let i = 0; i < 3; i++) f.rows(i * 1.7, { n: 5, gap: 112, a: i % 2 * H, look: 'cable', mark: 'check' }); }],
    ['Off and On Again', 'spin', f => { f.dark(0, 2.6); f.rain(.3, { n: 7, r: 52, look: 'bolt', every: .2 }); f.lanes(2.8, [0, 2.1, -2.1], { look: 'cable', wide: 26 }); f.arm(3.8, { len: 420, sweep: 4.6, time: 2.6, look: 'cable', gap: [90, 200], tip: 'bolt' }); f.rest(6.8, 1); }]] },
  hermes: { say: 'You were not home.', limb: ['cherubwing', 'Left Wing'], m: [
    ['Express Lane', 'rush', f => { f.dash(0, { len: 560, wait: .7 }); f.tide(1.1, { look: 'ticket', open: 84, mark: 'check', v: 195 }); }],
    ['Snagged Ribbon', 'sweep', f => { f.arm(0, { len: 400, sweep: 3.4, time: 1.9, look: 'ticket', tip: 'ticket', gap: [100, 200] }); f.dash(2.2, { len: 480, wait: .65 }); f.fan(3.4, { n: 5, arc: 1 }); }],
    ['Three Stops', 'rush', f => { f.rain(0, { n: 3, r: 58, look: 'stamp', every: .35, far: 150 }); f.dashes(1.3, 3, 1.1, i => ({ len: 460, wait: .62, turn: [.4, -.4, 0][i] })); }],
    ['Final Delivery Attempt', 'rush', f => { f.dashes(0, 4, 1.15, i => ({ len: 540, wait: .66, turn: i % 2 ? .45 : -.45 })); f.fans(.6, 3, 1.5, i => ({ n: 6, arc: 1.6, skip: 1 + i })); f.wave(5, { look: 'ticket', mark: 'ticket' }); f.rest(6, 1.2); }]] },
  midas: { say: 'Shake my hand.', limb: ['coin', 'Gold Ring'], m: [
    ['Golden Handshake', 'slam', f => { f.rain(0, { n: 1, on: 'you', r: 118, look: 'foe:glove', every: .1 }); f.rain(1.1, { n: 4, r: 52, look: 'coin', every: .25, after: 'slick' }); f.cone(2.2, { half: .5, len: 330, look: 'golden' }); }],
    ['Liquid Assets', 'throw', f => { f.roll(0, { look: 'bigcoin', n: 5, arc: 1.5, v: 215, r: 28 }); f.roll(1.6, { look: 'bigcoin', n: 4, arc: 1.1, v: 215, r: 28 }); }],
    ['Touches His Own Backside', 'jump', f => { f.guard(0, 1.4); f.rain(.4, { chase: true, n: 3, every: .7, r: 96, look: 'foe:glove' }); f.hop(3, { r: 150 }); f.wave(4.2, { warm: .3, look: 'golden', mark: 'coin' }); }],
    ['Everything He Touches', 'slam', f => { f.flood(0, { look: 'golden', n: 3, warm: 2.8 }); f.roll(3, { look: 'bigcoin', n: 6, arc: 2.2, v: 230, r: 28 }); f.rain(4.2, { n: 8, r: 54, look: 'coin', every: .16 }); f.rest(6.4, 1.6); }]] },
  medusa: { say: 'Eyes up here.', limb: ['mirror', 'Hand Mirror'], m: [
    ['Two of a Kind', 'point', f => { f.lanes(0, [-.42, .42], { look: 'gaze', wide: 26, len: 560 }); f.lanes(1.3, [0, .84, -.84], { look: 'gaze', wide: 26, len: 560 }); }],
    ['Right-Angle Glance', 'point', f => { f.lane(0, { look: 'gaze', wide: 28, len: 620, warm: 1 }); f.rows(1.2, { n: 3, gap: 150, look: 'gaze', mark: 'mirror', every: .2 }); f.fan(2.7, { n: 6, skip: 2, look: 'snake' }); }],
    ['Six Awake, One Asleep', 'spin', f => { for (let i = 0; i < 3; i++) f.lanes(i * 1.35, [0, 1, 2, 3, 4, 5, 6].filter(k => k !== (i * 3 + 2) % 7).map(k => (k - 3) * TURN), { look: 'gaze', wide: 25, len: 540, warm: 1.05 }); f.adds(4.2, 'gorgonzola', 1); }],
    ['Set in Stone', 'sweep', f => { f.beam(0, { time: 3.6, n: 1, spin: .5, wide: 24 }); f.patch(1.4, 'slick', { on: 'you', n: 3, far: 130 }); f.wave(3.4, { look: 'marble', mark: 'mirror' }); f.wave(4.9, { look: 'marble', mark: 'mirror' }); f.rest(6, 1.2); }]] },
  atlas: { say: 'Could you hold this?', limb: ['seven', 'Middle Reel'], m: [
    ['Reel Down the Lane', 'throw', f => { f.roll(0, { look: 'seven', r: 48, v: 270, n: 1 }); f.roll(1.5, { look: 'seven', r: 48, v: 270, n: 1 }); f.rain(1, { n: 4, r: 58, look: 'column', every: .3 }); }],
    ['Split Barrel', 'throw', f => { f.roll(0, { look: 'seven', r: 40, n: 2, arc: 1.1, v: 330, back: 1.9 }); f.wave(1.8, { look: 'reel', mark: 'seven' }); }],
    ['Mind the Center Seam', 'slam', f => { f.tide(0, { look: 'reel', open: 78, v: 180, mark: 'seven' }); f.hop(1.7, { r: 160 }); f.tide(3.1, { look: 'reel', open: 78, v: 180, turn: H, mark: 'seven' }); }],
    ['Dropping the World', 'jump', f => { f.hop(0, { r: 180, wait: 1.2 }); f.wave(1.4, { warm: .3, look: 'marble', mark: 'column' }); f.rows(2.3, { n: 6, gap: 104, look: 'reel', mark: 'seven' }); f.hop(4.2, { r: 180, wait: 1.1 }); f.wave(5.5, { warm: .3, look: 'marble', mark: 'column' }); f.rest(6.4, 2); }]] },
  zeus: { say: 'You are in my light. I made that light.', limb: ['bolt', 'Golden Lever'], m: [
    ['Lane, Direction, Strike', 'call', f => { f.rows(0, { n: 5, gap: 116, look: 'thunder', mark: 'column' }); f.lane(1.9, { look: 'thunder', wide: 34, len: 620 }); f.rain(2.4, { n: 5, r: 58, look: 'bolt', every: .22 }); }],
    ['Lever Torn Off', 'sweep', f => { f.arm(0, { len: 470, sweep: 3.6, time: 2.4, look: 'thunder', gap: [150, 262], tip: 'bolt' }); f.lanes(2.7, [-.7, 0, .7], { look: 'thunder', wide: 28 }); f.wave(3.8, { look: 'thunder', mark: 'column' }); }],
    ['Three Bolts, Two Columns', 'slam', f => { f.flood(0, { look: 'thunder', n: 3, warm: 2.6 }); f.rain(2.8, { chase: true, n: 3, every: .5, r: 74, look: 'bolt' }); f.flood(4.6, { look: 'thunder', n: 2, warm: 2.6 }); }],
    ['Emergency Flush', 'inhale', f => { f.pull(0, 4.4); f.arm(.2, { sweep: 5.6, time: 4.4, len: 460, look: 'tide2', wide: 30, gap: [210, 310] }); f.arm(.2, { sweep: 5.6, time: 4.4, len: 460, look: 'tide2', wide: 30, turn: P, gap: [210, 310] }); f.wave(5, { open: .68, look: 'thunder', mark: 'column' }); f.lanes(5.8, [0, H, P, -H], { look: 'thunder', wide: 32 }); f.rest(7.2, 1.8); }]] },
  hades: { say: 'I have you down for eleven cents.', limb: ['ledger', 'Ledger'], m: [
    ['Follow the Money', 'point', f => { f.rain(0, { chase: true, n: 6, every: .32, r: 48, look: 'ledger', after: 'slick' }); f.lane(2.4, { look: 'ledgerink', wide: 30 }); }],
    ['Punched Hole', 'sweep', f => { f.tide(0, { look: 'ledgerink', open: 76, mark: 'check', v: 170 }); f.tide(1.7, { look: 'ledgerink', open: 76, turn: P, mark: 'check', v: 170 }); f.adds(.6, 'toga', 2); }],
    ['Paid in Full', 'slam', f => { f.rain(0, { chase: true, n: 3, every: .75, r: 88, look: 'stamp' }); f.wave(2.8, { look: 'pastdue', mark: 'ticket' }); f.rows(3.6, { n: 5, gap: 108, look: 'pastdue', mark: 'check' }); }],
    ['Closing the Books', 'inhale', f => { f.pull(0, 2.2); f.flood(.4, { look: 'ledgerink', n: 2 }); for (let i = 0; i < 2; i++) f.tide(3.4 + i * 1.6, { a: i * P, look: 'pastdue', open: 78, mark: 'ticket', v: 180 }); f.rain(6.4, { n: 6, r: 56, look: 'stamp', every: .15 }); f.rest(8, 1.6); }]] },
  typhon: { say: 'Feed me a coin.', limb: ['fangs', 'Loose Fang'], m: [
    ['One Head Sleeps', 'inhale', f => { f.suck(0, 2.2); f.cone(.6, { half: .6, len: 420, look: 'payout', turn: .9 }); f.cone(1.8, { half: .6, len: 420, look: 'payout', turn: -.9 }); f.cone(3, { half: .5, len: 440, look: 'payout' }); }],
    ['Reels Off the Axle', 'throw', f => { f.roll(0, { look: 'seven', n: 3, arc: 1.3, r: 38, v: 260 }); f.arm(1.2, { len: 420, sweep: 4.2, time: 3, look: 'tentacle', gap: [170, 280] }); f.roll(2.6, { look: 'seven', n: 2, arc: .8, r: 38, v: 260 }); }],
    ['Wave, Lane, Coin', 'slam', f => { f.wave(0, { look: 'tide2', mark: 'wave' }); f.lanes(1.2, [-.5, 0, .5], { look: 'thunder', wide: 32 }); f.roll(2.4, { look: 'bigcoin', n: 5, arc: 1.4, r: 30, v: 230 }); f.rest(4.6, 1.8); }],
    ['Counter Runs to Zero', 'inhale', f => { f.flood(0, { look: 'payout', n: 3 }); f.tide(2.9, { look: 'reel', open: 80, mark: 'seven', v: 185 }); f.tide(4.4, { look: 'reel', open: 80, turn: H, mark: 'seven', v: 185 }); f.wave(6, { look: 'payout', mark: 'coin' }); f.lanes(7, [0, Q, H, H + Q, P, -Q, -H - Q], { look: 'thunder', wide: 28 }); f.rest(8.6, 2.4); }]] },
};
const B = {
  // ---- Gym Locker Room
  treadmill: { say: 'You call that a pace?', limb: ['heart', 'Heart Monitor'], m: [
    ['Belt Speed', 'blow', f => { f.lane(0, { look: 'belt', wide: 52, shove: 420, live: .5 }); f.lane(1.3, { look: 'belt', wide: 52, shove: 420, live: .5 }); }],
    ['Incline: Maximum', 'slam', f => { f.wave(0, { look: 'belt', mark: 'shoe' }); f.wave(1.1, { look: 'belt', mark: 'shoe' }); }],
    ['Loose Roller', 'sweep', f => { f.roll(0, { look: 'log', r: 34, bounce: true, v: 260, time: 3.6 }); f.push(.8, 1.6); f.roll(1.5, { look: 'log', r: 34, v: 280 }); }],
    ['Cardio Never Ends', 'rush', f => { for (let i = 0; i < 4; i++) f.dash(i * 1.3, { len: 520, wait: .7, trail: 'slick', every: .3, turn: [0, .3, -.3, 0][i] }); f.rest(5.4, 1.3); }]] },
  spotter: { say: 'All you, bro.', limb: ['foe:dumbbell', 'Weight Plate'], m: [
    ['Pose, Then Drop', 'slam', f => { f.hop(0, { r: 115 }); f.wave(1.1, { warm: .3, mark: 'muscle' }); }],
    ['Shoulder Roll', 'throw', f => { f.roll(0, { look: 'foe:dumbbell', n: 5, arc: 1.6, r: 26 }); f.adds(1.2, 'dumbbell', 2); }],
    ['Tilting Bar', 'sweep', f => { f.cone(0, { turn: -.6, half: .6, look: 'metal', len: 360 }); f.cone(.8, { turn: .6, half: .6, look: 'metal', len: 360 }); f.lane(1.9, { on: 'you', mid: true, look: 'metal', wide: 30 }); }],
    ['Walking Lunges', 'rush', f => { for (let i = 0; i < 4; i++) { f.dash(i * 1.25, { len: 260, wait: .7 }); f.wave(i * 1.25 + .9, { warm: .25, far: 260, open: .8, mark: 'muscle' }); } f.rest(5.6, 1.4); }]] },
  bouncer: { say: 'Not in those shoes.', limb: ['paper', 'Guest List'], m: [
    ['Arms Crossed', 'guard', f => { f.guard(0, 1.4); f.cone(1.2, { half: .7, len: 300, look: 'metal' }); }],
    ['Burning List', 'throw', f => { f.fan(0, { n: 15, arc: P * 1.75, skip: 5, look: 'flame' }); f.patch(.8, 'fire', { n: 5, far: 130 }); }],
    ['Velvet Rope', 'sweep', f => { f.arm(0, { sweep: 6, time: 3.4, len: 410, gap: [180, 280], look: 'rope', tip: 'drop' }); }],
    ['Everybody Out', 'throw', f => { f.fans(0, 7, .5, i => ({ n: 4, arc: .6, turn: Math.sin(i * 1.3) * .5, look: 'loop', v: 255 })); f.dash(4, { len: 560, wait: .9 }); f.rest(5.8); }]] },
  // ---- Festival
  dj: { say: 'Requests cost extra.', limb: ['foe:speaker', 'Headphone'], m: [
    ['Backspin', 'spin', f => { f.spiral(0, { arms: 2, time: 2.4, look: 'note', turn: .24, flip: true }); }],
    ['Bass Boosted', 'call', f => { f.adds(0, 'speaker', 1); f.wave(.6, { look: 'sound', mark: 'note' }); f.wave(1.4, { look: 'sound', mark: 'note' }); }],
    ['Compression', 'blow', f => { f.cone(0, { half: .5, len: 430, look: 'sound', shove: 480 }); f.cone(1, { half: .5, len: 430, look: 'sound', shove: 480, turn: .5 }); f.cone(2, { half: .5, len: 430, look: 'sound', shove: 480, turn: -.5 }); }],
    ['The Drop', 'spin', f => { for (let i = 0; i < 3; i++) { f.spiral(i * 1.8, { arms: 3, time: 1.3, every: .14, tooth: 99, look: 'note', turn: .26 }); } f.wave(5.4, { look: 'sound', mark: 'note', open: .7 }); }, 1]] },
  honeywagon: { say: 'Beep. Beep. Beep.', limb: ['snake', 'Hose'], m: [
    ['Leaning Cab', 'rush', f => { f.dash(0, { len: 600, wait: .95, trail: 'stink', every: .24 }); f.dash(1.9, { len: 480, trail: 'stink', every: .24 }); }],
    ['Split Weld', 'slam', f => { f.rain(0, { n: 7, r: 56, look: 'poop', after: 'stink' }); f.fans(1.2, 2, .6, { n: 7, arc: 1.6, skip: 3, look: 'poop' }); }],
    ['Loose Hoses', 'spin', f => { f.arm(0, { sweep: 4.4, time: 3.2, look: 'sewage', wide: 26, len: 380 }); f.arm(.4, { sweep: 4.4, time: 3.2, look: 'sewage', wide: 26, len: 380, turn: P * .75, gap: [90, 200] }); }],
    ['Uncontrolled Explosion', 'jump', f => { for (let i = 0; i < 3; i++) { f.wave(i * 1.7, { look: 'sewage', mark: 'tire', open: .6 }); f.roll(i * 1.7 + .5, { look: 'tire', r: 28, bounce: true, v: 290, time: 3 }); } f.dash(5.2, { len: 620, trail: 'stink' }); f.rest(6.9, 1.2); }]] },
  // ---- Diner
  waitress: { say: 'Refill, hon?', limb: ['coffee', 'Coffee Pot'], m: [
    ['Dark Streak', 'throw', f => { f.lane(0, { look: 'coffee', wide: 34 }); f.patch(1.1, 'slick', { on: 'you', n: 3, far: 60 }); f.fan(1.3, { n: 3, look: 'coffee' }); }],
    ['Boiling Over', 'slam', f => { f.rain(0, { n: 6, ringed: 130, r: 46, look: 'coffee', after: 'slick' }); f.rain(1, { n: 5, look: 'coffee', r: 50 }); }],
    ['Second Tray', 'throw', f => { f.rain(0, { chase: true, n: 6, every: .4, r: 50, warm: .85, look: 'plate' }); f.roll(1, { look: 'plate', n: 2, bounce: true, v: 250 }); }],
    ['Last Call', 'spin', f => { for (let i = 0; i < 3; i++) f.rain(i * 1.3, { n: 7, look: ['plate', 'coffee', 'burrito'][i], r: 46 }); f.orbit(4, { n: 12, free: [0, 1, 6], look: 'coffee', out: 125 }); }, 1]] },
  fryer: { say: 'Extra crispy?', limb: ['foe:fries', 'Basket'], m: [
    ['Bubbling Traps', 'throw', f => { f.rain(0, { n: 6, r: 50, every: .24, warm: 1.1, look: 'foe:fries', after: 'fire' }); }],
    ['It Boils Over', 'slam', f => { f.wave(0, { look: 'grease', far: 400 }); f.patch(.8, 'fire', { n: 6, far: 130 }); f.rain(1, { n: 4, look: 'drop' }); }],
    ['Loose Coil', 'spin', f => { f.arm(0, { sweep: 6.2, time: 3.6, look: 'fire', wide: 24, len: 360, tip: 'flame' }); f.fan(2, { n: 5, look: 'foe:fries' }); }],
    ['Grease Fire', 'slam', f => { for (let i = 0; i < 3; i++) { f.wave(i * 1.7, { look: 'fire', mark: 'foe:fries', open: .62 }); f.patch(i * 1.7 + .8, 'fire', { on: 'you', dx: 90, n: 2, far: 90 }); } }, 1.2]] },
  patty: { say: 'You want fries with that?', limb: ['cheese', 'Cheese Cape'], m: [
    ['Squeezed Bun', 'jump', f => { f.hop(0, { r: 130 }); f.arm(1.3, { sweep: 2.6, time: 1.2, len: 320, look: 'cheese', wide: 26 }); }],
    ['Lost Toppings', 'throw', f => { f.roll(0, { look: 'foe:burger', back: 2, v: 420, r: 34 }); f.adds(.5, 'burger,ketchup,fries', 1); }],
    ['Pickle Skid', 'sweep', f => { f.roll(0, { look: 'pickle', n: 5, arc: 1.4, v: 290, r: 22, bounce: true, time: 2.6 }); f.patch(.6, 'slick', { n: 5, far: 150 }); }],
    ['Naked and Furious', 'rush', f => { for (let i = 0; i < 4; i++) f.dash(i * 1.25, { len: 560, wait: .7, trail: 'slick', every: .2 }); f.hop(5.2, { r: 150 }); f.rest(6.5, 1.3); }]] },
  // ---- Store
  sampler: { say: 'One per customer. For now.', limb: ['cheese', 'Sample Tray'], m: [
    ['Toothpick Flick', 'throw', f => { f.fan(0, { n: 3, arc: .4, look: 'cheese' }); f.rain(.4, { on: 'you', n: 3, far: 100, look: 'cheese', r: 46 }); }],
    ['Overturned Tray', 'slam', f => { f.adds(0, 'egg,beans', 1); f.roll(.3, { look: 'beans', n: 3, bounce: true, arc: 1.2 }); }],
    ['Spinning Tray', 'spin', f => { f.orbit(0, { n: 8, free: [0, 1], look: 'foe:expired', out: 105 }); f.rain(1.5, { chase: true, n: 4, every: .4, look: 'foe:expired' }); }],
    ['Everything Must Be Tasted', 'call', f => { for (let i = 0; i < 3; i++) f.rain(i * 1.35, { n: 8, r: 44, look: ['cheese', 'sushi', 'sausage'][i] }); f.fan(4.4, { n: 14, arc: P * 1.8, skip: 6, look: 'skewer' }); }, 1.1]] },
  forklift: { say: 'I am basically certified.', limb: ['fork', 'Left Fork'], m: [
    ['Center Line', 'rush', f => { f.dash(0, { len: 620, wait: 1 }); f.wave(1.8, { warm: .4, mark: 'bricks', far: 380 }); }],
    ['Shifting Load', 'slam', f => { f.roll(0, { look: 'beans', n: 3, turn: f.way * .6, arc: .8, r: 22 }); f.adds(.5, 'cart,beans', 1); f.rain(1, { n: 4, look: 'bricks' }); }],
    ['One Fork Down', 'sweep', f => { f.arm(0, { sweep: 3.4, time: 2, len: 420, look: 'metal', wide: 24, gap: [70, 150] }); f.dash(3, { len: 460 }); }],
    ['No Brakes', 'rush', f => { for (let i = 0; i < 3; i++) { f.cone(i * 1.9, { turn: P, half: .6, len: 220, warm: .6, look: 'metal' }); f.dash(i * 1.9 + .3, { len: 640, wait: .85, trail: 'slick' }); } f.rest(5.9, 1.4); }]] },
  // ---- Sewer
  exterminator: { say: 'This will only sting forever.', limb: ['foe:tank', 'Tank'], m: [
    ['Widening Mist', 'blow', f => { f.cone(0, { half: .35, len: 260, look: 'gas', live: .5 }); f.cone(.9, { half: .6, len: 360, look: 'gas', live: .5 }); }],
    ['Jammed Trigger', 'spin', f => { f.patch(0, 'stink', { n: 5, far: 90 }); f.fans(.3, 4, .45, i => ({ n: 4, arc: .8, turn: Math.sin(i * 2) * .6, look: 'skull' })); }],
    ['Blown Mask', 'sweep', f => { f.arm(0, { sweep: 2.4, time: 1.5, look: 'gas', wide: 30, len: 420 }); f.arm(2.6, { sweep: 2.4, time: 1.5, look: 'gas', wide: 30, len: 420, way: -f.way }); }],
    ['Fogs the Whole Tunnel', 'blow', f => { for (let i = 0; i < 3; i++) f.wave(i * 1.75, { look: 'gas', mark: 'skull', open: .6 }); f.flood(4.4, { look: 'gas', n: 3 }); }, 1.2]] },
  pipes: { say: 'Drip. Drip. Drip.', limb: ['nut', 'Valve'], m: [
    ['Gauge Needle', 'point', f => { f.lane(0, { look: 'water', wide: 36, tip: 'nut' }); f.pull(.8, 1); f.lane(1.4, { look: 'water', wide: 36, turn: .4 }); }],
    ['Leaking Elbows', 'throw', f => { f.rain(0, { n: 9, r: 48, every: .22, look: 'drops', after: 'slick' }); }],
    ['Opposite Valves', 'sweep', f => { f.lane(0, { look: 'water', wide: 28, live: .4, tip: 'nut' }); f.lane(0, { on: 'you', mid: true, a: 0, off: -80, look: 'water', wide: 28, live: .6 }); f.lane(0, { on: 'you', mid: true, a: 0, off: 80, look: 'water', wide: 28, live: .6 }); f.lane(1.4, { on: 'you', mid: true, a: H, off: -80, look: 'water', wide: 28, live: .6 }); f.lane(1.4, { on: 'you', mid: true, a: H, off: 80, look: 'water', wide: 28, live: .6 }); f.tide(2.4, { look: 'water', mark: 'plunger' }); }],
    ['Pressure: Yes', 'spin', f => { for (let i = 0; i < 3; i++) f.arm(0, { sweep: 4.4, time: 4.6, turn: .7 + i * P * 2 / 3, look: 'water', wide: 22, len: 460, gap: i === 1 ? [160, 260] : null }); f.fan(5.4, { n: 5, look: 'nut' }); }, 1]] },
  // ---- Beach
  sunburn: { say: 'Do NOT touch my shoulders.', limb: ['bottle', 'Sunscreen'], m: [
    ['Hot Sand', 'rush', f => { f.hop(0, { r: 70, wait: .7 }); f.dash(.9, { len: 480 }); }],
    ['Peeling', 'throw', f => { f.patch(0, 'slick', { n: 5, far: 120 }); f.roll(.3, { look: 'undies', back: 1.9, v: 360, r: 28 }); f.fan(1.5, { n: 5, look: 'bottle' }); }],
    ['Steaming Shoulders', 'blow', f => { for (let i = 0; i < 4; i++) f.cone(i * .75, { turn: i % 2 ? .55 : -.55, half: .5, len: 340, look: 'steam' }); }],
    ['Chasing Shade', 'rush', f => { for (let i = 0; i < 5; i++) f.dash(i * 1.1, { len: 360, wait: .65, trail: 'fire', every: .28 }); f.rest(5.8, 1.4); }]] },
  sandcastle: { say: 'You are standing in my moat.', limb: ['shell', 'Corner Tower'], m: [
    ['Drawbridge', 'slam', f => { f.wave(0, { look: 'sand', mark: 'door', open: .6 }); f.wave(1.2, { look: 'sand', mark: 'door', open: .6 }); }],
    ['Falling Tower', 'throw', f => { f.lane(0, { look: 'sand', wide: 48, len: 420, warm: 1.2 }); f.adds(1, 'crab', 3); f.rain(1.3, { n: 4, look: 'shell' }); }],
    ['Filling Moat', 'sweep', f => { f.arm(0, { sweep: 5.8, time: 3.6, look: 'water', wide: 36, len: 420, gap: [230, 330] }); f.rain(1, { n: 9, ringed: 175, r: 44, look: 'shell' }); }],
    ['The Tide Comes In', 'call', f => { for (let i = 0; i < 3; i++) f.tide(i * 1.7, { a: H + i * P * 2 / 3, look: 'water', mark: 'flag', v: 185, open: 78 }); f.wave(5.6, { look: 'sand', mark: 'door' }); }, 1.1]] },
  // ---- Pool
  doris: { say: 'And one, and two, and point those toes.', limb: ['foe:noodle', 'Pool Noodle'], m: [
    ['Count to Eight', 'spin', f => { f.orbit(0, { n: 8, free: [0, 4], look: 'drops', out: 100, spin: .9 }); }],
    ['Turn Up the Tape', 'call', f => { f.adds(0, 'noodle', 4); f.wave(.7, { look: 'sound', mark: 'duck' }); }],
    ['Switch Sides', 'sweep', f => { f.cone(0, { turn: -.9, half: .8, len: 380, look: 'water', shove: 300 }); f.cone(1.1, { turn: .9, half: .8, len: 380, look: 'water', shove: 300 }); f.cone(2.2, { half: .5, len: 380, look: 'water', shove: 300 }); }],
    ['Final Burn', 'spin', f => { f.spiral(0, { arms: 3, time: 2, turn: .14, look: 'drop' }); f.spiral(2.6, { arms: 3, time: 2, turn: .27, look: 'drop' }); f.wave(5, { look: 'water', mark: 'duck' }); }, 1]] },
  slide: { say: 'Arms crossed, feet first.', limb: ['floaty', 'Inner Tube'], m: [
    ['Down the Bend', 'throw', f => { f.rain(0, { n: 7, path: 66, r: 48, every: .12, look: 'drops', after: 'slick' }); f.fan(1.6, { n: 5, look: 'drop' }); }],
    ['Split Seam', 'blow', f => { f.lanes(0, [-.8, -.27, .27, .8], { look: 'water', wide: 24 }, .22); f.rain(1.2, { n: 5, look: 'drops' }); }],
    ['Rolling Loop', 'rush', f => { f.tide(0, { look: 'tube', open: 68, v: 190, mark: 'floaty' }); f.tide(1.6, { look: 'tube', open: 68, v: 190, mark: 'floaty' }); }],
    ['Full Tube', 'inhale', f => { f.pull(0, 4.4); f.orbit(.2, { n: 10, free: [0, 1, 5, 6], d: 60, out: 80, spin: 1.6, time: 4.4, look: 'drops', r: 22 }); f.wave(4, { look: 'water', mark: 'floaty', open: .7 }); }, 1.2]] },
  // ---- Frozen
  penguin: { say: 'Bring me a fish.', limb: ['fishbone', 'Scepter'], m: [
    ['Raised Flipper', 'call', f => { f.adds(0, 'flake', 2); f.dash(.8, { len: 460 }); }],
    ['Snowflake Formation', 'spin', f => { f.fans(0, 3, .55, i => ({ n: 6, arc: 1.2, skip: 1 + i * 2, look: 'ice' })); }],
    ['March of the Colony', 'point', f => { f.rows(0, { n: 6, gap: 84, look: 'snow', every: .18, mark: 'fishbone' }); f.roll(1.5, { look: 'foe:flake', n: 3, arc: .8 }); }],
    ['Belly First', 'rush', f => { for (let i = 0; i < 4; i++) f.dash(i * 1.2, { len: 640, wait: .72, trail: 'slick', every: .2 }); f.rest(5.1, 1.4); }]] },
  skier: { say: 'Bend ze knees!', limb: ['skis', 'Left Ski'], m: [
    ['Pole Plant', 'rush', f => { f.dash(0, { len: 460, turn: .45 }); f.dash(1.3, { len: 460, turn: -.45 }); }],
    ['Broken Circle', 'spin', f => { f.wave(0, { look: 'ice', mark: 'skis' }); f.arm(.9, { sweep: 4, time: 1.8, len: 260, look: 'snow' }); }],
    ['Lost Ski', 'throw', f => { f.roll(0, { look: 'skis', back: 2.2, v: 460, r: 26 }); f.dash(.8, { len: 420, turn: .3 }); f.roll(2.2, { look: 'skis', r: 26, v: 330 }); }],
    ['Avalanche Line', 'rush', f => { for (let i = 0; i < 4; i++) f.dash(i * 1.2, { len: 420, wait: .65, turn: i % 2 ? .5 : -.5 }); f.tide(1.5, { look: 'snow', v: 170, mark: 'skis', open: 82 }); f.tide(3.8, { look: 'snow', v: 190, mark: 'skis', open: 82 }); }, 1.1]] },
  icefisher: { say: 'Shh. You will scare them.', limb: ['fishbone', 'Fishing Rod'], m: [
    ['Bobbing Lure', 'throw', f => { f.rain(0, { n: 1, r: 74, look: 'fishbone', warm: 1.1 }); f.pull(1, 1.3); f.lane(1.6, { look: 'line', wide: 14 }); }],
    ['Something on the Line', 'sweep', f => { f.adds(0, 'flake,sock', 2); f.arm(.6, { sweep: 2.8, look: 'line', wide: 12, len: 460, tip: 'fishbone' }); }],
    ['Dark Shape', 'call', f => { f.rain(0, { n: 11, ringed: 165, r: 44, every: .06, look: 'fishbone' }); f.rain(1.4, { n: 1, r: 105, look: 'shark', warm: 1.2 }); }],
    ['The Ice Gives Way', 'inhale', f => { f.pull(0, 3.8); f.arm(.2, { sweep: 6.2, time: 4, look: 'crack', wide: 26, len: 470, gap: [180, 280] }); f.wave(2, { look: 'ice', mark: 'fishbone' }); f.wave(3.6, { look: 'ice', mark: 'fishbone' }); }, 1.2]] },
  resurfacer: { say: 'Please leave the ice.', limb: ['nut', 'Side Brush'], m: [
    ['Polished Strip', 'rush', f => { f.dash(0, { len: 640, wait: .95, trail: 'slick', every: .14 }); }],
    ['Gouged Ice', 'slam', f => { f.lane(0, { look: 'crack', wide: 34 }); f.lane(.7, { look: 'crack', wide: 34, turn: .45 }); f.patch(1.4, 'slick', { n: 5, far: 170 }); }],
    ['Loose Brush', 'sweep', f => { f.arm(0, { sweep: 6.2, time: 3, len: 250, look: 'brush', wide: 34 }); f.dash(3.5, { len: 520, trail: 'slick' }); }],
    ['Perfectly Smooth', 'sweep', f => { f.rows(0, { n: 5, gap: 104, a: 0, every: .3, look: 'ice', mark: 'skis' }); f.lane(2.6, { on: 'you', mid: true, a: H, look: 'cut', wide: 40 }); f.rows(3.4, { n: 5, gap: 104, a: H, every: .3, look: 'ice', mark: 'skis' }); }, 1.3]] },
  // ---- Haunted
  ghosthunter: { say: 'Did you guys hear that?', limb: ['eye', 'Camera'], m: [
    ['Meter Spike', 'inhale', f => { f.cone(0, { half: .4, len: 400, look: 'light' }); f.pull(1, 1.3); f.fan(2, { n: 3, look: 'eye' }); }],
    ['It Is Behind Him', 'call', f => { f.adds(0, 'ghost', 3); f.fan(.7, { turn: P, n: 5 }); f.fan(1.2, { n: 5 }); }],
    ['Spun Around', 'spin', f => { f.arm(0, { sweep: 5.6, time: 2.4, look: 'light', wide: 26, len: 440 }); f.lane(3.2, { look: 'light', wide: 46 }); }],
    ['Going Live', 'point', f => { for (let i = 0; i < 4; i++) f.rain(i * .95, { n: 4, far: 150, r: 52, look: 'monitor', every: .08 }); f.orbit(4, { n: 11, free: [0, 1, 6], look: 'foe:ghost', out: 120 }); }, 1.1]] },
  mummy: { say: 'Soft, strong, very, very long.', limb: ['roll', 'Loose End'], m: [
    ['Pulled Taut', 'guard', f => { f.guard(0, 1.2); f.lanes(1, [-.35, .35], { look: 'paper', wide: 24 }); f.fan(1.6, { n: 3, look: 'roll' }); }],
    ['He Unravels', 'spin', f => { f.arm(0, { sweep: 3.6, len: 400, look: 'paper', wide: 18 }); f.adds(1, 'wipe,sock', 1); }],
    ['Perforations', 'sweep', f => { for (let i = 0; i < 3; i++) f.lane(i * .45, { on: 'you', mid: true, a: i * P / 3, look: 'dots', wide: 26, warm: 1.1, off: i ? 20 : 45 }); f.tide(1.9, { look: 'paper', mark: 'roll', open: 66 }); }],
    ['Nothing Under There', 'spin', f => { f.spiral(0, { arms: 3, time: 4.2, look: 'roll', turn: .17, tooth: 6 }); f.roll(4.5, { look: 'roll', r: 34, bounce: true, v: 300 }); f.rest(5.4, 1.2); }]] },
  count: { say: 'I never drink... tap water.', limb: ['foe:bat', 'Cape Clasp'], m: [
    ['Red Eyes', 'spin', f => { f.blink(0, { look: 'eye' }); f.cone(1, { half: .6, len: 260, warm: .7, look: 'claw' }); }],
    ['Cloud of Bats', 'call', f => { f.orbit(0, { n: 11, free: [0, 1], look: 'foe:bat', out: 110, spin: 1.5 }); f.adds(.8, 'bat', 3); }],
    ['Torn Wing', 'jump', f => { f.hop(0, { r: 82, wait: .8 }); f.hop(1, { r: 82, wait: .8 }); f.rest(2.1, 1); f.hop(3.3, { r: 82, wait: .8 }); }],
    ['Before Sunrise', 'call', f => { for (let i = 0; i < 3; i++) f.rain(i * 1.3, { n: 8, r: 44, look: 'foe:bat', every: .07 }); f.rain(4, { n: 11, ringed: 180, r: 46, look: 'candle', every: .05 }); f.rain(5.2, { n: 1, r: 90, look: 'foe:bat' }); }, 1.2]] },
  tub: { say: 'Did you rinse first?', limb: ['nut', 'Left Tap'], m: [
    ['Tilted Waterline', 'slam', f => { f.cone(0, { half: .7, len: 300, look: 'water', shove: 200 }); f.patch(1, 'slick', { n: 4, far: 120 }); }],
    ['Angry Ducks', 'call', f => { f.adds(0, 'meanduck', 3); f.rain(.5, { n: 5, look: 'duck' }); }],
    ['Both Taps', 'sweep', f => { f.arm(0, { sweep: 2.2, time: 2, look: 'water', turn: 1.4, way: -1, gap: [150, 280] }); f.arm(0, { sweep: 2.2, time: 2, look: 'water', turn: -1.4, way: 1, gap: [150, 280] }); f.hop(2.9, { r: 115 }); }],
    ['It Drains Itself', 'inhale', f => { f.pull(0, 4.2); f.orbit(.1, { n: 9, free: [0, 1, 5], d: 70, out: 78, spin: 1.7, time: 4.4, look: 'bubbles', r: 24 }); f.wave(3.8, { look: 'water', mark: 'duck', open: .7 }); }, 1.2]] },
  // ---- Candy
  gingerbread: { say: 'Cannot catch me. I am the bread man.', limb: ['candy', 'Icing Arm'], m: [
    ['Crumb Trail', 'rush', f => { f.dash(0, { len: 560, wait: .75 }); f.rain(1.3, { n: 3, look: 'foe:cookie', r: 44 }); }],
    ['He Loses an Arm', 'throw', f => { f.roll(0, { look: 'candy', back: 1.9, v: 400, r: 26 }); f.adds(.8, 'gummy,cookie', 1); }],
    ['Backward Arm', 'rush', f => { f.dash(0, { len: 460 }); f.fan(1, { turn: P, n: 5, arc: 1.2, look: 'candy' }); f.dash(1.7, { len: 460 }); f.fan(2.7, { n: 5, arc: 1.2, look: 'candy' }); }],
    ['Half Baked', 'rush', f => { for (let i = 0; i < 5; i++) f.dash(i * 1.05, { len: 250 + (i % 2) * 140, wait: .66, turn: i % 2 ? .25 : -.25 }); f.wave(5.4, { look: 'crumb', mark: 'candy' }); f.rest(6.3, 1.2); }]] },
  gumball: { say: 'Exact change only.', limb: ['nut', 'Crank'], m: [
    ['Turn the Crank', 'spin', f => { f.fans(0, 5, .4, i => ({ n: 3, arc: .4, turn: f.way * (i - 2) * .35, look: 'candy' })); }],
    ['Cracked Glass', 'slam', f => { f.wave(0, { look: 'glass', mark: 'candy' }); f.roll(.8, { look: 'candy', n: 3, r: 20, bounce: true }); }],
    ['Loose Gumballs', 'throw', f => { f.roll(0, { look: 'candy', n: 7, arc: 6.28 * 6 / 7, r: 20, bounce: true, v: 230, time: 4 }); }],
    ['It Empties Itself', 'spin', f => { f.spiral(0, { arms: 3, time: 5, turn: .19, look: 'candy', tooth: 5, every: .15 }); f.rest(6, 1.5); }]] },
  cake: { say: 'You may now kick the bride.', limb: ['candle', 'Cake Topper'], m: [
    ['Icing Cage', 'point', f => { f.rain(0, { n: 11, ringed: 160, r: 44, every: .06, look: 'foe:cupcake' }); f.rain(1.3, { n: 1, r: 95, look: 'heart' }); }],
    ['Falling Tier', 'jump', f => { f.hop(0, { r: 130 }); f.adds(1.2, 'cupcake', 3); f.wave(1.1, { warm: .3, look: 'icing', mark: 'heart' }); }],
    ['Serving Knife', 'sweep', f => { f.arm(0, { sweep: 5.6, time: 3, len: 440, look: 'cut', wide: 16, gap: [80, 160] }); f.lane(3.3, { look: 'cut', wide: 26 }); }],
    ['Three Tiers Down', 'slam', f => { for (let i = 0; i < 3; i++) { f.wave(i * 1.75, { look: 'icing', mark: 'heart', open: .62, v: 200 + i * 20 }); f.rain(i * 1.75 + .5, { n: 4, look: 'foe:cupcake', r: 46 }); } }, 1.3]] },
  magician: { say: 'Is this your card?', limb: ['star', 'Magic Wand'], m: [
    ['Flipped Hat', 'spin', f => { f.blink(0, { look: 'star' }); f.fan(1, { n: 6, skip: 2, look: 'card' }); }],
    ['Sawn in Half', 'call', f => { f.fakes(0, 2); f.lane(1.2, { look: 'cut', wide: 34 }); f.fan(1.8, { n: 5, look: 'joker' }); }],
    ['Endless Handkerchief', 'sweep', f => { for (let i = 0; i < 4; i++) f.lane(i * .16, { on: 'you', mid: true, len: 330, a: i * H, off: 125, look: 'silk', wide: 20, live: 1.4 }); f.rain(1.6, { n: 3, far: 80, look: 'heart', r: 46 }); }],
    ['The Grand Finale', 'spin', f => { for (let i = 0; i < 3; i++) { f.fakes(i * 1.9, 2); f.fan(i * 1.9 + 1.1, { n: 7, arc: 1.5, skip: 1 + i * 2, look: 'card' }); } f.blink(5.7, { look: 'star' }); }, 1.2]] },
  // ---- Space
  astronaut: { say: 'Ground control, I regret the burrito.', limb: ['rocket', 'Jetpack'], m: [
    ['Thruster Burst', 'rush', f => { f.dash(0, { len: 440, wait: .8 }); f.cone(.4, { turn: P, half: .4, len: 240, look: 'fire' }); }],
    ['Popped Seams', 'spin', f => { f.lanes(0, [0, 1.6, 3.1, 4.7], { look: 'ice', wide: 22 }, .25); f.patch(1.2, 'slick', { n: 5, far: 150 }); }],
    ['Inflated Glove', 'spin', f => { f.arm(0, { sweep: 5, time: 2.4, len: 300, look: 'wire', gap: [80, 150] }); f.dash(2.8, { len: 420, turn: .5 }); }],
    ['Oxygen: Low', 'spin', f => { for (let i = 0; i < 3; i++) f.arm(0, { sweep: 5.4, time: 4.8, turn: .8 + i * P * 2 / 3, look: 'steam', wide: 24, len: 430 }); f.rest(6, 1.4); }]] },
  vactoilet: { say: 'Please remain seated.', limb: ['snake', 'Intake Hose'], m: [
    ['Suction Cone', 'inhale', f => { f.suck(0, 2.4); f.cone(.3, { half: .4, len: 380, look: 'air', shove: -420 }); }],
    ['Seat Snap', 'slam', f => { f.wave(0, { mark: 'nut', open: .58 }); f.wave(1.2, { mark: 'nut', open: .58 }); }],
    ['Extended Hose', 'sweep', f => { f.arm(0, { sweep: 3.8, time: 2.6, len: 420, look: 'hose', wide: 28, tip: 'hole' }); f.suck(1, 2.4); }],
    ['Suction: Illegal', 'spin', f => { f.pull(0, 4.6); for (let i = 0; i < 3; i++) f.orbit(i * 1.5, { n: 9, free: [0, 1, 5], look: ['shoe', 'bolt', 'rock'][i], out: 115, spin: 1.3 }); }, 1.3]] },
  meteorshower: { say: 'Hot side only.', limb: ['nut', 'Cold Tap'], m: [
    ['Tilted Head', 'point', f => { f.rain(0, { n: 6, far: 130, r: 52, look: 'meteor' }); f.rain(1.1, { n: 4, far: 100, r: 52, look: 'meteor' }); }],
    ['Cold Tap Off', 'slam', f => { f.wave(0, { look: 'steam', mark: 'drop' }); f.cone(1, { half: .5, len: 380, look: 'steam', shove: 380 }); }],
    ['Swivelling Nozzles', 'throw', f => { f.rain(0, { chase: true, n: 9, every: .32, r: 48, warm: .85, look: 'meteor', after: 'fire' }); }],
    ['Extinction Level', 'call', f => { for (let i = 0; i < 3; i++) f.rain(i * 1.4, { n: 10, r: 50, look: 'meteor', far: 240, every: .07 }); f.orbit(4.4, { n: 14, free: [0, 1, 7, 8], out: 170, spin: .2, look: 'flame', time: 2.6 }); }, 1.3]] },
  blackhole: { say: 'Come closer. Everyone does.', limb: ['moon', 'Captured Moon'], m: [
    ['Tilted Disk', 'inhale', f => { f.suck(0, 2.6); f.pull(.2, 1.4); f.orbit(1.2, { n: 6, free: [0, 1], look: 'rock', out: 105 }); }],
    ['It Starts to Feed', 'inhale', f => { f.suck(0, 3); f.adds(.2, 'moonrock', 3); f.arm(.8, { sweep: 3, time: 2.2, look: 'void', wide: 28 }); }],
    ['Orbiting Toilets', 'spin', f => { f.orbit(0, { n: 9, free: [0, 1], d: 300, out: -62, spin: .9, r: 26, look: 'toilet', time: 3.4 }); f.wave(3.6, { look: 'void', mark: 'star' }); }],
    ['Collapsing Supernova', 'slam', f => { for (let i = 0; i < 3; i++) { f.pull(i * 2, .9); f.wave(i * 2 + .7, { look: 'nova', mark: 'star', open: .62, v: 245 }); f.orbit(i * 2 + 1, { n: 8, free: [0, 1, 2, 4, 5], look: 'star', out: 150, spin: .6, time: 2.4 }); } }, 1.5]] },
  // ---- Web
  firewall: { say: 'Access denied.', limb: ['lock', 'Padlock'], m: [
    ['Loose Brick', 'sweep', f => { f.tide(0, { look: 'brick', mark: 'lock' }); f.tide(1.4, { look: 'brick', mark: 'lock' }); }],
    ['All Ports Closed', 'slam', f => { f.guard(0, 1); f.wave(.6, { look: 'brick', mark: 'lock' }); f.wave(1.7, { look: 'brick', mark: 'lock' }); }],
    ['Cool Brick', 'sweep', f => { for (let i = 0; i < 3; i++) f.tide(i * 1.1, { a: H, look: 'brick', hole: (i - 1) * 80, v: 150, mark: 'coldface', open: 70 }); }],
    ['Burning Up', 'blow', f => { f.rows(0, { n: 5, gap: 98, a: 0, look: 'fire', mark: 'lock' }); f.rows(1.5, { n: 5, gap: 98, a: H, look: 'fire', mark: 'lock' }); f.arm(3.2, { sweep: 3.2, time: 2, look: 'fire', wide: 30, gap: [150, 250] }); }, 1.2]] },
  // ---- Hell
  pepper: { say: 'You will feel this tomorrow.', limb: ['leaf', 'Stem'], m: [
    ['Quivering Stem', 'spin', f => { f.blink(0, { look: 'leaf' }); f.patch(.9, 'fire', { n: 4, far: 90 }); f.fan(1.2, { n: 3, look: 'chili' }); }],
    ['Seeds Come Out', 'throw', f => { f.fan(0, { n: 9, arc: 2, skip: 4, look: 'chili' }); f.adds(.6, 'imp', 2); }],
    ['Second Flame', 'throw', f => { f.rain(0, { n: 9, r: 46, every: .16, warm: 1.2, look: 'chili', after: 'fire' }); f.dash(2, { len: 420, trail: 'fire' }); }],
    ['The Second Burn', 'blow', f => { for (let i = 0; i < 3; i++) f.fan(i * 1.1, { n: 9, arc: 1.7, skip: 2 + i * 2, look: 'chili', v: 240 }); f.wave(3.5, { look: 'fire', mark: 'milk', open: .65 }); f.rest(4.6, 1.3); }]] },
  cerberus: { say: 'No. Bad. NO.', limb: ['chain', 'Middle Collar'], m: [
    ['Growl, Bite, Spit', 'rush', f => { f.cone(0, { turn: -.35, half: .4, len: 260, look: 'teeth' }); f.fan(.8, { turn: .1, n: 3, look: 'flame' }); f.dash(1.5, { len: 420 }); }],
    ['On the Chain', 'throw', f => { f.lane(0, { turn: -.35, look: 'chain', wide: 32, live: .5, len: 420, tip: 'fangs' }); f.lane(.5, { turn: .35, look: 'chain', wide: 32, live: .5, len: 420, tip: 'fangs' }); f.lane(1.3, { look: 'chain', wide: 32, live: .5, len: 420, tip: 'fangs' }); }],
    ['Off the Leash', 'sweep', f => { f.roll(0, { look: 'fangs', n: 2, arc: 1.6, bounce: true, r: 30, v: 290, time: 3.6 }); f.cone(1.2, { half: .5, len: 340, look: 'sound' }); }],
    ['Every Head for Itself', 'rush', f => { for (let i = 0; i < 3; i++) { f.dash(i * 1.6, { len: 520, wait: .75 }); f.roll(i * 1.6 + .5, { look: 'fangs', turn: (i - 1) * .4, r: 28, v: 330 }); } f.rest(5.2, 1.4); }]] },
  ferryman: { say: 'Two coins. Each way.', limb: ['candle', 'Lantern'], m: [
    ['Sweep the Oar', 'sweep', f => { f.arm(0, { sweep: 3, time: 1.7, len: 330, look: 'wood', wide: 24 }); f.suck(.5, 2); }],
    ['Leaking Hull', 'jump', f => { f.rain(0, { n: 7, r: 48, look: 'drops', after: 'slick', every: .18 }); f.hop(1.4, { r: 125 }); }],
    ['One Empty Seat', 'call', f => { f.tide(0, { look: 'hands', mark: 'coin', open: 68, v: 155 }); f.tide(1.8, { look: 'hands', mark: 'coin', open: 68, v: 155, turn: P }); }],
    ['Last Crossing', 'inhale', f => { f.pull(0, 4.2); f.arm(.2, { sweep: 7, time: 4.6, look: 'wood', wide: 26, len: 440, gap: [170, 280] }); f.wave(2.2, { look: 'water', mark: 'coin' }); f.wave(4, { look: 'water', mark: 'coin' }); }, 1.3]] },
  dryer: { say: 'Wave hands under nozzle.', limb: ['nut', 'Mounting Screw'], m: [
    ['Sensor Blink', 'blow', f => { f.cone(0, { half: .4, len: 460, look: 'air', shove: 560 }); f.cone(1.3, { half: .4, len: 460, look: 'air', shove: 560 }); }],
    ['Turbo', 'slam', f => { f.wave(0, { look: 'air', mark: 'nut' }); f.push(.7, 1.6); f.patch(1.2, 'fire', { on: 'you', n: 3, far: 110 }); }],
    ['Hanging by One Screw', 'sweep', f => { f.arm(0, { sweep: 2.6, time: 1.4, look: 'fire', wide: 30, len: 420 }); f.arm(2.5, { sweep: 2.6, time: 1.4, look: 'fire', wide: 30, len: 420, way: -f.way }); f.arm(5, { sweep: 2.6, time: 1.4, look: 'fire', wide: 30, len: 420 }); }],
    ['It Never Turns Off', 'spin', f => { f.spiral(0, { arms: 3, time: 5, turn: .24, look: 'flame', tooth: 5 }); f.push(1, 3); f.rest(6, 1.5); }]] },
};
const C = {
  // ---- Secret bosses
  subject: { say: 'Number... two...', limb: ['glass', 'Vat Lid'], m: [
    ['Palm on the Glass', 'slam', f => { f.lanes(0, [Q, Q + H, Q + P, Q - H], { look: 'crack', wide: 26 }); f.lanes(1.1, [0, H, P, -H], { look: 'acid', wide: 26 }); }],
    ['Burst Seam', 'slam', f => { f.rain(0, { n: 8, r: 52, look: 'petri', after: 'slick', every: .1 }); f.wave(1.2, { look: 'acid', mark: 'petri' }); }],
    ['Out of the Vat', 'jump', f => { f.hop(0, { r: 125 }); f.adds(1.2, 'culture', 3); f.hop(1.7, { r: 125 }); f.wave(2.9, { look: 'glass', mark: 'petri' }); }],
    ['Number One at Last', 'inhale', f => { f.pull(0, 2.4); f.spiral(.2, { arms: 3, time: 4, look: 'drop', turn: .22 }); f.flood(4.9, { look: 'acid', n: 3 }); }, 1.4]] },
  ceo: { say: 'My time is worth more than you.', limb: ['briefcase', 'Briefcase'], m: [
    ['Signed Checks', 'throw', f => { f.lanes(0, [-.3, 0, .3], { look: 'ink', wide: 16 }, .2); f.fans(.9, 2, .5, { n: 3, arc: .5, look: 'money' }); f.suck(1.4, 1.4); }],
    ['Hostile Takeover', 'call', f => { f.adds(0, 'necktie', 5); f.tide(.7, { look: 'wall', mark: 'briefcase' }); }],
    ['Boardroom Table', 'slam', f => { f.rows(0, { n: 6, gap: 86, look: 'wood', mark: 'tag' }); f.rows(1.7, { n: 6, gap: 86, look: 'wood', mark: 'tag' }); f.fan(3, { n: 7, skip: 3, arc: 1.4, look: 'money' }); }],
    ['Golden Parachute', 'sweep', f => { f.arm(0, { sweep: 3, time: 2.8, look: 'rope', wide: 16, gap: [170, 300] }); f.arm(0, { sweep: 3, time: 2.8, look: 'rope', wide: 16, way: -f.way, gap: [170, 300] }); f.rain(3, { n: 10, look: 'money', r: 46 }); f.rows(4.4, { n: 6, gap: 86, look: 'gold', mark: 'door' }); }, 1.4]] },
  mascot: { say: 'Are you ready to be LOUD?', limb: ['foe:glove', 'Foam Finger'], m: [
    ['Pump Up the Crowd', 'rush', f => { f.wave(0, { look: 'sound', mark: 'basketball' }); f.dash(1.1, { len: 580 }); }],
    ['Split Shoulders', 'throw', f => { f.roll(0, { look: 'basketball', n: 5, arc: 2, bounce: true, time: 3.4 }); f.adds(.7, 'dodgeball', 2); }],
    ['Blind Stomping', 'jump', f => { for (let i = 0; i < 4; i++) f.hop(i * 1.05, { r: 98, wait: .9, dx: i % 2 ? 60 : -60 }); }],
    ['Sudden Death Overtime', 'rush', f => { for (let i = 0; i < 4; i++) { f.dash(i * 1.35, { len: 540, wait: .7 }); f.roll(i * 1.35 + .4, { look: 'basketball', turn: i % 2 ? .5 : -.5, r: 30, bounce: true, v: 300, time: 2.4 }); } f.rest(5.8, 1.5); }]] },
  rocker: { say: 'This one is about my colon.', limb: ['foe:speaker', 'Amp'], m: [
    ['Power Chord', 'sweep', f => { f.lanes(0, [-.5, .5], { look: 'string', wide: 14 }); f.lanes(.8, [-.25, .25], { look: 'string', wide: 14 }); f.lane(1.6, { look: 'string', wide: 40 }); }],
    ['Snapped String', 'slam', f => { f.wave(0, { look: 'sound', mark: 'guitar' }); f.wave(.9, { look: 'sound', mark: 'guitar' }); f.arm(1.7, { sweep: 4, time: 1.4, len: 300, look: 'string', wide: 12 }); }],
    ['Guitar Solo', 'point', f => { f.rows(0, { n: 7, gap: 76, every: .2, look: 'fret', mark: 'note', turn: 0 }); f.fans(1.8, 3, .4, i => ({ n: 5, skip: i + 1, look: 'note' })); }],
    ['Encore', 'spin', f => { f.spiral(0, { arms: 3, time: 4.6, turn: .21, look: 'note' }); for (let i = 0; i < 3; i++) f.wave(.8 + i * 1.5, { look: 'sound', mark: 'guitar', open: .7 }); }, 1.4]] },
  meatloaf: { say: 'It is still Tuesday.', limb: ['fork', 'Serving Fork'], m: [
    ['Hidden Lump', 'throw', f => { f.rain(0, { n: 6, every: .25, r: 54, look: 'poop', after: 'slick', warm: 1.15 }); f.fan(1.8, { n: 3 }); }],
    ['Second Helping', 'call', f => { f.adds(0, 'ketchup,pancake', 2); f.cone(.7, { half: .6, len: 320, look: 'gravy' }); }],
    ['On Mold Stalks', 'jump', f => { f.hop(0, { r: 115 }); f.rain(1.1, { n: 5, r: 60, look: 'foe:meatball' }); f.hop(2.2, { r: 115 }); }],
    ['The Fourth Week', 'inhale', f => { f.pull(0, 4.4); f.orbit(.1, { n: 10, free: [0, 1, 5, 6], d: 80, out: 74, spin: 1.5, time: 4.6, look: 'foe:meatball', r: 24 }); f.wave(3.9, { look: 'gravy', mark: 'fork' }); f.wave(5.2, { look: 'gravy', mark: 'fork' }); }, 1.4]] },
  ratking: { say: 'You may address my tail.', limb: ['cheese', 'Scepter'], m: [
    ['Twitching Whiskers', 'call', f => { f.adds(0, 'rat', 3); f.lane(.4, { look: 'rats', wide: 40, turn: f.way * .4 }); f.lane(1.2, { look: 'rats', wide: 40 }); }],
    ['The Extended Family', 'point', f => { f.tide(0, { look: 'rats', open: 80, v: 180, mark: 'cheese' }); f.adds(.5, 'rat', 4); f.tide(1.8, { look: 'rats', open: 80, v: 180, mark: 'cheese', turn: H }); }],
    ['Follow the Crown', 'spin', f => { f.orbit(0, { n: 12, free: [0, 1, 6], look: 'foe:rat', out: 100, spin: 1.4 }); f.blink(1.8, { look: 'cheese' }); f.wave(2.9, { mark: 'cheese' }); }],
    ['Every Rat by Name', 'point', f => { for (let i = 0; i < 5; i++) f.lane(i * .85, { on: 'you', mid: true, a: i * 1.25, look: 'rats', wide: 42, warm: .95 }); f.adds(1, 'rat', 4); f.dash(4.8, { len: 520 }); }, 1.4]] },
  whale: { say: 'Call me. Maybe.', limb: ['skewer', 'Harpoon'], m: [
    ['Breach', 'jump', f => { f.hop(0, { r: 150, wait: 1.35 }); f.wave(1.4, { warm: .15, look: 'water', mark: 'ship' }); }],
    ['Thar He Blows', 'blow', f => { f.rain(0, { n: 9, r: 52, look: 'drops', after: 'slick', every: .14 }); f.rain(1.7, { n: 6, r: 52, look: 'drops', chase: true, every: .3 }); }],
    ['Rolling Over', 'sweep', f => { f.tide(0, { look: 'water', v: 190, mark: 'ship' }); f.tide(1.4, { look: 'water', v: 190, mark: 'ship', turn: .8 }); f.cone(2.8, { half: .7, len: 360, look: 'water', shove: 360 }); }],
    ['The Deep End', 'inhale', f => { f.pull(0, 5); f.orbit(.1, { n: 12, free: [0, 1, 6, 7], d: 80, out: 70, spin: 1.5, time: 5, look: 'bone', r: 23 }); f.hop(5.4, { r: 165, wait: 1.3 }); f.wave(6.8, { warm: .15, look: 'water', mark: 'ship' }); }, 1.5]] },
  icecream: { say: 'No refunds. No spoons.', limb: ['candy', 'Cherry'], m: [
    ['Sliding Scoop', 'rush', f => { f.rain(0, { n: 5, path: 70, r: 44, look: 'drop', after: 'slick' }); f.dash(1, { len: 480 }); }],
    ['Brain Freeze', 'slam', f => { f.wave(0, { look: 'ice', mark: 'coldface' }); f.wave(1.1, { look: 'ice', mark: 'coldface' }); f.fan(1.6, { n: 6, skip: 2, look: 'ice' }); }],
    ['Runaway Cherry', 'throw', f => { f.roll(0, { look: 'candy', r: 34, bounce: true, v: 300, time: 4 }); f.arm(.6, { sweep: 3.4, look: 'icing', wide: 22, gap: [210, 310] }); }],
    ['Meltdown', 'spin', f => { f.spiral(0, { arms: 3, time: 2, turn: .28, look: 'ice' }); f.spiral(2.7, { arms: 2, time: 1.7, turn: .2, look: 'ice' }); f.spiral(5, { arms: 1, time: 1.4, turn: .14, look: 'ice', every: .1 }); f.flood(6.6, { look: 'icing', n: 3, warm: 2.3 }); }, 1.4]] },
  larry: { say: 'Say it three times.', limb: ['mirror', 'Mirror Frame'], m: [
    ['Breath on the Glass', 'spin', f => { f.blink(0, { look: 'mirror' }); f.lanes(1, [-.3, 0, .3], { look: 'glass', wide: 22 }, .15); f.blink(1.8, { look: 'mirror' }); }],
    ['Broken Mirror', 'call', f => { f.fakes(0, 3); f.fan(1.3, { n: 9, arc: 2, skip: 4, look: 'crystal' }); }],
    ['Crossed Frames', 'sweep', f => { f.lanes(0, [Q, -Q, P - Q, P + Q], { look: 'glass', wide: 24, live: .8 }); f.hop(1.4, { r: 120 }); f.lanes(2.8, [0, H, P, -H], { look: 'glass', wide: 24, live: .6 }); }],
    ['Seven Years Bad Luck', 'spin', f => { f.fakes(0, 2); for (let i = 0; i < 7; i++) f.lane(.6 + i * .55, { turn: Math.sin(i * 2.2) * .6, look: 'glass', wide: 22, warm: .85 }); f.blink(5, { look: 'mirror' }); f.wave(6, { look: 'glass', mark: 'mirror' }); }, 1.5]] },
  tooth: { say: 'Is that one loose?', limb: ['fangs', 'Tooth Necklace'], m: [
    ['Matching Sparkle', 'spin', f => { f.blink(0, { look: 'fangs' }); f.fan(1, { n: 5, look: 'fangs' }); f.dash(1.8, { len: 420 }); }],
    ['Extraction', 'slam', f => { f.wave(0, { look: 'bone', mark: 'fangs', open: .58 }); f.rain(.8, { n: 6, look: 'fangs' }); f.wave(1.9, { look: 'bone', mark: 'fangs', open: .58 }); }],
    ['False Wings', 'rush', f => { f.fakes(0, 2); f.dash(1, { len: 540 }); f.dash(2.4, { len: 540 }); }],
    ['The Whole Jaw', 'throw', f => { for (let i = 0; i < 5; i++) { f.fan(i * .95, { n: 8, arc: 2.2, skip: 1 + (i * 3) % 6, look: 'fangs', v: 230 }); } f.rows(4.8, { n: 6, gap: 82, look: 'bone', mark: 'coin' }); }, 1.4]] },
  hal: { say: 'I cannot let you wipe, Dave.', limb: ['nut', 'Memory Card'], m: [
    ['Tracking Lines', 'point', f => { f.lanes(0, [-.25, .25], { look: 'laser', wide: 14 }); f.lane(.7, { on: 'you', mid: true, turn: H, look: 'laser', wide: 14 }); f.lane(1.3, { look: 'laser', wide: 34 }); }],
    ['Pod Bay Doors', 'slam', f => { f.lane(0, { on: 'you', mid: true, a: 0, off: -130, look: 'metal', live: 1.5 }); f.lane(0, { on: 'you', mid: true, a: 0, off: 130, look: 'metal', live: 1.5 }); f.patch(.4, 'lag', { on: 'you', n: 4, far: 150 }); f.fan(1.3, { n: 5, look: 'roll' }); }],
    ['The Dead Sensor', 'spin', f => { f.spiral(0, { arms: 4, time: 3.4, tooth: 4, turn: .16, look: 'roll' }); }],
    ['Singing', 'call', f => { for (let i = 0; i < 3; i++) f.rain(i * 1.25, { n: 1 + i * 2, r: 70, look: 'monitor', warm: 1.1, every: .1 }); f.wave(3.8, { look: 'sound', mark: 'note' }); f.beam(4.6, { time: 2.6, color: '#ff4040' }); }, 1.4]] },
  nana: { say: 'You look thin.', limb: ['fork', 'Ladle'], m: [
    ['Ladlefuls', 'throw', f => { f.rain(0, { n: 7, every: .26, r: 50, look: 'beans' }); f.fan(1.8, { n: 5, look: 'chili' }); }],
    ['She Insists', 'slam', f => { f.cone(0, { half: .75, len: 330, look: 'chili' }); f.patch(1, 'fire', { n: 6, far: 150 }); f.rain(1.2, { n: 4, look: 'beans' }); }],
    ['Full Spoon', 'rush', f => { for (let i = 0; i < 3; i++) f.dash(i * 1.4, { len: 500, trail: 'fire', every: .26 }); f.rain(3, { n: 5, look: 'chili', after: 'fire' }); }],
    ['Third Helping', 'call', f => { for (let i = 0; i < 3; i++) f.rain(i * 1.3, { n: 9, r: 46, look: 'beans', every: .08 }); f.orbit(4.2, { n: 13, free: [0, 1, 6, 7], look: 'chili', out: 135 }); f.wave(5.6, { look: 'fire', mark: 'milk' }); }, 1.4]] },
  house: { say: 'Nobody beats me.', limb: ['bulb', 'Neon Sign'], m: [
    ['Active Doorway', 'inhale', f => { f.suck(0, 2.2); f.lane(.4, { look: 'light', wide: 44 }); f.lane(1.3, { look: 'light', wide: 44, turn: .4 }); }],
    ['The Odds Change', 'slam', f => { f.wave(0, { look: 'light', mark: 'bulb' }); f.wave(1, { look: 'light', mark: 'bulb' }); f.adds(1.2, 'chip,card', 1); }],
    ['Rolling Carpet', 'sweep', f => { f.tide(0, { look: 'rope', mark: 'chip', turn: Q, open: 76 }); f.roll(.8, { look: 'dice', n: 2, r: 28, bounce: true }); f.tide(1.8, { look: 'rope', mark: 'chip', turn: -Q, open: 76 }); }],
    ['House Edge', 'sweep', f => { for (let i = 0; i < 3; i++) f.tide(i * 2, { a: i * H, look: 'felt', mark: 'door', v: 175, open: 80 }); f.rows(6.6, { n: 7, gap: 90, every: .12, warm: 1.4, look: 'felt', mark: 'door' }); }, 1.5]] },
  warmspot: { say: 'It is not what you think.', limb: ['bubbles', 'Bubble'], m: [
    ['Drifting Closer', 'inhale', f => { f.pull(0, 2); f.rain(.3, { n: 4, r: 62, look: 'bubbles', after: 'stink' }); f.wave(1.8, { look: 'warm', mark: 'coldface' }); }],
    ['It Spreads', 'throw', f => { f.rain(0, { n: 8, r: 54, every: .22, look: 'bubbles', after: 'stink', warm: 1.2 }); }],
    ['Somewhere Else', 'spin', f => { f.blink(0, { look: 'bubbles', wait: .9 }); f.spiral(1, { arms: 3, time: 1.8, look: 'drop' }); f.blink(3.6, { look: 'bubbles', wait: .9 }); f.wave(4.6, { look: 'warm', mark: 'coldface' }); }],
    ['It Was You', 'inhale', f => { f.pull(0, 5); f.arm(.2, { sweep: 6.6, time: 5, look: 'warm', wide: 36, len: 480, gap: [170, 280] }); f.flood(5, { look: 'warm', n: 3 }); }, 1.4]] },
  rotisserie: { say: 'Still warm.', limb: ['skewer', 'Spit'], m: [
    ['Slow Turn', 'spin', f => { f.spiral(0, { arms: 2, time: 2.6, turn: .17, look: 'drop' }); f.patch(1, 'slick', { n: 4, far: 110 }); }],
    ['Broken Clamp', 'throw', f => { f.roll(0, { look: 'foe:egg', n: 5, arc: 2, r: 20, bounce: true }); f.adds(1.2, 'egg', 2); }],
    ['Off the Spit', 'rush', f => { for (let i = 0; i < 3; i++) f.dash(i * 1.3, { len: 520, trail: 'slick', every: .18 }); f.roll(3.8, { look: 'skewer', back: 2, v: 420, r: 26 }); }],
    ['Extra Crispy', 'spin', f => { f.spiral(0, { arms: 3, time: 5, turn: .22, look: 'flame' }); f.patch(1.5, 'fire', { on: 'you', n: 4, far: 140 }); f.dash(5.6, { len: 600, trail: 'fire' }); }, 1.4]] },
  history: { say: 'You searched for WHAT?', limb: ['eye', 'Bookmark'], m: [
    ['Printed Trail', 'throw', f => { f.rain(0, { chase: true, n: 5, every: .38, r: 48, look: 'paper' }); f.at(1, () => f.r.copies(f.e, 1)); }],
    ['Open Tabs', 'slam', f => { f.patch(0, 'lag', { on: 'you', n: 6, far: 170 }); f.lanes(.7, [-.4, 0, .4], { look: 'text', wide: 24 }, .3); }],
    ['Autocomplete', 'spin', f => { f.blink(0, { look: 'cursor' }); f.rows(1, { n: 7, gap: 74, every: .16, a: 0, look: 'text', mark: 'cursor' }); f.fan(3, { n: 5, look: 'eye' }); }],
    ['It Tells Everyone', 'call', f => { for (let i = 0; i < 3; i++) { f.fakes(i * 2, 3); f.fan(i * 2 + 1.1, { n: 8, arc: 1.8, skip: 2 + i * 2, look: 'eye' }); } f.wave(6.2, { look: 'data', mark: 'cursor' }); }, 1.5]] },
  // ---- Thirty minutes
  superbug: { say: 'Wash your hands.', limb: ['petri', 'Flagellum'], m: [
    ['Budding', 'slam', f => { f.wave(0, { look: 'acid', mark: 'petri' }); f.adds(.8, 'germ', 4); f.wave(1.2, { look: 'acid', mark: 'petri' }); f.wave(2.4, { look: 'acid', mark: 'petri' }); }],
    ['The Nucleus Divides', 'spin', f => { f.spiral(0, { arms: 4, time: 2, turn: .2, look: 'petri' }); f.rain(2.6, { n: 9, look: 'petri', r: 56 }); f.spiral(3.8, { arms: 4, time: 1.8, turn: .2, look: 'petri', flip: true }); }],
    ['Crawling Raft', 'rush', f => { f.rows(0, { n: 7, gap: 94, look: 'acid', mark: 'check' }); f.dash(1.6, { len: 620, trail: 'stink' }); f.rows(3.2, { n: 7, gap: 94, look: 'acid', mark: 'check' }); }],
    ['One Mind', 'rush', f => { for (let i = 0; i < 3; i++) { f.dash(i * 2.1, { len: 700, wait: 1, trail: 'stink' }); f.wave(i * 2.1 + 1.2, { look: 'acid', mark: 'petri', open: .72 }); } f.flood(6.8, { look: 'acid', n: 3 }); f.rest(9.2, 2); }]] },
  board: { say: 'Any other business?', limb: ['briefcase', 'Treasurer'], m: [
    ['Show of Hands', 'point', f => { f.lanes(0, [0, .5, -.5, .25], { look: 'ink', wide: 24 }, .45); f.adds(1.5, 'memo,stapler', 2); f.fan(2.2, { n: 7, skip: 3, arc: 1.4, look: 'paper' }); }],
    ['Projector', 'slam', f => { f.rain(0, { n: 8, r: 58, look: 'briefcase' }); f.beam(1.3, { time: 3.4, spin: .4, color: '#fff2b0' }); }],
    ['Floating Table', 'sweep', f => { f.arm(0, { sweep: 4, time: 3.2, look: 'coffee', wide: 34, len: 520, gap: [230, 350] }); f.arm(0, { sweep: 4, time: 3.2, turn: P * .8, look: 'coffee', wide: 34, len: 520, gap: [160, 270] }); f.adds(1, 'necktie', 4); f.tide(4, { look: 'coffee', mark: 'briefcase' }); }],
    ['Unanimous', 'point', f => { for (let i = 0; i < 3; i++) f.rows(i * 1.7, { n: 6, gap: 100, a: i * H, look: 'wood', mark: 'door' }); f.lanes(5.2, [-.6, -.2, .2, .6], { look: 'ink', wide: 30 }, .3); f.flood(6.8, { look: 'coffee' }); f.rest(9.6, 1.8); }]] },
  gains: { say: 'Do you even sit?', limb: ['foe:dumbbell', 'Left Glove'], m: [
    ['One Arm at a Time', 'slam', f => { for (let i = 0; i < 4; i++) f.rain(i * .85, { on: 'you', n: 1, r: 118, dx: i % 2 ? 45 : -45, look: 'muscle', warm: 1.05 }); f.wave(3.6, { mark: 'muscle' }); }],
    ['Split Shirt', 'rush', f => { for (let i = 0; i < 2; i++) f.dash(i * 1.7, { len: 640, wait: .95 }); f.rain(1, { n: 6, look: 'bricks', r: 52 }); f.rain(3.2, { n: 6, look: 'bricks', r: 52 }); }],
    ['Leg Day', 'slam', f => { for (let i = 0; i < 3; i++) { f.wave(i * 1.5, { look: 'water', mark: 'muscle', open: .55 }); f.dash(i * 1.5 + .6, { len: 260, wait: .7 }); } f.tide(4.8, { look: 'water', mark: 'muscle' }); }],
    ['One Last Press', 'slam', f => { f.lane(0, { on: 'you', mid: true, a: H, off: -115, look: 'metal', wide: 50, live: 1.2, warm: 1.3 }); f.lane(0, { on: 'you', mid: true, a: H, off: 115, look: 'metal', wide: 50, live: 1.2, warm: 1.3 }); f.hop(2.8, { r: 165, wait: 1.2 }); f.wave(4.2, { mark: 'muscle', open: .6 }); f.wave(5.2, { mark: 'muscle', open: .6 }); f.rain(6, { n: 1, r: 190, look: 'foe:dumbbell', warm: 1.7 }); f.rest(8, 2.2); }]] },
  portatitan: { say: 'Occupied. Occupied. Occupied.', limb: ['door', 'Corner Stall'], m: [
    ['Nine Doors', 'slam', f => { f.rain(0, { n: 9, r: 58, every: .28, look: 'door' }); f.adds(1.6, 'tentling', 3); f.hop(2.8, { r: 160 }); }],
    ['Row of Seats', 'call', f => { f.beam(0, { time: 3, spin: .45, color: '#bfe8ff' }); f.rain(1, { n: 6, look: 'nugget', r: 54 }); f.lanes(4.4, [-.4, .4], { look: 'bolt', wide: 26 }); }],
    ['Tanks Overflow', 'sweep', f => { f.flood(0, { look: 'sewage', n: 3 }); f.fans(3, 4, .5, i => ({ n: 7, arc: 1.4, skip: 1 + i, look: 'nugget' })); f.flood(5.2, { look: 'sewage', n: 2 }); }],
    ['Falling Dominoes', 'slam', f => { f.rows(0, { n: 7, gap: 92, every: .28, look: 'door', mark: 'door', a: H }); f.rows(3.4, { n: 7, gap: 92, every: .24, look: 'door', mark: 'door', a: 0 }); f.wave(6.6, { look: 'sewage', mark: 'door', open: .6 }); f.wave(7.7, { look: 'sewage', mark: 'door', open: .6 }); f.rest(9, 2); }]] },
  buffet: { say: 'Clean plate club.', limb: ['plate', 'Serving Tray'], m: [
    ['Conveyor', 'inhale', f => { f.pull(0, 2.6); f.orbit(.2, { n: 9, free: [0, 1], d: 330, out: -64, spin: .7, look: 'plate', r: 24 }); f.orbit(3, { n: 12, free: [0, 1, 6], look: 'foe:fries', out: 130 }); }],
    ['Second Belt', 'sweep', f => { f.tide(0, { look: 'gravy', mark: 'plate', v: 190 }); f.tide(1.4, { look: 'gravy', mark: 'plate', v: 190, turn: P }); f.adds(1, 'pancake,burger,fries', 2); f.rain(2.8, { n: 7, look: 'burrito' }); }],
    ['Floating Tables', 'slam', f => { f.pull(0, 3); f.rain(.4, { n: 8, r: 56, look: 'plate', every: .24 }); f.wave(3, { look: 'gravy', mark: 'plate' }); f.hop(4, { r: 165 }); f.wave(5.3, { warm: .2, look: 'gravy', mark: 'plate' }); }],
    ['The Sneeze Guard', 'slam', f => { f.rows(0, { n: 7, gap: 90, every: .25, look: 'glass', mark: 'candy' }); f.rows(3, { n: 7, gap: 90, every: .22, look: 'glass', mark: 'candy' }); f.pull(6, 1.6); f.rain(7, { n: 1, r: 185, look: 'fork', warm: 1.5 }); f.rest(8.8, 2.2); }]] },
  blackfriday: { say: 'I was here first.', limb: ['cart', 'Lead Cart'], m: [
    ['Discount Sign', 'rush', f => { f.dash(0, { len: 700, wait: 1 }); f.roll(1.2, { look: 'cart', n: 3, arc: .9, r: 28 }); f.dash(2.4, { len: 560 }); }],
    ['Toppling Televisions', 'throw', f => { f.rain(0, { n: 9, r: 58, look: 'monitor', every: .18 }); f.adds(1.4, 'cart', 3); f.roll(2.4, { look: 'cart', n: 4, arc: 1.2, r: 26 }); }],
    ['Sea of Receipts', 'rush', f => { f.tide(0, { look: 'paper', mark: 'tag', v: 190 }); f.fans(1, 3, .5, i => ({ n: 6, skip: 1 + i, arc: 1.2, look: 'tag' })); f.dash(2.8, { len: 640 }); f.dash(4.3, { len: 640 }); }],
    ['One Beige Sweater', 'rush', f => { for (let i = 0; i < 4; i++) { f.rain(i * 1.8, { n: 1, r: 120, look: 'undies', warm: 1.2 }); f.lane(i * 1.8 + .2, { look: 'cart', wide: 46, warm: 1.1 }); f.dash(i * 1.8 + .9, { len: 520, wait: .6 }); } f.rest(7.8, 2.2); }]] },
  mainline: { say: 'I know what you flushed.', limb: ['nut', 'Shutoff Valve'], m: [
    ['Three Mouths', 'blow', f => { f.beam(0, { time: 2.6, color: '#9be0d0', spin: .4 }); f.orbit(4, { n: 12, free: [0, 1, 6], look: 'poop', out: 125 }); f.lane(5, { look: 'sewage', wide: 38 }); }],
    ['Reversed Pressure', 'throw', f => { f.rain(0, { n: 7, path: 78, r: 56, every: .16, look: 'poop' }); f.spiral(1.4, { arms: 3, time: 2.4, look: 'drop' }); f.rain(4.2, { n: 7, look: 'bricks', r: 54 }); }],
    ['Branch Pipes', 'sweep', f => { for (let i = 0; i < 4; i++) f.lane(i * .9, { on: 'you', mid: true, a: i % 2 * H, off: i < 2 ? -70 : 70, look: 'sewage', wide: 46, live: .7 }); f.flood(4, { look: 'sewage', n: 3 }); }],
    ['Total Clog', 'blow', f => { for (let i = 0; i < 6; i++) f.lane(i * .85, { turn: [-.45, 0, .45, .2, -.2, 0][i], look: 'sewage', wide: 42, warm: 1.05, live: .5 }); f.wave(5.6, { look: 'sewage', mark: 'duck', open: .6 }); f.beam(6.8, { time: 2.4, n: 2, color: '#9be0d0', spin: .38 }); f.rest(10.6, 2); }]] },
  browntide: { say: 'Surf is up. And brown.', limb: ['toilet', 'Yacht Seat'], m: [
    ['Bobbing Seat', 'sweep', f => { for (let i = 0; i < 2; i++) f.tide(i * 1.7, { look: 'sewage', mark: 'toilet', drift: 50, open: 82, v: 170 }); f.pull(3, 1.2); }],
    ['Teeth in the Crest', 'slam', f => { f.wave(0, { look: 'sewage', mark: 'shell' }); f.rain(.8, { n: 9, look: 'shell', r: 54 }); f.tide(2.2, { look: 'teeth', mark: 'toilet', v: 200 }); }],
    ['The Undertow', 'inhale', f => { f.pull(0, 3); f.lanes(.3, [-.6, .6, 0], { look: 'water', wide: 38, live: .7 }, .8); f.tide(3, { look: 'sewage', mark: 'flag', turn: H, open: 84 }); f.fans(4.4, 2, .6, { n: 7, skip: 3, arc: 1.4, look: 'shell' }); }],
    ['The Last Breaker', 'blow', f => { f.pull(0, 2.4); for (let i = 0; i < 3; i++) f.tide(2.4 + i * 1.5, { look: i === 2 ? 'teeth' : 'sewage', mark: 'toilet', v: 200, open: 84, drift: i * 24 }); f.flood(7.6, { look: 'sewage' }); f.rest(10.4, 2); }]] },
  quackzilla: { say: 'Squeak?', limb: ['nut', 'Air Valve'], m: [
    ['Belly Squeak', 'blow', f => { f.cone(0, { half: .4, len: 460, look: 'sound', warm: 1.1, shove: 380 }); f.hop(1.7, { r: 160 }); f.wave(3, { warm: .2, look: 'water', mark: 'duck' }); }],
    ['Glowing Beak', 'blow', f => { f.beam(0, { time: 3.6, spin: .5, wide: 24 }); f.adds(1, 'meanduck', 4); f.fan(5.2, { n: 7, skip: 3, arc: 1.4, look: 'duck' }); }],
    ['The Bath Overflows', 'sweep', f => { for (let i = 0; i < 4; i++) f.cone(i * .95, { turn: i % 2 ? .8 : -.8, half: .75, len: 420, look: 'water', shove: 260 }); f.flood(4.2, { look: 'water', n: 3 }); f.fans(6.6, 2, .5, { n: 5, look: 'duck' }); }],
    ['Open Valve', 'rush', f => { for (let i = 0; i < 4; i++) { f.dash(i * 1.6, { len: 640, wait: .85, turn: i % 2 ? .4 : -.4 }); f.fan(i * 1.6 + 1.2, { turn: P, n: 5, arc: 1.3, look: 'bubbles' }); } f.beam(6.8, { time: 2.6, spin: .42 }); f.rest(10.8, 2.2); }]] },
  dumpmoth: { say: 'Ten thousand years. Ten. Thousand.', limb: ['bone', 'Left Tusk'], m: [
    ['Tusk Tracks', 'rush', f => { f.lane(0, { off: -70, look: 'ice', wide: 24 }); f.lane(0, { off: 70, look: 'ice', wide: 24 }); f.dash(1.6, { len: 640, wait: .9 }); f.wave(3.4, { look: 'ice', mark: 'pine' }); }],
    ['Loose Ceiling', 'slam', f => { f.dash(0, { len: 560, wait: .9 }); f.rain(1.2, { n: 9, look: 'ice', r: 56, every: .16 }); f.wave(3, { look: 'ice', mark: 'pine' }); f.wave(4, { look: 'ice', mark: 'pine' }); }],
    ['Meltwater', 'slam', f => { f.flood(0, { look: 'ice', n: 3 }); f.lane(3, { look: 'trunk', wide: 48, len: 480 }); f.lane(3.9, { look: 'trunk', wide: 48, len: 480 }); f.hop(5, { r: 170 }); }],
    ['The Final Glacier', 'inhale', f => { f.pull(0, 2.6); f.arm(2.6, { sweep: 4, time: 2.4, look: 'trunk', wide: 40, len: 480, gap: [270, 380] }); f.rain(5.6, { n: 6, path: 96, r: 78, look: 'ice', warm: 1.3, every: .1 }); f.rain(7, { n: 1, r: 200, look: 'ice', warm: 1.8 }); f.rest(9.2, 2.2); }]] },
  grimwiper: { say: 'One sheet each.', limb: ['roll', 'Scythe Blade'], m: [
    ['Flickering Roll', 'spin', f => { f.blink(0, { look: 'roll' }); f.lanes(1, [Q, -Q, Q + H, -Q - H], { look: 'cut', wide: 26 }); f.blink(2.2, { look: 'roll' }); f.lanes(3.2, [0, H, P, -H], { look: 'cut', wide: 26 }); }],
    ['Bright Perforation', 'sweep', f => { f.lane(0, { look: 'dots', wide: 36, warm: 1.1 }); f.beam(1.4, { time: 2.8, color: '#e8e0ff', spin: .42 }); f.rain(4.6, { n: 8, look: 'roll' }); }],
    ['The Unprinted Margin', 'spin', f => { f.adds(0, 'ghost', 4); f.rows(.3, { n: 6, gap: 96, look: 'paper', mark: 'candle' }); f.blink(1.9, { look: 'roll' }); f.rows(2.8, { n: 6, gap: 96, look: 'paper', mark: 'candle' }); f.fan(4.4, { n: 7, skip: 3, arc: 1.4, look: 'roll' }); }],
    ['The Last Sheet', 'sweep', f => { f.arm(0, { sweep: 6.2, time: 3.4, look: 'cut', wide: 26, len: 520, gap: [190, 300] }); f.tide(3.6, { look: 'paper', mark: 'roll', v: 200 }); f.tide(4.9, { look: 'paper', mark: 'roll', v: 200, turn: P }); f.flood(6.4, { look: 'paper', n: 2 }); f.rest(9.2, 2); }]] },
  sugarcrash: { say: 'I love you I love you I hate you.', limb: ['candy', 'Gummy Arm'], m: [
    ['Sugar High', 'jump', f => { f.hop(0, { r: 160 }); f.orbit(1.2, { n: 11, free: [0, 1, 6], look: 'candy', out: 130 }); f.rain(1.6, { n: 6, look: 'candy' }); }],
    ['Syrup Jets', 'rush', f => { for (let i = 0; i < 3; i++) { f.dash(i * 1.5, { len: 520, trail: 'slick', every: .18 }); f.fan(i * 1.5 + 1.1, { turn: P, n: 5, arc: 1, look: 'candy' }); } f.hop(4.6, { r: 160 }); }],
    ['The Grin Sags', 'slam', f => { for (let i = 0; i < 3; i++) f.rain(i * 1.1, { on: 'you', n: 1, r: 125, look: 'lolly', warm: 1.1 }); f.tide(3.4, { look: 'syrup', v: 135, mark: 'candy', open: 80 }); f.tide(4.4, { look: 'syrup', v: 135, mark: 'candy', open: 80, turn: H }); }],
    ['The Crash', 'rush', f => { f.spiral(0, { arms: 4, time: 2.6, look: 'candy', turn: .24 }); f.dash(3.2, { len: 760, wait: 1.2, trail: 'slick', every: .12 }); f.wave(5.3, { look: 'syrup', mark: 'candy', open: .6 }); f.wave(6.3, { look: 'syrup', mark: 'candy', open: .6 }); f.rest(7.4, 3); }]] },
  highroller: { say: 'Put it on red.', limb: ['chip', 'Stack of Chips'], m: [
    ['Falling Stacks', 'throw', f => { f.lane(0, { look: 'chips', wide: 44, warm: 1.1, len: 460 }); f.rain(.9, { n: 7, look: 'chip', r: 54 }); f.lane(1.8, { look: 'chips', wide: 44, warm: 1.1, len: 460 }); }],
    ['Double the Wager', 'inhale', f => { f.suck(0, 2.4); f.pull(.2, 1.6); f.lanes(2.4, [0, H, P, -H], { look: 'chips', wide: 32 }); f.lanes(3.4, [Q, -Q, Q + H, -Q - H], { look: 'chips', wide: 32 }); }],
    ['Islands of Chips', 'slam', f => { f.flood(0, { look: 'felt', n: 3 }); f.hop(3, { r: 170 }); f.wave(4.3, { warm: .2, mark: 'chip' }); f.pull(4.8, 1.4); }],
    ['All In', 'sweep', f => { for (let i = 0; i < 3; i++) f.tide(i * 1.5, { look: 'chips', mark: 'dice', v: 185, open: 78, turn: i === 1 ? .7 : 0 }); f.rain(4.6, { n: 10, look: 'chip', r: 52, every: .1 }); f.rows(6.4, { n: 6, gap: 96, look: 'chips', mark: 'dice' }); f.rest(8.4, 2.2); }]] },
  uranus: { say: 'Do not.', limb: ['moon', 'Smallest Moon'], m: [
    ['Missing Moon', 'inhale', f => { f.pull(0, 1.8); f.orbit(.2, { n: 9, free: [0, 1], look: 'moon', out: 75, spin: 1, time: 4 }); f.wave(2, { look: 'air', mark: 'moon' }); f.wave(3.1, { look: 'air', mark: 'moon' }); }],
    ['The Dark Stripe', 'blow', f => { f.cone(0, { half: .35, len: 520, look: 'gas', shove: 480, warm: 1.1 }); f.pull(1.5, 1.2); f.cone(2, { half: .35, len: 520, look: 'gas', shove: 480, warm: 1.1 }); f.spiral(3.4, { arms: 3, time: 2, look: 'rock' }); }],
    ['Bright Pole', 'spin', f => { f.beam(0, { time: 3.8, n: 2, spin: .36, color: '#c9fbff' }); f.flood(4.4, { look: 'gas', n: 3 }); }],
    ['Two Moons in Line', 'blow', f => { for (let i = 0; i < 4; i++) f.lane(i * 1.1, { look: 'gas', wide: 58, warm: 1.1, tip: 'moon', live: .5 }); f.orbit(4.2, { n: 12, free: [0, 1, 6, 7], look: 'rock', out: 120 }); f.flood(6.2, { look: 'gas', n: 2 }); f.rest(9, 2); }]] },
  thecloud: { say: 'You agreed to this.', limb: ['monitor', 'Server Rack'], m: [
    ['Falling Blocks', 'throw', f => { f.rain(0, { chase: true, n: 6, every: .42, r: 62, look: 'monitor' }); f.fan(1.8, { n: 5, look: 'cursor' }); f.adds(2.2, 'popup', 3); }],
    ['Lightning Progress', 'sweep', f => { f.rows(0, { n: 6, gap: 92, every: .22, look: 'bolt', mark: 'cursor' }); f.beam(2.4, { time: 2.8, color: '#fff27a', spin: .44 }); }],
    ['Syncing', 'spin', f => { f.fakes(0, 2); f.spiral(.8, { arms: 4, time: 2.6, look: 'pixel' }); f.flood(3.8, { look: 'data', n: 3 }); }],
    ['Giant Attachment', 'slam', f => { f.rows(0, { n: 7, gap: 88, a: 0, look: 'data', mark: 'hourglass', every: .12 }); f.rows(2.4, { n: 7, gap: 88, a: H, look: 'data', mark: 'hourglass', every: .12 }); f.rain(4.8, { n: 12, look: 'monitor', every: .08, far: 240 }); f.lanes(6.8, [-.5, 0, .5], { look: 'bolt', wide: 30 }, .3); f.rest(8.8, 2); }]] },
  numberthree: { say: 'There is a three.', limb: ['fangs', 'Left Horn'], m: [
    ['One Head Awake', 'rush', f => { f.dash(0, { len: 640, wait: 1 }); f.orbit(1.7, { n: 11, free: [0, 1, 6], look: 'flame', out: 130 }); f.dash(3, { len: 520 }); }],
    ['Heads Two and Three', 'slam', f => { f.wave(0, { look: 'fire', mark: 'skull' }); f.beam(.8, { time: 3, color: '#ff8a3a', spin: .42 }); f.wave(3, { look: 'fire', mark: 'skull' }); f.cone(4.8, { half: .55, len: 380, look: 'teeth' }); }],
    ['The Quiet Head', 'spin', f => { f.fans(0, 3, .6, i => ({ n: 7, skip: 1 + i * 2, arc: 1.5, look: 'flame' })); f.flood(2, { look: 'fire', n: 3 }); f.tide(4.8, { look: 'fire', mark: 'skull', v: 190 }); f.dash(5.8, { len: 560 }); }],
    ['All Three Agree', 'rush', f => { for (let i = 0; i < 2; i++) { f.dash(i * 4.6, { len: 760, wait: 1.1, trail: 'fire', every: .2 }); f.wave(i * 4.6 + 2, { look: 'fire', mark: 'skull', open: .6 }); f.lane(i * 4.6 + 3, { look: 'fire', wide: 60, warm: 1.1, live: .6 }); } f.flood(9, { look: 'fire', n: 2 }); f.rest(11.8, 2.4); }]] },
};
export const FIGHTS = { ...A, ...B, ...C };
