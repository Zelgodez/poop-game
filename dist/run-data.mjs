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
  thorns: ['thorns damage', 'flat', 1], leech: ['health per 10 kills', 'flat', 1], mend: ['healing', 'pct', 1], knock: ['knockback', 'pct', 1],
  burn: ['burn chance', 'pct', 1], chill: ['chill chance', 'pct', 1], poison: ['poison chance', 'pct', 1],
  stun: ['stun chance', 'pct', 1], boom: ['chance enemies explode', 'pct', 1], taken: ['damage taken', 'pct', -1],
  dash: ['dash cooldown', 'pct', -1], revive: ['revives', 'flat', 1], size: ['body size', 'pct', -1],
  foeHp: ['enemy health', 'pct', -1], foeSpeed: ['enemy speed', 'pct', -1], spawn: ['enemy numbers', 'pct', -1],
  rage: ['damage while badly hurt', 'pct', 1],
  grace: ['safety after a hit', 'pct', 1], charge: ['super recharge', 'pct', 1], pull: ['pickup speed', 'pct', 1], reach: ['dash distance', 'pct', 1],
  ails: ['debuff duration', 'pct', -1], buffs: ['buff duration', 'pct', 1], twice: ['chance of double coins', 'pct', 1],
};
/** Colour groups for upgrades and pickups. An upgrade belongs to the group of its first helpful stat. */
export const TYPES = {
  weapon: { name: 'Weapon', color: '#ff9a3d' },
  damage: { name: 'Damage', color: '#ff5c6c', stats: ['might', 'crit', 'critDmg', 'rage', 'thorns', 'area', 'cd', 'proj', 'dur', 'amount', 'pierce', 'knock'] },
  health: { name: 'Health', color: '#6fe05a', stats: ['hp', 'regen', 'leech', 'revive', 'mend', 'grace'] },
  defense: { name: 'Defense', color: '#56a8ff', stats: ['armor', 'dodge', 'taken', 'size', 'foeHp', 'foeSpeed', 'spawn', 'ails'] },
  speed: { name: 'Speed', color: '#ff8fd6', stats: ['speed', 'dash', 'reach'] },
  loot: { name: 'Loot', color: '#ffd23f', stats: ['gold', 'luck', 'xp', 'magnet', 'pull', 'twice'] },
  effect: { name: 'Effect', color: '#b98aff', stats: ['burn', 'chill', 'poison', 'stun', 'boom', 'charge', 'buffs'] },
};
export function typeOf(mods) {
  const good = Object.entries(mods).find(([k, v]) => v * STATS[k][2] > 0); return good ? Object.keys(TYPES).find(t => TYPES[t].stats?.includes(good[0])) : 'effect';
}
export const BASE = { hp: 100, regen: 0, armor: 0, speed: 1, might: 1, area: 1, cd: 1, proj: 1, dur: 1, amount: 0, pierce: 0, magnet: 1, luck: 1, xp: 1, gold: 1, crit: .05, critDmg: 2, dodge: 0, thorns: 0, leech: 0, mend: 1, knock: 1, burn: 0, chill: 0, poison: 0, stun: 0, boom: 0, taken: 1, dash: 1, revive: 0, size: 1, foeHp: 1, foeSpeed: 1, spawn: 1, rage: 0, grace: 1, charge: 1, pull: 1, reach: 1, ails: 1, buffs: 1, twice: 0 };
/** Describe a modifier set as [{text, good}], so descriptions can never disagree with the numbers. */
export function describe(mods, times = 1) {
  return Object.entries(mods).map(([k, v]) => {
    const [label, format, dir] = STATS[k], n = v * times;
    if (k === 'taken' && n <= -1) return { text: 'Invincible', good: true };
    const num = format === 'pct' ? Math.round(n * 100) + '%' : String(Math.round(n * 100) / 100);
    return { text: `${n > 0 ? '+' : ''}${num} ${label}`, good: n * dir > 0 };
  });
}

// Playable butts. tones = [base, shade, light, ink]; w/h stretch the shared silhouette;
// deco picks the costume drawn in run-view.mjs. cost 0 means unlocked from the start.
// proof: what a butt shrugs off: floors, stage bursts and ailments. half: floors that only do half damage.
export const BUTTS = [
  { id: 'classic', name: 'Classic', icon: 'butt:classic', sup: { name: 'The Big One', icon: 'log', text: 'A colossal log rolls out and flattens everything in its way.' }, move: 'run', weapon: 'lob', cost: 0, tones: ['#ffad8c', '#e67a6c', '#ffd2b0', '#7a2f3b'], mods: { might: .1, hp: 15, luck: .1 } },
  { id: 'jelly', name: 'Wobbles', icon: 'butt:jelly', sup: { name: 'Jelly Quake', icon: 'bubbles', text: 'Six bounces, each one shaking a wider circle.' }, move: 'bounce', weapon: 'clap', cost: 0, tones: ['#dc9be0', '#ad63bd', '#f6cdf3', '#4b245e'], deco: 'bubbles', mods: { dodge: .15, area: .15, armor: -1 }, proof: { floors: ['syrup'], ails: ['sticky'] } },
  { id: 'stone', name: 'Buns of Granite', icon: 'butt:stone', sup: { name: 'Landslide', icon: 'rock', text: 'Boulders rain down for three seconds.' }, move: 'stomp', weapon: 'boulder', cost: 0, w: 1.06, tones: ['#b9bab0', '#85887f', '#dcdcd0', '#3c4140'], deco: 'cracks', mods: { hp: 50, armor: 3, knock: .4, speed: -.18 }, proof: { floors: ['lava'], ails: ['chafed'] } },
  { id: 'balloon', name: 'Hot Air', icon: 'butt:balloon', sup: { name: 'Let It Rip', icon: 'balloon', text: 'Deflates and rockets around the room. Steer if you can.' }, move: 'float', weapon: 'cloud', cost: 0, h: 1.08, tones: ['#ff9d6b', '#db6547', '#ffd0a4', '#722c2a'], deco: 'knot', mods: { speed: .25, dash: -.35, dodge: .1, area: .15 } },
  { id: 'cactus', name: 'Prickles', icon: 'butt:cactus', sup: { name: 'Needle Storm', icon: 'hedgehog', text: 'Fires every spike it owns, three times.' }, move: 'roll', weapon: 'pellets', cost: 0, h: 1.05, tones: ['#8ecb6a', '#569a4c', '#c9ec9c', '#234d31'], deco: 'spikes', mods: { thorns: 18, armor: 1, magnet: -.2 }, proof: { ails: ['itchy', 'chafed'] } },
  { id: 'frost', name: 'Brrr-tocks', icon: 'butt:frost', sup: { name: 'Flash Freeze', icon: 'ice', text: 'Freezes everything in sight, then shatters it.' }, move: 'skate', weapon: 'bidet', cost: 150, tones: ['#a8e2f5', '#62afd6', '#e9fbff', '#22506f'], deco: 'ice', mods: { chill: .22, dur: .2, armor: 1, hp: 15, speed: -.06 }, proof: { floors: ['ice'], ails: ['cold'] } },
  { id: 'chili', name: 'Ring of Fire', icon: 'butt:chili', sup: { name: 'Eruption', icon: 'volcano', text: 'Spits fire in every direction for four seconds.' }, move: 'panic', weapon: 'spray', cost: 150, tones: ['#ff7a4a', '#d23d31', '#ffc268', '#651b22'], deco: 'flames', mods: { burn: .25, might: .1, regen: -.3 }, proof: { floors: ['lava'], bursts: ['fire'], ails: ['feverish'] } },
  { id: 'robot', name: 'Buttron 3000', icon: 'butt:robot', sup: { name: 'Butt Laser 3000', icon: 'bolt', text: 'One enormous beam. It follows where you face.' }, move: 'march', weapon: 'ducks', cost: 250, w: 1.03, tones: ['#9fb6c9', '#637e97', '#dcebf5', '#23384c'], deco: 'panel', mods: { cd: -.18, armor: 1, luck: -.15 }, proof: { ails: ['smelly', 'feverish', 'itchy'] } },
  { id: 'gold', name: 'Bootylicious Bullion', icon: 'butt:gold', sup: { name: 'Make It Rain', icon: 'moneybag', text: "Coins fall on everybody's head. Keep the change." }, move: 'waddle', weapon: 'corn', cost: 250, tones: ['#ffd24f', '#d99a26', '#fff3a9', '#6e4312'], deco: 'sparkle', mods: { gold: .75, luck: .3, spawn: .12 }, proof: { ails: ['broke'] } },
  { id: 'zombie', name: 'Rump Roast', icon: 'butt:zombie', sup: { name: 'Rise and Shine', icon: 'web', text: 'Twelve undead butts climb out and fight for you.' }, move: 'lurch', weapon: 'snake', cost: 350, tones: ['#a7bf84', '#6f8b5e', '#d5e2ad', '#333f33'], deco: 'stitches', mods: { revive: 1, leech: 2, hp: -15 }, proof: { ails: ['smelly', 'spooked'] } },
  { id: 'peach', name: 'Actual Peach', icon: 'butt:peach', sup: { name: 'Peach Season', icon: 'leaf', text: 'Roots grab everything nearby while you heal.' }, move: 'stroll', weapon: 'plunger', cost: 350, h: 1.08, w: .96, tones: ['#ffb36b', '#f27c62', '#ffe2a0', '#853a2e'], deco: 'leaf', mods: { regen: 1.2, xp: .12, might: -.08 } },
  { id: 'bee', name: 'Bumble Bum', icon: 'butt:bee', sup: { name: 'The Hive', icon: 'mosquito', text: 'Twenty-two angry friends.' }, move: 'buzz', weapon: 'roll', cost: 450, h: .96, tones: ['#ffd353', '#e09a2c', '#fff0a4', '#3a2a1c'], deco: 'stripes', mods: { poison: .25, crit: .1, speed: .1, hp: -20 }, proof: { ails: ['sticky'] } },
  { id: 'royal', name: 'Royal Heinie', icon: 'butt:royal', sup: { name: 'Royal Guard', icon: 'medal', text: 'Everyone kneels. Then the guards march through.' }, move: 'strut', weapon: 'rainbow', cost: 550, tones: ['#f3b7a0', '#cb7f86', '#ffe0c6', '#5b2852'], deco: 'crown', mods: { luck: .3, xp: .2, taken: .1 }, proof: { floors: ['mud'], ails: ['shrunk'] } },
  { id: 'galaxy', name: 'Uranus', icon: 'butt:galaxy', sup: { name: 'Black Hole', icon: 'hole', text: 'Pulls the whole room in, then collapses.' }, move: 'warp', weapon: 'vortex', cost: 700, tones: ['#6a5cc4', '#3d3489', '#a99bf2', '#191539'], deco: 'stars', mods: { magnet: .8, area: .25, hp: 30, armor: 1 }, proof: { bursts: ['meteor'], ails: ['dizzy'] } },
  { id: 'cow', name: 'Holy Cow', icon: 'butt:cow', sup: { name: 'Stampede', icon: 'bell', text: 'Fourteen cows. One direction.' }, move: 'stampede', weapon: 'bubble', cost: 0, w: 1.04, tones: ['#fbf6ee', '#cfc4bd', '#ffffff', '#3b3038'], deco: 'spots', mods: { hp: 35, regen: .4, cd: .08 }, proof: { floors: ['milk', 'mud'] } },
  { id: 'pumpkin', name: 'Jack-o-Rear', icon: 'butt:pumpkin', sup: { name: 'Trick or Treat', icon: 'candy', text: 'Turns weaker enemies into candy and scares the rest.' }, move: 'leap', weapon: 'swarm', cost: 300, h: 1.02, tones: ['#ff9a3c', '#d86a22', '#ffc877', '#5c2a14'], deco: 'pumpkin', mods: { luck: .2, stun: .06, speed: -.05 }, proof: { ails: ['spooked'] } },
  { id: 'donut', name: 'Glazed Donut', icon: 'butt:donut', sup: { name: 'Rolling Dough', icon: 'donut', text: 'Five giant donuts spiral outwards.' }, move: 'wheel', weapon: 'soda', cost: 400, tones: ['#ff9ccb', '#d96a9f', '#ffd3e8', '#6b2b4c'], deco: 'sprinkles', mods: { amount: 1, hp: -10, might: -.04 }, proof: { floors: ['grease'], ails: ['sticky'] } },
  { id: 'shark', name: 'Shark Tail', icon: 'butt:shark', sup: { name: 'Feeding Frenzy', icon: 'fangs', text: 'Huge jaws burst from the floor and heal you.' }, move: 'surge', weapon: 'brush', cost: 450, tones: ['#8aa9bd', '#5b7d95', '#dfeaf0', '#22394b'], deco: 'fin', mods: { leech: 3, crit: .1, regen: -.3 }, proof: { floors: ['water'], ails: ['soaked'] } },
  { id: 'skunky', name: 'Le Pew', icon: 'butt:skunky', sup: { name: 'Code Green', icon: 'gas', text: 'A cloud so bad that everything slows down and rots.' }, move: 'tiptoe', weapon: 'skunk', cost: 500, tones: ['#54505f', '#35323f', '#8b8698', '#15131b'], deco: 'skunk', mods: { area: .2, poison: .15, magnet: -.2 }, proof: { ails: ['smelly', 'clogged'] } },
  { id: 'disco', name: 'Disco Inferno', icon: 'butt:disco', sup: { name: 'Saturday Night', icon: 'party', text: 'Everyone has to dance. Every beat hurts them.' }, move: 'dance', weapon: 'laser', cost: 650, tones: ['#c9d3ec', '#8f9cc6', '#ffffff', '#39345c'], deco: 'disco', mods: { cd: -.1, area: .1, dodge: .06, foeSpeed: .06 }, proof: { ails: ['dizzy', 'reversed'] } },
  { id: 'fatass', name: 'Fat Ass', icon: 'butt:fatass', sup: { name: 'Belly Flop', icon: 'meteor', text: 'Goes up. Comes down. Everything else goes up.' }, move: 'sit', weapon: 'clap', cost: 0, w: 1.2, tones: ['#f7a98b', '#d9776a', '#ffd3b8', '#6d2c37'], deco: 'rolls', mods: { hp: 130, armor: 4, magnet: 1.5, size: .45, dash: .5, might: -.1 }, proof: { half: ['lava'], ails: ['shrunk'] } },
  { id: 'lucky', name: 'Lucky Cheeks', line: 'Born with a horseshoe somewhere inconvenient.', icon: 'butt:lucky', sup: { name: 'Jackpot, Baby!', icon: 'jackpots', text: 'A giant slot machine drops in and always pays: coins, lightning and roulette wheels.' }, move: 'dicey', weapon: 'loaded', cost: 750, tones: ['#e8443f', '#a8222f', '#ff9a86', '#4a1020'], deco: 'casino', mods: { luck: .4, gold: .25, crit: .1, hp: -15, might: -.08 }, proof: { ails: ['broke'] } },
  { id: 'twoply', name: 'Two-Ply', line: 'Soft. Absorbent. Emotionally fragile.', icon: 'butt:twoply', sup: { name: 'The Great Unraveling', icon: 'sheet', text: 'Hundreds of sheets wrap up everything nearby, then pull tight.' }, move: 'unroll', weapon: 'wipe', cost: 300, tones: ['#fffdf6', '#d9dfe6', '#ffffff', '#6b7484'], deco: 'rolls2', mods: { area: .25, dur: .2, hp: -20 }, proof: { ails: ['sticky'] } },
  { id: 'polar', name: 'Magnetic Bottom', line: 'Opposites attract. Unfortunately, so does everything else.', icon: 'butt:polar', sup: { name: 'Reverse Polarity', icon: 'magnet', text: 'Hangs enemies and their shots in the air, then flings them all outward.' }, move: 'polarity', weapon: 'poles', cost: 600, tones: ['#e8484a', '#b02a3a', '#ff9a8c', '#3a1a2c'], deco: 'horseshoe', mods: { magnet: 1, knock: .25 }, proof: { ails: ['dizzy'] } },
  { id: 'plunge', name: 'Plunger Buns', line: 'Licensed, bonded and deeply concerned.', icon: 'butt:plunge', sup: { name: 'Emergency Callout', icon: 'plunger', text: 'Four plungers the size of a van land on the worst of it.' }, move: 'suction', weapon: 'drain', cost: 400, tones: ['#d8463c', '#a22a2c', '#ff8a76', '#4a1418'], deco: 'cups', mods: { might: .2, knock: .3, speed: -.15 }, proof: { ails: ['clogged', 'soaked'] } },
  { id: 'flex', name: 'Buns of Steel', line: 'Never skips glute day.', icon: 'butt:flex', sup: { name: 'Leg Day', icon: 'muscle', text: 'Grows enormous. Every step is an earthquake.' }, move: 'pump', weapon: 'squeeze', cost: 450, w: 1.05, tones: ['#c98a62', '#9a5f42', '#eebd94', '#4a2620'], deco: 'muscles', mods: { might: .35, armor: 2, hp: 20, area: -.25, luck: -.15 }, proof: { ails: ['chafed'] } },
  { id: 'ghostly', name: 'Ghost Cheeks', line: 'Gone, but never forgotten. Especially the smell.', icon: 'butt:ghostly', sup: { name: 'The Afterlife', icon: 'spirit', text: 'Possesses the crowd. They turn on each other.' }, move: 'haunt', weapon: 'phantom', cost: 650, tones: ['#8ef0e4', '#4fbcc0', '#d6fffa', '#1f5a68'], deco: 'spectral', crease: ['#6fd3d3', .62], mods: { dodge: .25, speed: .15, hp: -35, armor: -1 }, proof: { ails: ['spooked', 'smelly'] } },
  { id: 'corp', name: 'Corporate Ass', line: 'Promoted well beyond its competence.', icon: 'butt:corp', sup: { name: 'Mass Layoffs', icon: 'pinkslip', text: 'Lets most of the crowd go. The bosses take it personally.' }, move: 'commute', weapon: 'paperwork', cost: 550, tones: ['#4a5672', '#333c54', '#7484a6', '#171c2c'], deco: 'suit', mods: { xp: .35, gold: .3, might: -.15, speed: -.1 }, proof: { ails: ['broke', 'shrunk'] } },
  { id: 'octo', name: 'Octobutt', line: 'Eight arms. Two cheeks. Zero boundaries.', icon: 'butt:octo', sup: { name: 'Eight-Way Wipe', icon: 'tentacle', text: 'All eight arms sweep the room into a pile and slam it.' }, move: 'crawl', weapon: 'tentacle', cost: 800, tones: ['#a566c8', '#74409a', '#d9a4ee', '#321848'], deco: 'suckers', mods: { area: .3, dur: .2 }, proof: { floors: ['water'], ails: ['soaked', 'clogged'] } },
  { id: 'butter', name: 'Butter Buns', line: 'Everything is better with butter.', icon: 'butt:butter', sup: { name: 'Complete Meltdown', icon: 'butter', text: 'Melts into a boiling golden lake that follows it around.' }, move: 'slide', weapon: 'greasetrap', cost: 350, tones: ['#ffe07a', '#eab544', '#fff6c4', '#7a5216'], deco: 'pats', mods: { speed: .3, dodge: .15, armor: -1 }, proof: { floors: ['grease', 'milk'], ails: ['sticky'] } },
  { id: 'tumble', name: 'Tumblebum', line: 'Blowing into town with absolutely nothing to lose.', icon: 'butt:tumble', sup: { name: 'Gone With the Wind', icon: 'tornado', text: 'Six dust storms roll out and take everybody with them.' }, move: 'tumble', weapon: 'dustdevil', cost: 500, tones: ['#c79a5c', '#94683a', '#ecc98c', '#4a3018'], deco: 'weeds', mods: { speed: .35, knock: .4, hp: -20 }, proof: { ails: ['itchy'] } },
  { id: 'glitch', name: 'Glitch Ass', line: 'An unexpected error has occurred in the rear.', icon: 'butt:glitch', sup: { name: 'System Restore', icon: 'undo', text: 'Puts you and your health back where they were five seconds ago. Everything else stays dead.' }, move: 'stutter', weapon: 'packet', cost: 900, tones: ['#ff9ad0', '#c65aa8', '#ffd6ee', '#3a1450'], deco: 'corrupt', mods: { cd: -.2, crit: .2, hp: -20 }, proof: { ails: ['reversed', 'dizzy'] } },
  { id: 'diamond', name: 'Diamond Derriere', line: 'Formed under immense pressure.', icon: 'butt:diamond', sup: { name: 'Pressure Makes Diamonds', icon: 'diamond', text: 'Crushes everything inward, then bursts into a storm of shards.' }, move: 'facet', weapon: 'prism', cost: 0, need: 'tenGold', tones: ['#c4f0ff', '#7ac4ec', '#ffffff', '#27507c'], deco: 'facets', mods: { armor: 4, crit: .2, area: .3, speed: -.2, mend: -.15 }, proof: { ails: ['cold', 'chafed'] } },
  // Nine that are not on the list until they are found. run-secrets.mjs says how.
  { id: 'kernel', name: 'Kernel Panic', line: 'Under pressure, over heat, about to go off.', icon: 'butt:kernel', sup: { name: 'Movie Night', icon: 'popcorn', text: 'Popcorn bursts all over the screen for three seconds.' }, move: 'popping', weapon: 'corn', cost: 0, secret: true, tones: ['#ffd84a', '#e8a21e', '#fff6bf', '#7a4a10'], deco: 'cob', mods: { boom: .08, area: .1, hp: -15 } },
  { id: 'abduct', name: 'Unidentified Farting Object', line: 'It came. It saw. It left a smell.', icon: 'butt:abduct', sup: { name: 'Take Me to Your Toilet', icon: 'ship', text: 'A giant beam sweeps the room and carries everyone off.' }, move: 'hover', weapon: 'laser', cost: 0, secret: true, tones: ['#a9c0d6', '#6f89a8', '#e6f3ff', '#2b3a58'], deco: 'saucer', mods: { proj: .15, magnet: .3, hp: -10, armor: -1 }, proof: { ails: ['dizzy'] } },
  { id: 'unseen', name: 'The Invisible Ass', line: 'You did not see this. Nobody did.', icon: 'butt:unseen', sup: { name: 'Nobody Here', icon: 'unseen', text: 'Gone for five seconds. You hit hard, and nobody knows where from.' }, move: 'sneak', weapon: 'cloud', cost: 0, secret: true, tones: ['#cfe6f2', '#a4c6da', '#f7fdff', '#5f8299'], deco: 'outline', sheer: .5, mods: { crit: .12, dodge: .1, hp: -25 } },
  { id: 'pit', name: 'Bottomless Pit', line: 'Room for one more. And one more. And one more.', icon: 'butt:pit', sup: { name: 'Open Wide', icon: 'hole', text: 'Pulls the whole room in and swallows whatever fits.' }, move: 'gulp', weapon: 'vortex', cost: 0, secret: true, tones: ['#6a4d8c', '#432f63', '#a084c6', '#1b1230'], deco: 'maw', mods: { hp: 30, mend: .2, speed: -.08, cd: .06 }, proof: { ails: ['cramps', 'swollen'] } },
  { id: 'goldthrone', name: 'Golden Throne', line: 'Every boss it beat still works for it.', icon: 'butt:goldthrone', sup: { name: 'Royal Audience', icon: 'crown', text: 'Calls back up to six bosses to fight for you.' }, move: 'reign', weapon: 'boulder', cost: 0, secret: true, tones: ['#ffd75e', '#d79a1c', '#fff6c8', '#6b4310'], deco: 'seated', mods: { armor: 2, gold: .2, speed: -.06 } },
  { id: 'holy', name: 'The Holy Rear', line: 'Blessed are the cheeks, for they shall be wiped.', icon: 'butt:holy', sup: { name: 'Holy Flush', icon: 'angel', text: 'Heals you, cures you, and blesses everyone else to pieces.' }, move: 'bless', weapon: 'bidet', cost: 0, secret: true, tones: ['#fff3cf', '#e7cf8f', '#ffffff', '#8a6a2a'], deco: 'halo', mods: { regen: .4, hp: 10, might: -.08 }, proof: { ails: ['spooked', 'blocked'] } },
  { id: 'theseus', name: 'Butt of Theseus', line: 'Not one original part left. Still the same butt.', icon: 'butt:theseus', sup: { name: 'Every Part at Once', icon: 'wrench', text: 'Every weapon you own fires as if it had evolved, one after another.' }, move: 'refit', weapon: 'brush', cost: 0, secret: true, tones: ['#d8b48a', '#a97f56', '#f3dcbc', '#4a2f1c'], deco: 'patched', mods: { xp: .1, might: -.1, hp: -10 } },
  { id: 'house', name: 'The House Always Wins', line: 'You can leave any time. You will not.', icon: 'butt:house', sup: { name: 'House Rules', icon: 'wheel', text: 'Dice, cards, roulette or the jackpot. The house picks.' }, move: 'croupier', weapon: 'loaded', cost: 0, secret: true, tones: ['#c8313f', '#8c1a2c', '#ff7a7a', '#3c0a16'], deco: 'tables', mods: { luck: .2, gold: .2, might: -.05 } },
  { id: 'made', name: 'The Made Man', line: 'Dresses like a man who owns the machine.', icon: 'butt:made', sup: { name: 'I Know a Guy', icon: 'horn', text: 'Vinny strolls in, looks around and makes one phone call.' }, move: 'swagger', weapon: 'drinks', cost: 0, secret: true, tones: ['#e0a87e', '#b87c55', '#ffd9b8', '#2a1a16'], deco: 'vinnyfit', legs: '#2f2d3b', mods: { luck: .15, gold: .15, might: .05, speed: -.04 } },
];

/** The ones everybody knows about. The rest are found, see run-secrets.mjs. */
export const ROSTER = BUTTS.filter(b => !b.secret);
/** Butts that no money can buy: what opens them, and how far a save has got. */
export const NEEDS = {
  tenGold: { text: 'Gold on 10 stages, with Commodus', of: 10, have: s => Math.min(9, Object.keys(s.cleared).filter(id => id !== 'commodus' && byId(STAGES, id)).length) + (s.cleared.commodus === undefined ? 0 : 1) },
};
export const earned = (b, save) => !b.need || NEEDS[b.need].have(save) >= NEEDS[b.need].of;

// How each butt gets around. Rules live in Run.travel, the animation in pose().
//   speed, grip (how fast it turns), hop (leaves the ground), rush (builds speed and rams), beat (pulse while moving),
//   trail (what it leaves behind), still (bonus for standing), fly (ignores the floor), solid (nothing pushes it).
export const STYLES = {
  sit: { name: 'Sits', text: 'Barely moves, and too heavy for grease or wind. Enemies that touch it get squashed, gems roll to it from far away, and food makes it bigger for good. Dash is a long, unstoppable roll.', speed: .42, grip: 6, solid: true, sit: { dmg: 11, every: .3 }, dash: { time: .95, v: 400, dmg: 34 }, snack: 12 },
  run: { name: 'Runs', text: 'Two tiny legs and quick turns.' },
  bounce: { name: 'Bounces', text: 'Hops over enemies. Every landing hurts them.', hop: { time: .62, up: .6, boost: 1.5, r: 62, dmg: 6 } },
  stomp: { name: 'Stomps', text: 'Every step shakes the floor. Wind, mud and grease do nothing.', grip: 8, solid: true, beat: { every: .55, r: 72, dmg: 7, k: 130 } },
  float: { name: 'Floats', text: 'Drifts over floor hazards, but wind blows it twice as far.', grip: 3, fly: true, wind: 2 },
  roll: { name: 'Rolls', text: 'Speeds up in a straight line and spikes whatever it hits.', grip: 5, spin: true, rush: { max: 1.55, time: 1.6, dmg: 14 } },
  skate: { name: 'Skates', text: 'Fast and slippery. Leaves a trail of ice that slows.', grip: 2.4, speed: 1.2, trail: { look: 'ice', r: 24, dmg: 2, extra: { chill: 1 } } },
  panic: { name: 'Panics', text: 'Can never stand still. Leaves a trail of fire.', speed: 1.18, grip: 8, restless: true, trail: { look: 'fire', r: 22, dmg: 5, extra: { burn: .3 } } },
  march: { name: 'Marches', text: 'Eight directions, instant stops. Fires 45% faster while standing still.', grip: 45, eight: true, still: { haste: 1.45 } },
  waddle: { name: 'Waddles', text: 'A bit slow. Shakes loose a coin every few steps.', speed: .94, coin: 850 },
  lurch: { name: 'Lurches', text: 'Staggers in bursts, and moves faster the more hurt it is.', lurch: true },
  stroll: { name: 'Strolls', text: 'Heals 4 health per second while standing still.', speed: .97, still: { heal: 4 } },
  buzz: { name: 'Flies', text: 'Quick, wobbly and never touches the floor.', speed: 1.06, grip: 5, fly: true },
  strut: { name: 'Struts', text: 'Enemies that get close slow down to bow.', speed: .96, bow: 135 },
  warp: { name: 'Teleports', text: 'Does not walk. Blinks from spot to spot and zaps on arrival.', warp: { every: .46, far: 74, r: 58, dmg: 7 } },
  stampede: { name: 'Stampedes', text: 'Slow to start, hard to stop. Tramples at full speed.', grip: 4, rush: { max: 1.6, time: 2.3, dmg: 26 } },
  leap: { name: 'Leaps', text: 'Huge slow jumps that end in a heavy slam.', hop: { time: 1.1, up: .62, boost: 1.6, r: 104, dmg: 22 } },
  wheel: { name: 'Wheels', text: 'Picks up speed fast and drifts around corners.', grip: 2.6, spin: true, rush: { max: 1.6, time: .9, dmg: 9 } },
  surge: { name: 'Lunges', text: 'Swims in sudden lunges that bite.', surge: { every: 1.25, time: .36, boost: 2.1, dmg: 16 } },
  tiptoe: { name: 'Tiptoes', text: 'Sneaks along, leaving a cloud of poison stink.', speed: .97, trail: { look: 'stink', r: 34, dmg: 2, extra: { poison: .5 } } },
  dicey: { name: 'Rolls like dice', text: 'Tumbles along and now and then bounces. Each landing hurts by whatever number comes up.', grip: 7, hop: { time: 1, up: .42, boost: 1.2, rest: .95, r: 66, dmg: 3, roll: true } },
  unroll: { name: 'Unrolls', text: 'Leaves paper behind. Enemies get tangled up in it.', speed: 1.02, trail: { look: 'paper', r: 27, dmg: 3, extra: { chill: .5 } } },
  polarity: { name: 'Swaps poles', text: 'Red side: pulls pickups and enemies in, metal ones hardest. Blue side: pushes enemies and shots away. Dash to switch.', own: true, poles: true },
  suction: { name: 'Plunges', text: 'Sticks to the floor, then launches itself. Coming loose drags enemies in.', surge: { every: 1.15, time: .36, boost: 2.35, dmg: 15 }, own: true },
  pump: { name: 'Power walks', text: 'Kills fill the Pump: more damage and speed, and a full one flexes. It drains when nothing dies.', speed: .97, grip: 18, own: true },
  haunt: { name: 'Haunts', text: 'Every few seconds it passes right through enemies. Every fourth dash leaves a copy that fights for a while.', grip: 6, own: true, ghost: { every: 5, time: 1.5 } },
  commute: { name: 'Commutes', text: 'A brisk walk that gets brisker, and nobody is let past.', grip: 11, rush: { max: 1.4, time: 1.4, dmg: 9 } },
  crawl: { name: 'Crawls', text: 'Eight arms grab enemies, fetch pickups and catch shots. A little slow on dry land.', grip: 9, own: true, dry: .88, arms: true },
  slide: { name: 'Slides', text: 'Never quite stops. Builds speed, drifts around corners and rams.', grip: 2.3, rush: { max: 1.45, time: 1.1, dmg: 13 }, own: true },
  tumble: { name: 'Tumbles', text: 'The longer it rolls, the faster and bigger it gets. Hitting something lets all the junk fly.', grip: 4, spin: true, rush: { max: 1.65, time: 3, dmg: 9 }, own: true },
  stutter: { name: 'Stutters', text: 'Gets about in quick little jumps. Every fourth shot is fired twice.', own: true, skip: { every: .15, far: 25 } },
  facet: { name: 'Marches heavily', text: 'Slow crystal steps that hurt. Its shell takes two hits, bursts into shards, and grows back.', speed: .98, grip: 9, beat: { every: .7, r: 72, dmg: 9, k: 120 }, own: true, shell: { hits: 2, back: 16 } },
  popping: { name: 'Pops', text: 'Short, sharp hops that throw popcorn. Beaten enemies can pop too, and set off the next one.', hop: { time: .5, up: .52, boost: 1.5, r: 56, dmg: 5 }, own: true, kernels: .22 },
  hover: { name: 'Hovers', text: 'Ignores the floor. Every few seconds a beam lifts two enemies off the ground, and they do not come back.', grip: 4, fly: true, own: true, beam: 4 },
  sneak: { name: 'Sneaks', text: 'Every nine seconds everybody loses track of it for three.', speed: 1.05, grip: 12, own: true, fade: { every: 9, time: 3 } },
  gulp: { name: 'Gulps', text: 'Swallows weakened enemies that come close. Every sixth one heals it.', grip: 7, own: true },
  reign: { name: 'Presides', text: 'Every 18 seconds a boss it has beaten steps in and fights for it.', grip: 8, own: true, call: 18 },
  bless: { name: 'Ascends', text: 'Hangs just above the floor. Every 13 seconds it gets a blessing: a blocked hit, some health, and room to breathe.', grip: 5, fly: true, own: true, grace: 13 },
  refit: { name: 'Rebuilds', text: 'Every weapon adds health and damage, and every evolution adds more. You can see the parts.', own: true },
  croupier: { name: 'Deals', text: 'Changes games every ten seconds: dice, blackjack, roulette, slots. Each one helps in its own way.', own: true, game: 10 },
  swagger: { name: 'Swaggers', text: 'Never in a hurry. Enemies nearby slow down to look.', speed: 1.02, grip: 9, own: true },
  dance: { name: 'Dances', text: 'Moves to the beat. Every beat hits everyone nearby.', beat: { every: .5, r: 80, dmg: 6, k: 60 } },
};

// Weapons level 1 to 8. `up` is the change at levels 2..8. `with` is the passive that lets a
// level 8 weapon evolve from a chest; `evo` overrides the finished stats.
export const WEAPONS = [
  { id: 'lob', name: 'Poop Lob', icon: 'poop', text: 'Throws poop at the nearest enemy.', dmg: 14, cd: .85, n: 1, area: 1, pierce: 1, up: [{ dmg: 4 }, { n: 1 }, { cd: -.1 }, { dmg: 6, pierce: 1 }, { n: 1 }, { cd: -.12 }, { dmg: 8, n: 1 }], with: 'fiber', evo: { name: 'Log Jam', icon: 'log', text: 'Enormous logs roll through everything.', dmg: 62, cd: .55, n: 4, area: 1.9, pierce: 12 } },
  { id: 'cloud', name: 'Fart Cloud', icon: 'gas', text: 'A stench that hurts anyone too close.', dmg: 5, cd: .42, n: 1, area: 1, pierce: 0, up: [{ area: .15 }, { dmg: 2 }, { area: .15 }, { dmg: 2, cd: -.04 }, { area: .2 }, { dmg: 3 }, { dmg: 3, area: .2 }], with: 'beans', evo: { name: 'Silent But Deadly', icon: 'skull', text: 'A much larger cloud that poisons.', dmg: 27, cd: .3, n: 1, area: 2.35, pierce: 0, poison: .5 } },
  { id: 'pellets', name: 'Pellet Scatter', icon: 'nugget', text: 'A shotgun blast at whoever is closest.', dmg: 9, cd: 1.15, n: 5, area: 1, pierce: 1, up: [{ n: 1 }, { dmg: 3 }, { n: 2 }, { cd: -.15 }, { dmg: 3, pierce: 1 }, { n: 2 }, { dmg: 5, cd: -.1 }], with: 'prune', evo: { name: 'Buckshot Bowels', icon: 'burst', text: 'Pellets in every direction at once.', dmg: 27, cd: .6, n: 20, area: 1.2, pierce: 3 } },
  { id: 'snake', name: 'Snake Coil', icon: 'snake', text: 'Stool segments circle you like a moat.', dmg: 10, cd: .5, n: 3, area: 1, pierce: 0, up: [{ n: 1 }, { dmg: 4 }, { area: .15 }, { n: 1 }, { dmg: 5 }, { n: 1, area: .1 }, { dmg: 7, n: 1 }], with: 'yogurt', evo: { name: 'Ouroborhoid', icon: 'loop', text: 'Two counter-rotating rings, no gaps.', dmg: 44, cd: .35, n: 18, area: 1.4, pierce: 0 } },
  { id: 'spray', name: 'Liquid Disaster', icon: 'drops', text: 'Drops foul puddles under enemies.', dmg: 7, cd: 2.4, n: 1, area: 1, pierce: 0, up: [{ n: 1 }, { dmg: 3 }, { area: .2 }, { n: 1 }, { dmg: 4, cd: -.3 }, { area: .2 }, { n: 1, dmg: 5 }], with: 'digestion', evo: { name: 'The Brown Tide', icon: 'wave', text: 'Bigger puddles that also slow enemies.', dmg: 33, cd: 1.25, n: 5, area: 1.9, pierce: 0, chill: .4 } },
  { id: 'corn', name: 'Corn Mines', icon: 'corn', text: 'Leaves kernels that pop when stepped on.', dmg: 24, cd: 1.9, n: 1, area: 1, pierce: 0, up: [{ dmg: 8 }, { n: 1 }, { area: .2 }, { cd: -.3 }, { n: 1, dmg: 8 }, { area: .2 }, { n: 1, dmg: 14 }], with: 'gold', evo: { name: 'Popcorn Apocalypse', icon: 'popcorn', text: 'More kernels with bigger explosions.', dmg: 105, cd: 1, n: 5, area: 1.9, pierce: 0 } },
  { id: 'clap', name: 'Cheek Clap', icon: 'clap', text: 'A shockwave that knocks everything back.', dmg: 16, cd: 2.4, n: 1, area: 1, pierce: 0, up: [{ dmg: 6 }, { area: .15 }, { cd: -.3 }, { dmg: 8 }, { area: .2 }, { cd: -.3 }, { dmg: 12, area: .15 }], with: 'cheeks', evo: { name: 'Thunder Clap', icon: 'bolt', text: 'A wider shockwave that stuns.', dmg: 92, cd: 1.1, n: 1, area: 2.1, pierce: 0, stun: .45 } },
  { id: 'rainbow', name: 'Unicorn Spark', icon: 'rainbow', text: 'Colorful bolts jump between enemies.', dmg: 13, cd: 1.4, n: 3, area: 1, pierce: 0, up: [{ n: 1 }, { dmg: 5 }, { cd: -.15 }, { n: 1 }, { dmg: 6 }, { n: 2 }, { dmg: 8, cd: -.2 }], with: 'reader', evo: { name: 'Double Rainbow', icon: 'foe:unicorn', text: 'More bolts with longer chains.', dmg: 52, cd: .65, n: 13, area: 1.4, pierce: 0 } },
  { id: 'boulder', name: 'Hard Stool', icon: 'rock', text: 'A dense boulder that bounces off enemies.', dmg: 24, cd: 2, n: 1, area: 1, pierce: 4, up: [{ dmg: 8 }, { pierce: 2 }, { n: 1 }, { dmg: 10 }, { cd: -.3, pierce: 2 }, { area: .25 }, { n: 1, dmg: 14 }], with: 'steel', evo: { name: 'Meteor Movement', icon: 'meteor', text: 'Falls from above and leaves a crater.', dmg: 135, cd: 1, n: 4, area: 2.1, pierce: 9 } },
  { id: 'roll', name: 'Loo Roll Boomerang', icon: 'roll', text: 'A roll that flies out and comes back.', dmg: 12, cd: 1.5, n: 1, area: 1, pierce: 99, up: [{ dmg: 4 }, { n: 1 }, { area: .2 }, { dmg: 5, cd: -.2 }, { n: 1 }, { area: .2 }, { n: 1, dmg: 7 }], with: 'shoes', evo: { name: 'Quilted Ultra', icon: 'swirl', text: 'Bigger rolls that hit whole crowds.', dmg: 48, cd: .75, n: 6, area: 1.9, pierce: 99 } },
  { id: 'plunger', name: 'Homing Plunger', icon: 'plunger', text: 'Hunts one target, then the next.', dmg: 19, cd: 1.3, n: 1, area: 1, pierce: 1, up: [{ dmg: 6 }, { n: 1 }, { cd: -.15 }, { pierce: 1 }, { n: 1 }, { dmg: 9 }, { n: 1, cd: -.2 }], with: 'magnet', evo: { name: 'Royal Flush', icon: 'joker', text: 'Golden plungers explode on impact.', dmg: 78, cd: .65, n: 5, area: 1.4, pierce: 3 } },
  { id: 'bidet', name: 'Bidet Beam', icon: 'shower', text: 'A sweeping jet of water.', dmg: 6, cd: .16, n: 1, area: 1, pierce: 0, up: [{ dmg: 2 }, { area: .2 }, { dmg: 2 }, { n: 1 }, { dmg: 3 }, { area: .25 }, { dmg: 4, n: 1 }], with: 'coffee', evo: { name: 'Pressure Washer', icon: 'tornado', text: 'Five beams at once.', dmg: 27, cd: .12, n: 5, area: 1.7, pierce: 0 } },
  { id: 'ducks', name: 'Duck Squad', icon: 'duck', text: 'Rubber ducks that shoot bubbles.', dmg: 8, cd: .8, n: 1, area: 1, pierce: 1, up: [{ n: 1 }, { dmg: 3 }, { cd: -.1 }, { n: 1 }, { dmg: 4 }, { n: 1, pierce: 1 }, { dmg: 5, cd: -.12 }], with: 'tacos', evo: { name: 'Duck Armada', icon: 'ship', text: 'More ducks that shoot faster.', dmg: 34, cd: .3, n: 7, area: 1.4, pierce: 3 } },
  { id: 'vortex', name: 'Flush Vortex', icon: 'swirl', text: 'Opens a whirlpool that sucks enemies in.', dmg: 8, cd: 4.2, n: 1, area: 1, pierce: 0, up: [{ dmg: 3 }, { area: .2 }, { cd: -.5 }, { dmg: 4 }, { n: 1 }, { area: .25, dmg: 4 }, { cd: -.7, dmg: 5 }], with: 'powder', evo: { name: 'Event Horizon', icon: 'hole', text: 'A larger, stronger whirlpool.', dmg: 42, cd: 2.4, n: 3, area: 1.9, pierce: 0 } },
  { id: 'bubble', name: 'Bubble Bath', icon: 'bubbles', text: 'Slow bubbles that trap whatever they touch.', dmg: 14, cd: 1.35, n: 2, area: 1, pierce: 3, stun: .3, up: [{ n: 1 }, { dmg: 4 }, { area: .2 }, { n: 1, pierce: 1 }, { dmg: 5 }, { cd: -.25 }, { n: 2, dmg: 6 }], with: 'mint', evo: { name: 'Jacuzzi of Doom', icon: 'tub', text: 'Giant bubbles that freeze and trap.', dmg: 42, cd: .7, n: 7, area: 2, pierce: 9, stun: .4, chill: .5 } },
  { id: 'soda', name: 'Soda Geyser', icon: 'soda', text: 'Fizzy blasts erupt under enemies.', dmg: 20, cd: 1.7, n: 1, area: 1, pierce: 0, up: [{ dmg: 6 }, { n: 1 }, { area: .15 }, { cd: -.25 }, { n: 1, dmg: 7 }, { area: .2 }, { n: 1, dmg: 10 }], with: 'sauce', evo: { name: 'Mint Condition', icon: 'volcano', text: 'More eruptions that also burn.', dmg: 72, cd: .8, n: 6, area: 1.7, pierce: 0, burn: .5 } },
  { id: 'skunk', name: 'Skunk Buddy', icon: 'butt:skunky', text: 'A small friend who sprays from where he stands.', dmg: 7, cd: 4.5, n: 1, area: 1, pierce: 0, up: [{ dmg: 3 }, { area: .15 }, { n: 1 }, { dmg: 3 }, { cd: -.7 }, { area: .2, dmg: 3 }, { n: 1, dmg: 5 }], with: 'cheese', evo: { name: 'Skunk Works', icon: 'factory', text: 'Three skunks with poisonous spray.', dmg: 28, cd: 2.4, n: 3, area: 1.7, pierce: 0, poison: .45 } },
  { id: 'laser', name: 'Laser Hair Removal', icon: 'torch', text: 'A burning line through everything in the way.', dmg: 17, cd: 1.6, n: 1, area: 1, pierce: 0, up: [{ dmg: 6 }, { cd: -.2 }, { n: 1 }, { dmg: 7 }, { area: .3 }, { n: 1 }, { dmg: 10, cd: -.25 }], with: 'spandex', evo: { name: 'Full Brazilian', icon: 'foe:ufo', text: 'Six wide beams at once.', dmg: 60, cd: .6, n: 6, area: 1.9, pierce: 0 } },
  { id: 'swarm', name: 'Fly Swarm', icon: 'foe:fly', text: 'Flies that seek out enemies.', dmg: 7, cd: 1.3, n: 3, area: 1, pierce: 1, up: [{ n: 1 }, { dmg: 2 }, { n: 1 }, { cd: -.15 }, { dmg: 3, pierce: 1 }, { n: 2 }, { n: 2, dmg: 4 }], with: 'undies', evo: { name: 'Plague of Flies', icon: 'mosquito', text: 'A bigger swarm that poisons.', dmg: 26, cd: .5, n: 10, area: 1.3, pierce: 4, poison: .25 } },
  { id: 'brush', name: 'Toilet Brush Swing', icon: 'foe:brush', text: 'A wide swing at whoever is closest.', dmg: 20, cd: 1.35, n: 1, area: 1, pierce: 0, up: [{ dmg: 7 }, { area: .15 }, { cd: -.15 }, { n: 1 }, { dmg: 9 }, { area: .2 }, { dmg: 12, cd: -.2 }], with: 'tack', evo: { name: 'Brushido', icon: 'ninja', text: 'Swings in a full circle.', dmg: 84, cd: .6, n: 2, area: 1.8, pierce: 0 } },
  { id: 'loaded', name: 'Loaded Dice', icon: 'dice', text: 'Two bouncing dice. They hit for what they show, and doubles explode.', dmg: 17, cd: 1.25, n: 2, area: 1, pierce: 3, up: [{ dmg: 5 }, { pierce: 1 }, { cd: -.15 }, { dmg: 6 }, { n: 1 }, { cd: -.15, pierce: 1 }, { dmg: 9, area: .2 }], with: 'horseshoe', evo: { name: 'High Roller', icon: 'chip', text: 'Three big dice. Any pair explodes, and triples flatten the room.', dmg: 62, cd: .75, n: 3, area: 1.6, pierce: 8 } },
  { id: 'wipe', name: 'Courtesy Wipe', icon: 'sheet', text: 'A sheet of paper sweeps the floor, puddles included.', dmg: 18, cd: 1.7, n: 1, area: 1, pierce: 0, up: [{ dmg: 6 }, { area: .15 }, { cd: -.2 }, { dmg: 7 }, { n: 1 }, { area: .2 }, { dmg: 10, cd: -.2 }], with: 'plaster', evo: { name: 'Industrial Strength', icon: 'roll', text: 'Huge sheets sweep one way, then the other.', dmg: 78, cd: 1, n: 3, area: 1.7, pierce: 0 } },
  { id: 'poles', name: 'Polar Opposites', icon: 'magnet', text: 'A red and a blue magnet snap together around an enemy.', dmg: 17, cd: 1.8, n: 1, area: 1, pierce: 0, up: [{ dmg: 6 }, { cd: -.2 }, { area: .2 }, { n: 1 }, { dmg: 7 }, { cd: -.25 }, { n: 1, dmg: 8 }], with: 'bell', evo: { name: 'Magnetic Meltdown', icon: 'bolt', text: 'Bigger magnets that stun and burn what they catch.', dmg: 76, cd: 1.1, n: 4, area: 1.7, pierce: 0, stun: .35, burn: .4 } },
  { id: 'drain', name: 'Drain Snake', icon: 'coil', text: 'Hooks an enemy and drags it into a painful puddle of suction.', dmg: 20, cd: 1.5, n: 1, area: 1, pierce: 0, up: [{ dmg: 6 }, { n: 1 }, { cd: -.15 }, { area: .2 }, { dmg: 8 }, { n: 1 }, { dmg: 10, cd: -.2 }], with: 'wrench', evo: { name: 'Main Line Backup', icon: 'hazard', text: 'Hooks half the room, and the drain gives it all back.', dmg: 72, cd: .9, n: 6, area: 1.7, pierce: 0, chill: .4 } },
  { id: 'squeeze', name: 'Glute Squeeze', icon: 'muscle', text: 'Two cheeks clamp shut on whoever is closest.', dmg: 30, cd: 1.35, n: 1, area: 1, pierce: 0, up: [{ dmg: 9 }, { cd: -.12 }, { area: .2 }, { dmg: 10 }, { n: 1 }, { area: .2 }, { dmg: 16, cd: -.15 }], with: 'temper', evo: { name: 'Maximum Clench', icon: 'burst', text: 'A clench so hard that it stuns everybody around it.', dmg: 128, cd: .8, n: 3, area: 1.7, pierce: 0, stun: .4 } },
  { id: 'phantom', name: 'Phantom Fart', icon: 'phantomfart', text: 'A ghost of a smell drifts after enemies, straight through them.', dmg: 9, cd: 2.6, n: 1, area: 1, pierce: 0, up: [{ dmg: 3 }, { n: 1 }, { area: .2 }, { dmg: 3 }, { cd: -.4 }, { n: 1 }, { dmg: 5, area: .2 }], with: 'ectoplasm', evo: { name: 'Paranormal Flatulence', icon: 'spirit', text: 'A whole haunting. It scares off whatever it does not finish.', dmg: 34, cd: 1.5, n: 5, area: 1.6, pierce: 0 } },
  { id: 'paperwork', name: 'Paper Trail', icon: 'paper', text: 'Forms stick to enemies. Each one slows them down more.', dmg: 11, cd: 1.1, n: 2, area: 1, pierce: 1, up: [{ n: 1 }, { dmg: 3 }, { cd: -.12 }, { n: 1 }, { dmg: 5 }, { pierce: 1 }, { n: 2, dmg: 5 }], with: 'tie', evo: { name: 'Hostile Takeover', icon: 'briefcase', text: 'Weakened enemies sign on and fight for you.', dmg: 44, cd: .65, n: 8, area: 1.3, pierce: 2 } },
  { id: 'tentacle', name: 'Tentacle Trouble', icon: 'tentacle', text: 'Long arms lash out at the nearest enemies.', dmg: 17, cd: 1.3, n: 2, area: 1, pierce: 0, up: [{ dmg: 5 }, { area: .15 }, { n: 1 }, { cd: -.15 }, { dmg: 6 }, { n: 1 }, { dmg: 9, area: .2 }], with: 'sausage', evo: { name: 'Kraken Release', icon: 'wave', text: 'Eight enormous arms slam down all around you.', dmg: 66, cd: .85, n: 8, area: 1.6, pierce: 0 } },
  { id: 'greasetrap', name: 'Grease Trap', icon: 'butter', text: 'Butters the floor. Enemies slide about in it and get hurt.', dmg: 8, cd: 2.3, n: 1, area: 1, pierce: 0, up: [{ n: 1 }, { dmg: 3 }, { area: .2 }, { cd: -.3 }, { dmg: 4 }, { n: 1 }, { area: .2, dmg: 5 }], with: 'fuse', evo: { name: 'Deep Fried', icon: 'flame', text: 'The grease boils and sets everything on fire.', dmg: 32, cd: 1.25, n: 5, area: 1.8, pierce: 0, burn: .5 } },
  { id: 'dustdevil', name: 'Dust Devil', icon: 'tornado', text: 'A little whirlwind wanders off and spins enemies around.', dmg: 8, cd: 3, n: 1, area: 1, pierce: 0, up: [{ dmg: 3 }, { area: .2 }, { n: 1 }, { cd: -.4 }, { dmg: 4 }, { area: .2 }, { n: 1, dmg: 5 }], with: 'bowling', evo: { name: 'The Brown Tornado', icon: 'browntornado', text: 'Larger, browner, and it does not let go.', dmg: 30, cd: 2, n: 4, area: 1.9, pierce: 0 } },
  { id: 'packet', name: 'Packet Loss', icon: 'pixel', text: 'Bits of data that skip ahead. Some never arrive.', dmg: 12, cd: .95, n: 3, area: 1, pierce: 2, up: [{ n: 1 }, { dmg: 3 }, { cd: -.1 }, { pierce: 1 }, { dmg: 5 }, { n: 1 }, { n: 1, dmg: 6 }], with: 'cell', evo: { name: 'Fatal Error', icon: 'cursor', text: 'Every hit throws up an error window that explodes.', dmg: 40, cd: .6, n: 7, area: 1.4, pierce: 3 } },
  { id: 'prism', name: 'Refraction', icon: 'prism', text: 'A beam of light that splits when it hits something.', dmg: 16, cd: 1.35, n: 3, area: 1, pierce: 0, up: [{ dmg: 5 }, { n: 1 }, { cd: -.15 }, { dmg: 6 }, { n: 1 }, { area: .3 }, { dmg: 9, n: 1 }], with: 'kidney', evo: { name: 'Rear Spectrum', icon: 'rainbow', text: 'Seven colors, and every one of them splits again.', dmg: 56, cd: .75, n: 7, area: 1.6, pierce: 0 } },
  { id: 'drinks', name: 'Complimentary Drinks', icon: 'wineglass', text: 'On the house. Red wine leaves a sticky puddle that slows, whiskey leaves one that catches fire.', dmg: 16, cd: 1.5, n: 1, area: 1, pierce: 0, up: [{ dmg: 5 }, { n: 1 }, { area: .2 }, { cd: -.2 }, { dmg: 7 }, { n: 1 }, { dmg: 8, area: .2 }], with: 'luckyhorn', evo: { name: 'Open Bar', icon: 'whiskey', text: 'Six glasses a round, bigger puddles, and the whiskey lights at once.', dmg: 58, cd: .95, n: 6, area: 1.6, pierce: 0, chill: .2, burn: .3 } },
];

// Passives, five levels each. mods apply per level.
export const PASSIVES = [
  { id: 'fiber', name: 'High-Fiber Diet', icon: 'broccoli', mods: { might: .1 } },
  { id: 'beans', words: true, name: 'Can of Beans', icon: 'beans', mods: { area: .1 } },
  { id: 'prune', name: 'Prune Juice', icon: 'carton', mods: { proj: .12, pierce: .4 } },
  { id: 'yogurt', name: 'Probiotic Yogurt', icon: 'milk', mods: { regen: .4 } },
  { id: 'digestion', name: 'Slow Digestion', icon: 'snail', mods: { dur: .14 } },
  { id: 'gold', name: 'Gold-Leaf Burger', icon: 'foe:burger', mods: { gold: .2, luck: .04 } },
  { id: 'cheeks', name: 'Extra Cheeks', icon: 'butt:peach', mods: { hp: 20 } },
  { id: 'reader', name: 'Bathroom Reader', icon: 'book', mods: { xp: .1 } },
  { id: 'steel', name: 'Stainless Seat', icon: 'shield', mods: { armor: 1 } },
  { id: 'shoes', name: 'The Runs', icon: 'shoe', mods: { speed: .08 } },
  { id: 'magnet', name: 'Suction Cup', icon: 'magnet', mods: { magnet: .3 } },
  { id: 'coffee', name: 'Morning Coffee', icon: 'coffee', mods: { cd: -.07 } },
  { id: 'tacos', name: 'Taco Tuesday', icon: 'taco', mods: { amount: .4 } },
  { id: 'powder', name: 'Baby Powder', icon: 'bottle', mods: { crit: .06, critDmg: .1 } },
  { id: 'sauce', name: 'Ghost Pepper Sauce', icon: 'chili', mods: { burn: .08 } },
  { id: 'mint', name: 'Menthol Wipes', icon: 'foe:flake', mods: { chill: .07 } },
  { id: 'cheese', name: 'Blue Cheese', icon: 'cheese', mods: { poison: .08 } },
  { id: 'undies', name: 'Lucky Undies', icon: 'undies', mods: { luck: .15 } },
  { id: 'spandex', name: 'Spandex', icon: 'leotard', mods: { dodge: .05, dash: -.06 } },
  { id: 'tack', name: 'Thumbtacks', icon: 'tack', mods: { thorns: 9 } },
  { id: 'plaster', name: 'Butt Plasters', icon: 'plaster', mods: { taken: -.05 } },
  { id: 'bell', name: 'Taco Bell', icon: 'bell', mods: { stun: .04 } },
  { id: 'fuse', name: 'Short Fuse', icon: 'dynamite', mods: { boom: .06 } },
  { id: 'temper', name: 'Bad Temper', icon: 'huff', mods: { rage: .2 } },
  { id: 'sausage', name: 'Blood Sausage', icon: 'sausage', mods: { leech: .8 } },
  { id: 'bowling', name: 'Bowling Ball', icon: 'bowling', mods: { knock: .2, might: .04 } },
  { id: 'horseshoe', name: 'Pocket Horseshoe', icon: 'horseshoe', mods: { luck: .07, crit: .03 } },
  { id: 'wrench', name: 'Monkey Wrench', icon: 'wrench', mods: { armor: .5, knock: .1 } },
  { id: 'ectoplasm', name: 'Jar of Ectoplasm', icon: 'ectoplasm', mods: { dodge: .025, area: .04 } },
  { id: 'tie', name: 'Clip-On Tie', icon: 'necktie', mods: { xp: .05, gold: .1 } },
  { id: 'cell', name: 'Nine-Volt Battery', icon: 'battery', mods: { cd: -.035, proj: .06 } },
  { id: 'kidney', name: 'Kidney Stone', icon: 'crystal', mods: { crit: .03, might: .04 } },
  { id: 'luckyhorn', name: 'Lucky Horn', icon: 'horn', mods: { luck: .06, might: .04 } },
];

// Dubious deals: permanent for the run, always one thing you want and one you do not.
export const DEALS = [
  { id: 'glass', name: 'Glass Cheeks', icon: 'glass', mods: { might: .6, hp: -40 } },
  { id: 'fridge', name: 'Midnight Fridge Raid', icon: 'ice', mods: { hp: 70, speed: -.1 } },
  { id: 'espresso', name: 'Nine Espressos', icon: 'coffee', mods: { cd: -.22, taken: .18 } },
  { id: 'gasstation', name: 'Gas Station Sushi', icon: 'sushi', mods: { poison: .3, regen: -.6 } },
  { id: 'crowd', name: 'Free Restroom Sign', icon: 'sign', mods: { spawn: .35, xp: .4 } },
  { id: 'giant', name: 'Doctor-Approved BBL', icon: 'balloon', mods: { area: .35, size: .3 } },
  { id: 'tiny', name: 'Shrunk in the Wash', icon: 'basket', mods: { size: -.3, dodge: .1, area: -.15 } },
  { id: 'loan', name: 'Loan Shark', icon: 'shark', mods: { gold: 1, foeHp: .18 } },
  { id: 'greased', name: 'Fully Greased', icon: 'butter', mods: { speed: .22, knock: -.5, armor: -1 } },
  { id: 'cement', name: 'Cement Smoothie', icon: 'bricks', mods: { armor: 4, dash: .5 } },
  { id: 'curry', name: 'Vindaloo Challenge', icon: 'curry', mods: { burn: .35, hp: -25 } },
  { id: 'icebath', name: 'Ice Bath', icon: 'tub', mods: { chill: .3, cd: .1 } },
  { id: 'extra', name: 'Second Helping', icon: 'plate', mods: { amount: 2, might: -.22 } },
  { id: 'sniper', name: 'Tunnel Vision', icon: 'target', mods: { crit: .25, area: -.18 } },
  { id: 'gambler', name: 'Never Trust a Fart', icon: 'dice', mods: { critDmg: 1.2, taken: .15 } },
  { id: 'vampire', name: 'Hemorrhoid Donut', icon: 'donut', mods: { leech: 5, regen: -.5 } },
  { id: 'bomb', name: 'Explosive Diarrhea', icon: 'bomb', mods: { boom: .2, dodge: -.05, hp: -15 } },
  { id: 'martyr', name: 'Angry Hemorrhoid', icon: 'rage', mods: { rage: .9, hp: -20 } },
  { id: 'hedgehog', name: 'Sat on a Hedgehog', icon: 'hedgehog', mods: { thorns: 60, speed: -.07 } },
  { id: 'cat', name: 'Cat Butt', icon: 'cat', mods: { revive: 1, hp: -30 } },
  { id: 'clover', name: 'Four-Leaf Wipe', icon: 'clover', mods: { luck: .6, might: -.1 } },
  { id: 'slowmo', name: 'Everyone Is Constipated', icon: 'hourglass', mods: { foeSpeed: -.15, foeHp: .15 } },
  { id: 'thin', name: 'Single-Ply Skin', icon: 'paper', mods: { dodge: .22, armor: -3 } },
  { id: 'hoarder', name: 'Toilet Paper Hoarder', icon: 'roll', mods: { magnet: 1.2, speed: -.06 } },
  { id: 'spear', name: 'Straight Through You', icon: 'skewer', mods: { pierce: 3, proj: -.15 } },
  { id: 'marathon', name: 'Chafing Marathon', icon: 'medal', mods: { speed: .3, regen: -.4, hp: -10 } },
  { id: 'taser', name: 'Electric Bidet', icon: 'plug', mods: { stun: .14, taken: .1 } },
  { id: 'long', name: 'Lingering Stench', icon: 'butt:skunky', mods: { dur: .6, spawn: .15 } },
  { id: 'diet', name: 'Juice Cleanse', icon: 'soda', mods: { cd: -.15, speed: .1, hp: -35 } },
  { id: 'ego', name: 'Main Character Energy', icon: 'polish', mods: { might: .3, xp: .2, foeHp: .2, foeSpeed: .08 } },
  { id: 'sumo', name: 'Sumo Season', icon: 'rice', mods: { hp: 50, knock: 1, size: .25 } },
  { id: 'monk', name: 'Vow of Silence', icon: 'mute', mods: { taken: -.2, might: -.15 } },
  { id: 'kidney', name: 'Sold a Kidney', icon: 'beans', mods: { gold: .6, luck: .3, hp: -30 } },
  { id: 'corset', name: 'Leather Corset', icon: 'corset', mods: { armor: 3, regen: -.5 } },
  { id: 'crystals', name: 'Healing Crystals', icon: 'crystal', mods: { regen: 2, might: -.15 } },
  { id: 'wasabi', name: 'Raw Wasabi', icon: 'wasabi', mods: { stun: .1, burn: .1, hp: -20 } },
  { id: 'ghosted', name: 'Haunted Underwear', icon: 'foe:ghost', mods: { dodge: .18, spawn: .2 } },
  { id: 'catnip', name: 'Bag of Catnip', icon: 'leaf', mods: { xp: .5, foeSpeed: .12 } },
  { id: 'anvil', name: 'Swallowed an Anvil', icon: 'anvil', mods: { might: .45, speed: -.15 } },
  { id: 'helium', name: 'Huffed Helium', icon: 'balloon', mods: { speed: .15, dash: -.3, knock: -.4 } },
  { id: 'lawyer', name: 'Personal Injury Lawyer', icon: 'scales', mods: { thorns: 40, gold: .3, dodge: -.1 } },
  { id: 'milkshake', name: 'Expired Milkshake', icon: 'milk', mods: { area: .25, poison: .1, regen: -.7 } },
  { id: 'mirror', name: 'Broken Mirror', icon: 'mirror', mods: { crit: .2, critDmg: .5, luck: -.4 } },
  { id: 'pyramid', name: 'Pyramid Scheme', icon: 'pyramid', mods: { xp: .3, gold: .5, foeHp: .25 } },
  { id: 'nap', name: 'Extremely Long Nap', icon: 'sleep', mods: { regen: 1.5, hp: 20, cd: .14 } },
  { id: 'fireworks', name: 'Indoor Fireworks', icon: 'firework', mods: { boom: .3, taken: .12 } },
  { id: 'wax', name: 'Hot Wax', icon: 'candle', mods: { proj: .4, speed: .1, armor: -2 } },
  { id: 'barber', name: 'Back-Alley Barber', icon: 'barber', mods: { cd: -.12, crit: .08, hp: -25 } },
  { id: 'twins', name: 'Evil Twin', icon: 'butt:classic+butt:zombie', mods: { amount: 1, spawn: .25 } },
  { id: 'yoga', name: 'Competitive Yoga', icon: 'lotus', mods: { dodge: .1, area: .1, might: -.12 } },
];

// Timed buffs from glowing pickups. `now` fires an instant effect.
export const BOOSTS = [
  { id: 'sugar', name: 'Sugar Rush', icon: 'lolly', time: 12, mods: { speed: .4 } },
  { id: 'throne', name: 'Golden Throne', icon: 'toilet', time: 7, text: 'Invincible', mods: { taken: -10 } },
  { id: 'frenzy', name: 'Bowel Frenzy', icon: 'flame', time: 10, mods: { cd: -.4 } },
  { id: 'swole', name: 'Protein Shake', icon: 'muscle', time: 12, mods: { might: .7 } },
  { id: 'brain', name: 'Shower Thoughts', icon: 'brain', time: 18, mods: { xp: 1 } },
  { id: 'lens', name: 'Eagle Eye', icon: 'eye', time: 12, mods: { crit: .5 } },
  { id: 'bloat', name: 'Big Bloat', icon: 'bubbles', time: 12, mods: { area: .5 } },
  { id: 'salve', name: 'Soothing Balm', icon: 'bottle', time: 12, mods: { regen: 5 } },
  { id: 'party', name: 'Party Foul', icon: 'party', time: 10, mods: { amount: 2 } },
  { id: 'jackpot', name: 'Couch Coins', icon: 'coin', time: 20, mods: { gold: 2 } },
  { id: 'ghosty', name: 'Ghost Mode', icon: 'foe:ghost', time: 8, mods: { dodge: .55 } },
  { id: 'torch', name: 'Hot Pants', icon: 'shorts', time: 12, mods: { burn: .8 } },
  { id: 'icecube', name: 'Ice Cubes', icon: 'ice', time: 12, mods: { chill: .8 } },
  { id: 'drill', name: 'Power Drill', icon: 'drill', time: 12, mods: { pierce: 4, proj: .4 } },
  { id: 'fang', name: 'Vampire Teeth', icon: 'fangs', time: 14, mods: { leech: 12 } },
  { id: 'chain', name: 'Chain Reaction', icon: 'chain', time: 10, mods: { boom: .45 } },
  { id: 'mini', name: 'Travel Size', icon: 'suitcase', time: 12, mods: { size: -.4, speed: .2 } },
  { id: 'suck', name: 'Mega Suction', icon: 'magnet', time: 0, text: 'Pulls in every gem, coin and snack', mods: {}, now: 'vacuum', type: 'loot', short: 'Grab everything' },
  { id: 'flush', name: 'Emergency Flush', icon: 'wave', time: 0, text: 'Blasts everything nearby', mods: {}, now: 'flush', type: 'damage', short: 'Blast' },
  { id: 'freeze', name: 'Cold Seat', icon: 'coldface', time: 0, text: 'Freezes everything nearby', mods: {}, now: 'freeze', type: 'effect', short: 'Freeze enemies' },
  { id: 'levelup', name: 'Eureka Moment', icon: 'bulb', time: 0, text: 'One free level', mods: {}, now: 'level', type: 'loot', short: 'Free level' },
  { id: 'burst', name: 'Pinata Butt', icon: 'pinata', time: 0, text: 'Showers you in coins', mods: {}, now: 'coins', type: 'loot', short: 'Coin shower' },
];

// Timed debuffs inflicted by enemies. Same rules as boosts, just rude.
export const AILMENTS = [
  { id: 'clogged', name: 'Clogged', icon: 'nope', time: 5, mods: { cd: .5 } },
  { id: 'soaked', name: 'Soggy', icon: 'drop', time: 4, mods: { speed: -.3 } },
  { id: 'chafed', name: 'Chafed', icon: 'hotface', time: 6, mods: { taken: .35 } },
  { id: 'dizzy', name: 'Dizzy', icon: 'dizzy', time: 4, flag: 'dizzy', text: 'Steering wobbles', mods: {} },
  { id: 'slippery', name: 'Soaped Up', icon: 'foe:soap', time: 5, flag: 'slip', text: 'No brakes', mods: {} },
  { id: 'cramps', name: 'Cramps', icon: 'cramps', time: 6, mods: { might: -.35 } },
  { id: 'itchy', name: 'Itchy', icon: 'ant', time: 6, mods: { regen: -2.5 } },
  { id: 'shrunk', name: 'Shy Bladder', icon: 'shrink', time: 6, mods: { area: -.35 } },
  { id: 'butter', name: 'Stage Fright', icon: 'butter', time: 6, mods: { proj: -.4, crit: -.3 } },
  { id: 'blocked', name: 'Stuck Seat', icon: 'chain', time: 5, flag: 'nodash', text: 'Dash disabled', mods: {} },
  { id: 'cold', name: 'Frozen Cheeks', icon: 'coldface', time: 4, mods: { speed: -.25, cd: .2 } },
  { id: 'sticky', name: 'Sticky Situation', icon: 'honey', time: 4, mods: { speed: -.35, dodge: -.1 } },
  { id: 'smelly', name: 'Followed by Flies', icon: 'foe:fly', time: 8, mods: { spawn: .3 } },
  { id: 'swollen', name: 'Swollen', icon: 'balloon', time: 7, mods: { size: .5 } },
  { id: 'broke', name: 'Pickpocketed', icon: 'money', time: 12, mods: { gold: -.8, magnet: -.4 } },
  { id: 'spooked', name: 'Spooked', icon: 'scared', time: 5, mods: { crit: -.5, might: -.2 } },
  { id: 'feverish', name: 'Fever', icon: 'sick', time: 5, mods: { regen: -3.5 } },
  { id: 'reversed', name: 'Backwards Pants', icon: 'swap', time: 3, flag: 'reverse', text: 'Controls reversed', mods: {} },
];

// Enemies. Stages decide who shows up and when. ail = ailment caused by a touch or shot.
// ai: chase, weave, slide, shoot, charge, split, hop, circle, phase, blink, bomb, heal, nest.
export const ENEMIES = [
  { id: 'germ', name: 'Germ', hp: 13, dmg: 7, speed: 62, r: 15, xp: 1, ai: 'chase', color: '#7ccf5a' },
  { id: 'fly', name: 'Bathroom Fly', hp: 8, dmg: 5, speed: 112, r: 11, xp: 1, ai: 'weave', color: '#55607a' },
  { id: 'rat', name: 'Sewer Rat', hp: 14, dmg: 8, speed: 98, r: 14, xp: 1, ai: 'chase', color: '#9a8578' },
  { id: 'sock', name: 'Lost Sock', hp: 16, dmg: 7, speed: 78, r: 15, xp: 1, ai: 'hop', color: '#f4f0e6', ail: 'smelly' },
  { id: 'flake', name: 'Mean Snowflake', hp: 11, dmg: 6, speed: 84, r: 13, xp: 1, ai: 'weave', color: '#d3f3ff', ail: 'cold' },
  { id: 'soap', name: 'Loose Soap', hp: 22, dmg: 9, speed: 74, r: 17, xp: 2, ai: 'slide', color: '#f3a6c8', ail: 'slippery' },
  { id: 'gummy', name: 'Sour Gummy', hp: 20, dmg: 8, speed: 72, r: 15, xp: 2, ai: 'hop', color: '#ff7b7b', ail: 'sticky' },
  { id: 'flipflop', name: 'Flip-Flop', hp: 26, dmg: 11, speed: 92, r: 17, xp: 2, ai: 'hop', color: '#35b9c9' },
  { id: 'towel', name: 'Damp Towel', hp: 30, dmg: 9, speed: 64, r: 18, xp: 2, ai: 'weave', color: '#8fc4ee', ail: 'soaked' },
  { id: 'sponge', name: 'Used Sponge', hp: 46, dmg: 11, speed: 47, r: 21, xp: 3, ai: 'chase', color: '#f3cd4b', ail: 'soaked' },
  { id: 'spritz', name: 'Trigger Spritzer', hp: 26, dmg: 10, speed: 56, r: 18, xp: 3, ai: 'shoot', color: '#58b7e8', ail: 'chafed' },
  { id: 'crab', name: 'Beach Crab', hp: 38, dmg: 12, speed: 90, r: 17, xp: 3, ai: 'circle', color: '#f2674a', ail: 'itchy' },
  { id: 'ghost', name: 'Toilet Ghost', hp: 34, dmg: 11, speed: 66, r: 18, xp: 3, ai: 'phase', color: '#e6e9ff', ail: 'spooked' },
  { id: 'bathbomb', name: 'Bath Bomb', hp: 24, dmg: 18, speed: 82, r: 16, xp: 3, ai: 'bomb', color: '#b48be8' },
  { id: 'brush', name: 'Angry Brush', hp: 40, dmg: 14, speed: 60, r: 18, xp: 3, ai: 'charge', color: '#e9eef2', ail: 'itchy' },
  { id: 'fries', name: 'Salty Fries', hp: 42, dmg: 9, speed: 52, r: 18, xp: 4, ai: 'shoot', shots: 3, color: '#e8453c', ail: 'swollen' },
  { id: 'glove', name: 'Rubber Glove', hp: 55, dmg: 13, speed: 80, r: 19, xp: 4, ai: 'chase', color: '#ffb02e', ail: 'cramps' },
  { id: 'gull', name: 'Thieving Gull', hp: 44, dmg: 12, speed: 88, r: 18, xp: 4, ai: 'charge', color: '#f7f7f2', ail: 'broke' },
  { id: 'imp', name: 'Heartburn Imp', hp: 48, dmg: 12, speed: 70, r: 17, xp: 4, ai: 'shoot', color: '#f0503c', ail: 'feverish' },
  { id: 'alien', name: 'Probe Technician', hp: 52, dmg: 13, speed: 64, r: 18, xp: 4, ai: 'blink', color: '#8df0a0', ail: 'reversed' },
  { id: 'cupcake', name: 'Nurse Cupcake', hp: 58, dmg: 8, speed: 50, r: 18, xp: 5, ai: 'heal', color: '#ffc2dc', ail: 'sticky' },
  { id: 'blob', name: 'Bleach Blob', hp: 70, dmg: 12, speed: 50, r: 25, xp: 4, ai: 'split', color: '#c7f1ea', ail: 'dizzy' },
  { id: 'mudling', name: 'Mudling', hp: 74, dmg: 13, speed: 48, r: 24, xp: 4, ai: 'split', color: '#8a6242', ail: 'sticky' },
  { id: 'nest', name: 'Fly Nest', hp: 120, dmg: 8, speed: 12, r: 24, xp: 8, ai: 'nest', color: '#a68a5b' },
  { id: 'snowman', name: 'Yellow Snowman', hp: 80, dmg: 13, speed: 46, r: 22, xp: 5, ai: 'shoot', color: '#fff3a8', ail: 'cold' },
  { id: 'roomba', name: 'Rogue Vacuum', hp: 95, dmg: 16, speed: 72, r: 22, xp: 5, ai: 'charge', color: '#4a5568', ail: 'blocked' },
  { id: 'mask', name: 'Hygiene Officer', hp: 75, dmg: 14, speed: 62, r: 20, xp: 5, ai: 'shoot', color: '#9ad7c4', ail: 'clogged' },
  { id: 'burger', name: 'Floor Burger', hp: 130, dmg: 16, speed: 54, r: 24, xp: 6, ai: 'chase', color: '#d9924a', ail: 'swollen' },
  { id: 'dumbbell', name: 'Dumb Bell', hp: 140, dmg: 20, speed: 56, r: 23, xp: 7, ai: 'charge', color: '#59606f', ail: 'cramps' },
  { id: 'mop', name: 'Haunted Mop', hp: 150, dmg: 18, speed: 58, r: 24, xp: 7, ai: 'weave', color: '#b99ee0', ail: 'shrunk' },
  { id: 'gator', name: 'Flushed Gator', hp: 170, dmg: 21, speed: 60, r: 26, xp: 8, ai: 'charge', color: '#5fa052', ail: 'chafed' },
  { id: 'tank', name: 'Armored Bin', hp: 260, dmg: 22, speed: 40, r: 28, xp: 10, ai: 'chase', color: '#6b8a75', ail: 'butter' },
  // The Craps Table
  { id: 'die', name: 'Loaded Die', hp: 20, dmg: 9, speed: 80, r: 15, xp: 2, ai: 'hop', color: '#e8443f' },
  { id: 'chip', name: 'Hot Chip', hp: 30, dmg: 10, speed: 82, r: 16, xp: 2, ai: 'slide', color: '#3f6fd8', ail: 'broke' },
  { id: 'card', words: true, name: 'Card Shark', hp: 42, dmg: 12, speed: 70, r: 18, xp: 4, ai: 'blink', color: '#fffdf4', ail: 'dizzy' },
  { id: 'snakeeyes', name: 'Snake Eyes', hp: 44, dmg: 11, speed: 60, r: 19, xp: 4, ai: 'shoot', color: '#5fae4a', ail: 'spooked' },
  { id: 'stickman', name: 'Stickman', hp: 70, dmg: 14, speed: 66, r: 20, xp: 5, ai: 'circle', color: '#7d2338', ail: 'reversed' },
  { id: 'boxcar', name: 'Boxcar', hp: 150, dmg: 20, speed: 58, r: 25, xp: 7, ai: 'charge', color: '#b5483a' },
  { id: 'slot', words: true, name: 'One-Armed Bandit', hp: 230, dmg: 17, speed: 38, r: 27, xp: 10, ai: 'shoot', shots: 3, color: '#d9a02f', ail: 'broke' },
  // Public Stool
  { id: 'armband', name: 'Water Wing', hp: 14, dmg: 7, speed: 76, r: 14, xp: 1, ai: 'hop', color: '#ff8a2a' },
  { id: 'bandage', name: 'Floating Band-Aid', hp: 26, dmg: 8, speed: 70, r: 16, xp: 2, ai: 'slide', color: '#e9b98c', ail: 'sticky' },
  { id: 'meanduck', name: 'Evil Rubber Duck', hp: 40, dmg: 10, speed: 58, r: 18, xp: 3, ai: 'shoot', color: '#ffd23f', ail: 'soaked' },
  { id: 'candybar', words: true, name: 'Suspicious Candy Bar', hp: 34, dmg: 20, speed: 78, r: 17, xp: 4, ai: 'bomb', color: '#6b4028' },
  { id: 'noodle', name: 'Pool Noodle', hp: 62, dmg: 13, speed: 66, r: 20, xp: 4, ai: 'weave', color: '#3fc46a', ail: 'chafed' },
  { id: 'snorkel', name: 'Snorkeler', hp: 72, dmg: 14, speed: 64, r: 19, xp: 5, ai: 'phase', color: '#2f8fd0', ail: 'spooked' },
  { id: 'flamingo', name: 'Flamingo Float', hp: 145, dmg: 19, speed: 62, r: 25, xp: 7, ai: 'charge', color: '#ff7fb0', ail: 'swollen' },
  // The Gross-ery Store
  { id: 'expired', words: true, name: 'Expired Poopond', hp: 14, dmg: 7, speed: 84, r: 14, xp: 1, ai: 'weave', color: '#fff1a8', ail: 'broke' },
  { id: 'egg', name: 'Bad Egg', hp: 22, dmg: 9, speed: 76, r: 15, xp: 2, ai: 'hop', color: '#fff6e3', ail: 'smelly' },
  { id: 'banana', name: 'Slick Banana', hp: 32, dmg: 10, speed: 78, r: 17, xp: 2, ai: 'slide', color: '#ffdb3d', ail: 'slippery' },
  { id: 'beans', name: 'Bean Can', hp: 40, dmg: 10, speed: 54, r: 18, xp: 4, ai: 'shoot', shots: 2, color: '#3f8fbf', ail: 'cramps' },
  { id: 'pricegun', words: true, name: 'Price Gun', hp: 68, dmg: 13, speed: 60, r: 19, xp: 5, ai: 'shoot', color: '#ff7a3c', ail: 'shrunk' },
  { id: 'cart', name: 'Runaway Cart', hp: 74, dmg: 17, speed: 70, r: 22, xp: 5, ai: 'charge', color: '#aab7c4' },
  { id: 'lobster', name: 'Tank Lobster', hp: 80, dmg: 15, speed: 82, r: 21, xp: 6, ai: 'circle', color: '#d8402f', ail: 'swollen' },
  { id: 'baguette', name: 'Stale Baguette', hp: 170, dmg: 20, speed: 48, r: 27, xp: 9, ai: 'chase', color: '#d59a4c', ail: 'cramps' },
  // World Wide Wipe
  { id: 'bug', name: 'Computer Bug', hp: 13, dmg: 7, speed: 88, r: 14, xp: 1, ai: 'weave', color: '#7dff9a' },
  { id: 'spam', name: 'Spam Mail', hp: 24, dmg: 8, speed: 76, r: 16, xp: 2, ai: 'slide', color: '#fffdf4', ail: 'broke' },
  { id: 'cookie', name: 'Third-Party Cookie', hp: 36, dmg: 10, speed: 72, r: 17, xp: 3, ai: 'chase', color: '#c98a4a', ail: 'sticky' },
  { id: 'cursor', name: 'Stray Cursor', hp: 40, dmg: 13, speed: 70, r: 17, xp: 3, ai: 'charge', color: '#ffffff', ail: 'reversed' },
  { id: 'phish', name: 'Phishing Phish', hp: 46, dmg: 11, speed: 58, r: 19, xp: 4, ai: 'shoot', color: '#ff9a3c', ail: 'broke' },
  { id: 'popup', name: 'Pop-Up', words: true, hp: 64, dmg: 12, speed: 54, r: 22, xp: 4, ai: 'split', color: '#e9edf2', ail: 'dizzy' },
  { id: 'worm', name: 'Worm', hp: 82, dmg: 14, speed: 80, r: 20, xp: 6, ai: 'circle', color: '#c65fd8', ail: 'itchy' },
  { id: 'trojan', name: 'Trojan Horse', hp: 145, dmg: 20, speed: 58, r: 25, xp: 7, ai: 'charge', color: '#b98048', ail: 'cramps' },
  { id: 'captcha', name: 'Captcha', words: true, hp: 210, dmg: 17, speed: 40, r: 27, xp: 10, ai: 'shoot', shots: 3, color: '#f4f6f8', ail: 'blocked' },
  { id: 'dirtydiaper', name: 'Dirty Diaper', hp: 40, dmg: 17, speed: 76, r: 18, xp: 3, ai: 'bomb', color: '#f2f0e4', ail: 'smelly' },
  // Regulars of the eight older stages
  { id: 'beaker', name: 'Boiling Beaker', hp: 26, dmg: 8, speed: 58, r: 16, xp: 3, ai: 'shoot', color: '#5fd0c0', ail: 'feverish' },
  { id: 'labcoat', name: 'Empty Lab Coat', hp: 32, dmg: 9, speed: 68, r: 18, xp: 3, ai: 'phase', color: '#f4f8fa', ail: 'spooked' },
  { id: 'syringe', name: 'Booster Shot', hp: 39, dmg: 10, speed: 74, r: 17, xp: 4, ai: 'charge', color: '#8fd8f0', ail: 'itchy' },
  { id: 'culture', name: 'Petri Dish', hp: 63, dmg: 10, speed: 50, r: 20, xp: 5, ai: 'split', color: '#c9a0e8', ail: 'smelly' },
  { id: 'memo', name: 'Passive-Aggressive Memo', words: true, hp: 11, dmg: 6, speed: 86, r: 14, xp: 1, ai: 'weave', color: '#fff3a0', ail: 'spooked' },
  { id: 'stapler', name: 'Stapler', hp: 31, dmg: 8, speed: 60, r: 17, xp: 3, ai: 'shoot', color: '#d8433c', ail: 'chafed' },
  { id: 'necktie', name: 'Strangling Tie', hp: 39, dmg: 10, speed: 86, r: 18, xp: 4, ai: 'circle', color: '#3f62b5', ail: 'butter' },
  { id: 'chair', name: 'Swivel Chair', hp: 88, dmg: 14, speed: 70, r: 23, xp: 5, ai: 'charge', color: '#4a4f63', ail: 'dizzy' },
  { id: 'dodgeball', name: 'Dodgeball', hp: 29, dmg: 10, speed: 84, r: 16, xp: 3, ai: 'charge', color: '#e2523c', ail: 'dizzy' },
  { id: 'jumprope', name: 'Jump Rope', hp: 36, dmg: 9, speed: 88, r: 17, xp: 3, ai: 'circle', color: '#3fb0d8', ail: 'cramps' },
  { id: 'shaker', name: 'Protein Shaker', hp: 31, dmg: 15, speed: 76, r: 16, xp: 3, ai: 'bomb', color: '#5a5f78' },
  { id: 'kettle', name: 'Kettlebell', hp: 78, dmg: 14, speed: 66, r: 21, xp: 5, ai: 'hop', color: '#3d4252', ail: 'cramps' },
  { id: 'glowstick', name: 'Glow Stick', hp: 13, dmg: 6, speed: 92, r: 13, xp: 1, ai: 'weave', color: '#8dff5a', ail: 'dizzy' },
  { id: 'tentling', name: 'Wandering Tent', hp: 48, dmg: 10, speed: 60, r: 20, xp: 4, ai: 'blink', color: '#ff9a3c', ail: 'spooked' },
  { id: 'speaker', name: 'Blown Speaker', shots: 3, hp: 83, dmg: 9, speed: 44, r: 23, xp: 5, ai: 'shoot', color: '#3b3f52', ail: 'dizzy' },
  { id: 'stall', name: 'Walking Stall', hp: 162, dmg: 15, speed: 56, r: 27, xp: 7, ai: 'charge', color: '#3f9a6a', ail: 'smelly' },
  { id: 'pancake', name: 'Flipped Pancake', hp: 20, dmg: 7, speed: 78, r: 16, xp: 2, ai: 'hop', color: '#e8b465', ail: 'sticky' },
  { id: 'ketchup', name: 'Ketchup Bottle', hp: 31, dmg: 8, speed: 56, r: 16, xp: 3, ai: 'shoot', color: '#d8322f', ail: 'slippery' },
  { id: 'meatball', name: 'Rolling Meatball', hp: 61, dmg: 12, speed: 74, r: 20, xp: 4, ai: 'charge', color: '#8f4a2c', ail: 'swollen' },
  { id: 'milkshake', name: 'Curdled Milkshake', hp: 71, dmg: 10, speed: 50, r: 21, xp: 5, ai: 'split', color: '#ffc4d8', ail: 'cold' },
  { id: 'floater', name: 'Floater', hp: 17, dmg: 7, speed: 78, r: 15, xp: 2, ai: 'hop', color: '#8a5630', ail: 'smelly' },
  { id: 'wipe', name: 'Unflushable Wipe', hp: 31, dmg: 7, speed: 72, r: 18, xp: 3, ai: 'weave', color: '#eaf4f6', ail: 'blocked' },
  { id: 'shroom', name: 'Pipe Mushroom', hp: 37, dmg: 14, speed: 70, r: 17, xp: 3, ai: 'bomb', color: '#d86a4a' },
  { id: 'manhole', name: 'Loose Manhole', hp: 82, dmg: 13, speed: 80, r: 22, xp: 5, ai: 'slide', color: '#6d7480', ail: 'cramps' },
  { id: 'bat', name: 'Bathroom Bat', hp: 19, dmg: 6, speed: 98, r: 15, xp: 2, ai: 'circle', color: '#6d5a96', ail: 'spooked' },
  { id: 'waxman', name: 'Rude Candle', hp: 32, dmg: 8, speed: 54, r: 16, xp: 3, ai: 'shoot', color: '#f0e2c0', ail: 'feverish' },
  { id: 'skully', name: 'Toilet Skull', hp: 46, dmg: 10, speed: 72, r: 18, xp: 4, ai: 'hop', color: '#f2ecdc', ail: 'spooked' },
  { id: 'badmirror', name: 'Cursed Mirror', hp: 65, dmg: 11, speed: 60, r: 21, xp: 5, ai: 'blink', color: '#b08a3c', ail: 'reversed' },
  { id: 'diaper', name: 'Space Diaper', hp: 15, dmg: 6, speed: 86, r: 16, xp: 2, ai: 'weave', color: '#f6f8ff', ail: 'smelly' },
  { id: 'raygun', name: 'Ray Gun', hp: 37, dmg: 9, speed: 60, r: 17, xp: 3, ai: 'shoot', color: '#e2643c', ail: 'shrunk' },
  { id: 'oldsat', name: 'Lost Satellite', hp: 54, dmg: 10, speed: 80, r: 21, xp: 4, ai: 'circle', color: '#c9d2de', ail: 'reversed' },
  { id: 'moonrock', name: 'Moon Rock', hp: 83, dmg: 12, speed: 48, r: 23, xp: 5, ai: 'split', color: '#a9a4b8', ail: 'cramps' },
  // Commodus
  { id: 'loosechange', name: 'Loose Change', hp: 15, dmg: 7, speed: 86, r: 14, xp: 1, ai: 'slide', color: '#ffd24a' },
  { id: 'stoolpigeon', name: 'Stool Pigeon', hp: 18, dmg: 8, speed: 82, r: 15, xp: 2, ai: 'weave', color: '#8f9bb8', ail: 'spooked' },
  { id: 'amphora', name: 'Potty Amphora', hp: 34, dmg: 14, speed: 72, r: 18, xp: 3, ai: 'bomb', color: '#d9703a', ail: 'smelly' },
  { id: 'toga', name: 'Unattended Toga', hp: 40, dmg: 10, speed: 70, r: 18, xp: 3, ai: 'phase', color: '#fdf8ee', ail: 'spooked' },
  { id: 'cherub', name: 'Overserved Cherub', hp: 46, dmg: 10, speed: 62, r: 17, xp: 4, ai: 'shoot', color: '#f6c6a8', ail: 'dizzy' },
  { id: 'harpy', name: 'Comp Harpy', hp: 58, dmg: 11, speed: 90, r: 18, xp: 4, ai: 'circle', color: '#8a5fc0', ail: 'broke' },
  { id: 'gorgonzola', name: 'Gorgon-zola', hp: 88, dmg: 13, speed: 54, r: 22, xp: 5, ai: 'split', color: '#f3dc8a', ail: 'smelly' },
  { id: 'seatguard', words: true, name: 'Spartan Seat Guard', hp: 130, dmg: 16, speed: 56, r: 22, xp: 7, ai: 'chase', color: '#c4304e' },
  { id: 'bust', name: 'Marble Bust', hp: 260, dmg: 20, speed: 46, r: 27, xp: 11, ai: 'charge', color: '#f3efe6' },
];
/** One line per behaviour, for the introduction screens. */
export const AI_TEXT = { chase: 'Walks straight at you', weave: 'Weaves from side to side', slide: 'Slides past and turns around', shoot: 'Shoots from a distance', charge: 'Lines up, then charges', split: 'Splits in two', hop: 'Jumps at you', circle: 'Circles around you', phase: 'Turns invisible and untouchable', blink: 'Teleports next to you', bomb: 'Blows up next to you', heal: 'Heals the others', nest: 'Keeps spawning flies' };
/** The rare one that runs away. Catch it. */
export const GOBLIN = { id: 'roach', name: 'Golden Roach', hp: 60, dmg: 1, speed: 128, r: 16, xp: 12, ai: 'flee', color: '#ffcf3f' };

// Boss strength comes from the slot they appear in; a boss only brings its style.
/** Supers unlock at this level. */
export const SUPER_LEVEL = 6;
export const BOSS_SLOTS = [{ at: 180, hp: 1500, dmg: 18, xp: 60 }, { at: 360, hp: 4800, dmg: 20, xp: 120 }, { at: 540, hp: 12500, dmg: 24, xp: 200 }, { at: 720, hp: 23000, dmg: 28, xp: 300 }, { at: 900, hp: 40000, dmg: 32, xp: 450 }];
/** What overtime bosses, their little versions and late secret bosses are measured by. */
export const LATE_SLOT = { at: 900, hp: 27000, dmg: 28, xp: 400 };
export const BOSSES = [
  { id: 'teal', name: 'Teal Cassidy', quote: 'Read the plate, sweetheart.', speed: 74, tough: 0.9, hit: 1.05, r: 62, color: '#35b3bd', moves: ['charge', 'cooler', 'charge', 'ring', 'cooler'], ail: 'itchy', trike: true, wheels: 4, tall: 38, reward: 'cooler', charging: 'On your left!', last: 'Tell the bench I love her.',
    bio: 'Sold ice pops on the boardwalk for 31 years, until the city banned vendors and fined him $40. He never paid. His plate was meant to say "BAD SASS". Spins out if he drives over his own spilled drinks.' },
  { id: 'janitor', name: 'The Night Janitor', quote: 'Who made this mess in here?!', speed: 58, r: 48, color: '#4f7fc0', moves: ['mop', 'charge', 'mop', 'ring'], ail: 'soaked', lines: ['Who made this mess in here?!', 'I JUST mopped that!', 'Not on my shift!'] },
  { id: 'inspector', name: 'The Health Inspector', quote: 'I am shutting this place down.', speed: 62, tough: 0.9, hit: 1, r: 48, color: '#e4e6ea', moves: ['aimed', 'summon', 'ring'], ail: 'clogged' },
  { id: 'plumber', name: 'The Rogue Plumber', quote: 'You are the clog.', speed: 68, tough: 1, hit: 1.05, r: 54, color: '#d8604c', moves: ['charge', 'aimed', 'charge', 'summon'], ail: 'blocked' },
  { id: 'throne', name: 'The Porcelain God', quote: 'You dare sit upon me?', speed: 52, tough: 1.3, hit: 0.95, r: 72, color: '#f2f3ea', moves: ['ring', 'summon', 'aimed', 'charge', 'spiral'], ail: 'dizzy' },
  { id: 'coach', words: true, name: 'Coach Sweatband', quote: 'Drop and give me number two!', speed: 74, tough: 0.9, hit: 1.15, r: 52, color: '#f08a3c', moves: ['charge', 'charge', 'wall'], ail: 'cramps' },
  { id: 'flylord', name: 'Lord of the Flies', quote: 'Something smells delicious.', speed: 70, tough: 0.85, hit: 0.95, r: 56, color: '#5b6b4a', moves: ['summon', 'aimed', 'ring', 'summon'], ail: 'smelly' },
  { id: 'chef', name: 'Chef Salmonella', quote: 'Table for one. You are the special.', speed: 58, tough: 0.95, hit: 1.05, r: 54, color: '#fbfbf5', moves: ['mines', 'aimed', 'wall'], ail: 'feverish' },
  { id: 'sludge', name: 'The Fatberg', quote: 'You flushed me. I came back.', speed: 40, tough: 1.5, hit: 0.9, r: 74, color: '#c9b98a', moves: ['mines', 'pull', 'ring', 'summon'], ail: 'sticky' },
  { id: 'kraken', name: 'The Loo Kraken', quote: 'The bowl goes deeper than you think.', speed: 54, tough: 1.15, hit: 1, r: 68, color: '#8a5fc0', moves: ['pull', 'spiral', 'wall'], ail: 'soaked' },
  { id: 'yeti', name: 'The Abominable Blowman', quote: 'Close the door. You are letting the cold out.', speed: 62, tough: 1.2, hit: 1.1, r: 64, color: '#e2f4ff', moves: ['wall', 'charge', 'ring', 'mines'], ail: 'cold' },
  { id: 'phantom', name: 'The Phantom Flusher', quote: 'Did you hear a flush?', speed: 70, tough: 0.75, hit: 0.95, r: 58, color: '#b9b4ea', moves: ['blink', 'ring', 'blink', 'aimed'], ail: 'spooked' },
  { id: 'baby', name: 'The Big Baby', quote: 'WAAAAAAH! CHANGE ME!', speed: 56, tough: 1.1, hit: 0.95, r: 62, color: '#f6c6a4', moves: ['diapers', 'charge', 'tantrum', 'diapers', 'stomp'], ail: 'smelly' },
  { id: 'unicorn', name: 'Princess Sparklebutt', quote: 'Everyone poops glitter eventually.', speed: 80, tough: 0.8, hit: 1.15, r: 60, color: '#ffd9f0', moves: ['charge', 'spiral', 'mines', 'summon'], ail: 'dizzy' },
  { id: 'devil', name: 'The Lord of Burn', quote: 'You should not have ordered the curry.', speed: 64, tough: 1.1, hit: 1.2, r: 68, color: '#d63a30', moves: ['mines', 'wall', 'spiral', 'charge'], ail: 'feverish' },
  { id: 'ufo', name: 'The Mothership', quote: 'Prepare the specimen for probing.', speed: 60, tough: 1.1, hit: 1, r: 72, color: '#9fb4c8', moves: ['pull', 'blink', 'ring', 'aimed', 'summon'], ail: 'reversed' },
  { id: 'pitboss', name: 'The Pit Boss', quote: 'We do not care for winners here.', speed: 62, tough: 1, hit: 1.05, r: 52, color: '#2f3a52', moves: ['aimed', 'summon', 'cross', 'charge'], ail: 'broke', last: 'Comp them a buffet.' },
  { id: 'ladyluck', name: 'Lady Bad Luck', quote: 'Not tonight, darling.', speed: 82, tough: 0.7, hit: 1.2, r: 54, color: '#8a3fb0', moves: ['blink', 'rain', 'spiral', 'blink', 'aimed'], ail: 'dizzy', rain: 'dice' },
  { id: 'hardeight', name: 'The Hard Eight', quote: 'Four and four. The hard way.', speed: 66, tough: 1.15, hit: 1.15, r: 60, color: '#d8322f', moves: ['stomp', 'cross', 'stomp', 'wall'], ail: 'chafed' },
  { id: 'bigone', words: true, name: 'The Big One', quote: 'I have been building up for weeks.', speed: 48, tough: 1.6, hit: 1.1, r: 80, color: '#8a5630', moves: ['charge', 'rain', 'stomp', 'ring', 'summon', 'charge', 'mines'], ail: 'clogged', rain: 'poop', charging: 'Here it comes!', last: 'What a relief.' },
  { id: 'lifeguard', words: true, name: 'The Lifeguard', quote: 'NO RUNNING!', speed: 74, tough: 0.85, hit: 1.05, r: 52, color: '#e5383b', moves: ['aimed', 'charge', 'ring', 'summon'], ail: 'soaked', charging: 'I said WALK!', last: 'My shift ends at five.' },
  { id: 'carl', name: 'Cannonball Carl', quote: 'Everybody back up. Further.', speed: 60, tough: 1.2, hit: 1.1, r: 64, color: '#efb68c', moves: ['stomp', 'ring', 'stomp', 'rain', 'stomp'], ail: 'soaked', rain: 'drops', last: 'Did you see that one?' },
  { id: 'filter', name: 'The Filter', quote: 'I have seen what you people leave in here.', speed: 50, tough: 1.35, hit: 1, r: 74, color: '#7f97a3', moves: ['pull', 'spiral', 'mines', 'pull', 'ring', 'summon'], ail: 'clogged' },
  { id: 'butcher', words: true, name: 'The Butcher', quote: 'Now serving number two.', speed: 64, tough: 0.95, hit: 1.2, r: 56, color: '#f7f3ea', moves: ['charge', 'rain', 'aimed', 'charge'], ail: 'chafed', rain: 'bone', charging: 'Next!' },
  { id: 'queen', name: 'The Poopond Queen', quote: 'This one says free.', speed: 68, tough: 0.75, hit: 1.05, r: 54, color: '#e06aa8', moves: ['rain', 'aimed', 'summon', 'spiral'], ail: 'broke', rain: 'poopond' },
  { id: 'manager', words: true, name: 'The Store Manager', quote: 'You asked to see me?', speed: 60, tough: 0.85, hit: 0.95, r: 54, color: '#2f8f5b', moves: ['wall', 'summon', 'cross', 'aimed'], ail: 'reversed', last: 'The customer was right.' },
  { id: 'checkout', name: 'Self-Checkout', quote: 'Unexpected item in the bagging area.', speed: 48, tough: 1.3, hit: 1, r: 72, color: '#dfe6ec', moves: ['cross', 'aimed', 'spiral', 'wall', 'rain', 'ring'], ail: 'shrunk', rain: 'poopond', last: 'Please wait for assistance.' },
  { id: 'loading', name: 'The Loading Wheel', quote: 'Please wait. Please wait. Please wait.', speed: 58, tough: 0.9, hit: 1, r: 54, color: '#4cbde4', moves: ['spiral', 'ring', 'pull', 'spiral'], ail: 'dizzy', last: '99 percent...' },
  { id: 'troll', name: 'The Internet Troll', quote: 'Reply to me. REPLY TO ME.', speed: 66, tough: 0.8, hit: 1, r: 58, color: '#6fae52', moves: ['aimed', 'rain', 'summon', 'charge'], ail: 'chafed', rain: 'poop', charging: 'First!', last: 'I was only joking.' },
  { id: 'bluescreen', name: 'The Blue Screen', words: true, quote: 'Your butt ran into a problem.', speed: 56, tough: 1.1, hit: 1.1, r: 62, color: '#1f6fd8', moves: ['wall', 'cross', 'blink', 'aimed'], ail: 'reversed' },
  { id: 'deadpixel', name: 'The Dead Pixel', quote: 'One man’s pixel is another man’s butthole', speed: 60, tough: 1.25, hit: 1.1, r: 74, color: '#ffae8c', moves: ['blink', 'rain', 'wall', 'ring', 'summon', 'cross', 'spiral'], ail: 'shrunk', rain: 'pixel', last: 'Zoom... and... enhance.' },
  // The ones who arrived when runs grew to fifteen minutes. Drawn in run-cast4.mjs.
  { id: 'professor', name: 'Professor Plop', quote: 'For science. And for spite.', speed: 60, tough: 0.95, hit: 1.05, r: 54, color: '#f7fbfc', moves: ['spills', 'aimed', 'chase', 'ring'], ail: 'itchy', rain: 'flask', shout: 'Do not lick the floor!', last: 'Write that down.' },
  { id: 'hr', words: true, name: 'Helen From HR', quote: 'This will go on your permanent record.', speed: 62, tough: 0.85, hit: 0.95, r: 52, color: '#e0629a', moves: ['aimed', 'cage', 'summon', 'chase'], ail: 'cramps', rain: 'paper', shout: 'Quick word? In here?', last: 'We wish you well in your future endeavors.' },
  { id: 'copier', name: 'The Copier', quote: 'Paper jam. Your fault.', speed: 46, tough: 1.25, hit: 1, r: 66, color: '#d9dee6', moves: ['sweep', 'wall', 'spiral', 'summon'], ail: 'blocked', rain: 'paper', shout: 'Scanning...', last: 'PC LOAD BUTTER.' },
  { id: 'auditor', name: 'The Auditor', quote: 'You flushed nine times on Tuesday. Explain.', speed: 60, tough: 1.2, hit: 1.15, r: 62, color: '#2d3344', moves: ['sweep', 'cross', 'chase', 'wall', 'cage', 'aimed'], ail: 'broke', rain: 'calendar', shout: 'Line. By. Line.', last: 'The numbers... add up.' },
  { id: 'treadmill', name: 'The Dreadmill', quote: 'You have been standing still for four years.', speed: 68, tough: 1.1, hit: 1.05, r: 64, color: '#454c60', moves: ['sweep', 'charge', 'blow', 'sweep'], ail: 'cramps', rain: 'shoe', shout: 'Pick up the pace!', charging: 'Incline: 15!', last: 'Cool down... complete.' },
  { id: 'spotter', words: true, name: 'Brad the Spotter', quote: 'I got you, bro. I got you.', speed: 70, tough: 1.05, hit: 1.2, r: 62, color: '#ff8f3f', moves: ['stomp', 'ring', 'charge', 'cage', 'stomp'], ail: 'cramps', rain: 'foe:dumbbell', shout: 'One more rep!', charging: 'LIGHT WEIGHT!', last: 'All you, bro... all you.' },
  { id: 'bouncer', words: true, name: 'Tiny the Bouncer', quote: 'Not in those cheeks.', speed: 58, tough: 1.25, hit: 1.15, r: 64, color: '#26262f', moves: ['cage', 'charge', 'ring', 'charge'], ail: 'blocked', shout: 'You are not on the list.', charging: 'OUT!', last: 'Okay. You are on the list.' },
  { id: 'dj', name: 'DJ Dysentery', quote: 'Wait for the drop.', speed: 62, tough: 0.9, hit: 1, r: 58, color: '#8a4dff', moves: ['sprinkler', 'blow', 'ring', 'rain'], ail: 'dizzy', rain: 'note', shout: 'Here comes the drop!', last: 'One more song?' },
  { id: 'honeywagon', name: 'The Honey Wagon', quote: 'You fill them. I drink them.', speed: 56, tough: 1.3, hit: 1.15, r: 78, color: '#6fa04a', moves: ['charge', 'pull', 'rain', 'spills', 'charge', 'sprinkler'], ail: 'smelly', rain: 'poop', shout: 'Hose is loose!', charging: 'BEEP. BEEP. BEEP.', last: 'Tank... full.' },
  { id: 'waitress', words: true, name: 'Dot, Night Shift', quote: 'More coffee, hon? You are getting more coffee.', speed: 68, tough: 0.85, hit: 1, r: 52, color: '#ff9cc2', moves: ['spills', 'aimed', 'chase', 'aimed'], ail: 'feverish', rain: 'coffee', shout: 'Oops. Hot.', last: 'Leave the tip on the counter.' },
  { id: 'fryer', name: 'The Deep Fryer', quote: 'Everything is better battered.', speed: 44, tough: 1.3, hit: 1.1, r: 66, color: '#c8d2da', moves: ['mines', 'sprinkler', 'rain', 'spiral'], ail: 'feverish', rain: 'foe:fries', shout: 'Oil is hot!', last: 'Order... up...' },
  { id: 'patty', name: 'Mister Patty', quote: 'Hi kids! Who wants to be a meal?', speed: 66, tough: 1.2, hit: 1.15, r: 72, color: '#e8a24a', moves: ['stomp', 'rain', 'sweep', 'summon', 'stomp', 'cage'], ail: 'clogged', rain: 'foe:burger', shout: 'Do you want fries with THAT?', last: 'Collect... all... six...' },
  { id: 'sampler', name: 'The Sample Lady', quote: 'Only one per customer.', speed: 62, tough: 0.85, hit: 1, r: 52, color: '#e4f0f6', moves: ['rain', 'chase', 'summon', 'rain'], ail: 'sticky', rain: 'cheese', shout: 'I SAW you come back!', last: 'Take two. Go on.' },
  { id: 'forklift', name: 'Unlicensed Forklift', quote: 'Clean-up on aisle you.', speed: 72, tough: 1.2, hit: 1.2, r: 70, color: '#ffc12e', moves: ['charge', 'rain', 'charge', 'sweep'], ail: 'cramps', rain: 'bricks', shout: 'Heads up!', charging: 'HONK HONK!', last: 'I was certified in... spirit.' },
  { id: 'exterminator', name: 'The Exterminator', quote: 'I am here about the smell. It is you.', speed: 66, tough: 0.95, hit: 1.05, r: 56, color: '#e9d25a', moves: ['spills', 'sprinkler', 'aimed', 'blow'], ail: 'itchy', rain: 'skull', shout: 'Hold your breath!', last: 'Missed... a spot.' },
  { id: 'pipes', name: 'The Pipe Dream', quote: 'Drip. Drip. Drip.', speed: 54, tough: 1.25, hit: 1.05, r: 70, color: '#c98745', moves: ['pull', 'sprinkler', 'wall', 'chase'], ail: 'soaked', rain: 'drops', shout: 'Pressure is rising!', last: 'Drip...' },
  { id: 'sunburn', name: 'Sunburnt Steve', quote: 'I do not burn, I tan.', speed: 62, tough: 0.95, hit: 1.05, r: 58, color: '#f0584a', moves: ['charge', 'ring', 'aimed', 'spills'], ail: 'feverish', rain: 'bottle', shout: 'Who took my lotion?!', charging: 'HOT SAND! HOT SAND!', last: 'Do not. Slap. My back.' },
  { id: 'sandcastle', name: 'King of the Sandcastle', quote: 'Who dares step on my west wing?', speed: 46, tough: 1.4, hit: 1, r: 72, color: '#ecc98a', moves: ['stomp', 'cage', 'rain', 'wall'], ail: 'itchy', rain: 'shell', shout: 'Raise the walls!', last: 'The tide... already?' },
  { id: 'doris', name: 'Aqua Doris', quote: 'And kick! And kick! And KICK!', speed: 66, tough: 0.95, hit: 1.05, r: 56, color: '#ff6fa8', moves: ['ring', 'sprinkler', 'blow', 'ring'], ail: 'soaked', rain: 'duck', shout: 'Bigger splashes, ladies!', last: 'And... relax.' },
  { id: 'slide', name: 'The Slippery Slope', quote: 'One at a time. Head first.', speed: 52, tough: 1.25, hit: 1.05, r: 74, color: '#3fa9f0', moves: ['pull', 'spills', 'charge', 'spiral', 'pull'], ail: 'slippery', rain: 'drops', shout: 'Keep your arms inside!', charging: 'WHEEEE!', last: 'Ride is... closed.' },
  { id: 'penguin', name: 'The Emperor', quote: 'Kneel. Then slide.', speed: 72, tough: 0.9, hit: 1.05, r: 56, color: '#2f3a52', moves: ['charge', 'summon', 'ring', 'charge'], ail: 'cold', rain: 'fishbone', charging: 'BELLY FIRST!', last: 'My egg... who has my egg?' },
  { id: 'skier', name: 'Sven, Ski Instructor', quote: 'Pizza! Pizza! No! FRENCH FRIES!', speed: 84, tough: 0.85, hit: 1.1, r: 54, color: '#e0405a', moves: ['charge', 'chase', 'charge', 'wall'], ail: 'cold', rain: 'ice', shout: 'Follow my line!', charging: 'French fries!', last: 'You went pizza. I went... away.' },
  { id: 'icefisher', name: 'Gone Fishing Gus', quote: 'Shhh. You are scaring them.', speed: 52, tough: 1.15, hit: 1.05, r: 60, color: '#7a5636', moves: ['pull', 'aimed', 'spills', 'cage'], ail: 'cold', rain: 'fishbone', shout: 'Got a bite!', last: 'You should have seen the one that...' },
  { id: 'resurfacer', name: 'The Ice Machine', quote: 'Clear the rink. Slowly.', speed: 50, tough: 1.3, hit: 1.1, r: 74, color: '#4aa3d8', moves: ['sweep', 'charge', 'spills', 'sweep'], ail: 'cold', rain: 'ice', shout: 'Smooth. So smooth.', charging: 'Nine miles an hour!', last: 'Missed a... patch.' },
  { id: 'ghosthunter', name: 'Chad, Ghost Hunter', quote: 'Did you hear that? DUDE. Did you HEAR that?', speed: 74, tough: 0.85, hit: 0.95, r: 52, color: '#5f7a5a', moves: ['pull', 'aimed', 'blow', 'chase'], ail: 'spooked', rain: 'eye', shout: 'The needle is going crazy!', last: 'Was that... a cold spot?' },
  { id: 'mummy', name: 'Two-Ply the Mummy', quote: 'Who took... the end... of the roll?', speed: 48, tough: 1.2, hit: 1.05, r: 60, color: '#f4efe2', moves: ['cage', 'aimed', 'summon', 'chase'], ail: 'sticky', rain: 'roll', shout: 'You are wrapped up in this!', last: 'I am coming... undone.' },
  { id: 'count', name: 'Count Flushula', quote: 'I never drink... from the bowl.', speed: 76, tough: 0.9, hit: 1.1, r: 56, color: '#3a2350', moves: ['blink', 'chase', 'aimed', 'summon', 'blink'], ail: 'spooked', rain: 'foe:bat', shout: 'Look into my eyes!', last: 'Curtains! Close the curtains!' },
  { id: 'tub', name: 'The Haunted Bathtub', quote: 'Come in. The water is lovely.', speed: 54, tough: 1.25, hit: 1.05, r: 72, color: '#eef0ea', moves: ['pull', 'spills', 'stomp', 'sprinkler'], ail: 'soaked', rain: 'duck', shout: 'Bubbles?', last: 'Glug.' },
  { id: 'gingerbread', name: 'Gingerbread Gary', quote: 'You bit my ARM off!', speed: 78, tough: 0.85, hit: 1.1, r: 54, color: '#b8743a', moves: ['charge', 'chase', 'aimed', 'charge'], ail: 'sticky', rain: 'candy', shout: 'Run, run as fast as you can!', charging: 'My turn to bite!', last: 'Dunk me... in milk.' },
  { id: 'gumball', name: 'The Gumball Machine', quote: 'Insert butt to play.', speed: 46, tough: 1.25, hit: 1, r: 66, color: '#e8364f', moves: ['sprinkler', 'rain', 'spiral', 'ring'], ail: 'sticky', rain: 'candy', shout: 'Jackpot flavor!', last: 'Out of... order.' },
  { id: 'cake', name: 'The Wedding Cake', quote: 'You were NOT on the guest list.', speed: 48, tough: 1.35, hit: 1.05, r: 74, color: '#fff3ee', moves: ['cage', 'stomp', 'sweep', 'rain', 'summon'], ail: 'sticky', rain: 'foe:cupcake', shout: 'Nobody cuts me!', last: 'Something... borrowed.' },
  { id: 'magician', words: true, name: 'The Great Flushini', quote: 'Watch closely. Now you see it...', speed: 74, tough: 0.9, hit: 1.05, r: 54, color: '#5a2f9a', moves: ['blink', 'sprinkler', 'cage', 'chase', 'blink'], ail: 'reversed', rain: 'joker', shout: 'Pick a card. ANY card.', last: 'Ta... da.' },
  { id: 'astronaut', name: 'Major Leak', quote: 'Houston, it is loose in the cabin.', speed: 62, tough: 0.95, hit: 1, r: 58, color: '#f3f6f8', moves: ['sprinkler', 'charge', 'aimed', 'blow'], ail: 'soaked', rain: 'drops', shout: 'Suit is venting!', charging: 'Boosters!', last: 'Tell my wife... I needed a towel.' },
  { id: 'vactoilet', name: 'The Vacuum Toilet', quote: 'Please form a tight seal.', speed: 50, tough: 1.25, hit: 1.1, r: 68, color: '#cfd9e4', moves: ['pull', 'ring', 'pull', 'spiral'], ail: 'cramps', rain: 'bolt', last: 'Suction... lost.' },
  { id: 'meteorshower', name: 'The Meteor Shower', quote: 'Hot or cold? Trick question.', speed: 56, tough: 1.15, hit: 1.15, r: 68, color: '#b9c6d2', moves: ['rain', 'chase', 'mines', 'sweep'], ail: 'feverish', rain: 'meteor', shout: 'Lather. Rinse. Perish.', last: 'Water... pressure... low.' },
  { id: 'blackhole', name: 'The Black Hole', quote: 'Everything goes down eventually.', speed: 44, tough: 1.45, hit: 1.2, r: 80, color: '#8f5bff', moves: ['pull', 'spiral', 'cage', 'pull', 'ring', 'rain'], ail: 'dizzy', rain: 'moon', shout: 'No way out!', last: 'I feel... so full.' },
  { id: 'firewall', name: 'The Firewall', quote: 'You shall not download.', speed: 50, tough: 1.3, hit: 1.1, r: 70, color: '#c8452e', moves: ['wall', 'sweep', 'cage', 'wall'], ail: 'feverish', rain: 'lock', shout: 'Port closed!', last: 'Allow... once.' },
  { id: 'pepper', name: 'The Ghost Pepper', quote: 'You will feel me twice.', speed: 76, tough: 0.9, hit: 1.2, r: 56, color: '#e23420', moves: ['chase', 'blink', 'mines', 'aimed'], ail: 'feverish', rain: 'flame', shout: 'Wait for it...', last: 'See you... tomorrow.' },
  { id: 'cerberus', name: 'Cerbowlus', quote: 'Woof. Woof. Woof.', speed: 68, tough: 1.15, hit: 1.15, r: 68, color: '#8f3a34', moves: ['charge', 'aimed', 'ring', 'charge'], ail: 'chafed', rain: 'bone', charging: 'WALKIES!', last: 'Whimper. Whimper. Whimper.' },
  { id: 'ferryman', name: 'The Ferryman', quote: 'Exact change only.', speed: 52, tough: 1.05, hit: 1.05, r: 60, color: '#4a4460', moves: ['spills', 'chase', 'wall', 'summon'], ail: 'broke', rain: 'coin', shout: 'Mind the splash.', last: 'I needed a... holiday.' },
  { id: 'dryer', name: 'The Hand Dryer', quote: 'Your hands will never be dry.', speed: 56, tough: 1.2, hit: 1.15, r: 66, color: '#dfe5ea', moves: ['blow', 'sprinkler', 'sweep', 'blow'], ail: 'feverish', rain: 'flame', words: true, shout: 'PUSH BUTTON. RECEIVE WIND.', last: 'Wipe on... pants.' },
  // Commodus: the regulars first, then the management upstairs.
  { id: 'humancondition', words: true, name: 'The Human Condition', quote: 'I WAS PLAYING THAT ONE.', speed: 60, tough: .95, hit: 1, r: 54, color: '#d8463c', moves: ['charge', 'aimed', 'charge', 'ring'], ail: 'broke', charging: 'That one is about to hit!', last: 'One cent. I am up.' },
  { id: 'seatsaver', words: true, name: 'The Seat Saver', quote: 'They\'re all coming right back.', speed: 56, tough: .9, hit: 1, r: 54, color: '#b04fc0', moves: ['aimed', 'summon', 'cross', 'ring'], ail: 'blocked', last: 'I was only holding it for a friend.' },
  { id: 'slottech', words: true, name: 'The Slot Technician', quote: 'Who approved this wiring?', speed: 62, tough: 1, hit: 1.05, r: 54, color: '#8a2f45', moves: ['cross', 'wall', 'aimed', 'spiral'], ail: 'dizzy', last: 'Have you tried turning it off and on?' },
  { id: 'hermes', name: 'Hermes', quote: 'Sign here. Quickly.', speed: 92, tough: .75, hit: 1.1, r: 54, color: '#d8433a', moves: ['charge', 'blink', 'charge', 'aimed'], ail: 'butter', charging: 'Special delivery!', last: 'Return to sender.' },
  { id: 'midas', name: 'Midas', quote: 'I said everything.', speed: 48, tough: 1.3, hit: 1.1, r: 66, color: '#f0c03a', moves: ['stomp', 'rain', 'ring', 'pull'], ail: 'swollen', rain: 'coin', last: 'Not the seat. Not the SEAT.' },
  { id: 'medusa', name: 'Medusa', quote: 'Look right here, sweetheart.', speed: 58, tough: .95, hit: 1.1, r: 58, color: '#58a85a', moves: ['cross', 'aimed', 'spiral', 'summon'], ail: 'chafed', last: 'I chipped a nail.' },
  { id: 'atlas', name: 'Atlas', quote: 'Somebody hit collect.', speed: 46, tough: 1.4, hit: 1.15, r: 70, color: '#c98d66', moves: ['stomp', 'charge', 'ring', 'stomp'], ail: 'cramps', charging: 'Coming through!', last: 'Can somebody get my back?' },
  { id: 'zeus', words: true, name: 'Zeus', quote: 'WHO AUTHORIZED THAT PAYOUT?', speed: 54, tough: 1.5, hit: 1.15, r: 78, color: '#e9dcc3', moves: ['rain', 'cross', 'wall', 'spiral', 'stomp', 'summon'], ail: 'dizzy', rain: 'bolt', charging: 'MAKE WAY!', last: 'I need... a moment... alone.',
    bio: 'Lord of the sky, the throne and the slot floor. Invented the thunderclap to cover a noise. Has never once been told the odds, because the last person who tried is a statue now.' },
];

// Bosses take their health and damage from their slot; `tough` and `hit` multiply that, so each has its own character.
// Stages. foes are introduced in order at FOE_TIMES; bosses fill the five slots, last one final and at home on that stage.
// On stages with rivals the third is one of the pair, who arrive together. Nobody appears twice on a stage.
// patch: floor hazards; erupt: warned blasts; wind: gusts; dark: short sight; slip: low grip.
export const FOE_TIMES = [0, .6, 1.4, 2.3, 3.3, 4.3, 5.5, 6.8, 8.3, 10, 11.6];
/** A stage can keep its own hours: `slots` for its bosses, `times` for its enemies, `monsterAt` for what comes last. */
export const slotsOf = stage => stage.slots || BOSS_SLOTS, lengthOf = stage => slotsOf(stage).at(-1).at, monsterAt = stage => stage.monsterAt || 1800;
export const STAGES = [
  { id: 'lab', name: 'Sanitation Lab', icon: 'flask', text: 'No hazards.', mods: {}, floor: ['#6fc3c9', '#63b6bf'], line: '#4a9aa8', accent: '#d8f978', decor: ['flask', 'bottle', 'petri'], foes: ['germ', 'fly', 'soap', 'labcoat', 'glove', 'beaker', 'syringe', 'culture', 'roomba', 'mask', 'tank'], bosses: ['janitor', 'inspector', 'plumber', 'professor', 'throne'] },
  { id: 'office', name: 'Executive Washroom', icon: 'briefcase', text: 'No hazards. Tougher enemies and more coins.', mods: { gold: .4, foeHp: .05 }, floor: ['#c9b48b', '#bda67b'], line: '#9b845c', accent: '#ffe28a', decor: ['plant', 'briefcase', 'roll'], foes: ['germ', 'memo', 'fly', 'sponge', 'stapler', 'bathbomb', 'necktie', 'cupcake', 'chair', 'mask', 'tank'], bosses: ['janitor', 'hr', 'copier', 'inspector', 'auditor'] },
  { id: 'locker', name: 'Gym Locker Room', icon: 'foe:dumbbell', text: 'Steam jets burst from the floor.', mods: { speed: .05 }, erupt: 'steam', pattern: 'plank', floor: ['#b98658', '#ad7a4e'], line: '#8b5d38', accent: '#ffb35c', decor: ['basketball', 'shorts', 'soda'], foes: ['sock', 'fly', 'dodgeball', 'towel', 'soap', 'jumprope', 'shaker', 'spritz', 'dumbbell', 'kettle', 'mop'], bosses: ['janitor', 'plumber', 'treadmill', 'spotter', 'coach'] },
  { id: 'porta', name: 'Festival Porta-Potties', icon: 'tent', text: 'Deep mud slows you and the enemies.', mods: { spawn: .1, xp: .1 }, patch: 'mud', pattern: 'grass', floor: ['#7fae58', '#76a451'], line: '#628b43', accent: '#ff8dc0', decor: ['tent', 'guitar', 'boot'], foes: ['fly', 'glowstick', 'rat', 'towel', 'mudling', 'tentling', 'nest', 'speaker', 'burger', 'stall', 'tank'], bosses: ['teal', 'bouncer', 'dj', 'flylord', 'honeywagon'] },
  { id: 'diner', name: 'Greasy Diner', icon: 'foe:burger', text: 'Grease puddles are fast and very hard to steer on. Enemies slide on them too.', mods: { hp: 20, gold: .1, foeSpeed: .03 }, patch: 'grease', pattern: 'checker', floor: ['#f1e8dc', '#d9574f'], line: '#a8403c', accent: '#ffd84f', decor: ['salt', 'fork', 'cheese'], foes: ['rat', 'fly', 'pancake', 'sponge', 'ketchup', 'fries', 'bathbomb', 'meatball', 'burger', 'milkshake', 'nest'], bosses: ['waitress', 'flylord', 'chef', 'fryer', 'patty'] },
  { id: 'store', after: 'diner', name: 'The Gross-ery Store', icon: 'cart', text: 'Enemies drop Pooponds, each good for one offer. Everybody slides on spilled milk.', mods: { gold: .15, hp: 20 }, rule: 'pooponds', patch: 'milk', pattern: 'lino', floor: ['#eef0e6', '#dfe6d6'], line: '#bcc7b4', accent: '#8fd07a', decor: ['cart', 'milk', 'broccoli'], signs: ['AISLE 2', 'SALE', 'WET FLOOR', '10 ITEMS OR LESS'], foes: ['expired', 'egg', 'fly', 'banana', 'beans', 'rat', 'cart', 'pricegun', 'lobster', 'burger', 'baguette'], bosses: ['butcher', 'sampler', 'queen', 'forklift', 'checkout'] },
  { id: 'sewer', after: 'diner', name: 'The Sewers', icon: 'foe:rat', text: 'Sludge geysers burst from the floor.', mods: { luck: .15, foeSpeed: .06, foeHp: .1 }, erupt: 'sludge', pattern: 'brick', floor: ['#6b7a68', '#627160'], line: '#485646', accent: '#a7e04c', decor: ['bone', 'tire', 'fishbone'], foes: ['rat', 'germ', 'floater', 'wipe', 'mudling', 'shroom', 'blob', 'manhole', 'nest', 'gator', 'mop'], bosses: ['exterminator', 'flylord', 'plumber', 'pipes', 'sludge'] },
  { id: 'beach', name: 'Public Beach Toilet', icon: 'parasol', text: 'Strong gusts push you, the enemies and every shot.', mods: { gold: .2 }, wind: true, pattern: 'sand', floor: ['#efd9a0', '#ead296'], line: '#d6ba7c', accent: '#59c9e8', decor: ['shell', 'parasol', 'bucket'], foes: ['fly', 'towel', 'flipflop', 'soap', 'crab', 'gull', 'fries', 'crab', 'gull', 'burger', 'gator'], bosses: ['sunburn', 'baby', 'teal', 'sandcastle', 'kraken'] },
  { id: 'pool', after: 'beach', name: 'Public Stool', icon: 'floaty', text: 'In water you drift and enemies slow down. Your floaty bounces them off when you get hit. A whistle clears the pool now and then.', mods: { speed: .04, foeSpeed: .05 }, rule: 'swim', floaty: true, fit: 'floaty', patch: 'water', pattern: 'pool', floor: ['#cfeef2', '#bfe5ec'], line: '#94cdd8', accent: '#3fb6dc', decor: ['floaty', 'parasol', 'whistle'], signs: ['NO DIVING', 'NO RUNNING', 'DEEP END', '9 FT'], foes: ['armband', 'fly', 'towel', 'bandage', 'flipflop', 'meanduck', 'candybar', 'noodle', 'snorkel', 'blob', 'flamingo'], bosses: ['carl', 'doris', 'lifeguard', 'slide', 'filter'] },
  { id: 'frozen', after: 'beach', name: 'Frozen Outhouse', icon: 'foe:flake', text: 'Everybody slides on the ice, and gusts of wind push you around.', mods: { chill: .08, foeHp: .1 }, slip: true, wind: true, pattern: 'snow', floor: ['#dcedf5', '#d2e6f0'], line: '#b3cfdd', accent: '#6fb8e0', decor: ['pine', 'skis', 'mitten'], foes: ['flake', 'sock', 'flake', 'towel', 'rat', 'snowman', 'ghost', 'brush', 'snowman', 'mop', 'tank'], bosses: ['penguin', 'skier', 'icefisher', 'resurfacer', 'yeti'] },
  { id: 'haunted', name: 'Haunted Bathroom', icon: 'candle', text: 'Dark. You only see what is close.', mods: { xp: .2, luck: .1 }, dark: true, pattern: 'plank', floor: ['#5d5170', '#554968'], line: '#3f3553', accent: '#b792f0', decor: ['web', 'coffin', 'candle'], foes: ['ghost', 'bat', 'sock', 'rat', 'bathbomb', 'skully', 'waxman', 'badmirror', 'blob', 'nest', 'mop'], bosses: ['ghosthunter', 'mummy', 'count', 'tub', 'phantom'] },
  { id: 'candy', name: 'Unicorn Powder Room', icon: 'foe:unicorn', text: 'Syrup puddles slow you and the enemies.', mods: { luck: .25, foeSpeed: .08 }, patch: 'syrup', pattern: 'checker', floor: ['#ffd0e6', '#d6cbff'], line: '#c39fd8', accent: '#fff27a', decor: ['candy', 'bow', 'lolly'], foes: ['gummy', 'fly', 'soap', 'dirtydiaper', 'bathbomb', 'cupcake', 'fries', 'blob', 'alien', 'cupcake', 'dumbbell'], bosses: ['baby', 'gingerbread', 'gumball', 'cake', 'unicorn'] },
  { id: 'craps', after: 'candy', name: 'The Craps Table', icon: 'dice', text: 'The table rolls every few seconds: win coins or duck. Dice also fall from above.', mods: { gold: .5, crit: .05 }, rule: 'dice', erupt: 'dice', pattern: 'felt', floor: ['#1f8a5b', '#1c7f54'], line: '#156744', accent: '#ffd84f', decor: ['chip', 'card', 'dice'], signs: ['PASS LINE', 'FIELD', 'COME', "DON'T PASS", 'HARD 8'], foes: ['die', 'fly', 'chip', 'soap', 'card', 'glove', 'snakeeyes', 'stickman', 'bathbomb', 'boxcar', 'slot'], bosses: ['pitboss', 'ladyluck', 'magician', 'hardeight', 'bigone'] },
  { id: 'space', after: 'candy', name: 'Orbital Lavatory', icon: 'rocket', text: 'Low gravity: everybody slides. Meteors fall.', mods: { xp: .15, knock: .8, spawn: .1 }, slip: true, erupt: 'meteor', pattern: 'metal', floor: ['#55708a', '#4b647d'], line: '#39506a', accent: '#7ae9df', decor: ['satellite', 'nut', 'helmet'], foes: ['germ', 'diaper', 'soap', 'sponge', 'raygun', 'alien', 'oldsat', 'roomba', 'moonrock', 'mask', 'tank'], bosses: ['astronaut', 'vactoilet', 'ufo', 'meteorshower', 'blackhole'] },
  { id: 'web', after: 'space', name: 'World Wide Wipe', icon: 'monitor', text: 'Inside an infected computer. The connection drops, everyone freezes, then they catch up. Sparks burst from the floor. You are pixelated.', mods: { xp: .15, cd: -.05 }, rule: 'lag', fit: 'mosaic', erupt: 'spark', pattern: 'circuit', floor: ['#16264a', '#1b2f5a'], line: '#2f6f8f', accent: '#7dff9a', decor: ['monitor', 'cursor', 'pixel'], signs: ['404', 'NO SIGNAL', 'LOADING...', 'CTRL + POO'], foes: ['bug', 'germ', 'spam', 'cookie', 'cursor', 'phish', 'popup', 'roomba', 'worm', 'trojan', 'captcha'], bosses: ['loading', 'troll', 'firewall', 'bluescreen', 'deadpixel'] },
  { id: 'hell', after: 'space', name: 'Bathroom of the Damned', icon: 'flame', text: 'Lava pools burn you and the enemies. Fire erupts from the floor.', mods: { gold: .6, foeHp: .2, burn: .1 }, patch: 'lava', erupt: 'fire', pattern: 'brick', floor: ['#6d3436', '#622d30'], line: '#431d22', accent: '#ff9a3c', decor: ['skull', 'foe:devil', 'chili'], foes: ['fly', 'rat', 'germ', 'imp', 'bathbomb', 'brush', 'ghost', 'glove', 'gator', 'dumbbell', 'tank'], bosses: ['flylord', 'pepper', 'cerberus', 'dryer', 'devil'] },
  { id: 'commodus', after: 'craps', name: 'Commodus', icon: 'seven', text: 'One giant slot machine spins for the whole room. What it lands on happens to you, and to them. Bosses take their time here: 29 minutes to win.', mods: { gold: .5, luck: .1 }, rule: 'slots', pattern: 'temple', floor: ['#2d7f86', '#2a777e'], line: '#d9a93a', accent: '#ffd24a', decor: ['coin', 'chip', 'ticket'], signs: ['CASHIER', 'LOOSEST SEATS', 'NO CLOCKS', 'HOLD AND SPIN', 'RESTROOMS: ASK ZEUS'], foes: ['loosechange', 'stoolpigeon', 'chip', 'amphora', 'toga', 'cherub', 'harpy', 'gorgonzola', 'seatguard', 'slot', 'bust'], bosses: ['humancondition', 'seatsaver', 'slottech', 'hermes', 'midas', 'medusa', 'atlas', 'zeus'],
    // Its own hours. Change a boss's time here and everything else follows.
    times: [0, .6, 1.4, 2.3, 3.3, 4.6, 6.5, 9.5, 13.5, 17.5, 21.5], monsterAt: 2400, slots: [
      { at: 180, hp: 1500, dmg: 18, xp: 60, late: 0 }, { at: 360, hp: 4800, dmg: 20, xp: 120, late: 1 }, { at: 540, hp: 12500, dmg: 24, xp: 200, late: 2 }, { at: 780, hp: 40000, dmg: 28, xp: 300, late: 3 },
      { at: 1020, hp: 62000, dmg: 30, xp: 450, late: 3 }, { at: 1260, hp: 140000, dmg: 32, xp: 600, late: 3 }, { at: 1500, hp: 240000, dmg: 34, xp: 800, late: 3 }, { at: 1740, hp: 480000, dmg: 36, xp: 1000, late: 4 }] },
];
/** First three are open; each later stage opens after five minutes on the one before it, or on the one named in `after`. */
export const OPEN_STAGES = 3, UNLOCK_TIME = 300;
export const PATCHES = { water: { text: 'Water: you drift', color: '#5cc8ecdd', edge: '#f4fbff' }, milk: { text: 'Milk: slippery', color: '#fffffff0', edge: '#cfd9e6' }, mud: { text: 'Mud: slow', color: '#74502f', edge: '#5a3d24' }, grease: { text: 'Grease: fast, no grip', color: '#f2c84bcc', edge: '#d9a02f' }, syrup: { text: 'Syrup: slow', color: '#ff7fb6cc', edge: '#e45c9b' }, lava: { text: 'Lava: burns', color: '#ff7a2a', edge: '#ffd24a' } };
export const mix = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
/** Floor hazard in a map cell, or null. Shared by the rules and the renderer. */
export const PATCH_CELL = 360;
/** What each floor does to whoever walks on it: speed for you, speed for them, and how much grip is left. */
export const GROUND = { mud: { you: .6, them: .6 }, syrup: { you: .6, them: .6 }, water: { you: 1, them: .65, grip: 2.4 }, milk: { you: 1.1, them: 1.1, grip: 2 }, grease: { you: 1.2, them: 1.2, grip: 1.6 }, lava: { you: 1, them: 1 }, ice: { you: 1, them: 1, grip: 2.4 } };
/** Never touch the floor. The ones at home in lava do not mind it either. */
export const FLYERS = ['fly', 'bat', 'gull', 'ghost', 'glowstick', 'raygun', 'oldsat', 'bug', 'alien', 'roach', 'stoolpigeon', 'cherub', 'harpy', 'toga'], FIREPROOF = ['imp', 'bathbomb'];
export const SHRUGS = { lava: 'lava', mud: 'mud', milk: 'spilled milk', grease: 'grease', water: 'deep water', syrup: 'syrup', ice: 'ice', fire: 'bursts of fire', meteor: 'meteors' };
/** What a butt does not mind, in words. */
export const shrugs = b => { const p = b.proof || {}; return [...(p.floors || []), ...(p.bursts || [])].map(k => SHRUGS[k]).concat((p.half || []).map(k => `half of ${SHRUGS[k]}`), (p.ails || []).map(id => byId(AILMENTS, id).name.toLowerCase())); };
export function patchIn(stage, i, j) {
  if (!stage.patch || (Math.abs(i) < 1 && Math.abs(j) < 1) || mix(i * 17.3 + j * 53.9) > .58) return null;
  return { x: (i + .5) * PATCH_CELL + (mix(i + j * 7) - .5) * 130, y: (j + .5) * PATCH_CELL + (mix(i * 3 + j) - .5) * 130, r: 78 + mix(i * 5 + j * 11) * 52, seed: mix(i * 2 + j * 23) * 20 };
}

// Owning both parts of a pair switches on a bonus.
export const COMBOS = [
  { id: 'gasleak', name: 'Gas Leak', needs: ['cloud', 'soda'], mods: { boom: .12 } },
  { id: 'poolparty', name: 'Pool Party', needs: ['ducks', 'bubble'], mods: { amount: 1 } },
  { id: 'corndog', name: 'Corn Dog', needs: ['corn', 'lob'], mods: { might: .15 } },
  { id: 'cleanfreak', name: 'Clean Freak', needs: ['bidet', 'brush'], mods: { taken: -.1 } },
  { id: 'doubleply', name: 'Double Ply', needs: ['roll', 'plunger'], mods: { pierce: 2 } },
  { id: 'plumbing', name: 'Bad Plumbing', needs: ['vortex', 'plunger'], mods: { area: .15 } },
  { id: 'swamp', name: 'Swamp Thing', needs: ['spray', 'swarm'], mods: { poison: .15 } },
  { id: 'rave', name: 'Bathroom Rave', needs: ['laser', 'rainbow'], mods: { crit: .12 } },
  { id: 'zoo', name: 'Petting Zoo', needs: ['skunk', 'snake'], mods: { regen: 1 } },
  { id: 'rockslide', name: 'Rock Slide', needs: ['boulder', 'clap'], mods: { stun: .08 } },
  { id: 'crossfire', name: 'Crossfire', needs: ['pellets', 'laser'], mods: { cd: -.08 } },
  { id: 'stink', name: 'Stink Alliance', needs: ['cloud', 'skunk'], mods: { area: .12, dur: .2 } },
  { id: 'fizz', name: 'Fizzy Bath', needs: ['soda', 'bubble'], mods: { chill: .12 } },
  { id: 'buttkick', name: 'Contact Sport', needs: ['brush', 'clap'], mods: { knock: .5, armor: 1 } },
];

// Every so often the whole bathroom changes its mind for a while.
export const EVENTS = [
  { id: 'rush', name: 'Rush Hour', icon: 'foe:sock+foe:rat', time: 20, mods: { spawn: .8, xp: .5 } },
  { id: 'happy', name: 'Happy Hour', icon: 'beer', time: 20, mods: { cd: -.25, foeSpeed: .15 } },
  { id: 'sale', name: 'Clearance Sale', icon: 'tag', time: 20, mods: { gold: 2, taken: .2 } },
  { id: 'fog', name: 'Hot Shower Fog', icon: 'cloud', time: 18, mods: { foeSpeed: -.25, area: -.15 } },
  { id: 'full', name: 'Full Moon', icon: 'moon', time: 20, mods: { crit: .25, foeHp: .2 } },
  { id: 'lag', name: 'Low Batteries', icon: 'battery', time: 16, mods: { foeSpeed: -.3, proj: -.3 } },
  { id: 'spicy', name: 'Spicy Air', icon: 'chili', time: 20, mods: { burn: .4, regen: -1 } },
  { id: 'magnetic', name: 'Magnetic Storm', icon: 'magnet', time: 20, mods: { magnet: 2, dash: .5 } },
  { id: 'giants', name: 'Growth Hormones', icon: 'ruler', time: 20, mods: { area: .4, size: .35 } },
  { id: 'zen', name: 'Whale Song', icon: 'whale', time: 18, mods: { regen: 3, might: -.15 } },
];

// Permanent upgrades bought with coins between runs.
/** The seven departments of the Improvement Program: [id, name, color, icon, what it is for]. */
export const PERM_GROUPS = [['offense', 'Offense', '#ff7f6e', 'swords', 'Hit harder'], ['defense', 'Defense', '#6db4ff', 'shield', 'Get hit softer'], ['recovery', 'Recovery', '#7be36a', 'heart', 'Get better'], ['mobility', 'Mobility', '#ff9ede', 'shoe', 'Get away'], ['efficiency', 'Efficiency', '#b9a0ff', 'clock', 'Waste nothing'], ['economy', 'Economy', '#ffd84f', 'coin', 'Get rich, slowly'], ['flex', 'Flexibility', '#5fe0d8', 'dice', 'Change your mind']];
export const PERMS = [
  { id: 'might', name: 'Glute Day', icon: 'foe:dumbbell', max: 5, group: 'offense', line: 'Never skip cheek day.', cost: 60, mods: { might: .06 } },
  { id: 'hp', name: 'Thicker Skin', icon: 'heart', max: 5, group: 'defense', line: 'Built up over years of bad chairs.', cost: 50, mods: { hp: 10 } },
  { id: 'armor', name: 'Lined Underwear', icon: 'shorts', max: 3, group: 'defense', line: 'Quilted where it counts.', cost: 120, mods: { armor: 1 } },
  { id: 'regen', name: 'Aloe Subscription', icon: 'leaf', max: 4, group: 'recovery', line: 'Cancel any time. Nobody ever does.', cost: 90, mods: { regen: .2 } },
  { id: 'speed', name: 'Emergency Sprint', icon: 'gas', max: 4, group: 'mobility', line: 'You know the walk. This is faster.', cost: 70, mods: { speed: .04 } },
  { id: 'cd', name: 'Regular Schedule', icon: 'clock', max: 4, group: 'efficiency', line: 'Same time every morning.', cost: 110, mods: { cd: -.03 } },
  { id: 'luck', name: 'Lucky Seat', icon: 'clover', max: 4, group: 'economy', line: 'Still warm from somebody luckier.', cost: 70, mods: { luck: .1 } },
  { id: 'xp', name: 'Night Classes', icon: 'grad', max: 4, group: 'economy', line: 'Tuesdays and Thursdays, second stall.', cost: 90, mods: { xp: .05 } },
  { id: 'gold', name: 'Tip Jar', icon: 'moneybag', max: 5, group: 'economy', line: 'Mostly buttons, some euros.', cost: 60, mods: { gold: .12 } },
  { id: 'magnet', name: 'Static Cling', icon: 'magnet', max: 3, group: 'efficiency', line: 'Straight out of the dryer.', cost: 60, mods: { magnet: .2 } },
  { id: 'revive', name: 'Spare Underwear', icon: 'angel', max: 1, group: 'recovery', line: 'Always pack a second pair.', cost: 500, mods: { revive: 1 } },
  { id: 'reroll', name: 'Indecision', icon: 'dice', max: 4, group: 'flex', line: 'You have been in the shampoo aisle for an hour.', cost: 80, text: '+1 reroll per run', mods: {} },
  { id: 'crit', name: 'Sharp Elbows', icon: 'target', max: 4, group: 'offense', line: 'Public transport, but aggressive.', cost: 90, mods: { crit: .03 } },
  { id: 'area', name: 'Personal Space', icon: 'bubbles', max: 4, group: 'offense', line: 'Two arm lengths. Four, if you can smell it.', cost: 90, mods: { area: .04 } },
  { id: 'dash', name: 'Quick Exit', icon: 'door', max: 3, group: 'mobility', line: 'Never sit far from the door.', cost: 70, mods: { dash: -.08 } },
  { id: 'taken', name: 'Emotional Armor', icon: 'teddy', max: 3, group: 'defense', line: 'You have heard worse from your mother.', cost: 140, mods: { taken: -.04 } },
  { id: 'trainer', name: 'Personal Trainer', icon: 'swords', max: 3, group: 'offense', line: 'He counts the reps. All of them.', cost: 80, mods: { knock: .1 } },
  { id: 'grace', name: 'Second Wind', icon: 'hotface', max: 3, group: 'defense', line: 'The first one was worse.', cost: 130, mods: { grace: .12 } },
  { id: 'stomach', name: 'Iron Stomach', icon: 'shield', max: 4, group: 'defense', line: 'Survived the airport sushi. Twice.', cost: 80, mods: { ails: -.08 } },
  { id: 'reserve', name: 'Emergency Reserve', icon: 'suitcase', max: 2, group: 'recovery', line: 'A granola bar taped under the sink.', cost: 160, text: '+1 emergency snack per run. It drops the first time you are nearly done for', mods: {} },
  { id: 'doctor', name: "Doctor's Orders", icon: 'foe:syringe', max: 3, group: 'recovery', line: 'Take two and stop calling me.', cost: 90, mods: { mend: .08 } },
  { id: 'flyer', name: 'Frequent Flyer', icon: 'foe:gull', max: 3, group: 'mobility', line: 'Priority boarding for the stall.', cost: 80, mods: { reach: .08 } },
  { id: 'flush', name: 'Courtesy Flush', icon: 'toilet', max: 3, group: 'efficiency', line: 'For everybody in the building.', cost: 120, mods: { charge: .07 } },
  { id: 'warranty', name: 'Extended Warranty', icon: 'poster', max: 3, group: 'efficiency', line: 'We have been trying to reach you.', cost: 80, mods: { buffs: .1 } },
  { id: 'scooper', name: 'Pooper Scooper', icon: 'magnet', max: 3, group: 'efficiency', line: 'Pick up after yourself, but faster.', cost: 60, mods: { pull: .2 } },
  { id: 'coupon', name: 'Double Coupon', icon: 'tag', max: 4, group: 'economy', line: 'Cannot be combined with dignity.', cost: 100, mods: { twice: .04 } },
  { id: 'bulk', name: 'Bulk Purchase', icon: 'swap', max: 2, group: 'flex', line: 'Forty rolls or nothing.', cost: 120, text: '+1 new set of dubious deals per run', mods: {} },
  { id: 'pass', name: 'Bathroom Pass', icon: 'nope', max: 2, group: 'flex', line: 'Signed by somebody. Probably a teacher.', cost: 120, text: '+1 banish per run', mods: {} },
];
export const MAX_HEAT = 5, SLOTS = 6, RUN_LENGTH = 900;
/** Stink level: optional difficulty, repaid in coins. */
export const heatMods = h => ({ foeHp: h * .2, foeSpeed: h * .04, spawn: h * .12, gold: h * .3 });
export const byId = (list, id) => list.find(x => x.id === id);
// A combo wears the art of its two weapons.
for (const c of COMBOS) c.icon = c.needs.map(id => byId(WEAPONS, id).icon).join('+');
