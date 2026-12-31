// The second dozen butts: how they get about, their weapons and their supers.
// Like run-sim.mjs this has no drawing. run-cast6.mjs draws everything that starts here.
//   MOVES[move](r, m, dt, ix, iy, out)   what a way of moving does besides moving
//   ARMS[weapon](r, w, st)               fires once; false means there was nothing to shoot at
//   MOVERS and SUPERS in run-powers.mjs  get their new entries at the bottom
import { TASKS, task } from './run-tasks.mjs';
import { STYLES } from './run-data.mjs';
import { SUPERS, MOVERS, ST, ent, touch, effect, ring, shot, suck, unit } from './run-powers.mjs';
import { double } from './run-homes.mjs';
const TAU = Math.PI * 2, { cos, sin, hypot, atan2, min, max, floor } = Math;
const METAL = ['roomba', 'tank', 'stapler', 'cart', 'dumbbell', 'kettle', 'speaker', 'oldsat', 'raygun', 'loosechange', 'slot', 'manhole', 'pricegun', 'nest', 'syringe', 'shaker', 'seatguard', 'gator'];
const wave = (r, x, y, rad, kind, life = .3) => r.waves.push({ x, y, r: rad, life, max: life, kind });
const pull = (r, x, y, range, v, dt, only) => r.near(x, y, range, e => { if (e.boss || (only && !only(e))) return; const dx = x - e.x, dy = y - e.y, d = hypot(dx, dy); if (d < 34 && v > 0) return; const k = v * dt / (d || 1); e.x += dx * k; e.y += dy * k; });
const heading = (e, a, v, k) => { e.vx += (cos(a) * v - e.vx) * k; e.vy += (sin(a) * v - e.vy) * k; };
/** An ordinary enemy changes sides. It fights the rest until its time is up, then it is gone. */
export function charm(r, e, time, dmg, src, look = 'ghost') { if (e.boss || e.dead || e.charm || e.def.ai === 'flee') return false; e.charm = r.t + time; e.charmDmg = dmg; e.charmSrc = src; e.charmLook = look; e.mode = ''; e.stun = e.fear = 0; return true; }
export const charmed = r => r.enemies.reduce((n, e) => n + (e.charm > r.t ? 1 : 0), 0);
/** One step of a charmed enemy: it goes for whoever is closest. Called from Run.moveEnemies. */
export function serve(r, e, dt) {
  if (e.charm <= r.t) { e.charm = 0; r.kill(e, e.charmSrc || 'body'); return; }
  const p = r.p; if (hypot(p.x - e.x, p.y - e.y) > 520) { const a = r.rng() * TAU; e.x = p.x + cos(a) * 90; e.y = p.y + sin(a) * 90; }
  const f = r.closest(e.x, e.y, 1, 300)[0], tx = f ? f.x : p.x + cos(e.id) * 80, ty = f ? f.y : p.y + sin(e.id) * 80, d = hypot(tx - e.x, ty - e.y) || 1, v = f || d > 20 ? 150 : 0;
  e.x += (tx - e.x) / d * min(v * dt, d); e.y += (ty - e.y) / d * min(v * dt, d); e.face = tx < e.x ? -1 : 1;
  if (f && d < e.r + f.r + 6 && r.t > (e.bit || 0)) { e.bit = r.t + .4; r.hurt(f, e.charmDmg ?? 7 * r.might * (1 + r.t / 240), { x: e.x, y: e.y, k: 60, src: e.charmSrc || 'body', st: ST }); }
}

// ---- Ways of moving ------------------------------------------------------------
const junk = (r, n, v, dmg) => { for (let i = 0; i < n; i++) shot(r, r.p.x, r.p.y, i / n * TAU + r.rng() * .4, v, 10, dmg, 'tumbleweed', { src: 'body', pierce: 2, life: .8 }); };
export const MOVES = {
  polarity(r, m, dt) {
    const p = r.p, on = p.pole > 0; p.moving && (p.sweep = (p.sweep || 0) + dt);
    if (on) { r.near(p.x, p.y, 210, e => { if (e.boss) return; const dx = p.x - e.x, dy = p.y - e.y, d = hypot(dx, dy) || 1; if (d < 62) return; const v = METAL.includes(e.def.id) ? 95 : 22; e.x += dx / d * v * dt; e.y += dy / d * v * dt; }); for (const d of r.drops) if (['gem', 'coin', 'food'].includes(d.kind) && hypot(d.x - p.x, d.y - p.y) < 210 * r.s.magnet ** .5) d.pull ||= 200; }
    else { pull(r, p.x, p.y, 135, -75, dt); for (const b of r.foeShots) { const dx = b.x - p.x, dy = b.y - p.y, d = hypot(dx, dy) || 1; if (d < 125) { b.vx += dx / d * 620 * dt; b.vy += dy / d * 620 * dt; } } }
  },
  suction(r) { const p = r.p; if (p.lunge && !p.stuck) { suck(r, p, 170, 900, .05); wave(r, p.x, p.y, 74, 'suds', .25); r.events.push({ e: 'land' }); } p.stuck = p.lunge; },
  pump(r, m, dt, ix, iy, out) {
    const p = r.p; if (r.t > p.pumped + 2) p.pump = max(0, p.pump - dt * .22); out.speed *= 1 + p.pump * .22;
    if (p.pump >= 1) { p.pump = .55; p.flexed = r.t; r.splash(p.x, p.y, 170 * r.s.area ** .5, 34 * r.might * (1 + r.t / 240), { k: 340, kind: 'clap' }); r.events.push({ e: 'flex' }); }
  },
  haunt(r, m, dt) {
    const p = r.p; p.haunt = (p.haunt ?? 2) - dt; p.ghosted = max(0, p.ghosted - dt);
    if (p.haunt <= 0) { p.haunt = m.ghost.every; p.ghosted = m.ghost.time * (r.home?.phase || 1); r.events.push({ e: 'phased' }); }
    if (p.ghosted > 0) r.near(p.x, p.y, r.radius + 14, e => { if ((e.hit.haunt || 0) > r.t) return; e.hit.haunt = r.t + .5; e.chill = max(e.chill || 0, e.boss ? .5 : 1.5); r.hurt(e, 8 * r.might * (1 + r.t / 300)); });
    if (p.dash > 0 && !p.wasDash && ++p.dashes % 4 === 0) double(r, 1); p.wasDash = p.dash > 0;
  },
  crawl(r, m, dt, ix, iy, out) {
    const p = r.p; if (!r.home?.wet && !(r.stage.patch === 'water' && r.patchAt(p.x, p.y))) out.speed *= m.dry; const reach = 125 * (r.home?.reach || 1) * r.s.area ** .5;
    p.armClock = (p.armClock || 0) - dt; if (p.armClock <= 0) { const e = r.closest(p.x, p.y, 1, reach)[0]; p.armClock = e ? .55 : .1; if (e) { p.arm = { x: e.x, y: e.y, at: r.t }; if (!e.boss) e.stun = max(e.stun || 0, .35); r.hurt(e, 7 * r.might * (1 + r.t / 240), { k: -120 }); } }
    for (const d of r.drops) if (!['deal', 'lostduck', 'jackpot'].includes(d.kind) && hypot(d.x - p.x, d.y - p.y) < reach + 40) d.pull ||= 260;
    p.catch = (p.catch || 0) - dt; if (p.catch <= 0) { const b = r.foeShots.find(b => hypot(b.x - p.x, b.y - p.y) < 78); if (b) { p.catch = 1.6; b.life = 0; p.arm = { x: b.x, y: b.y, at: r.t }; r.events.push({ e: 'block', x: b.x, y: b.y }); } }
  },
  slide(r, m, dt, ix, iy, out) {
    const p = r.p; if (!p.moving && hypot(p.vx, p.vy) > 40) { out.x = p.vx / 158 * .96; out.y = p.vy / 158 * .96; out.speed = 1; }
    if (r.home?.slick && r.patchAt(p.x, p.y)) { out.speed *= 1.3; p.oily = r.t + 2.5; }
    if (p.oily > r.t && p.far > 26) { p.far = 0; const life = 2.6 * r.s.dur; r.zones.push({ src: 'body', x: p.x, y: p.y + 14, r: 26 * r.s.area ** .5, life, max: life, tick: 0, every: .4, dmg: 4 * r.might * (1 + r.t / 300), st: { extra: { chill: .3 } }, w: null, kind: 'trail', look: 'grease', seed: r.rng() * 9 }); }
  },
  tumble(r, m, dt, ix, iy, out) {
    const p = r.p; if (r.wind && r.home?.gusty) out.speed *= r.home.gusty; p.junk = max(0, min(1, (p.junk || 0) + (p.rush > .3 ? dt * .22 : -dt * .5)));
    if (p.junk > .35 && r.t > (p.crash || 0)) { let hit = false; r.near(p.x, p.y, r.radius + 10, () => { hit = true; }); if (hit) { p.crash = r.t + 1.2; const n = 5 + floor(p.junk * 9); junk(r, n, 330, (9 + p.junk * 14) * r.might * (1 + r.t / 260)); p.junk = 0; r.events.push({ e: 'land' }); } }
  },
  stutter(r, m, dt, ix, iy, out) {
    const p = r.p, k = m.skip; out.speed = 0; if (!p.moving || p.dash > 0) return; p.skip = (p.skip || 0) + dt; if (p.skip < k.every) return; p.skip = 0;
    const floorK = r.patchAt(p.x, p.y) === 'mud' ? .7 : 1, d = k.far * r.s.speed * floorK * max(.4, hypot(ix, iy)) * (r.has('slip') ? 1.15 : 1); p.was = { x: p.x, y: p.y, at: r.t }; p.x += p.fx * d; p.y += p.fy * d; p.walked += d; p.walkedAll += d;
  },
  facet(r, m, dt) { const p = r.p; if (p.shell < m.shell.hits && (p.mend = (p.mend || 0) + dt * (r.home?.mend || 1)) >= m.shell.back) { p.mend = 0; p.shell = m.shell.hits; r.events.push({ e: 'shell', left: p.shell }); wave(r, p.x, p.y, 70, 'ice', .4); } },
};
/** The crystal shell takes a hit instead of you. True if it did. */
export function shell(r, cause) {
  const p = r.p, m = r.style.shell; if (!m || !(p.shell > 0)) return false; const line = r.home?.reflect && cause === 'payline'; p.shell = line ? 0 : p.shell - 1; p.hurt = .5; p.mend = 0; r.tally.shells++; r.events.push({ e: 'shell', left: p.shell, hit: true });
  if (p.shell < 1) { const u = 16 * r.might * (1 + r.t / 150); for (let i = 0; i < 14; i++) shot(r, p.x, p.y, i / 14 * TAU, 460, 9, u, 'shard', { src: 'body', pierce: 4, life: .9 }); r.splash(p.x, p.y, 110, u, { k: 380, kind: 'ice', src: 'body' }); if (line) for (const e of r.closest(p.x, p.y, 6, 420)) { r.bolts.push({ path: [{ x: p.x, y: p.y }, { x: e.x, y: e.y }], life: .3 }); r.hurt(e, u * 4, { src: 'body' }); } }
  return true;
}
/** Every fourth thing a glitched butt fires happens again a moment later. */
export function echo(r, w) { if (!r.style.skip || w.echoing) return; r.echoes = (r.echoes || 0) + 1; if (r.echoes % 4) return; r.p.ghostAt = { x: r.p.x, y: r.p.y, at: r.t }; task(r, .28, 'echo', { w }, { src: w.id }); }
TASKS.echo = (r, { w }) => { r.fire(w, r.stat(w)); };
TASKS.gush = (r, { x, y, rad, dmg, w, st }) => { r.splash(x, y, rad, dmg, opts(w, st, { k: 320, kind: 'sludge' })); };

// ---- Weapons -----------------------------------------------------------------
const aim = (r, e) => atan2(e.y - r.p.y, e.x - r.p.x);
const opts = (w, st, o = {}) => ({ w, st, src: w.id, ...o });
/** A beam to the first thing in its way, where it splits. */
function beam(r, w, st, x, y, a, len, deep, hue, skip) {
  let near = null, best = len; r.near(x, y, len, e => { if (e.ghosted || e.charm > r.t || skip.has(e.id)) return; const dx = e.x - x, dy = e.y - y, along = dx * cos(a) + dy * sin(a); if (along > 0 && along < best + e.r && Math.abs(dy * cos(a) - dx * sin(a)) < 10 + e.r) { best = min(best, along); near = e; } });
  const ex = x + cos(a) * best, ey = y + sin(a) * best; r.bolts.push({ path: [{ x, y }, { x: ex, y: ey }], life: .22, laser: 5 + deep * 2, hue });
  if (!near) return; const seen = new Set(skip).add(near.id); r.hurt(near, st.dmg * (deep === 2 || (deep === 1 && !w.evo) ? 1 : .6), opts(w, st)); if (deep > 0) for (const s of w.evo ? [-.7, 0, .7] : [-.6, .6]) { const f = r.closest(ex, ey, 1, 210 * st.area ** .5, seen)[0]; beam(r, w, st, ex, ey, f && s === 0 ? atan2(f.y - ey, f.x - ex) : (f ? atan2(f.y - ey, f.x - ex) * .5 + a * .5 : a) + s, 200 * st.area ** .5, deep - 1, hue + s * 90, seen); }
}
export const ARMS = {
  loaded(r, w, st) {
    const foes = r.closest(r.p.x, r.p.y, st.n, 440); if (!foes.length) return false; const roll = Array.from({ length: st.n }, () => 1 + floor(r.rng() * 6)), top = max(...roll.map(v => roll.filter(q => q === v).length)), pair = roll.find(v => roll.filter(q => q === v).length > 1);
    roll.forEach((v, i) => r.shoot(st, aim(r, foes[i % foes.length]) + (i >= foes.length ? (r.rng() - .5) * .8 : 0), 330, w.evo ? 14 : 12, { life: 2.4, face: v, bounce: true, dmg: st.dmg * (.4 + v * .17), boom: v === pair ? 1 : 0 }));
    if (w.evo && top > 2) { r.splash(r.p.x, r.p.y, 330, st.dmg * 2.6, opts(w, st, { k: 420, kind: 'thunder' })); r.events.push({ e: 'clap' }, { e: 'home', text: 'Triples!' }); }
  },
  wipe(r, w, st) {
    const f = r.closest(r.p.x, r.p.y, 1, 230 * st.area ** .5)[0]; if (!f) return false; const a = aim(r, f);
    for (let i = 0; i < min(st.n, 5); i++) ent(r, 'sheet', r.p.x, r.p.y, { src: w.id, w, st, a: a + (i > 1 && !w.evo ? Math.PI : i * (w.evo ? .5 : Math.PI)), way: i % 2 ? -1 : 1, r: 125 * st.area, wait: i * .16, life: .42, max: .42, dmg: st.dmg });
  },
  poles(r, w, st) { const foes = r.closest(r.p.x, r.p.y, st.n * 3, 350); if (!foes.length) return false; for (let i = 0; i < st.n; i++) { const f = foes[(i * 3) % foes.length]; ent(r, 'poles', f.x, f.y, { src: w.id, w, st, a: r.rng() * TAU, r: 74 * st.area, wait: i * .12, life: .62, max: .5, dmg: st.dmg, target: f }); } },
  drain(r, w, st) { const p = r.p, foes = r.closest(p.x, p.y, st.n, 350); if (!foes.length) return false; const a = aim(r, foes[0]), x = p.x + cos(a) * 78, y = p.y + sin(a) * 78; foes.forEach((f, i) => ent(r, 'snare', f.x, f.y, { src: w.id, target: f, tx: x, ty: y, life: .42, max: .42, first: !i, w, st, r: 60 * st.area, dmg: st.dmg })); },
  squeeze(r, w, st) { const foes = r.closest(r.p.x, r.p.y, st.n, 215); if (!foes.length) return false; for (const [i, f] of foes.entries()) ent(r, 'clamp', f.x, f.y, { src: w.id, target: f, w, st, a: aim(r, f), r: 66 * st.area, life: .4, max: .4, wait: i * .08, dmg: st.dmg }); },
  phantom(r, w, st) { for (let i = 0; i < st.n; i++) { const a = r.rng() * TAU, life = 4.6 * r.s.dur; ent(r, 'phantom', r.p.x, r.p.y, { src: w.id, w, st, r: 40 * st.area, vx: cos(a) * 90, vy: sin(a) * 90, life, max: life, dmg: st.dmg, evo: w.evo }); } },
  paperwork(r, w, st) { const foes = r.closest(r.p.x, r.p.y, st.n, 400); if (!foes.length) return false; for (let i = 0; i < st.n; i++) r.shoot(st, aim(r, foes[i % foes.length]) + (r.rng() - .5) * .5, 330, 11, { life: 1.7, onHit: filed }); },
  tentacle(r, w, st) { const p = r.p, len = 165 * st.area ** .7 * (r.home?.reach || 1), foes = r.closest(p.x, p.y, st.n, len); if (!foes.length) return false; const b = aim(r, foes[0]); for (let i = 0; i < min(st.n, 12); i++) { const a = w.evo ? b + i / st.n * TAU : foes[i] ? aim(r, foes[i]) : r.rng() * TAU; ent(r, 'reach', p.x, p.y, { src: w.id, w, st, a, len, r: 24 * st.area ** .5, life: .46, max: .46, wait: w.evo ? 0 : i * .05, dmg: st.dmg, evo: w.evo }); } },
  greasetrap(r, w, st) { const foes = r.closest(r.p.x, r.p.y, 14, 320); if (!foes.length) return false; for (let i = 0; i < st.n; i++) { const e = foes[floor(r.rng() * foes.length)], life = 3.4 * r.s.dur; r.zones.push({ x: e.x, y: e.y, r: 56 * st.area, life, max: life, tick: 0, every: .4, dmg: st.dmg, st, w, kind: 'trail', look: w.evo ? 'boil' : 'grease', slick: true, seed: r.rng() * 9 }); } },
  dustdevil(r, w, st) { const f = r.closest(r.p.x, r.p.y, 1, 420)[0]; if (!f) return false; for (let i = 0; i < st.n; i++) { const a = aim(r, f) + i * 1.3, life = 4.4 * r.s.dur; ent(r, 'dust', r.p.x + cos(a) * 40, r.p.y + sin(a) * 40, { src: w.id, w, st, a, vx: cos(a) * 120, vy: sin(a) * 120, r: 52 * st.area, life, max: life, dmg: st.dmg, evo: w.evo }); } },
  packet(r, w, st) { const foes = r.closest(r.p.x, r.p.y, st.n, 420); if (!foes.length) return false; for (let i = 0; i < st.n; i++) { if (r.rng() < .1) continue; r.shoot(st, aim(r, foes[i % foes.length]) + (r.rng() - .5) * .35, 300, 9, { life: 1.5, step: skipAhead, onHit: w.evo ? crash : null }); } },
  prism(r, w, st) { const p = r.p, foes = r.closest(p.x, p.y, st.n, 400); if (!foes.length) return false; for (let i = 0; i < st.n; i++) beam(r, w, st, p.x, p.y, foes[i] ? aim(r, foes[i]) : aim(r, foes[0]) + (i - st.n / 2) * .3, 400, w.evo ? 2 : 1, i / st.n * 300, new Set()); },
};
/** Another form for them to fill in. */
function filed(r, b, e) { e.forms = min(5, (e.formsAt > r.t ? e.forms : 0) + 1); e.formsAt = r.t + 5; if (b.evo && !e.elite && e.hp < e.max * .4 && charmed(r) < 9 && charm(r, e, 9, b.dmg * .55, 'paperwork', 'staff')) r.events.push({ e: 'hired', x: e.x, y: e.y }); }
function skipAhead(r, b, dt) { b.jump = (b.jump ?? .14) - dt; if (b.jump > 0) return; b.jump = .16; const v = hypot(b.vx, b.vy) || 1; b.ox = b.x; b.oy = b.y; b.x += b.vx / v * 34; b.y += b.vy / v * 34; }
function crash(r, b, e) { if (r.blasts.length < 70) r.blasts.push({ x: e.x, y: e.y, r: 50 * b.st.area, dmg: b.dmg * .7, at: r.t + .35, from: r.t, w: b.st.w, st: b.st, kind: 'error' }); }

// ---- Things that move by themselves --------------------------------------------
Object.assign(MOVERS, {
  tidepool() {}, bigslot(r, e) { e.x = r.p.x; e.y = r.p.y - 150; }, notice() {},
  double(r, e, dt) { e.clock = (e.clock ?? .3) - dt; if (e.clock > 0) return; const f = r.closest(e.x, e.y, 1, 260)[0]; if (!f) return; e.clock = .5; e.face = f.x < e.x ? -1 : 1; shot(r, e.x, e.y, atan2(f.y - e.y, f.x - e.x), 360, 10, e.dmg, 'lob', { src: e.src }); },
  sheet(r, e) { const p = r.p, q = 1 - max(0, e.life) / e.max; e.x = p.x; e.y = p.y; e.now = e.a + e.way * (q - .5) * 2.7; for (let i = 1; i < 4; i++) { const d = e.r * i / 3, x = p.x + cos(e.now) * d, y = p.y + sin(e.now) * d; touch(r, e, x, y, e.r * .24, e.dmg, opts(e.w, e.st, { k: 210 })); for (const z of r.zones) if (['spill', 'ember', 'glitch'].includes(z.kind) && hypot(z.x - x, z.y - y) < z.r + 30) z.life = 0; } },
  poles(r, e, dt) { if (e.target && !e.target.dead && e.life > .15) { e.x = e.target.x; e.y = e.target.y; } pull(r, e.x, e.y, e.r * 1.5, 170, dt); if (e.life <= .12 && !e.done) { e.done = true; touch(r, e, e.x, e.y, e.r, e.dmg, opts(e.w, e.st, { k: 40 })); wave(r, e.x, e.y, e.r, 'spark'); } },
  snare(r, e) {
    const f = e.target, q = 1 - max(0, e.life) / e.max; if (!f.dead && !f.boss && q > .25) { f.x += (e.tx - f.x) * .16; f.y += (e.ty - f.y) * .16; f.stun = max(f.stun || 0, .25); } e.x = f.x; e.y = f.y;
    if (e.life > 0) return; if (!f.dead) r.hurt(f, e.dmg, opts(e.w, e.st)); if (!e.first) return; const life = 1.5 * r.s.dur; r.zones.push({ x: e.tx, y: e.ty, r: e.r, life, max: life, tick: .1, every: .25, dmg: e.dmg * .4, st: e.st, w: e.w, pull: 130, kind: 'vortex', evo: false, seed: 1 }); if (e.w.evo) task(r, life, 'gush', { x: e.tx, y: e.ty, rad: e.r * 1.7, dmg: e.dmg * 1.3, w: e.w, st: e.st }, { src: e.src });
  },
  clamp(r, e) { if (e.target && !e.target.dead && e.life > .22) { e.x = e.target.x; e.y = e.target.y; } if (e.life <= .2 && !e.done) { e.done = true; touch(r, e, e.x, e.y, e.r, e.dmg, opts(e.w, e.st, { k: 90 })); wave(r, e.x, e.y, e.r, 'clap', .22); } },
  phantom(r, e, dt) { const f = r.closest(e.x, e.y, 1, 420)[0]; if (f) heading(e, atan2(f.y - e.y, f.x - e.x), 120, min(1, dt * 2)); touch(r, e, e.x, e.y, e.r, e.dmg, opts(e.w, e.st, { k: 0, fear: e.evo && r.rng() < .3 ? 1.6 : 0 }), .35); },
  reach(r, e) { const p = r.p, q = 1 - max(0, e.life) / e.max; e.x = p.x; e.y = p.y; e.out = sin(min(1, q * 1.25) * Math.PI); if (q < .2) return; for (let i = 1; i <= 5; i++) touch(r, e, p.x + cos(e.a) * e.len * i / 5 * max(.4, e.out), p.y + sin(e.a) * e.len * i / 5 * max(.4, e.out), e.r, e.dmg, opts(e.w, e.st, { k: e.evo ? 160 : -110 })); },
  dust(r, e, dt) { e.turn = (e.turn || 0) + dt; const f = r.closest(e.x, e.y, 1, 330)[0], a = f ? atan2(f.y - e.y, f.x - e.x) : e.a; heading(e, a + sin(e.turn * 2.2 + e.seed) * 1.1, e.v || 125, min(1, dt * 2)); r.near(e.x, e.y, e.r * 1.4, o => { if (o.boss) return; const dx = o.x - e.x, dy = o.y - e.y, d = hypot(dx, dy) || 1, k = e.evo ? 1.4 : 1; o.x += (-dy / d * 130 - dx / d * 70) * k * dt; o.y += (dx / d * 130 - dy / d * 70) * k * dt; }); touch(r, e, e.x, e.y, e.r, e.dmg, e.w ? opts(e.w, e.st) : {}, .3); },
  bigplunger(r, e, dt) { if (e.life > .3) { const f = e.target; if (f && !f.dead) { e.x = f.x; e.y = f.y; } } if (e.life <= .3 && !e.done) { e.done = true; suck(r, e, 260, 2600, .06); touch(r, e, e.x, e.y, e.r, e.dmg, { stun: 1.2 }); wave(r, e.x, e.y, e.r, 'clap', .35); r.events.push({ e: 'land', big: true }); } void dt; },
});

// ---- Supers --------------------------------------------------------------------
const crowdAt = (r, range = 380) => { const l = r.closest(r.p.x, r.p.y, 40, range); return l.find(e => e.boss) && r.rng() < .5 ? l.find(e => e.boss) : l[floor(r.rng() * l.length)]; };
Object.assign(SUPERS, {
  lucky: { time: 4, start(r) { ent(r, 'bigslot', r.p.x, r.p.y - 150, { life: 4, max: 4 }); }, every: .4, tick(r, u, s) {
    for (let i = 0; i < 3; i++) { const a = r.rng() * TAU, d = 60 + r.rng() * 130; r.drops.push({ kind: 'coin', value: 1, x: r.p.x + cos(a) * d, y: r.p.y + sin(a) * d }); }
    if (s.n % 3 === 1 && s.n < 9) { const f = crowdAt(r), a = r.rng() * TAU; ent(r, 'roulette', f ? f.x : r.p.x + cos(a) * 140, f ? f.y : r.p.y + sin(a) * 140, { life: 2.6, dmg: u * .5 }); }
    let at = r.p; const seen = new Set(), path = [{ x: at.x, y: at.y - 120 }]; for (let i = 0; i < 5; i++) { const e = r.closest(at.x, at.y, 1, i ? 210 : 420, seen)[0]; if (!e) break; seen.add(e.id); path.push({ x: e.x, y: e.y }); r.hurt(e, u * 1.9); at = e; } if (path.length > 1) r.bolts.push({ path, life: .3 }); } },
  twoply: { time: 2.6, every: .13, tick(r, u, s) { const a = s.n * .7; for (const q of [0, Math.PI]) shot(r, r.p.x, r.p.y, a + q, 330, 14, u * .5, 'sheetlet', { pierce: 9, life: 1.2 }); r.near(r.p.x, r.p.y, 130 + s.n * 16, e => { effect(e, { stun: .5 }); e.wrapped = r.t + .8; }); }, end(r, u) { r.near(r.p.x, r.p.y, 460, e => { effect(e, { stun: 1 }); e.wrapped = r.t + .6; }); pull(r, r.p.x, r.p.y, 460, 900, .16); r.near(r.p.x, r.p.y, 460, e => r.hurt(e, u * 4.4)); wave(r, r.p.x, r.p.y, 460, 'suds', .5); r.events.push({ e: 'clap' }); } },
  polar: { time: 1.9, step(r, u, s) { r.near(r.p.x, r.p.y, 480, e => { if (e.boss) { e.chill = 1; return; } e.stun = max(e.stun || 0, .15); e.high = min(46, s.t * 90); e.lift = r.t + .1; }); for (const b of r.foeShots) if (hypot(b.x - r.p.x, b.y - r.p.y) < 480) { b.vx *= .8; b.vy *= .8; b.life += .016; } }, end(r, u) { const p = r.p; r.near(p.x, p.y, 480, e => { e.high = 0; e.stun = 0; r.hurt(e, u * 5, { k: 900 }); }); for (const b of r.foeShots) if (hypot(b.x - p.x, b.y - p.y) < 480) { b.life = 0; shot(r, b.x, b.y, atan2(b.y - p.y, b.x - p.x), 520, 11, u * 1.4, 'bolt2', { pierce: 4 }); } r.foeShots = r.foeShots.filter(b => b.life > 0); wave(r, p.x, p.y, 480, 'spark', .5); r.events.push({ e: 'clap' }); } },
  plunge: { time: 2.3, every: .5, tick(r, u, s) { if (s.n > 4) return; const f = crowdAt(r, 420), a = r.rng() * TAU; ent(r, 'bigplunger', f ? f.x : r.p.x + cos(a) * 130, f ? f.y : r.p.y + sin(a) * 130, { target: f, r: 165, life: .85, max: .85, dmg: u * 4.2 }); } },
  flex: { time: 6, start(r) { r.addEffect({ id: 'legday', name: 'Leg Day', icon: 'muscle', time: 6, mods: { size: 1.1, taken: -.5, speed: .1 } }, false); }, every: .42, tick(r, u, s) { const p = r.p; r.splash(p.x, p.y + 20, 205, u * 1.05, { k: 260, kind: 'clap' }); r.events.push({ e: 'land', big: s.n % 2 }); }, end(r) { r.p.pump = .9; r.p.pumped = r.t; } },
  ghostly: { time: .6, start(r, u) { let n = 0; for (const e of r.closest(r.p.x, r.p.y, 80, 470)) { if (n < 10 && charm(r, e, 6.5, u * 1.3, 'super')) n++; else if (e.boss) r.hurt(e, u * 6); else effect(e, { fear: 3 }); } ring(r, r.p.x, r.p.y, 470, u * 1.2, { look: 'ghost', v: 700 }); } },
  corp: { time: .9, start(r, u) { let n = 0, bosses = []; for (const e of r.closest(r.p.x, r.p.y, 200, 620)) { if (e.charm > r.t) continue; if (e.boss || e.elite) { bosses.push(e); continue; } if (r.rng() < .62) { n++; ent(r, 'notice', e.x, e.y, { life: 1.1, max: 1.1, vy: -60 }); r.kill(e); } else r.hurt(e, u * 2); } for (const e of bosses) r.hurt(e, u * (3 + min(30, n) * .3)); r.events.push({ e: 'home', text: n ? `${n} let go` : 'No openings' }); } },
  octo: { time: 1.5, step(r, u, s, dt) { r.near(r.p.x, r.p.y, 420, e => { if (!e.boss) e.stun = max(e.stun || 0, .2); }); r.near(r.p.x, r.p.y, 430, e => { if (e.boss) return; const dx = r.p.x - e.x, dy = r.p.y - e.y, d = hypot(dx, dy) || 1; if (d < 85) return; const v = 330 * dt; e.x += (dx / d - dy / d * .8) * v; e.y += (dy / d + dx / d * .8) * v; }); }, every: .3, tick(r, u) { r.near(r.p.x, r.p.y, 420, e => r.hurt(e, u * .6)); }, end(r, u) { r.splash(r.p.x, r.p.y, 270, u * 5.5, { k: 500, kind: 'clap' }); r.events.push({ e: 'land', big: true }); } },
  butter: { time: 5, start(r) { r.addEffect({ id: 'melt', name: 'Melted', icon: 'butter', time: 5, mods: { speed: .3, taken: -.4 } }, false); }, every: .3, tick(r, u) { r.near(r.p.x, r.p.y, 235, e => { effect(e, { burn: u * .16, chill: .6 }); r.hurt(e, u * .62); }); if (r.rng() < .7) { const a = r.rng() * TAU, d = r.rng() * 190; r.zones.push({ src: 'super', x: r.p.x + cos(a) * d, y: r.p.y + sin(a) * d, r: 50, life: 3, max: 3, tick: 0, every: .4, dmg: u * .25, st: { extra: { burn: .3 } }, w: null, kind: 'trail', look: 'boil', slick: true, seed: r.rng() * 9 }); } } },
  tumble: { time: 1, start(r, u) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ent(r, 'dust', r.p.x + cos(a) * 70, r.p.y + sin(a) * 70, { a, vx: cos(a) * 190, vy: sin(a) * 190, v: 175, r: 88, life: 4.6, max: 4.6, dmg: u * .95, evo: true, bossK: .5 }); } } },
  glitch: { time: .5, start(r, u) { const p = r.p, was = r.past?.[0] || { x: p.x, y: p.y, hp: p.hp }; r.splash(p.x, p.y, 250, u * 4.6, { k: 420, kind: 'blink' }); double(r, 2, 6); p.was = { x: p.x, y: p.y, at: r.t }; if (hypot(was.x - p.x, was.y - p.y) < 1500) { p.x = was.x; p.y = was.y; } p.vx = p.vy = 0; r.heal(max(r.s.hp * .12, was.hp - p.hp)); p.hurt = 1.2; r.near(p.x, p.y, 250, e => r.hurt(e, u * 4.6, { k: 420 })); wave(r, p.x, p.y, 250, 'blink'); double(r, 3, 6); r.past = []; } },
  diamond: { time: 1.2, step(r, u, s, dt) { suck(r, r.p, 500, 420, dt); r.near(r.p.x, r.p.y, 500, e => { if (!e.boss) e.chill = 1; }); }, end(r, u) { const p = r.p; r.splash(p.x, p.y, 230, u * 5, { k: 700, kind: 'ice' }); for (let i = 0; i < 26; i++) shot(r, p.x, p.y, i / 26 * TAU, 520, 11, u * 1.6, 'shard', { pierce: 6, life: 1.1, st: { ...ST, area: 1, bossK: .4 } }); p.shell = STYLES.facet.shell.hits; p.mend = 0; r.events.push({ e: 'shatter' }); } },
});


/** What some shots do on their way. Listed by name so that a run in progress can be put away: see run-keep.mjs. */
export const SHOT_WAYS = { filed, skipAhead, crash };
