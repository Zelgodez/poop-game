// Practice: the real game with the timetable switched off. The same room is used for the big practice mode, for the little
// live previews on the Butts, Outfits and Guide screens, and for trying to dodge a boss. Nothing in here is ever saved.
import { BUTTS, ENEMIES, SUPER_LEVEL, byId } from './run-data.mjs';
import { Run } from './run-sim.mjs';
import { RunView } from './run-view.mjs';
import { useSuper } from './run-powers.mjs';
import { lair, hush, stepSpar } from './run-demo.mjs';
import { perform, signature } from './run-fight.mjs';

const { sin, cos, hypot, min, max, PI } = Math, TAU = PI * 2, NEVER = ['dealAt', 'eventAt', 'goblinAt', 'hordeAt', 'eliteAt', 'jobAt', 'nextBoss', 'eruptClock', 'windClock', 'propClock', 'rematchAt'];
export const DUMMY = { id: 'dummy', name: 'Training Dummy', hp: 260, dmg: 0, speed: 0, r: 25, xp: 0, ai: 'dummy', color: '#e6c58c', side: true };
const EASY = ['germ', 'fly', 'soap'].filter(id => byId(ENEMIES, id)), RING = [[170, -70], [215, 40], [130, 130], [-150, 110], [-205, -30], [-110, -135], [40, -175]];
/** A run without a timetable: no bosses, no hazards, no levels, no coins. o: { butt, stage, weapon, level: 1 | 8 | 'evo', dummies, movers }. */
export function room(o = {}) {
  const r = new Run({ butt: o.butt, stage: o.stage || 'lab' }); for (const k of NEVER) r[k] = 1e9;
  Object.assign(r, { met: 99, bossIndex: 99, secretDone: true, table: null, blackout: false, dojo: true, test: true, level: SUPER_LEVEL, soft: true, spots: o.dummies === false ? [] : RING.slice(0, o.few || RING.length).map(([x, y]) => ({ x, y, at: 0 })), movers: o.movers || 0 });
  r.stage = { ...r.stage, rule: '', dark: false, mods: {}, ...(o.bare ? { patch: null } : {}) }; r.props = []; r.recalc(); r.p.hp = r.s.hp; const hit = r.hitPlayer; r.hitPlayer = (dmg, ail, from, ...more) => (from?.def || from?.by)?.id === 'dummy' ? undefined : hit.call(r, dmg, ail, from, ...more);
  if (o.weapon !== undefined) arm(r, o.weapon, o.level); else arm(r, r.butt.weapon, o.level); return r;
}
/** Swaps the weapon in your hands. level: 1, 8 or 'evo'. Nothing at all for ''. */
export function arm(r, id, level = 1) { r.weapons = []; r.combos = []; r.passives = []; if (id) { r.addWeapon(id); const w = r.weapons[0]; if (level !== 1) w.level = 8; if (level === 'evo') w.evo = true; } r.recalc(); }
/** Keeps the room as it should be. Call it before every step. */
export function keep(r, dt) {
  if (r.spar) { if (dt) stepSpar(r, dt); return; }
  for (const k of NEVER) r[k] = 1e9; r.spawnClock = -1e9; r.xp = 0; r.level = SUPER_LEVEL; r.queue.length = 0; r.pending = null; r.coins = 0; r.wind = null; r.drops = r.drops.filter(d => d.kind === 'food'); if (r.table) r.table.at = 1e9;
  if (r.p.hp <= 0 || r.over) { r.over = false; r.p.hp = r.s.hp; r.p.hurt = 1.5; r.foeShots.length = 0; r.events.push({ e: 'revive' }); } if (r.soft && r.p.hp < r.s.hp * .5) r.p.hp = r.s.hp;
  if (r.spots.length && r.spots.every(q => hypot(q.x - r.p.x, q.y - r.p.y) > r.viewR * 1.1)) { const m = r.spots.reduce((a, q) => [a[0] + q.x / r.spots.length, a[1] + q.y / r.spots.length], [0, 0]); for (const q of r.spots) { q.x += r.p.x + r.p.fx * 160 - m[0]; q.y += r.p.y + r.p.fy * 160 - m[1]; if (q.e) q.e.dead = true, q.e = null; q.at = r.t; } }
  for (const q of r.spots) { if (q.e && !q.e.dead && r.enemies.includes(q.e)) { const k = 1 - Math.exp(-dt * 3); q.e.x += (q.x - q.e.x) * k; q.e.y += (q.y - q.e.y) * k; continue; } if (q.e) { q.e = null; q.at = r.t + 1.1; } if (r.t >= q.at) { q.e = r.spawn(DUMMY, q.x, q.y); if (q.e) { q.e.hp = q.e.max = DUMMY.hp; r.waves.push({ x: q.x, y: q.y, r: 40, life: .3, max: .3, kind: 'suds' }); } } }
  const n = r.enemies.filter(e => e.roams && !e.dead).length; if (n < r.movers && r.t > (r.moverAt || 0)) { r.moverAt = r.t + .22; const list = r.foes.slice(0, 3).map(f => f.def), a = r.rng() * TAU, e = r.spawn(list[Math.floor(r.rng() * list.length)] || byId(ENEMIES, EASY[0]), r.p.x + cos(a) * min(430, r.viewR * .9), r.p.y + sin(a) * min(430, r.viewR * .9)); if (e) e.roams = true; }
}
export const charge = r => { r.charge = 1; r.sup = r.sup || null; };

// ---- The little live preview -------------------------------------------------------------
const LONG = { dash: 6, attack: 9, evo: 9, super: 7, gems: 8, arsenal: 9, evolve: 7, boss: 7, feel: 7, foe: 13 };
/** What a butt can do, played by itself on a small canvas: 'dash', 'attack', 'evo' or 'super'. */
export class Show {
  constructor(canvas, butt, act, o = {}) { Object.assign(this, { canvas, butt, act, o, clock: 0 }); this.view = new RunView(canvas); Object.assign(this.view, { calm: !!o.calm, shakeOn: false, flashOn: !!o.flashes, fit: o.fit || [] }); this.start(); }
  start() {
    const { act, o } = this, still = act === 'dash' || act === 'super' || act === 'gems';
    if (act === 'boss') { this.clock = 0; const { r, e } = lair(o.boss, 1, this.butt); this.run = r; this.foe = e; arm(r, byId(BUTTS, this.butt).weapon, 8); this.view.reset(); this.view.fallen = []; this.fired = false; return; } this.clock = 0; this.next = .7; this.fired = false; this.dir = 0;
    this.run = room({ butt: this.butt, stage: o.stage, weapon: still ? '' : o.weapon || byId(BUTTS, this.butt).weapon, level: act === 'evo' ? 'evo' : o.level || 1, movers: act === 'foe' ? 5 : act === 'super' ? 14 : ['attack', 'evo', 'arsenal', 'evolve'].includes(act) ? 6 : act === 'feel' ? 5 : 0, few: 6, dummies: act !== 'foe', bare: true }); if (act === 'foe') { this.run.foes = [{ def: o.foe }]; this.run.weapons = []; this.run.recalc(); } this.view.reset(); this.view.fallen = [];
    if (act === 'arsenal') for (const id of ['snake', 'ducks']) this.run.addWeapon(id); if (act === 'evolve') { this.run.weapons[0].level = 8; this.run.recalc(); }
    if (act === 'gems') { this.run.spots.length = 0; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU * 2; this.run.drops.push({ kind: 'gem', value: [1, 1, 5, 20][i % 4], x: cos(a) * (90 + i * 6), y: sin(a) * (70 + i * 5) }); } }
    if (act === 'super') for (const [i, q] of this.run.spots.entries()) { q.x *= 1.15; q.y *= 1.15; q.at = i * .05; }
  }
  /** Where to go: a lazy circle for attacks, back and forth for dashes. */
  steer(t) { const a = this.act; if (a === 'dash') { const d = this.dir % 2 ? -1 : 1; return { x: d, y: .28 * sin(this.dir * 2) }; } if (a === 'super') return this.run.sup || t < .9 ? { x: cos(t * .9), y: sin(t * .9) * .6 } : { x: 0, y: 0 }; const still = byId(BUTTS, this.butt).move === 'march' && t % 6 > 2; return still ? { x: 0, y: 0 } : { x: cos(t * 1.1), y: sin(t * 1.1) }; }
  frame(dt, speed = 1) {
    dt = min(.1, dt) * speed; const v = this.view, box = v.size(); v.k = min(v.w / 620, v.h / 420) * (this.o.zoom || 1); v.pan = 0; this.run.viewR = max(300, hypot(v.w, v.h) / 2 / v.k); if (!box) return; let left = dt;
    while (left > 1e-4) {
      const r = this.run, step = min(1 / 60, left); this.clock += step; if (this.act === 'boss') { hush(r, this.foe); if (!this.fired && this.clock > .8) { this.fired = true; perform(r, this.foe, signature(this.foe)); } } else if (this.act === 'gems') { const d = r.drops; keep(r, step); r.drops = d; } else keep(r, step);
      if (this.act === 'foe' && !this.fired && this.clock > 6) { this.fired = true; arm(r, byId(BUTTS, this.butt).weapon, 8); } // first what it does, then what you do to it
      if (this.act === 'evolve' && !this.fired && this.clock > 2.6) { this.fired = true; r.weapons[0].evo = true; r.recalc(); r.waves.push({ x: r.p.x, y: r.p.y, r: 170, life: .6, max: .6, kind: 'thunder' }); }
      if (this.act === 'feel' && !r.effects.length) r.addEffect({ ...this.o.def, time: 9 }, !!this.o.bad); if (this.act === 'super' && !this.fired && this.clock > .9) { this.fired = true; r.charge = 1; r.p.fx = 1; r.p.fy = 0; useSuper(r); }
      const go = this.steer(this.clock); if (this.act === 'dash' && this.clock > this.next) { this.next = this.clock + 1.15; this.dir++; go.dash = true; r.p.dashCd = 0; } r.update(step, go); left -= step;
      const c = r.p; if (hypot(c.x, c.y) > 340) { const k = 340 / hypot(c.x, c.y); if (!r.sup) { c.x *= k; c.y *= k; } }
    }
    for (const q of this.run.events) if (!['boss', 'banner', 'meet', 'floor'].includes(q.e)) v.event(q, this.run); this.run.events.length = 0; v.eye = null; v.lag = { x: -this.run.p.x * .55, y: -this.run.p.y * .55 }; v.draw(this.run, dt); if (this.clock > (LONG[this.act] || 8) + (byId(BUTTS, this.butt).sup && this.act === 'super' ? 1 : 0)) this.start();
  }
}

