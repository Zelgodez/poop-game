// The big stuff: super abilities, stage objects, side jobs, secret bosses, rivalries and boss rush.
// Like run-sim.mjs this has no drawing. Everything that moves by itself is an entry in run.ents;
// run-extras.mjs draws each kind.
import { TASKS, task, carryOut } from './run-tasks.mjs';
import { newLedger } from './run-ledger.mjs';
import { arrive } from './run-boss.mjs';
import { BOSS_SLOTS, LATE_SLOT, BOSSES, BOOSTS, SUPER_LEVEL, byId } from './run-data.mjs';
import { SECRETS, RIVALS, PROPS, JOBS } from './run-lore.mjs';
import { stepBig } from './run-monsters.mjs';
import { HAZARDS, stepHazard } from './run-fight.mjs';
const TAU = Math.PI * 2;
export const RUSH_LENGTH = 10;
export const newTally = () => ({ by: {}, hurtBy: {}, dealt: 0, crits: 0, big: 0, healed: 0, props: 0, food: 0, kinds: {}, dash: 0, cleanDash: 0, still: 0, lastHit: 0, jobs: 0, secret: '', supers: 0, ails: 0, hits: 0, lava: 0, airlock: 0, points: 0, pooponds: 0, water: 0, lag: 0, monsters: 0, overtime: 0, rivals: 0, spins: 0, jackpots: 0, tickets: 0, ...newLedger() });
/** Enemy toughness at this point of the run. Supers and objects keep pace with it. */
const tough = r => { const m = r.t / 60; return 1 + m * .2 + m * m * .045; };
export const objectUnit = r => 15 * (.6 + r.might * .4) * tough(r);
export const unit = r => 18 * r.might * tough(r);
export const ST = { extra: {}, w: null };
export const ent = (r, kind, x, y, o = {}) => { const e = { src: r.src, kind, x, y, vx: 0, vy: 0, r: 20, life: 3, age: 0, hit: new Map(), seed: r.rng() * 9, ...o }; r.ents.push(e); return e; };
/** Hurt everything near a point, each enemy at most once per `gap` seconds for this entry. */
export function touch(r, e, x, y, rad, dmg, opt = {}, gap = Infinity) {
  r.near(x, y, rad, f => { if ((e.hit.get(f.id) ?? -1) > r.t) return; e.hit.set(f.id, r.t + gap); effect(f, opt); r.hurt(f, dmg * (f.boss ? e.bossK || 1 : 1), { x, y, st: ST, ...opt }); });
}
export function effect(f, o) { if (o.burn) { f.burn = 3; f.burnDmg = Math.max(f.burnDmg || 0, o.burn); } if (o.chill) f.chill = Math.max(f.chill || 0, f.boss ? 1 : o.chill); if (o.stun) f.stun = Math.max(f.stun || 0, f.boss ? Math.min(.8, o.stun * .3) : o.stun); if (o.fear && !f.boss) f.fear = Math.max(f.fear || 0, o.fear); }
export const ring = (r, x, y, max, dmg, o = {}) => ent(r, 'ring', x, y, { r: 10, max, dmg, v: o.v || 520, life: 3, look: o.look || 'boom', opt: o });
export const shot = (r, x, y, a, v, rad, dmg, kind, o = {}) => r.shots.push({ src: r.src, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rad, dmg, pierce: 3, life: 1.6, kind, st: { ...ST, area: 1 }, hit: new Map(), age: 0, rot: r.rng() * 6, ...o });
export const cloud = (r, x, y, rad, life, dmg, look, extra = {}, more = {}) => r.zones.push({ src: r.src, x, y, r: rad, life, max: life, tick: 0, every: .4, dmg, st: { extra }, w: null, kind: 'trail', look, seed: r.rng() * 9, ...more });
export const later = (r, x, y, rad, dmg, wait, kind) => r.blasts.push({ src: r.src, x, y, r: rad, dmg, at: r.t + wait, from: r.t, w: null, st: ST, kind });

/** Runs fn with everything it does, now or later, put down to one source in the statistics. */
export function as(r, src, fn) { const was = r.src, n = r.plans.length; r.src = src; fn(); for (const q of r.plans.slice(n)) q.src ??= src; r.src = was; }

// ---- Super abilities --------------------------------------------------------
// start(r, u, s) runs once; tick runs every `every` seconds; step runs every frame. s is the live state, u a unit of damage.
export const SUPERS = {
  classic: { time: 2.6, start(r, u) { const p = r.p; ent(r, 'log', p.x, p.y, { r: 62, vx: p.fx * 560, vy: p.fy * 560, dx: p.fx, dy: p.fy, life: 2.6, dmg: u * 4.5 }); } },
  jelly: { time: 2.8, every: .45, tick(r, u, s) { if (s.n > 6) return; ring(r, r.p.x, r.p.y, 130 + s.n * 50, u * 1.5, { k: 260, look: 'jelly' }); r.events.push({ e: 'land' }); } },
  stone: { time: 3.2, every: .1, tick(r, u) { const f = r.closest(r.p.x, r.p.y, 40, 430), e = f[Math.floor(r.rng() * f.length)], a = r.rng() * TAU, d = r.rng() * 280; later(r, e ? e.x : r.p.x + Math.cos(a) * d, e ? e.y : r.p.y + Math.sin(a) * d, 74, u * 1.9, .4, 'meteor'); } },
  balloon: { time: 3, start(r, u, s) { s.a = Math.atan2(r.p.fy, r.p.fx); s.hit = new Map(); }, step(r, u, s, dt, inp) { const p = r.p; if (Math.hypot(inp.x, inp.y) > .2) { const want = Math.atan2(inp.y, inp.x), q = Math.atan2(Math.sin(want - s.a), Math.cos(want - s.a)); s.a += q * Math.min(1, dt * 5); } const a = s.a + Math.sin(s.t * 13) * .9; p.dash = .12; p.vx = Math.cos(a) * 620; p.vy = Math.sin(a) * 620; p.turn = a; touch(r, s, p.x, p.y, r.radius + 78, u * 3.2, { k: 260 }, .3); }, every: .07, tick(r) { r.waves.push({ x: r.p.x, y: r.p.y, r: 46, life: .4, max: .4, kind: 'fart' }); }, end(r) { r.p.vx *= .15; r.p.vy *= .15; r.splash(r.p.x, r.p.y, 190, unit(r) * 3, { k: 500, kind: 'fart' }); } },
  cactus: { time: 1.5, every: .42, tick(r, u, s) { for (let i = 0; i < 30; i++) shot(r, r.p.x, r.p.y, (i + s.n * .5) / 30 * TAU, 520, 9, u * 1.5, 'spine', { pierce: 5, life: .95, st: { ...ST, area: 1, bossK: .4 } }); } },
  frost: { time: 1.9, start(r) { ring(r, r.p.x, r.p.y, 560, 0, { v: 900, stun: 3.4, chill: 5, look: 'ice' }); }, end(r, u) { r.near(r.p.x, r.p.y, 580, f => r.hurt(f, u * 4.6)); r.waves.push({ x: r.p.x, y: r.p.y, r: 520, life: .5, max: .5, kind: 'suds' }); r.events.push({ e: 'shatter' }); } },
  chili: { time: 4, every: .075, tick(r, u, s) { const f = s.n % 2 ? r.closest(r.p.x, r.p.y, 30, 400) : [], e = f[Math.floor(r.rng() * f.length)], a = s.n * 2.4, d = 60 + r.rng() * 280, x = e ? e.x : r.p.x + Math.cos(a) * d, y = e ? e.y : r.p.y + Math.sin(a) * d; ent(r, 'ember', r.p.x, r.p.y, { tx: x, ty: y, sx: r.p.x, sy: r.p.y, life: .55, max: .55, bossK: .4, dmg: u * 1.5 }); } },
  robot: { time: 2.8, start(r, u, s) { s.a = Math.atan2(r.p.fy, r.p.fx); s.len = 640; s.wide = 48; }, step(r, u, s, dt) { const w = Math.atan2(r.p.fy, r.p.fx); s.a += Math.atan2(Math.sin(w - s.a), Math.cos(w - s.a)) * Math.min(1, dt * 4.5); }, every: .12, tick(r, u, s) { const p = r.p, c = Math.cos(s.a), q = Math.sin(s.a); r.near(p.x, p.y, s.len, f => { const dx = f.x - p.x, dy = f.y - p.y, along = dx * c + dy * q; if (along > -20 && along < s.len && Math.abs(dy * c - dx * q) < s.wide + f.r) r.hurt(f, u * .62, { k: 60 }); }); } },
  gold: { time: 3.2, every: .06, tick(r, u, s) { const f = r.closest(r.p.x, r.p.y, 40, 420), e = f[Math.floor(r.rng() * f.length)], a = r.rng() * TAU, d = r.rng() * 260, x = e ? e.x : r.p.x + Math.cos(a) * d, y = e ? e.y : r.p.y + Math.sin(a) * d; later(r, x, y, 44, u * 1.35, .35, 'coinfall'); if (s.n % 5 === 0) r.drops.push({ kind: 'coin', value: 1, x, y }); } },
  zombie: { time: .5, start(r, u) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ent(r, 'undead', r.p.x + Math.cos(a) * 85, r.p.y + Math.sin(a) * 85, { r: 20, life: 9 + r.rng(), dmg: u * .95, v: 215, gap: .4, bossK: .25, wait: .5 + i * .05 }); } } },
  peach: { time: 5, every: .4, tick(r, u, s) { r.heal(r.s.hp * .032); r.near(r.p.x, r.p.y, 360, f => { if (!f.boss) f.stun = Math.max(f.stun || 0, .5); else f.chill = 1; f.root = r.t + .5; r.hurt(f, u * .62, { plain: true }); }); } },
  bee: { time: .5, start(r, u) { for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; ent(r, 'bee', r.p.x, r.p.y, { r: 13, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, life: 8, dmg: u * .5, v: 390, gap: .4, bossK: .22, fly: true }); } } },
  royal: { time: 1, start(r, u) { r.near(r.p.x, r.p.y, 520, f => { effect(f, { stun: 2.6 }); f.kneel = r.t + 2.6; }); const p = r.p; for (let i = -5; i <= 5; i++) ent(r, 'guard', p.x - p.fx * 330 - p.fy * i * 54, p.y - p.fy * 330 + p.fx * i * 54, { r: 30, vx: p.fx * 330, vy: p.fy * 330, life: 2.7, dmg: u * 4.4, k: 260 }); } },
  galaxy: { time: 3.3, start(r, u, s) { s.hole = ent(r, 'hole', r.p.x + r.p.fx * 130, r.p.y + r.p.fy * 130, { r: 400, life: 3.2 }); }, every: .25, tick(r, u, s) { touch(r, s.hole, s.hole.x, s.hole.y, 150, u * .55, {}, 0); }, step(r, u, s, dt) { suck(r, s.hole, 400, 250, dt); }, end(r, u, s) { r.splash(s.hole.x, s.hole.y, 250, u * 4.6, { k: 600, kind: 'blink' }); } },
  cow: { time: 1, start(r, u) { const p = r.p; for (let i = 0; i < 14; i++) { const back = 300 + r.rng() * 240, side = (i - 6.5) * 46; ent(r, 'cow', p.x - p.fx * back - p.fy * side, p.y - p.fy * back + p.fx * side, { r: 34, vx: p.fx * 540, vy: p.fy * 540, life: 2.3, dmg: u * 3.3, k: 420 }); } } },
  pumpkin: { time: 1.2, start(r, u) { ent(r, 'spook', r.p.x, r.p.y, { life: 1.3 }); let treats = 0; r.near(r.p.x, r.p.y, 430, f => { effect(f, { fear: 4.5 }); r.hurt(f, u * 4.4); if (f.dead && treats++ < 5) r.drops.push({ kind: treats % 2 ? 'food' : 'coin', value: 3, x: f.x, y: f.y, candy: true }); }); } },
  donut: { time: .5, start(r, u) { for (let i = 0; i < 5; i++) ent(r, 'dough', r.p.x, r.p.y, { r: 38, a: i / 5 * TAU, d: 30, life: 4.2, dmg: u * 1.4, gap: .35 }); } },
  shark: { time: 1.7, every: .5, tick(r, u, s) { if (s.n > 3) return; const list = r.closest(r.p.x, r.p.y, 30, 380), f = list.find(e => e.boss) || list.find(e => e.elite) || list[Math.floor(r.rng() * Math.min(8, list.length))]; ent(r, 'jaws', f ? f.x : r.p.x + r.p.fx * 120, f ? f.y : r.p.y + r.p.fy * 120, { r: 150, life: .75, bite: .42, dmg: u * 3.6, target: f }); } },
  skunky: { time: 6, start(r) { r.waves.push({ x: r.p.x, y: r.p.y, r: 330, life: .6, max: .6, kind: 'fart' }); }, every: .35, tick(r, u) { r.near(r.p.x, r.p.y, 320, f => { f.chill = Math.max(f.chill || 0, .8); f.poison = 4; f.stacks = Math.min(5, (f.stacks || 0) + 1); f.poisonDmg = Math.max(f.poisonDmg || 0, u * .07); r.hurt(f, u * .42, { plain: true }); }); } },
  disco: { time: 5, every: .5, tick(r, u, s) { r.near(r.p.x, r.p.y, 480, f => { effect(f, { stun: .7 }); f.dance = r.t + .7; r.hurt(f, u * .85); }); r.waves.push({ x: r.p.x, y: r.p.y, r: 480, life: .45, max: .45, kind: s.n % 2 ? 'soda' : 'cans' }); } },
  fatass: { time: 1.25, step(r, u, s, dt, inp) { const p = r.p, q = Math.min(1, s.t / s.time); p.high = Math.sin(q ** .8 * Math.PI) * 330; p.dash = .1; p.vx = inp.x * 380; p.vy = inp.y * 380; }, end(r, u) { const p = r.p; p.high = 0; p.vx = p.vy = 0; p.dash = 0; r.near(p.x, p.y, 330, f => effect(f, { stun: 1.6 })); r.splash(p.x, p.y, 330, u * 8.5, { k: 900, kind: 'clap' }); ring(r, p.x, p.y, 520, u * 1.5, { k: 300 }); r.events.push({ e: 'flop' }); } },
};
export function suck(r, h, range, v, dt) { r.near(h.x, h.y, range, f => { if (f.boss) return; const d = Math.hypot(h.x - f.x, h.y - f.y); if (d > 10) { const k = Math.min(d, v * (1.5 - d / range) * dt) / d; f.x += (h.x - f.x) * k; f.y += (h.y - f.y) * k; } }); }
export const superReady = r => r.level >= SUPER_LEVEL && r.charge >= 1 && !r.sup;
export function useSuper(r) {
  if (!superReady(r) || r.over || r.pending) return false;
  const def = SUPERS[r.butt.id]; r.charge = 0; r.tally.supers++; r.sup = { t: 0, n: 0, next: 0, time: def.time, hit: new Map(), id: r.butt.id };
  r.p.hurt = Math.max(r.p.hurt, .9); r.events.push({ e: 'super', def: r.butt.sup, id: r.butt.id }); as(r, 'super', () => def.start?.(r, unit(r), r.sup)); return true;
}
function stepSuper(r, dt, inp) {
  if (r.level >= SUPER_LEVEL && !r.sup) { const was = r.charge; if (!r.supTold) { r.supTold = true; r.charge = 1; r.events.push({ e: 'superopen', def: r.butt.sup }); } else { r.charge = Math.min(1, r.charge + dt / 70 * r.s.charge * (r.goldSeat ? 1.35 : 1)); if (was < 1 && r.charge >= 1) r.events.push({ e: 'superready' }); } }
  const s = r.sup; if (!s) return; const def = SUPERS[s.id], u = unit(r); s.t += dt; as(r, 'super', () => {
  def.step?.(r, u, s, dt, inp);
  while (def.tick && s.next <= s.t && s.next < s.time) { s.next += def.every; s.n++; def.tick(r, u, s); }
  if (s.t >= s.time) { def.end?.(r, u, s); r.sup = null; }
  });
}

// ---- Things that move by themselves -------------------------------------------
/** Kinds from other files: kind -> (r, e, dt). See run-more.mjs. */
export const MOVERS = {};
/** Where cart i of the train is: they follow each other round the player. */
export const cartAt = (p, e, i) => [p.x + Math.cos(e.a - i * .3) * e.d, p.y + Math.sin(e.a - i * .3) * e.d];
function stepEnts(r, dt) {
  const p = r.p;
  for (const e of r.ents) {
    r.src = e.src; e.age += dt; e.life -= dt; if (e.wait > 0) { e.wait -= dt; continue; }
    if (HAZARDS.has(e.kind)) { stepHazard(r, e); continue; } if (e.kind === 'mark') continue; if (MOVERS[e.kind]) { MOVERS[e.kind](r, e, dt); e.x += e.vx * dt; e.y += e.vy * dt; continue; }
    if (e.kind === 'beam' || e.kind === 'shock' || e.kind === 'flood') { stepBig(r, e, dt); continue; }
    if (e.kind === 'log') { const back = e.age > 1.15; if (back && !e.back) { e.back = true; e.hit.clear(); } const k = back ? -1 : 1; e.vx += (e.dx * 560 * k - e.vx) * Math.min(1, dt * 7); e.vy += (e.dy * 560 * k - e.vy) * Math.min(1, dt * 7); touch(r, e, e.x, e.y, 62, e.dmg, { k: 520 }); for (const s of [-1, 1]) touch(r, e, e.x - e.dy * 72 * s, e.y + e.dx * 72 * s, 50, e.dmg, { k: 520 }); }
    if (['undead', 'bee'].includes(e.kind)) { const f = r.closest(e.x, e.y, 1, 420)[0], tx = f ? f.x : p.x + Math.cos(e.seed + r.t) * 80, ty = f ? f.y : p.y + Math.sin(e.seed + r.t) * 80, d = Math.hypot(tx - e.x, ty - e.y) || 1, k = Math.min(1, dt * (e.fly ? 5 : 9)); e.vx += ((tx - e.x) / d * e.v - e.vx) * k; e.vy += ((ty - e.y) / d * e.v - e.vy) * k; if (f && d < f.r + e.r && !e.fly) { e.vx *= .2; e.vy *= .2; } touch(r, e, e.x, e.y, e.r, e.dmg, { k: 40 }, e.gap); }
    if (e.kind === 'guard' || e.kind === 'cow') touch(r, e, e.x, e.y, e.r, e.dmg, { k: e.k });
    if (e.kind === 'dough') { e.a += dt * (3.4 - Math.min(2, e.age * .4)); e.d += dt * 92; e.x = p.x + Math.cos(e.a) * e.d; e.y = p.y + Math.sin(e.a) * e.d; touch(r, e, e.x, e.y, e.r, e.dmg, { k: 160 }, e.gap); }
    if (e.kind === 'ember') { const q = 1 - e.life / e.max; e.x = e.sx + (e.tx - e.sx) * q; e.y = e.sy + (e.ty - e.sy) * q; e.z = Math.sin(q * Math.PI) * 130; if (e.life <= 0) { touch(r, e, e.tx, e.ty, 56, e.dmg, { burn: e.dmg * .25, k: 80 }); r.waves.push({ x: e.tx, y: e.ty, r: 56, life: .25, max: .25, kind: 'fire' }); if (r.rng() < .35) cloud(r, e.tx, e.ty, 34, 2.4, e.dmg * .16, 'fire', { burn: .3 }); } }
    if (e.kind === 'jaws') { if (e.target && !e.target.dead && e.age < e.bite) { e.x = e.target.x; e.y = e.target.y; } if (!e.done && e.age >= e.bite) { e.done = true; let n = 0; touch(r, e, e.x, e.y, e.r, e.dmg, { k: 0 }); n = e.hit.size; r.heal(r.s.hp * Math.min(.16, .05 + n * .01)); r.events.push({ e: 'bite', x: e.x, y: e.y }); } }
    if (e.kind === 'ring') { e.r += e.v * dt; r.near(e.x, e.y, e.r, f => { if (e.hit.has(f.id) || Math.hypot(f.x - e.x, f.y - e.y) < e.r - 90) return; e.hit.set(f.id, 1); effect(f, e.opt); if (e.dmg) r.hurt(f, e.dmg, { x: e.x, y: e.y, k: e.opt.k || 0, st: ST }); }); if (e.r >= e.max) e.life = 0; }
    if (e.kind === 'shredder') { suck(r, e, 240, 190, dt); touch(r, e, e.x, e.y, 62, e.dmg, {}, .25); }
    if (e.kind === 'airlock') { suck(r, e, 460, 330, dt); r.near(e.x, e.y, 60, f => { if (!f.boss && !f.elite) { f.shrunk = true; r.kill(f); } else r.hurt(f, e.dmg * dt * 4, { plain: true }); }); }
    if (e.kind === 'sludgewall') { const c = Math.cos(e.a), q = Math.sin(e.a); for (let i = -3; i <= 3; i++) touch(r, e, e.x - q * i * 46, e.y + c * i * 46, 40, e.dmg, { k: 420, chill: 3 }); }
    if (e.kind === 'ball') { e.kick = (e.kick || 0) - dt; const v = Math.hypot(e.vx, e.vy); if (e.kick <= 0 && Math.hypot(p.x - e.x, p.y - e.y) < e.r + r.radius) { const l = Math.hypot(p.vx, p.vy), dx = l > 40 ? p.vx / l : (e.x - p.x) / 60, dy = l > 40 ? p.vy / l : (e.y - p.y) / 60; e.vx = dx * 640; e.vy = dy * 640; e.kick = .5; e.hit.clear(); r.events.push({ e: 'prop', id: 'beachball', again: true }); } if (v > 90) touch(r, e, e.x, e.y, e.r, e.dmg * Math.min(1, v / 400), { k: 420 }, .6); const drag = Math.exp(-dt * .75); e.vx *= drag; e.vy *= drag; e.spin = (e.spin || 0) + e.vx * dt / e.r; }
    if (e.kind === 'roulette') { suck(r, e, 190, 130, dt); touch(r, e, e.x, e.y, 82, e.dmg, { k: 60 }, .28); }
    if (e.kind === 'diver' && e.life <= 0) { r.splash(e.x, e.y, e.r, e.dmg, { k: 330, kind: 'suds' }); r.near(e.x, e.y, e.r, f => effect(f, { chill: 2.5, stun: .6 })); r.events.push({ e: 'land', big: true }); }
    if (e.kind === 'carts') { e.a += dt * 3.3; e.d += (175 - e.d) * Math.min(1, dt * 3); e.x = p.x + Math.cos(e.a) * e.d; e.y = p.y + Math.sin(e.a) * e.d; for (let i = 0; i < 5; i++) { const [x, y] = cartAt(p, e, i); touch(r, e, x, y, 34, e.dmg, { k: 330 }, .55); } }
    if (e.kind === 'snow') { e.r = Math.min(84, 26 + e.age * 34); e.spin = (e.spin || 0) + e.vx * dt / e.r; touch(r, e, e.x, e.y, e.r, e.dmg, { k: 260, chill: 2 }, .7); if (e.life <= 0) { ring(r, e.x, e.y, 260, e.dmg * 1.4, { stun: 2.4, chill: 4, look: 'ice' }); r.events.push({ e: 'shatter' }); } }
    e.x += e.vx * dt; e.y += e.vy * dt;
  }
  r.src = null; r.ents = r.ents.filter(e => e.life > 0);
}

// ---- Stage objects ------------------------------------------------------------
/** The same thing several times in a row: see VOLLEYS. */
const volley = (r, what, x, y, u, times, gap) => { for (let i = 0; i < times; i++) task(r, i * gap, 'volley', { what, x, y, u, i }); };
const VOLLEYS = {
  cannon(r, { x, y, u, i }) { for (let j = 0; j < 12; j++) shot(r, x, y, (j + i * .5) / 12 * TAU, 430, 14, u * 1.3, 'dodgeball', { pierce: 3, life: 1.5 }); },
  organ(r, { x, y, u, i }) { ring(r, x, y, 190 + i * 80, u * (1 + i * .5), { fear: 2.6, look: 'ghost', k: 120 }); },
  gumball(r, { x, y, u, i }) { for (let j = 0; j < 13; j++) shot(r, x, y, (j + i * .5) / 13 * TAU + r.rng() * .2, 330 + r.rng() * 160, 11, u * 1.5, 'gum' + Math.floor(r.rng() * 5), { pierce: 4, life: 1.6 }); },
  flush(r, { x, y, u, i }) { ring(r, x, y, 210 + i * 70, u * (1.6 + i * .4), { k: 520, look: 'ice' }); },
  roulette(r, { x, y, u, i }) { for (let j = 0; j < 3; j++) shot(r, x, y, j / 3 * TAU + i * .37, 420, 9, u * .6, 'pearl', { pierce: 2, life: 1.1 }); },
  bell(r, { x, y, u, i }) { ring(r, x, y, 200 + i * 60, u * 1.7, { burn: u * .35, look: 'fire', k: 160 }); },
};
TASKS.volley = (r, d) => VOLLEYS[d.what](r, d);
TASKS.flare = (r, { x, y, u }) => ring(r, x, y, 280, u * 1.6, { burn: u * .3, look: 'fire' });
TASKS.diver = (r, { u }) => { const f = r.closest(r.p.x, r.p.y, 12, 420), e = f.length ? f[Math.floor(r.rng() * f.length)] : r.p; ent(r, 'diver', e.x, e.y, { life: .8, max: .8, r: 150, dmg: u * 5 }); };
TASKS.lights = (r, { u }) => ring(r, r.p.x, r.p.y, 420, u * 5, { look: 'ice', stun: .8, k: 260, v: 800 });
TASKS.retort = (r, { e, text }) => { if (!e.dead) e.say = { text, left: 3 }; };
export const USE = {
  vat(r, x, y, u) { cloud(r, x, y, 135, 6, u * .75, 'acid', { chill: .4 }); r.splash(x, y, 135, u * 2, { k: 200, kind: 'sludge' }); },
  shredder(r, x, y, u) { ent(r, 'shredder', x, y, { life: 4.2, dmg: u * .55 }); },
  cannon(r, x, y, u) { volley(r, 'cannon', x, y, u, 5, .28); },
  porta(r, x, y, u) { const a = Math.atan2(r.p.fy, r.p.fx), tx = x + Math.cos(a) * 90, ty = y + Math.sin(a) * 90; r.splash(tx, ty, 135, u * 4, { k: 260, kind: 'sludge' }); cloud(r, tx, ty, 120, 6, u * .35, 'muck', { chill: 1 }); },
  fryer(r, x, y, u) { ring(r, x, y, 230, u * 2.2, { burn: u * .3, look: 'fire', k: 120 }); task(r, .5, 'flare', { x, y, u }); for (let i = 0; i < 7; i++) cloud(r, x + Math.cos(i / 7 * TAU) * 120, y + Math.sin(i / 7 * TAU) * 120, 42, 5, u * .35, 'fire', { burn: .3 }); },
  valve(r, x, y, u) { const a = Math.atan2(r.p.fy, r.p.fx); ent(r, 'sludgewall', x - Math.cos(a) * 60, y - Math.sin(a) * 60, { a, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, life: 1.9, dmg: u * 5.1 }); },
  beachball(r, x, y, u) { ent(r, 'ball', x, y, { r: 44, vx: r.p.fx * 640, vy: r.p.fy * 640, life: 22, kick: .5, dmg: u * 6.5 }); },
  snowball(r, x, y, u) { ent(r, 'snow', x, y, { r: 26, vx: r.p.fx * 310, vy: r.p.fy * 310, life: 2.3, dmg: u * 5.5 }); },
  organ(r, x, y, u) { volley(r, 'organ', x, y, u, 3, .6); },
  gumball(r, x, y, u) { volley(r, 'gumball', x, y, u, 2, .22); r.drops.push({ kind: 'food', x: x + 46, y: y + 30 }); for (let i = 0; i < 4; i++) r.drops.push({ kind: 'coin', value: 1, x: x - 40 + i * 22, y: y + 46 }); },
  airlock(r, x, y, u) { r.tally.airlock++; ent(r, 'airlock', x, y, { life: 2.6, dmg: u }); },
  throneflush(r, x, y, u) { volley(r, 'flush', x, y, u, 1, .35); r.waves.push({ x, y, r: 280, life: .6, max: .6, kind: 'suds' }); r.foeShots = r.foeShots.filter(q => Math.hypot(q.x - x, q.y - y) > 320); },
  roulette(r, x, y, u) { ent(r, 'roulette', x, y, { life: 4.6, dmg: u * .3 }); volley(r, 'roulette', x, y, u, 20, .2); },
  board(r, x, y, u) { for (let i = 0; i < 3; i++) task(r, .15 + i * .95, 'diver', { u }); },
  carts(r, x, y, u) { ent(r, 'carts', x, y, { a: Math.atan2(y - r.p.y, x - r.p.x), d: Math.hypot(x - r.p.x, y - r.p.y), life: 5, dmg: u * 3.6 }); },
  power(r, x, y, u) { r.near(r.p.x, r.p.y, 560, f => effect(f, { stun: 1.6 })); ent(r, 'off', x, y, { life: 1.5, max: 1.5 }); task(r, 1.3, 'lights', { u }); },
  bell(r, x, y, u) { volley(r, 'bell', x, y, u, 3, .7); },
};
function stepProps(r, dt) {
  const p = r.p, def = PROPS[r.stage.id];
  if ((r.propClock -= dt) <= 0) { r.propClock = 38 + r.rng() * 12; if (r.props.length < 3) { const [x, y] = r.rim(undefined, 230 + r.rng() * 150); r.props.push({ x, y, def, age: 0, seed: r.rng() * 9 }); } }
  for (const o of r.props) {
    o.age += dt; const d = Math.hypot(p.x - o.x, p.y - o.y); if (d > 1500) o.gone = true;
    if (o.age > .5 && d < r.radius + 32) { o.gone = true; r.tally.props++; r.events.push({ e: 'prop', id: def.id, def, x: o.x, y: o.y }); const stay = { porta: 6, cannon: 1.7, organ: 2.2, bell: 2.4, vat: .5, fryer: 1.6, valve: 2, gumball: .9, board: 3, power: 1.5 }[def.id]; if (stay) ent(r, 'wreck', o.x, o.y, { id: def.id, life: stay, max: stay, a: Math.sign(p.fx) || 1 }); as(r, 'object', () => USE[def.id](r, o.x, o.y, objectUnit(r))); r.home?.prop?.(r, o); }
  }
  r.props = r.props.filter(o => !o.gone);
}

// ---- Side jobs -------------------------------------------------------------
function startJob(r) {
  const slow = Math.min(1, (r.style.speed || 1) + .1), list = JOBS.filter(j => j !== r.lastJob), def = list[Math.floor(r.rng() * list.length)], m = r.t / 60, spot = (a, d) => ({ x: r.p.x + Math.cos(a) * d * slow, y: r.p.y + Math.sin(a) * d * slow }), a = r.rng() * TAU;
  const j = r.job = { def, left: def.time, time: def.time, have: 0, n: def.n || 0 }; r.lastJob = def;
  if (def.id === 'guard') { Object.assign(j, spot(a, 130), { hp: 100, lure: true }); }
  if (def.id === 'seat') Object.assign(j, spot(a, 230));
  if (def.id === 'cull') { j.n = Math.round((26 + m * 9) * r.s.spawn); j.from = r.kills; }
  if (def.id === 'ducks') for (let i = 0; i < 5; i++) r.drops.push({ kind: 'lostduck', ...spot(a + i / 5 * TAU, 190 + r.rng() * 170) });
  if (def.id === 'clogs') j.spots = [0, 1, 2].map(i => ({ ...spot(a + i / 3 * TAU, 240), have: 0 }));
  r.events.push({ e: 'job', job: j });
}
function endJob(r, ok) {
  const j = r.job; r.job = null; r.jobAt = r.t + 80; r.drops = r.drops.filter(d => d.kind !== 'lostduck');
  if (!ok) { r.events.push({ e: 'jobfail', job: j }); return; }
  r.tally.jobs++; const pay = Math.round((14 + r.t / 60 * 2) * r.s.gold), p = r.p; r.coins += pay; r.events.push({ e: 'jobdone', job: j, pay });
  r.drops.push({ kind: 'boost', boost: BOOSTS[Math.floor(r.rng() * BOOSTS.length)], x: p.x - 70, y: p.y + 70 }, { kind: 'food', x: p.x + 70, y: p.y + 70 }, { kind: 'gem', value: Math.round(12 + r.level * 2.5), x: p.x, y: p.y - 95 });
  if (r.tally.jobs % 3 === 0) r.drops.push({ kind: 'chest', x: p.x, y: p.y + 100 });
}
function stepJob(r, dt) {
  const next = r.sched[r.bossIndex], j = r.job;
  if (!j) { if (r.t >= r.jobAt && !(next && next.at - r.t < 18) && !r.enemies.some(e => e.boss && !e.mini)) startJob(r); return; }
  const p = r.p; j.left -= dt; const id = j.def.id;
  if (id === 'guard') { r.near(j.x, j.y, 26, e => { if (!e.boss) j.hp -= dt * 3.6; }); if (j.hp <= 0) return endJob(r, false); if (j.left <= 0) return endJob(r, true); return; }
  if (id === 'clean') { j.have += dt; if (r.tally.lastHit > r.t - j.have) return endJob(r, false); }
  if (id === 'cull') j.have = r.kills - j.from;
  if (id === 'seat' && Math.hypot(p.x - j.x, p.y - j.y) < 74) j.have += dt;
  if (id === 'clogs') { for (const q of j.spots) if (q.have < 1 && Math.hypot(p.x - q.x, p.y - q.y) < 58) { q.have += dt / 1.3; if (q.have >= 1) { j.have++; r.events.push({ e: 'unclog' }); r.splash(q.x, q.y, 120, unit(r) * 1.5, { k: 300, kind: 'suds', src: 'object' }); } } }
  if (j.have >= j.n) return endJob(r, true);
  if (j.left <= 0) endJob(r, false);
}

// ---- Secret bosses and rivals -------------------------------------------------
function slotNow(r, k = 1) { const s = r.sched, i = Math.max(0, s.findIndex(b => b.at > r.t)), b = s[i], a = s[i - 1] || { at: 0, hp: 700, dmg: 15, xp: 40 }, u = r.t > r.length ? 1 : (r.t - a.at) / (b.at - a.at), top = r.t > r.length ? LATE_SLOT : b, low = r.t > r.length ? LATE_SLOT : a; return { at: r.t, hp: (low.hp * (1 - u) + top.hp * u) * k, dmg: low.dmg * (1 - u) + top.dmg * u, xp: Math.round((low.xp * (1 - u) + top.xp * u) * 1.2) }; }
function stepSecret(r) {
  if (r.tally.secret || r.secretDone || r.t < 60 || (r.secretClock || 0) > r.t) return; r.secretClock = r.t + .5;
  const d = SECRETS.find(s => s.stage === r.stage.id); if (!r.secretOn && d.test(r)) r.secretOn = true; if (!r.secretOn) return;
  const next = r.sched[r.bossIndex]; if (r.enemies.some(e => e.boss && !e.mini) || (next && next.at - r.t < 14)) return;
  r.secretDone = true; const e = r.spawn(d, ...r.rim(), { boss: { ...slotNow(r, .95), late: 3 } }); e.secret = true; arrive(r, e); r.events.push({ e: 'boss', name: d.name, def: d, secret: true });
}
/** The secret boss went down: called from Run.kill. */
export function secretReward(r, e) {
  r.tally.secret = e.def.id; r.goldSeat = true; r.p.hp = r.s.hp; r.coins += Math.round(80 * r.s.gold); r.charge = 1;
  r.drops.push({ kind: 'jackpot', x: e.x, y: e.y + 60 }); r.events.push({ e: 'secretdown', def: e.def });
}
export function rivals(r) {
  const [a, b, one, two] = RIVALS[r.stage.id], slot = BOSS_SLOTS[2], half = { ...slot, late: 2, hp: slot.hp * .62, xp: slot.xp * .6 }, at = r.rng() * TAU, pair = [a, b].map((id, i) => { const e = r.spawn(byId(BOSSES, id), ...r.rim(at + i * Math.PI), { boss: half }); arrive(r, e, at + i * Math.PI); e.rival = true; return e; });
  pair[0].foe = pair[1]; pair[1].foe = pair[0]; pair[0].say = { text: one, left: 3.2 }; task(r, 3.4, 'retort', { e: pair[1], text: two });
  r.feud = { pair, at: r.t + 5 }; r.events.push({ e: 'rivals', a: pair[0].def, b: pair[1].def, one, two });
}
const JABS = ['Out of my way!', 'I had them first!', 'Watch it!', 'You again?', 'Amateur.', 'Move!', 'That was YOUR fault!', 'Do not touch me.'];
function stepFeud(r) {
  const f = r.feud; if (!f) return; const [a, b] = f.pair;
  if (a.dead || b.dead) { r.feud = null; const left = a.dead ? b : a; if (left.dead) { r.tally.rivals++; return; } r.tally.rivals++; left.foe = null; left.say = { text: RIVALS[r.stage.id][4], left: 3.4 }; left.speed *= 1.18; return; }
  // They cannot help hitting each other: close together they shove, and a charge knocks the other one flat.
  const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
  for (const [x, y] of [[a, b], [b, a]]) if (x.mode === 'rush' && d < x.r + y.r + 12 && !(y.immune > 0)) { y.stun = 1.8; y.immune = 5; r.hurt(y, y.max * .05, { plain: true }); y.say = { text: 'HEY!', left: 1.4 }; r.waves.push({ x: y.x, y: y.y, r: 110, life: .3, max: .3, kind: 'clap' }); r.events.push({ e: 'clap' }); }
  if (r.t > f.at && d < a.r + b.r + 60) { f.at = r.t + 2.4; const [x, y] = r.rng() < .5 ? [a, b] : [b, a]; x.say = { text: JABS[Math.floor(r.rng() * JABS.length)], left: 1.6 }; r.hurt(y, y.max * .025, { plain: true }); const k = 520 / d; y.kx += (y.x - x.x) * k; y.ky += (y.y - x.y) * k; x.kx -= (y.x - x.x) * k * .5; x.ky -= (y.y - x.y) * k * .5; r.waves.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: 80, life: .3, max: .3, kind: 'pop' }); r.events.push({ e: 'clap' }); }
}

// ---- Boss rush ----------------------------------------------------------------
export function setupRush(r) { const list = BOSSES.slice(); r.rush = { list: [], done: 0, next: 9 }; while (r.rush.list.length < RUSH_LENGTH) r.rush.list.push(list.splice(Math.floor(r.rng() * list.length), 1)[0]); for (let i = 0; i < 7; i++) { r.level++; r.queue.push('level'); } }
export function stepRush(r) {
  const q = r.rush; if (q.done >= RUSH_LENGTH || r.t < q.next || r.enemies.some(e => e.boss)) return;
  const def = q.list[q.done], final = q.done === RUSH_LENGTH - 1; q.next = Infinity;
  arrive(r, r.spawn(def, ...r.rim(), { boss: { at: r.t, hp: 750 * 1.42 ** q.done, dmg: 13 + q.done * 1.3, xp: 60 + q.done * 26 }, final })); r.events.push({ e: 'boss', name: def.name, def, final, count: q.done + 1 });
}

export function stepPowers(r, dt, inp) {
  if (r.plans.length) { const due = r.plans.filter(q => q.at <= r.t); if (due.length) { r.plans = r.plans.filter(q => q.at > r.t); for (const q of due) as(r, q.src, () => carryOut(r, q)); } }
  stepSuper(r, dt, inp); stepEnts(r, dt); stepProps(r, dt); r.tally.still = r.p.calm;
  if (!r.rush) { stepJob(r, dt); if (!r.monster && !r.ot?.omen) stepSecret(r); stepFeud(r); }
}
