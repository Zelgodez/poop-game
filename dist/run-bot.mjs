// Somebody who plays carefully. Shows attacks off in the Crapendium, and proves in the tests that each one can be dodged:
// it only knows what is already on the screen, and it walks no faster than you do.
import { HAZARDS, harm } from './run-fight.mjs';
const DIRS = [[0, 0], ...Array.from({ length: 16 }, (_, i) => [Math.cos(i / 8 * Math.PI), Math.sin(i / 8 * Math.PI)])], { hypot, cos, sin, abs, min, max } = Math;
/** How bad it would be to stand at x, y in `ahead` seconds. */
function trouble(r, x, y, ahead) {
  const pad = r.radius * .55 + 7; let n = 0;
  for (const h of r.ents) if (HAZARDS.has(h.kind) || ['shock', 'beam', 'flood'].includes(h.kind)) if (harm(h, x, y, pad, h.age + ahead)) n += 10;
  for (const m of r.ents) if (m.ring) { const t = m.age + ahead - m.ring.warm; if (t > 0 && m.age < m.ring.warm && harm(m.ring, x, y, pad, t)) n += 10; }
  for (const z of r.zones) { const d = hypot(z.x - x, z.y - y); if (z.fuse && d < z.r + 9 && z.life > ahead - .12 && z.life < ahead + .12) n += 10; if (z.kind === 'ember' && d < z.r + 10 && r.t + ahead > z.warm - .1 && z.life > ahead) n += 8; if (z.kind === 'spill' && d < z.r + 6 && z.life > ahead) n += z.stink ? .6 : 1.2; }
  for (const b of r.foeShots) if (hypot(b.x + b.vx * ahead - x, b.y + b.vy * ahead - y) < b.r + r.radius * .8 + 8) n += 7;
  for (const e of r.enemies) { if (e.dead || e.holder || e.scene) continue; let ex = e.x, ey = e.y; const v = e.rushV || e.speed * 6; if (e.mode === 'wind' || e.mode === 'rush') { const go = max(0, min((e.mode === 'wind' ? ahead - e.timer : min(ahead, e.timer)), (e.lane || 460) / v)); ex += cos(e.dir) * v * go; ey += sin(e.dir) * v * go; } else if (e.mode === 'leap') continue; else { const l = hypot(x - ex, y - ey) || 1, s = e.hold > r.t ? 0 : min(l, e.speed * ahead); ex += (x - ex) / l * s; ey += (y - ey) / l * s; } if (hypot(ex - x, ey - y) < e.r * .8 + r.radius + 8) n += e.boss ? 9 : 4; }
  return n;
}
/** Which way to go now. Looks a little over a second ahead, and changes its mind halfway if that helps. */
export function dodge(r, o = {}) {
  const p = r.p, v = 158 * r.s.speed, boss = r.enemies.find(e => e.boss && !e.dead), steps = [.12, .28, .46, .66, .9, 1.15, 1.45, 1.8]; let best = null;
  const drag = (x, y, t) => { if (!boss || !(boss.pull > 0 || boss.push > 0)) return [x, y]; const l = hypot(boss.x - x, boss.y - y) || 1, k = boss.pull > 0 ? 88 * min(t, boss.pull) : -104 * min(t, boss.push); return [x + (boss.x - x) / l * min(k, l - 50), y + (boss.y - y) / l * min(k, l - 50)]; };
  for (const [dx, dy] of DIRS) for (const turn of [9, .46, .9]) {
    let cost = 0; for (const t of steps) { const go = min(t, turn), [x, y] = drag(p.x + dx * v * go, p.y + dy * v * go, t); cost += trouble(r, x, y, t) * (1.6 - t * .55); }
    if (boss) { const go = min(1.45, turn), d = hypot(boss.x - p.x - dx * v * go, boss.y - p.y - dy * v * go); cost += max(0, d - 270) * .006 + max(0, boss.r + 130 - d) * .012; }
    if (o.last) cost -= (dx * o.last.x + dy * o.last.y) * .15; if (!dx && !dy) cost += .05; if (!best || cost < best.cost) best = { cost, x: dx, y: dy };
    if (!dx && !dy) break;
  }
  void abs; const out = { x: best.x, y: best.y, dash: best.cost > 9 && p.dashCd <= 0 && (best.x || best.y) }; o.last = out; return out;
}
