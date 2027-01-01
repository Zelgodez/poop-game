// Butt Survivors rules. No DOM and no drawing: run-view.mjs reads this state, run.mjs
// feeds it input, and tests/run.test.mjs plays whole runs headlessly.
import { TASKS, task } from './run-tasks.mjs';
import * as ledger from './run-ledger.mjs';
import { STYLES, BASE, BUTTS, WEAPONS, PASSIVES, DEALS, BOOSTS, AILMENTS, ENEMIES, BOSSES, BOSS_SLOTS, LATE_SLOT, GOBLIN, STAGES, FOE_TIMES, GROUND, FLYERS, FIREPROOF, PERMS, COMBOS, EVENTS, SLOTS, PATCH_CELL, patchIn, RUN_LENGTH, heatMods, slotsOf, lengthOf, byId } from './run-data.mjs';
import { newTally, stepPowers, useSuper, secretReward, rivals, setupRush, stepRush, RUSH_LENGTH } from './run-powers.mjs';
import { RIVALS } from './run-lore.mjs';
import { PERKS, FANCY, ownBoss, perkOptions, openOvertime, stepOvertime, stepMeal, monsterAct, monsterDown, soak } from './run-monsters.mjs';
import { stepRules, leaves, redeem } from './run-rules.mjs';
import { bedside, stamped } from './run-commodus.mjs';
import { dressBoss, lateness, arrive, brace, stepBoss, swallow, fallen, decoys, copies } from './run-boss.mjs';
import { turn, hangOn, snapOff, lay, scar } from './run-fight.mjs';
import { homeOf, weakOf } from './run-homes.mjs';
import { MOVES, ARMS, serve, shell, echo } from './run-more.mjs';
import { slain, partsOf, ALL } from './run-secrets.mjs';
ALL.bosses = BOSSES;
// What each floor patch does to your speed and grip, and which ones slow enemies down.
const GUST = 84;

const TAU = Math.PI * 2, CELL = 90, MAX_ENEMIES = 260, MAX_GEMS = 320;
const FLOORS = { cd: .35, taken: 0, speed: .45, area: .4, proj: .3, size: .5, hp: 20, dash: .3, spawn: .4, knock: 0, might: .2, foeSpeed: .5, foeHp: .4, dur: .3, magnet: .3, mend: .3, crit: 0, gold: .1, xp: .1, luck: .2 };
export const ELITES = [
  { name: 'Swift', hp: 6, speed: 1.35 }, { name: 'Massive', hp: 13, speed: .8 },
  { name: 'Volatile', hp: 7, speed: 1, volatile: true }, { name: 'Festering', hp: 7, speed: 1, heals: true },
];
export const xpNeeded = level => Math.round(level * 5 + Math.max(0, level - 12) * 7 + Math.max(0, level - 28) * 14 + Math.max(0, level - 42) * 45);

/** The six that make a boss shout. */
const NEW_MOVES = ['sweep', 'sprinkler', 'blow', 'spills', 'cage', 'chase'];
/** How much of its old health a beaten boss comes back with: 28%, growing to half between 15:00 and 30:00. */
export const littler = (minute, endless) => .28 + (endless ? Math.max(0, Math.min(1, (minute - 15) / 15)) * .22 : 0);
/** How long a run stays empty at the start, in seconds. */
export const CALM = 3.5;
export class Run {
  constructor({ butt = 'classic', stage = 'lab', heat = 0, perms = {}, rng = Math.random, mode = '', twist = null, wild = false, small = false, shut = [] } = {}) {
    this.rng = rng; this.butt = byId(BUTTS, butt) || BUTTS[0]; this.stage = byId(STAGES, stage) || STAGES[0]; this.heat = heat; this.perms = perms; this.mode = mode; this.twist = twist; this.wild = wild; this.small = small; this.darkUntil = 0;
    // Extras, see run-powers.mjs.
    this.ents = []; this.props = []; this.plans = []; this.job = null; this.jobAt = 48; this.propClock = 9; this.charge = 0; this.sup = null; this.tally = newTally(); this.killer = null; this.snacks = 0;
    this.t = 0; this.level = 1; this.xp = 0; this.kills = 0; this.coins = 0; this.over = false; this.won = false; this.endless = false;
    this.p = { x: 0, y: 0, vx: 0, vy: 0, hp: 100, fx: 1, fy: 0, hurt: 0, dash: 0, dashCd: 0, moving: false, air: 0, hop: 0, rush: 0, turn: 0, clock: 0, calm: 0, far: 0, walked: 0, lunge: 0, high: 0, walkedAll: 0, pole: 1, pump: 0, pumped: 0, ghosted: 0, dashes: 0, shell: 0 }; this.home = homeOf(this.butt, this.stage); this.weak = weakOf(this.butt, this.stage); this.p.shell = this.style.shell?.hits || 0; this.past = [];
    this.beaten = []; this.rematchAt = Infinity; this.met = 0; this.beating = 0; this.kickAt = 0;
    this.weapons = []; this.passives = []; this.deals = []; this.perks = {}; this.giants = []; this.effects = []; this.banned = new Set(); this.shut = new Set(shut);
    this.enemies = []; this.shots = []; this.foeShots = []; this.zones = []; this.mines = []; this.drops = []; this.blasts = []; this.bolts = []; this.waves = []; this.scars = [];
    this.events = []; this.queue = []; this.pending = null; this.grid = new Map(); this.nextId = 1; this.viewR = 560; this.dealt = {};
    this.combos = []; this.bossKills = 0; this.goblins = 0; this.cleanTime = 0; this.wind = null; this.eruptClock = 25; this.windClock = 14; this.eventAt = 130; this.goblinAt = 95 + rng() * 60;
    this.foes = this.stage.foes.map((id, i) => ({ def: byId(ENEMIES, id), from: (this.stage.times || FOE_TIMES)[i] })); this.sched = mode === 'rush' ? BOSS_SLOTS : slotsOf(this.stage); this.length = this.sched === BOSS_SLOTS ? RUN_LENGTH : lengthOf(this.stage); this.ward = 0;
    this.spawnClock = 0; this.eliteAt = 60; this.dealAt = 75; this.hordeAt = 100; this.bossIndex = 0; this.leechCount = 0; this.spin = 0;
    this.rerolls = 2 + (perms.reroll || 0); this.banishes = 2 + (perms.pass || 0); this.dealRolls = perms.bulk || 0; this.reserve = perms.reserve || 0; this.revivesUsed = 0; this.damageTaken = 0;
    this.recalc(); this.p.hp = this.s.hp; this.addWeapon(this.butt.weapon); if (mode === 'rush') setupRush(this); this.home?.start?.(this);
  }

  // ---- Stats -------------------------------------------------------------
  recalc() {
    const s = { ...BASE }, add = (mods, n = 1) => { for (const k in mods) s[k] += mods[k] * n; };
    add(this.butt.mods); if (this.butt.move === 'refit') add(partsOf(this)); add(this.stage.mods); if (this.home?.mods) add(this.home.mods); add(heatMods(this.heat)); if (this.twist) add(this.twist.mods); if (this.snacks) add({ hp: this.style.snack, size: .014 }, this.snacks);
    for (const p of PERMS) add(p.mods, this.perms[p.id] || 0); if (this.perms.trophies) add({ might: .02 }, this.perms.trophies);
    for (const p of this.passives) add(byId(PASSIVES, p.id).mods, p.level);
    for (const id of this.deals) add(byId(DEALS, id).mods);
    for (const id in this.perks) add(byId(PERKS, id).mods, this.perks[id]);
    for (const c of this.combos) add(c.mods);
    for (const e of this.effects) add(e.def.mods);
    for (const k in FLOORS) s[k] = Math.max(FLOORS[k], s[k]);
    s.dodge = Math.min(.6, s.dodge); s.stun = Math.min(.4, s.stun); s.boom = Math.min(.6, s.boom);
    if (this.s && s.hp > this.s.hp) this.p.hp += s.hp - this.s.hp;
    this.s = s; this.p.hp = Math.min(this.p.hp, s.hp);
  }
  has(flag) { return this.effects.some(e => e.def.flag === flag); }
  get style() { return STYLES[this.butt.move]; }
  get radius() { return 24 * this.s.size; }
  get might() { return this.s.might + this.p.pump * .25 + (this.p.hp < this.s.hp * .4 ? this.s.rage : 0); }
  addEffect(def, bad) {
    if (bad && this.butt.proof?.ails?.includes(def.id)) return false; if (bad && this.weak?.ail === def.id) def = { ...def, time: def.time * 2 }; if (def.time && bad !== null && (bad ? this.s.ails : this.s.buffs) !== 1) def = { ...def, time: def.time * (bad ? this.s.ails : this.s.buffs) };
    // Puddles pass a shortened copy every frame, so match by name: an effect never stacks with itself.
    const old = this.effects.find(e => e.def.id === def.id && e.def.name === def.name);
    if (old) { old.left = Math.max(old.left, def.time); return; }
    this.effects.push({ def, left: def.time, bad });
    this.recalc();
  }
  /** Switch on any combo whose two weapons are both owned. */
  findCombos() {
    for (const c of COMBOS) if (!this.combos.includes(c) && c.needs.every(id => this.weapons.some(w => w.id === id))) { this.combos.push(c); this.events.push({ e: 'combo', def: c }); }
    this.recalc();
  }
  /** Final numbers for an owned weapon after level, evolution and stats. */
  stat(w) {
    const def = byId(WEAPONS, w.id), a = { dmg: def.dmg, cd: def.cd, n: def.n, area: def.area, pierce: def.pierce, stun: def.stun || 0 };
    if (w.evo) Object.assign(a, def.evo); else for (let i = 0; i < w.level - 1; i++) for (const k in def.up[i]) a[k] += def.up[i][k];
    const s = this.s;
    return { ...a, dmg: a.dmg * this.might, cd: Math.max(.08, a.cd * s.cd), n: a.n + Math.floor(s.amount + 1e-6), area: a.area * s.area, pierce: a.pierce + Math.floor(s.pierce + 1e-6), w, extra: a };
  }

  // ---- Progress ----------------------------------------------------------
  addWeapon(id) { const w = this.weapons.find(w => w.id === id); if (w) w.level = Math.min(8, w.level + 1); else { this.weapons.push({ id, level: 1, evo: false, clock: .2, angle: 0 }); ledger.gained(this, id); } this.findCombos(); }
  addPassive(id) { const p = this.passives.find(p => p.id === id); if (p) p.level = Math.min(5, p.level + 1); else this.passives.push({ id, level: 1 }); this.recalc(); }
  canEvolve(w) { return !w.evo && w.level >= 8 && this.passives.some(p => p.id === byId(WEAPONS, w.id).with); }
  pool() {
    const out = [], push = (kind, list, own, max) => {
      for (const d of list) {
        if (this.banned.has(d.id + kind) || (kind === 'weapon' && this.shut?.has(d.id) && !own.some(o => o.id === d.id))) continue; // not found yet, see run-arms.mjs
        const have = own.find(o => o.id === d.id);
        if (have ? have.level < max && !have.evo : own.length < SLOTS) out.push({ kind, id: d.id, level: have ? have.level + 1 : 1, weight: have ? 1.7 : 1 });
      }
    };
    push('weapon', WEAPONS, this.weapons, 8); push('passive', PASSIVES, this.passives, 5);
    // A passive that would complete an evolution shows up more often.
    for (const o of out) if (o.kind === 'passive' && this.weapons.some(w => byId(WEAPONS, w.id).with === o.id)) o.weight *= 4;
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
    // Nothing left to level up: small upgrades that never run out, plus a snack when you look like you need one.
    if (out.length < 3) { out.push(...perkOptions(this, 3 - out.length)); if (this.p.hp < this.s.hp * .6) out.push({ kind: 'heal', id: 'heal' }); }
    return out.slice(0, 4);
  }
  open(type) {
    if (type === 'level') this.pending = { type, options: this.levelOptions() };
    if (type === 'deal') { const left = DEALS.filter(d => !this.deals.includes(d.id)); this.pending = { type, options: this.sample(left, 3).map(d => ({ kind: 'deal', id: d.id })) }; if (!left.length) this.pending = null; }
    if (type === 'chest') this.pending = { type, results: this.openChest() };
    if (type === 'jackpot') this.pending = { type: 'chest', jackpot: true, results: this.openChest(5) };
    if (type === 'win' || type === 'legend') this.pending = { type };
  }
  /** Apply one level-up, deal or reward option. */
  apply(o) {
    if (o.kind === 'weapon') this.addWeapon(o.id);
    if (o.kind === 'passive') this.addPassive(o.id);
    if (o.kind === 'deal') { this.deals.push(o.id); this.recalc(); }
    if (o.kind === 'over') { this.perks[o.id] = (this.perks[o.id] || 0) + 1; this.recalc(); }
    if (o.kind === 'heal') this.tally.fed = true, this.heal(Math.max(40, this.s.hp * .3));
    if (o.kind === 'coins') this.coins += Math.round(8 * this.s.gold);
  }
  choose(i) { const o = this.pending?.options?.[i]; if (!o) return; this.apply(o); this.close(); }
  skip() { if (this.pending?.type === 'level') this.coins += Math.round(5 * this.s.gold); this.close(); }
  close() { this.pending = null; this.p.hurt = Math.max(this.p.hurt, .6); }
  /** A fresh set of deals, if you paid for one. */
  reshuffle() { if (this.pending?.type !== 'deal' || this.dealRolls < 1) return; this.dealRolls--; this.open('deal'); }
  reroll() { if (this.pending?.type !== 'level' || this.rerolls < 1) return; this.rerolls--; this.open('level'); }
  banish(i) { const o = this.pending?.options?.[i]; if (!o || this.banishes < 1 || !['weapon', 'passive'].includes(o.kind)) return; this.banishes--; this.banned.add(o.id + o.kind); this.pending.options = this.levelOptions(); }
  openChest(least = 1) {
    const results = [], w = this.weapons.find(w => this.canEvolve(w));
    if (w) { w.evo = true; ledger.evolved(this, w.id); results.push({ kind: 'evo', id: w.id }); this.events.push({ e: 'evolve' }); }
    const r = this.rng(); let n = r < .05 * this.s.luck ? 5 : r < .25 * this.s.luck ? 3 : 1;
    n = Math.max(n, least); while (results.length < n) {
      const own = this.pool().filter(o => o.level > 1), o = this.sample(own, 1)[0] || perkOptions(this, 1)[0];
      this.apply(o); results.push(o);
    }
    this.coins += Math.round(5 * this.s.gold); return results;
  }
  continueEndless() { this.endless = true; this.rush = null; if (this.mode === 'rush') { this.bossIndex = this.sched.length; this.eliteAt = this.hordeAt = this.eventAt = this.goblinAt = this.t + 30; } this.pending = null; if (!this.ot) openOvertime(this); }

  // ---- Combat ------------------------------------------------------------
  near(x, y, r, fn) {
    const x0 = Math.floor((x - r - 40) / CELL), x1 = Math.floor((x + r + 40) / CELL), y0 = Math.floor((y - r - 40) / CELL), y1 = Math.floor((y + r + 40) / CELL);
    for (const e of this.giants) if (!e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 < (r + e.r) ** 2) fn(e); // too big for one cell
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const cell = this.grid.get(i * 73856093 ^ j * 19349663); if (cell) for (const e of cell) if (!e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 < (r + e.r) ** 2) fn(e); }
  }
  /** Closest living enemies to a point, nearest first. */
  closest(x, y, n, range, skip) {
    const found = []; this.near(x, y, range, e => { if (!skip?.has(e.id) && !e.ghosted && !(e.charm > this.t)) found.push([(e.x - x) ** 2 + (e.y - y) ** 2, e]); });
    return found.sort((a, b) => a[0] - b[0]).slice(0, n).map(f => f[1]);
  }
  hurt(e, dmg, { x = this.p.x, y = this.p.y, k = 0, w = null, st = null, plain = false, src = w?.id || this.src || 'foe' } = {}) {
    if (e.dead || e.ghosted || e.scene || e.shield > this.t || e.charm > this.t) return;
    if (e.boss && st?.bossK) dmg *= st.bossK; const s = this.s, crit = !plain && this.rng() < s.crit; if (crit) dmg *= s.critDmg;
    if (e.boss && src === 'slots') { if (!(e.slotEnd > this.t)) { e.slotEnd = this.t + 1; e.slotted = 0; } dmg = Math.min(dmg, Math.max(0, e.max * .02 - e.slotted)); e.slotted += dmg; }
    if (e.monster) dmg = soak(this, e, dmg); else if (e.phase) dmg = brace(this, e, dmg);
    const tl = this.tally, mark = tl.by[src] ||= { k: 0, d: 0 }, real = Math.min(dmg, Math.max(0, e.hp)); mark.d += real; tl.dealt += real; ledger.landed(this, e, real, mark, w); if (crit) tl.crits++; if (dmg > tl.big) tl.big = dmg;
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
    if (e.hp <= 0) this.kill(e, src);
  }
  splash(x, y, r, dmg, opt = {}) { this.near(x, y, r, e => this.hurt(e, dmg, { x, y, ...opt })); this.waves.push({ x, y, r, life: .3, max: .3, kind: opt.kind || 'boom' }); }
  /** src is what did it: a weapon's id or one of SOURCES in run-stats.mjs. */
  kill(e, src = this.src || 'foe') {
    if (e.dead) return; if (e.holder) { snapOff(this, e); return; } { const row = this.tally.by[src] ||= { k: 0, d: 0 }; row.k++; ledger.felled(this, src, row); if (e.boss && !e.mini && !e.decoy) ledger.beaten(this, e, src); } if (!e.def.side) this.tally.kinds[e.def.id] = (this.tally.kinds[e.def.id] || 0) + 1; if (this.charge < 1) this.charge += .0004;
    if (e.decoy) { e.dead = true; this.waves.push({ x: e.x, y: e.y, r: 70, life: .3, max: .3, kind: 'blink' }); this.events.push({ e: 'decoy', x: e.x, y: e.y }); return; }
    e.dead = true; this.kills++; slain(this, e, src); if (this.butt.move === 'pump') { this.p.pump = Math.min(1, this.p.pump + (e.boss ? .5 : .035)); this.p.pumped = this.t; } if (!e.boss) swallow(this, e); this.events.push({ e: 'kill', x: e.x, y: e.y, color: e.def.color, r: e.r });
    if (this.s.leech > 0 && ++this.leechCount >= 10) { this.leechCount = 0; const had = this.tally.healed; this.heal(this.s.leech); this.tally.leeched += this.tally.healed - had; }
    if (e.def.ai === 'split' && !e.child && !e.boss && !e.def.side) for (let i = 0; i < 2; i++) this.spawn(e.def, e.x + (i ? 14 : -14), e.y, { child: true });
    if (e.elite?.volatile) this.zones.push({ x: e.x, y: e.y, r: 95, life: .9, fuse: true, dmg: e.dmg * 1.5, kind: 'fuse' });
    if (this.rng() < this.s.boom) this.blasts.push({ src: 'boom', x: e.x, y: e.y, r: 75, dmg: 22 * this.might, at: this.t + .08 });
    const drop = (kind, extra) => this.drops.push({ kind, x: e.x + (this.rng() - .5) * 26, y: e.y + (this.rng() - .5) * 26, ...extra });
    if (e.monster) return monsterDown(this, e);
    if (e.def.ai === 'flee') { this.goblins++; for (let i = 0; i < 12; i++) drop('coin', { value: 2 }); drop('boost', { boost: BOOSTS[Math.floor(this.rng() * BOOSTS.length)] }); this.events.push({ e: 'banner', text: 'Golden Roach caught!' }); return; }
    if (e.mini) {
      this.rematchAt = this.t + 45; for (let i = 0; i < 6; i++) drop('coin', { value: 2 }); drop('gem', { value: Math.round(e.slot.xp * .35) }); drop('food', { x: e.x + 30, y: e.y }); drop('boost', { x: e.x - 30, y: e.y, boost: BOOSTS[Math.floor(this.rng() * BOOSTS.length)] });
      this.events.push({ e: 'banner', text: `Little ${e.def.name.replace(/^The /, '')} beaten again` }); return;
    }
    if (e.secret) { const how = fallen(this, e); this.events.push({ e: 'corpse', def: e.def, how }); this.bossKills++; for (let i = 0; i < 20; i++) drop('coin', { value: 4 }); drop('gem', { value: e.slot.xp }); secretReward(this, e); return; }
    if (this.rush && e.boss) { this.rush.done++; this.rush.next = this.t + 6; }
    if (e.boss) {
      if (!this.beaten.some(b => b.def === e.def)) this.beaten.push({ def: e.def }); for (const b of this.beaten) b.slot = e.slot; this.rematchAt = this.t + 45; this.breather = this.t + 14;
      this.bossKills++; for (let i = 0; i < 14; i++) drop('coin', { value: 4 }); drop('gem', { value: e.slot.xp }); if (!e.foe) drop('chest', { x: e.x - 55, y: e.y }); drop('food', { x: e.x + 55, y: e.y }); if (e.def.reward) drop(e.def.reward, { x: e.x, y: e.y + 72 });
      this.events.push({ e: 'bossdown', name: e.def.name, last: e.def.last, def: e.def, clean: e.since === this.damageTaken, how: fallen(this, e) });
      if (e.final && !this.won) { this.won = true; ledger.victory(this); this.tally.cleanWin = !this.damageTaken; this.tally.win = { fed: this.tally.fed, hurt: this.tally.hurtBy[e.def.id] || 0 }; this.safe = this.t + 2.1; task(this, 1.9, 'queue', { what: 'win' }); } // time to watch it go
      return;
    }
    leaves(this, e); this.home?.kill?.(this, e); drop('gem', { value: e.child ? 1 : e.def.xp * (e.elite ? e.elite.lite ? 2 : 6 : 1) });
    if (e.elite && !e.elite.lite) { drop('chest'); drop('coin', { value: 5 }); return; }
    const r = this.rng(), l = this.s.luck;
    if (r < .009 * l) drop('boost', { boost: BOOSTS[Math.floor(this.rng() * BOOSTS.length)] });
    else if (r < .017 * l) drop('food'); else if (r < .045 * l) drop('coin', { value: 1 });
  }
  heal(n) { n *= n > 0 ? this.s.mend : 1; this.tally.healed += Math.max(0, Math.min(this.s.hp - this.p.hp, n)); this.p.hp = Math.min(this.s.hp, this.p.hp + n); }
  hitPlayer(dmg, ail, from, cause = from?.owner || from?.def) {
    const p = this.p; if (this.safe > this.t || p.hurt > 0 || p.dash > 0 || this.over || this.meal || (p.ghosted > 0 && from)) return;
    if (this.s.taken <= 0) return;
    if (this.ward > 0 && cause !== 'lava') { this.ward--; p.hurt = .8; this.events.push({ e: 'ward', left: this.ward }); return; }
    if (this.rng() < this.s.dodge) { p.hurt = .3; this.events.push({ e: 'dodge', x: p.x, y: p.y - 40 }); return; } const id0 = cause?.id || cause; if (cause !== 'lava' && shell(this, id0)) return;
    const n = Math.max(1, (dmg * (1 + this.t / 60 * .05) - this.s.armor)) * this.s.taken * (this.ease ?? 1) * (this.home?.harm?.(this, id0) ?? 1) * (this.weak?.harm?.[id0] ?? 1);
    p.hp -= n; p.hurt = .5 * this.s.grace; this.damageTaken += n; this.killer = cause; { const h = this.tally.hurtBy, id = cause?.id || cause || 'other'; h[id] = (h[id] || 0) + n; } if (this.stage.floaty) this.near(p.x, p.y, 110, e => { if (e.boss) return; const l = Math.hypot(e.x - p.x, e.y - p.y) || 1; e.kx += (e.x - p.x) / l * 420; e.ky += (e.y - p.y) / l * 420; }); this.tally.hits++; this.tally.lastHit = this.t; this.tally.cleanDash = 0; if (cause === 'lava') this.tally.lava++; this.events.push({ e: 'ouch', n: Math.round(n), by: cause });
    this.beating += n / this.s.hp; if (this.beating > .4 && p.hp > 0 && p.hp < this.s.hp * .35 && this.t > this.kickAt) { this.kickAt = this.t + 25; this.events.push({ e: 'kicked' }); }
    if (from && this.s.thorns) this.hurt(from, this.s.thorns * this.might, { k: 200, src: 'thorns' });
    if (ail && p.hp > 0 && this.rng() < .4) { const def = byId(AILMENTS, ail); if (this.addEffect(def, true) !== false) { this.tally.ails++; this.events.push({ e: 'ail', def }); } }
    if (p.hp > 0) { if (this.reserve > 0 && p.hp < this.s.hp * .25) { this.reserve--; this.drops.push({ kind: 'food', x: p.x + p.fx * 80, y: p.y + p.fy * 80 }); this.events.push({ e: 'reserve' }); } return; }
    if (this.revivesUsed < this.s.revive) { this.revivesUsed++; p.hp = this.s.hp * .5; p.hurt = 2.5; this.splash(p.x, p.y, 260, 80 * this.might, { k: 700, src: 'body' }); this.events.push({ e: 'revive' }); }
    else { p.hp = 0; this.over = true; this.events.push({ e: 'dead' }); }
  }
  shoot(st, a, speed, r, extra = {}) {
    const p = this.p; ledger.thrown(this, st.w.id);
    this.shots.push({ x: p.x, y: p.y, vx: Math.cos(a) * speed * this.s.proj, vy: Math.sin(a) * speed * this.s.proj, r: r * Math.sqrt(st.area), dmg: st.dmg, pierce: st.pierce, life: 1.9 * this.s.dur ** .5, kind: st.w.id, evo: st.w.evo, st, hit: new Map(), age: 0, rot: this.rng() * 6, ...extra });
  }
  fire(w, st) {
    if (ARMS[w.id]) return ARMS[w.id](this, w, st) !== false; const p = this.p, R = this.rng, opt = { w, st };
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
    if (w.id === 'bubble') for (let i = 0; i < st.n; i++) { const e = this.closest(p.x, p.y, 6, 360), t = e[i % (e.length || 1)]; this.shoot(st, t ? aim(t) + (R() - .5) * .7 : R() * TAU, 125 + R() * 45, 15, { life: 3.4 * this.s.dur }); }
    if (w.id === 'soda') { const foes = this.closest(p.x, p.y, 16, 380); if (!foes.length) return false; for (let i = 0; i < st.n; i++) { const e = foes[Math.floor(R() * foes.length)]; this.blasts.push({ x: e.x, y: e.y, r: 52 * st.area, dmg: st.dmg, at: this.t + .3 + i * .07, from: this.t, w, st, kind: 'soda' }); } }
    if (w.id === 'skunk') for (let i = 0; i < st.n; i++) { const a = R() * TAU, d = i ? 70 : 24, life = 6 * this.s.dur; this.zones.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: 165 * Math.sqrt(st.area), life, max: life, tick: 0, every: .28, dmg: st.dmg, st, w, a, kind: 'skunk', evo: w.evo }); }
    if (w.id === 'laser') { const foes = this.closest(p.x, p.y, st.n, 440); if (!foes.length) return false; for (let i = 0; i < st.n; i++) { const a = aim(foes[i % foes.length]) + (i >= foes.length ? (R() - .5) * 2 : 0), len = 470, wide = 8 * st.area, ex = p.x + Math.cos(a) * len, ey = p.y + Math.sin(a) * len; this.near(p.x, p.y, len, e => { const dx = e.x - p.x, dy = e.y - p.y, along = dx * Math.cos(a) + dy * Math.sin(a); if (along > 0 && along < len + e.r && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < wide + e.r) this.hurt(e, st.dmg, opt); }); this.bolts.push({ path: [{ x: p.x, y: p.y }, { x: ex, y: ey }], life: .22, laser: wide, evo: w.evo }); } }
    if (w.id === 'swarm') { if (!this.closest(p.x, p.y, 1, 420)[0]) return false; for (let i = 0; i < st.n; i++) this.shoot(st, R() * TAU, 300 + R() * 80, 6, { life: 2.6 }); }
    if (w.id === 'brush') { const e = this.closest(p.x, p.y, 1, 190 * st.area)[0]; if (!e) return false; const reach = 98 * st.area, half = w.evo ? Math.PI : 1.05; for (let i = 0; i < Math.min(st.n, 4); i++) { const a = aim(e) + i * Math.PI * (st.n > 2 ? .5 : 1); this.near(p.x, p.y, reach, q => { let d = Math.abs(aim(q) - a) % TAU; if (d > Math.PI) d = TAU - d; if (d < half) this.hurt(q, st.dmg, { ...opt, k: 230 }); }); this.waves.push({ x: p.x, y: p.y, r: reach, life: .24, max: .24, kind: 'swing', a, half }); if (w.evo) break; } }
    return true;
  }
  duck(i, n) { const a = this.spin * .7 + i / n * TAU; return { x: this.p.x + Math.cos(a) * 62, y: this.p.y + Math.sin(a) * 50 }; }
  /** Snake Coil segment positions, shared with the renderer. */
  coil(w, st = this.stat(w)) {
    return Array.from({ length: st.n }, (_, i) => { const inner = w.evo && i % 2, a = this.spin * (inner ? -2.4 : 2.2) * this.s.proj + i / st.n * TAU, r = (inner ? 48 : 74) * st.area; return { x: this.p.x + Math.cos(a) * r, y: this.p.y + Math.sin(a) * r, r: 13 * Math.sqrt(st.area), a }; });
  }

  // ---- Spawning ----------------------------------------------------------
  spawn(def, x, y, { elite = null, child = false, boss = null, final = false, mini = false } = {}) {
    if (!boss && !elite && def.ai !== 'flee' && this.enemies.length >= MAX_ENEMIES) return null;
    const m = this.t / 60, k = (1 + m * .2 + m * m * .062 + (this.endless ? Math.max(0, m - 12) ** 2 * .12 : 0) * (this.sched === BOSS_SLOTS ? 1 : .7)) * this.s.foeHp, hp = (boss ? boss.hp * (def.tough || 1) * this.s.foeHp * (this.endless ? 1 + Math.max(0, m - 11) * .5 : 1) : def.hp * k) * (elite?.hp || 1) * (child ? .35 : 1) * (mini ? littler(m, this.endless) : 1);
    const e = { id: this.nextId++, def, x, y, since: this.damageTaken, hp, max: hp, r: def.r * (elite ? 1.4 : child ? .65 : mini ? .62 : 1), mini, dmg: (boss ? boss.dmg * (def.hit || 1) * (mini ? .65 : 1) : def.dmg) * (elite ? 1.4 * (this.home?.elite || 1) : 1), speed: def.speed * (elite?.speed || 1) * (.9 + this.rng() * .2), kx: 0, ky: 0, hit: {}, flash: 0, elite, child, boss: !!boss, slot: boss, final, clock: 1 + this.rng() * 2, wob: this.rng() * TAU, move: 0, mode: '' };
    if (boss && !mini && !def.monster) dressBoss(this, e, lateness(this, boss)); if (boss && !mini) ledger.arrived(this, e); this.enemies.push(e); return e;
  }
  rim(a = this.rng() * TAU, r = this.viewR + 40) { return [this.p.x + Math.cos(a) * r, this.p.y + Math.sin(a) * r]; }
  direct(dt) {
    if (this.meal) { stepMeal(this, dt); return; }
    if (this.t < CALM) return this.hazards(dt); // a few steps to yourself first, though the room is what it is
    // Introduce each kind of enemy the moment it can first turn up.
    while (this.met < this.foes.length && this.foes[this.met].from <= this.t / 60) { const { def } = this.foes[this.met++]; if (this.foes.findIndex(f => f.def === def) === this.met - 1) this.events.push({ e: 'meet', def }); }
    const m = this.t / 60, s = this.s, open = this.foes.filter(e => e.from <= m).map(f => f.def), pick = () => { if (this.guests && this.rng() < .85) return this.guests[Math.floor(this.rng() * this.guests.length)]; const recent = open.slice(-5), d = this.rng() < .72 ? recent[Math.floor(this.rng() * recent.length)] : open[Math.floor(this.rng() * open.length)]; return d.ai === 'nest' && this.enemies.filter(e => e.def === d).length > 3 ? open[0] : d; };
    const target = Math.min(MAX_ENEMIES - 30, (this.rush ? 16 + this.rush.done * 5 : 14 + m * 15) * s.spawn * (this.monster ? .2 : 1)), few = this.enemies.length < target * .5;
    this.spawnClock += dt * (1.5 + m * .75) * s.spawn * (few ? 2.2 : 1);
    while (this.spawnClock > 1) { this.spawnClock--; if (this.enemies.length < target) this.spawn(pick(), ...this.rim(), this.fancy && this.rng() < .6 ? { elite: FANCY } : {}); }
    // The monster gets the room to itself.
    if (this.monster) for (const k of ['eliteAt', 'hordeAt', 'eventAt', 'goblinAt', 'dealAt', 'rematchAt', 'nextBoss', 'jobAt']) this[k] += dt;
    if (this.rush) this.eliteAt = this.hordeAt = this.eventAt = this.goblinAt = Infinity;
    if (this.t >= this.eliteAt) { this.eliteAt += 50; this.spawn(pick(), ...this.rim(), { elite: ELITES[Math.floor(this.rng() * ELITES.length)] }); }
    if (this.t >= this.hordeAt) { this.hordeAt += 80; const def = pick(), n = Math.round((12 + m * 2) * s.spawn); for (let i = 0; i < n; i++) this.spawn(def, ...this.rim(i / n * TAU)); this.events.push({ e: 'banner', text: `${def.name} horde!` }); }
    if (this.t >= this.dealAt && !this.drops.some(d => d.kind === 'deal')) { this.dealAt = this.t + 85; const [x, y] = this.rim(undefined, 250); this.drops.push({ kind: 'deal', x, y }); this.events.push({ e: 'banner', text: 'A suspicious stall appears' }); }
    if (this.t >= this.eventAt) { this.eventAt = this.t + 95; const def = EVENTS[Math.floor(this.rng() * EVENTS.length)]; this.addEffect(def, null); this.events.push({ e: 'event', def }); }
    if (this.t >= this.goblinAt) { this.goblinAt = this.t + 110 + this.rng() * 70; this.spawn(GOBLIN, ...this.rim(undefined, 270)).left = 15; this.events.push({ e: 'banner', text: 'A Golden Roach! Catch it!' }); }
    stepOvertime(this, dt);
    const slot = this.rush ? null : this.sched[this.bossIndex], wait = this.stage.slots && (this.t < (this.breather || 0) || this.enemies.some(e => e.boss && !e.mini && !e.dead));
    if (this.rush) stepRush(this);
    else if (slot && this.t >= slot.at && this.bossIndex === 2 && RIVALS[this.stage.id]) { this.bossIndex++; rivals(this); }
    else if (slot && this.t >= slot.at && !wait) { const def = byId(BOSSES, this.stage.bosses[this.bossIndex]), final = ++this.bossIndex === this.sched.length; arrive(this, this.spawn(def, ...(bedside(this, def) || this.rim()), { boss: slot, final })); this.events.push({ e: 'boss', name: def.name, def, final }); }
    else if (!slot && this.endless && this.t >= (this.nextBoss ??= this.t + 90)) { this.nextBoss = this.t + 100; const b = ownBoss(this); arrive(this, this.spawn(b, ...this.rim(), { boss: LATE_SLOT })); this.events.push({ e: 'boss', name: b.name, def: b }); }
    // Beaten bosses come back small and weaker, one at a time, and stay out of the way of the real ones.
    if (this.t >= this.rematchAt && !this.rush) {
      const next = this.sched[this.bossIndex], busy = this.enemies.some(e => e.boss && !e.dead) || (next && next.at - this.t < 25);
      if (busy) this.rematchAt = this.t + 10;
      else { this.rematchAt = Infinity; const list = this.beaten.length > 1 ? this.beaten.filter(b => b.def !== this.lastBack) : this.beaten, b = list[Math.floor(this.rng() * list.length)]; this.lastBack = b.def; this.spawn(b.def, ...this.rim(), { boss: b.slot, mini: true }); this.events.push({ e: 'rematch', def: b.def }); }
    }
    this.hazards(dt);
  }
  /** Floor patch under a point, if the stage has them. */
  /** The patch under a spot, or the ice that covers a whole stage. */
  floorAt(x, y) { return this.patchAt(x, y) || (this.stage.slip || this.waxed ? 'ice' : null); }
  gust() { const w = this.wind; return w ? GUST * Math.min(1, w.left, ((w.max ?? 9) - w.left) * 2) : 0; }
  patchAt(x, y) { if (!this.stage.patch) return null; const q = patchIn(this.stage, Math.floor(x / PATCH_CELL), Math.floor(y / PATCH_CELL)); return q && Math.hypot(x - q.x, (y - q.y) / .8) < q.r ? this.stage.patch : null; }
  /** A warned circle that goes off after a moment. foes: also hurts enemies. */
  warn(x, y, r, life, dmg, extra = {}) { this.zones.push({ x, y, r, life, max: life, fuse: true, dmg, kind: 'fuse', ...extra }); }
  hazards(dt) {
    const p = this.p, st = this.stage, m = this.t / 60;
    if (st.erupt && (this.eruptClock -= dt) <= 0) {
      this.eruptClock = Math.max(1.5, 4.6 - m * .3); const n = Math.min(this.monster ? 2 : 5, 1 + Math.floor(m / 4)), ail = { steam: 'soaked', sludge: 'smelly', fire: 'feverish', spark: 'dizzy' }[st.erupt];
      for (let i = 0; i < n; i++) { const a = this.rng() * TAU, d = i || this.rng() < .5 ? 60 + this.rng() * 230 : 0; this.warn(p.x + p.vx * .5 + Math.cos(a) * d, p.y + p.vy * .5 + Math.sin(a) * d, st.erupt === 'meteor' ? 72 : 56, 1.15, 11, { foes: true, ail, erupt: st.erupt }); }
    }
    if (st.wind && (this.windClock -= dt) <= 0) { this.windClock = 15 + this.rng() * 6; const a = this.rng() * TAU; this.wind = { x: Math.cos(a), y: Math.sin(a), left: 5, max: 5 }; this.events.push({ e: 'banner', text: 'Here comes the wind!' }); }
    if (this.wind && (this.wind.left -= dt) <= 0) this.wind = null;
  }
  foeShot(e, a, speed = 170, r = 8) { if (this.foeShots.length < 160) this.foeShots.push({ x: e.x, y: e.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r, life: 5, dmg: e.dmg * (e.boss ? .85 : .75), ail: e.def.ail, by: e.def, color: e.def.color }); }
  fakes(e, n) { decoys(this, e, n); }
  copies(e, n) { copies(this, e, n); }
  bossAct(e, a, move) {
    if (!move) { if (e.phase && !e.mini && turn(this, e, () => e.monster ? monsterAct(this, e, a) : this.bossAct(e, a, e.def.moves[e.move % e.def.moves.length]))) return; if (e.monster) return monsterAct(this, e, a); }
    if (move) e.move++; else move = e.def.moves[e.move++ % e.def.moves.length]; e.clock = 2.6 - Math.min(1, this.heat * .15);
    if (move === 'charge') { e.mode = 'wind'; e.timer = .7; e.dir = a; e.clock = 3; if (e.def.charging) e.say = { text: e.def.charging, left: 1.3 }; }
    if (move === 'ring') { const n = 14 + Math.min(12, e.move); for (let i = 0; i < n; i++) this.foeShot(e, i / n * TAU + e.move, 145, 10); }
    if (move === 'aimed') for (let i = -2; i <= 2; i++) this.foeShot(e, a + i * .17, 235, 9);
    if (move === 'spiral') for (let i = 0; i < 24; i++) this.foeShot(e, i * .55, 90 + i * 7, 10);
    if (move === 'summon') { const open = this.foes.filter(f => f.from <= this.t / 60).map(f => f.def).filter(d => d.ai !== 'nest'); for (let i = 0; i < (e.mini ? 3 : 7); i++) this.spawn(open[Math.floor(this.rng() * open.length)], e.x + Math.cos(i) * 70, e.y + Math.sin(i) * 70); }
    if (move === 'wall') { const gap = Math.floor(this.rng() * 9) - 4, c = Math.cos(a), q = Math.sin(a); for (let i = -7; i <= 7; i++) if (Math.abs(i - gap) > 1) { this.foeShot({ ...e, x: e.x - q * i * 34, y: e.y + c * i * 34 }, a, 150, 10); } }
    if (move === 'mines') for (let i = 0; i < 6; i++) { const b = i / 6 * TAU + this.rng(), d = i ? 50 + this.rng() * 150 : 0; this.warn(this.p.x + Math.cos(b) * d, this.p.y + Math.sin(b) * d, 62, 1.1 + i * .08, e.dmg * .9, { ail: e.def.ail, by: e.def }); }
    if (move === 'blink') { const b = this.rng() * TAU; this.waves.push({ x: e.x, y: e.y, r: 90, life: .3, max: .3, kind: 'blink' }); e.x = this.p.x + Math.cos(b) * 250; e.y = this.p.y + Math.sin(b) * 250; e.clock = 1.1; for (let i = 0; i < 10; i++) this.foeShot(e, i / 10 * TAU, 140, 9); }
    if (move === 'pull') { e.pull = 1.8; }
    // Jumps out of sight and comes down where you were standing.
    if (move === 'stomp') { e.mode = 'leap'; e.timer = e.leap = 1.05; e.from = { x: e.x, y: e.y }; e.to = { x: this.p.x + this.p.vx * .35, y: this.p.y + this.p.vy * .35 }; e.clock = 2.8; this.warn(e.to.x, e.to.y, e.monster ? 165 : 112, 1.05, e.dmg * 1.1, { ail: e.def.ail, by: e.def }); }
    if (move === 'rain') for (let i = 0; i < 9; i++) { const b = this.rng() * TAU, d = i ? 40 + this.rng() * 230 : 0; this.warn(this.p.x + Math.cos(b) * d, this.p.y + Math.sin(b) * d, 50, .95 + i * .12, e.dmg * .85, { ail: e.def.ail, by: e.def, look: e.def.rain }); }
    if (move === 'cross') { const turn = e.move % 2 * Math.PI / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const b = turn + i * Math.PI / 2, d = 70 + j * 78; this.warn(e.x + Math.cos(b) * d, e.y + Math.sin(b) * d, 46, .8 + j * .16, e.dmg * .85, { ail: e.def.ail, by: e.def }); } }
    if (e.def.shout && NEW_MOVES.includes(move)) e.say = { text: e.def.shout, left: 1.6 };
    const later = (sec, fn) => this.plans.push({ at: this.t + sec, who: e, fn: () => { if (!e.dead) fn(); } }), mark = (x, y, r, life, k, extra) => this.warn(x, y, r, life, e.dmg * k, { ail: e.def.ail, by: e.def, look: e.def.rain, ...extra });
    // A wall of marks rolls over you, row after row. The gap moves over a step at a time.
    if (move === 'sweep') { const c = Math.cos(a), q = Math.sin(a), { x, y } = this.p, way = this.rng() < .5 ? -1 : 1, gap = -way; e.clock = 3.2; for (let i = 0; i < 6; i++) for (let j = -3; j <= 3; j++) if (Math.abs(j - gap - way * Math.floor(i / 2)) > .5) mark(x + c * (i * 66 - 165) - q * j * 68, y + q * (i * 66 - 165) + c * j * 68, 36, .9 + i * .24, .8, { look: '' }); }
    // Stands still and turns, spraying two streams.
    if (move === 'sprinkler') { e.hold = this.t + 2.5; e.clock = 3.7; const way = this.rng() < .5 ? -1 : 1; for (let i = 0; i < 13; i++) later(.15 + i * .18, () => { for (const s of [0, Math.PI]) this.foeShot(e, a + 1.2 + s + way * i * .27, 175, 9); }); }
    // The opposite of pulling: blows you away, with something in the wind.
    if (move === 'blow') { e.push = 1.8; e.clock = 3; for (let i = 0; i < 3; i++) later(.4 + i * .5, () => { const b = Math.atan2(this.p.y - e.y, this.p.x - e.x); for (const s of [-.24, .24]) this.foeShot(e, b + s * (1 + i * .5), 250, 9); }); }
    // Throws things that stay behind as slippery puddles.
    if (move === 'spills') for (let i = 0; i < 6; i++) { const b = i / 5 * TAU + this.rng() * .8, d = i ? 95 + this.rng() * 85 : 0; mark(this.p.x + Math.cos(b) * d, this.p.y + Math.sin(b) * d, 50, 1 + i * .1, .7, { spill: true, ail: 'slippery' }); }
    // Fences you in, leaves one way out, then hits the middle.
    if (move === 'cage') { const { x, y } = this.p, out = Math.floor(this.rng() * 14); e.clock = 3; for (let i = 0; i < 14; i++) if ((i - out + 14) % 14 > 2) mark(x + Math.cos(i / 14 * TAU) * 158, y + Math.sin(i / 14 * TAU) * 158, 38, .95, .8, { look: '' }); mark(x, y, 108, 1.75, 1); }
    // Marks every spot you were standing on. Keep moving.
    if (move === 'chase') { e.clock = 3.4; for (let i = 0; i < 8; i++) later(i * .27, () => mark(this.p.x, this.p.y, 50, .8, .8)); }
    // Dirty diapers: they land on the marks, leave a stinking patch, and every third one gets up and walks.
    if (move === 'diapers') { e.say = { text: 'STINKY!', left: 1.8 }; for (let i = 0; i < 7; i++) { const b = i / 6 * TAU + this.rng() * .8, d = i ? 90 + this.rng() * 110 : 0; this.warn(this.p.x + Math.cos(b) * d, this.p.y + Math.sin(b) * d, 56, 1.05 + i * .13, e.dmg * .8, { ail: 'smelly', by: e.def, look: 'foe:dirtydiaper', spill: true, stink: true, hatch: i % 3 === 2 }); } }
    // A crying fit: four rings of tears, each one turned a little.
    if (move === 'tantrum') { e.say = { text: 'WAAAAAAAH!', left: 2.6 }; e.hold = this.t + 2.6; e.clock = 3.4; for (let i = 0; i < 4; i++) this.plans.push({ at: this.t + .35 + i * .6, who: e, fn: () => { if (!e.dead) { for (let j = 0; j < 12; j++) this.foeShot(e, (j + i * .5) / 12 * TAU, 150, 9); this.events.push({ e: 'cry' }); } } }); }
    // Drinks land where marked and stay as puddles: slippery for you, a spin-out for whoever drives over them.
    if (move === 'cooler') { e.say = { text: 'Have a cold one!', left: 1.8 }; for (let i = 0; i < 6; i++) { const b = i / 5 * TAU + this.rng() * .8, d = i ? 95 + this.rng() * 75 : 0; this.warn(this.p.x + Math.cos(b) * d, this.p.y + Math.sin(b) * d, 50, 1 + i * .09, e.dmg * .7, { erupt: 'cans', ail: 'slippery', spill: true, by: e.def }); } }
    // The janitor mops a wide path towards you and wipes up whatever you left on the floor.
    if (move === 'mop') {
      e.clock = 2.9; const c = Math.cos(a), q = Math.sin(a); for (let i = 1; i <= 5; i++) for (let j = -1; j <= 1; j++) this.warn(e.x + c * i * 78 - q * j * i * 24, e.y + q * i * 78 + c * j * i * 24, 46, .75 + i * .13, e.dmg * .8, { erupt: 'suds', ail: 'slippery', by: e.def });
      for (const z of this.zones) if (!z.fuse && z.kind !== 'skunk' && Math.hypot(z.x - e.x, z.y - e.y) < 330) z.life = Math.min(z.life, .25);
      if (e.def.lines) e.say = { text: e.def.lines[(e.move >> 1) % e.def.lines.length], left: 2.2 };
    }
  }

  /** This butt's way of moving: returns the direction and speed for this step, and does whatever its style does. */
  travel(dt, ix, iy) {
    const p = this.p, m = this.style, on = p.moving, out = { x: ix, y: iy, speed: m.speed || 1 }, ram = (dmg, r = 16) => this.near(p.x, p.y, this.radius + r, e => { if ((e.hit.ram || 0) > this.t) return; e.hit.ram = this.t + .45; this.hurt(e, dmg * this.might, { k: 280 }); });
    if (m.restless && !on) { out.x = p.fx; out.y = p.fy; p.moving = true; }
    if (m.eight && on) { const l = Math.hypot(ix, iy), a = Math.round(Math.atan2(iy, ix) / (Math.PI / 4)) * Math.PI / 4; out.x = Math.cos(a) * l; out.y = Math.sin(a) * l; }
    p.calm = on ? 0 : p.calm + dt; if (p.moving) p.clock += dt;
    if (m.still?.heal && p.calm > .5) this.heal(m.still.heal * dt);
    if (m.hop) {
      const h = m.hop, was = p.hop; if (on || was > 0) p.hop += dt / h.time;
      if (was < h.up && p.hop >= h.up) { if (h.roll) p.face = 1 + Math.floor(this.rng() * 6); this.splash(p.x, p.y, h.r * this.s.area, h.dmg * (h.roll ? p.face : 1) * this.might, { k: 150, kind: 'clap' }); this.events.push({ e: 'land', roll: h.roll && p.face }); }
      if (p.hop >= 1) p.hop = 0;
      p.air = p.hop > 0 && p.hop < h.up ? Math.sin(p.hop / h.up * Math.PI) : 0; out.speed *= p.hop < h.up ? h.boost : h.rest || .3;
      if (p.air && !on) { out.x = p.vx / (158 * this.s.speed * out.speed); out.y = p.vy / (158 * this.s.speed * out.speed); }
    }
    if (m.rush) {
      const l = Math.hypot(p.vx, p.vy) || 1, straight = on && (l < 30 || (p.vx * ix + p.vy * iy) / l / (Math.hypot(ix, iy) || 1) > .7);
      p.rush = Math.max(0, Math.min(1, p.rush + (straight ? dt / m.rush.time : -dt * 2.2))); out.speed *= 1 + (m.rush.max - 1) * p.rush; if (p.rush > .65) ram(m.rush.dmg * p.rush);
    }
    if (m.lurch) out.speed *= (.6 + .85 * Math.max(0, Math.sin(p.clock * 6.5))) * (1.12 + .5 * (1 - p.hp / this.s.hp));
    if (m.surge) { const u = p.clock % m.surge.every; p.lunge = p.moving && u < m.surge.time ? 1 : 0; out.speed *= p.lunge ? m.surge.boost : .8; if (p.lunge) ram(m.surge.dmg, 20); }
    if (m.beat && on) { const n = Math.floor(p.clock / m.beat.every); if (n !== p.beat) { p.beat = n; this.splash(p.x, p.y, m.beat.r * this.s.area, m.beat.dmg * this.might * (this.home?.beat && p.floor === 'mud' ? this.home.beat : 1), { k: m.beat.k, kind: 'clap' }); this.events.push({ e: 'land' }); } }
    if (m.bow) this.near(p.x, p.y, m.bow, e => { if (!e.boss) e.chill = Math.max(e.chill || 0, this.home?.bow || .15); });
    if (m.warp) {
      out.speed = 0; if (on && p.clock >= m.warp.every && p.dash <= 0) { p.clock = 0; const l = Math.max(.4, Math.hypot(ix, iy)), d = m.warp.far * this.s.speed * l * (this.stage.patch && this.patchAt(p.x, p.y) === 'mud' ? .7 : 1); this.waves.push({ x: p.x, y: p.y, r: 34, life: .25, max: .25, kind: 'blink' }); p.x += p.fx * d; p.y += p.fy * d; this.splash(p.x, p.y, m.warp.r * this.s.area, m.warp.dmg * this.might, { k: 120, kind: 'blink' }); }
    }
    // Things that depend on ground covered.
    const d = Math.hypot(p.vx, p.vy) * dt; if (m.spin) p.turn += d / this.radius * (p.vx < 0 ? -1 : 1);
    p.far += d; p.walked += d; p.walkedAll += d;
    if (m.sit) this.near(p.x, p.y, this.radius + 10, e => { if ((e.hit.sit || 0) > this.t) return; e.hit.sit = this.t + m.sit.every; this.hurt(e, m.sit.dmg * this.might * (1 + this.t / 240), { k: 170 }); });
    if (m.dash) { if (p.dash > 0 && !this.sup) { p.turn += dt * 11 * (p.vx < 0 ? -1 : 1); ram(m.dash.dmg * (1 + this.t / 240), 22); } else p.turn = 0; }
    if (m.trail && p.far > 30) { p.far = 0; const q = m.trail, life = 2.2 * this.s.dur; this.zones.push({ src: 'body', x: p.x, y: p.y + 14, r: q.r * Math.sqrt(this.s.area), life, max: life, tick: 0, every: .45, dmg: q.dmg * this.might, st: { extra: q.extra }, w: null, kind: 'trail', look: q.look, seed: this.rng() * 9 }); }
    if (m.coin && p.walked > m.coin) { p.walked = 0; this.drops.push({ kind: 'coin', value: 1, x: p.x - p.fx * 60, y: p.y - p.fy * 60 }); }
    MOVES[this.butt.move]?.(this, m, dt, ix, iy, out);
    return out;
  }

  // ---- Frame -------------------------------------------------------------
  update(dt, input = { x: 0, y: 0 }) {
    if (this.over || this.pending) return;
    if (this.queue.length) { this.open(this.queue.shift()); if (this.pending) return; }
    const p = this.p, s = this.s; this.t += dt; this.spin += dt; if (this.meal) input = { x: 0, y: 0 }; // everybody watches
    // Timed effects.
    let changed = false; for (const e of this.effects) { e.left -= dt; if (e.left <= 0) changed = true; }
    if (changed) { this.effects = this.effects.filter(e => e.left > 0); this.recalc(); }
    // Negative regeneration hurts but never lands the killing blow.
    if (s.regen > 0) this.heal(s.regen * dt); else if (p.hp > 1) p.hp = Math.max(1, p.hp + s.regen * dt);
    p.hurt = Math.max(0, p.hurt - dt); p.dashCd = Math.max(0, p.dashCd - dt); p.dash = Math.max(0, p.dash - dt); this.beating = Math.max(0, this.beating - dt * .07);
    // Movement.
    let ix = input.x || 0, iy = input.y || 0; const len = Math.hypot(ix, iy); if (len > 1) { ix /= len; iy /= len; }
    if (this.has('dizzy') && len > .1) { const a = Math.sin(this.t * 5) * .8, x = ix; ix = x * Math.cos(a) - iy * Math.sin(a); iy = x * Math.sin(a) + iy * Math.cos(a); }
    if (this.has('reverse')) { ix = -ix; iy = -iy; }
    p.moving = len > .1; if (p.moving) { p.fx = ix / (Math.hypot(ix, iy) || 1); p.fy = iy / (Math.hypot(ix, iy) || 1); }
    if (input.dash && p.dashCd <= 0 && !this.has('nodash')) { const roll = this.style.dash; p.dash = (roll?.time || .18) * s.reach; p.dashCd = 2.6 * s.dash; p.vx = p.fx * (roll?.v || 680); p.vy = p.fy * (roll?.v || 680); this.tally.dash++; this.tally.cleanDash++; if (this.style.poles) { p.pole = -p.pole; this.splash(p.x, p.y, 150, 13 * this.might * (1 + this.t / 240), { k: p.pole > 0 ? -260 : 420, kind: 'spark', src: 'body' }); } this.splash(p.x, p.y, 72 * s.area, 12 * this.might, { k: 260, kind: 'fart', src: 'dash' }); this.events.push({ e: 'dash' }); }
    const style = this.style, step = (this.src = 'body', this.travel(dt, ix, iy)); this.src = null; ix = step.x; iy = step.y;
    if (p.dash <= 0) { const floor = p.floor = style.fly || p.air > .35 ? null : this.floorAt(p.x, p.y), immune = this.butt.proof?.floors?.includes(floor) || this.home?.floors?.includes(floor), f = immune ? null : GROUND[floor], hold = style.grip || 14, v = 158 * s.speed * step.speed * (!f || (style.solid && !style.sit) ? 1 : style.sit ? Math.min(1, f.you + .2) : f.you), grip = 1 - Math.exp(-dt * (this.has('slip') ? 1.6 : f?.grip && !style.solid ? Math.min(f.grip, hold * (style.trail?.look === 'ice' ? 1 : .6)) : hold));
      if (floor && floor !== this.stoodOn && floor !== 'ice' && this.t > (this.floorTold || 0)) { this.floorTold = this.t + 5; this.events.push({ e: 'floor', kind: floor, free: immune || (style.solid && !style.sit && floor !== 'lava') }); } this.stoodOn = floor;
      p.vx += (ix * v - p.vx) * grip; p.vy += (iy * v - p.vy) * grip; if (floor === 'lava' && !immune) this.hitPlayer(this.butt.proof?.half?.includes('lava') ? 2.5 : 5, null, null, 'lava'); if (this.wind && !style.solid) { const w = this.gust() * (style.wind || 1) * (this.home?.wind ?? 1) * dt; p.x += this.wind.x * w; p.y += this.wind.y * w; } }
    if (this.over) return;
    if (!this.damageTaken) this.cleanTime = this.t;
    if (input.super) useSuper(this);
    p.x += p.vx * dt; p.y += p.vy * dt; if (this.meal) { p.x = this.meal.x; p.y = this.meal.y; p.vx = p.vy = 0; }

    this.home?.step?.(this, dt); if (this.style.skip && this.t > (this.pastAt || 0)) { this.pastAt = this.t + .25; this.past.push({ x: p.x, y: p.y, hp: p.hp }); if (this.past.length > 20) this.past.shift(); }
    this.direct(dt);
    this.grid.clear(); this.giants = this.enemies.filter(e => e.r > 60);
    for (const e of this.enemies) { if (e.r > 60) continue; const k = Math.floor(e.x / CELL) * 73856093 ^ Math.floor(e.y / CELL) * 19349663, c = this.grid.get(k); if (c) c.push(e); else this.grid.set(k, [e]); }
    this.moveEnemies(dt); if (this.over) return;
    // Weapons.
    for (const w of this.weapons) {
      const st = this.stat(w); w.clock -= dt * (this.glitched > this.t && !this.home?.steady ? .5 : 1) * (p.calm > .5 && this.style.still?.haste || 1); w.angle += dt * 1.9 * s.proj;
      if (w.id === 'snake') { for (const c of this.coil(w, st)) this.near(c.x, c.y, c.r, e => { if ((e.hit.snake || 0) > this.t) return; e.hit.snake = this.t + st.cd; this.hurt(e, st.dmg, { w, st, k: 90 }); }); continue; }
      if (w.clock <= 0) { const shot = this.fire(w, st) !== false; w.clock = shot ? st.cd : .12; if (shot) { ledger.fired(this, w); this.events.push({ e: 'fire', id: w.id }); echo(this, w); } }
    }
    stepPowers(this, dt, { x: ix, y: iy }); stepRules(this, dt, input); if (this.stage.patch === 'water' && this.patchAt(p.x, p.y)) this.tally.water += dt; this.moveShots(dt); this.moveZones(dt); this.collect(dt);
    ledger.tick(this, dt); this.enemies = this.enemies.filter(e => !e.dead);
  }
  moveEnemies(dt) {
    const p = this.p, s = this.s, far = this.viewR * 1.75;
    for (const e of this.enemies) {
      if (e.dead || e.scene || e.fake) continue; if (e.holder) { hangOn(this, e); e.flash -= dt; continue; }
      e.flash -= dt; e.immune = (e.immune || 0) - dt; e.clock -= dt; e.wob += dt * 5;
      if (e.burn > 0) { e.burn -= dt; this.hurt(e, e.burnDmg * dt, { plain: true, src: 'burn' }); e.flash = -1; }
      if (e.poison > 0) { e.poison -= dt; this.hurt(e, e.poisonDmg * e.stacks * dt, { plain: true, src: 'poison' }); e.flash = -1; } else e.stacks = 0;
      if (e.dead) continue;
      if (e.elite?.heals) e.hp = Math.min(e.max, e.hp + e.max * .012 * dt);
      if (e.decoy && this.t > e.decoy) { e.dead = true; continue; }
      if (e.charm) { serve(this, e, dt); continue; }
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
      if (e.phase && !e.monster && !e.mini && stepBoss(this, e, dt)) { e.face = dx < 0 ? -1 : 1; continue; }
      if (e.def.ai === 'flee' && (e.left -= dt) <= 0) { e.dead = true; continue; }
      if (d > far) {
        [e.x, e.y] = this.rim(Math.atan2(p.fy, p.fx) + (this.rng() - .5) * 2.4);
        // Bosses that charge sometimes come back at full speed. A long red lane shows where, a second ahead.
        if (e.boss && e.def.moves.includes('charge') && !e.mode && !(e.stun > 0) && !(e.nextEntry > this.t) && this.rng() < .4) { e.nextEntry = this.t + 20; e.mode = 'wind'; e.timer = 1; e.lane = this.viewR * 1.3; e.clock = 4; e.dir = Math.atan2(p.y + p.vy - e.y, p.x + p.vx - e.x); if (e.def.charging) e.say = { text: e.def.charging, left: 1.6 }; this.events.push({ e: 'entry' }); }
        continue;
      }
      let vx = 0, vy = 0, v = e.speed * s.foeSpeed * (e.chill > 0 ? .5 : 1) * (e.hype > this.t ? 1.55 : 1) * (e.swarm > this.t ? 2 : 1) * (e.formsAt > this.t ? 1 - e.forms * (e.boss ? .03 : .13) : 1), under = null; if ((this.stage.patch || this.stage.slip || this.waxed) && !e.boss && !(e.air > .3) && !FLYERS.includes(e.def.id) && (under = this.floorAt(e.x, e.y))) v *= GROUND[under].them; e.chill -= dt; if (e.hold > this.t) v = 0;
      if (under === 'lava' && !FIREPROOF.includes(e.def.id) && !((e.scald || 0) > this.t)) { e.scald = this.t + .5; this.hurt(e, e.max * (e.elite ? .02 : .04), { plain: true, src: 'floor' }); if (e.dead) continue; }
      if (e.def.trike) {
        if (e.mode === 'rush' && this.t > (e.spunAt || 0)) { const z = this.zones.find(z => z.kind === 'spill' && !z.stink && z.own !== e && Math.hypot(z.x - e.x, z.y - e.y) < z.r + 14); if (z) { z.life = 0; e.mode = ''; e.stun = 3; e.immune = 7; e.spunAt = this.t + 8; e.say = { text: 'Not the paint!', left: 2.6 }; this.waves.push({ x: e.x, y: e.y, r: 90, life: .35, max: .35, kind: 'cans' }); this.events.push({ e: 'clap' }); } }
        if (!e.lapped && !e.mode && !(e.stun > 0) && !(e.hold > this.t) && e.hp < e.max / 2) { e.lapped = true; e.mode = 'lap'; e.timer = 4; e.ring = a + Math.PI; e.say = { text: 'Victory lap!', left: 2 }; }
      }
      if (e.stun > 0) e.stun -= dt;
      // The lap closes in around you, then ends in a charge through the middle.
      else if (e.mode === 'lap') { e.timer -= dt; e.ring += dt * 2; const q = 170 + e.timer * 32, tx = p.x + Math.cos(e.ring) * q - e.x, ty = p.y + Math.sin(e.ring) * q - e.y, l = Math.hypot(tx, ty) || 1, k = Math.min(l * 6, v * 8); vx = tx / l * k; vy = ty / l * k; if (e.timer <= 0) { e.mode = 'wind'; e.timer = .7; e.dir = a; e.clock = 3; e.say = { text: e.def.charging, left: 1.3 }; } }
      else if (e.mode === 'leap') { e.timer -= dt; const q = Math.min(1, 1 - e.timer / (e.leap || 1.05)); e.x = e.from.x + (e.to.x - e.from.x) * q; e.y = e.from.y + (e.to.y - e.from.y) * q; e.air = Math.sin(q * Math.PI); e.high = e.air * 260; if (e.timer <= 0) { e.mode = ''; e.air = e.high = 0; this.events.push({ e: 'land', big: true }); } }
      else if (e.mode === 'wind') { e.timer -= dt; if (e.timer <= 0) { e.mode = 'rush'; e.timer = e.lane ? Math.min(2, e.lane / (e.rushV || v * 6)) : e.boss ? .75 : .55; e.lane = 0; } }
      else if (e.mode === 'fuse') { e.timer -= dt; if (e.timer <= 0) { this.waves.push({ x: e.x, y: e.y, r: 88, life: .3, max: .3, kind: 'boom' }); if (d < 88 + this.radius * .5) this.hitPlayer(e.dmg, null, null, e.def); this.near(e.x, e.y, 88, o => { if (o !== e) this.hurt(o, e.dmg * 2, { x: e.x, y: e.y, k: 200, plain: true }); }); if (e.def.ail === 'smelly') this.zones.push({ x: e.x, y: e.y, r: 46, life: 7, max: 7, kind: 'spill', stink: true, seed: this.rng() * 9 }); this.kill(e); if (this.over) return; continue; } }
      else if (e.mode === 'rush') { e.timer -= dt; const w = e.rushV || v * (e.boss ? 6 : 4.6); vx = Math.cos(e.dir) * w; vy = Math.sin(e.dir) * w; if (e.trail && this.t > (e.trailAt || 0)) { e.trailAt = this.t + .22; lay(this, e, e.trail, e.x, e.y + e.r * .5, e.monster ? 46 : 32, e.trail === 'fire' ? 3 : 5); } if (e.timer <= 0) { e.mode = ''; e.rushV = 0; e.trail = null; } }
      else {
        vx = dx / d * v; vy = dy / d * v; const ai = e.def.ai; if (e.def.trike) { const k = Math.min(1, dt * 1.1); e.gx = (e.gx || 0) + (vx * 1.35 - (e.gx || 0)) * k; e.gy = (e.gy || 0) + (vy * 1.35 - (e.gy || 0)) * k; vx = e.gx; vy = e.gy; }
        if (ai === 'weave') { const side = Math.sin(e.wob) * v * .9; vx -= dy / d * side; vy += dx / d * side; }
        if (ai === 'slide') { e.gx = (e.gx || 0) + (vx * 1.5 - (e.gx || 0)) * dt * .9; e.gy = (e.gy || 0) + (vy * 1.5 - (e.gy || 0)) * dt * .9; vx = e.gx; vy = e.gy; }
        if (ai === 'shoot') { if (d < 230) { vx *= d < 160 ? -.6 : 0; vy *= d < 160 ? -.6 : 0; } if (e.clock <= 0 && d < 380) { e.clock = 3.2; const n = e.def.shots || 1; for (let i = 0; i < n; i++) this.foeShot(e, a + (i - (n - 1 >> 1)) * .24); } }
        if (ai === 'charge' && e.clock <= 0 && d < 260) { e.clock = 4; e.mode = 'wind'; e.timer = .55; e.dir = a; }
        if (ai === 'hop') { const k = Math.sin(e.wob * .9); vx *= k > 0 ? 2.1 : .05; vy *= k > 0 ? 2.1 : .05; e.air = Math.max(0, k); }
        if (ai === 'circle') { const k = d > 190 ? .25 : 1, side = e.id % 2 ? 1 : -1; vx = dx / d * v * (1.1 - k * .75) - dy / d * v * k * side; vy = dy / d * v * (1.1 - k * .75) + dx / d * v * k * side; }
        if (ai === 'phase') { e.ghosted = Math.sin(e.wob * .35) > .55; if (e.ghosted) { vx *= 1.5; vy *= 1.5; } }
        if (ai === 'blink' && e.clock <= 0 && d < 420) { e.clock = 4 + this.rng(); const b = a + Math.PI + (this.rng() - .5) * 3; this.waves.push({ x: e.x, y: e.y, r: 40, life: .3, max: .3, kind: 'blink' }); e.x = p.x + Math.cos(b) * 155; e.y = p.y + Math.sin(b) * 155; e.stun = .55; vx = vy = 0; }
        if (ai === 'bomb' && d < 78) { e.mode = 'fuse'; e.timer = .85; }
        if (ai === 'heal' && e.clock <= 0) { e.clock = 2.6; this.near(e.x, e.y, 130, o => { if (!o.boss) o.hp = Math.min(o.max, o.hp + o.max * .15); }); this.waves.push({ x: e.x, y: e.y, r: 130, life: .35, max: .35, kind: 'heal' }); }
        if (ai === 'nest' && e.clock <= 0) { e.clock = 2.8; this.spawn(byId(ENEMIES, 'fly'), e.x, e.y, { child: true }); }
        if (ai === 'flee') { const turn = Math.sin(e.wob * .5) * .9; vx = -Math.cos(a + turn) * v; vy = -Math.sin(a + turn) * v; if (d > 330) { vx = -dy / d * v; vy = dx / d * v; } }
        if (e.push > 0) { e.push -= dt; vx = vy = 0; if (p.dash <= 0 && d < 430) { const k = this.style.solid ? 30 : 104; p.x += dx / d * k * dt; p.y += dy / d * k * dt; } }
        if (e.pull > 0) { e.pull -= dt; vx = vy = 0; if (p.dash <= 0 && d > 60) { p.x -= dx / d * 88 * dt; p.y -= dy / d * 88 * dt; } }
        else if (e.boss && e.clock <= 0) { this.bossAct(e, a); this.events.push({ e: 'wind', def: e.def }); e.swing = this.t; if (e.mini) e.clock *= 1.5; else if (e.phase && !e.monster) e.clock *= e.moving ? 1 : [1, 1, .95, .88, .8][e.phase] * (e.tempo || 1); }
        if (e.errand) { const ex = e.errand.x - e.x, ey = e.errand.y - e.y, l = Math.hypot(ex, ey) || 1; vx = ex / l * v * 1.5; vy = ey / l * v * 1.5; }
      }
      if (e.fear > 0) { e.fear -= dt; vx = -dx / d * v * 1.1; vy = -dy / d * v * 1.1; }
      else if (e.lost > this.t) { vx = Math.cos(e.id + this.t * .8) * v * .5; vy = Math.sin(e.id * 2 + this.t * .8) * v * .5; }
      else if (this.job?.lure && e.id % 3 === 0 && !e.boss && !e.mode && !(e.stun > 0)) { const jx = this.job.x - e.x, jy = this.job.y - e.y, l = Math.hypot(jx, jy) || 1; vx = jx / l * v; vy = jy / l * v; }
      // On a slippery floor they overshoot and slide around, like you do.
      if (under && GROUND[under].grip && under !== 'water') { const k = 1 - Math.exp(-dt * 1.8); e.sx = (e.sx ?? vx) + (vx - (e.sx ?? vx)) * k; e.sy = (e.sy ?? vy) + (vy - (e.sy ?? vy)) * k; vx = e.sx; vy = e.sy; } else e.sx = e.sy = undefined;
      // Personal space keeps a horde readable.
      const cell = this.grid.get(Math.floor(e.x / CELL) * 73856093 ^ Math.floor(e.y / CELL) * 19349663);
      if (cell && !e.boss) for (let i = 0, n = 0; i < cell.length && n < 5; i++) { const o = cell[(i + e.id) % cell.length]; if (o === e) continue; const ox = e.x - o.x, oy = e.y - o.y, q = ox * ox + oy * oy, min = (e.r + o.r) * .85; if (q < min * min && q > .01) { const l = Math.sqrt(q), f = (min - l) * 5; vx += ox / l * f; vy += oy / l * f; n++; } }
      if (this.wind && !e.boss) { const g = this.gust() * (FLYERS.includes(e.def.id) ? 1.3 : .8); vx += this.wind.x * g; vy += this.wind.y * g; }
      e.x += (vx + e.kx) * dt; e.y += (vy + e.ky) * dt; const drag = Math.exp(-dt * 7); e.kx *= drag; e.ky *= drag; e.face = (e.mode === 'wind' || e.mode === 'rush' ? Math.cos(e.dir) : e.mode === 'lap' ? vx : dx) < 0 ? -1 : 1; if (e.def.wheels) e.turn = (e.turn || 0) + (e.stun > 0 ? 0 : Math.hypot(vx, vy) * dt);
      if (d < e.r * .8 + this.radius && !(e.stun > 0) && !e.ghosted && !(e.air > .6) && !(p.air > .35) && !(e.lost > this.t)) { if (e.def.ai === 'flee') this.hurt(e, e.max * .34 + 1, { plain: true, src: 'body' }); else this.hitPlayer(e.dmg, e.def.ail, e); }
    }
  }
  moveShots(dt) {
    const p = this.p, blow = this.gust() * dt * .6;
    for (const b of this.shots) {
      b.life -= dt; b.age += dt; b.rot += dt * 7; b.step?.(this, b, dt);
      if (b.kind === 'roll') { if (b.age > .5) { const d = Math.hypot(p.x - b.x, p.y - b.y) || 1, v = 460 * this.s.proj; b.vx += ((p.x - b.x) / d * v - b.vx) * Math.min(1, dt * 5); b.vy += ((p.y - b.y) / d * v - b.vy) * Math.min(1, dt * 5); if (d < 26) b.life = 0; } }
      if (b.kind === 'plunger' || b.kind === 'swarm') { const e = this.closest(b.x, b.y, 1, 300, b.hit)[0]; if (e) { const d = Math.hypot(e.x - b.x, e.y - b.y) || 1, v = 370 * this.s.proj, k = Math.min(1, dt * 7); b.vx += ((e.x - b.x) / d * v - b.vx) * k; b.vy += ((e.y - b.y) / d * v - b.vy) * k; } }
      b.x += b.vx * dt + blow * (this.wind?.x || 0); b.y += b.vy * dt + blow * (this.wind?.y || 0);
      this.near(b.x, b.y, b.r, e => {
        if (b.life <= 0 || (b.hit.get(e.id) ?? -1) > this.t) return;
        b.hit.set(e.id, b.kind === 'roll' ? this.t + .45 : Infinity);
        if (e.def.id === 'seatguard' && (e.plates ??= 3) > 0 && (p.x - e.x) * b.vx + (p.y - e.y) * b.vy < 0) { e.plates--; e.flash = .1; b.life = 0; this.events.push({ e: 'block', x: e.x, y: e.y }); return; } // a plate takes it
        this.hurt(e, b.dmg, { x: b.x - b.vx, y: b.y - b.vy, k: b.kind === 'boulder' ? 210 : 95, w: b.st.w, st: b.st, src: b.src || b.st.w?.id });
        if (b.kind === 'plunger' && b.evo) this.splash(b.x, b.y, 52 * b.st.area, b.dmg * .6, { w: b.st.w, st: b.st, k: 120 });
        b.onHit?.(this, b, e); if (b.boom) { b.boom = 0; this.splash(b.x, b.y, 78 * b.st.area, b.dmg * .9, { w: b.st.w, st: b.st, k: 200 }); }
        if (b.kind === 'boulder' || b.bounce) { const next = this.closest(b.x, b.y, 1, 260, b.hit)[0], v = Math.hypot(b.vx, b.vy), a = next ? Math.atan2(next.y - b.y, next.x - b.x) : this.rng() * TAU; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; }
        if (--b.pierce <= 0) b.life = 0;
      });
    }
    this.shots = this.shots.filter(b => b.life > 0);
    const g = this.gust() * dt * .6, gx = g && this.wind.x * g, gy = g && this.wind.y * g; for (const b of this.foeShots) { b.life -= dt; b.x += b.vx * dt + gx; b.y += b.vy * dt + gy; if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < (b.r + this.radius * .8) ** 2) { this.hitPlayer(b.dmg, b.ail, null, b.by); b.life = 0; } }
    this.foeShots = this.foeShots.filter(b => b.life > 0);
  }
  moveZones(dt) {
    const p = this.p, spills = [];
    for (const z of this.zones) {
      z.life -= dt;
      if (z.fuse) { if (z.life <= 0) { const spared = !z.by && z.erupt && this.home?.burst?.(this, z, Math.hypot(p.x - z.x, p.y - z.y) < z.r); this.waves.push({ x: z.x, y: z.y, r: z.r, life: .3, max: .3, kind: z.erupt || 'boom' }); if (Math.hypot(p.x - z.x, p.y - z.y) < z.r && !spared && !(z.erupt && !['meteor', 'dice'].includes(z.erupt) && (this.style.fly || p.air > .35)) && !(z.erupt && !z.by && this.butt.proof?.bursts?.includes(z.erupt))) this.hitPlayer(z.dmg, z.ail, null, z.by || z.erupt); if (z.foes) this.near(z.x, z.y, z.r, e => this.hurt(e, 8 + this.t * .06, { plain: true })); if (z.spill) spills.push({ x: z.x, y: z.y, r: 40, life: 9, max: 9, kind: 'spill', stink: z.stink, seed: this.rng() * 9 }); if (z.burn) lay(this, z.scars, 'fire', z.x, z.y); if (z.lag) lay(this, z.scars, 'lag', z.x, z.y); if (z.scars) scar(this, z.scars, z.x, z.y, z.r * .8); if (z.hatch) this.spawn(byId(ENEMIES, 'dirtydiaper'), z.x, z.y); } continue; }
      if (z.kind === 'spill') { if (!this.style.fly && !this.style.solid && !(p.air > .35) && !this.has('slip') && Math.hypot(p.x - z.x, (p.y - z.y) / .8) < z.r) { const def = byId(AILMENTS, z.stink ? 'smelly' : 'slippery'); const got = this.addEffect({ ...def, time: z.stink ? 2.5 : 1.2 }, true) !== false; if (got && this.t > (this.spillTold || 0)) this.events.push({ e: 'ail', def }); this.spillTold = this.t + 6; } continue; }
      if (z.kind === 'ember') { if (this.t > z.warm && !this.style.fly && !(p.air > .35) && Math.hypot(p.x - z.x, (p.y - z.y) / .8) < z.r) this.hitPlayer(z.dmg, null, null, z.by); continue; }
      if (z.kind === 'glitch') { if (this.t > z.warm && Math.abs(p.x - z.x) < z.r && Math.abs(p.y - z.y) < z.r) this.glitched = this.t + .25; continue; }
      if (z.kind === 'skunk') { z.tick -= dt; if (z.tick <= 0) { z.tick = z.every; const foe = this.closest(z.x, z.y, 1, z.r)[0]; z.on = !!foe; if (foe) { z.a = Math.atan2(foe.y - z.y, foe.x - z.x); this.near(z.x, z.y, z.r, e => { let q = Math.abs(Math.atan2(e.y - z.y, e.x - z.x) - z.a) % TAU; if (q > Math.PI) q = TAU - q; if (q < .5) this.hurt(e, z.dmg, { x: z.x, y: z.y, k: 20, w: z.w, st: z.st }); }); } } continue; }
      if (z.slick) this.near(z.x, z.y, z.r, e => { if (!e.boss) { e.kx += (this.rng() - .5) * 900 * dt; e.ky += (this.rng() - .5) * 900 * dt; } });
      if (z.pull) this.near(z.x, z.y, z.r, e => { if (e.boss) return; const d = Math.hypot(z.x - e.x, z.y - e.y); if (d > 8) { e.x += (z.x - e.x) / d * z.pull * dt; e.y += (z.y - e.y) / d * z.pull * dt; } });
      z.tick -= dt; if (z.tick <= 0) { z.tick = z.every; this.near(z.x, z.y, z.r, e => this.hurt(e, z.dmg, { w: z.w, st: z.st, src: z.src || z.w?.id })); }
    }
    this.zones = this.zones.filter(z => z.life > 0); this.zones.push(...spills);
    for (const m of this.mines) { m.life -= dt; m.arm -= dt; if (m.arm > 0) continue; let hit = false; this.near(m.x, m.y, 16, () => { hit = true; }); if (hit || m.life <= 0) { m.life = 0; this.splash(m.x, m.y, 62 * m.st.area, m.st.dmg, { w: m.w, st: m.st, k: 170, kind: 'pop' }); } }
    this.mines = this.mines.filter(m => m.life > 0).slice(-70);
    const due = this.blasts.filter(b => b.at <= this.t); if (due.length) { this.blasts = this.blasts.filter(b => b.at > this.t); for (const b of due.slice(0, 12)) this.splash(b.x, b.y, b.r, b.dmg, { src: b.src || b.w?.id, w: b.w, st: b.st, k: 160, kind: b.kind === 'soda' ? 'soda' : 'boom' }); }
    for (const list of [this.waves, this.bolts]) for (const w of list) w.life -= dt;
    this.waves = this.waves.filter(w => w.life > 0).slice(-40); this.bolts = this.bolts.filter(w => w.life > 0);
  }
  collect(dt) {
    const p = this.p, near = 78 * this.s.magnet;
    for (const d of this.drops) {
      const dx = p.x - d.x, dy = p.y - d.y, l = Math.hypot(dx, dy) || 1, reach = d.kind === 'gem' && this.style.sit ? Math.max(360, near) : near;
      if (!['deal', 'lostduck', 'jackpot'].includes(d.kind) && (d.pull || l < reach)) { d.pull = (d.pull || 160 * this.s.pull) + dt * 900 * this.s.pull; const step = Math.min(l, d.pull * dt); d.x += dx / l * step; d.y += dy / l * step; }
      if (Math.hypot(p.x - d.x, p.y - d.y) < this.radius + (d.kind === 'deal' ? 22 : 8)) { d.gone = true; this.take(d); }
    }
    this.drops = this.drops.filter(d => !d.gone);
    // Old, distant gems merge into one big one so nothing earned is lost.
    const gems = this.drops.filter(d => d.kind === 'gem' && !d.pull);
    if (gems.length > MAX_GEMS) { const [a, ...rest] = gems.slice(0, 40); for (const g of rest) { a.value += g.value; g.gone = true; } [a.x, a.y] = this.rim(undefined, 300); this.drops = this.drops.filter(d => !d.gone); }
  }
  gainLevels() { while (this.xp >= xpNeeded(this.level)) { this.xp -= xpNeeded(this.level); this.level++; this.queue.push('level'); this.events.push({ e: 'level' }); } }
  take(d) {
    this.events.push({ e: 'take', kind: d.kind, x: d.x, y: d.y });
    if (d.kind === 'gem') { this.xp += d.value * this.s.xp; this.gainLevels(); }
    if (d.kind === 'coin') { const twice = this.s.twice > 0 && this.rng() < this.s.twice; this.coins += d.value * this.s.gold * (twice ? 2 : 1); if (twice) this.events.push({ e: 'twice', x: d.x, y: d.y }); }
    if (d.kind === 'food') { this.tally.fed = true; this.heal(25); this.tally.food++; this.home?.food?.(this); const more = this.home?.growth || 1; if (this.style.snack && this.snacks < 10 + 10 * more) { this.snacks += more; this.recalc(); } }
    if (d.kind === 'lostduck' && this.job) this.job.have++;
    if (d.kind === 'poopond') redeem(this, d.deal); if (d.kind === 'ticket') stamped(this);
    if (d.kind === 'jackpot') this.queue.push('jackpot');
    if (d.kind === 'cooler') { this.tally.fed = true; this.heal(this.s.hp * .5); this.coins += 40 * this.s.gold; }
    if (d.kind === 'chest' || d.kind === 'deal') this.queue.push(d.kind);
    if (d.kind === 'boost') {
      const b = d.boost; this.events.push({ e: 'boost', def: b });
      if (!b.now) this.addEffect(b, false);
      if (b.now === 'vacuum') for (const o of this.drops) if (!['deal', 'chest', 'boost'].includes(o.kind)) o.pull = 500;
      if (b.now === 'flush') this.splash(this.p.x, this.p.y, 420, 60 * this.might * (1 + this.t / 180), { k: 300, src: 'boost' });
      if (b.now === 'level') { this.xp += xpNeeded(this.level); this.gainLevels(); }
      if (b.now === 'coins') for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; this.drops.push({ kind: 'coin', value: 1, x: this.p.x + Math.cos(a) * 95, y: this.p.y + Math.sin(a) * 95 }); }
      if (b.now === 'freeze') this.near(this.p.x, this.p.y, 480, e => { e.stun = e.boss ? 1 : 4; });
    }
  }
  /** Coins banked when a run ends. */
  payout() { return Math.round(this.coins + this.kills * .04 * this.s.gold + Math.floor(this.t / 60) * 4 + (this.mode === 'rush' ? this.bossKills * 12 : 0) + (this.won ? 150 : 0)); }
}
export { RUN_LENGTH };

TASKS.queue = (r, d) => r.queue.push(d.what);
