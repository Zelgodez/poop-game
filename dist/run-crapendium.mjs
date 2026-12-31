// Every boss in one list: where it lives, what you know about it, and what it does between its big attacks.
import { BOSSES, STAGES, slotsOf, byId } from './run-data.mjs';
import { SECRETS, RIVALS } from './run-lore.mjs';
import { MONSTERS } from './run-monsters.mjs';
import { fileOf } from './run-dossier.mjs';
export const EVERY = [...BOSSES, ...SECRETS, ...MONSTERS];
const bare = n => n.replace(/^The /, '');
export const itemName = o => o.name || `Glow of ${bare(byId(EVERY, o.boss).name)}`;
/** Where and when a boss turns up: [{ stage, at }]. Rivals share the third slot. */
export const homes = id => STAGES.flatMap(s => { const list = [...s.bosses], pair = RIVALS[s.id]; const at = list.indexOf(id), i = at >= 0 ? at : pair && pair[1] === id ? 2 : -1; return i >= 0 ? [{ stage: s, at: slotsOf(s)[i].at, late: s.slots ? slotsOf(s)[i].late : i }] : []; });
const MOVES = { charge: 'Charges straight at you', cooler: 'Throws things out of a cooler', ring: 'Fires in every direction', mop: 'Sweeps a wide circle', aimed: 'Takes careful aim', summon: 'Calls for help', spiral: 'Fires in a spiral', wall: 'Closes in with a wall, one gap', mines: 'Leaves traps on the floor', pull: 'Drags you closer', blink: 'Appears somewhere else', diapers: 'Throws diapers', tantrum: 'Has a tantrum', stomp: 'Jumps on you', cross: 'Fires in a cross', rain: 'Makes it rain', spills: 'Spills on purpose', chase: 'Bombards the spot you just left', cage: 'Fences you in, one way out', sweep: 'Clears the room row by row', blow: 'Blows you away', sprinkler: 'Turns while firing', family: 'Brings the family', debris: 'Drops the ceiling', beam: 'Sweeps a beam', quake: 'Shakes the ground', stream: 'Fires without a break', flood: 'Floods the room', slams: 'Slams the floor, over and over', rampage: 'Runs wild', vacuum: 'Inhales everything' };
const HABITS = { puddle: 'Leaves puddles that slow you down', clean: 'Mops up every puddle in its way, yours too', corrupt: 'Corrupts patches of floor: your weapons lag in them', swarm: 'Bursts into a swarm and cannot be hit until it is back', suck: 'Pulls in enemies, coins and shots', rally: 'Fires up everyone nearby', copies: 'Prints cheap copies of you', repo: 'Takes coins off the floor. Beat it to get them back', gust: 'Pushes you around', plates: 'Raises a guard now and then. Wait for the gap', quake: 'Sends out a shockwave with one gap', burner: 'Leaves fires on the floor', crumbs: 'Drops bits that walk off by themselves', eat: 'Swallows enemies that fall near it, and grows', dark: 'Turns the lights off', decoys: 'Splits into fakes. The real one has a shadow' };

/** Bosses found so far are shown; secret ones and monsters stay in the dark until beaten. */
export const knows = (save, d) => d.monster ? save.monsters.includes(d.id) : !SECRETS.includes(d) || save.secrets.includes(d.id);
const wins = (save, id) => Math.max(save.trophies[id]?.n || 0, Object.values(save.stats.butts).reduce((n, b) => n + (b.kinds[id] || 0), 0));
/** How far into a fight you have seen: 1 to 4, and 5 once you have watched it fall. */
export const seenOf = (save, id) => wins(save, id) ? 5 : Math.max(1, Math.min(4, save.seen?.[id] || 1));
export const loadSeen = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([id, n]) => byId(EVERY, id) && Number.isInteger(n) && n > 1 && n < 5));
/** Everything a boss can be asked to do on its page, besides fighting. */
export const POSES = [['', 'Waits'], ['walk', 'Walks'], ['enter', 'Arrives'], ['hurt', 'Gets hit'], ['stunned', 'Is stunned'], ['taunt', 'Gloats'], ['death', 'Falls']];
/** What it does between its big attacks, in words. */
export const movesOf = d => [...[...new Set((d.moves || []).flat().join(',').split(','))].map(m => MOVES[m]), HABITS[(fileOf(d.id).trick || '').split(':')[0]]].filter(Boolean);
