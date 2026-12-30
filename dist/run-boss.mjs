// What turns a boss into a fight: how big it is, how it arrives, how it transforms at half and at 15% health,
// what it does to the room, its last stand, rare variants, and the challenge on each one. No drawing here:
// run-rig.mjs reads the same fields. Who does what is listed in run-dossier.mjs.
//
// Fields on a boss: phase 1-3, stage 0-4 (how late it came), entry (until when it is arriving), wild (a modifier),
// guard, sucking, swarming, purse, grown. Small copies and decoys have none of this.
import { ENEMIES, BOSS_SLOTS, byId } from './run-data.mjs';
import { fileOf } from './run-dossier.mjs';
const TAU = Math.PI * 2;

/** Radius for the boss at 3, 6, 9, 12 and 15 minutes. An ordinary enemy is about 19. */
export const SIZES = [44, 49, 55, 63, 76], HALF = .5, LAST = .15, ARRIVAL = [1, 1.1, 1.3, 1.5, 2.1];
/** On a small screen everything big shrinks a little, so there is room left to see what is coming. */
export const SMALL = .82;

/** Bosses of a stage you have already cleared sometimes turn up different. */
export const MODIFIERS = [
  { id: 'giant', name: 'Oversized', text: 'Bigger and tougher', odds: 3, size: 1.2, hp: 1.3 },
  { id: 'hasty', name: 'Overcaffeinated', text: 'Fast, but frail', odds: 3, speed: 1.28, hp: .85, tempo: .8 },
  { id: 'armored', name: 'Double-Flushed', text: 'Starts with a shield that has to be worn down', odds: 3, hp: 1.35 },
  { id: 'leaky', name: 'Leaking', text: 'Puddles wherever it goes', odds: 3, puddles: true },
  { id: 'moody', name: 'Moody', text: 'Already transformed', odds: 2, phase: 2, hp: .75 },
  { id: 'golden', name: 'Golden', text: 'Rare. Drops twice as much', odds: 1, tint: '#ffd24a', gold: 3, twice: true },
  { id: 'shiny', name: 'Off-Color', text: 'Rare. Always drops something new', odds: 1, tint: '#7ae9ff', sure: true },
];
export const WILD_ODDS = .4;

/** Small creatures that only bosses bring along. They are not in the Guide. */
export const MINIONS = {
  photocopy: { id: 'photocopy', name: 'Photocopy of You', hp: 30, speed: 96, dmg: 9, r: 21, xp: 2, color: '#c9d2da', ai: 'chase', side: true },
  hellhead: { id: 'hellhead', name: 'Loose Head', hp: 60, speed: 92, dmg: 12, r: 28, xp: 3, color: '#8f3a34', ai: 'shoot', ail: 'feverish', side: true },
};

const any = (r, list) => list[Math.floor(r.rng() * list.length)];
const later = (r, e, wait, fn) => r.plans.push({ at: r.t + wait, who: e, fn: () => { if (!e.dead && !r.over) fn(); } });
const away = (r, e) => Math.hypot(r.p.x - e.x, r.p.y - e.y) || 1;
const at = (r, e) => Math.atan2(r.p.y - e.y, r.p.x - e.x);
const say = (e, text, left = 2.2) => { e.say = { text, left }; };
const cue = (r, e, what) => r.events.push({ e: 'boss-cue', def: e.def, what });
const shock = (r, e, k = .55, v = 215) => { r.ents.push({ kind: 'shock', x: e.x, y: e.y, vx: 0, vy: 0, who: e, r: e.r * .7, max: 620, v, life: 3.4, age: 0, hit: new Map(), seed: 0, gap: at(r, e) + (r.rng() - .5) * 2.2, open: .55, dmg: e.dmg * k, color: e.def.color }); r.events.push({ e: 'land', big: true }); };
const puddle = (r, x, y, z, life, o = {}) => r.zones.push({ x, y, r: z, life, max: life, kind: 'spill', seed: r.rng() * 9, ...o });

/** Called for everything spawned as a boss. Late is 0 to 4. */
export function dressBoss(r, e, late) {
  const { def } = e; e.phase = 1; e.late = late; e.trickAt = r.t + 3 + r.rng() * 2; e.file = fileOf(def.id);
  const kin = Math.max(.86, Math.min(1.14, Math.sqrt(def.r / 60))); e.r = SIZES[late] * kin; if (r.small) e.r *= SMALL; e.r0 = e.r;
}
export const lateness = (r, slot) => { if (slot.late !== undefined) return slot.late; const i = BOSS_SLOTS.indexOf(slot); return i >= 0 ? i : r.rush ? Math.min(4, Math.floor(r.rush.done / 2)) : 3; };

/** The entrance: it lands (or drifts, or rolls) into view, cannot be hurt while it does, and says its line. */
export function arrive(r, e, a = r.rng() * TAU) {
  const d = Math.min(r.viewR * .6, 330), wait = ARRIVAL[e.late] ?? 1.2; e.x = r.p.x + Math.cos(a) * d; e.y = r.p.y + Math.sin(a) * d; e.born = r.t; e.entry = r.t + wait; e.shield = e.entry; e.hold = e.entry; e.clock = wait + 1; say(e, e.def.quote.length > 52 ? e.file.p2 || e.def.name : e.def.quote, wait + 1.8);
  r.near(e.x, e.y, e.r + 70, o => { if (!o.boss) { o.kx += (o.x - e.x) * 5; o.ky += (o.y - e.y) * 5; } });
  if (r.wild && !r.rush && r.rng() < WILD_ODDS) modify(r, e, pickWild(r)); fightOf(r, e); return e;
}
/** How things stood when it arrived, for the challenge and the fastest kill. */
export const fightOf = (r, e) => { e.fight = { at: e.entry || r.t, hits: r.tally.hits, dash: r.tally.dash, supers: r.tally.supers }; };
export function pickWild(r) { let n = r.rng() * MODIFIERS.reduce((s, m) => s + m.odds, 0); return MODIFIERS.find(m => (n -= m.odds) < 0) || MODIFIERS[0]; }
export function modify(r, e, m) {
  e.wild = m; e.hp = e.max *= m.hp || 1; e.speed *= m.speed || 1; e.r = e.r0 *= m.size || 1; e.tempo = m.tempo || 1; if (m.id === 'armored') e.plate = e.max * .22; if (m.phase) { e.phase = m.phase; e.hp = e.max; }
  r.events.push({ e: 'banner', text: `${m.name}! ${m.text}` });
}

/** Damage on its way in. Nobody skips a transformation, and plates soak some of it up. */
export function brace(r, e, dmg) {
  if (dmg > e.max * 5) return dmg; // testing, and builds that have won anyway
  if (e.plate > 0) { const n = Math.min(e.plate, dmg); e.plate -= n; if (e.plate <= 0) { r.waves.push({ x: e.x, y: e.y, r: e.r * 2.2, life: .4, max: .4, kind: 'pop' }); cue(r, e, 'crack'); say(e, 'My good porcelain!'); } return dmg - n * .85; }
  if (e.guard) dmg *= .45;
  const floor = e.phase === 1 ? HALF : e.phase === 2 ? LAST : 0; return floor && e.hp > e.max * floor ? Math.min(dmg, Math.max(0, e.hp - e.max * floor) + .01) : dmg;
}

/** Things each boss does to the room. Continuous ones run every frame, the others on a clock. */
const TRICKS = {
  puddle: { every: [1.5, 3.4], go(r, e, how) { const late = how === 'stink'; puddle(r, e.x, e.y + e.r * .5, late ? 40 + e.phase * 6 : 34, late ? 16 : 7, { stink: late }); } },
  clean: { every: [7, 9], tick(r, e) { for (const z of r.zones) if (!z.fuse && z.kind !== 'skunk' && z.life > .25 && Math.hypot(z.x - e.x, z.y - e.y) < e.r + z.r * .6) { z.life = .25; e.wiped = r.t; } }, go(r, e) { const z = r.zones.find(z => !z.fuse && Math.hypot(z.x - e.x, z.y - e.y) < 500); if (z) { say(e, 'Who left this here?', 1.6); e.errand = { x: z.x, y: z.y, until: r.t + 1.6 }; } } },
  corrupt: { every: [6, 8], go(r, e) { for (let i = 0; i < e.phase; i++) { const a = r.rng() * TAU, d = i ? 120 + r.rng() * 120 : 60; r.zones.push({ x: r.p.x + Math.cos(a) * d, y: r.p.y + Math.sin(a) * d, r: 72, life: 7, max: 7, kind: 'glitch', warm: r.t + 1, seed: r.rng() * 9 }); } } },
  swarm: { every: [9, 11], go(r, e, how) { e.swarm = r.t + 2.5; e.swarmOf = how; e.ghosted = true; e.mode = ''; e.clock = 3.4; cue(r, e, 'trick'); later(r, e, 2.5, () => { e.ghosted = false; e.swarm = 0; r.waves.push({ x: e.x, y: e.y, r: 120, life: .35, max: .35, kind: 'blink' }); for (let i = 0; i < 8; i++) r.foeShot(e, i / 8 * TAU, 140, 9); for (let i = 0; i < 1 + e.phase; i++) r.spawn(byId(ENEMIES, how), e.x + Math.cos(i * 2) * 60, e.y + Math.sin(i * 2) * 60, { child: true }); }); } },
  suck: { every: [8, 10], tick(r, e, dt) { if (!(e.sucking > r.t)) return; draw(r, e, dt); }, go(r, e) { e.sucking = r.t + 2.4 + e.phase * .5; cue(r, e, 'trick'); } },
  rally: { every: [8, 10], go(r, e) { let n = 0; r.near(e.x, e.y, 340, o => { if (!o.boss) { o.hype = r.t + 3.5; n++; } }); if (n) { r.waves.push({ x: e.x, y: e.y, r: 340, life: .5, max: .5, kind: 'thunder' }); cue(r, e, 'trick'); } } },
  copies: { every: [8, 10], go(r, e) { copies(r, e, 1 + e.phase); } },
  repo: { every: [7, 9], tick(r, e, dt) { if (!(e.sucking > r.t)) return; for (const d of r.drops) { if (d.kind !== 'coin' || d.gone) continue; const x = e.x - d.x, y = e.y - d.y, l = Math.hypot(x, y) || 1; if (l > 420) continue; d.pull = 0; d.x += x / l * 330 * dt; d.y += y / l * 330 * dt; if (l < e.r) { d.gone = true; e.purse = (e.purse || 0) + d.value; } } }, go(r, e) { if (r.drops.some(d => d.kind === 'coin' && Math.hypot(d.x - e.x, d.y - e.y) < 420)) { e.sucking = r.t + 2.2; say(e, any(r, ['I will be taking that.', 'Held for review.', 'Mine now.']), 1.7); cue(r, e, 'trick'); } } },
  gust: { every: [7, 9], go(r, e) { if (!e.mode) e.push = 1 + e.phase * .2; } },
  plates: { every: [4, 4], go(r, e) { e.guard = !e.guard; cue(r, e, e.guard ? 'guard' : 'open'); } },
  quake: { every: [7.5, 9], go(r, e) { shock(r, e, .5, 190); } },
  burner: { every: [1.6, 3.4], go(r, e) { r.zones.push({ x: e.x, y: e.y + e.r * .5, r: 30, life: 4.5, max: 4.5, kind: 'ember', by: e.def, dmg: e.dmg * .35, warm: r.t + .5, seed: r.rng() * 9 }); } },
  crumbs: { every: [6.5, 8], go(r, e, how) { const list = how === 'foe' ? ['ketchup', 'pancake', 'fries'] : [how]; for (let i = 0; i < e.phase; i++) r.spawn(byId(ENEMIES, any(r, list)), e.x + (r.rng() - .5) * e.r, e.y + e.r * .8, { child: true }); } },
  eat: { every: [99, 99], go() {} }, // see swallow
  dark: { every: [13, 15], go(r, e) { r.darkUntil = r.t + 3 + e.phase * .4; say(e, 'Lights out.', 1.8); cue(r, e, 'trick'); } },
  decoys: { every: [10, 12], go(r, e) { if (!e.mode) decoys(r, e, 1 + (e.phase > 1)); } },
};
/** Pulls in coins, gems, enemies and everybody's shots. The hungry ones eat what arrives. */
function draw(r, e, dt) {
  const hungry = e.def.id === 'blackhole' && e.phase > 1 || e.def.id === 'vactoilet', far = 380 + e.phase * 30, pull = (o, v) => { const x = e.x - o.x, y = e.y - o.y, l = Math.hypot(x, y) || 1; if (l > far) return 1e9; o.x += x / l * v * dt; o.y += y / l * v * dt; return l; };
  for (const o of r.enemies) if (!o.boss && !o.dead && pull(o, 130) < e.r * .7 && hungry) { o.dead = true; e.hp = Math.min(e.max * (e.phase === 1 ? 1 : e.phase === 2 ? HALF : LAST), e.hp + e.max * .002); e.fed = r.t; }
  for (const d of r.drops) if (['coin', 'gem'].includes(d.kind) && !d.pull && Math.hypot(d.x - e.x, d.y - e.y) > e.r) pull(d, 105);
  for (const b of r.shots) if (b.vx !== undefined) { const x = e.x - b.x, y = e.y - b.y, l = Math.hypot(x, y) || 1; if (l < far) { b.vx += x / l * 420 * dt; b.vy += y / l * 420 * dt; } }
  const p = r.p, d = away(r, e); if (d < far && d > e.r + 40 && p.dash <= 0 && !r.style.solid) { p.x += (e.x - p.x) / d * 34 * dt; p.y += (e.y - p.y) / d * 34 * dt; }
}
export function copies(r, e, n) { for (let i = 0; i < n; i++) { if (r.enemies.filter(o => o.def.id === 'photocopy' && !o.dead).length > 9) return; const a = r.rng() * TAU, o = r.spawn({ ...MINIONS.photocopy, hp: 26 }, e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r); if (o) { o.owner = e.def; o.age0 = r.t; } } cue(r, e, 'trick'); }
/** Harmless-looking doubles: one good hit pops them, touching one still hurts a little. */
export function decoys(r, e, n) {
  r.waves.push({ x: e.x, y: e.y, r: 110, life: .3, max: .3, kind: 'blink' }); const a = r.rng() * TAU, all = [e]; for (let i = 0; i < n; i++) { const o = r.spawn({ ...e.def, hp: 1, speed: e.def.speed, dmg: 1, xp: 1, ai: 'chase', moves: undefined, side: true }, e.x, e.y); if (!o) break; o.hp = o.max = e.max * .004; o.r = e.r * .94; o.dmg = e.dmg * .45; o.decoy = r.t + 8; o.owner = e.def; o.phaseLook = e.phase; all.push(o); }
  all.forEach((o, i) => { const q = a + i / all.length * TAU; o.x = r.p.x + Math.cos(q) * 270; o.y = r.p.y + Math.sin(q) * 270; }); cue(r, e, 'trick');
}

/** What happens at a transformation, besides the new look. */
const CHANGES = {
  puddles(r, e, how) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, d = e.r + 60 + (i % 2) * 55; r.warn(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 48, .9 + i * .05, e.dmg * .6, { by: e.def, ail: e.def.ail, look: e.def.rain, spill: how !== 'glitch', stink: e.file.trick === 'puddle:stink' }); if (how === 'glitch') r.zones.push({ x: e.x + Math.cos(a) * d * 1.6, y: e.y + Math.sin(a) * d * 1.6, r: 72, life: 9, max: 9, kind: 'glitch', warm: r.t + 1.2, seed: i }); } },
  adds(r, e, how) { const list = how.split(','); for (let k = 0; k < 2; k++) list.forEach((id, i) => { const a = (i + k * list.length) / (list.length * 2) * TAU, def = byId(ENEMIES, id); if (def) r.spawn(def, e.x + Math.cos(a) * (e.r + 40), e.y + Math.sin(a) * (e.r + 40)); }); },
  ring(r, e) { shock(r, e); }, copies(r, e) { copies(r, e, 5); }, decoys(r, e) { decoys(r, e, 2); },
  heads(r, e) { for (const s of [-1, 1]) { const o = r.spawn({ ...MINIONS.hellhead, hp: 1 }, e.x + s * (e.r + 40), e.y); if (o) { o.hp = o.max = e.max * .045; o.owner = e.def; o.side = s; } } },
};
/** One long, desperate attack at the very end. Each returns how long it lasts. */
const FINALES = {
  stampede(r, e) { for (let i = 0; i < 4; i++) later(r, e, .2 + i * 1.35, () => { e.mode = 'wind'; e.timer = .55; e.dir = at(r, e); cue(r, e, 'wind'); }); return 5.8; },
  barrage(r, e) { e.hold = r.t + 4.4; for (let i = 0; i < 6; i++) later(r, e, .5 + i * .62, () => { const a = at(r, e); for (let j = -2; j <= 2; j++) r.foeShot(e, a + j * (i % 2 ? .3 : .17), 215, 9); }); return 5; },
  carpet(r, e) { later(r, e, .2, () => r.bossAct(e, at(r, e), 'sweep')); later(r, e, 2.3, () => r.bossAct(e, at(r, e), 'cross')); later(r, e, 3.7, () => r.bossAct(e, at(r, e), 'sweep')); return 6; },
  spin(r, e) { e.hold = r.t + 4.6; const w = r.rng() < .5 ? -1 : 1, a = r.rng() * TAU; e.whirl = r.t + 4.4; for (let i = 0; i < 24; i++) later(r, e, .5 + i * .16, () => { for (let j = 0; j < 3; j++) r.foeShot(e, a + w * i * .2 + j / 3 * TAU, 158, 9); }); return 5; },
  flush(r, e) { e.sucking = r.t + 4.4; e.hold = r.t + 4.6; e.whirl = r.t + 4.4; for (let i = 0; i < 3; i++) later(r, e, .9 + i * 1.3, () => { for (let j = 0; j < 14; j++) if (Math.abs(j - 3 - i * 4) > 1) r.foeShot(e, j / 14 * TAU + i, 145, 10); }); later(r, e, .2, () => { e.pull = 2.4; }); return 5; },
  nova(r, e) { e.hold = r.t + 4.4; for (let i = 0; i < 3; i++) later(r, e, .7 + i * 1.25, () => shock(r, e, .75, 235)); return 5; },
  multiply(r, e) { later(r, e, .2, () => decoys(r, e, 3)); later(r, e, 1.7, () => r.bossAct(e, at(r, e), 'aimed')); later(r, e, 3, () => decoys(r, e, 2)); later(r, e, 4.2, () => r.bossAct(e, at(r, e), 'aimed')); return 5.6; },
  storm(r, e) { for (let i = 0; i < 4; i++) later(r, e, .3 + i * 1.1, () => r.bossAct(e, at(r, e), i === 3 ? 'ring' : 'rain')); return 5.4; },
};
const PLAIN = { act2: 'ring', last: 'storm', p2: 'Second wind', p3: 'Last stand', trick: '' };

/** Once per frame for every boss that is not a copy or a monster. */
export function stepBoss(r, e, dt) {
  const f = { ...PLAIN, ...e.file }; if (e.entry > r.t) return true;
  if (e.entry && !e.landed) { e.landed = true; r.waves.push({ x: e.x, y: e.y, r: e.r * 2.6, life: .5, max: .5, kind: 'boom' }); r.events.push({ e: 'land', big: true }); if (e.late === 4) shock(r, e, .4, 200); }
  const next = e.phase === 1 ? HALF : LAST; if (e.phase < 3 && e.hp <= e.max * next + .02) change(r, e, f);
  if (e.wild?.puddles && r.t > (e.leakAt || 0)) { e.leakAt = r.t + 1.6; puddle(r, e.x, e.y + e.r * .5, 34, 7); }
  if (e.phase === 3 && !e.finale && r.t > e.shield) { e.finale = true; e.mode = ''; say(e, f.p3 + '!', 2.4); e.clock = (FINALES[f.last] || FINALES.storm)(r, e) + .6; e.trickAt = r.t + e.clock + 1; cue(r, e, 'finale'); }
  const [kind, how] = f.trick.split(':'), T = TRICKS[kind]; if (T) { T.tick?.(r, e, dt); if (r.t > e.trickAt && !(e.stun > 0) && !e.scene && !(e.shield > r.t)) { const [a, b] = T.every; e.trickAt = r.t + (a + r.rng() * (b - a)) * (e.phase > 1 ? .85 : 1); T.go(r, e, how); } }
  if (e.errand && e.errand.until < r.t) e.errand = null; return false;
}
function change(r, e, f) {
  e.phase++; e.hp = Math.min(e.hp, e.max * (e.phase === 2 ? HALF : LAST)); e.shield = e.hold = r.t + 1.35; e.changed = r.t; e.mode = ''; e.high = e.air = 0; e.guard = false; e.pull = e.push = 0; e.stun = 0; e.ghosted = false; e.swarm = 0; e.sucking = 0; e.clock = 1.9; e.speed *= 1.06; e.trickAt = r.t + 3;
  say(e, (e.phase === 2 ? f.p2 : f.p3) + '!', 2.4); quiet(r, e);
  const d = away(r, e); if (d < e.r + 170 && !r.style.solid) { r.p.vx += (r.p.x - e.x) / d * 480; r.p.vy += (r.p.y - e.y) / d * 480; } r.near(e.x, e.y, e.r + 150, o => { if (!o.boss) { o.kx += (o.x - e.x) * 4; o.ky += (o.y - e.y) * 4; } });
  r.waves.push({ x: e.x, y: e.y, r: e.r + 190, life: .55, max: .55, kind: 'boom' }); r.events.push({ e: 'phase', def: e.def, phase: e.phase, name: e.phase === 2 ? f.p2 : f.p3, x: e.x, y: e.y });
  if (e.phase === 2) { const [kind, how] = f.act2.split(':'); later(r, e, .9, () => CHANGES[kind](r, e, how)); r.drops.push({ kind: 'food', x: r.p.x + (r.p.x < e.x ? -70 : 70), y: r.p.y + 40 }); } spill(r, e, .5);
}
/** Takes its attacks off the floor and out of the air, so nothing from before lands during a change or after it is gone. */
export function quiet(r, e) { r.plans = r.plans.filter(q => q.who !== e); r.ents = r.ents.filter(q => !(q.kind === 'shock' && q.who === e)); r.foeShots = r.foeShots.filter(b => b.by !== e.def); for (const z of r.zones) if (z.fuse && z.by === e.def) z.life = 0, z.void = true; r.zones = r.zones.filter(z => !z.void); }
/** Gives repossessed coins back. */
function spill(r, e, share = 1) { let n = Math.floor((e.purse || 0) * share); e.purse = (e.purse || 0) - n; for (let i = 0; n > 0 && i < 24; i++) { const v = Math.max(1, Math.ceil(n / (24 - i))); n -= v; const a = i * 2.4; r.drops.push({ kind: 'coin', value: v, x: e.x + Math.cos(a) * (e.r + 20 + i * 2), y: e.y + Math.sin(a) * (e.r + 20 + i * 2) }); } }

/** An enemy fell. Those that absorb the fallen grow. */
export function swallow(r, dead) { for (const e of r.enemies) { if (!e.phase || e.dead || e.mini || e.file?.trick !== 'eat' || dead.boss || dead.decoy || (e.grown || 0) >= 1 || Math.hypot(e.x - dead.x, e.y - dead.y) > e.r + 170) continue; e.grown = Math.min(1, (e.grown || 0) + .03); e.r = e.r0 * (1 + e.grown * .3); e.hp = Math.min(e.max * (e.phase === 1 ? 1 : e.phase === 2 ? HALF : LAST), e.hp + e.max * .0025); e.fed = r.t; e.scrap = { x: dead.x, y: dead.y, at: r.t, color: dead.def.color }; } }
/** A boss is beaten: what the lobby needs to know about it. */
export function fallen(r, e) {
  spill(r, e); quiet(r, e); const f = e.fight || { at: r.t, hits: 0, dash: 0, supers: 0 }; for (const o of r.enemies) if (o.decoy && o.owner === e.def || o.def.id === 'photocopy' || o.def.id === 'hellhead') { o.dead = true; r.events.push({ e: 'kill', x: o.x, y: o.y, color: o.def.color, r: o.r }); }
  if (e.wild?.gold) for (let i = 0; i < 20; i++) { const a = i * 2.4; r.drops.push({ kind: 'coin', value: 5, x: e.x + Math.cos(a) * (30 + i * 4), y: e.y + Math.sin(a) * (30 + i * 4) }); }
  return { x: e.x, y: e.y, r: e.r, face: e.face || 1, phase: e.phase || 1, time: Math.max(0, r.t - f.at), fight: f, wild: e.wild?.id, final: e.final };
}
