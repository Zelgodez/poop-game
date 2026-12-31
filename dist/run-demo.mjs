// One attack of one boss, live, on a small stage: the real rules and the real drawing, with a careful player in it.
import { STAGES, BOSS_SLOTS } from './run-data.mjs';
import { SECRETS, RIVALS } from './run-lore.mjs';
import { SLOT } from './run-monsters.mjs';
import { Run } from './run-sim.mjs';
import { RunView } from './run-view.mjs';
import { perform, signature } from './run-fight.mjs';
import { dodge } from './run-bot.mjs';
const homeOf = def => def.stage || (STAGES.find(s => s.bosses.includes(def.id)) || STAGES.find(s => RIVALS[s.id]?.includes(def.id)) || STAGES[0]).id;
const NEVER = ['dealAt', 'eventAt', 'goblinAt', 'hordeAt', 'eliteAt', 'jobAt', 'nextBoss', 'eruptClock', 'windClock'];
export class Demo {
  constructor(canvas, def, phase, o = {}) { Object.assign(this, { canvas, def, phase, butt: o.butt || 'classic', memo: {}, clock: 0 }); this.view = new RunView(canvas); this.calm = !!o.calm; this.view.calm = this.calm; this.view.shakeOn = false; this.view.flashOn = !!o.flashes; this.start(); }
  start() {
    const def = this.def, r = this.run = new Run({ stage: homeOf(def), butt: this.butt }); for (const k of NEVER) r[k] = 1e9; Object.assign(r, { met: 99, weapons: [], bossIndex: 9, secretDone: true, table: null, blackout: false }); r.stage = { ...r.stage, rule: r.stage.rule === 'slots' ? '' : r.stage.rule }; r.s.dodge = 0; r.stage = { ...r.stage, dark: false }; this.view.reset(); this.view.fallen = [];
    const slot = def.monster ? SLOT : BOSS_SLOTS[2], e = this.boss = r.spawn(def, r.p.x + 230, r.p.y - 40, { boss: slot }); e.monster = !!def.monster; if (def.monster) r.monster = e; Object.assign(e, { phase: this.phase, late: SECRETS.includes(def) ? 4 : e.late ?? 3, clock: 99, chatAt: 1e9, changed: -9, r: def.monster ? Math.min(e.r, 92) : e.r }); this.until = 0; this.wait = .5;
  }
  /** One frame. Starts over a moment after the attack ends. */
  frame(dt) {
    const r = this.run, e = this.boss; dt = Math.min(dt, .05); this.view.size(); this.view.k = Math.min(this.view.w / 700, this.view.h / 600); this.view.pan = 0; const lean = () => { const w = Math.min(1, 210 / Math.hypot(this.boss.x - this.run.p.x, this.boss.y - this.run.p.y)) * .5; this.eye = { x: (this.boss.x - this.run.p.x) * w, y: (this.boss.y - this.run.p.y) * w - 20 }; this.view.eye = null; this.view.lag = this.eye; };
    if (this.wait > 0 && (this.wait -= dt) <= 0) this.until = r.t + perform(r, e, signature(e)) + 1.1; if (this.until && r.t > this.until) { this.start(); lean(); this.view.draw(this.run, 0); return; }
    let left = dt; while (left > 1e-4) { const step = Math.min(1 / 60, left); r.p.hp = r.s.hp; r.spawnClock = -1e9; r.pending = null; r.queue = []; e.hp = e.max; e.trickAt = 1e9; e.clock = 99; if (r.table) r.table.at = 1e9; this.tick = !this.tick; if (this.tick || !this.way) this.way = dodge(r, this.memo); r.update(step, this.way); left -= step; }
    for (const q of r.events) if (!['boss', 'banner'].includes(q.e)) this.view.event(q, r); r.events.length = 0; lean(); const table = r.table; r.table = null; this.view.draw(r, dt); r.table = table;
  }
}

