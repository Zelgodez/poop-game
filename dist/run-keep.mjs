// A run, put away and picked up again. pack() turns everything in it into plain text-friendly data, unpack() builds the
// same run back. What never changes (enemies, butts, stages, outfits) is written as a name such as 'data/ENEMIES/germ',
// so an updated game gives a kept run its updated enemies. If a name is gone, or anything else does not fit, unpack()
// throws and the caller ends the run; what it earned has been paid by then.
import * as data from './run-data.mjs';
import * as lore from './run-lore.mjs';
import * as monsters from './run-monsters.mjs';
import * as sim from './run-sim.mjs';
import * as fight from './run-fight.mjs';
import * as powers from './run-powers.mjs';
import * as homes from './run-homes.mjs';
import * as secrets from './run-secrets.mjs';
import * as more from './run-more.mjs';
import * as boss from './run-boss.mjs';
import * as rules from './run-rules.mjs';
import * as commodus from './run-commodus.mjs';
import * as dossier from './run-dossier.mjs';
import * as goals from './run-goals.mjs';
import { dice } from './run-tasks.mjs';

/** Raise this when an update changes how a run works so much that an old one cannot go on. */
export const FORMAT = 1;
const SHELVES = { data, lore, monsters, sim, fight, powers, homes, secrets, more, boss, rules, commodus, dossier, goals };
let names = null, things = null;
/** Every fixed thing in the game, by name and the other way round. */
function shelve() {
  names = new Map(); things = new Map();
  const put = (v, name, deep) => {
    if (!v || (typeof v !== 'object' && typeof v !== 'function') || names.has(v) || v instanceof Map || v instanceof Set) return; names.set(v, name); things.set(name, v); if (typeof v === 'function' || deep > 6) return;
    if (Array.isArray(v)) { const used = new Set(); v.forEach((x, i) => { const id = typeof x?.id === 'string' && !used.has(x.id) ? x.id : '#' + i; used.add(id); put(x, `${name}/${id}`, deep + 1); }); } else for (const k of Object.keys(v)) put(v[k], `${name}/${k}`, deep + 1);
  };
  for (const [shelf, all] of Object.entries(SHELVES)) for (const k of Object.keys(all).sort()) put(all[k], `${shelf}/${k}`, 0);
}

/** How things are written: a list of nodes. In a node a plain value stands for itself and a list for something special. */
export function pack(root) {
  if (!names) shelve(); const at = new Map(), nodes = [], cut = new Set();
  const write = (v, where) => {
    if (v === null || typeof v === 'string' || typeof v === 'boolean') return v;
    if (typeof v === 'number') return Number.isFinite(v) && !Object.is(v, -0) ? v : ['n', Object.is(v, -0) ? '-0' : String(v)];
    if (v === undefined) return ['u']; if (v === Math.random) return ['r']; if (typeof v === 'function' && v.dice) return ['r', ...v.dice];
    if (names.has(v)) return ['s', names.get(v)]; if (typeof v !== 'object') throw new Error(`cannot keep ${where}`);
    if (at.has(v)) return [at.get(v)]; const i = nodes.length; at.set(v, i); nodes.push(null); let node;
    if (Array.isArray(v)) node = ['a', ...v.map((x, j) => write(x, where))];
    else if (v instanceof Map) node = ['m', ...[...v].flatMap(([k, x]) => [write(k, where), write(x, where)])];
    else if (v instanceof Set) node = ['e', ...[...v].map(x => write(x, where))];
    else if (v instanceof sim.Run) {
      // Events have been seen. What a boss had planned is cut short: see settle().
      for (const q of v.plans) if (q.fn && q.who && !q.who.dead) cut.add(q.who);
      node = ['o', {}]; const own = { ...v, events: [], plans: v.plans.filter(q => !q.fn), cut: [...cut] }; for (const k of Object.keys(own)) node[1][k] = write(own[k], `run.${k}`);
    } else { const p = Object.getPrototypeOf(v); if (p !== Object.prototype && p !== null) throw new Error(`cannot keep ${where}`); node = ['p', {}]; for (const k of Object.keys(v)) node[1][k] = write(v[k], where + '.' + k); }
    nodes[i] = node; return [i];
  };
  write(root, 'it'); return { format: FORMAT, nodes };
}

export function unpack(kept) {
  if (!names) shelve(); if (kept?.format !== FORMAT || !Array.isArray(kept.nodes) || !kept.nodes.length) throw new Error('not a kept run');
  const made = kept.nodes.map(([kind]) => { switch (kind) { case 'a': return []; case 'm': return new Map(); case 'e': return new Set(); case 'o': return Object.create(sim.Run.prototype); case 'p': return {}; default: throw new Error('unknown node'); } });
  const read = v => {
    if (!Array.isArray(v)) return v; const [k, x, y] = v;
    if (typeof k === 'number') { if (!(k in made)) throw new Error('missing node'); return made[k]; }
    if (k === 'n') return Number(x); if (k === 'u') return undefined; if (k === 'r') return x ? dice(x, y) : Math.random;
    if (k === 's') { if (!things.has(x)) throw new Error(`${x} is not in the game any more`); return things.get(x); } throw new Error('unknown value');
  };
  kept.nodes.forEach((node, i) => {
    const to = made[i], [kind, ...list] = node;
    if (kind === 'a') for (const x of list) to.push(read(x)); else if (kind === 'e') for (const x of list) to.add(read(x)); else if (kind === 'm') for (let j = 0; j < list.length; j += 2) to.set(read(list[j]), read(list[j + 1]));
    else for (const k of Object.keys(list[0])) if (k !== '__proto__') to[k] = read(list[0][k]);
  });
  for (const r of made) if (r instanceof sim.Run) settle(r); return made[0];
}

/** Bosses that were in the middle of something take it off the floor, breathe, and start that attack over. */
function settle(r) {
  for (const e of r.cut || []) {
    if (e.dead) continue; const plans = r.plans; boss.quiet(r, e); r.plans = plans; if (['wind', 'leap'].includes(e.mode)) { e.mode = ''; e.high = e.air = 0; }
    e.sucking = e.pull = e.push = 0; e.moving = ''; e.busyTo = 0; e.hold = r.t + .5; e.clock = Math.max(1.2, Math.min(1.6, e.clock || 0)); if (e.turnNo) e.turnNo--;
  }
  delete r.cut;
}

/** Plays a copy for a moment. A run that cannot even do that must not be handed to anybody. */
export function sound(kept) {
  const it = unpack(kept), r = it instanceof sim.Run ? it : it.run; for (let i = 0; i < 45 && !r.over && !r.pending; i++) r.update(1 / 30, { x: 0, y: 0 });
  for (const v of [r.t, r.p.x, r.p.y, r.p.hp, r.xp, r.coins, r.kills, r.level, ...Object.values(r.s)]) if (!Number.isFinite(v)) throw new Error('numbers are broken'); return true;
}
