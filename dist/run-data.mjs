// Butt Survivors content. Everything here is data: add an entry and it shows up in
// the game, the level-up pool, the encyclopedia and the tests.

// key: [label, format, good direction]. All modifiers are additive to BASE.
export const STATS = {
  hp: ['max health', 'flat', 1], regen: ['health per second', 'flat', 1], armor: ['armor', 'flat', 1],
  speed: ['movement speed', 'pct', 1], might: ['damage', 'pct', 1], area: ['attack size', 'pct', 1],
  cd: ['cooldowns', 'pct', -1], proj: ['projectile speed', 'pct', 1], dur: ['effect duration', 'pct', 1],
  amount: ['projectiles', 'flat', 1], pierce: ['pierce', 'flat', 1], magnet: ['pickup range', 'pct', 1],
  luck: ['luck', 'pct', 1], xp: ['experience', 'pct', 1], gold: ['coins', 'pct', 1],
  crit: ['critical chance', 'pct', 1], critDmg: ['critical damage', 'pct', 1], dodge: ['dodge chance', 'pct', 1],
  thorns: ['thorns damage', 'flat', 1], leech: ['health per 10 kills', 'flat', 1], knock: ['knockback', 'pct', 1],
  burn: ['burn chance', 'pct', 1], chill: ['chill chance', 'pct', 1], poison: ['poison chance', 'pct', 1],
  stun: ['stun chance', 'pct', 1], boom: ['chance enemies explode', 'pct', 1], taken: ['damage taken', 'pct', -1],
  dash: ['dash cooldown', 'pct', -1], revive: ['revives', 'flat', 1], size: ['body size', 'pct', -1],
  foeHp: ['enemy health', 'pct', -1], foeSpeed: ['enemy speed', 'pct', -1], spawn: ['enemy numbers', 'pct', -1],
  rage: ['damage while badly hurt', 'pct', 1],
};
export const BASE = { hp: 100, regen: 0, armor: 0, speed: 1, might: 1, area: 1, cd: 1, proj: 1, dur: 1, amount: 0, pierce: 0, magnet: 1, luck: 1, xp: 1, gold: 1, crit: .05, critDmg: 2, dodge: 0, thorns: 0, leech: 0, knock: 1, burn: 0, chill: 0, poison: 0, stun: 0, boom: 0, taken: 1, dash: 1, revive: 0, size: 1, foeHp: 1, foeSpeed: 1, spawn: 1, rage: 0 };
/** Describe a modifier set as [{text, good}], so descriptions can never disagree with the numbers. */
export function describe(mods, times = 1) {
  return Object.entries(mods).map(([k, v]) => {
    const [label, format, dir] = STATS[k], n = v * times;
    const num = format === 'pct' ? Math.round(n * 100) + '%' : String(Math.round(n * 100) / 100);
    return { text: `${n > 0 ? '+' : ''}${num} ${label}`, good: n * dir > 0 };
  });
}

// Playable butts. tones = [base, shade, light, ink]; w/h stretch the shared silhouette;
// deco picks the costume drawn in run-view.mjs. cost 0 means unlocked from the start.
export const BUTTS = [
  { id: 'classic', name: 'Classic', icon: '🍑', weapon: 'lob', cost: 0, tones: ['#ffad8c', '#e67a6c', '#ffd2b0', '#7a2f3b'], deco: 'heart', text: 'The original. No tricks, no weaknesses.', mods: { might: .1, luck: .1 } },
  { id: 'jelly', name: 'Wobbles', icon: '🍮', weapon: 'clap', cost: 0, tones: ['#dc9be0', '#ad63bd', '#f6cdf3', '#4b245e'], deco: 'bubbles', text: 'Pure gelatin. Hits glide right through.', mods: { dodge: .15, area: .15, armor: -1 } },
  { id: 'stone', name: 'Buns of Granite', icon: '🗿', weapon: 'boulder', cost: 0, w: 1.06, tones: ['#b9bab0', '#85887f', '#dcdcd0', '#3c4140'], deco: 'cracks', text: 'Slow, heavy and extremely hard to offend.', mods: { hp: 50, armor: 3, knock: .4, speed: -.18 } },
  { id: 'balloon', name: 'Hot Air', icon: '🎈', weapon: 'cloud', cost: 0, h: 1.08, tones: ['#ff9d6b', '#db6547', '#ffd0a4', '#722c2a'], deco: 'knot', text: 'Quick and gassy. One pin away from tragedy.', mods: { speed: .25, dash: -.35, hp: -30 } },
  { id: 'cactus', name: 'Prickles', icon: '🌵', weapon: 'pellets', cost: 0, h: 1.05, tones: ['#8ecb6a', '#569a4c', '#c9ec9c', '#234d31'], deco: 'spikes', text: 'Hugs are strongly discouraged.', mods: { thorns: 18, armor: 1, magnet: -.2 } },
  { id: 'frost', name: 'Brrr-tocks', icon: '🧊', weapon: 'bidet', cost: 150, tones: ['#a8e2f5', '#62afd6', '#e9fbff', '#22506f'], deco: 'ice', text: 'Has not been warm since the last ice age.', mods: { chill: .22, dur: .2, speed: -.06 } },
  { id: 'chili', name: 'Ring of Fire', icon: '🌶️', weapon: 'spray', cost: 150, tones: ['#ff7a4a', '#d23d31', '#ffc268', '#651b22'], deco: 'flames', text: 'Ordered the extra hot. Regrets nothing yet.', mods: { burn: .25, might: .1, regen: -.3 } },
  { id: 'robot', name: 'Buttron 3000', icon: '🤖', weapon: 'ducks', cost: 250, w: 1.03, tones: ['#9fb6c9', '#637e97', '#dcebf5', '#23384c'], deco: 'panel', text: 'Fires with cold mechanical efficiency.', mods: { cd: -.18, armor: 1, luck: -.15 } },
  { id: 'gold', name: 'Bootylicious Bullion', icon: '🏆', weapon: 'corn', cost: 250, tones: ['#ffd24f', '#d99a26', '#fff3a9', '#6e4312'], deco: 'sparkle', text: 'Worth its weight. It weighs a lot.', mods: { gold: .75, luck: .3, spawn: .12 } },
  { id: 'zombie', name: 'Rump Roast', icon: '🧟', weapon: 'snake', cost: 350, tones: ['#a7bf84', '#6f8b5e', '#d5e2ad', '#333f33'], deco: 'stitches', text: 'Already died once. Got better.', mods: { revive: 1, leech: 2, hp: -15 } },
  { id: 'peach', name: 'Actual Peach', icon: '🍑', weapon: 'plunger', cost: 350, h: 1.08, w: .96, tones: ['#ffb36b', '#f27c62', '#ffe2a0', '#853a2e'], deco: 'leaf', text: 'Technically a fruit. Heals like one.', mods: { regen: 1.2, xp: .12, might: -.08 } },
  { id: 'bee', name: 'Bumble Bum', icon: '🐝', weapon: 'roll', cost: 450, h: .96, tones: ['#ffd353', '#e09a2c', '#fff0a4', '#3a2a1c'], deco: 'stripes', text: 'Stings first. Asks questions never.', mods: { poison: .25, crit: .1, speed: .1, hp: -20 } },
  { id: 'royal', name: 'Royal Heinie', icon: '👑', weapon: 'rainbow', cost: 550, tones: ['#f3b7a0', '#cb7f86', '#ffe0c6', '#5b2852'], deco: 'crown', text: 'Born to sit on the throne.', mods: { luck: .3, xp: .2, taken: .1 } },
  { id: 'galaxy', name: 'Uranus', icon: '🪐', weapon: 'vortex', cost: 700, tones: ['#6a5cc4', '#3d3489', '#a99bf2', '#191539'], deco: 'stars', text: 'Yes. That is the joke. It has its own gravity.', mods: { magnet: .8, area: .25, cd: .06 } },
];

// Weapons level 1 to 8. `up` is the change at levels 2..8. `with` is the passive that lets a
// level 8 weapon evolve from a chest; `evo` overrides the finished stats.
export const WEAPONS = [
  { id: 'lob', name: 'Poop Lob', icon: '💩', text: 'Throws poop at the nearest enemy.', dmg: 14, cd: .85, n: 1, area: 1, pierce: 1, up: [{ dmg: 4 }, { n: 1 }, { cd: -.1 }, { dmg: 6, pierce: 1 }, { n: 1 }, { cd: -.12 }, { dmg: 8, n: 1 }], with: 'fiber', evo: { name: 'Log Jam', icon: '🪵', text: 'Enormous logs roll through everything.', dmg: 62, cd: .55, n: 4, area: 1.9, pierce: 12 } },
  { id: 'cloud', name: 'Fart Cloud', icon: '💨', text: 'A stench that hurts anyone too close.', dmg: 5, cd: .42, n: 1, area: 1, pierce: 0, up: [{ area: .15 }, { dmg: 2 }, { area: .15 }, { dmg: 2, cd: -.04 }, { area: .2 }, { dmg: 3 }, { dmg: 3, area: .2 }], with: 'beans', evo: { name: 'Silent But Deadly', icon: '☠️', text: 'Huge, invisible to the nose, poisons everything.', dmg: 27, cd: .3, n: 1, area: 2.35, pierce: 0, poison: .5 } },
  { id: 'pellets', name: 'Pellet Scatter', icon: '🟤', text: 'A shotgun blast at whoever is closest.', dmg: 9, cd: 1.15, n: 5, area: 1, pierce: 1, up: [{ n: 1 }, { dmg: 3 }, { n: 2 }, { cd: -.15 }, { dmg: 3, pierce: 1 }, { n: 2 }, { dmg: 5, cd: -.1 }], with: 'prune', evo: { name: 'Buckshot Bowels', icon: '💥', text: 'Pellets in every direction at once.', dmg: 27, cd: .6, n: 20, area: 1.2, pierce: 3 } },
  { id: 'snake', name: 'Snake Coil', icon: '🐍', text: 'Stool segments circle you like a moat.', dmg: 10, cd: .5, n: 3, area: 1, pierce: 0, up: [{ n: 1 }, { dmg: 4 }, { area: .15 }, { n: 1 }, { dmg: 5 }, { n: 1, area: .1 }, { dmg: 7, n: 1 }], with: 'yogurt', evo: { name: 'Ouroborhoid', icon: '♾️', text: 'Two counter-rotating rings, no gaps.', dmg: 44, cd: .35, n: 18, area: 1.4, pierce: 0 } },
  { id: 'spray', name: 'Liquid Disaster', icon: '💦', text: 'Drops foul puddles under enemies.', dmg: 7, cd: 2.4, n: 1, area: 1, pierce: 0, up: [{ n: 1 }, { dmg: 3 }, { area: .2 }, { n: 1 }, { dmg: 4, cd: -.3 }, { area: .2 }, { n: 1, dmg: 5 }], with: 'digestion', evo: { name: 'The Brown Tide', icon: '🌊', text: 'The floor belongs to you now. Puddles slow too.', dmg: 33, cd: 1.25, n: 5, area: 1.9, pierce: 0, chill: .4 } },
  { id: 'corn', name: 'Corn Mines', icon: '🌽', text: 'Leaves kernels that pop when stepped on.', dmg: 24, cd: 1.9, n: 1, area: 1, pierce: 0, up: [{ dmg: 8 }, { n: 1 }, { area: .2 }, { cd: -.3 }, { n: 1, dmg: 8 }, { area: .2 }, { n: 1, dmg: 14 }], with: 'gold', evo: { name: 'Popcorn Apocalypse', icon: '🍿', text: 'Extra butter. Extra casualties.', dmg: 105, cd: 1, n: 5, area: 1.9, pierce: 0 } },
  { id: 'clap', name: 'Cheek Clap', icon: '👏', text: 'A shockwave that knocks everything back.', dmg: 16, cd: 2.4, n: 1, area: 1, pierce: 0, up: [{ dmg: 6 }, { area: .15 }, { cd: -.3 }, { dmg: 8 }, { area: .2 }, { cd: -.3 }, { dmg: 12, area: .15 }], with: 'cheeks', evo: { name: 'Thunder Clap', icon: '⚡', text: 'Alerts the guards. Stuns the guards.', dmg: 92, cd: 1.1, n: 1, area: 2.1, pierce: 0, stun: .45 } },
  { id: 'rainbow', name: 'Unicorn Spark', icon: '🌈', text: 'Colorful bolts jump between enemies.', dmg: 13, cd: 1.4, n: 3, area: 1, pierce: 0, up: [{ n: 1 }, { dmg: 5 }, { cd: -.15 }, { n: 1 }, { dmg: 6 }, { n: 2 }, { dmg: 8, cd: -.2 }], with: 'reader', evo: { name: 'Double Rainbow', icon: '🦄', text: 'What does it mean? It means two storms.', dmg: 52, cd: .65, n: 13, area: 1.4, pierce: 0 } },
  { id: 'boulder', name: 'Hard Stool', icon: '🪨', text: 'A dense boulder that bounces off enemies.', dmg: 24, cd: 2, n: 1, area: 1, pierce: 4, up: [{ dmg: 8 }, { pierce: 2 }, { n: 1 }, { dmg: 10 }, { cd: -.3, pierce: 2 }, { area: .25 }, { n: 1, dmg: 14 }], with: 'steel', evo: { name: 'Meteor Movement', icon: '☄️', text: 'Falls from above and leaves a crater.', dmg: 135, cd: 1, n: 4, area: 2.1, pierce: 9 } },
  { id: 'roll', name: 'Loo Roll Boomerang', icon: '🧻', text: 'Two-ply justice that comes back.', dmg: 12, cd: 1.5, n: 1, area: 1, pierce: 99, up: [{ dmg: 4 }, { n: 1 }, { area: .2 }, { dmg: 5, cd: -.2 }, { n: 1 }, { area: .2 }, { n: 1, dmg: 7 }], with: 'shoes', evo: { name: 'Quilted Ultra', icon: '🌀', text: 'Four-ply. Absorbs whole crowds.', dmg: 48, cd: .75, n: 6, area: 1.9, pierce: 99 } },
  { id: 'plunger', name: 'Homing Plunger', icon: '🪠', text: 'Hunts one target, then the next.', dmg: 19, cd: 1.3, n: 1, area: 1, pierce: 1, up: [{ dmg: 6 }, { n: 1 }, { cd: -.15 }, { pierce: 1 }, { n: 1 }, { dmg: 9 }, { n: 1, cd: -.2 }], with: 'magnet', evo: { name: 'Royal Flush', icon: '🃏', text: 'Golden plungers explode on impact.', dmg: 78, cd: .65, n: 5, area: 1.4, pierce: 3 } },
  { id: 'bidet', name: 'Bidet Beam', icon: '🚿', text: 'A sweeping jet of refreshing violence.', dmg: 6, cd: .16, n: 1, area: 1, pierce: 0, up: [{ dmg: 2 }, { area: .2 }, { dmg: 2 }, { n: 1 }, { dmg: 3 }, { area: .25 }, { dmg: 4, n: 1 }], with: 'coffee', evo: { name: 'Pressure Washer', icon: '🌪️', text: 'Five beams. Maximum hygiene.', dmg: 27, cd: .12, n: 5, area: 1.7, pierce: 0 } },
  { id: 'ducks', name: 'Duck Squad', icon: '🦆', text: 'Loyal rubber ducks that shoot bubbles.', dmg: 8, cd: .8, n: 1, area: 1, pierce: 1, up: [{ n: 1 }, { dmg: 3 }, { cd: -.1 }, { n: 1 }, { dmg: 4 }, { n: 1, pierce: 1 }, { dmg: 5, cd: -.12 }], with: 'tacos', evo: { name: 'Duck Armada', icon: '🛳️', text: 'Quack quack, bang bang.', dmg: 34, cd: .3, n: 7, area: 1.4, pierce: 3 } },
  { id: 'vortex', name: 'Flush Vortex', icon: '🌀', text: 'Opens a whirlpool that sucks enemies in.', dmg: 8, cd: 4.2, n: 1, area: 1, pierce: 0, up: [{ dmg: 3 }, { area: .2 }, { cd: -.5 }, { dmg: 4 }, { n: 1 }, { area: .25, dmg: 4 }, { cd: -.7, dmg: 5 }], with: 'powder', evo: { name: 'Event Horizon', icon: '🕳️', text: 'Nothing escapes. Not even the smell.', dmg: 42, cd: 2.4, n: 3, area: 1.9, pierce: 0 } },
];

// Passives, five levels each. mods apply per level.
export const PASSIVES = [
  { id: 'fiber', name: 'High-Fiber Diet', icon: '🥦', mods: { might: .1 } },
  { id: 'beans', name: 'Can of Beans', icon: '🫘', mods: { area: .1 } },
  { id: 'prune', name: 'Prune Juice', icon: '🧃', mods: { proj: .12, pierce: .4 } },
  { id: 'yogurt', name: 'Probiotic Yogurt', icon: '🥛', mods: { regen: .4 } },
  { id: 'digestion', name: 'Slow Digestion', icon: '🐌', mods: { dur: .14 } },
  { id: 'gold', name: 'Gold-Leaf Burger', icon: '🍔', mods: { gold: .2, luck: .04 } },
  { id: 'cheeks', name: 'Extra Cheeks', icon: '🍑', mods: { hp: 20 } },
  { id: 'reader', name: 'Bathroom Reader', icon: '📖', mods: { xp: .1 } },
  { id: 'steel', name: 'Buns of Steel', icon: '🛡️', mods: { armor: 1 } },
  { id: 'shoes', name: 'The Runs', icon: '👟', mods: { speed: .08 } },
  { id: 'magnet', name: 'Suction Cup', icon: '🧲', mods: { magnet: .3 } },
  { id: 'coffee', name: 'Morning Coffee', icon: '☕', mods: { cd: -.07 } },
  { id: 'tacos', name: 'Taco Tuesday', icon: '🌮', mods: { amount: .4 } },
  { id: 'powder', name: 'Baby Powder', icon: '🧴', mods: { crit: .06, critDmg: .1 } },
  { id: 'sauce', name: 'Ghost Pepper Sauce', icon: '🌶️', mods: { burn: .08 } },
  { id: 'mint', name: 'Menthol Wipes', icon: '❄️', mods: { chill: .07 } },
  { id: 'cheese', name: 'Blue Cheese', icon: '🧀', mods: { poison: .08 } },
  { id: 'undies', name: 'Lucky Undies', icon: '🩲', mods: { luck: .15 } },
  { id: 'spandex', name: 'Spandex', icon: '🤸', mods: { dodge: .05, dash: -.06 } },
  { id: 'tack', name: 'Thumbtacks', icon: '📌', mods: { thorns: 9 } },
];

// Dubious deals: permanent for the run, always one thing you want and one you do not.
export const DEALS = [
  { id: 'glass', name: 'Glass Cheeks', icon: '🔍', mods: { might: .6, hp: -40 } },
  { id: 'fridge', name: 'Midnight Fridge Raid', icon: '🧊', mods: { hp: 70, speed: -.1 } },
  { id: 'espresso', name: 'Nine Espressos', icon: '☕', mods: { cd: -.22, taken: .18 } },
  { id: 'gasstation', name: 'Gas Station Sushi', icon: '🍣', mods: { poison: .3, regen: -.6 } },
  { id: 'crowd', name: 'Free Restroom Sign', icon: '🪧', mods: { spawn: .35, xp: .4 } },
  { id: 'giant', name: 'Doctor-Approved BBL', icon: '🎈', mods: { area: .35, size: .3 } },
  { id: 'tiny', name: 'Shrunk in the Wash', icon: '🧺', mods: { size: -.3, dodge: .1, area: -.15 } },
  { id: 'loan', name: 'Loan Shark', icon: '🦈', mods: { gold: 1, foeHp: .18 } },
  { id: 'greased', name: 'Fully Greased', icon: '🧈', mods: { speed: .22, knock: -.5, armor: -1 } },
  { id: 'cement', name: 'Cement Smoothie', icon: '🧱', mods: { armor: 4, dash: .5 } },
  { id: 'curry', name: 'Vindaloo Challenge', icon: '🍛', mods: { burn: .35, hp: -25 } },
  { id: 'icebath', name: 'Ice Bath', icon: '🛁', mods: { chill: .3, cd: .1 } },
  { id: 'extra', name: 'Second Helping', icon: '🍽️', mods: { amount: 2, might: -.22 } },
  { id: 'sniper', name: 'Tunnel Vision', icon: '🎯', mods: { crit: .25, area: -.18 } },
  { id: 'gambler', name: 'Never Trust a Fart', icon: '🎲', mods: { critDmg: 1.2, taken: .15 } },
  { id: 'vampire', name: 'Hemorrhoid Donut', icon: '🍩', mods: { leech: 5, regen: -.5 } },
  { id: 'bomb', name: 'Explosive Diarrhea', icon: '💣', mods: { boom: .2, dodge: -.05, hp: -15 } },
  { id: 'martyr', name: 'Angry Hemorrhoid', icon: '😡', mods: { rage: .9, hp: -20 } },
  { id: 'hedgehog', name: 'Sat on a Hedgehog', icon: '🦔', mods: { thorns: 60, speed: -.07 } },
  { id: 'cat', name: 'Cat Butt', icon: '🐈', mods: { revive: 1, hp: -30 } },
  { id: 'clover', name: 'Four-Leaf Wipe', icon: '🍀', mods: { luck: .6, might: -.1 } },
  { id: 'slowmo', name: 'Everyone Is Constipated', icon: '⏳', mods: { foeSpeed: -.15, foeHp: .15 } },
  { id: 'thin', name: 'Single-Ply Skin', icon: '📄', mods: { dodge: .22, armor: -3 } },
  { id: 'hoarder', name: 'Toilet Paper Hoarder', icon: '🧻', mods: { magnet: 1.2, speed: -.06 } },
  { id: 'spear', name: 'Straight Through You', icon: '🍢', mods: { pierce: 3, proj: -.15 } },
  { id: 'marathon', name: 'Chafing Marathon', icon: '🏃', mods: { speed: .3, regen: -.4, hp: -10 } },
  { id: 'taser', name: 'Electric Bidet', icon: '🔌', mods: { stun: .14, taken: .1 } },
  { id: 'long', name: 'Lingering Stench', icon: '🦨', mods: { dur: .6, spawn: .15 } },
  { id: 'diet', name: 'Juice Cleanse', icon: '🥤', mods: { cd: -.15, speed: .1, hp: -35 } },
  { id: 'ego', name: 'Main Character Energy', icon: '💅', mods: { might: .3, xp: .2, foeHp: .2, foeSpeed: .08 } },
  { id: 'sumo', name: 'Sumo Season', icon: '🍚', mods: { hp: 50, knock: 1, size: .25 } },
  { id: 'monk', name: 'Vow of Silence', icon: '🤫', mods: { taken: -.2, might: -.15 } },
];

// Timed buffs from glowing pickups. `now` fires an instant effect.
export const BOOSTS = [
  { id: 'sugar', name: 'Sugar Rush', icon: '🍭', time: 12, mods: { speed: .4 } },
  { id: 'throne', name: 'Golden Throne', icon: '🚽', time: 7, text: 'Invincible', mods: { taken: -10 } },
  { id: 'frenzy', name: 'Bowel Frenzy', icon: '🔥', time: 10, mods: { cd: -.4 } },
  { id: 'swole', name: 'Protein Shake', icon: '💪', time: 12, mods: { might: .7 } },
  { id: 'brain', name: 'Shower Thoughts', icon: '🧠', time: 18, mods: { xp: 1 } },
  { id: 'lens', name: 'Eagle Eye', icon: '👁️', time: 12, mods: { crit: .5 } },
  { id: 'bloat', name: 'Big Bloat', icon: '🫧', time: 12, mods: { area: .5 } },
  { id: 'salve', name: 'Soothing Balm', icon: '🧴', time: 12, mods: { regen: 5 } },
  { id: 'party', name: 'Party Foul', icon: '🎉', time: 10, mods: { amount: 2 } },
  { id: 'jackpot', name: 'Couch Coins', icon: '🪙', time: 20, mods: { gold: 2 } },
  { id: 'suck', name: 'Mega Suction', icon: '🧲', time: 0, text: 'Pulls in every pickup', mods: {}, now: 'vacuum' },
  { id: 'flush', name: 'Emergency Flush', icon: '🌊', time: 0, text: 'Blasts everything nearby', mods: {}, now: 'flush' },
  { id: 'freeze', name: 'Cold Seat', icon: '🥶', time: 0, text: 'Freezes everything nearby', mods: {}, now: 'freeze' },
];

// Timed debuffs inflicted by enemies. Same rules as boosts, just rude.
export const AILMENTS = [
  { id: 'clogged', name: 'Clogged', icon: '🚫', time: 5, mods: { cd: .5 } },
  { id: 'soaked', name: 'Soggy', icon: '💧', time: 4, mods: { speed: -.3 } },
  { id: 'chafed', name: 'Chafed', icon: '🥵', time: 6, mods: { taken: .35 } },
  { id: 'dizzy', name: 'Dizzy', icon: '😵', time: 4, flag: 'dizzy', text: 'Steering wobbles', mods: {} },
  { id: 'slippery', name: 'Soaped Up', icon: '🧼', time: 5, flag: 'slip', text: 'No brakes', mods: {} },
  { id: 'cramps', name: 'Cramps', icon: '😖', time: 6, mods: { might: -.35 } },
  { id: 'itchy', name: 'Itchy', icon: '🐜', time: 6, mods: { regen: -2.5 } },
  { id: 'shrunk', name: 'Shy Bladder', icon: '🫣', time: 6, mods: { area: -.35 } },
  { id: 'butter', name: 'Stage Fright', icon: '🎤', time: 6, mods: { proj: -.4, crit: -.3 } },
  { id: 'blocked', name: 'Stuck Seat', icon: '⛓️', time: 5, flag: 'nodash', text: 'Dash disabled', mods: {} },
];

// from = minute they first appear. ail = ailment inflicted on touch (or by their shot).
export const ENEMIES = [
  { id: 'germ', name: 'Germ', hp: 13, dmg: 7, speed: 62, r: 15, xp: 1, ai: 'chase', color: '#7ccf5a', from: 0 },
  { id: 'fly', name: 'Bathroom Fly', hp: 8, dmg: 5, speed: 112, r: 11, xp: 1, ai: 'weave', color: '#55607a', from: .7 },
  { id: 'soap', name: 'Loose Soap', hp: 22, dmg: 9, speed: 74, r: 17, xp: 2, ai: 'slide', color: '#f3a6c8', from: 1.5, ail: 'slippery' },
  { id: 'sponge', name: 'Used Sponge', hp: 46, dmg: 11, speed: 47, r: 21, xp: 3, ai: 'chase', color: '#f3cd4b', from: 2.3, ail: 'soaked' },
  { id: 'spritz', name: 'Trigger Spritzer', hp: 26, dmg: 10, speed: 56, r: 18, xp: 3, ai: 'shoot', color: '#58b7e8', from: 3, ail: 'chafed' },
  { id: 'brush', name: 'Angry Brush', hp: 40, dmg: 14, speed: 60, r: 18, xp: 3, ai: 'charge', color: '#e9eef2', from: 4, ail: 'itchy' },
  { id: 'glove', name: 'Rubber Glove', hp: 55, dmg: 13, speed: 80, r: 19, xp: 4, ai: 'chase', color: '#ffb02e', from: 5, ail: 'cramps' },
  { id: 'blob', name: 'Bleach Blob', hp: 70, dmg: 12, speed: 50, r: 25, xp: 4, ai: 'split', color: '#c7f1ea', from: 5.8, ail: 'dizzy' },
  { id: 'roomba', name: 'Rogue Vacuum', hp: 95, dmg: 16, speed: 72, r: 22, xp: 5, ai: 'charge', color: '#4a5568', from: 7, ail: 'blocked' },
  { id: 'mask', name: 'Hygiene Officer', hp: 75, dmg: 14, speed: 62, r: 20, xp: 5, ai: 'shoot', color: '#9ad7c4', from: 8, ail: 'clogged' },
  { id: 'mop', name: 'Haunted Mop', hp: 150, dmg: 18, speed: 58, r: 24, xp: 7, ai: 'weave', color: '#b99ee0', from: 9, ail: 'shrunk' },
  { id: 'tank', name: 'Armored Bin', hp: 260, dmg: 22, speed: 40, r: 28, xp: 10, ai: 'chase', color: '#6b8a75', from: 10, ail: 'butter' },
];
export const BOSSES = [
  { id: 'janitor', name: 'The Night Janitor', hp: 1500, dmg: 18, speed: 58, r: 48, xp: 60, color: '#4f7fc0', at: 180, moves: ['charge', 'ring'], ail: 'soaked' },
  { id: 'inspector', name: 'The Health Inspector', hp: 4800, dmg: 20, speed: 62, r: 48, xp: 120, color: '#e4e6ea', at: 360, moves: ['aimed', 'summon', 'ring'], ail: 'clogged' },
  { id: 'plumber', name: 'The Rogue Plumber', hp: 12500, dmg: 24, speed: 68, r: 54, xp: 200, color: '#d8604c', at: 540, moves: ['charge', 'aimed', 'charge', 'summon'], ail: 'blocked' },
  { id: 'throne', name: 'The Porcelain God', hp: 27000, dmg: 28, speed: 60, r: 72, xp: 400, color: '#f2f3ea', at: 720, moves: ['ring', 'summon', 'aimed', 'charge', 'spiral'], ail: 'dizzy' },
];

export const STAGES = [
  { id: 'lab', name: 'Sanitation Lab', icon: '🧪', text: 'Clean tile, dirty fight. A fair start.', mods: {}, floor: ['#6fc3c9', '#63b6bf'], line: '#4a9aa8', accent: '#d8f978' },
  { id: 'office', name: 'Executive Washroom', icon: '💼', text: 'Rich pickings, tougher staff.', mods: { gold: .4, foeHp: .15, foeSpeed: .05 }, floor: ['#c9b48b', '#bda67b'], line: '#9b845c', accent: '#ffe28a' },
  { id: 'space', name: 'Orbital Lavatory', icon: '🚀', text: 'Low gravity: you drift, and so do they.', mods: { xp: .15, knock: .8, spawn: .15 }, slip: true, floor: ['#55708a', '#4b647d'], line: '#39506a', accent: '#7ae9df' },
];

// Permanent upgrades bought with coins between runs.
export const PERMS = [
  { id: 'might', name: 'Glute Day', icon: '🏋️', max: 5, cost: 60, mods: { might: .06 } },
  { id: 'hp', name: 'Thicker Skin', icon: '❤️', max: 5, cost: 50, mods: { hp: 10 } },
  { id: 'armor', name: 'Lined Underwear', icon: '🩳', max: 3, cost: 120, mods: { armor: 1 } },
  { id: 'regen', name: 'Aloe Subscription', icon: '🌿', max: 4, cost: 90, mods: { regen: .2 } },
  { id: 'speed', name: 'Emergency Sprint', icon: '💨', max: 4, cost: 70, mods: { speed: .04 } },
  { id: 'cd', name: 'Regular Schedule', icon: '⏰', max: 4, cost: 110, mods: { cd: -.03 } },
  { id: 'luck', name: 'Lucky Seat', icon: '🍀', max: 4, cost: 70, mods: { luck: .1 } },
  { id: 'xp', name: 'Night Classes', icon: '🎓', max: 4, cost: 90, mods: { xp: .05 } },
  { id: 'gold', name: 'Tip Jar', icon: '💰', max: 5, cost: 60, mods: { gold: .12 } },
  { id: 'magnet', name: 'Static Cling', icon: '🧲', max: 3, cost: 60, mods: { magnet: .2 } },
  { id: 'revive', name: 'Spare Underwear', icon: '👼', max: 1, cost: 500, mods: { revive: 1 } },
  { id: 'reroll', name: 'Indecision', icon: '🎲', max: 4, cost: 80, text: '+1 reroll per run', mods: {} },
];
export const MAX_HEAT = 5, SLOTS = 6, RUN_LENGTH = 720;
/** Stink level: optional difficulty, repaid in coins. */
export const heatMods = h => ({ foeHp: h * .2, foeSpeed: h * .04, spawn: h * .12, gold: h * .3 });
export const byId = (list, id) => list.find(x => x.id === id);
