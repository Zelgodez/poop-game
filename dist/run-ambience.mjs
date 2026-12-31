// A second or two of each stage, played when it is picked on the stage screen. Same tools as run-sounds.mjs.
const row = (n, f) => { for (let i = 0; i < n; i++) f(i); };
export const AMBIENCE = {
  'amb-lab'({ tone, pop }) { row(9, i => pop(i * .14 + (i % 3) * .03, .13)); tone(0, 220, 226, 1.3, .05, 'sine'); tone(.9, 1568, 1568, .1, .05, 'square'); tone(1.08, 1568, 1568, .1, .05, 'square'); },
  'amb-office'({ tone, noise }) { for (const [at, f] of [[0, 784], [.16, 988], [.32, 1175], [.48, 1568]]) tone(at, f, f, .7, .07, 'sine'); noise(.7, .7, 900, 500, .16); },
  'amb-locker'({ tone, noise }) { noise(0, .06, 2400, 900, .5); tone(0, 330, 160, .22, .13, 'square'); noise(.35, .9, 3200, 5200, .24); noise(1.2, .06, 2400, 900, .4); tone(1.2, 290, 150, .22, .1, 'square'); },
  'amb-porta'({ tone, noise, pop }) { row(4, i => { tone(i * .3, 110, 48, .16, .26, 'sine'); noise(.15 + i * .3, .04, 7000, 5000, .14); }); row(4, i => pop(.1 + i * .3, .12)); noise(.4, .9, 900, 1300, .1); },
  'amb-diner'({ tone, noise }) { noise(0, 1.4, 5200, 4200, .2); row(8, i => noise(.05 + i * .16, .03, 3000 + i % 3 * 900, 2000, .26)); tone(.5, 2093, 2093, .5, .1, 'sine'); },
  'amb-store'({ tone, noise }) { tone(0, 1245, 1245, .1, .08, 'square'); tone(.3, 1245, 1245, .1, .08, 'square'); row(6, i => noise(.55 + i * .09, .05, 1800, 1200, .22)); tone(1.15, 380, 720, .14, .06, 'sawtooth'); },
  'amb-sewer'({ tone, noise, pop }) { noise(0, 1.6, 420, 260, .26); for (const at of [.1, .62, 1.05]) tone(at, 1300, 620, .12, .13, 'sine'); pop(.4, .16); pop(.9, .16); tone(1.25, 2400, 2900, .08, .05, 'square'); },
  'amb-beach'({ tone, noise }) { noise(0, 1, 500, 1700, .26); noise(.95, .9, 1700, 400, .22); for (const at of [.35, .6]) tone(at, 1500, 1050, .2, .07); },
  'amb-pool'({ tone, noise, pop }) { tone(0, 2300, 2350, .22, .07, 'square'); noise(.45, .5, 1400, 500, .32); row(5, i => pop(.6 + i * .11, .14)); tone(1.2, 620, 430, .12, .12, 'square'); },
  'amb-frozen'({ tone, noise }) { noise(0, 1.6, 700, 1500, .2); row(5, i => noise(.7 + i * .05, .04, 5200 - i * 500, 2000, .32)); tone(.7, 1900, 800, .2, .08, 'sine'); tone(1.1, 2637, 2637, .5, .05, 'sine'); },
  'amb-haunted'({ tone, noise }) { tone(0, 320, 520, .8, .09, 'sine'); tone(.75, 520, 250, .9, .09, 'sine'); tone(.1, 78, 70, 1.4, .1, 'sawtooth'); noise(1.2, .3, 700, 300, .16); },
  'amb-candy'({ tone, pop }) { for (const [i, f] of [1047, 1319, 1568, 2093, 1760, 2637].entries()) tone(i * .12, f, f, .4, .06, 'sine'); pop(.8, .14); pop(1, .14); },
  'amb-craps'({ tone, noise }) { row(7, i => noise(i * .07 + (i > 3 ? .1 : 0), .03, 3400 - i * 200, 1500, .4)); for (const at of [.8, .9, .98]) tone(at, 2300, 2100, .08, .09, 'square'); noise(1.05, .5, 900, 1300, .12); },
  'amb-space'({ tone, noise }) { tone(0, 90, 82, 1.6, .13, 'sine'); tone(.2, 1200, 1230, .3, .05, 'sine'); tone(.8, 900, 930, .3, .05, 'sine'); noise(0, 1.5, 300, 220, .16); },
  'amb-web'({ tone, noise }) { for (const [i, f] of [1200, 2200, 1200, 1800, 980].entries()) tone(i * .11, f, f, .1, .05, 'square'); noise(.6, .5, 2400, 1700, .2); tone(1.15, 440, 440, .14, .08, 'square'); tone(1.3, 294, 294, .24, .08, 'square'); },
  'amb-hell'({ tone, noise, pop }) { noise(0, 1.6, 240, 180, .4); row(5, i => pop(.15 + i * .27, .2)); tone(.3, 70, 44, 1.2, .17, 'sawtooth'); noise(1, .4, 600, 1500, .24); },
  'amb-commodus'({ tone }) { for (const [i, f] of [523, 659, 784, 1047, 784, 1047, 1319].entries()) tone(i * .09, f, f, .12, .08, 'square'); row(6, i => tone(.8 + i * .07, 2093 + (i % 2) * 540, 2093 + (i % 2) * 540, .1, .07)); tone(0, 98, 98, 1.2, .08, 'sine'); },
  ribbon({ tone, noise }) { noise(0, .05, 6000, 3000, .4); noise(.09, .05, 6000, 3000, .4); for (const [i, f] of [784, 988, 1175, 1568].entries()) tone(.22 + i * .08, f, f, .3, .1); },
};
