// Overtime: everything that only happens once you keep going after a win. Endless upgrades,
// something odd every three minutes, and the monster waiting at 30:00 on every stage.
// Like run-sim.mjs this has no drawing: run-extras.mjs draws the beams, rings and safe spots,
// run-cast3.mjs draws the monsters themselves.
import { task } from './run-tasks.mjs';
import { cast } from './run-lore.mjs';
import { BOSSES, LATE_SLOT, monsterAt, ENEMIES, GOBLIN, STAGES, PASSIVES, WEAPONS, byId } from './run-data.mjs';
import { STEPS, clear, loosen, chat, signature, scar } from './run-fight.mjs';
const TAU = Math.PI * 2, lv = e => Math.min(3, e.phase);

// ---- Endless upgrades -----------------------------------------------------------
// Offered whenever a level-up or a present has nothing better left to give.
export const PERKS = [
  { id: 'omight', name: 'Industrial Fiber', icon: 'broccoli', mods: { might: .14 }, max: 99 },
  { id: 'ohp', name: 'Another Layer', icon: 'heart', mods: { hp: 18 }, max: 99 },
  { id: 'oregen', name: 'Cooling Gel', icon: 'leaf', mods: { regen: .4 }, max: 99 },
  { id: 'oarmor', name: 'Double Denim', icon: 'shorts', mods: { armor: 1 }, max: 40 },
  { id: 'ocritdmg', name: 'Sore Spot', icon: 'bolt', mods: { critDmg: .15 }, max: 99 },
  { id: 'ocrit', name: 'Good Aim, Finally', icon: 'target', mods: { crit: .03 }, max: 15 },
  { id: 'oarea', name: 'Wider Stance', icon: 'bubbles', mods: { area: .04 }, max: 15 },
  { id: 'ocd', name: 'Shorter Breaks', icon: 'clock', mods: { cd: -.02 }, max: 12 },
  { id: 'ospeed', name: 'Worn-In Slippers', icon: 'shoe', mods: { speed: .02 }, max: 10 },
  { id: 'oleech', name: 'Free Refills', icon: 'soda', mods: { leech: .3 }, max: 10 },
  { id: 'oamount', name: 'One More for Luck', icon: 'poop', mods: { amount: 1 }, max: 2, weight: .12 },
];
export function perkOptions(r, n) {
  return r.sample(PERKS.filter(p => (r.perks[p.id] || 0) < p.max).map(p => ({ kind: 'over', id: p.id, level: (r.perks[p.id] || 0) + 1, weight: p.weight || 1 })), n);
}

// ---- Something odd every three minutes --------------------------------------------
export const FANCY = { name: 'Fancy', hp: 2.6, speed: 1.08, lite: true };
const any = (r, list) => list[Math.floor(r.rng() * list.length)];
/** Bosses that come back belong to this stage. The same one never comes twice in a row. */
export function ownBoss(r) { const all = cast(r.stage), id = any(r, all.filter(x => x !== r.lastBoss)); r.lastBoss = id; return byId(BOSSES, id); }
const boss = (r, def, mini) => { const e = r.spawn(def, ...r.rim(), { boss: LATE_SLOT, mini }); return e; };
export const OVERTIME = [
  { id: 'fancy', name: 'Black Tie Event', icon: 'crystal', text: 'Most newcomers are elites', time: 50, start(r) { r.fancy = true; }, end(r) { r.fancy = false; } },
  { id: 'double', name: 'Double Booking', icon: 'skull', text: 'Two bosses at the same time', time: 40, start(r) { const a = ownBoss(r), b = ownBoss(r); for (const d of [a, b]) boss(r, d); r.nextBoss = r.t + 110; return `${a.name} and ${b.name}`; } },
  { id: 'invasion', name: 'Wrong Bathroom', icon: 'door', text: 'The enemies of another stage walk in', time: 60, start(r) { const s = any(r, STAGES.filter(x => x !== r.stage)); r.guests = [...new Set(s.foes)].map(id => byId(ENEMIES, id)).filter(d => d.ai !== 'nest'); return `Everybody from ${s.name} walks in`; }, end(r) { r.guests = null; } },
  { id: 'dice', name: 'Somebody Dropped the Dice', icon: 'dice', text: 'Giant dice rain on everybody', time: 45, step(r, dt, o) { if ((o.clock = (o.clock || 0) - dt) > 0) return; o.clock = .75; const a = r.rng() * TAU, d = r.rng() * 260; r.warn(r.p.x + r.p.vx * .6 + Math.cos(a) * d, r.p.y + r.p.vy * .6 + Math.sin(a) * d, 66, 1.1, 13, { foes: true, erupt: 'dice' }); } },
  { id: 'dark', name: 'Who Turned Off the Light', icon: 'candle', text: 'You only see what is close', time: 45, ok: r => !r.stage.dark, start(r) { r.blackout = true; }, end(r) { r.blackout = false; } },
  { id: 'reunion', name: 'Class Reunion', icon: 'party', text: 'Every boss of this stage is back, smaller', time: 45, start(r) { for (const id of cast(r.stage)) boss(r, byId(BOSSES, id), true); } },
  { id: 'roaches', name: 'Roach Rush', icon: 'coin', text: 'Eight Golden Roaches. Run them down', time: 25, start(r) { for (let i = 0; i < 8; i++) r.spawn(GOBLIN, ...r.rim(i / 8 * TAU, 240)).left = 22; } },
  { id: 'wax', name: 'Freshly Waxed', icon: 'drop', text: 'The whole floor is slippery', time: 45, ok: r => !r.stage.slip, start(r) { r.waxed = true; }, end(r) { r.waxed = false; } },
];
export const MONSTER_AT = 1800, EVERY = 180;

/** Called when the player decides to keep going. */
export function openOvertime(r) { r.ot = { at: Math.max(r.rush || r.mode === 'rush' ? 0 : r.length, Math.ceil((r.t + 45) / EVERY) * EVERY), def: null, left: 0, seen: [], next: r.mode === 'rush' ? Infinity : monsterAt(r.stage) }; }
function closeEvent(r, o, paid) { const d = o.def; if (!d) return; d.end?.(r, o); o.def = null; o.clock = 0; if (!paid) return; r.tally.overtime++; r.drops.push({ kind: 'chest', x: r.p.x + 60, y: r.p.y - 60 }); r.events.push({ e: 'overdone', def: d }); }
export function startEvent(r, d) { const o = r.ot; o.def = d; o.left = d.time; o.seen.push(d.id); const note = d.start?.(r, o); r.events.push({ e: 'over', def: d, note: note || d.text }); }
export function stepOvertime(r, dt) {
  const o = r.ot; if (!o) return;
  if (r.monster) { stepMonster(r); return; }
  if (r.t >= o.next - 30 && !o.omen) { o.omen = true; r.events.push({ e: 'omen' }); }
  if (r.t >= o.next) { closeEvent(r, o); if (r.enemies.some(lunch)) startMeal(r); else summon(r); return; }
  if (o.def) { o.left -= dt; o.def.step?.(r, dt, o); if (o.left <= 0) closeEvent(r, o, true); }
  else if (r.t >= o.at) {
    o.at += EVERY; if (o.next - r.t < 100) return;
    let list = OVERTIME.filter(d => !o.seen.includes(d.id) && (!d.ok || d.ok(r))); if (!list.length) { o.seen = []; list = OVERTIME.filter(d => !d.ok || d.ok(r)); }
    startEvent(r, any(r, list));
  }
}

// ---- The monsters -----------------------------------------------------------------
// Four phases each, like every boss: their own attacks are in run-fights.mjs. In between they fall back on `moves`
// (one list for each of the first three phases), which are either ordinary boss moves (run-sim.mjs) or one of the BIG ones below.
export const MONSTERS = [
  { id: 'superbug', stage: 'lab', name: 'The Superbug', quote: 'Kills 99.9 percent of butts.', color: '#7ccf4a', speed: 54, ail: 'feverish', rain: 'petri',
    moves: [['quake', 'summon', 'aimed'], ['quake', 'debris', 'stream', 'summon'], ['stream', 'flood', 'quake', 'rampage']], shout: { flood: 'Evacuate the lab!' },
    lines: ['I have evolved.', 'I am immune to you.', 'Wash... your... hands...'], bio: 'Every germ you ever wiped off a seat, all in one place, comparing notes. Soap makes it angry. Bleach makes it bigger.' },
  { id: 'board', stage: 'office', name: 'The Board of Directors', quote: 'All in favor of removing you?', color: '#6b4630', speed: 48, ail: 'broke', rain: 'briefcase',
    moves: [['aimed', 'cross', 'family'], ['debris', 'beam', 'cross', 'aimed'], ['flood', 'beam', 'family', 'stream']], shout: { flood: 'Please leave the building.', family: 'Send in the interns!' },
    lines: ['Motion carried.', 'We are restructuring your face.', 'Meeting... adjourned.'], bio: 'Four directors, one table, no exits. The meeting started in 1974. The first item on the agenda is still you.' },
  { id: 'gains', stage: 'locker', name: 'Maximum Gains', quote: 'Every day is butt day.', color: '#e0a27a', speed: 62, ail: 'cramps', rain: 'foe:dumbbell',
    moves: [['slams', 'charge', 'quake'], ['rampage', 'debris', 'slams'], ['rampage', 'quake', 'flood', 'slams']], shout: { flood: 'Find a bench!', rampage: 'Three more sets!' },
    lines: ['Warm-up is over.', 'NO PAIN. YOUR PAIN.', 'I skipped... leg day...'], bio: 'Has not left the gym since it was built around him. His head stopped growing in 1987. Nothing else did.' },
  { id: 'portatitan', stage: 'porta', name: 'The Porta-Titan', quote: 'Everybody in line. Nobody gets out.', color: '#3f86c9', speed: 50, ail: 'smelly', rain: 'nugget',
    moves: [['slams', 'aimed', 'summon'], ['debris', 'slams', 'beam'], ['stream', 'flood', 'slams', 'beam']], shout: { flood: 'Tank is full!', beam: 'Lights!' },
    lines: ['Is anybody in there?', 'ENCORE!', 'Out of... order...'], bio: 'Nine portable toilets that were stacked wrong, hit by lightning and never emptied. It walks at night, and it sloshes.' },
  { id: 'buffet', stage: 'diner', name: 'The Bottomless Buffet', quote: 'You paid for all you can eat. So did I.', color: '#e0a04a', speed: 48, ail: 'swollen', rain: 'foe:fries',
    moves: [['vacuum', 'ring', 'debris'], ['stream', 'vacuum', 'summon'], ['flood', 'vacuum', 'stream', 'slams']], shout: { flood: 'Hot plate!', vacuum: 'Open wide!' },
    lines: ['Second course.', 'Dessert is you.', 'Check... please...'], bio: 'It was a promotion. Nobody read the sign properly, least of all the food. The last customer is still technically eating.' },
  { id: 'blackfriday', stage: 'store', name: 'Black Friday', words: true, quote: 'Doors open. Every door. Everywhere.', color: '#5a6a7a', speed: 66, ail: 'chafed', rain: 'cart',
    moves: [['charge', 'summon', 'cross'], ['rampage', 'debris', 'summon'], ['rampage', 'flood', 'debris', 'stream']], shout: { flood: 'Clear the aisles!', rampage: 'ONE LEFT IN STOCK!' },
    lines: ['Prices are falling.', 'EVERYTHING MUST GO.', 'No... refunds...'], bio: 'Once a year the carts, the elbows and the discounted televisions become a single animal. It has your size, but only in beige.' },
  { id: 'mainline', stage: 'sewer', name: 'The Main Line', quote: 'You flush. I remember.', color: '#8a7f6a', speed: 44, ail: 'smelly', rain: 'poop',
    moves: [['beam', 'aimed', 'ring'], ['stream', 'beam', 'debris'], ['beam', 'flood', 'stream', 'family']], shout: { flood: 'BACKING UP!' },
    lines: ['Pressure rising.', 'EVERYTHING COMES BACK UP.', 'Call... a plumber...'], bio: 'Three pipes that joined up under the city a century ago and grew teeth. Everything you ever flushed went through it. It has notes.' },
  { id: 'browntide', stage: 'beach', name: 'The Brown Tide', quote: 'The beach is closed.', color: '#a5784a', speed: 58, ail: 'soaked', rain: 'shell',
    moves: [['wall', 'quake', 'vacuum'], ['quake', 'debris', 'wall'], ['flood', 'quake', 'stream', 'vacuum']], shout: { flood: 'High tide!' },
    lines: ['Surf is up.', 'NO LIFEGUARD CAN HELP YOU.', 'Low... tide...'], bio: 'It rolled in one summer and the flags have been brown ever since. Wears a seat it took from a yacht.' },
  { id: 'quackzilla', stage: 'pool', name: 'Quackzilla', quote: 'SQUEAK.', color: '#ffd23f', speed: 56, ail: 'dizzy', rain: 'duck',
    moves: [['beam', 'slams', 'ring'], ['beam', 'summon', 'slams'], ['beam', 'flood', 'slams', 'stream']], shout: { flood: 'SQUEEEEAK!', beam: 'QUACK!' },
    lines: ['SQUEAK!', 'SQUEEEEEEEAK!', 'Squeak...'], bio: 'Somebody left a bath toy in the deep end with the wrong chemicals. It is forty feet tall, hollow, and does not know why everyone screams.' },
  { id: 'dumpmoth', stage: 'frozen', name: 'The Woolly Dumpmoth', quote: 'Ten thousand years I have held this in.', color: '#7a5138', speed: 58, ail: 'cold', rain: 'ice',
    moves: [['charge', 'wall', 'quake'], ['rampage', 'debris', 'quake'], ['rampage', 'flood', 'slams', 'quake']], shout: { flood: 'AVALANCHE!' },
    lines: ['The ice is cracking.', 'I CANNOT HOLD IT ANY LONGER.', 'What... a... relief...'], bio: 'Went for a quick one behind a glacier and got frozen halfway. Has had a very long time to think about it.' },
  { id: 'grimwiper', stage: 'haunted', name: 'The Grim Wiper', quote: 'Everybody runs out of roll.', color: '#3a3150', speed: 56, ail: 'spooked', rain: 'roll',
    moves: [['blink', 'cross', 'aimed'], ['beam', 'blink', 'debris'], ['flood', 'blink', 'beam', 'family']], shout: { flood: 'Your time is up.', family: 'Rise.' },
    lines: ['One sheet left.', 'THE ROLL IS EMPTY.', 'I shall... be back...'], bio: 'Comes for you when the paper is gone. Very punctual. Rides a pale stool.' },
  { id: 'sugarcrash', stage: 'candy', name: 'The Sugar Crash', quote: 'You ate the bag. Now the bag eats you.', color: '#ff7ab8', speed: 60, ail: 'sticky', rain: 'candy',
    moves: [['slams', 'ring', 'debris'], ['stream', 'rampage', 'slams'], ['flood', 'stream', 'rampage', 'debris']], shout: { flood: 'SUGAR RUSH!' },
    lines: ['I feel amazing!', 'I FEEL TERRIBLE!', 'Need... a nap...'], bio: 'One hundred thousand gummy bears left on a warm dashboard. Extremely happy, then extremely not.' },
  { id: 'highroller', stage: 'craps', name: 'The Whale', quote: 'I bet it all. I also bet yours.', color: '#5b7fb5', speed: 46, ail: 'broke', rain: 'chip',
    moves: [['slams', 'debris', 'aimed'], ['vacuum', 'slams', 'cross'], ['flood', 'debris', 'slams', 'vacuum']], shout: { flood: 'All in!', debris: 'Drinks for everybody!' },
    lines: ['Double or nothing.', 'LET IT RIDE!', 'I was... due...'], bio: 'The casino built the building around him. He has never lost, because nobody has ever dared to finish the game.' },
  { id: 'uranus', stage: 'space', name: 'Uranus', quote: 'Go on. Say it.', color: '#6fd0d8', speed: 42, tough: .8, ail: 'reversed', rain: 'rock',
    moves: [['vacuum', 'ring', 'debris'], ['stream', 'vacuum', 'quake'], ['flood', 'vacuum', 'stream', 'beam']], shout: { flood: 'Eclipse!', vacuum: 'Everybody orbits Uranus.' },
    lines: ['Very funny.', 'I HAVE HEARD THEM ALL.', 'It is... pronounced...'], bio: 'Seventh planet from the sun, first in line for an apology. Has heard the joke two billion times and is done being polite.' },
  { id: 'thecloud', stage: 'web', name: 'The Cloud', words: true, quote: 'I have your files. ALL of your files.', color: '#8fa6c9', speed: 52, ail: 'shrunk', rain: 'monitor',
    moves: [['debris', 'aimed', 'summon'], ['beam', 'debris', 'cross'], ['flood', 'stream', 'beam', 'family']], shout: { flood: 'Storage full!', family: 'Restoring from backup.' },
    lines: ['Syncing.', 'YOUR PLAN HAS EXPIRED.', 'Not... backed up...'], bio: 'Somebody else’s computer, forty thousand times over. It kept the photo. You know the one.' },
  { id: 'numberthree', stage: 'hell', name: 'Number Three', words: true, quote: 'There was one. There was two.', color: '#8a3f24', speed: 60, ail: 'feverish', rain: 'flame',
    moves: [['charge', 'debris', 'ring'], ['rampage', 'beam', 'quake'], ['flood', 'rampage', 'stream', 'quake']], shout: { flood: 'BURN!', beam: 'All three. Together.' },
    lines: ['Heads two and three are awake.', 'NOBODY HAS EVER SEEN THIS PART.', 'Four... is coming...'], bio: 'Doctors deny it. Plumbers cross themselves. Three heads, one body, and no known cure.' },
  { id: 'typhon', stage: 'commodus', words: true, name: 'Typhon', quote: 'THE HOUSE IS HUNGRY.', color: '#7b4bb8', speed: 48, tough: 1.1, ail: 'broke', rain: 'coin',
    moves: [['vacuum', 'debris', 'cross'], ['slams', 'beam', 'rampage'], ['flood', 'beam', 'quake', 'vacuum']], shout: { flood: 'NO MORE COMPS!', vacuum: 'Insert everything.', beam: 'Minimum bet: you.' },
    lines: ['The middle one is asleep.', 'ALL THREE HEADS ARE UP.', 'One free... bathroom visit...'], bio: 'Under every casino there is something that eats what the machines take. It has three heads, one broken jackpot and a very long memory for winners.' },
];
for (const m of MONSTERS) { m.r = 108; m.monster = true; m.last = m.lines[2]; }
export const SLOT = { at: MONSTER_AT, hp: 150000, dmg: 34, xp: 2600 };

const lunch = e => e.boss && !e.dead && !e.secret && !e.monster;
const whose = r => (r.t < monsterAt(r.stage) + 300 && MONSTERS.find(m => m.stage === r.stage.id)) || any(r, MONSTERS);
function scatter(r, stay = () => false) {
  // Everybody else has the sense to leave.
  let n = 0; for (const e of r.enemies) if (!e.secret && !stay(e)) { e.dead = true; if (n++ < 40) r.events.push({ e: 'kill', x: e.x, y: e.y, color: e.def.color, r: e.r }); }
  r.foeShots.length = 0;
}
function arrive(r, def, x, y) {
  const e = r.spawn(def, x, y, { boss: { ...SLOT, at: r.t, hp: SLOT.hp * (1 + Math.max(0, r.t - monsterAt(r.stage)) / 900) } });
  if (!r.wide) { r.wide = true; r.viewR *= 1.25; } // the camera steps back to fit it in
  e.monster = true; e.phase = 1; e.turnNo = 0; e.clock = 2.4; r.monster = e; r.ot.omen = true; return e;
}
const announce = (r, e) => r.events.push({ e: 'boss', name: e.def.name, def: e.def, monster: true });
export function summon(r, def = whose(r)) { scatter(r); const a = r.rng() * TAU, e = arrive(r, def, r.p.x + Math.cos(a) * 420, r.p.y + Math.sin(a) * 420); announce(r, e); return e; }

// ---- Its first meal ---------------------------------------------------------------
/** If you are busy with a boss when the monster comes, it eats that boss and you get the reward. Nobody can be hurt meanwhile. */
export const MEAL = { run: .55, drop: 1, land: 1.3, bite: 1.5, gulp: 1.85, burp: 2.25, end: 2.95 };
const PANIC = ['Oh no.', 'It is behind me, right?', 'Not like this.', 'I taste terrible!'], FULL = ['Excuse me.', 'Needed salt.', 'Just a snack.', 'Next!'];
const ease = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
function startMeal(r) {
  const p = r.p, prey = r.enemies.filter(lunch); scatter(r, lunch); r.plans = r.plans.filter(q => !prey.includes(q.who));
  const main = prey.find(e => !e.mini) || prey[0], cx = p.x + Math.max(-90, Math.min(90, main.x - p.x)), cy = p.y - 150, wide = Math.min(75, 200 / prey.length);
  prey.sort((a, b) => a.x - b.x).forEach((e, i) => { e.scene = { shade: 1, k: 1, spin: 0, sx: 1, sy: 1, from: { x: e.x, y: e.y }, to: { x: cx + (i - (prey.length - 1) / 2) * wide, y: cy + (i % 2) * 14 } }; e.mode = ''; e.pull = e.air = e.high = e.stun = e.hold = e.kneel = 0; e.ghosted = false; e.fear = 1; e.say = null; });
  main.say = { text: any(r, PANIC), left: 1.25 };
  const e = arrive(r, whose(r), cx, cy - 95); e.scene = { shade: 0, k: 1, spin: 0, sx: 1, sy: 1 }; e.high = 1100; e.face = 1;
  r.meal = { t: 0, prey, main, e, loot: [], x: p.x, y: p.y }; r.events.push({ e: 'mealstart' });
}
export function stepMeal(r, dt) {
  const m = r.meal, { e, prey } = m, was = m.t, t = m.t += dt, at = k => was < MEAL[k] && t >= MEAL[k], s = e.scene, mouth = { x: e.x, y: e.y + e.r * .25 };
  // The boss runs to you for help, stops, and looks up.
  for (const q of prey) if (!q.dead) {
    const c = q.scene, u = ease(t, 0, MEAL.run), v = ease(t, MEAL.bite, MEAL.gulp), hop = t > MEAL.land && t < MEAL.bite ? Math.sin((t - MEAL.land) / (MEAL.bite - MEAL.land) * Math.PI) * 34 : 0;
    q.wob += dt * (t < MEAL.run ? 16 : 0); q.x = c.from.x + (c.to.x - c.from.x) * u + (t > MEAL.run && !v ? Math.sin(t * 55) * 1.6 : 0) + (mouth.x - c.to.x) * v; q.y = c.from.y + (c.to.y - c.from.y) * u; q.high = hop + (c.to.y - mouth.y) * v; q.face = (t < MEAL.run ? c.to.x - c.from.x : r.p.x - q.x) < 0 ? -1 : 1;
    c.spin = v * 9 - (1 - v) * ease(t, MEAL.run, MEAL.run + .15) * .16; c.k = 1 - v * .9; c.sx = 1 - v * .35; c.sy = 1 + Math.sin(v * Math.PI) * .7; c.shade = 1 - v;
  }
  // The shadow grows, then its owner lands.
  const fall = Math.max(0, Math.min(1, (t - MEAL.drop) / (MEAL.land - MEAL.drop))); e.high = 1100 * (1 - fall * fall); s.shade = .25 + .75 * ease(t, .15, MEAL.land); if (t < .15) s.shade = 0;
  const jelly = (from, size, speed) => t > from ? Math.exp(-(t - from) * 7) * Math.cos((t - from) * speed) * size : 0;
  s.sy = 1 - jelly(MEAL.land, .28, 20) + ease(t, MEAL.bite, MEAL.gulp - .05) * (t < MEAL.gulp ? .14 : 0) - jelly(MEAL.gulp, .2, 22) - jelly(MEAL.burp, .16, 24); s.sx = 2 - s.sy;
  if (at('land')) { r.waves.push({ x: e.x, y: e.y + e.r * .7, r: 300, life: .55, max: .55, kind: 'boom' }); r.events.push({ e: 'land', big: true }, { e: 'mealland' }); }
  if (at('bite')) r.events.push({ e: 'gulp' });
  if (at('gulp')) for (const q of prey) { q.x = e.x; q.y = e.y; q.scene = null; const n = r.drops.length; r.kill(q); m.loot.push(...r.drops.slice(n)); r.drops.length = n; }
  // Up comes everything it could not digest.
  if (at('burp')) {
    let big = 0; m.loot.forEach((d, i) => { const small = d.kind === 'coin' || d.kind === 'gem', a = small ? i * 2.4 : Math.PI * (.5 + (big % 2 ? 1 : -1) * Math.ceil(big++ / 2) * .22), l = small ? 60 + (i * 37) % 70 : 165; d.toss = { x: r.p.x + Math.cos(a) * l, y: r.p.y + Math.sin(a) * l * (small ? .8 : 1) + (small ? 30 : 0) }; d.x = mouth.x; d.y = mouth.y; r.drops.push(d); });
    e.say = { text: any(r, FULL), left: 1.4 }; r.events.push({ e: 'burp', x: mouth.x, y: mouth.y });
  }
  if (t >= MEAL.burp) { const u = Math.min(1, (t - MEAL.burp) / .55); for (const d of m.loot) { d.x = mouth.x + (d.toss.x - mouth.x) * u; d.y = mouth.y + (d.toss.y - mouth.y) * u - Math.sin(u * Math.PI) * 90; } }
  if (t >= MEAL.end) { for (const d of m.loot) delete d.toss; e.scene = null; e.high = 0; e.clock = 2.4; r.p.hurt = Math.max(r.p.hurt, 1); r.meal = null; announce(r, e); }
}
function stepMonster(r) {
  const e = r.monster; if (e.dead) return;
  if (e.fake) { playDead(r, e); return; } if (!(e.entry > r.t)) chat(r, e); if (e.guardUntil && r.t > e.guardUntil) { e.guardUntil = 0; e.guard = false; }
  if (e.phase < 4 && e.hp <= e.max * STEPS[e.phase - 1] + 2) {
    if (e.phase === 3 && e.def.id === 'numberthree' && !e.faked) { clear(r, e); r.foeShots.length = 0; Object.assign(e, { faked: true, fake: r.t, shield: r.t + 9, mode: '', high: 0, air: 0, pull: 0, push: 0, stun: 0, say: { text: 'Three... two...', left: 1.4 } }); r.safe = r.t + 6; r.events.push({ e: 'fakewin', def: e.def }); return; }
    e.phase++; e.hp = Math.min(e.hp, e.max * STEPS[e.phase - 2]); e.changed = r.t; e.stun = 0; e.high = e.air = 0; e.push = 0; e.shield = r.t + 1.8; e.mode = ''; e.clock = 2; e.turnNo = 0; e.pull = 0; e.hold = 0; e.say = { text: e.phase === 4 ? signature(e)[0] + '!' : e.def.lines[e.phase - 2], left: 3 }; e.speed *= 1.07; if (e.phase === 2) loosen(r, e); for (let i = 0; i < 6; i++) scar(r, e, e.x + (r.rng() - .5) * 420, e.y + (r.rng() - .5) * 300, 70);
    clear(r, e); r.foeShots.length = 0; for (const z of r.zones) if (z.fuse && z.by === e.def) { z.life = 0; z.void = true; } r.zones = r.zones.filter(z => !z.void);
    r.waves.push({ x: e.x, y: e.y, r: 330, life: .6, max: .6, kind: 'boom' }); const d = Math.hypot(r.p.x - e.x, r.p.y - e.y) || 1; if (d < 330) { r.p.vx += (r.p.x - e.x) / d * 620; r.p.vy += (r.p.y - e.y) / d * 620; }
    r.drops.push({ kind: 'food', x: r.p.x - 70, y: r.p.y + 60 }, { kind: 'food', x: r.p.x + 70, y: r.p.y + 60 }); r.events.push({ e: 'rage', def: e.def, phase: e.phase });
  }
}
/** Number Three only looks finished: the victory screen comes up, and then something reaches through it. */
export const FAKE = { rip: 4.2, back: 5 };
function playDead(r, e) { const u = r.t - e.fake; r.p.hurt = Math.max(r.p.hurt, .2); if (u > FAKE.rip && !e.ripped) { e.ripped = true; r.events.push({ e: 'fakerip', def: e.def }); } if (u > FAKE.back) { e.fake = 0; e.shield = 0; r.safe = r.t + 1.2; } }
/** Nobody deletes a monster in two seconds: past 1.3% of its health in one second, damage counts a tenth. */
export function soak(r, e, dmg) { const cap = e.max * .013; if (!(e.soakEnd > r.t)) { e.soakEnd = r.t + 1; e.soaked = 0; } const free = Math.max(0, cap - e.soaked); e.soaked += dmg; const n = dmg <= free ? dmg : free + (dmg - free) * .1; return e.phase < 4 ? Math.max(0, Math.min(n, e.hp - e.max * STEPS[e.phase - 1] + 1)) : n; }
/** Falls over at last: called from Run.kill. */
export function monsterDown(r, e) {
  r.monster = null; if (r.wide) { r.wide = false; r.viewR /= 1.25; } clear(r, e); for (const o of r.enemies) if (o.holder === e) o.dead = true; for (const z of r.zones) if ((z.fuse || z.kind === 'ember') && z.by === e.def) { z.life = 0; z.void = true; } r.zones = r.zones.filter(z => !z.void); r.foeShots.length = 0; r.tally.monsters++; r.bossKills++; r.legend = e.def;
  r.p.hp = r.s.hp; r.coins += Math.round(300 * r.s.gold); r.ot.next = r.t + 900; r.ot.omen = false; r.ot.at = Math.max(r.ot.at, r.t + 60); r.nextBoss = r.t + 100;
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, d = 40 + i % 4 * 30; r.drops.push({ kind: 'coin', value: 5, x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d }); }
  r.drops.push({ kind: 'gem', value: 900, x: e.x, y: e.y }, { kind: 'jackpot', x: e.x, y: e.y + 70 }); r.events.push({ e: 'monsterdown', def: e.def }); task(r, 1.8, 'queue', { what: 'legend' });
}

const ent = (r, kind, x, y, o) => { const e = { kind, x, y, vx: 0, vy: 0, r: 20, life: 3, age: 0, hit: new Map(), seed: r.rng() * 9, ...o }; r.ents.push(e); return e; };
const plan = (r, e, wait, fn) => r.plans.push({ at: r.t + wait, who: e, fn: () => { if (!e.dead && !(e.shield > r.t)) fn(); } });
const toward = (r, e) => Math.atan2(r.p.y - e.y, r.p.x - e.x);
/** Each returns how long the monster is busy with it. */
export const BIG = {
  // Turning beams of light, water or whatever this one is full of. Walk around with them.
  beam(r, e) { const n = lv(e), way = r.rng() < .5 ? -1 : 1; e.hold = r.t + 5.4; ent(r, 'beam', e.x, e.y, { who: e, n, ang: toward(r, e) - way * Math.PI / n * .8, spin: way * (.3 + .05 * lv(e)), warm: 1.2, life: 5.4, len: 1100, wide: 21, dmg: e.dmg * .8, color: e.def.color }); return 6; },
  // Everything hits except the green spots.
  flood(r, e) { const n = 2, a = r.rng() * TAU, safe = []; for (let i = 0; i < n; i++) { const b = a + i * (2 + r.rng() * 1.6), d = 150 + r.rng() * 90; safe.push({ x: r.p.x + Math.cos(b) * d, y: r.p.y + Math.sin(b) * d, r: 78 }); } e.hold = r.t + 2; ent(r, 'flood', r.p.x, r.p.y, { who: e, safe, life: 3, max: 3, dmg: e.dmg * 1.25, color: e.def.color }); return 4; },
  // Rings that roll outwards with one gap each. Go through the gap, or dash.
  quake(r, e) { for (let i = 0; i < 1 + lv(e); i++) plan(r, e, .5 + i * 1.05, () => { ent(r, 'shock', e.x, e.y, { who: e, r: e.r * .7, max: 900, v: 250, life: 4, gap: toward(r, e) + (r.rng() - .5) * 2.2, open: .42, dmg: e.dmg * .8, color: e.def.color }); r.events.push({ e: 'land', big: true }); }); return 2.6 + lv(e) * .9; },
  stream(r, e) { const spin = (r.rng() < .5 ? -1 : 1) * .19, a = r.rng() * TAU; for (let i = 0; i < 24; i++) plan(r, e, .35 + i * .14, () => { for (let j = 0; j < 3; j++) r.foeShot(e, a + i * spin + j / 3 * TAU, 165, 10); }); return 4.6; },
  slams(r, e) { for (let i = 0; i < 3; i++) plan(r, e, i * 1.55, () => r.bossAct(e, toward(r, e), 'stomp')); return 5.4; },
  rampage(r, e) { for (let i = 0; i < 3; i++) plan(r, e, i * 1.75, () => r.bossAct(e, toward(r, e), 'charge')); return 5.9; },
  vacuum(r, e) { e.pull = 3; plan(r, e, 2.6, () => r.bossAct(e, toward(r, e), 'ring')); return 4.6; },
  debris(r, e) { for (let i = 0; i < 1 + lv(e); i++) plan(r, e, i * 1.1, () => r.bossAct(e, 0, 'rain')); return 2.4 + lv(e) * .9; },
  family(r, e) { const list = cast(r.stage).filter(id => !r.enemies.some(q => q.mini && !q.dead && q.def.id === id)); if (r.enemies.filter(q => q.mini && !q.dead).length > 1 || !list.length) { r.bossAct(e, 0, 'summon'); return 2.4; } const m = r.spawn(byId(BOSSES, any(r, list)), e.x + 90, e.y, { boss: LATE_SLOT, mini: true }); m.hp = m.max *= .6; r.events.push({ e: 'rematch', def: m.def }); return 3; },
};
export function monsterAct(r, e, a) {
  const list = e.def.moves[lv(e) - 1], move = list[(e.oldNo = (e.oldNo || 0) + 1) % list.length], say = e.def.shout?.[move]; if (say) e.say = { text: say, left: 2 };
  let busy = 2.4; if (BIG[move]) busy = BIG[move](r, e); else r.bossAct(e, a, move); e.clock = busy * [1, 1, .95, .9, .84][e.phase];
}
/** Beams, rings and floods, once per frame. */
export function stepBig(r, e, dt) {
  const p = r.p, reach = r.radius * .7;
  if (e.kind === 'beam') {
    e.x = e.who.x; e.y = e.who.y; if (e.age < e.warm) return; e.ang += e.spin * dt;
    for (let i = 0; i < e.n; i++) { const a = e.ang + i / e.n * TAU, dx = p.x - e.x, dy = p.y - e.y, along = dx * Math.cos(a) + dy * Math.sin(a); if (along > 0 && along < e.len && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < e.wide + reach) r.hitPlayer(e.dmg, e.who.def.ail, null, e.who.def); }
  }
  if (e.kind === 'shock') { const was = e.r; e.r += e.v * dt; if (e.r > e.max) e.life = 0; const d = Math.hypot(p.x - e.x, p.y - e.y), off = Math.abs(((Math.atan2(p.y - e.y, p.x - e.x) - e.gap + Math.PI * 9) % TAU) - Math.PI); if (d > was - 12 - reach && d < e.r + 12 + reach && off > e.open && !(p.air > .35)) r.hitPlayer(e.dmg, null, null, e.who.def); }
  if (e.kind === 'flood' && e.life <= dt && !e.done) { e.done = true; r.waves.push({ x: p.x, y: p.y, r: 700, life: .45, max: .45, kind: 'boom' }); r.events.push({ e: 'land', big: true }); if (!e.safe.some(q => Math.hypot(p.x - q.x, p.y - q.y) < q.r)) r.hitPlayer(e.dmg, e.who.def.ail, null, e.who.def); }
}

/** Testing: finishes a build and jumps to just before the monster. Nothing from such a run is saved. */
export function skipToMonster(r, guest) {
  r.test = r.won = true; r.rush = null; r.continueEndless(); r.queue = []; r.bossIndex = r.sched.length; r.t = monsterAt(r.stage) - 12; r.enemies.length = r.foeShots.length = 0; r.met = 99; r.level = Math.max(r.level, 100); r.xp = 0;
  for (const w of WEAPONS) if (r.weapons.length < 6) r.weapons.some(x => x.id === w.id) || r.addWeapon(w.id); r.passives = r.weapons.map(w => ({ id: byId(WEAPONS, w.id).with, level: 5 })); for (const w of r.weapons) { w.level = 8; w.evo = true; } void PASSIVES;
  for (const p of PERKS) r.perks[p.id] = Math.min(p.max, p.id === 'omight' ? 14 : 6); r.findCombos(); r.p.hp = r.s.hp; openOvertime(r); r.ot.at = monsterAt(r.stage) + EVERY;
  r.eliteAt = r.hordeAt = r.eventAt = r.goblinAt = r.dealAt = r.jobAt = r.nextBoss = r.t + 30;
  if (guest) r.nextBoss = r.t + 5; // so there is somebody for it to eat
}
