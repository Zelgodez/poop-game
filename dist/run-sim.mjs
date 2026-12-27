// Butt Survivors rules. No DOM and no drawing: run-view.mjs reads this state, run.mjs
// feeds it input, and tests/run.test.mjs plays whole runs headlessly.
import { BASE, BUTTS, WEAPONS, PASSIVES, DEALS, BOOSTS, AILMENTS, ENEMIES, BOSSES, STAGES, PERMS, SLOTS, RUN_LENGTH, heatMods, byId } from './run-data.mjs';

const TAU = Math.PI * 2, CELL = 90, MAX_ENEMIES = 260, MAX_GEMS = 320;
const FLOORS = { cd: .35, taken: 0, speed: .45, area: .4, proj: .3, size: .5, hp: 20, dash: .3, spawn: .4, knock: 0, might: .2, foeSpeed: .5, foeHp: .4, dur: .3, magnet: .3, crit: 0 };
export const ELITES = [
  { name: 'Swift', hp: 6, speed: 1.35 }, { name: 'Massive', hp: 13, speed: .8 },
  { name: 'Volatile', hp: 7, speed: 1, volatile: true }, { name: 'Festering', hp: 7, speed: 1, heals: true },
];
export const xpNeeded = level => Math.round(level * 5 + Math.max(0, level - 12) * 7 + Math.max(0, level - 28) * 14);

export class Run {
  constructor({ butt = 'classic', stage = 'lab', heat = 0, perms = {}, rng = Math.random } = {}) {
    this.rng = rng; this.butt = byId(BUTTS, butt) || BUTTS[0]; this.stage = byId(STAGES, stage) || STAGES[0]; this.heat = heat; this.perms = perms;
    this.t = 0; this.level = 1; this.xp = 0; this.kills = 0; this.coins = 0; this.over = false; this.won = false; this.endless = false;
    this.p = { x: 0, y: 0, vx: 0, vy: 0, hp: 100, fx: 1, fy: 0, hurt: 0, dash: 0, dashCd: 0, moving: false };
    this.weapons = []; this.passives = []; this.deals = []; this.effects = []; this.banned = new Set();
    this.enemies = []; this.shots = []; this.foeShots = []; this.zones = []; this.mines = []; this.drops = []; this.blasts = []; this.bolts = []; this.waves = [];
    this.events = []; this.queue = []; this.pending = null; this.grid = new Map(); this.nextId = 1; this.viewR = 560; this.dealt = {};
    this.spawnClock = 0; this.eliteAt = 60; this.dealAt = 75; this.hordeAt = 100; this.bossIndex = 0; this.leechCount = 0; this.spin = 0;
    this.rerolls = 2 + (perms.reroll || 0); this.banishes = 2; this.revivesUsed = 0; this.damageTaken = 0;
    this.recalc(); this.p.hp = this.s.hp; this.addWeapon(this.butt.weapon);
  }

  // ---- Stats -------------------------------------------------------------
  recalc() {
    const s = { ...BASE }, add = (mods, n = 1) => { for (const k in mods) s[k] += mods[k] * n; };
    add(this.butt.mods); add(this.stage.mods); add(heatMods(this.heat));
    for (const p of PERMS) add(p.mods, this.perms[p.id] || 0);
    for (const p of this.passives) add(byId(PASSIVES, p.id).mods, p.level);
    for (const id of this.deals) add(byId(DEALS, id).mods);
    for (const e of this.effects) add(e.def.mods);
    for (const k in FLOORS) s[k] = Math.max(FLOORS[k], s[k]);
    s.dodge = Math.min(.6, s.dodge); s.stun = Math.min(.4, s.stun); s.boom = Math.min(.6, s.boom);
    if (this.s && s.hp > this.s.hp) this.p.hp += s.hp - this.s.hp;
    this.s = s; this.p.hp = Math.min(this.p.hp, s.hp);
  }
  has(flag) { return this.effects.some(e => e.def.flag === flag); }
  get radius() { return 24 * this.s.size; }
  get might() { return this.s.might + (this.p.hp < this.s.hp * .4 ? this.s.rage : 0); }
  addEffect(def, bad) {
    const old = this.effects.find(e => e.def === def);
    if (old) old.left = def.time; else this.effects.push({ def, left: def.time, bad });
    this.recalc();
  }
  /** Final numbers for an owned weapon after level, evolution and stats. */
  stat(w) {
    const def = byId(WEAPONS, w.id), a = { dmg: def.dmg, cd: def.cd, n: def.n, area: def.area, pierce: def.pierce };
    if (w.evo) Object.assign(a, def.evo); else for (let i = 0; i < w.level - 1; i++) for (const k in def.up[i]) a[k] += def.up[i][k];
    const s = this.s;
    return { ...a, dmg: a.dmg * this.might, cd: Math.max(.08, a.cd * s.cd), n: a.n + Math.floor(s.amount + 1e-6), area: a.area * s.area, pierce: a.pierce + Math.floor(s.pierce + 1e-6), w, extra: a };
  }

  // ---- Progress ----------------------------------------------------------
  addWeapon(id) { const w = this.weapons.find(w => w.id === id); if (w) w.level = Math.min(8, w.level + 1); else this.weapons.push({ id, level: 1, evo: false, clock: .2, angle: 0 }); }
  addPassive(id) { const p = this.passives.find(p => p.id === id); if (p) p.level = Math.min(5, p.level + 1); else this.passives.push({ id, level: 1 }); this.recalc(); }
  canEvolve(w) { return !w.evo && w.level >= 8 && this.passives.some(p => p.id === byId(WEAPONS, w.id).with); }
  pool() {
    const out = [], push = (kind, list, own, max) => {
      for (const d of list) {
        if (this.banned.has(d.id + kind)) continue;
        const have = own.find(o => o.id === d.id);
        if (have ? have.level < max && !have.evo : own.length < SLOTS) out.push({ kind, id: d.id, level: have ? have.level + 1 : 1, weight: have ? 1.7 : 1 });
      }
    };
    push('weapon', WEAPONS, this.weapons, 8); push('passive', PASSIVES, this.passives, 5);
    // A passive that would complete an evolution shows up more often.
    for (const o of out) if (o.kind === 'passive' && this.weapons.some(w => byId(WEAPONS, w.id).with === o.id)) o.weight *= 1.8;
    return out;
  }
  sample(list, n) {
    const pool = list.slice(), out = [];
    while (out.length < n && pool.length) {
      let r = this.rng() * pool.reduce((a, o) => a + (o.weight || 1), 0), i = 0;
      while (i < pool.length - 1 && (r -= pool[i].weight || 1) > 0) i++;
      out.push(pool.splice(i, 1)[0]);
    }
    return out;
  }
  levelOptions() {
    const n = this.rng() < (this.s.luck - 1) * .5 + .08 ? 4 : 3, out = this.sample(this.pool(), n);
    if (out.length < 3) out.push({ kind: 'heal', id: 'heal' }, { kind: 'coins', id: 'coins' });
    return out.slice(0, 4);
  }
  open(type) {
    if (type === 'level') this.pending = { type, options: this.levelOptions() };
    if (type === 'deal') { const left = DEALS.filter(d => !this.deals.includes(d.id)); this.pending = { type, options: this.sample(left, 3).map(d => ({ kind: 'deal', id: d.id })) }; if (!left.length) this.pending = null; }
    if (type === 'chest') this.pending = { type, results: this.openChest() };
    if (type === 'win') this.pending = { type };
  }
  /** Apply one level-up, deal or reward option. */
  apply(o) {
    if (o.kind === 'weapon') this.addWeapon(o.id);
    if (o.kind === 'passive') this.addPassive(o.id);
    if (o.kind === 'deal') { this.deals.push(o.id); this.recalc(); }
    if (o.kind === 'heal') this.heal(40);
    if (o.kind === 'coins') this.coins += Math.round(8 * this.s.gold);
  }
  choose(i) { const o = this.pending?.options?.[i]; if (!o) return; this.apply(o); this.close(); }
  skip() { if (this.pending?.type === 'level') this.coins += Math.round(5 * this.s.gold); this.close(); }
  close() { this.pending = null; this.p.hurt = Math.max(this.p.hurt, .6); }
  reroll() { if (this.pending?.type !== 'level' || this.rerolls < 1) return; this.rerolls--; this.open('level'); }
  banish(i) { const o = this.pending?.options?.[i]; if (!o || this.banishes < 1 || !['weapon', 'passive'].includes(o.kind)) return; this.banishes--; this.banned.add(o.id + o.kind); this.pending.options = this.levelOptions(); }
  openChest() {
    const results = [], w = this.weapons.find(w => this.canEvolve(w));
    if (w) { w.evo = true; results.push({ kind: 'evo', id: w.id }); this.events.push({ e: 'evolve' }); }
    const r = this.rng(), n = r < .05 * this.s.luck ? 5 : r < .25 * this.s.luck ? 3 : 1;
    while (results.length < n) {
      const own = this.pool().filter(o => o.level > 1), o = this.sample(own, 1)[0] || { kind: 'coins', id: 'coins' };
      this.apply(o); results.push(o);
    }
    this.coins += Math.round(5 * this.s.gold); return results;
  }
  continueEndless() { this.endless = true; this.pending = null; }

  // ---- Combat ------------------------------------------------------------
  near(x, y, r, fn) {
    const x0 = Math.floor((x - r - 40) / CELL), x1 = Math.floor((x + r + 40) / CELL), y0 = Math.floor((y - r - 40) / CELL), y1 = Math.floor((y + r + 40) / CELL);
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const cell = this.grid.get(i * 73856093 ^ j * 19349663); if (cell) for (const e of cell) if (!e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 < (r + e.r) ** 2) fn(e); }
  }
  /** Closest living enemies to a point, nearest first. */
  closest(x, y, n, range, skip) {
    const found = []; this.near(x, y, range, e => { if (!skip?.has(e.id)) found.push([(e.x - x) ** 2 + (e.y - y) ** 2, e]); });
    return found.sort((a, b) => a[0] - b[0]).slice(0, n).map(f => f[1]);
  }
  hurt(e, dmg, { x = this.p.x, y = this.p.y, k = 0, w = null, st = null, plain = false } = {}) {
    if (e.dead) return;
    const s = this.s, crit = !plain && this.rng() < s.crit; if (crit) dmg *= s.critDmg;
    e.hp -= dmg; e.flash = .09;
    if (w) this.dealt[w.id] = (this.dealt[w.id] || 0) + dmg;
    if (!plain) {
      const roll = key => this.rng() < s[key] + (st?.extra?.[key] || 0);
      if (roll('burn')) { e.burn = 3; e.burnDmg = Math.max(e.burnDmg || 0, dmg * .3); }
      if (roll('poison')) { e.poison = 4; e.stacks = Math.min(5, (e.stacks || 0) + 1); e.poisonDmg = Math.max(e.poisonDmg || 0, dmg * .13); }
      if (roll('chill')) e.chill = e.boss ? 1 : 2.5;
      if (roll('stun') && !(e.immune > 0)) { e.stun = e.boss ? .25 : .9; e.immune = e.boss ? 4 : 1.5; }
      if (k) { const d = Math.hypot(e.x - x, e.y - y) || 1, f = k * s.knock * (e.boss ? .06 : e.elite ? .3 : 1); e.kx += (e.x - x) / d * f; e.ky += (e.y - y) / d * f; }
      if (this.events.length < 60) this.events.push({ e: 'hit', x: e.x, y: e.y - e.r, n: Math.round(dmg), crit });
    }
    if (e.hp <= 0) this.kill(e);
  }
  splash(x, y, r, dmg, opt = {}) { this.near(x, y, r, e => this.hurt(e, dmg, { x, y, ...opt })); this.waves.push({ x, y, r, life: .3, max: .3, kind: opt.kind || 'boom' }); }
  kill(e) {
    e.dead = true; this.kills++; this.events.push({ e: 'kill', x: e.x, y: e.y, color: e.def.color, r: e.r });
    if (this.s.leech > 0 && ++this.leechCount >= 10) { this.leechCount = 0; this.heal(this.s.leech); }
    if (e.def.ai === 'split' && !e.child && !e.boss) for (let i = 0; i < 2; i++) this.spawn(e.def, e.x + (i ? 14 : -14), e.y, { child: true });
    if (e.elite?.volatile) this.zones.push({ x: e.x, y: e.y, r: 95, life: .9, fuse: true, dmg: e.dmg * 1.5, kind: 'fuse' });
    if (this.rng() < this.s.boom) this.blasts.push({ x: e.x, y: e.y, r: 75, dmg: 22 * this.might, at: this.t + .08 });
    const drop = (kind, extra) => this.drops.push({ kind, x: e.x + (this.rng() - .5) * 26, y: e.y + (this.rng() - .5) * 26, ...extra });
    if (e.boss) {
      for (let i = 0; i < 14; i++) drop('coin', { value: 4 }); drop('gem', { value: e.def.xp }); drop('chest'); drop('food');
      this.events.push({ e: 'bossdown', name: e.def.name });
      if (e.def.id === 'throne' && !this.won) { this.won = true; this.queue.push('win'); }
      return;
    }
    drop('gem', { value: e.child ? 1 : e.def.xp * (e.elite ? 6 : 1) });
    if (e.elite) { drop('chest'); drop('coin', { value: 5 }); return; }
    const r = this.rng(), l = this.s.luck;
    if (r < .009 * l) drop('boost', { boost: BOOSTS[Math.floor(this.rng() * BOOSTS.length)] });
    else if (r < .017 * l) drop('food'); else if (r < .045 * l) drop('coin', { value: 1 });
  }
  heal(n) { this.p.hp = Math.min(this.s.hp, this.p.hp + n); }
  hitPlayer(dmg, ail, from) {
    const p = this.p; if (p.hurt > 0 || p.dash > 0 || this.over) return;
    if (this.s.taken <= 0) return;
    if (this.rng() < this.s.dodge) { p.hurt = .3; this.events.push({ e: 'dodge', x: p.x, y: p.y - 40 }); return; }
    const n = Math.max(1, (dmg * (1 + this.t / 60 * .05) - this.s.armor)) * this.s.taken;
    p.hp -= n; p.hurt = .5; this.damageTaken += n; this.events.push({ e: 'ouch', n: Math.round(n) });
    if (from && this.s.thorns) this.hurt(from, this.s.thorns * this.might, { k: 200 });
    if (ail && p.hp > 0 && this.rng() < .4) { const def = byId(AILMENTS, ail); this.addEffect(def, true); this.events.push({ e: 'ail', def }); }
    if (p.hp > 0) return;
    if (this.revivesUsed < this.s.revive) { this.revivesUsed++; p.hp = this.s.hp * .5; p.hurt = 2.5; this.splash(p.x, p.y, 260, 80 * this.might, { k: 700 }); this.events.push({ e: 'revive' }); }
    else { p.hp = 0; this.over = true; this.events.push({ e: 'dead' }); }
  }
  shoot(st, a, speed, r, extra = {}) {
    const p = this.p;
    this.shots.push({ x: p.x, y: p.y, vx: Math.cos(a) * speed * this.s.proj, vy: Math.sin(a) * speed * this.s.proj, r: r * Math.sqrt(st.area), dmg: st.dmg, pierce: st.pierce, life: 1.9 * this.s.dur ** .5, kind: st.w.id, evo: st.w.evo, st, hit: new Map(), age: 0, rot: this.rng() * 6, ...extra });
  }
  fire(w, st) {
    const p = this.p, R = this.rng, opt = { w, st };
    const aim = e => Math.atan2(e.y - p.y, e.x - p.x);
    if (w.id === 'lob') { const foes = this.closest(p.x, p.y, st.n, 440); if (!foes.length) return false; for (let i = 0; i < st.n; i++) this.shoot(st, aim(foes[i % foes.length]) + (i >= foes.length ? (R() - .5) * .5 : 0), 350, w.evo ? 14 : 10); }
    if (w.id === 'cloud') this.near(p.x, p.y, 74 * st.area, e => this.hurt(e, st.dmg, { ...opt, k: 14 }));
    if (w.id === 'pellets') { const e = this.closest(p.x, p.y, 1, 330)[0], a = e ? aim(e) : Math.atan2(p.fy, p.fx), arc = w.evo ? TAU : .85; for (let i = 0; i < st.n; i++) this.shoot(st, a + (st.n < 2 ? 0 : i / (w.evo ? st.n : st.n - 1) - .5) * arc, 410 + R() * 70, 6, { life: .75 }); }
    if (w.id === 'spray') for (let i = 0; i < st.n; i++) { const foes = this.closest(p.x, p.y, 14, 330), e = foes[Math.floor(R() * foes.length)], a = R() * TAU, d = 60 + R() * 130; this.zones.push({ x: e ? e.x : p.x + Math.cos(a) * d, y: e ? e.y : p.y + Math.sin(a) * d, r: 46 * st.area, life: 3 * this.s.dur, max: 3 * this.s.dur, tick: 0, every: .35, dmg: st.dmg, st, w, kind: 'puddle', evo: w.evo, seed: R() * 50 }); }
    if (w.id === 'corn') for (let i = 0; i < st.n; i++) { const a = R() * TAU, d = i ? 35 + R() * 60 : 8; this.mines.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, life: 13 * this.s.dur, arm: .35, st, w }); }
    if (w.id === 'clap') { this.splash(p.x, p.y, 118 * st.area, st.dmg, { ...opt, k: 330, kind: w.evo ? 'thunder' : 'clap' }); this.events.push({ e: 'clap' }); }
    if (w.id === 'rainbow') { let at = p, seen = new Set(); const path = [{ x: p.x, y: p.y }]; for (let i = 0; i < st.n; i++) { const e = this.closest(at.x, at.y, 1, i ? 170 * Math.sqrt(st.area) : 330, seen)[0]; if (!e) break; seen.add(e.id); path.push({ x: e.x, y: e.y }); this.hurt(e, st.dmg, opt); at = e; } if (path.length < 2) return false; this.bolts.push({ path, life: .25 }); }
    if (w.id === 'boulder') { const foes = this.closest(p.x, p.y, 10, 420); if (!foes.length) return false; for (let i = 0; i < st.n; i++) { const e = foes[Math.floor(R() * foes.length)]; if (w.evo) this.blasts.push({ x: e.x, y: e.y, r: 62 * st.area, dmg: st.dmg, at: this.t + .45 + i * .12, from: this.t, w, st, kind: 'meteor' }); else this.shoot(st, aim(e), 270, 15, { life: 3.2 }); } }
    if (w.id === 'roll') { const e = this.closest(p.x, p.y, 1, 420)[0], a = e ? aim(e) : Math.atan2(p.fy, p.fx); for (let i = 0; i < st.n; i++) this.shoot(st, a + i / st.n * TAU, 380, 14, { life: 2.6 }); }
    if (w.id === 'plunger') { if (!this.closest(p.x, p.y, 1, 480)[0]) return false; for (let i = 0; i < st.n; i++) this.shoot(st, R() * TAU, 330, 11, { life: 3 }); }
    if (w.id === 'bidet') { const len = 175 * st.area, wide = 13 * Math.sqrt(st.area); this.near(p.x, p.y, len, e => { for (let i = 0; i < st.n; i++) { const a = w.angle + i / st.n * TAU, dx = e.x - p.x, dy = e.y - p.y, along = dx * Math.cos(a) + dy * Math.sin(a); if (along > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < wide + e.r) { this.hurt(e, st.dmg, { ...opt, k: 26 }); break; } } }); }
    if (w.id === 'ducks') { let any = false; for (let i = 0; i < st.n; i++) { const d = this.duck(i, st.n), e = this.closest(d.x, d.y, 1, 340)[0]; if (!e) continue; any = true; this.shoot(st, Math.atan2(e.y - d.y, e.x - d.x), 400, 6, { x: d.x, y: d.y, life: 1.1 }); } if (!any) return false; }
    if (w.id === 'vortex') for (let i = 0; i < st.n; i++) { const foes = this.closest(p.x, p.y, 25, 330), e = foes[Math.floor(R() * foes.length)]; if (!e) return false; this.zones.push({ x: e.x, y: e.y, r: 95 * st.area, life: 2.8 * this.s.dur, max: 2.8 * this.s.dur, tick: 0, every: .3, dmg: st.dmg, st, w, pull: 120, kind: 'vortex', evo: w.evo, seed: 1 }); }
    return true;
  }
  duck(i, n) { const a = this.spin * .7 + i / n * TAU; return { x: this.p.x + Math.cos(a) * 62, y: this.p.y + Math.sin(a) * 50 }; }
  /** Snake Coil segment positions, shared with the renderer. */
  coil(w, st = this.stat(w)) {
    return Array.from({ length: st.n }, (_, i) => { const inner = w.evo && i % 2, a = this.spin * (inner ? -2.4 : 2.2) * this.s.proj + i / st.n * TAU, r = (inner ? 48 : 74) * st.area; return { x: this.p.x + Math.cos(a) * r, y: this.p.y + Math.sin(a) * r, r: 13 * Math.sqrt(st.area), a }; });
  }

  // ---- Spawning ----------------------------------------------------------
  spawn(def, x, y, { elite = null, child = false, boss = false } = {}) {
    if (!boss && !elite && this.enemies.length >= MAX_ENEMIES) return null;
    const m = this.t / 60, k = (1 + m * .2 + m * m * .035 + (this.endless ? Math.max(0, m - 12) ** 2 * .12 : 0)) * this.s.foeHp, hp = def.hp * (boss ? this.s.foeHp * (this.endless ? 1 + (m - 11) * .5 : 1) : k) * (elite?.hp || 1) * (child ? .35 : 1);
    const e = { id: this.nextId++, def, x, y, hp, max: hp, r: def.r * (elite ? 1.55 : child ? .65 : 1), dmg: def.dmg * (elite ? 1.4 : 1), speed: def.speed * (elite?.speed || 1) * (.9 + this.rng() * .2), kx: 0, ky: 0, hit: {}, flash: 0, elite, child, boss, clock: 1 + this.rng() * 2, wob: this.rng() * TAU, move: 0, mode: '' };
    this.enemies.push(e); return e;
  }
  rim(a = this.rng() * TAU, r = this.viewR + 40) { return [this.p.x + Math.cos(a) * r, this.p.y + Math.sin(a) * r]; }
  direct(dt) {
    const m = this.t / 60, s = this.s, open = ENEMIES.filter(e => e.from <= m), pick = () => { const recent = open.slice(-5); return this.rng() < .72 ? recent[Math.floor(this.rng() * recent.length)] : open[Math.floor(this.rng() * open.length)]; };
    const target = Math.min(MAX_ENEMIES - 30, (14 + m * 15) * s.spawn), few = this.enemies.length < target * .5;
    this.spawnClock += dt * (1.5 + m * .75) * s.spawn * (few ? 2.2 : 1);
    while (this.spawnClock > 1) { this.spawnClock--; if (this.enemies.length < target) this.spawn(pick(), ...this.rim()); }
    if (this.t >= this.eliteAt) { this.eliteAt += 50; this.spawn(pick(), ...this.rim(), { elite: ELITES[Math.floor(this.rng() * ELITES.length)] }); }
    if (this.t >= this.hordeAt) { this.hordeAt += 80; const def = pick(), n = Math.round((12 + m * 2) * s.spawn); for (let i = 0; i < n; i++) this.spawn(def, ...this.rim(i / n * TAU)); this.events.push({ e: 'banner', text: `${def.name} horde!` }); }
    if (this.t >= this.dealAt && !this.drops.some(d => d.kind === 'deal')) { this.dealAt = this.t + 85; const [x, y] = this.rim(undefined, 250); this.drops.push({ kind: 'deal', x, y }); this.events.push({ e: 'banner', text: 'A suspicious stall appears' }); }
    const boss = BOSSES[this.bossIndex];
    if (boss && this.t >= boss.at) { this.bossIndex++; this.spawn(boss, ...this.rim(), { boss: true }); this.events.push({ e: 'boss', name: boss.name }); }
    else if (!boss && this.endless && this.t >= (this.nextBoss ??= this.t + 120)) { this.nextBoss += 120; const b = BOSSES[Math.floor(this.rng() * BOSSES.length)]; this.spawn(b, ...this.rim(), { boss: true }); this.events.push({ e: 'boss', name: b.name }); }
  }
  foeShot(e, a, speed = 170, r = 8) { if (this.foeShots.length < 160) this.foeShots.push({ x: e.x, y: e.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r, life: 5, dmg: e.dmg * .85, ail: e.def.ail, color: e.def.color }); }
  bossAct(e, a) {
    const move = e.def.moves[e.move++ % e.def.moves.length]; e.clock = 2.6 - Math.min(1, this.heat * .15);
    if (move === 'charge') { e.mode = 'wind'; e.timer = .7; e.dir = a; e.clock = 3; }
    if (move === 'ring') { const n = 14 + e.move; for (let i = 0; i < n; i++) this.foeShot(e, i / n * TAU + e.move, 145, 10); }
    if (move === 'aimed') for (let i = -2; i <= 2; i++) this.foeShot(e, a + i * .17, 235, 9);
    if (move === 'spiral') for (let i = 0; i < 24; i++) this.foeShot(e, i * .55, 90 + i * 7, 10);
    if (move === 'summon') { const open = ENEMIES.filter(d => d.from <= this.t / 60); for (let i = 0; i < 7; i++) this.spawn(open[Math.floor(this.rng() * open.length)], e.x + Math.cos(i) * 70, e.y + Math.sin(i) * 70); }
  }

  // ---- Frame -------------------------------------------------------------
  update(dt, input = { x: 0, y: 0 }) {
    if (this.over || this.pending) return;
    if (this.queue.length) { this.open(this.queue.shift()); if (this.pending) return; }
    const p = this.p, s = this.s; this.t += dt; this.spin += dt;
    // Timed effects.
    let changed = false; for (const e of this.effects) { e.left -= dt; if (e.left <= 0) changed = true; }
    if (changed) { this.effects = this.effects.filter(e => e.left > 0); this.recalc(); }
    // Negative regeneration hurts but never lands the killing blow.
    if (s.regen > 0) this.heal(s.regen * dt); else if (p.hp > 1) p.hp = Math.max(1, p.hp + s.regen * dt);
    p.hurt = Math.max(0, p.hurt - dt); p.dashCd = Math.max(0, p.dashCd - dt); p.dash = Math.max(0, p.dash - dt);
    // Movement.
    let ix = input.x || 0, iy = input.y || 0; const len = Math.hypot(ix, iy); if (len > 1) { ix /= len; iy /= len; }
    if (this.has('dizzy') && len > .1) { const a = Math.sin(this.t * 5) * .8, x = ix; ix = x * Math.cos(a) - iy * Math.sin(a); iy = x * Math.sin(a) + iy * Math.cos(a); }
    p.moving = len > .1; if (p.moving) { p.fx = ix / (Math.hypot(ix, iy) || 1); p.fy = iy / (Math.hypot(ix, iy) || 1); }
    if (input.dash && p.dashCd <= 0 && !this.has('nodash')) { p.dash = .18; p.dashCd = 2.6 * s.dash; p.vx = p.fx * 680; p.vy = p.fy * 680; this.splash(p.x, p.y, 72 * s.area, 12 * this.might, { k: 260, kind: 'fart' }); this.events.push({ e: 'dash' }); }
    if (p.dash <= 0) { const v = 158 * s.speed, grip = 1 - Math.exp(-dt * (this.has('slip') ? 1.6 : this.stage.slip ? 4.5 : 14)); p.vx += (ix * v - p.vx) * grip; p.vy += (iy * v - p.vy) * grip; }
    p.x += p.vx * dt; p.y += p.vy * dt;

    this.direct(dt);
    this.grid.clear();
    for (const e of this.enemies) { const k = Math.floor(e.x / CELL) * 73856093 ^ Math.floor(e.y / CELL) * 19349663, c = this.grid.get(k); if (c) c.push(e); else this.grid.set(k, [e]); }
    this.moveEnemies(dt);
    // Weapons.
    for (const w of this.weapons) {
      const st = this.stat(w); w.clock -= dt; w.angle += dt * 1.9 * s.proj;
      if (w.id === 'snake') { for (const c of this.coil(w, st)) this.near(c.x, c.y, c.r, e => { if ((e.hit.snake || 0) > this.t) return; e.hit.snake = this.t + st.cd; this.hurt(e, st.dmg, { w, st, k: 90 }); }); continue; }
      if (w.clock <= 0) w.clock = this.fire(w, st) === false ? .12 : st.cd;
    }
    this.moveShots(dt); this.moveZones(dt); this.collect(dt);
    this.enemies = this.enemies.filter(e => !e.dead);
  }
  moveEnemies(dt) {
    const p = this.p, s = this.s, far = this.viewR * 1.75;
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.flash -= dt; e.immune = (e.immune || 0) - dt; e.clock -= dt; e.wob += dt * 5;
      if (e.burn > 0) { e.burn -= dt; this.hurt(e, e.burnDmg * dt, { plain: true }); e.flash = -1; }
      if (e.poison > 0) { e.poison -= dt; this.hurt(e, e.poisonDmg * e.stacks * dt, { plain: true }); e.flash = -1; } else e.stacks = 0;
      if (e.dead) continue;
      if (e.elite?.heals) e.hp = Math.min(e.max, e.hp + e.max * .012 * dt);
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
      if (d > far) { [e.x, e.y] = this.rim(Math.atan2(p.fy, p.fx) + (this.rng() - .5) * 2.4); continue; }
      let vx = 0, vy = 0, v = e.speed * s.foeSpeed * (e.chill > 0 ? .5 : 1); e.chill -= dt;
      if (e.stun > 0) e.stun -= dt;
      else if (e.mode === 'wind') { e.timer -= dt; if (e.timer <= 0) { e.mode = 'rush'; e.timer = e.boss ? .75 : .55; } }
      else if (e.mode === 'rush') { e.timer -= dt; const k = e.boss ? 6 : 4.6; vx = Math.cos(e.dir) * v * k; vy = Math.sin(e.dir) * v * k; if (e.timer <= 0) e.mode = ''; }
      else {
        vx = dx / d * v; vy = dy / d * v; const ai = e.def.ai;
        if (ai === 'weave') { const side = Math.sin(e.wob) * v * .9; vx -= dy / d * side; vy += dx / d * side; }
        if (ai === 'slide') { e.gx = (e.gx || 0) + (vx * 1.5 - (e.gx || 0)) * dt * .9; e.gy = (e.gy || 0) + (vy * 1.5 - (e.gy || 0)) * dt * .9; vx = e.gx; vy = e.gy; }
        if (ai === 'shoot') { if (d < 230) { vx *= d < 160 ? -.6 : 0; vy *= d < 160 ? -.6 : 0; } if (e.clock <= 0 && d < 380) { e.clock = 3.2; this.foeShot(e, a); } }
        if (ai === 'charge' && e.clock <= 0 && d < 260) { e.clock = 4; e.mode = 'wind'; e.timer = .55; e.dir = a; }
        if (e.boss && e.clock <= 0) this.bossAct(e, a);
      }
      // Personal space keeps a horde readable.
      const cell = this.grid.get(Math.floor(e.x / CELL) * 73856093 ^ Math.floor(e.y / CELL) * 19349663);
      if (cell && !e.boss) for (let i = 0, n = 0; i < cell.length && n < 5; i++) { const o = cell[(i + e.id) % cell.length]; if (o === e) continue; const ox = e.x - o.x, oy = e.y - o.y, q = ox * ox + oy * oy, min = (e.r + o.r) * .85; if (q < min * min && q > .01) { const l = Math.sqrt(q), f = (min - l) * 5; vx += ox / l * f; vy += oy / l * f; n++; } }
      e.x += (vx + e.kx) * dt; e.y += (vy + e.ky) * dt; const drag = Math.exp(-dt * 7); e.kx *= drag; e.ky *= drag; e.face = dx < 0 ? -1 : 1;
      if (d < e.r * .8 + this.radius && !(e.stun > 0)) this.hitPlayer(e.dmg, e.def.ail, e);
    }
  }
  moveShots(dt) {
    const p = this.p;
    for (const b of this.shots) {
      b.life -= dt; b.age += dt; b.rot += dt * 7;
      if (b.kind === 'roll') { if (b.age > .5) { const d = Math.hypot(p.x - b.x, p.y - b.y) || 1, v = 460 * this.s.proj; b.vx += ((p.x - b.x) / d * v - b.vx) * Math.min(1, dt * 5); b.vy += ((p.y - b.y) / d * v - b.vy) * Math.min(1, dt * 5); if (d < 26) b.life = 0; } }
      if (b.kind === 'plunger') { const e = this.closest(b.x, b.y, 1, 300, b.hit)[0]; if (e) { const d = Math.hypot(e.x - b.x, e.y - b.y) || 1, v = 370 * this.s.proj, k = Math.min(1, dt * 7); b.vx += ((e.x - b.x) / d * v - b.vx) * k; b.vy += ((e.y - b.y) / d * v - b.vy) * k; } }
      b.x += b.vx * dt; b.y += b.vy * dt;
      this.near(b.x, b.y, b.r, e => {
        if (b.life <= 0 || (b.hit.get(e.id) ?? -1) > this.t) return;
        b.hit.set(e.id, b.kind === 'roll' ? this.t + .45 : Infinity);
        this.hurt(e, b.dmg, { x: b.x - b.vx, y: b.y - b.vy, k: b.kind === 'boulder' ? 210 : 95, w: b.st.w, st: b.st });
        if (b.kind === 'plunger' && b.evo) this.splash(b.x, b.y, 52 * b.st.area, b.dmg * .6, { w: b.st.w, st: b.st, k: 120 });
        if (b.kind === 'boulder') { const next = this.closest(b.x, b.y, 1, 260, b.hit)[0], v = Math.hypot(b.vx, b.vy), a = next ? Math.atan2(next.y - b.y, next.x - b.x) : this.rng() * TAU; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; }
        if (--b.pierce <= 0) b.life = 0;
      });
    }
    this.shots = this.shots.filter(b => b.life > 0);
    for (const b of this.foeShots) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < (b.r + this.radius * .8) ** 2) { this.hitPlayer(b.dmg, b.ail); b.life = 0; } }
    this.foeShots = this.foeShots.filter(b => b.life > 0);
  }
  moveZones(dt) {
    const p = this.p;
    for (const z of this.zones) {
      z.life -= dt;
      if (z.fuse) { if (z.life <= 0) { this.waves.push({ x: z.x, y: z.y, r: z.r, life: .3, max: .3, kind: 'boom' }); if (Math.hypot(p.x - z.x, p.y - z.y) < z.r) this.hitPlayer(z.dmg); } continue; }
      if (z.pull) this.near(z.x, z.y, z.r, e => { if (e.boss) return; const d = Math.hypot(z.x - e.x, z.y - e.y); if (d > 8) { e.x += (z.x - e.x) / d * z.pull * dt; e.y += (z.y - e.y) / d * z.pull * dt; } });
      z.tick -= dt; if (z.tick <= 0) { z.tick = z.every; this.near(z.x, z.y, z.r, e => this.hurt(e, z.dmg, { w: z.w, st: z.st })); }
    }
    this.zones = this.zones.filter(z => z.life > 0);
    for (const m of this.mines) { m.life -= dt; m.arm -= dt; if (m.arm > 0) continue; let hit = false; this.near(m.x, m.y, 16, () => { hit = true; }); if (hit || m.life <= 0) { m.life = 0; this.splash(m.x, m.y, 62 * m.st.area, m.st.dmg, { w: m.w, st: m.st, k: 170, kind: 'pop' }); } }
    this.mines = this.mines.filter(m => m.life > 0).slice(-70);
    const due = this.blasts.filter(b => b.at <= this.t); if (due.length) { this.blasts = this.blasts.filter(b => b.at > this.t); for (const b of due.slice(0, 12)) this.splash(b.x, b.y, b.r, b.dmg, { w: b.w, st: b.st, k: 160 }); }
    for (const list of [this.waves, this.bolts]) for (const w of list) w.life -= dt;
    this.waves = this.waves.filter(w => w.life > 0).slice(-40); this.bolts = this.bolts.filter(w => w.life > 0);
  }
  collect(dt) {
    const p = this.p, reach = 78 * this.s.magnet;
    for (const d of this.drops) {
      const dx = p.x - d.x, dy = p.y - d.y, l = Math.hypot(dx, dy) || 1;
      if (d.kind !== 'deal' && (d.pull || l < reach)) { d.pull = (d.pull || 160) + dt * 900; const step = Math.min(l, d.pull * dt); d.x += dx / l * step; d.y += dy / l * step; }
      if (Math.hypot(p.x - d.x, p.y - d.y) < this.radius + (d.kind === 'deal' ? 22 : 8)) { d.gone = true; this.take(d); }
    }
    this.drops = this.drops.filter(d => !d.gone);
    // Old, distant gems merge into one big one so nothing earned is lost.
    const gems = this.drops.filter(d => d.kind === 'gem' && !d.pull);
    if (gems.length > MAX_GEMS) { const [a, ...rest] = gems.slice(0, 40); for (const g of rest) { a.value += g.value; g.gone = true; } [a.x, a.y] = this.rim(undefined, 300); this.drops = this.drops.filter(d => !d.gone); }
  }
  take(d) {
    this.events.push({ e: 'take', kind: d.kind, x: d.x, y: d.y });
    if (d.kind === 'gem') { this.xp += d.value * this.s.xp; while (this.xp >= xpNeeded(this.level)) { this.xp -= xpNeeded(this.level); this.level++; this.queue.push('level'); this.events.push({ e: 'level' }); } }
    if (d.kind === 'coin') this.coins += d.value * this.s.gold;
    if (d.kind === 'food') this.heal(25);
    if (d.kind === 'chest' || d.kind === 'deal') this.queue.push(d.kind);
    if (d.kind === 'boost') {
      const b = d.boost; this.events.push({ e: 'boost', def: b });
      if (!b.now) this.addEffect(b, false);
      if (b.now === 'vacuum') for (const o of this.drops) if (o.kind !== 'deal') o.pull = 500;
      if (b.now === 'flush') this.splash(this.p.x, this.p.y, 420, 60 * this.might * (1 + this.t / 180), { k: 300 });
      if (b.now === 'freeze') this.near(this.p.x, this.p.y, 480, e => { e.stun = e.boss ? 1 : 4; });
    }
  }
  /** Coins banked when a run ends. */
  payout() { return Math.round(this.coins + this.kills * .04 * this.s.gold + Math.floor(this.t / 60) * 4 + (this.won ? 150 : 0)); }
}
export { RUN_LENGTH };
