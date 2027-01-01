// What the Guide says, worked out from the numbers the game really uses. Nothing here draws anything, so the tests can read it.
import { shut, goalText } from './run-arms.mjs';
import { met as metBoss } from './run-bossfile.mjs';
import { BUTTS, WEAPONS, PASSIVES, DEALS, COMBOS, EVENTS, BOOSTS, AILMENTS, STAGES, ENEMIES, GOBLIN, AI_TEXT, BOSSES, STATS, BASE, SLOTS, SUPER_LEVEL, describe, byId } from './run-data.mjs';
import { SECRETS, PROPS, JOBS } from './run-lore.mjs';
import { MONSTERS, PERKS, OVERTIME } from './run-monsters.mjs';
import { STEPS } from './run-fight.mjs';
import { MODIFIERS, WILD_ODDS, phaseName } from './run-boss.mjs';
import { BOUNTY_PAY, collection } from './run-drops.mjs';
import { turf, weaklings } from './run-homes.mjs';
import { total } from './run-stats.mjs';
import { keyFor, keyName } from './options.mjs';

const EVERY = [...BOSSES, ...SECRETS, ...MONSTERS], whole = n => `${Math.round(n * 100)}%`, clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const either = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`, range = l => { const a = [...new Set(l)].sort((p, q) => p - q); return a.length < 2 ? `${a[0]}` : `${a[0]} to ${a.at(-1)}`; };
/** What kind of attack each weapon is, whom it goes for, and which numbers change it besides damage, cooldown and crits. The
 *  last two are measured: tests/guide.test.mjs plays every weapon with each number turned up and checks what changed. */
const KIND = {
  lob: ['Projectile', 'Nearest enemy', 'area amount pierce proj', 95], cloud: ['Aura', 'Everything around you', 'area', 14], pellets: ['Projectile', 'Nearest enemy', 'area amount pierce proj', 95], snake: ['Orbit', 'Whatever touches it', 'area amount proj', 90],
  spray: ['Puddle', 'A random enemy nearby', 'area amount dur', 0], corn: ['Trap', 'Whoever steps on it', 'area amount dur', 170], clap: ['Shockwave', 'Everything around you', 'area', 330], rainbow: ['Chain', 'Nearest enemy, then the next', 'area amount', 0],
  boulder: ['Projectile', 'A random enemy nearby', 'area amount pierce proj', 210], roll: ['Boomerang', 'Nearest enemy', 'area amount proj', 95], plunger: ['Homing', 'Hunts one enemy at a time', 'area amount pierce proj', 95], bidet: ['Beam', 'Sweeps around you', 'area amount proj', 26],
  ducks: ['Helpers', 'Nearest enemy to each duck', 'area amount pierce proj', 95], vortex: ['Field', 'A random enemy nearby', 'area amount dur', 0], bubble: ['Projectile', 'Nearest enemies', 'area amount proj dur', 95], soda: ['Eruption', 'Random enemies nearby', 'area amount', 160],
  skunk: ['Helper', 'Whoever comes near it', 'area amount dur', 20], laser: ['Beam', 'Nearest enemy, through everybody', 'area amount', 0], swarm: ['Homing', 'Hunts one enemy at a time', 'area amount pierce proj', 95], brush: ['Melee', 'Nearest enemy', 'area amount', 230],
  loaded: ['Bouncing', 'Nearest enemy', 'area amount pierce proj', 200], wipe: ['Sweep', 'A strip of floor', 'area amount', 210], poles: ['Clamp', 'Nearest enemy', 'area amount', 40], drain: ['Hook', 'Nearest enemy', 'area amount dur', 0],
  squeeze: ['Melee', 'Nearest enemy', 'area amount', 90], phantom: ['Drifting', 'Follows enemies through walls of them', 'area amount dur', 0], paperwork: ['Projectile', 'Nearest enemy', 'area amount pierce proj', 95], tentacle: ['Melee', 'Nearest enemies', 'area amount', 0],
  greasetrap: ['Puddle', 'The floor under enemies', 'area amount dur', 0], dustdevil: ['Drifting', 'Wanders off by itself', 'area amount dur', 0], packet: ['Projectile', 'Nearest enemy', 'area amount proj', 95], prism: ['Beam', 'Nearest enemy, then splits', 'area amount', 0], drinks: ['Puddle', 'Nearest enemies', 'area amount dur', 60],
};
export const typeLine = id => ({ type: KIND[id][0], aim: KIND[id][1] }), modifiers = id => ['might', 'crit', 'critDmg', 'cd', ...KIND[id][2].split(' '), ...(KIND[id][3] ? ['knock'] : [])];
const PUSH = k => !k ? 'None' : k < 50 ? 'Light' : k < 150 ? 'Medium' : k < 250 ? 'Strong' : 'Enormous';
/** The numbers of a weapon at a level: 1 to 8, or 'evo'. */
export function numbers(w, level = 1) { const a = { dmg: w.dmg, cd: w.cd, n: w.n, area: w.area, pierce: w.pierce }; if (level === 'evo') for (const k in a) a[k] = w.evo[k] ?? a[k]; else for (const up of w.up.slice(0, level - 1)) for (const k in up) if (k in a) a[k] += up[k]; return a; }
const round = n => Math.round(n * 100) / 100, many = n => n > 50 ? 'Everything' : round(n);
export function sheet(w, level = 1) {
  const a = numbers(w, level), m = KIND[w.id][2]; return [['Base damage', round(a.dmg)], ['Cooldown', `${round(a.cd)}s`], ...(m.includes('amount') ? [['Projectile count', round(a.n)]] : []), ['Attack size', whole(a.area)], ...(m.includes('pierce') ? [['Goes through', many(a.pierce)]] : []), ['Knockback', PUSH(KIND[w.id][3])], ['Critical chance', whole(BASE.crit)], ['Maximum level', 8]];
}
const UP = { dmg: v => `+${round(v)} damage`, cd: v => `${round(Math.abs(v))}s faster`, n: v => `+${v} ${v > 1 ? 'projectiles' : 'projectile'}`, area: v => `+${whole(v)} size`, pierce: v => `goes through ${v} more`, stun: v => `+${whole(v)} stun` };
export const levels = w => [{ level: 1, text: 'Base attack' }, ...w.up.map((u, i) => ({ level: i + 2, text: Object.entries(u).map(([k, v]) => (UP[k] || (() => ''))(v)).filter(Boolean).join(', ') + (i === 6 ? '. Ready to evolve' : '') }))];
export const starters = id => BUTTS.filter(b => b.weapon === id);

// ---- Dubious deals -----------------------------------------------------------------------
const WEIGHT = { hp: 1 / 20, regen: 1.4, armor: .45, speed: 9, might: 5, area: 4, cd: 6, proj: 2, taken: 9, dodge: 8, size: 3, foeHp: 6, foeSpeed: 10, spawn: 4, luck: 1.5, knock: 1, dash: 2.4 }, bad = mods => Object.entries(mods).filter(([k, v]) => v * STATS[k][2] < 0), good = mods => Object.entries(mods).filter(([k, v]) => v * STATS[k][2] > 0);
export const RISKS = ['Mild', 'Moderate', 'High', 'Extreme'];
/** How much the drawback weighs, from 0 to 3. */
export const riskOf = d => { const n = bad(d.mods).reduce((s, [k, v]) => s + Math.abs(v) * (WEIGHT[k] || 1), 0); return n < .95 ? 0 : n < 1.45 ? 1 : n < 1.9 ? 2 : 3; };
const helps = (mods, k) => (mods?.[k] || 0) * STATS[k][2] > 0, hurts = (mods, k) => (mods?.[k] || 0) * STATS[k][2] < 0;
const AID = { regen: ['regen', 'leech'], hp: ['hp', 'regen', 'armor'], taken: ['taken', 'dodge', 'armor'], foeHp: ['might', 'crit'], spawn: ['area', 'pierce'], size: ['size', 'dodge'] };
export function dealFacts(d) {
  const cost = bad(d.mods).map(([k]) => k), fix = [...new Set(cost.flatMap(k => AID[k] || [k]))], gain = good(d.mods).map(([k]) => k);
  return { up: describe(d.mods).filter(m => m.good), down: describe(d.mods).filter(m => !m.good), risk: riskOf(d), items: PASSIVES.filter(p => fix.some(k => helps(p.mods, k))).slice(0, 4),
    butts: BUTTS.filter(b => !b.secret && fix.some(k => helps(b.mods, k)) && !cost.some(k => hurts(b.mods, k))).sort((a, b) => gain.filter(k => helps(b.mods, k)).length - gain.filter(k => helps(a.mods, k)).length).slice(0, 4),
    avoid: BUTTS.filter(b => !b.secret && cost.some(k => hurts(b.mods, k))).slice(0, 3), clash: DEALS.filter(o => o !== d && cost.filter(k => hurts(o.mods, k)).length && riskOf(o) + riskOf(d) > 2).slice(0, 3), ails: AILMENTS.filter(a => cost.some(k => hurts(a.mods, k))).slice(0, 3) };
}

// ---- What is wrong with you ------------------------------------------------------------------
export function ailFacts(a) {
  const from = l => l.filter(f => f.ail === a.id);
  return { foes: from(ENEMIES), bosses: from(EVERY), immune: BUTTS.filter(b => b.proof?.ails?.includes(a.id)), weak: STAGES.flatMap(stage => weaklings(stage).filter(o => o.why && WEAKNESS(o.butt, stage) === a.id).map(o => ({ ...o, stage }))),
    effect: a.text ? [{ text: a.text, good: false }] : describe(a.mods), time: a.time, stacks: 'Never. Catching it again only starts the clock over.', cure: `It wears off by itself after ${a.time} seconds. ${a.flag === 'nodash' ? 'Until then, keep your distance: you cannot dash.' : 'While you dash nothing can touch you, so dash through whatever carries it.'}` };
}
import { weakOf } from './run-homes.mjs';
const WEAKNESS = (b, s) => weakOf(b, s)?.ail;

// ---- Bosses ---------------------------------------------------------------------------------
const drops = l => range(l.map(d => collection(d.id).length)), steps = STEPS.map(whole);
export const RULES = [
  { id: 'phases', icon: 'skull', name: 'Four phases', text: `Every boss changes at ${either(steps)} health. Each phase brings a new attack, and the last one is the worst.` },
  { id: 'limb', icon: 'target', name: 'Something comes loose', text: 'In the second phase part of the boss hangs by a thread. Shoot it off and the boss is stunned and forgets one attack.' },
  { id: 'warn', icon: 'eye', name: 'Everything is announced', text: 'Whatever is about to hit the floor is drawn there first. The free spot is always there too.' },
  { id: 'wild', icon: 'star', name: 'Rare variants', text: `On a stage you have beaten, ${whole(WILD_ODDS)} of bosses turn up with a twist: ${either(MODIFIERS.map(m => m.name))}.` },
  { id: 'drops', icon: 'hanger', name: 'Collections', text: `Regular bosses own ${drops(BOSSES)} things you can wear. Secret bosses own ${drops(SECRETS)}, monsters own ${drops(MONSTERS)}. Complete a collection and you get its glow.` },
  { id: 'bounty', icon: 'poster', name: 'Bounties', text: `Put a bounty on one boss at a time. It always drops something you do not have yet, and pays ${BOUNTY_PAY} coins more.` },
  { id: 'again', icon: 'swap', name: 'Old acquaintances', text: 'A beaten boss comes back later in the same run: smaller, weaker, and still annoyed.' },
  { id: 'secret', icon: 'search', name: 'Secret bosses', text: `Every stage hides one. There are ${SECRETS.length}, and each one you beat makes you 2% stronger for good.` },
  { id: 'monster', icon: 'volcano', name: 'Monsters', text: 'Win, keep going, and something enormous arrives at 30:00. In Commodus it comes at 40:00.' },
];

// ---- The basics --------------------------------------------------------------------------------
const last = s => clock(s.slots ? s.slots.at(-1).at : 900), odd = STAGES.filter(s => s.slots);
export const BASICS = [
  { id: 'move', icon: 'shoe', name: 'Move to survive', text: 'Weapons fire automatically. Your job is to dodge.' },
  { id: 'gems', icon: 'diamond', name: 'Collect gems', text: 'Defeated enemies drop experience. Collect it to level up.' },
  { id: 'arsenal', icon: 'swords', name: 'Build your arsenal', text: `Carry up to ${SLOTS} weapons and ${SLOTS} items.` },
  { id: 'evolve', icon: 'dna', name: 'Evolve your weapons', text: 'Reach weapon level 8, carry the matching item and open the next gift.' },
  { id: 'super', icon: 'star', name: 'Unleash your super', text: `Reach level ${SUPER_LEVEL} and fill your super meter.` },
  { id: 'boss', icon: 'skull', name: 'Defeat the final boss', text: `It arrives at ${last(STAGES[0])}${odd.map(s => `, or at ${last(s)} in ${s.name}`).join('')}. Beat it, then decide whether to carry on into overtime.` },
];
/** Who does what, for each way of playing. */
export const controls = () => [
  { id: 'keys', icon: 'pad', name: 'Keyboard', rows: [['Move', ['up', 'left', 'down', 'right'].map(k => keyName(keyFor(k))).join(' ') + ', or the arrows'], ['Dash', keyName(keyFor('dash'))], ['Super', keyName(keyFor('super'))], ['Roulette wheel, in Commodus', keyName(keyFor('favor'))], ['Pause', keyName(keyFor('pause'))], ['Pick a level-up', '1, 2, 3 and 4']] },
  { id: 'pad', icon: 'pad', name: 'Controller', rows: [['Move', 'Left stick or the directional pad'], ['Dash', 'A'], ['Super', 'X or B'], ['Roulette wheel, in Commodus', 'Y'], ['Pause', 'Start'], ['Switch tabs in the menus', 'LB and RB'], ['Go back', 'B'], ['Scroll', 'Right stick']] },
  { id: 'touch', icon: 'hands', name: 'Touch', rows: [['Move', 'Drag anywhere'], ['Dash', 'The dash button'], ['Super', 'The super button, once it glows'], ['Move the buttons', 'Settings, Buttons'], ['Put a page away', 'Pull it down'], ['Pause', 'The button at the top']] },
];

// ---- The twelve sections ------------------------------------------------------------------------
const words = mods => describe(mods).map(m => m.text).join(', ');
/** list: every entry as { id, name, icon, text }; found(save): the ids you have met yourself, or null if that means nothing. */
export const SECTIONS = [
  { id: 'start', icon: 'bulb', name: 'Getting Started', text: 'Learn the basics in under a minute', list: () => BASICS },
  { id: 'weapon', icon: 'poop', name: 'Weapons', text: 'Explore attacks and evolutions', list: s => WEAPONS.map(w => shut(s, w.id) ? { id: w.id, name: w.name, icon: w.icon, text: goalText(s, w.id, metBoss), more: typeLine(w.id).type, off: true } : { id: w.id, name: w.name, icon: w.icon, text: w.text, more: `${typeLine(w.id).type} ${w.evo.name}` }).sort((a, b) => !!a.off - !!b.off), found: s => WEAPONS.filter(w => by(s)[w.id]).map(w => w.id) },
  { id: 'item', icon: 'suitcase', name: 'Items', text: 'Learn passive effects', list: () => PASSIVES.map(p => ({ id: p.id, name: p.name, icon: p.icon, text: `${words(p.mods)} for each level` })), found: s => met(s, 'item') },
  { id: 'evo', icon: 'dna', name: 'Evolutions', text: 'Discover upgrade recipes', list: s => WEAPONS.map(w => shut(s, w.id) ? { id: w.id, name: '???', icon: w.evo.icon, text: `Unlock ${w.name} first`, off: true } : { id: w.id, name: w.evo.name, icon: w.evo.icon, text: `${w.name} and ${byId(PASSIVES, w.with).name}`, more: w.evo.text }), found: s => WEAPONS.filter(w => by(s)[w.id]?.e).map(w => w.id) },
  { id: 'combo', icon: 'hands', name: 'Combos', text: 'Find powerful pairs', list: () => COMBOS.map(c => ({ id: c.id, name: c.name, icon: c.needs.map(id => byId(WEAPONS, id).icon).join('+'), text: `${either(c.needs.map(id => byId(WEAPONS, id).name))}: ${words(c.mods)}` })), found: s => met(s, 'combo') },
  { id: 'deal', icon: 'imp', name: 'Dubious Deals', text: 'Understand risks and rewards', list: () => DEALS.map(d => ({ id: d.id, name: d.name, icon: d.icon, text: words(d.mods) })), found: s => DEALS.filter(d => s.deals?.[d.id]).map(d => d.id) },
  { id: 'event', icon: 'toilet', name: 'Bathroom Events', text: 'When the whole room changes its mind', list: () => EVENTS.map(e => ({ id: e.id, name: e.name, icon: e.icon, text: words(e.mods) })), found: s => met(s, 'event') },
  { id: 'boost', icon: 'muscle', name: 'Buffs', text: 'Temporary advantages', list: () => BOOSTS.map(b => ({ id: b.id, name: b.name, icon: b.icon, text: b.text || words(b.mods) })), found: s => met(s, 'boost') },
  { id: 'ail', icon: 'sick', name: 'Debuffs', text: 'What is wrong with you, and why', list: () => AILMENTS.map(a => ({ id: a.id, name: a.name, icon: a.icon, text: a.text || words(a.mods) })), found: s => met(s, 'ail') },
  { id: 'map', icon: 'map', name: 'Stage Mechanics', text: 'Hazards and special rules', list: () => STAGES.map(s => ({ id: s.id, name: s.name, icon: s.icon, text: s.text, more: PROPS[s.id]?.name })), found: s => STAGES.filter(x => s.reached?.[x.id]).map(x => x.id) },
  { id: 'rule', icon: 'skull', name: 'Boss Mechanics', text: 'Phases, bounties and weaknesses', list: () => RULES },
  { id: 'foe', icon: 'foe:germ', name: 'Enemies', text: 'Everybody else in the room', list: () => [...ENEMIES, GOBLIN].map(f => ({ id: f.id, name: f.name, icon: `foe:${f.id}`, text: AI_TEXT[f.ai] || 'Runs away with your coins', more: f.ail ? byId(AILMENTS, f.ail).name : '' })), found: s => { const k = total(s.stats).kinds; return [...ENEMIES, GOBLIN].filter(f => k[f.id]).map(f => f.id); } },
  { id: 'super', icon: 'star', name: 'Supers', text: 'What a full meter gets you', list: s => BUTTS.filter(b => !b.secret || !s || s.found?.includes(b.id)).map(b => ({ id: b.id, name: b.sup.name, icon: b.sup.icon, text: `${b.name}. ${b.sup.text}` })) },
  { id: 'job', icon: 'poster', name: 'Side Jobs and Overtime', text: 'Extra work, and what comes after a win', list: () => [...JOBS.map(j => ({ id: j.id, name: j.name, icon: j.icon, text: `Side job. ${j.time} seconds. Pays coins, experience, a snack and a buff. Every third one adds a present` })), ...OVERTIME.map(o => ({ id: 'over_' + o.id, name: o.name, icon: o.icon, text: `Overtime. ${o.text}. ${o.time} seconds, then a present` })), ...PERKS.map(p => ({ id: p.id, name: p.name, icon: p.icon, text: `Endless upgrade. ${words(p.mods)}${p.max < 99 ? `. Up to ${p.max} times` : ''}` }))] },
  { id: 'keys', icon: 'pad', name: 'Controls', text: 'Keyboard, controller and touch', list: () => controls().map(c => ({ ...c, text: c.rows.map(r => r.join(': ')).join('. ') })) },
];
let tallied = null, of = null; const by = s => { if (of !== s.stats) { of = s.stats; tallied = total(s.stats).by; } return tallied; };
const met = (s, kind) => (s.facts || []).filter(k => k.startsWith(kind + ':')).map(k => k.slice(kind.length + 1));
/** Finds entries by name first, then by what they do. */
export function search(words, save, most = 40) {
  const q = words.trim().toLowerCase(); if (!q) return []; const out = []; for (const s of SECTIONS) { const known = s.id === 'foe' && save ? s.found(save) : null; for (const e of s.list(save)) { if (known && !known.includes(e.id)) continue; const n = e.name.toLowerCase(), at = n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : `${e.text} ${e.more || ''}`.toLowerCase().includes(q) ? 3 : 9; if (at < 9) out.push({ at, s, e }); } }
  return out.sort((a, b) => a.at - b.at).slice(0, most);
}
export function stageFacts(x) { return { prop: PROPS[x.id], home: turf(x), weak: weaklings(x), last: last(x), bosses: x.bosses.map(id => byId(BOSSES, id)) }; }
export { phaseName, clock };
