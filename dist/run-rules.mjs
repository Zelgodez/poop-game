// House rules: the thing one stage does that no other stage does. A stage picks one with `rule`.
//   dice     the Craps Table rolls two dice every so often and plays by the real rules
//   swim     the pool's whistle clears the water, then everybody jumps back in
//   lag      the connection drops: everybody freezes, then jumps to where they should have been
//   slots    Commodus: the Oracle's reels, the floor's hazards and Vinny (run-commodus.mjs)
//   pooponds  dead enemies at the store leave Pooponds, each good for one offer
import { TASKS, task } from './run-tasks.mjs';
import { BOOSTS, ENEMIES, byId } from './run-data.mjs';
import { stepCommodus } from './run-commodus.mjs';
const TAU = Math.PI * 2;
const say = (r, text, id) => { r.events.push({ e: 'banner', text }); if (id) r.events.push({ e: 'rule', id }); };
const coins = (r, n, value = 1) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, d = 90 + i % 3 * 22; r.drops.push({ kind: 'coin', value, x: r.p.x + Math.cos(a) * d, y: r.p.y + Math.sin(a) * d }); } };

/** What the stickman calls out. */
export const call = (a, b) => ({ 2: 'Snake eyes!', 3: 'Ace deuce!', 7: 'Seven!', 11: 'Yo, eleven!', 12: 'Boxcars!' })[a + b] || (a === b ? `Hard ${['', '', 'four', 'six', 'eight', 'ten'][a]}!` : `${a + b}!`);
/** Come-out roll: 7 or 11 wins, 2, 3 or 12 is craps, anything else is the point. Then the point wins and a 7 loses. */
export function settle(r, a, b) {
  const n = a + b, T = r.table, what = call(a, b);
  if (!T.point) {
    if (n === 7 || n === 11) { coins(r, 16); say(r, `${what} Winner`, 'cash'); r.home?.table?.(r); return 'natural'; }
    if (n === 2 || n === 3 || n === 12) { for (let i = 0; i < 9; i++) { const q = r.rng() * TAU, d = i ? 50 + r.rng() * 210 : 0; r.warn(r.p.x + Math.cos(q) * d, r.p.y + Math.sin(q) * d, 58, 1.15 + i * .13, 12, { foes: true, erupt: 'dice' }); } say(r, `${what} That is craps. Look up`, 'sevenout'); return 'craps'; }
    T.point = n; say(r, `${what} The point is ${n}. Roll it again before a 7`); return 'point';
  }
  if (n === T.point) { T.point = 0; r.tally.points++; coins(r, 22, 2); r.drops.push({ kind: 'boost', boost: BOOSTS[Math.floor(r.rng() * BOOSTS.length)], x: r.p.x + 70, y: r.p.y + 30 }); say(r, `${what} Point made`, 'cash'); r.home?.table?.(r); return 'made'; }
  if (n === 7) { T.point = 0; const die = byId(ENEMIES, 'die'), k = Math.round(10 + r.t / 45); for (let i = 0; i < k; i++) r.spawn(die, ...r.rim(i / k * TAU)); say(r, 'Seven out! The dice are coming for you', 'sevenout'); return 'out'; }
  return 'again';
}

/** What a Poopond is good for. */
export const POOPONDS = [
  { id: 'bogo', name: 'Buy One, Get One', text: 'Weapons fire much faster', time: 8, mods: { cd: -.4 } },
  { id: 'half', name: 'Half Off', text: 'Enemies on screen lose half their health', now(r) { r.near(r.p.x, r.p.y, 560, e => r.hurt(e, e.boss ? e.max * .02 : e.hp * .5, { plain: true })); r.waves.push({ x: r.p.x, y: r.p.y, r: 540, life: .4, max: .4, kind: 'pop' }); } },
  { id: 'sample', name: 'Free Sample', text: '+20% health', now(r) { r.tally.fed = true; r.heal(r.s.hp * .2); } },
  { id: 'cash', name: 'Cash Back', text: '15 coins', now(r) { coins(r, 15); } },
  { id: 'points', name: 'Double Points', text: 'Twice the experience', time: 12, mods: { xp: 1 } },
  { id: 'clear', name: 'Clearance', text: 'Everything must go', now(r) { r.splash(r.p.x, r.p.y, 300, 34 * r.might * (1 + r.t / 150), { k: 620, kind: 'clap' }); } },
  { id: 'old', name: 'Expired', text: 'This one ran out in 2009, and it is upset', now(r) { for (let i = 0; i < 6; i++) r.spawn(byId(ENEMIES, 'expired'), ...r.rim(i / 6 * TAU, 300)); } },
].map(d => ({ icon: 'poopond', ...d }));
/** One old one in twelve; the rest are evenly likely. */
const deal = r => r.rng() < 1 / 12 ? POOPONDS.at(-1) : POOPONDS[Math.floor(r.rng() * (POOPONDS.length - 1))];
export function redeem(r, d) { r.tally.pooponds++; if (d.now) { r.src = 'boost'; d.now(r); r.src = null; } else r.addEffect(d, false); say(r, `${d.name}: ${d.text}`, d.id === 'old' ? 'sevenout' : 'scan'); }

TASKS.settle = (r, { a, b }) => { r.table.last = { a, b, out: settle(r, a, b), at: r.t }; };
TASKS.backIn = r => { const list = r.foes.filter(f => f.from <= r.t / 60), n = Math.round(9 + r.t / 50); for (let i = 0; i < n; i++) r.spawn(list[i % list.length].def, ...r.rim(i / n * TAU)); say(r, 'Everybody back in!', 'whistle'); };
TASKS.online = r => { for (const e of r.enemies) { const dx = r.p.x - e.x, dy = r.p.y - e.y, d = Math.hypot(dx, dy); if (e.boss || e.dead || d < 210) continue; const go = Math.min(140, d - 180); e.x += dx / d * go; e.y += dy / d * go; } say(r, 'Back online. They are catching up', 'online'); };
const RULES = {
  dice(r) {
    const T = r.table ??= { at: 16, point: 0 }; T.rolling = r.t < T.shown; if (r.t < T.at) return; T.at = r.t + 19; T.shown = r.t + 1.3;
    const a = 1 + Math.floor(r.rng() * 6), b = 1 + Math.floor(r.rng() * 6), side = r.rng() < .5 ? -1 : 1;
    r.ents.push({ kind: 'dice', a, b, x: r.p.x + side * 130, y: r.p.y - 110, vx: 0, vy: 0, side, r: 30, age: 0, life: 3.6, hit: new Map(), seed: r.rng() * 9 });
    r.events.push({ e: 'rule', id: 'rattle' }); task(r, 1.3, 'settle', { a, b });
  },
  swim(r) {
    if (r.t < (r.swimAt ??= 52)) return; r.swimAt = r.t + 78; say(r, 'Adult swim! Everybody out', 'whistle');
    for (const e of r.enemies) if (!e.boss) e.fear = Math.max(e.fear || 0, 6);
    task(r, 7, 'backIn');
  },
  lag(r) {
    if (r.t < (r.lagAt ??= 34)) return; r.lagAt = r.t + 56; r.lagging = r.t + 3.4; r.tally.lag++; say(r, 'Connection lost', 'offline'); r.home?.lag?.(r);
    for (const e of r.enemies) if (!e.boss) e.stun = Math.max(e.stun || 0, 3.4);
    task(r, 3.4, 'online');
  },
  pooponds() {},
  slots: stepCommodus,
};
export function stepRules(r, dt = 0, input = {}) { if (r.stage.rule && !r.rush) RULES[r.stage.rule](r, dt, input); }
/** Called for every ordinary enemy that dies. */
export function leaves(r, e) { if (e.loot) for (let i = 0; i < e.loot; i++) r.drops.push({ kind: 'coin', value: 1, x: e.x + i * 14 - 14, y: e.y }); if (r.stage.rule !== 'pooponds' || r.t < (r.poopondAt ??= 9)) return; r.poopondAt = r.t + 14 + r.rng() * 7; r.drops.push({ kind: 'poopond', deal: deal(r), x: e.x, y: e.y }); }
