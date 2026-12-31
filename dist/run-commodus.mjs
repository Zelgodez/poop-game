// Commodus: the stage that is one big slot machine. The Oracle of Odds spins by itself every twenty seconds, and what
// it lands on happens to the room. Also here: favors, the floor's own hazards, Vinny "The Horn", the past-due tickets
// that call up Hades, and the man asleep behind the machines. No drawing: that is run-temple.mjs.
import { TASKS, task, dice } from './run-tasks.mjs';
import { HAZARDS, place } from './run-fight.mjs';
import { USE, as, ent, ring, touch, objectUnit } from './run-powers.mjs';
const TAU = Math.PI * 2, { cos, sin, min, max, hypot, floor, abs, atan2 } = Math;

// ---- The reels ---------------------------------------------------------------
/** One reel, ten stops. All three are the same. */
export const STRIP = ['coin', 'bolt', 'wave', 'coin', 'wheel', 'shield', 'coin', 'bolt', 'wave', 'seven'];
export const FACES = { coin: 'Coins', bolt: 'Lightning', wave: 'Tide', shield: 'Shield', wheel: 'Wheel', seven: 'Sevens' };
export const EVERY_SPIN = 20, SPIN = 1.25, STOPS = [.5, .85, 1.2], PRICE = 20, MAX_BUYS = 3, HOLD = .6, MAX_WARD = 3;
/** What three faces are worth. */
export function outcome(a, b, c) { const kind = a === b || a === c ? a : b === c ? b : null; return kind ? { kind, n: a === b && b === c ? 3 : 2 } : { kind: null, n: 1 }; }
const own = seed => dice('reels', seed); // the reels never touch the dice of the fight
const face = O => STRIP[floor(O.rng() * STRIP.length)];
const draw = (O, how) => { if (how?.triple) return [how.triple, how.triple, how.triple]; if (!how?.pair) return [face(O), face(O), face(O)]; const a = face(O); let c = face(O); while (c === a) c = face(O); return [[a, a, c], [a, c, a], [c, a, a]][floor(O.rng() * 3)]; };

TASKS.sack = (r, { x, y }) => { r.near(x, y, 95, e => { if (!e.boss) e.stun = max(e.stun || 0, 1.3); }); for (const s of [-1, 1]) r.drops.push({ kind: 'coin', value: 1, x: x + s * 16, y }); };
export const oracle = r => r.oracle ??= { rng: own(floor(r.rng() * 1e9)), x: 0, y: -250, next: 9, spin: null, queue: [], wheels: 0, favors: 0, pips: 0, bought: 0, hold: 0, held: false, last: null, jack: false, bonus: 0, note: null, hz: { at: 62, n: 0, last: '' }, bed: { x: 215, y: -70 }, vinny: { at: 45 + r.rng() * 45, quiet: 0, visits: 0, here: null, helped: 0 }, hunt: null, ledger: false };
const say = (r, text, id) => { r.events.push({ e: 'banner', text }); if (id) sound(r, id); }, sound = (r, id) => r.events.push({ e: 'rule', id });
const boss = r => r.enemies.find(e => e.boss && !e.mini && !e.dead), busy = r => r.meal || r.enemies.some(e => e.boss && !e.mini && !e.dead && (e.shield > r.t || e.entry > r.t));
const down = (r, id) => r.beaten.some(b => b.def.id === id);

// ---- The floor: the same everywhere, worked out from where you are -----------------
const mix = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
export const CELL_W = 820, CELL_H = 700, MEDAL = 460;
/** Three machines with stools in front, one bank to a cell. */
export function bank(i, j) { const x = i * CELL_W + CELL_W / 2 + (mix(i * 3.1 + j * 7.7) - .5) * 230, y = j * CELL_H + CELL_H / 2 + (mix(i * 5.3 + j * 2.9) - .5) * 190; return { x, y, seats: [-1, 0, 1].map(n => ({ x: x + n * 70, y: y + 38 })) }; }
export const statue = (i, j) => ({ x: i * CELL_W + 120 + mix(i * 9.1 + j) * 90, y: j * CELL_H + 610 - mix(i + j * 4.4) * 70, n: floor(mix(i * 2.7 + j * 8.3) * 4) });
export function banks(x, y, far = 1) { const a = floor(x / CELL_W), b = floor(y / CELL_H), out = []; for (let i = a - far; i <= a + far; i++) for (let j = b - far; j <= b + far; j++) out.push(bank(i, j)); return out; }
/** The brass medallion you stand on is where the next spin goes off. */
export function medal(x, y) { const m = { x: Math.round((x - MEDAL / 2) / MEDAL) * MEDAL + MEDAL / 2, y: Math.round((y - MEDAL / 2) / MEDAL) * MEDAL + MEDAL / 2 }; m.d = hypot(m.x - x, m.y - y); return m; }
/** Lit medallion first, then the thickest part of the crowd. */
export function aimed(r) {
  const m = medal(r.p.x, r.p.y); if (m.d < 130) return { x: m.x, y: m.y, medal: true };
  let best = null, n = -1; for (const e of r.closest(r.p.x, r.p.y, 16, 430)) { let k = e.boss ? 3 : 0; r.near(e.x, e.y, 120, () => k++); if (k > n) { n = k; best = e; } }
  return best ? { x: best.x, y: best.y } : { x: r.p.x + r.p.fx * 150, y: r.p.y + r.p.fy * 150 };
}

// ---- What the reels do ---------------------------------------------------------
const coins = (r, n, value = 1) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, d = 80 + i % 3 * 24; r.drops.push({ kind: 'coin', value, x: r.p.x + cos(a) * d, y: r.p.y + sin(a) * d }); } };
const sweep = (r, far) => { for (const d of r.drops) if (['coin', 'gem', 'food'].includes(d.kind) && hypot(d.x - r.p.x, d.y - r.p.y) < far) d.pull = max(d.pull || 0, 500); };
const guard = (r, n) => { const was = r.ward; r.ward = min(MAX_WARD, r.ward + n); if (r.ward > was) sound(r, 'ward'); };
const wheel = r => { oracle(r).wheels++; };
function strikes(r, t, n) { let at = t; const seen = new Set(), path = [{ x: t.x, y: t.y - 420 }, { x: t.x, y: t.y }]; for (let i = 0; i < n; i++) { const e = r.closest(at.x, at.y, 1, i ? 230 : 200, seen)[0]; if (!e) break; seen.add(e.id); path.push({ x: e.x, y: e.y }); r.hurt(e, objectUnit(r) * 6, { x: e.x, y: e.y }); at = e; } r.bolts.push({ path, life: .32 }); r.splash(t.x, t.y, 84, objectUnit(r) * 3, { kind: 'spark' }); }
const wash = (r, all) => { const lanes = r.ents.filter(h => HAZARDS.has(h.kind) || h.kind === 'belt').sort((a, b) => hypot(a.x - r.p.x, a.y - r.p.y) - hypot(b.x - r.p.x, b.y - r.p.y)); for (const h of all ? lanes : lanes.slice(0, 1)) h.life = 0; };
const MANY = { coin: 'coins', bolt: 'lightning bolts', wave: 'waves', shield: 'shields', wheel: 'wheels', seven: 'sevens' };
/** A free wheel is kept until its button is pressed. */
const treat = r => { oracle(r).favors++; r.events.push({ e: 'freewheel' }); };
const PAY = {
  coin(r, t, n) { const k = Math.round((n > 2 ? 24 : 8) * (r.home?.coins || 1)); coins(r, k); sweep(r, n > 2 ? 2000 : 340); return n > 2 ? `+${k} coins, and everything on the floor` : `+${k} coins`; },
  bolt(r, t, n) { strikes(r, t, n > 2 ? 7 : 3); if (n > 2) { r.foeShots.length = 0; r.splash(r.p.x, r.p.y, 330, objectUnit(r) * 3, { k: 420, kind: 'thunder' }); r.events.push({ e: 'clap' }); } return n > 2 ? 'Lightning hits everything near you' : 'Lightning hits your enemies'; },
  wave(r, t, n) { ring(r, t.x, t.y, n > 2 ? 520 : 240, objectUnit(r) * (n > 2 ? 4 : 2.4), { k: n > 2 ? 560 : 380, look: 'ice' }); r.waves.push({ x: t.x, y: t.y, r: n > 2 ? 520 : 240, life: .5, max: .5, kind: 'suds' }); wash(r, n > 2); return n > 2 ? 'A huge wave clears the floor' : 'A wave knocks your enemies back'; },
  shield(r, t, n) { guard(r, n > 2 ? 3 : 1); return n > 2 ? 'Your next 3 hits are blocked' : 'Your next hit is blocked'; },
  wheel(r, t, n) { wheel(r); if (n > 2) wheel(r); return n > 2 ? 'Two roulette wheels drop' : 'A roulette wheel drops'; },
  seven(r, t, n) {
    const O = oracle(r); if (n < 3) { treat(r); return 'A free wheel. Drop it when you like'; }
    O.jack = true; r.tally.jackpots++; coins(r, 30); sweep(r, 2000); wheel(r); wheel(r); guard(r, 3); O.bonus = 3; O.bonusAt = r.t + 2; r.events.push({ e: 'jackpot777' }); return 'JACKPOT! 3 bonus spins';
  },
};
/** The third reel has stopped. Good things first. */
export function settle(r, faces, t, how = {}) {
  const O = oracle(r), out = outcome(...faces); let text = '', why = ''; r.tally.spins++;
  if (out.kind) { why = how.by === 'vinny' ? 'Vinny tapped the machine' : `${out.n > 2 ? 'Three' : 'Two'} ${MANY[out.kind]} matched`; as(r, 'slots', () => { text = PAY[out.kind](r, t, out.n); }); sound(r, out.n > 2 ? out.kind === 'seven' ? 'jackpot' : 'bigwin' : 'win'); }
  else if (++O.pips >= 3) { O.pips = 0; treat(r); text = 'A free wheel. Drop it when you like'; why = 'Three misses in a row pay out'; sound(r, 'favor'); }
  else { const left = 3 - O.pips, fire = !busy(r) && !r.monster; text = fire ? 'No match. Dodge the payline!' : 'No match'; why = `${left} more ${left === 1 ? 'miss' : 'misses'} and you get a free wheel`; sound(r, 'ping'); if (fire) { DO.payline(r, O.hz); O.hz.n++; sound(r, 'payline'); } }
  for (const e of r.enemies) if (e.def.id === 'seatguard') e.plates = 0; // the bell knocks the plates off
  O.last = { faces, out, at: r.t, text, why, x: t.x, y: t.y, by: how.by }; r.events.push({ e: 'reels', faces, out, text, x: t.x, y: t.y }); r.home?.spin?.(r, out, O);
  if (how.by === 'vinny') { r.tally.vinnyGift++; const V = O.vinny.here; r.events.push({ e: 'vinny', what: 'win' }); if (V) { V.cheer = r.t; V.say = { text: 'The slot gods were good this time.', left: 3.4 }; } }
}
function stepReels(r, O, dt) {
  const s = O.spin;
  if (s) {
    s.age += dt; for (let i = 0; i < 3; i++) if (!s.stopped[i] && s.age >= STOPS[i]) { s.stopped[i] = true; sound(r, 'reel' + (i + 1)); if (!i) s.target = aimed(r); }
    if (s.age >= SPIN) { O.spin = null; settle(r, s.faces, s.target, s.how); } return;
  }
  if (busy(r)) return;
  const start = how => { O.spin = { age: 0, faces: draw(O, how), stopped: [false, false, false], target: null, how: how || {} }; sound(r, 'lever'); };
  if (O.queue.length && r.t > (O.last?.at ?? -9) + 1) return start(O.queue.shift());
  if (O.bonus > 0) { if (r.t >= O.bonusAt) { O.bonus--; r.tally.bonus++; O.bonusAt = r.t + 2; start({ pair: true, by: 'bonus' }); } return; } // the clock waits for the bonus
  if ((O.next -= dt) <= 0) { O.next = EVERY_SPIN - SPIN; start(); }
}
/** A favor is a wheel, now. Free ones go first; after that you hold the button and pay, three times a run. */
export const canBuy = r => { const O = oracle(r); return O.bought < MAX_BUYS && floor(r.coins) >= priceOf(r); };
/** What a wheel costs you. Regulars pay less. */
export const priceOf = r => r.home?.price || PRICE;
function stepFavor(r, O, dt, want) {
  if (want && !O.held) { if (O.favors > 0) { O.favors--; as(r, 'slots', () => wheel(r)); sound(r, 'favor'); } else if (canBuy(r)) O.hold = .001; else sound(r, 'nope'); }
  if (want && O.hold) { O.hold += dt / HOLD; if (O.hold >= 1) { O.hold = 0; if (canBuy(r)) { r.coins -= priceOf(r); O.bought++; wheel(r); sound(r, 'favor'); r.events.push({ e: 'bought', left: MAX_BUYS - O.bought }); } } }
  if (!want) O.hold = 0; O.held = want;
  // Two wheels at most; the rest wait their turn.
  if (O.wheels > 0 && r.ents.filter(e => e.kind === 'roulette').length < 2) { O.wheels--; const t = aimed(r); const more = r.ents.some(e => e.kind === 'roulette' && hypot(e.x - t.x, e.y - t.y) < 90); as(r, 'slots', () => USE.roulette(r, t.x + (more ? 150 : 0), t.y, objectUnit(r))); sound(r, 'wheel'); }
}

// ---- The house's own hazards ------------------------------------------------------
const owner = (id, name, dmg) => ({ dead: false, r: 0, x: 0, y: 0, dmg, late: 0, mini: true, def: { id, name, color: '#ffd24a' } });
export const HOUSE = { payline: owner('payline', 'A live payline', 13), change: owner('change', 'Loose change', 15) };
const hazard = (r, kind, who, o) => { const h = { kind, who, vx: 0, vy: 0, age: 0, hit: new Map(), seed: r.rng() * 9, color: '#ffd24a', dmg: who.dmg, house: true, ...o }; h.life = h.warm + h.live; r.ents.push(h); return h; };
const DO = {
  /** What a spin with no match costs: lines across the room. The first ones run flat, later ones on the slant too. */
  payline(r, H, n) { const k = min(3, 1 + floor(r.beaten.length / 2)), a = H.n % 2 && r.beaten.length ? (r.rng() < .5 ? -1 : 1) * .62 : 0, gap = 170; for (let i = 0; i < k; i++) { const off = (i - floor(k / 2)) * gap + (r.rng() - .5) * 40; hazard(r, 'lane', HOUSE.payline, { x: r.p.x - sin(a) * off, y: r.p.y + cos(a) * off, a, len: 760, rear: 760, wide: 27, warm: 1.4, live: .3, look: 'payline' }); } void n; },
  change(r) { const side = r.rng() < .5 ? -1 : 1, k = r.beaten.length > 3 ? 3 : 2, a0 = side < 0 ? 0 : Math.PI; for (let i = 0; i < k; i++) hazard(r, 'roller', HOUSE.change, { x: r.p.x + side * 430, y: r.p.y + (i - (k - 1) / 2) * 190 + (r.rng() - .5) * 50, a: a0 + (r.rng() - .5) * .25, v: 290, r: 33, warm: 1.2 + i * .25, live: 3, look: 'bigcoin', box: 0 }); },
  /** Three belts side by side. Two of them carry you along, one does not move. */
  belts(r) { const still = floor(r.rng() * 3), way = r.rng() < .5 ? -1 : 1; hazard(r, 'belt', HOUSE.payline, { x: r.p.x, y: r.p.y, dirs: [0, 1, 2].map(i => i === still ? 0 : i % 2 ? -way : way), len: 420, tall: 116, warm: 1.5, live: 4, r: 420 }); },
  sacks(r) { for (let i = 0; i < 3; i++) { const a = r.rng() * TAU, d = i ? 70 + r.rng() * 130 : 20, x = r.p.x + r.p.vx * .5 + cos(a) * d, y = r.p.y + r.p.vy * .5 + sin(a) * d, wait = 1.6 + i * .6; r.warn(x, y, 70, wait, 14, { foes: true, erupt: 'sack' }); task(r, wait, 'sack', { x, y }, { src: 'slots' }); } },
  /** Water through a trench in the floor. It moves whoever stands in it and hurts nobody. */
  flush(r) { const a = floor(r.rng() * 4) * Math.PI / 2 + .2; hazard(r, 'surge', HOUSE.payline, { x: r.p.x, y: r.p.y, a, len: 620, wide: 78, warm: 1.4, live: 2, r: 620 }); },
};
const WHEN = { change: r => down(r, 'humancondition'), belts: r => down(r, 'seatsaver'), sacks: r => down(r, 'slottech'), flush: r => down(r, 'midas') };
export const HAZARD_TEXT = { change: 'Loose change! Giant coins roll through', belts: 'Reel jam! The floor moves', sacks: 'Handpay! Sacks of coins fall', flush: 'Courtesy flush! The water carries you' };
const forced = r => r.wind || r.enemies.some(e => !e.dead && (e.pull > 0 || e.push > 0 || e.sucking > r.t)) || r.ents.some(h => h.kind === 'belt' || h.kind === 'surge');
function stepHazards(r, O, dt) {
  const H = O.hz, p = r.p;
  for (const h of r.ents) {
    if (!h.house || h.life <= 0) continue; const on = h.age >= h.warm;
    if (h.kind === 'lane' && on && !h.paid) { h.paid = true; const c = cos(h.a), s = sin(h.a); as(r, 'slots', () => r.near(p.x, p.y, 640, e => { if (abs((e.y - h.y) * c - (e.x - h.x) * s) < h.wide + e.r) r.hurt(e, objectUnit(r) * 4, { x: e.x, y: h.y }); })); r.events.push({ e: 'land' }); }
    if (h.kind === 'roller' && on) { const [x, y] = place(h, h.age); as(r, 'slots', () => touch(r, h, x, y, h.r, objectUnit(r) * 4, { k: 260 }, .5)); if (h.life < .1 && !h.tipped) { h.tipped = true; r.drops.push({ kind: 'coin', value: 5, big: true, x, y }); } }
    if (h.kind === 'belt' && on) { const push = (o, v) => { const dy = o.y - h.y, row = floor(dy / h.tall + 1.5); if (row >= 0 && row < 3 && abs(o.x - h.x) < h.len) o.x += h.dirs[row] * v * dt; }; if (p.dash <= 0) push(p, 158 * r.s.speed * .3); for (const e of r.enemies) if (!e.boss) push(e, 60); for (const d of r.drops) push(d, 60); }
    if (h.kind === 'surge' && on) { const c = cos(h.a), s = sin(h.a), u = min(1, h.life * 2), push = (o, v) => { const dx = o.x - h.x, dy = o.y - h.y; if (abs(dx * c + dy * s) < h.len && abs(dy * c - dx * s) < h.wide) { o.x += c * v * u * dt; o.y += s * v * u * dt; } }; if (p.dash <= 0) push(p, 120); for (const e of r.enemies) if (!e.boss) push(e, 260); for (const d of r.drops) push(d, 200); }
  }
  if (busy(r) || O.spin || r.monster) return; if ((H.at -= dt * (boss(r) ? .5 : 1)) > 0) return;
  const list = Object.keys(WHEN).filter(id => WHEN[id](r) && id !== H.last && !(['belts', 'flush'].includes(id) && forced(r))), id = list[floor(r.rng() * list.length)];
  H.at = max(8, 14 - r.t / 60 * .28); if (!id) return; H.last = Object.keys(WHEN).filter(k => WHEN[k](r)).length > 1 ? id : ''; O.note = { text: HAZARD_TEXT[id], at: r.t }; DO[id](r, H); H.n++; sound(r, id);
}

// ---- Vinny ---------------------------------------------------------------------
const LINES = ["Don't touch it. I know this machine.", 'I was sitting here before the flood.', 'You take it. I got a guy bringing me another.'], pick = (r, list) => list[floor(r.rng() * list.length)];
/** He comes in from somewhere you are not looking, sits at a machine, and leaves when he feels like it. Nobody bothers him. */
export function visit(r, O, plan) {
  const V = O.vinny, seats = banks(r.p.x, r.p.y).flatMap(b => b.seats).map(s => ({ ...s, d: hypot(s.x - r.p.x, (s.y - r.p.y) * 1.2) })).sort((a, b) => abs(a.d - 175) - abs(b.d - 175)), seat = seats[0], side = seat.x > r.p.x ? 1 : -1, quiet = V.quiet >= 2, u = r.rng();
  V.visits++; plan ??= quiet ? u < .6 ? 'gift' : 'tap' : u < .5 ? 'play' : u < .8 ? 'gift' : 'tap'; V.quiet = plan === 'play' ? V.quiet + 1 : 0;
  V.here = { x: seat.x + side * (r.viewR + 60), y: seat.y + 14, seat, side, state: 'in', t: 0, stay: 12 + r.rng() * 10, plan, act: 4 + r.rng() * 3, drink: r.rng() < .5 ? 'wine' : 'whiskey', taps: 0, step: 0, done: false, face: -side };
  return V.here;
}
const GIFTS = {
  guard(r) { guard(r, 3); return 'your next 3 hits are blocked'; },
  fire(r) { r.addEffect({ id: 'horntouch', name: 'Hot hand', icon: 'horn', mods: { cd: -.5 }, time: 8 }, false); return 'everything you own fires twice as fast'; },
  wheel(r) { as(r, 'slots', () => wheel(r)); sweep(r, 2000); return 'a roulette wheel, and everything on the floor'; },
};
/** His own machine: pull the lever, watch it spin, win a little or not. It pays him and nobody else. */
export const HIS = { pull: .35, stops: [1.1, 1.5, 1.9], show: 3.1 };
function play(v, t) {
  const g = v.game ??= { rng: own(floor(v.x * 7 + v.y * 13)), at: t + .5, faces: ['coin', 'seven', 'wave'], next: null, won: 0, pulls: 0 }, u = t - g.at;
  if (u >= 0 && !g.next) { g.next = [face(g), face(g), face(g)]; g.pulls++; }
  if (g.next && u >= HIS.stops[2]) { g.faces = g.next; g.next = null; const k = outcome(...g.faces); g.won = k.kind ? k.n : 0; g.wonAt = t; g.at = t + HIS.show - HIS.stops[2]; }
}
function stepVinny(r, O, dt) {
  const V = O.vinny; let v = V.here;
  for (const g of r.ents) if (g.kind === 'lucky' && !g.done) { const dx = r.p.x - g.x, dy = r.p.y - g.y, d = hypot(dx, dy) || 1, go = min(d, (260 + g.age * 260) * dt); if (g.age > .25) { g.x += dx / d * go; g.y += dy / d * go; } if (d < r.radius + 14 || g.life < .1) { g.done = true; g.life = 0; r.events.push({ e: 'vinny', what: 'gift' }); const text = GIFTS[g.gift](r); say(r, `A gift from Vinny: ${text}`, 'gift'); } }
  if (!v) { if (!busy(r) && (V.at -= dt * (r.home?.friend || 1)) <= 0) visit(r, O); return; }
  v.t += dt; if (v.say && (v.say.left -= dt) <= 0) v.say = null;
  const far = hypot(v.x - r.p.x, v.y - r.p.y), gone = () => { V.here = null; V.at = 100 + r.rng() * 80; };
  const walk = (x, y) => { const dx = x - v.x, dy = y - v.y, d = hypot(dx, dy), go = min(d, 150 * dt); if (d > .5) { v.x += dx / d * go; v.y += dy / d * go; v.step += go; if (abs(dx) > 1) v.face = dx < 0 ? -1 : 1; } return d < 3; };
  if (v.state === 'in' && walk(v.seat.x, v.seat.y)) { v.state = 'sit'; v.t = 0; v.x = v.seat.x; v.y = v.seat.y; }
  else if (v.state === 'sit') {
    play(v, r.t); if (!v.seen && v.game?.pulls && far < 420) { v.seen = true; r.tally.vinny++; r.events.push({ e: 'vinny', what: 'play' }); }
    if (!v.nod && far < 130) { v.nod = r.t; if (!v.say) v.say = { text: r.enemies.some(e => e.def.id === 'zeus' && e.boss && !e.dead) ? "Zeus, you're leaning on my chair." : pick(r, LINES), left: 3 }; }
    if (!v.done && v.t > v.act && v.plan === 'gift') { if (!v.jingle) { v.jingle = r.t; sound(r, 'horn'); } else if (r.t > v.jingle + .8) { v.done = true; V.helped++; v.toss = r.t; as(r, 'slots', () => ent(r, 'lucky', v.x, v.y - 40, { life: 7, gift: pick(r, Object.keys(GIFTS)) })); } }
    if (!v.done && v.t > v.act && v.plan === 'tap' && !O.spin && !O.bonus && !O.queue.length) { v.tapAt ??= r.t; if (v.taps < 2 && r.t > v.tapAt + v.taps * .45) { v.taps++; sound(r, 'tap'); } if (v.taps === 2 && r.t > v.tapAt + 1.1) { v.done = true; V.helped++; const seven = !O.jack && down(r, 'atlas'); O.queue.push({ triple: seven ? 'seven' : pick(r, ['bolt', 'wave', 'shield', 'wheel']), by: 'vinny' }); } }
    if ((v.t > v.stay && (v.plan === 'play' || v.done) && !(r.t - (v.cheer ?? -9) < 3.6) && !O.queue.some(q => q.by === 'vinny') && O.spin?.how.by !== 'vinny') || far > 1500) { v.state = 'out'; v.t = 0; }
  } else if (v.state === 'out') { walk(v.seat.x + v.side * 1600, v.seat.y + 14); if (far > r.viewR + 90 || v.t > 14) gone(); }
}

// ---- Past due: three stamped tickets and a ledger in the south cage ----------------
function stepHunt(r, O, dt) {
  const p = r.p; if (r.secretDone || !down(r, 'slottech')) { O.hunt = null; return; }
  if (!O.hunt) { if (boss(r) || r.t < (r.breather || 0) + 6) return; const a = r.rng() * TAU; O.hunt = { have: 0, stand: 0, cage: null, banks: [0, 1, 2].map(i => ({ x: p.x + cos(a + i / 3 * TAU) * 520, y: p.y + sin(a + i / 3 * TAU) * 470, state: 0, icon: 'ticket' })) }; say(r, 'Three machines are past due', 'pastdue'); }
  const H = O.hunt;
  for (const [i, b] of H.banks.entries()) {
    if (!b.state && hypot(b.x - p.x, b.y - p.y) < 210) { const open = r.foes.filter(f => f.from <= r.t / 60 && !['nest', 'flee', 'bomb'].includes(f.def.ai)).slice(-4), pack = []; for (let k = 0; k < 7; k++) { const e = r.spawn(open[k % open.length].def, b.x + cos(k / 7 * TAU) * 70, b.y + sin(k / 7 * TAU) * 70); if (e) { e.marked = i + 1; pack.push(e); } } if (pack.length) { b.pack = pack; b.state = 1; sound(r, 'pastdue'); } }
    if (b.state === 1 && b.pack.every(e => e.dead)) { b.state = 2; const e = b.pack.at(-1); r.drops.push({ kind: 'ticket', x: e.x, y: e.y }); b.pack = null; }
  }
  if (H.have >= 3 && !H.cage) { H.cage = { x: p.x, y: p.y + 430, icon: 'book' }; say(r, 'The south cage is open. Somebody left the ledger out', 'pastdue'); }
  if (H.cage && !O.ledger) { const near = hypot(H.cage.x - p.x, H.cage.y - p.y) < 62; H.stand = near ? H.stand + dt / 1.5 : 0; if (H.stand >= 1) { O.ledger = true; say(r, 'You opened the ledger. Somebody downstairs noticed', 'secret'); } }
}
/** Picked up a stamped ticket: called from Run.take. */
export function stamped(r) { const H = oracle(r).hunt; if (!H) return; H.have++; r.tally.tickets++; say(r, `Stamped ticket ${H.have} of 3`, 'stamp'); }
/** Places worth an arrow at the edge of the screen. */
export const errands = r => { const H = r.oracle?.hunt; if (!H || r.oracle.ledger) return []; return H.cage ? [{ ...H.cage, mark: H.cage.icon }] : H.banks.filter(b => b.state < 1).map(b => ({ x: b.x, y: b.y, mark: b.icon })); };

/** Where two of the bosses come from: one gets out of bed, one climbs out of the machine. */
export function bedside(r, def) {
  const O = r.oracle; if (!O || r.rush) return null; const near = q => hypot(q.x - r.p.x, q.y - r.p.y) < 620 && hypot(q.x - r.p.x, q.y - r.p.y) > 150;
  if (def.id === 'humancondition') { const b = O.bed; O.bed = null; return b && near(b) ? [b.x, b.y] : null; }
  if (def.id === 'zeus') { O.taken = true; return near(O) ? [O.x, O.y] : null; } return null;
}

export function stepCommodus(r, dt, input) {
  const O = oracle(r), p = r.p; if (O.taken && !r.enemies.some(e => e.def.id === 'zeus' && e.boss && !e.dead)) O.taken = false;
  if (hypot(O.x - p.x, O.y - p.y) > r.viewR + 330) { O.x = p.x + p.fx * 330; O.y = p.y + (p.fy > .3 ? 1 : -1) * (r.viewR + 160); } // it is always somewhere nearby
  O.awake = r.beaten.length >= 3; O.aim = aimed(r);
  stepReels(r, O, dt); stepFavor(r, O, dt, !!input.favor); stepHazards(r, O, dt); stepVinny(r, O, dt); if (!r.monster) stepHunt(r, O, dt);
  // Harpies pick your coins up before you do, and give them back with interest in noise.
  for (const e of r.enemies) if (e.def.id === 'harpy' && !e.dead && !((e.loot || 0) >= 3)) for (const d of r.drops) if (d.kind === 'coin' && !d.big && (d.value || 1) < 2 && !d.gone && hypot(d.x - e.x, d.y - e.y) < e.r + 14) { d.gone = true; e.loot = (e.loot || 0) + 1; break; }
  if (r.drops.some(d => d.gone)) r.drops = r.drops.filter(d => !d.gone);
  // A wheel at his feet throws Zeus off his timing.
  for (const w of r.ents) if (w.kind === 'roulette') r.near(w.x, w.y, 82, e => { if (e.def.id === 'zeus' && e.boss && !e.mini) { e.clock = min(4, e.clock + dt * .8); if (!(e.axle > r.t)) { e.axle = r.t + 6; e.say = { text: 'WHO PUT A WHEEL THERE?', left: 1.6 }; } } });
}
