// The nine hidden butts: how they are found, how they get about, and their supers. Vinny himself stays what he was: a man
// nobody can hurt. The Made Man is only a tribute. Like run-sim.mjs this has no drawing; run-cast7.mjs draws it.
import { TASKS, task } from './run-tasks.mjs';
import { BUTTS, STAGES, WEAPONS, byId } from './run-data.mjs';
import { MOVES, ARMS } from './run-more.mjs';
import { SUPERS, MOVERS, ST, ent, touch, effect, ring, shot, suck, unit, cloud, USE, as, objectUnit } from './run-powers.mjs';
const TAU = Math.PI * 2, { cos, sin, hypot, atan2, min, max, floor } = Math;
const wave = (r, x, y, rad, kind, life = .3) => r.waves.push({ x, y, r: rad, life, max: life, kind });
const say = (r, text) => r.events.push({ e: 'home', text });
const pick = (r, l) => l[floor(r.rng() * l.length)];
const coins = (r, n) => { for (let i = 0; i < n; i++) { const a = r.rng() * TAU, d = 60 + r.rng() * 120; r.drops.push({ kind: 'coin', value: 1, x: r.p.x + cos(a) * d, y: r.p.y + sin(a) * d }); } };

// ---- Finding them ----------------------------------------------------------------
export const HIDDEN = BUTTS.filter(b => b.secret);
/** Things seen in one run or another that count towards a hidden butt. The rest is read from the save itself. */
export const CLUES = ['popcorn', 'logjam', 'mothership', 'spotless', 'feast', 'six', 'v-play', 'v-gift', 'v-win', 'v-zeus'];
export const loadClues = x => (Array.isArray(x) ? x : []).filter((c, i, l) => CLUES.includes(c) && l.indexOf(c) === i);
export const loadFound = x => (Array.isArray(x) ? x : []).filter((id, i, l) => HIDDEN.some(b => b.id === id) && l.indexOf(id) === i);
const clue = (s, id) => s.clues?.includes(id) ? 1 : 0, beat = (s, id) => (s.trophies?.[id]?.n || 0) > 0 ? 1 : 0;
const finals = STAGES.map(x => x.bosses.at(-1));
/** What each one takes: steps are what is told once it is found, hint is all that is told before. */
export const PATHS = {
  kernel: { hint: 'Something in the corn is under a lot of pressure.', steps: s => [['Evolve Corn Mines', clue(s, 'popcorn')], ['Evolve Poop Lob, the other half of the Corn Dog', clue(s, 'logjam')]] },
  abduct: { hint: 'The Mothership only takes home what it cannot touch.', steps: s => [['Defeat The Mothership without taking damage while it is there', clue(s, 'mothership')]] },
  unseen: { hint: 'What if nobody in the Haunted Bathroom ever laid a hand on you?', steps: s => [['Win in the Haunted Bathroom without taking any damage', clue(s, 'spotless')]] },
  pit: { hint: 'Eat. Then eat more. There is a bottom to this somewhere.', steps: s => [['Eat 100 pieces of food in one run', clue(s, 'feast')]] },
  goldthrone: { hint: 'Every stage has one boss who gets the last word.', steps: s => finals.map(id => [id, beat(s, id)]) },
  holy: { hint: 'A sacred animal, in the least sacred bathroom there is.', steps: s => [['Win in the Bathroom of the Damned with Holy Cow', (s.stats?.butts?.cow?.stages?.hell?.wins || 0) > 0 || s.mastery?.hell?.butts?.includes('cow') ? 1 : 0]] },
  theseus: { hint: 'If you replace every last part of it, is it still your butt?', steps: s => [['Win a run with six evolved weapons', clue(s, 'six')]] },
  house: { hint: 'Two rooms with dice and slots. Stay in both until the very end.', steps: s => [['Win at The Craps Table', s.cleared?.craps === undefined ? 0 : 1], ['Win in Commodus', s.cleared?.commodus === undefined ? 0 : 1], ['Beat the overtime monster of The Craps Table', s.monsters?.includes(MONSTER.craps) ? 1 : 0], ['Beat the overtime monster of Commodus', s.monsters?.includes(MONSTER.commodus) ? 1 : 0]] },
  made: { hint: 'The man with the gold horn is watching how you treat him. Keep him company.', steps: s => [['See Vinny play the slots', clue(s, 'v-play')], ['Catch something Vinny throws you', clue(s, 'v-gift')], ['See one of his sure wins', clue(s, 'v-win')], ['Defeat Zeus', beat(s, 'zeus') || clue(s, 'v-zeus')]] },
};
const MONSTER = { craps: 'highroller', commodus: 'typhon' };
/** Names of the bosses are filled in by the screens, which know them all. */
export const path = (b, s) => { const steps = PATHS[b.id].steps(s), have = steps.filter(q => q[1]).length; return { hint: PATHS[b.id].hint, steps, have, of: steps.length, done: have >= steps.length }; };
/** Adds whatever this run has shown to the save. Returns the butts that were found just now. */
export function discover(save, run, events = []) {
  save.clues ??= []; save.found ??= []; if (run?.test || run?.mode === 'daily') return [];
  const add = id => { if (!save.clues.includes(id)) save.clues.push(id); };
  if (run) {
    for (const w of run.weapons) if (w.evo) { if (w.id === 'corn') add('popcorn'); if (w.id === 'lob') add('logjam'); }
    if (run.tally.food >= 100) add('feast'); if (run.won && !run.mode) { if (run.weapons.filter(w => w.evo).length >= 6) add('six'); if (run.stage.id === 'haunted' && run.tally.cleanWin) add('spotless'); }
    for (const e of events) { if (e.e === 'bossdown' && e.def.id === 'ufo' && e.clean) add('mothership'); if (e.e === 'bossdown' && e.def.id === 'zeus') add('v-zeus'); if (e.e === 'vinny') add('v-' + e.what); }
  }
  const got = HIDDEN.filter(b => !save.found.includes(b.id) && path(b, save).done); for (const b of got) save.found.push(b.id); return got;
}

// ---- Ways of moving -----------------------------------------------------------------
const pop = (r, x, y, dmg, rad = 74) => { if (r.blasts.length < 60) r.blasts.push({ src: 'body', x, y, r: rad * r.s.area ** .5, dmg, at: r.t + .18, from: r.t, w: null, st: ST, kind: 'popped' }); };
const bodyHit = (r, k) => k * r.might * (1 + r.t / 240);
/** Bosses that were beaten this run come back on your side. Before that, a small copy of whoever is due first. */
function ally(r, life, i = 0) {
  const list = r.beaten.length ? r.beaten.map(b => b.def) : [r.sched[0] && r.stage.bosses[0] ? byId(ALL.bosses, r.stage.bosses[0]) : null].filter(Boolean); if (!list.length) return null;
  const def = list[(r.called = (r.called || 0) + 1) % list.length], a = r.rng() * TAU + i; wave(r, r.p.x + cos(a) * 80, r.p.y + sin(a) * 80, 60, 'ice', .4);
  return ent(r, 'ally', r.p.x + cos(a) * 80, r.p.y + sin(a) * 80, { src: r.src || 'body', def, r: 40, life, max: life, dmg: bodyHit(r, 15) });
}
export const ALL = { bosses: [] };
/** Six games, one after another. */
export const GAMES = [['dice', 'Dice'], ['cardfan', 'Blackjack'], ['wheel', 'Roulette'], ['seven', 'Slots']];
Object.assign(MOVES, {
  popping(r) { const p = r.p; if (p.air > 0) p.wasUp = true; else if (p.wasUp) { p.wasUp = false; for (let i = 0; i < 3; i++) { const a = r.rng() * TAU; shot(r, p.x, p.y, a, 260, 9, bodyHit(r, 6), 'popcorn', { src: 'body', pierce: 1, life: .55 }); } } },
  hover(r, m, dt) {
    const p = r.p; p.beam = (p.beam ?? 1.5) - dt; for (const e of r.enemies) if (e.taken) { if (e.dead) { e.taken = 0; continue; } e.stun = max(e.stun || 0, .15); e.high = min(120, (r.t - e.taken) * 95); e.x += (p.x - e.x) * dt * 1.6; e.y += (p.y - e.y) * dt * 1.6; if (r.t - e.taken > 1.25) { e.taken = 0; e.high = 0; e.shrunk = true; r.heal(.5); r.kill(e, 'body'); wave(r, e.x, e.y, 46, 'blink'); } }
    if (p.beam > 0) return; const got = r.closest(p.x, p.y, 12, 230).filter(e => !e.boss && !e.elite && !e.taken && !e.charm).slice(0, 2 + floor(r.t / 240)); p.beam = got.length ? m.beam : .4; for (const e of got) e.taken = r.t;
  },
  sneak(r, m, dt) {
    const p = r.p; p.fade = (p.fade ?? 4) - dt; p.hidden = max(0, (p.hidden || 0) - dt); if (p.fade <= 0) { p.fade = m.fade.every; p.hidden = m.fade.time; r.events.push({ e: 'phased' }); }
    if (p.hidden > 0) for (const e of r.enemies) if (!e.boss) e.lost = max(e.lost || 0, r.t + .3);
  },
  gulp(r, m, dt) {
    const p = r.p; p.chew = max(0, (p.chew || 0) - dt); r.near(p.x, p.y, 112 * r.s.area ** .5, e => { if (e.boss || e.hp > e.max * (e.elite ? .15 : .3) || e.charm) return; e.shrunk = true; p.chew = .3; p.eaten = (p.eaten || 0) + 1; if (p.eaten % 6 === 0) r.heal(2); r.kill(e, 'body'); });
  },
  reign(r, m, dt) { const p = r.p; p.call = (p.call ?? 5) - dt; if (p.call > 0) return; p.call = m.call; if (as2(r, 'body', () => ally(r, 9))) say(r, 'You may approach'); },
  bless(r, m, dt) {
    const p = r.p; p.grace = (p.grace ?? 6) - dt; if (p.grace <= 0) { p.grace = m.grace; if (r.ward < 1) { r.ward = 1; r.events.push({ e: 'phased' }); } r.heal(r.s.hp * .03); wave(r, p.x, p.y, 90, 'holy', .5); r.near(p.x, p.y, 120, e => { if (!e.boss) e.fear = max(e.fear || 0, 1); }); }
  },
  refit(r) { const n = r.weapons.length * 10 + r.weapons.filter(w => w.evo).length; if (n !== r.p.parts) { r.p.parts = n; r.p.gear = r.weapons.map(w => { const d = byId(WEAPONS, w.id); return { icon: w.evo ? d.evo.icon : d.icon, evo: w.evo }; }); r.recalc(); } },
  croupier(r, m, dt) {
    const p = r.p; p.turnAt = (p.turnAt ?? 0) - dt; if (p.turnAt > 0) return; p.game = ((p.game ?? -1) + 1) % GAMES.length; p.turnAt = m.game; const [icon, name] = GAMES[p.game], put = mods => r.addEffect({ id: 'table', name, icon, time: m.game, mods }, false); say(r, name);
    if (p.game === 0) put({ crit: .25 }); if (p.game === 1) { put({ cd: -.22 }); r.ward = max(r.ward, 1); } if (p.game === 2) { put({ area: .15 }); const f = r.closest(p.x, p.y, 1, 400)[0]; as(r, 'body', () => ent(r, 'roulette', f ? f.x : p.x + 120, f ? f.y : p.y, { life: 4, dmg: unit(r) * .22 })); } if (p.game === 3) { put({ gold: .5, luck: .3 }); coins(r, 5); }
  },
  swagger(r, m) { r.near(r.p.x, r.p.y, 150, e => { if (!e.boss) e.chill = max(e.chill || 0, .2); }); void m; },
});
const as2 = (r, src, fn) => { let out; as(r, src, () => { out = fn(); }); return out; };
/** The Butt of Theseus is as good as what it is made of. Called from Run.recalc. */
export const partsOf = r => { const n = r.weapons?.length || 0, evo = r.weapons?.filter(w => w.evo).length || 0; return { might: n * .02 + evo * .06, hp: n * 6 + evo * 6, armor: evo * .5, speed: evo * .02 }; };
/** An enemy died. Called from Run.kill. */
export function slain(r, e, src) {
  if (r.style.kernels && !e.boss && src !== 'foe' && r.rng() < r.style.kernels) pop(r, e.x, e.y, bodyHit(r, 13));
}

// ---- The weapon -------------------------------------------------------------------
ARMS.drinks = (r, w, st) => { const p = r.p, foes = r.closest(p.x, p.y, st.n * 2, 380); if (!foes.length) return false; for (let i = 0; i < st.n; i++) { const f = foes[i % foes.length], wine = (r.poured = (r.poured || 0) + 1) % 2 === 1; ent(r, 'toast', p.x, p.y, { src: w.id, w, st, x0: p.x, y0: p.y, tx: f.x + (r.rng() - .5) * 40, ty: f.y + (r.rng() - .5) * 40, wine, wait: i * .1, life: .5, max: .5, r: 50 * st.area, dmg: st.dmg, evo: w.evo }); } };
const puddle = (r, e, look, dmg, extra, life) => r.zones.push({ src: e.src, x: e.x, y: e.y, r: e.r, life, max: life, tick: .2, every: .4, dmg, st: { ...e.st, extra: { ...e.st?.extra, ...extra } }, w: e.w, kind: 'trail', look, seed: r.rng() * 9 });
TASKS.blaze = (r, { at, life }) => { puddle(r, at, 'blaze', at.dmg * .5, { burn: .6 }, life * .8); wave(r, at.x, at.y, at.r, 'fire'); };
Object.assign(MOVERS, {
  toast(r, e) {
    const q = 1 - max(0, e.life) / e.max; e.x = e.x0 + (e.tx - e.x0) * q; e.y = e.y0 + (e.ty - e.y0) * q; e.high = sin(q * Math.PI) * 60; if (e.life > 0 || e.done) return; e.done = true; const life = (e.evo ? 4.2 : 3) * r.s.dur; touch(r, e, e.x, e.y, e.r, e.dmg, { w: e.w, st: e.st, k: 60 }); r.events.push({ e: 'clink' });
    if (e.wine) puddle(r, e, 'wine', e.dmg * .22, { chill: 1 }, life); else { puddle(r, e, 'whiskey', e.dmg * .12, {}, e.evo ? .5 : .9); const at = { ...e }; task(r, e.evo ? .45 : .8, 'blaze', { at, life }, { src: e.src }); }
  },
  ally(r, e, dt) {
    const f = r.closest(e.x, e.y, 1, 460)[0], p = r.p, tx = f ? f.x : p.x - p.fx * 70, ty = f ? f.y : p.y - 50, d = hypot(tx - e.x, ty - e.y) || 1, v = f || d > 40 ? 190 : 0; if (hypot(p.x - e.x, p.y - e.y) > 620) { e.x = p.x + 60; e.y = p.y; } e.x += (tx - e.x) / d * min(d, v * dt); e.y += (ty - e.y) / d * min(d, v * dt); e.face = tx < e.x ? -1 : 1;
    e.slam = (e.slam ?? .5) - dt; if (f && d < 95 && e.slam <= 0) { e.slam = .8; e.hop = r.t; touch(r, e, e.x, e.y, 105, e.dmg * 2.2, { k: 260 }, .5); wave(r, e.x, e.y, 105, 'clap', .3); r.events.push({ e: 'land' }); }
  },
  /** Vinny, making a call. He walks in, looks around, dials, and somebody owes him a favor. */
  guy(r, e, dt) {
    e.t = (e.t || 0) + dt; const p = r.p, side = e.side, stop = { x: e.sx, y: e.sy }, walk = (x, y, v) => { const dx = x - e.x, dy = y - e.y, d = hypot(dx, dy), go = min(d, v * dt); if (d > 1) { e.x += dx / d * go; e.y += dy / d * go; e.step = (e.step || 0) + go; e.face = dx < 0 ? -1 : 1; } return d < 4; };
    if (e.state === 'in') { if (walk(stop.x, stop.y, 330)) { e.state = 'call'; e.at = e.t; e.face = p.x < e.x ? -1 : 1; e.say = 'I know a guy.'; } }
    else if (e.state === 'call' && e.t > e.at + 1) {
      e.state = 'wait'; e.at = e.t; e.say = 'The slot gods were good this time.';
      if (r.oracle && r.stage.slots) { r.oracle.queue.push({ triple: pick(r, ['bolt', 'wave', 'coin', 'seven']), by: 'vinny' }); }
      else ent(r, 'portable', e.x + side * 96, e.y + 6, { src: 'super', from: side * 700, life: 5, max: 5, face: pick(r, ['bolt', 'coin', 'wheel', 'seven']) });
      r.near(p.x, p.y, 420, f => effect(f, { stun: 1.6 }));
    } else if (e.state === 'wait' && e.t > e.at + 3) { e.say = ''; e.state = 'out'; } else if (e.state === 'out') { walk(p.x + side * 1500, e.y, 300); if (hypot(p.x - e.x, p.y - e.y) > r.viewR + 80) e.life = 0; }
  },
  portable(r, e) {
    if (e.age < 1.9 || e.paid) return; e.paid = true; const u = unit(r); r.events.push({ e: 'rule', id: 'bigwin' });
    coins(r, 14); const hits = r.closest(r.p.x, r.p.y, 14, 520); r.bolts.push({ path: [{ x: e.x, y: e.y - 40 }, ...hits.slice(0, 7).map(f => ({ x: f.x, y: f.y }))], life: .4 }); for (const f of hits) r.hurt(f, u * 7, { src: 'super' }); ring(r, e.x, e.y, 480, u * 3, { k: 420, look: 'gold' });
    if (e.face === 'wheel' || e.face === 'seven') for (const s of [-1, 1]) as(r, 'super', () => USE.roulette(r, r.p.x + s * 150, r.p.y, u * .8)); if (e.face === 'coin' || e.face === 'seven') coins(r, 16); if (e.face === 'bolt' || e.face === 'seven') { r.foeShots.length = 0; r.splash(r.p.x, r.p.y, 420, u * 5, { k: 420, kind: 'thunder', src: 'super' }); }
  },
  abductor(r, e, dt) { const f = r.closest(e.x, e.y, 1, 600)[0], p = r.p, tx = f ? f.x : p.x, ty = f ? f.y : p.y, d = hypot(tx - e.x, ty - e.y) || 1; e.x += (tx - e.x) / d * min(d, 260 * dt); e.y += (ty - e.y) / d * min(d, 260 * dt); r.near(e.x, e.y, 150, o => { if (o.boss) { if ((o.hit.beam || 0) < r.t) { o.hit.beam = r.t + .25; r.hurt(o, unit(r) * 1.1, { src: 'super' }); } } else if (!o.taken && !o.charm) o.taken = r.t - .4; }); },
});

// ---- Supers ---------------------------------------------------------------------
Object.assign(SUPERS, {
  kernel: { time: 3, every: .09, tick(r, u) { const a = r.rng() * TAU, d = 50 + r.rng() * 330; r.blasts.push({ src: 'super', x: r.p.x + cos(a) * d, y: r.p.y + sin(a) * d, r: 84, dmg: u * 2.6, at: r.t + .15, from: r.t, w: null, st: ST, kind: 'popped' }); }, end(r, u) { ring(r, r.p.x, r.p.y, 420, u * 3, { k: 500, look: 'gold' }); } },
  abduct: { time: 4.5, start(r) { ent(r, 'abductor', r.p.x, r.p.y - 40, { life: 4.5, max: 4.5 }); } },
  unseen: { time: 5, start(r) { r.addEffect({ id: 'nobody', name: 'Nobody here', icon: 'unseen', time: 5, mods: { might: .6, crit: .3, speed: .2 } }, false); r.p.hidden = max(r.p.hidden || 0, 5); }, step(r) { for (const e of r.enemies) e.lost = max(e.lost || 0, r.t + .3); r.p.hurt = max(r.p.hurt, .1); }, every: .35, tick(r, u) { const f = r.closest(r.p.x, r.p.y, 5, 260); for (const e of f) r.hurt(e, u * 1.8, { k: 80 }); if (f.length) r.bolts.push({ path: [{ x: r.p.x, y: r.p.y }, { x: f[0].x, y: f[0].y }], life: .15 }); } },
  pit: { time: 3.2, step(r, u, s, dt) { const p = r.p; suck(r, p, 520, 520, dt); r.near(p.x, p.y, 120, e => { if (!e.boss && e.hp < e.max * .75) { e.shrunk = true; p.chew = .3; r.kill(e, 'super'); r.heal(.6); } }); }, every: .3, tick(r, u) { r.near(r.p.x, r.p.y, 170, e => r.hurt(e, u * 1.7)); }, end(r, u) { ring(r, r.p.x, r.p.y, 460, u * 3, { k: 700, look: 'boom' }); r.events.push({ e: 'burp' }); } },
  goldthrone: { time: .8, start(r, u) { for (let i = 0; i < min(6, 3 + floor(r.beaten.length / 2)); i++) { const a = as2(r, 'super', () => ally(r, 11, i * 1.3)); if (a) a.dmg = u * 1.5; } ring(r, r.p.x, r.p.y, 330, u * 3, { k: 300, look: 'gold' }); } },
  holy: { time: 2.4, start(r) { r.heal(r.s.hp * .4); r.ward = max(r.ward, 3); r.foeShots.length = 0; for (const e of [...r.effects]) if (e.bad) e.left = 0; }, every: .3, tick(r, u) { r.near(r.p.x, r.p.y, 330, e => { r.hurt(e, u * 1.5, { k: 60 }); if (!e.boss) e.fear = max(e.fear || 0, 1.2); }); wave(r, r.p.x, r.p.y, 330, 'holy', .4); } },
  theseus: { time: 3.6, every: .6, tick(r, u, s) { const w = r.weapons[s.n % (r.weapons.length || 1)]; if (w) { const was = [w.evo, w.level]; w.evo = true; w.level = 8; r.fire(w, r.stat(w)); [w.evo, w.level] = was; } r.splash(r.p.x, r.p.y, 200, u * 2.6, { k: 220, kind: 'clap' }); for (let i = 0; i < 8; i++) shot(r, r.p.x, r.p.y, i / 8 * TAU + s.n * .3, 420, 11, u * .9, 'shard', { pierce: 4, life: .9 }); } },
  house: { time: 3, start(r, u) { const game = pick(r, ['dice', 'cards', 'wheels', 'jackpot']); r.sup.game = game; say(r, { dice: 'Hard ways!', cards: 'Blackjack!', wheels: 'Double zero!', jackpot: 'Jackpot!' }[game]); if (game === 'wheels') for (let i = 0; i < 3; i++) USE.roulette(r, r.p.x + cos(i * 2.1) * 170, r.p.y + sin(i * 2.1) * 170, u * .8); if (game === 'cards') { r.ward = max(r.ward, 2); for (let i = 0; i < 21; i++) shot(r, r.p.x, r.p.y, i / 21 * TAU, 380, 13, u * 2.4, 'paperwork', { pierce: 6, life: 1.4 }); } if (game === 'jackpot') { coins(r, 24); ent(r, 'bigslot', r.p.x, r.p.y - 150, { life: 3, max: 3 }); } }, every: .3, tick(r, u, s) { if (s.game === 'dice') for (const e of r.closest(r.p.x, r.p.y, 3, 420)) r.blasts.push({ src: 'super', x: e.x, y: e.y, r: 90, dmg: u * 1.6, at: r.t + .2, from: r.t, w: null, st: ST, kind: 'coinfall' }); else r.near(r.p.x, r.p.y, 300, e => r.hurt(e, u * .8)); if (s.game === 'jackpot') for (const e of r.closest(r.p.x, r.p.y, 5, 460)) r.hurt(e, u * 1.6); } },
  made: { time: 1, start(r, u) { const side = r.rng() < .5 ? -1 : 1, x = r.p.x + side * 120, y = r.p.y - 50; ent(r, 'guy', r.p.x + side * (r.viewR * .8), y, { state: 'in', side, sx: x, sy: y, life: 30, drink: r.rng() < .5 ? 'wine' : 'whiskey', step: 0 }); r.near(r.p.x, r.p.y, 260, e => r.hurt(e, u * 3, { k: 420 })); wave(r, r.p.x, r.p.y, 260, 'clap'); } },
});
void cloud; void objectUnit;
