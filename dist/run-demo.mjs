// One attack of one boss, live, on a small stage: the real rules and the real drawing, with a careful player in it.
import { STAGES, BOSS_SLOTS } from './run-data.mjs';
import { SECRETS, RIVALS } from './run-lore.mjs';
import { SLOT } from './run-monsters.mjs';
import { Run } from './run-sim.mjs';
import { RunView } from './run-view.mjs';
import { perform, signature, clear } from './run-fight.mjs';
import { dodge } from './run-bot.mjs';
const homeOf = def => def.stage || (STAGES.find(s => s.bosses.includes(def.id)) || STAGES.find(s => RIVALS[s.id]?.includes(def.id)) || STAGES[0]).id;
const NEVER = ['dealAt', 'eventAt', 'goblinAt', 'hordeAt', 'eliteAt', 'jobAt', 'nextBoss', 'eruptClock', 'windClock'];
/** The boss's own room with the timetable off: nobody but the two of you. */
export function lair(def, phase, butt = 'classic') {
  const r = new Run({ stage: homeOf(def), butt }); for (const k of NEVER) r[k] = 1e9; Object.assign(r, { met: 99, weapons: [], bossIndex: 9, secretDone: true, table: null, blackout: false }); r.stage = { ...r.stage, rule: r.stage.rule === 'slots' ? '' : r.stage.rule, dark: false }; r.s.dodge = 0;
  const e = r.spawn(def, r.p.x + 230, r.p.y - 40, { boss: def.monster ? SLOT : BOSS_SLOTS[2] }); e.monster = !!def.monster; if (def.monster) r.monster = e; Object.assign(e, { phase, late: SECRETS.includes(def) ? 4 : e.late ?? 3, clock: 99, chatAt: 1e9, changed: -9, r: def.monster ? Math.min(e.r, 92) : e.r }); return { r, e };
}
/** Before every step: it does nothing of its own accord. */
export function hush(r, e) { r.p.hp = r.s.hp; r.spawnClock = -1e9; r.pending = null; r.queue.length = 0; e.hp = e.max; e.trickAt = 1e9; e.clock = 99; if (r.table) r.table.at = 1e9; }
// Dodging it yourself: the same attack again and again, a little further apart each time you ask for it.
/** A room to practise in. r.spar: { def, phase, auto, n: attacks so far, clean: how many missed you }. */
export function spar(def, phase, butt, auto = false) { const { r, e } = lair(def, phase, butt); r.spar = { def, e, phase, auto, hint: true, memo: {}, wait: 1.4, until: 0, n: 0, clean: 0 }; r.dojo = r.test = true; r.bossIndex = 99; return r; }
export function again(r) { const s = r.spar; clear(r, s.e); r.foeShots.length = 0; r.zones.length = 0; s.until = 0; s.wait = .5; s.e.phase = s.phase; s.e.mode = ''; s.e.x = r.p.x + 230; s.e.y = r.p.y - 40; for (const q of r.enemies) if (q !== s.e) q.dead = true; }
export function stepSpar(r, dt) {
  const s = r.spar, e = s.e; hush(r, e); s.odd = !s.odd; if (s.odd || !s.way) s.way = dodge(r, s.memo); r.hint = s.hint && (s.way.x || s.way.y) ? s.way : null; if (r.over) r.over = false;
  if (s.wait > 0 && (s.wait -= dt) <= 0) { s.hits = r.tally.hits; s.until = r.t + perform(r, e, signature(e)) + .9; } if (s.until && r.t > s.until) { s.n++; if (r.tally.hits === s.hits) s.clean++; r.events.push({ e: 'spar', n: s.n, clean: s.clean, hit: r.tally.hits !== s.hits }); const far = Math.hypot(e.x - r.p.x, e.y - r.p.y) > 430; if (far) again(r); s.until = 0; s.wait = .9; }
}
export class Demo {
  constructor(canvas, def, phase, o = {}) { Object.assign(this, { canvas, def, phase, butt: o.butt || 'classic', memo: {}, clock: 0, speed: 1, hint: !!o.hint }); this.view = new RunView(canvas); this.calm = !!o.calm; Object.assign(this.view, { calm: this.calm, shakeOn: false, flashOn: !!o.flashes }); this.start(); }
  start() { const { r, e } = lair(this.def, this.phase, this.butt); this.run = r; this.boss = e; this.view.reset(); this.view.fallen = []; this.until = 0; this.wait = .5; this.over = false; }
  /** One frame. Starts over a moment after the attack ends. */
  frame(dt) {
    const r = this.run, e = this.boss; dt = Math.min(dt, .05) * this.speed; this.view.size(); this.view.k = Math.min(this.view.w / 700, this.view.h / 600) * (this.zoom || 1); this.view.pan = 0; const lean = () => { const w = Math.min(1, 210 / Math.hypot(this.boss.x - this.run.p.x, this.boss.y - this.run.p.y)) * .5; this.eye = { x: (this.boss.x - this.run.p.x) * w, y: (this.boss.y - this.run.p.y) * w - 20 }; this.view.eye = null; this.view.lag = this.eye; };
    if (this.wait > 0 && (this.wait -= dt) <= 0) this.until = r.t + perform(r, e, signature(e)) + 1.1; if (this.until && r.t > this.until) { if (this.once) { this.over = true; return; } this.start(); lean(); this.view.draw(this.run, 0); return; }
    let left = dt; while (left > 1e-4) { const step = Math.min(1 / 60, left); hush(r, e); this.tick = !this.tick; if (this.tick || !this.way) this.way = dodge(r, this.memo); r.hint = this.hint && (this.way.x || this.way.y) ? this.way : null; r.update(step, this.way); left -= step; }
    for (const q of r.events) if (!['boss', 'banner'].includes(q.e)) this.view.event(q, r); r.events.length = 0; lean(); const table = r.table; r.table = null; this.view.draw(r, dt); r.table = table;
  }
}

