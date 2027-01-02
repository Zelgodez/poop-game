// Every signature attack of every boss: 114 bosses, four phases each. Each one has to hit somebody who stands
// still, and has to let somebody careful through without a scratch (run-bot.mjs walks no faster than a player does).
import assert from 'node:assert/strict';
import * as D from '../dist/run-data.mjs';
import { SECRETS } from '../dist/run-lore.mjs';
import { MONSTERS, SLOT } from '../dist/run-monsters.mjs';
import { Run } from '../dist/run-sim.mjs';
import { perform, FIGHTS, movesOf, limbOf } from '../dist/run-fight.mjs';
import { dodge } from '../dist/run-bot.mjs';
import { hasIcon } from '../dist/run-art.mjs';
const seeded = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296, ALL = [...D.BOSSES, ...SECRETS, ...MONSTERS];
const [part, of] = (process.argv[2] || '0/1').split('/').map(Number);
/** A picture that does not exist would stop the game in the middle of a fight. */
const drawn = n => { for (const k of typeof n === 'string' ? n.split('+') : []) assert(hasIcon(k) || k.startsWith('foe:') && [...D.ENEMIES, ...ALL].some(e => e.id === k.slice(4)) || k.startsWith('butt:'), `no picture called ${k}`); };
function play(def, ph, seed, careful) {
  const r = new Run({ rng: seeded(seed * 77 + ph) }); for (const k of ['dealAt', 'eventAt', 'goblinAt', 'hordeAt', 'eliteAt', 'jobAt', 'nextBoss', 'eruptClock', 'windClock']) r[k] = 1e9; r.met = 99; r.weapons = []; r.bossIndex = 9; r.secretDone = true; r.s.dodge = 0;
  const e = r.spawn(def, 260, 0, { boss: def.monster ? SLOT : D.BOSS_SLOTS[2] }); if (def.monster) { e.monster = true; r.monster = e; } e.phase = ph; e.chatAt = 1e9; e.clock = 99; const busy = perform(r, e, FIGHTS[def.id].m[ph - 1]), mem = {}; assert(busy > 1 && busy < 16, `${def.id} ${ph} takes ${busy}`);
  for (let i = 0; i < (busy + 1.2) * 60; i++) { r.p.hp = r.s.hp; r.spawnClock = -1e9; r.pending = null; r.queue = []; e.hp = e.max; e.trickAt = 1e9; r.update(1 / 60, careful ? dodge(r, mem) : { x: 0, y: 0 }); e.clock = 99; for (const z of r.zones) if (z.fuse) drawn(z.look); for (const h of r.ents) { if (['roller', 'orbiter'].includes(h.kind)) drawn(h.look); drawn(h.mark); drawn(h.tip === true ? h.look : h.tip); } assert(Number.isFinite(r.p.x + r.p.y + e.x + e.y), `${def.id} ${ph}`); if (careful && r.tally.hits) return r.tally.hits; if (!careful && r.tally.hits) return 1; }
  assert(r.ents.length < 95 && r.zones.length < 125 && r.foeShots.length < 165 && r.enemies.length < 40, `${def.id} ${ph} fills the room`); return r.tally.hits;
}
assert.equal(ALL.length, 114); const names = new Map(); let hard = [];
for (const def of ALL) for (const m of movesOf(def)) { assert(!names.has(m.label), `${m.label} is used by ${names.get(m.label)} and ${def.id}`); names.set(m.label, def.id); } // All of them, whichever part is being run.
ALL.forEach((def, i) => {
  if (i % of !== part) return; const F = FIGHTS[def.id], list = movesOf(def); assert.equal(list.length, 4, def.id); assert(F.say && F.say.length < 60, def.id); const [icon, name] = limbOf(def); assert((icon.startsWith('foe:') ? D.ENEMIES.some(e => e.id === icon.slice(4)) : hasIcon(icon)) && name, def.id);
  for (const m of list) {
    let hit = false; for (let s = 1; s < 7 && !hit; s++) hit = play(def, m.phase, s, false) > 0; assert(hit, `${def.id} ${m.phase} "${m.label}" never hits somebody who stands still`);
    let clean = 0; for (let s = 1; s < 11 && !clean; s++) if (!play(def, m.phase, s, true)) clean = s; assert(clean, `${def.id} ${m.phase} "${m.label}" cannot be dodged`); if (clean > 3) hard.push(`${m.label} (${def.id}, ${clean} tries)`); }
});
console.log(`${names.size} signature attacks hit the careless and can be dodged.${hard.length ? ' Hardest: ' + hard.join(', ') : ''}`);
