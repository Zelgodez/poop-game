// A run that is put away and picked up again must go on as if nothing had happened.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as D from '../dist/run-data.mjs';
import { Run } from '../dist/run-sim.mjs';
import { dice } from '../dist/run-tasks.mjs';
import { skipToMonster } from '../dist/run-monsters.mjs';
import { pack, unpack, sound } from '../dist/run-keep.mjs';
import { arrive } from '../dist/run-boss.mjs';
import { SECRETS, TWISTS } from '../dist/run-lore.mjs';
const src = readFileSync(new URL('./run.test.mjs', import.meta.url), 'utf8').split('\n').find(l => l.startsWith('function bot(r)')), bot = new Function('D', src + '\nreturn bot')(D);
const [part, parts] = (process.argv[2] || '1/1').split('/').map(Number), DT = 1 / 30, through = r => JSON.parse(JSON.stringify(pack(r)));
const decide = r => { const p = r.pending; if (!p) return; if (p.type === 'win') r.continueEndless(); else if (p.options) r.choose(Math.floor(r.rng() * p.options.length)); else r.close(); };
/** What matters about a run at one moment. */
const look = r => JSON.stringify([r.t, r.p.x, r.p.y, r.p.hp, r.xp, r.level, r.kills, r.coins, r.charge, r.damageTaken, r.enemies.map(e => [e.id, e.def.id, e.x, e.y, e.hp, e.phase, e.mode]), r.shots.length, r.foeShots.length, r.zones.length, r.ents.map(e => [e.kind, e.x, e.y]), r.drops.length, r.pending?.type, r.queue.length]);
const go = r => { decide(r); if (r.t % 7 < DT) r.charge = 1; const m = bot(r); r.update(DT, { ...m, super: r.charge >= 1 && r.level >= D.SUPER_LEVEL }); r.events.length = 0; r.p.hp = Math.max(r.p.hp, r.s.hp * .6); };

let same = 0, cut = 0, most = 0, slow = 0; const seen = new Set(), modes = ['', '', 'rush', 'daily'];
D.BUTTS.forEach((b, i) => {
  if (i % parts !== part - 1) return;
  const mode = modes[i % 4], stage = D.STAGES[(i * 5 + 3) % D.STAGES.length], r = new Run({ butt: b.id, stage: stage.id, mode, twist: mode === 'daily' ? TWISTS[i % TWISTS.length] : null, wild: i % 3 === 0, perms: Object.fromEntries(D.PERMS.map(p => [p.id, i % 2 ? p.max : 0])), rng: dice(i % 2 ? 'day' : 'reels', 77 + i) });
  let at = 9 + i % 5, n = 0; const far = i % 8 === 4 || i % 8 === 0; r.ease = .03;
  if (far) skipToMonster(r); // straight to the monster
  const end = r.t + (far ? 45 : mode === 'rush' ? 110 : 300);
  while (!r.over && r.t < end && n++ < 14000) {
    if (n > at || (n > at - 130 && r.plans.some(q => q.fn))) {
      at = n + 170 + (n * 7) % 97; const t0 = performance.now(), text = JSON.stringify(pack(r)); slow = Math.max(slow, performance.now() - t0); most = Math.max(most, text.length);
      for (const q of r.plans) seen.add(q.do || 'boss attack'); if (r.sup) seen.add('super'); if (r.pending) seen.add(r.pending.type); if (r.monster) seen.add('monster');
      const a = unpack(JSON.parse(text)); assert(a instanceof Run && a.butt === r.butt && a.stage === r.stage && a.home === r.home, 'the fixed things are the same ones'); assert.equal(sound(JSON.parse(text)), true);
      assert.equal(JSON.stringify(pack(a)), JSON.stringify(pack(unpack(through(a)))), 'putting it away twice changes nothing');
      if (r.plans.some(q => q.fn)) { // A boss is in the middle of something: it starts over, and everything else is as it was.
        cut++; for (const e of a.enemies) if (e.boss && !e.dead) { const was = r.enemies.find(q => q.id === e.id); assert.equal(e.hp, was.hp); assert.equal(e.phase, was.phase); } assert.equal(a.p.hp, r.p.hp); assert(!a.plans.some(q => q.fn));
        for (let k = 0; k < 240 && !a.over; k++) go(a); for (const v of [a.p.x, a.p.y, a.p.hp, a.xp]) assert(Number.isFinite(v)); for (const e of a.enemies) if (e.phase && !e.dead) assert(!e.ghosted || e.swarm > a.t || e.entry > a.t, `${e.def.name} is stuck`);
      } else { same++; const c = unpack(through(r)); assert.equal(look(a), look(r)); for (let k = 0; k < 150 && !r.over; k++) { go(r); go(a); go(c); assert.equal(look(a), look(r), `${b.id} on ${stage.id} at ${r.t.toFixed(2)}`); } assert.equal(look(c), look(a)); }
    }
    if (r.over) break; go(r);
  }
});
assert(same > 20 && cut > 5, `${same} and ${cut} times`);

// Everything in the game at least once: each butt and stage with its super, all weapons evolved, every boss and secret boss.
{ const foes = [...D.BOSSES, ...SECRETS]; let n = 0; D.STAGES.forEach((stage, i) => D.BUTTS.forEach((b, j) => {
  if ((i + j) % 5 || (i * 7 + j) % parts !== part - 1) return; const r = new Run({ butt: b.id, stage: stage.id, wild: true, rng: dice('day', i * 99 + j) }); r.ease = .03; r.t = 700; r.beaten = foes.slice(j % 9, j % 9 + 2).map(def => ({ def, slot: D.LATE_SLOT }));
  for (let k = 0; k < 6; k++) { const w = D.WEAPONS[(n * 6 + k) % D.WEAPONS.length]; if (!r.weapons.some(x => x.id === w.id)) r.addWeapon(w.id); } for (const w of r.weapons) { w.level = 8; w.evo = true; } r.level = 30; const e = r.spawn(foes[n % foes.length], r.p.x + 260, r.p.y, { boss: D.BOSS_SLOTS[n % D.BOSS_SLOTS.length] }); arrive(r, e, 0); n++;
  for (let k = 0; k < 780 && !r.over; k++) { go(r); if (k % 260 === 200) e.hp = Math.min(e.hp, e.max * (.7 - k / 1300)); if (k % 13 === 0) { const kept = pack(r); if (k % 65 === 0) assert.equal(sound(JSON.parse(JSON.stringify(kept))), true); for (const q of r.plans) seen.add(q.do || 'boss attack'); } }
})); assert(n > 15); }

if (part === 1) { // Things that must be refused.
  const r = new Run({ rng: dice('day', 5) }); for (let i = 0; i < 300; i++) go(r); const good = through(r);
  for (const spoil of [k => { k.format = 99; }, k => { k.nodes.length = 5; }, k => { k.nodes = []; }, k => { k.nodes[0][1].stage = ['s', 'data/STAGES/gone']; }, k => { k.nodes[0][1].p = 4; }, k => { k.nodes[0][1].t = 'x'; }, k => { k.nodes[3] = null; }]) { const k = structuredClone(good); spoil(k); assert.throws(() => sound(k)); }
  assert.throws(() => sound(null)); r.odd = () => {}; assert.throws(() => pack(r), /run.odd/, 'says what it cannot keep');
  const once = dice('reels', 9), a = [once(), once()], d = dice(...once.dice); assert.equal(once(), d()); assert(a[0] !== a[1]);
}
console.log(`Kept runs: ${same} went on exactly, ${cut} in the middle of an attack. Largest ${Math.round(most / 1024)} KB, slowest ${slow.toFixed(0)} ms. Seen: ${[...seen].sort().join(', ')}.`);
