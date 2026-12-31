// Who feels at home where. Three kinds of match between a butt and a stage:
//   Home Turf   an advantage of its own that only this butt has here. Two or three stages each, and every stage has two.
//   Resistant   one of the stage's hazards does nothing to it, or half of what it does to others
//   Vulnerable  one of the hazards hits it harder than anybody else
// None of it is needed to win. A home may have:
//   floors [ids]      floor patches it does not mind here           mods {stat: n}   small bonuses while it is here
//   start(r)          when the run begins                           step(r, dt)      every frame
//   burst(r, z, on)   something erupts from the floor nearby; on = you are standing in it. true means it does not hurt you
//   prop(r, o)        you set off a stage object                    kill(r, e)       an ordinary enemy died
//   food(r)           you ate something                             harm(r, cause)   what the damage is multiplied by
//   spin(r, out)      the Oracle's reels stopped                    table(r)         the dice were good to you
//   lag(r)            the connection dropped                        wind             how much of the wind it feels
//   sight             how far it sees in the dark, times the usual
import { TASKS, task } from './run-tasks.mjs';
TASKS.again = (r, { x, y }) => r.splash(x, y, 170, objectUnit(r) * 3, { k: 240, kind: 'sludge' });
import { BUTTS, STAGES, STYLES, ENEMIES, SHRUGS, byId } from './run-data.mjs';
import { ent, suck, objectUnit, as } from './run-powers.mjs';
const TAU = Math.PI * 2, { cos, sin, hypot, max, min } = Math;

/** A few words over your head, now and then. */
export const cheer = (r, text, gap = 7) => { r.cheered ??= {}; if ((r.cheered[text] || -99) > r.t - gap) return; r.cheered[text] = r.t; r.events.push({ e: 'home', text }); };
const feel = (r, id, name, icon, time, mods) => r.addEffect({ id: 'home-' + id, name, icon, time, mods }, false);
const drop = (r, kind, x, y, o = {}) => r.drops.push({ kind, x, y, ...o }), coins = (r, n) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; drop(r, 'coin', r.p.x + cos(a) * 90, r.p.y + sin(a) * 90, { value: 1 }); } };
/** Runs fn every `sec` seconds of a run. */
const every = (r, id, sec, dt, fn) => { const c = r.homeClock ??= {}; c[id] = (c[id] ?? sec * .5) - dt; if (c[id] <= 0) { c[id] = sec; fn(); } };
const on = (r, kind) => r.stage.patch === kind && !(r.p.air > .35) && !!r.patchAt(r.p.x, r.p.y);
const FOOD = ['burger', 'fries', 'cupcake', 'pancake', 'ketchup', 'meatball', 'milkshake', 'egg', 'banana', 'beans', 'baguette', 'lobster', 'candybar', 'cookie'], GHOSTS = ['ghost', 'bat', 'skully', 'waxman', 'badmirror', 'labcoat', 'mop'];
/** Puddles of seawater that a wave leaves on the sand. The first one to step in gets it. */
const tide = (r, dt, fn) => { every(r, 'tide', 13, dt, () => { const a = r.rng() * TAU; ent(r, 'tidepool', r.p.x + cos(a) * 190, r.p.y + sin(a) * 190, { r: 46, life: 16, max: 16 }); }); for (const e of r.ents) if (e.kind === 'tidepool' && e.age > .4 && hypot(e.x - r.p.x, (e.y - r.p.y) / .8) < e.r + 8) { e.life = 0; r.waves.push({ x: e.x, y: e.y, r: 110, life: .35, max: .35, kind: 'suds' }); fn(); } };
const slick = why => ({ why, slick: true });

export const HOMES = {
  classic: { lab: { why: 'Broken vats often leave a snack behind', prop(r, o) { if (r.rng() < .55) { drop(r, 'food', o.x + 40, o.y + 46); cheer(r, 'Lab leftovers'); } } } },
  jelly: { candy: { why: 'Syrup does not stick' }, pool: { why: 'Bounces off the water and never drifts', floors: ['water'] } },
  stone: { hell: { why: 'Lava does not burn' }, beach: { why: 'The wind cannot move it at all' } },
  balloon: { locker: { why: 'Steam lifts it: untouchable for a moment, then faster', burst(r, z, inside) { if (!inside || z.erupt !== 'steam') return false; r.p.hurt = max(r.p.hurt, 1.5); feel(r, 'lift', 'Updraft', 'balloon', 3.5, { speed: .3 }); cheer(r, 'Going up'); return true; } } },
  cactus: { beach: { why: 'Rooted: feels a fifth of the wind, and gusts sharpen its spikes', wind: .2, step(r) { if (r.wind) feel(r, 'sand', 'Sandblasted', 'hedgehog', 1, { thorns: 24 }); } } },
  frost: { frozen: { why: 'Never slips on ice' }, pool: { why: 'Freezes the water it stands on, and whoever is near', floors: ['water'], step(r, dt) { if (on(r, 'water')) every(r, 'floe', .5, dt, () => { r.near(r.p.x, r.p.y, 130, e => { e.chill = max(e.chill || 0, e.boss ? .4 : 1.2); }); cheer(r, 'Solid footing', 20); }); } } },
  chili: { hell: { why: 'Lava and fire do not burn' }, locker: { why: 'Steam heals it a little', burst(r, z, inside) { if (!inside || z.erupt !== 'steam') return false; r.heal(r.s.hp * .06); cheer(r, 'A nice sauna'); return true; } } },
  robot: { web: { why: 'Sparks do nothing, and a dropped connection overclocks it', burst: (r, z, inside) => inside && z.erupt === 'spark', lag(r) { feel(r, 'clock', 'Overclocked', 'battery', 9, { cd: -.35 }); } } },
  gold: { craps: { why: 'Falling dice do half damage, and good rolls pay extra', harm: (r, c) => c === 'dice' ? .5 : 1, table(r) { coins(r, 12); cheer(r, 'House money'); } }, commodus: { why: 'Coins pay half as much again, and wheels cost 12 instead of 20', coins: 1.5, price: 12 } },
  zombie: { haunted: { why: 'Sees in the dark, and ghosts take it for one of their own', sight: Infinity, step(r, dt) { every(r, 'kin', 6, dt, () => { let n = 0; r.near(r.p.x, r.p.y, 260, e => { if (!e.boss && GHOSTS.includes(e.def.id)) { e.lost = r.t + 3.2; n++; } }); if (n) cheer(r, 'One of us', 14); }); } } },
  peach: { store: { why: 'Food heals half as much again, and there is free fruit', food: r => { r.heal(12.5); }, step(r, dt) { every(r, 'fruit', 38, dt, () => { drop(r, 'food', ...r.rim(undefined, 170), { fruit: true }); cheer(r, 'Free fruit'); }); } } },
  bee: { candy: { why: 'Drinks the syrup: faster on its feet and with its weapons', step(r) { if (on(r, 'syrup')) { feel(r, 'nectar', 'Nectar', 'honey', 5, { cd: -.22, speed: .15 }); cheer(r, 'Nectar', 25); } } } },
  royal: { porta: { why: 'Mud does not slow it' }, office: { why: 'Staff bow for longer, and golden ones hit 15% less hard', bow: 1.3, elite: .85 } },
  galaxy: { space: { why: 'Meteors bounce off' }, web: { why: 'Keeps blinking while the connection is down, and sparks do nothing', steady: true, burst: (r, z, inside) => inside && z.erupt === 'spark' } },
  cow: { porta: { why: 'Mud does not slow it' }, store: { why: 'Never slips on spilled milk' }, diner: { why: 'Beating food makes it faster for a while', kill(r, e) { if (FOOD.includes(e.def.id)) { feel(r, 'fed', 'Well fed', 'burrito', 4, { speed: .22 }); cheer(r, 'Second breakfast', 25); } } } },
  pumpkin: { haunted: { why: 'Its candle lights much more of the room, and scares things off', sight: 1.75, step(r, dt) { every(r, 'boo', 7, dt, () => { let n = 0; r.near(r.p.x, r.p.y, 170, e => { if (!e.boss) { e.fear = max(e.fear || 0, 1.8); n++; } }); if (n) { r.waves.push({ x: r.p.x, y: r.p.y, r: 170, life: .4, max: .4, kind: 'fire' }); cheer(r, 'Boo', 20); } }); } } },
  donut: { diner: { why: 'Immune to grease' }, candy: { why: 'Soaks up syrup, and then everything it throws is bigger', floors: ['syrup'], step(r) { if (on(r, 'syrup')) { feel(r, 'glaze', 'Extra glaze', 'lolly', 6, { area: .3 }); cheer(r, 'Extra glaze', 25); } } } },
  shark: { pool: { why: 'Swims without drifting' }, beach: { why: 'Tide pools start a feeding frenzy', step(r, dt) { tide(r, dt, () => { feel(r, 'frenzy', 'Smells blood', 'fangs', 7, { cd: -.3, leech: 5, speed: .12 }); cheer(r, 'Feeding time'); }); } } },
  skunky: { sewer: { why: 'Sludge heals it and makes its poison stronger', burst(r, z, inside) { if (!inside || z.erupt !== 'sludge') return false; r.heal(5); feel(r, 'ripe', 'Ripe', 'gas', 7, { poison: .3, area: .12 }); cheer(r, 'Home sweet home'); return true; } } },
  disco: { commodus: { why: 'Winning spins start a dance that hurts, and paylines do half damage', harm: (r, c) => c === 'payline' ? .5 : 1, spin(r, out) { if (!out.kind) return; r.waves.push({ x: r.p.x, y: r.p.y, r: 280, life: .5, max: .5, kind: 'soda' }); as(r, 'slots', () => r.near(r.p.x, r.p.y, 280, e => { e.dance = r.t + 1; if (!e.boss) e.stun = max(e.stun || 0, 1); r.hurt(e, objectUnit(r) * 1.6); })); cheer(r, 'Everybody dance', 15); } }, porta: { why: 'Dances over the mud, and its beat hits harder there', floors: ['mud'], beat: 1.9 } },
  fatass: { hell: { why: 'Takes half damage from lava' }, diner: { why: 'Grease cannot move it, and food makes it grow twice as much', floors: ['grease'], growth: 2 } },

  lucky: { craps: { why: 'Falling dice never touch it', burst: (r, z, inside) => inside && z.erupt === 'dice' }, commodus: { why: 'Every five misses, the next spin is a sure win', spin(r, out, O) { if (out.kind || O.last?.by) return; if ((r.missed = (r.missed || 0) + 1) >= 5) { r.missed = 0; O.queue.push({ pair: true, by: 'luck' }); cheer(r, 'Due for a win'); } } } },
  twoply: { lab: { why: 'Broken vats can patch up a paper layer', prop(r) { if (r.ward < 4 && r.rng() < .7) { r.ward++; cheer(r, 'Fresh paper'); } } }, office: { why: 'Starts with four layers of premium paper, each good for one hit', start(r) { r.ward = 4; } } },
  polar: { web: { why: 'Sparks charge it up instead of hurting', burst(r, z, inside) { if (!inside || z.erupt !== 'spark') return false; as(r, 'object', () => r.splash(r.p.x, r.p.y, 175, objectUnit(r) * 2.2, { k: 240, kind: 'spark' })); cheer(r, 'Charged up'); return true; } }, space: { why: 'Throws falling meteors back at the crowd', burst(r, z, inside) { if (z.erupt !== 'meteor' || (!inside && hypot(z.x - r.p.x, z.y - r.p.y) > 150)) return false; for (const e of r.closest(r.p.x, r.p.y, 2, 380)) r.blasts.push({ src: 'object', x: e.x, y: e.y, r: 78, dmg: objectUnit(r) * 2.4, at: r.t + .45, from: r.t, w: null, st: { extra: {} }, kind: 'meteor' }); cheer(r, 'Return to sender'); return true; } } },
  plunge: { sewer: { why: 'Sludge geysers run backwards near it and drag enemies down', burst(r, z, inside) { if (z.erupt !== 'sludge' || (!inside && hypot(z.x - r.p.x, z.y - r.p.y) > 240)) return false; suck(r, z, 210, 1500, .06); let n = 0; for (const e of r.closest(z.x, z.y, 8, 120)) if (n < 3 && !e.boss && !e.elite) { n++; e.shrunk = true; as(r, 'object', () => r.kill(e)); } r.waves.push({ x: z.x, y: z.y, r: 110, life: .35, max: .35, kind: 'suds' }); cheer(r, 'All clear below', 15); return true; } }, lab: { why: 'Vats it breaks hit a second time', prop(r, o) { task(r, .5, 'again', { x: o.x, y: o.y }, { src: 'object' }); } } },
  flex: { locker: { why: 'Steam does not hurt it: it warms up the Pump', burst(r, z, inside) { if (!inside || z.erupt !== 'steam') return false; r.p.pump = min(1, r.p.pump + .4); r.p.pumped = r.t; cheer(r, 'Warmed up'); return true; } } },
  ghostly: { haunted: { why: 'Sees in the dark, and walks through walls of enemies for longer', sight: Infinity, phase: 1.7 } },
  corp: { office: { why: 'Starts with two employees, and the staff are worth more experience', mods: { xp: .2 }, start(r) { for (const s of [-1, 1]) { const e = r.spawn(byId(ENEMIES, 'necktie'), r.p.x + s * 70, r.p.y + 40, { child: true }); if (e) { e.charm = r.t + 60; e.staff = true; } } } } },
  octo: { pool: { why: 'In its element: no drifting, and longer tentacles', floors: ['water'], wet: true, reach: 1.35 }, beach: { why: 'Moves at full speed, and tide pools make its tentacles faster', wet: true, step(r, dt) { tide(r, dt, () => { feel(r, 'tide', 'High tide', 'wave', 8, { cd: -.25, area: .2 }); cheer(r, 'High tide'); }); } } },
  butter: { diner: slick('Grease makes it faster and easier to steer'), store: slick('Milk makes it faster and easier to steer') },
  tumble: { beach: { why: 'Rides the wind wherever it likes, much faster', wind: 0, gusty: 1.45 }, porta: { why: 'Rolls mud into clumps and throws them', floors: ['mud'], step(r, dt) { if (on(r, 'mud') && hypot(r.p.vx, r.p.vy) > 60) every(r, 'clump', .45, dt, () => { const f = r.closest(r.p.x, r.p.y, 1, 330)[0], a = f ? Math.atan2(f.y - r.p.y, f.x - r.p.x) : r.rng() * TAU; r.shots.push({ src: 'body', x: r.p.x, y: r.p.y, vx: cos(a) * 340, vy: sin(a) * 340, r: 13, dmg: objectUnit(r) * .9, pierce: 2, life: 1.3, kind: 'lob', st: { extra: { chill: .5 }, area: 1 }, hit: new Map(), age: 0, rot: 0 }); cheer(r, 'Mud slinger', 25); }); } } },
  glitch: { web: { why: 'Sparks and dropped connections make copies of it that fight', burst(r, z, inside) { if (!inside || z.erupt !== 'spark') return false; double(r, 1); return true; }, lag(r) { double(r, 3); }, steady: true } },
  diamond: { frozen: { why: 'Ice mends its shell twice as fast', mend: 2.2 }, commodus: { why: 'A payline breaks its shell, and the light goes into the crowd', reflect: true } },
  kernel: { hell: { why: 'The heat is what it was waiting for: more enemies explode', mods: { boom: .12 } }, diner: { why: 'Buttered already: grease does not move it', floors: ['grease'] } },
  abduct: { space: { why: 'Meteors never hit it, and the beam is ready sooner', beam: .65, burst: (r, z, inside) => inside && z.erupt === 'meteor' } },
  unseen: { haunted: { why: 'Sees in the dark, and hides more often', sight: Infinity, fade: .7 }, office: { why: 'Nobody at work has ever noticed it', mods: { dodge: .1 } } },
  pit: { diner: { why: 'Food heals half as much again', food: r => { r.heal(12.5); } }, sewer: { why: 'Drinks the sludge, and feels better for it', burst(r, z, inside) { if (!inside || z.erupt !== 'sludge') return false; r.heal(6); cheer(r, 'Refreshing'); return true; } } },
  goldthrone: { commodus: { why: 'Coins pay half as much again', coins: 1.5 }, porta: { why: 'Mud does not slow a throne', floors: ['mud'] } },
  holy: { hell: { why: 'Lava and fire do half damage on blessed cheeks', harm: (r, c) => ['lava', 'fire'].includes(c) ? .5 : 1 }, haunted: { why: 'Its glow lights up the room', sight: Infinity } },
  theseus: { lab: { why: 'Spare parts everywhere: broken vats leave experience behind', prop(r, o) { drop(r, 'gem', o.x + 36, o.y + 30, { value: 6 }); cheer(r, 'That will fit'); } }, web: { why: 'Every update fits: weapons work faster here', mods: { cd: -.08 } } },
  house: { craps: { why: 'Falling dice never touch the house', burst: (r, z, inside) => inside && z.erupt === 'dice' }, commodus: { why: 'Wheels cost 12 instead of 20', price: 12 } },
  made: { commodus: { why: 'Vinny drops by about twice as often', friend: 2 }, craps: { why: 'Knows the dealer: falling dice do half damage', harm: (r, c) => c === 'dice' ? .5 : 1 } },
};
/** Copies of you that stand and fight for a while. */
export function double(r, n, life = 5) { for (let i = 0; i < n; i++) { const a = i / n * TAU + r.rng(); ent(r, 'double', r.p.x + (n > 1 ? cos(a) * 95 : 0), r.p.y + (n > 1 ? sin(a) * 95 : 0), { src: 'body', r: 96, life, max: life, dmg: 11 * r.might * (1 + r.t / 200), face: r.p.fx < 0 ? -1 : 1 }); } cheer(r, 'Copied', 15); }

/** harm: what a cause is multiplied by. ail: an ailment that lasts twice as long. */
export const WEAK = {
  balloon: { beach: { why: 'Wind blows it twice as far' }, frozen: { why: 'Wind blows it twice as far' } },
  twoply: { pool: { why: 'Wet paper: Soggy lasts twice as long', ail: 'soaked' }, hell: { why: 'Paper burns: lava and fire hurt half as much again', harm: { lava: 1.5, fire: 1.5 } } },
  butter: { hell: { why: 'Melts: lava and fire hurt half as much again', harm: { lava: 1.5, fire: 1.5 } } },
  tumble: { hell: { why: 'Dry as a bone: lava and fire hurt half as much again', harm: { lava: 1.5, fire: 1.5 } } },
  frost: { hell: { why: 'Lava and fire hurt it a quarter more', harm: { lava: 1.25, fire: 1.25 } } },
  robot: { pool: { why: 'Short circuits: Soggy lasts twice as long', ail: 'soaked' } },
};
export const homeOf = (butt, stage) => HOMES[butt.id]?.[stage.id] || null, weakOf = (butt, stage) => WEAK[butt.id]?.[stage.id] || null;

// ---- For the screens ---------------------------------------------------------
/** Everybody at home on a stage: [{ butt, why }]. */
export const turf = x => BUTTS.filter(b => HOMES[b.id]?.[x.id]).map(butt => ({ butt, why: HOMES[butt.id][x.id].why }));
export const weaklings = x => BUTTS.filter(b => WEAK[b.id]?.[x.id]).map(butt => ({ butt, why: WEAK[butt.id][x.id].why }));
const ERUPTS = { steam: 'steam jets', sludge: 'sludge geysers', spark: 'sparks', fire: 'bursts of fire' };
/** What a butt shrugs off on a stage without being at home there. */
export function resists(b, x) {
  if (HOMES[b.id]?.[x.id] || WEAK[b.id]?.[x.id]) return ''; const p = b.proof || {}, m = STYLES[b.move], out = [];
  if (x.patch && (p.floors?.includes(x.patch) || m.fly || (m.solid && !m.sit && x.patch !== 'lava'))) out.push(SHRUGS[x.patch]); else if (x.patch && p.half?.includes(x.patch)) out.push(`half of ${SHRUGS[x.patch]}`);
  if (x.erupt && (p.bursts?.includes(x.erupt) || (m.fly && ERUPTS[x.erupt]))) out.push(SHRUGS[x.erupt] || ERUPTS[x.erupt]);
  if (x.wind && m.solid) out.push('wind'); if (x.id === 'frozen' && (p.floors?.includes('ice') || m.solid)) out.push('ice');
  return out.length ? `Does not mind ${out.join(' or ')}`.replace('mind half', 'mind') : '';
}
export const sturdy = x => BUTTS.map(butt => ({ butt, why: resists(butt, x) })).filter(o => o.why);
/** One butt's own list, for the Butts tab: { home, weak }, each [{ stage, why }]. */
export const places = b => { const list = t => STAGES.filter(x => t[b.id]?.[x.id]).map(stage => ({ stage, why: t[b.id][stage.id].why })); return { home: list(HOMES), weak: list(WEAK) }; };

