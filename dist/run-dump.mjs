// The Audio Dump: which arrangements there are, how each is collected, and what may be played. The music itself is in run-music.mjs.
// Every stage has one record with the same six tracks on it. They share a stage's melodies; what changes is the arrangement.
import { BUTTS, STAGES, BOSSES, monsterAt, lengthOf, byId } from './run-data.mjs';
import { EVERY, homes, seenOf } from './run-crapendium.mjs';
import { secretOf, beastOf } from './run-mastery.mjs';
import { met, tally } from './run-bossfile.mjs';
import { fileOf } from './run-dossier.mjs';
import { total } from './run-stats.mjs';
import { LEADS, TURNS, starOf, TUNES } from './run-music.mjs';

/** Low health in the music and on the Close Call: below the first it starts, back above the second it is over. */
export const LOW = .35, HEALED = .45, SITTING = 120, RUSH = 16;
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
/** sec: the section the band plays. low: the low-health version of it. */
export const TRACKS = [
  { id: 'calm', name: 'The Sit-Down', what: 'Calm', sec: 'calm', need: () => 'Survive 2 minutes here' },
  { id: 'horde', name: 'The Rush', what: 'Horde', sec: 'fight', need: () => 'Survive a horde here' },
  { id: 'boss', name: 'The Big Push', what: 'Boss', sec: 'boss', need: () => 'Beat any boss here' },
  { id: 'low', name: 'The Close Call', what: 'Low health', sec: 'calm', low: true, need: () => 'Drop below 35% health here, then heal back to 45%' },
  { id: 'secret', name: 'The Secret Movement', what: 'Secret boss', sec: 'secret', dark: true, need: () => 'Beat the secret boss of this stage' },
  { id: 'monster', name: 'The Final Flush', what: 'Overtime monster', sec: 'monster', dark: true, need: x => `Carry on past the win and beat what arrives at ${clock(monsterAt(x))}` },
];
export const TITLES = { lab: 'Specimen Jams', office: 'Executive Movements', locker: 'Sweat Equity', porta: 'Live at the Porta-Potties', diner: 'Blue Plate Blues', store: 'Clean-Up on Aisle Two', sewer: 'Dub Tunnel', beach: 'Sand in the Crack', pool: 'Floaters', frozen: 'Cold Seat Lullabies', haunted: 'The Phantom Flusher', candy: 'Sugar Rush Hour', craps: 'Seven Out', commodus: 'The House Always Flushes', space: 'Zero-G Number Two', web: '404 Paper Not Found', hell: 'Damned If You Doo' };
export const TOTAL = STAGES.length * TRACKS.length, PARTS = ['lead', 'comp', 'bass', 'drums'], MAX_MIXES = 24;
export const track = id => byId(TRACKS, id);

// ---- What has been collected ---------------------------------------------------
export const newDump = () => ({ got: {}, favs: [], mixes: [], menu: null, vol: null });
const obj = v => v && typeof v === 'object' && !Array.isArray(v);
/** A thing to play: a stage, a section, the low-health switch, a guest and which parts play. Null if it makes no sense. */
export function loadMix(m) {
  if (!obj(m) || !byId(STAGES, m.stage) || !TRACKS.some(t => t.sec === m.sec)) return null; const guest = byId(BOSSES, m.guest) ? m.guest : '', parts = PARTS.filter(k => Array.isArray(m.parts) ? m.parts.includes(k) : true);
  return { stage: m.stage, sec: m.sec, low: m.low === true, guest, parts };
}
const real = key => { const [s, t] = String(key).split(':'); return !!byId(STAGES, s) && !!track(t); };
export function loadDump(x) {
  const d = newDump(); if (!obj(x)) return d; for (const s of STAGES) { const l = Array.isArray(x.got?.[s.id]) ? TRACKS.map(t => t.id).filter(id => x.got[s.id].includes(id)) : []; if (l.length) d.got[s.id] = l; }
  d.favs = [...new Set(Array.isArray(x.favs) ? x.favs : [])].filter(k => typeof k === 'string' && real(k)); d.mixes = (Array.isArray(x.mixes) ? x.mixes : []).map(loadMix).filter(Boolean).slice(0, MAX_MIXES); d.menu = loadMix(x.menu); d.vol = Number.isFinite(x.vol) ? Math.max(0, Math.min(100, x.vol)) : null; return d;
}
export const has = (save, stage, id) => !!save.dump.got[stage]?.includes(id);
export const count = (save, stage) => save.dump.got[stage]?.length || 0;
export const gold = (save, stage) => count(save, stage) === TRACKS.length;
export const golds = save => STAGES.filter(s => gold(save, s.id)).map(s => s.id);
export const collected = save => STAGES.flatMap(s => TRACKS.filter(t => has(save, s.id, t.id)).map(t => `${s.id}:${t.id}`));
/** Puts tracks on a record. Gives back the ones that were not there yet. */
export function grant(save, stage, ids) { const l = save.dump.got[stage] ||= [], out = ids.filter(id => !l.includes(id)); l.push(...out); if (!l.length) delete save.dump.got[stage]; return out; }

/** What a save from before the Audio Dump proves beyond doubt. The Close Call was never written down, so it always has to be earned. */
export function proven(save, x) {
  const id = x.id, far = Math.max(save.reached[id] || 0, save.endless[id] || 0), won = save.cleared[id] !== undefined || Object.values(save.stats.butts).some(b => b.stages?.[id]?.wins > 0), best = Object.values(save.stats.butts).reduce((n, b) => Math.max(n, b.stages?.[id]?.best || 0), far), out = [];
  if (won || best >= SITTING) out.push('calm'); if (save.cleared[id] !== undefined || far >= 100 + RUSH + 4) out.push('horde');
  if (won || x.bosses.some(b => homes(b).length === 1 && seenOf(save, b) === 5)) out.push('boss');
  if (save.secrets.includes(secretOf(x)?.id)) out.push('secret'); if (save.monsters.includes(beastOf(x)?.id)) out.push('monster'); return out;
}
/** Gives everything the save can prove. Returns 'stage:track' for each new one. */
export const catchUp = save => STAGES.flatMap(x => grant(save, x.id, proven(save, x)).map(id => `${x.id}:${id}`));

/** Watches a run. Returns the tracks it has just earned, once each. Test runs and practice earn nothing. */
export function listen(run, events) {
  if (run.test || run.dojo) return []; const d = run.tape ||= { got: [], horde: 0, low: false }, out = [], add = id => { if (!d.got.includes(id)) { d.got.push(id); out.push(id); } }, hp = run.p.hp / run.s.hp;
  for (const e of events) { if (e.e === 'banner' && / horde!$/.test(e.text)) d.horde ||= run.t; if (e.e === 'bossdown') add('boss'); if (e.e === 'secretdown') add('secret'); if (e.e === 'monsterdown') add('monster'); }
  if (run.over) return out; if (run.t >= SITTING) add('calm'); if (d.horde && run.t >= d.horde + RUSH) add('horde');
  if (hp < LOW) d.low = true; else if (d.low && hp >= HEALED) { d.low = false; add('low'); } return out;
}

// ---- Playing --------------------------------------------------------------------
/** The secret tracks stay unnamed until you have met whoever they belong to. */
export function hidden(save, x, t) { if (!t.dark || has(save, x.id, t.id)) return false; const d = t.id === 'secret' ? secretOf(x) : beastOf(x); return !d || !(met(save, d) || tally(save, d.id).met); }
export const trackOf = m => TRACKS.find(t => t.sec === m.sec && !!t.low === m.low)?.id || '';
/** The tracks you need before this may be played in full. */
export const lacks = (save, m) => [TRACKS.find(t => t.sec === m.sec && !t.low).id, ...m.low ? ['low'] : []].filter((id, i, l) => !has(save, m.stage, id) && !(id === 'calm' && l.includes('low') && has(save, m.stage, 'low')));
/** Bosses you have beaten will play for you. Secret ones and monsters have a theme of their own already. */
export const guests = save => BOSSES.filter(b => seenOf(save, b.id) === 5);
export const TONE = { fuzz: 'Fuzz guitar', steel: 'Steel drum', glass: 'Wine glasses', reed: 'Reed pipe', tuba: 'Tuba', choir: 'Choir', chip: 'Game chip', vibes: 'Vibraphone', clarinet: 'Clarinet', brass: 'Brass', box: 'Music box', theremin: 'Theremin', twang: 'Twangy guitar', organ: 'Organ', pluck: 'Plucked strings', epiano: 'Electric piano', clav: 'Clavinet', piano: 'Piano', uke: 'Ukulele', dub: 'Dub chords', arp: 'Running strings', chiparp: 'Running game chip', chug: 'Chugging guitar', round: 'Round bass', slap: 'Slap bass', sub: 'Deep bass', fuzzbass: 'Fuzz bass' };
const MOOD = ['Stubborn', 'Dramatic', 'Plain trouble', 'Restless', 'Sneaky'];
export const starFor = id => ({ id, ...starOf(id, fileOf(id).voice) });
/** What a guest does to a boss theme, in words. */
export function habits(id) { const s = starFor(id); return [`Plays the ${TONE[s.lead].toLowerCase()}`, s.shift ? `${Math.abs(s.shift)} ${Math.abs(s.shift) === 1 ? 'step' : 'steps'} ${s.shift > 0 ? 'higher' : 'lower'}` : 'Keeps the key', `${MOOD[TURNS.indexOf(s.chords)]} chords`]; }
export const plainMix = m => !m.guest && m.parts.length === PARTS.length;
export const nameOf = m => { const t = track(trackOf(m)); return t ? t.name : `${TRACKS.find(q => q.sec === m.sec && !q.low).name}, low health`; };
export const sameMix = (a, b) => !!a && !!b && a.stage === b.stage && a.sec === b.sec && a.low === b.low && a.guest === b.guest && a.parts.join() === b.parts.join();
/** Tells the band to play something. The changes wait for the bar line if that stage is already on. */
export function perform(music, m) {
  music.parts = m.parts.length === PARTS.length ? null : Object.fromEntries(PARTS.map(k => [k, m.parts.includes(k)])); const star = m.sec === 'boss' && m.guest ? { ...starFor(m.guest), phase: 1 } : null;
  if (music.id !== m.stage) { music.star(star); music.play(m.stage, m.sec, m.low); } else { music.guest(star); music.set(m.sec, m.low); }
}
/** The music for the menus, or null for the usual tune. */
export const menuMix = save => save.dump.menu && !lacks(save, save.dump.menu).length ? save.dump.menu : null;

// ---- The soundboard ---------------------------------------------------------------
const JINGLES = [
  { id: 'win', name: 'Boss Down', icon: 'trophy', says: 'Six proud notes from the brass', got: s => Object.values(s.trophies).some(t => t.n > 0), need: 'Beat a boss' },
  { id: 'over', name: 'Wiped Out', icon: 'skull', says: 'Four sinking notes and one last tuba', got: s => s.runs > 0, need: 'Finish a run' },
  { id: 'open', name: 'Super Unlocked', icon: 'star', says: 'A quick climb of notes', got: (s, t) => t.supers > 0, need: 'Use a super' },
  { id: 'jobdone', name: 'Job Done', icon: 'todo', says: 'A bright little finish', got: (s, t) => t.jobs > 0, need: 'Finish a side job' },
  { id: 'secretdown', name: 'Secret Found', icon: 'search', says: 'A mysterious run that ends well', got: s => s.secrets.length > 0, need: 'Beat a secret boss' },
  { id: 'overtime', name: 'Overtime', icon: 'hourglass', says: 'An alarm for people who should have gone home', got: s => STAGES.some(x => Math.max(s.endless[x.id] || 0, s.reached[x.id] || 0) > lengthOf(x) + 5), need: 'Carry on past a win' },
  { id: 'omen', name: 'Something Enormous', icon: 'hazard', says: 'The ground rumbles', got: s => s.monsters.length > 0 || STAGES.some(x => Math.max(s.endless[x.id] || 0, s.reached[x.id] || 0) >= monsterAt(x) - 30), need: 'Last until a monster is on its way' },
  { id: 'monsterdown', name: 'Monster Down', icon: 'medal', says: 'A very large thing falls over, then a fanfare', got: s => s.monsters.length > 0, need: 'Beat an overtime monster' },
];
export const BOARDS = [['voices', 'Boss voices'], ['supers', 'Supers'], ['jingles', 'Jingles']];
/** Each sound with a name, a caption and how to play it. Bosses make noises instead of words; the captions are what they mean. */
export function board(save, kind, visible = () => true) {
  if (kind === 'supers') { const l = BUTTS.filter(visible); return { list: l.filter(b => save.stats.butts[b.id]?.supers > 0).map(b => ({ id: b.id, icon: b.sup.icon, name: b.sup.name, sub: b.name, says: b.sup.text })), of: l.length, need: 'Use a super with each butt to collect it' }; }
  if (kind === 'jingles') { const t = total(save.stats); return { list: JINGLES.filter(j => j.got(save, t)).map(j => ({ ...j })), of: JINGLES.length, need: 'Next: ' + (JINGLES.find(j => !j.got(save, t))?.need || '') }; }
  const l = EVERY.filter(d => met(save, d) || tally(save, d.id).met); return { list: l.map(d => ({ id: d.id, icon: 'foe:' + d.id, name: d.name, lines: [['intro', 'Arrives', `"${d.quote}"`], ['wind', 'Attacks', 'A warning before the attack'], ...seenOf(save, d.id) === 5 ? [['down', 'Falls', d.last ? `"${d.last}"` : 'One last noise, going down']] : []] })), of: EVERY.length, need: 'Meet a boss to collect its voice, and beat it to hear it fall' };
}
for (const s of STAGES) if (!TITLES[s.id] || !TUNES[s.id]) throw Error('No record for ' + s.id); for (const v of Object.values(LEADS)) if (!TONE[v]) throw Error('No name for ' + v);
