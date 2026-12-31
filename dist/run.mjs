// Butt Survivors screens and input. Rules live in run-sim.mjs, drawing in run-view.mjs.
import { KEYS, loadSave, storeSave, platform, can, ask } from './platform.mjs';
import { opts, setOpt, resetOpts, onOpts, ACTIONS, HANDS, actionOf, bind, keyFor, keyName } from './options.mjs';
import { TYPES, typeOf, BUTTS, ROSTER, WEAPONS, PASSIVES, DEALS, STYLES, AI_TEXT, BOOSTS, AILMENTS, ENEMIES, BOSSES, STAGES, COMBOS, EVENTS, PERMS, GOBLIN, SUPER_LEVEL, OPEN_STAGES, UNLOCK_TIME, MAX_HEAT, SLOTS, NEEDS, earned, describe, shrugs, heatMods, lengthOf, monsterAt, slotsOf, byId } from './run-data.mjs';
import { Run, xpNeeded } from './run-sim.mjs';
import { bossSfx } from './run-sounds.mjs';
import { award, loadTrophies, loadBounty, trophy, collection, progress } from './run-drops.mjs';
import { fileOf, DARES, DARE_PAY } from './run-dossier.mjs';
import { shelf, page, itemName, knows, loadSeen } from './run-crapendium.mjs';
import { phaseName } from './run-boss.mjs';
import { matter } from './run-hazards.mjs';
import { Demo } from './run-demo.mjs';
import { RunView, bossPreview, portrait, foePortrait, objectPortrait, outfitPortrait, outfitIcon, preview, pic } from './run-view.mjs';
import { SECRETS, RIVALS, PROPS, JOBS, TWISTS, OUTFITS, BIOS, ending, titleFor } from './run-lore.mjs';
import { RUSH_LENGTH, superReady } from './run-powers.mjs';
import { LOOKS, clashes, putOn, tidy } from './run-looks.mjs';
import { fitting, changed, rolled, still } from './run-fitting.mjs';
import { canBuy, priceOf, MAX_BUYS } from './run-commodus.mjs';
import { places as homesOf } from './run-homes.mjs';
import { HIDDEN, discover, loadClues, loadFound } from './run-secrets.mjs';
import { PERKS, OVERTIME, MONSTERS, skipToMonster } from './run-monsters.mjs';
import { GOALS, goalsHtml, reached } from './run-goals.mjs';
import { loadStats, newStats, withRun, statsHtml } from './run-stats.mjs';
import { Music } from './run-music.mjs';
import { stageScreen } from './run-stages.mjs';
import { master, loadMastery, loadPlaces, loadLast, loadTimes } from './run-mastery.mjs';
import { sfx } from './run-sounds.mjs';

const KEY = KEYS[0];
const MAX_LOOKS = 8;
let save = { coins: 0, butts: [], perms: {}, best: 0, kills: 0, runs: 0, wins: 0, butt: 'classic', stage: 'lab', heat: 0, reached: {}, cleared: {}, goals: [], allStages: false, worn: [], looks: [], looksSeen: false, outfits: [], secrets: [], monsters: [], rush: 0, daily: { day: '', best: 0 }, trophies: {}, bounty: '', seen: {}, stats: newStats(), met: [], favs: [], opened: [], mastery: {}, endless: {}, lastWin: null, clues: [], found: [] };
const listOf = v => Array.isArray(v) ? v : [];
{ const x = loadSave(KEY); if (x) save = { ...save, ...x, perms: { ...x.perms }, reached: { ...x.reached }, cleared: { ...x.cleared }, goals: Array.isArray(x.goals) ? x.goals : [], butts: listOf(x.butts), outfits: listOf(x.outfits), worn: tidy(x.worn || [x.wear, x.hat]), looks: (Array.isArray(x.looks) ? x.looks : []).map(tidy).filter(l => l.length).slice(0, MAX_LOOKS), secrets: listOf(x.secrets), monsters: listOf(x.monsters), daily: { ...save.daily, ...x.daily }, trophies: loadTrophies(x.trophies), bounty: loadBounty(x.bounty), seen: loadSeen(x.seen), stats: loadStats(x.stats), met: listOf(x.met).filter(id => typeof id === 'string'), favs: loadPlaces(x.favs), opened: loadPlaces(x.opened), mastery: loadMastery(x.mastery), endless: loadTimes(x.endless), lastWin: loadLast(x.lastWin), clues: loadClues(x.clues), found: loadFound(x.found) }; delete save.hat; delete save.wear; }
const persist = () => storeSave(KEY, save);
discover(save);
const owned = b => b.secret ? save.allStages || save.found.includes(b.id) : b.need ? save.allStages || earned(b, save) : !b.cost || save.butts.includes(b.id);
/** Hidden butts are not mentioned anywhere until they are found. */
const visible = b => !b.secret || owned(b);
const before = i => STAGES[i].after || STAGES[i - 1].id;
const stageOpen = i => save.allStages || i < OPEN_STAGES || (save.reached[before(i)] || 0) >= UNLOCK_TIME;
if (!stageOpen(Math.max(0, STAGES.findIndex(s => s.id === save.stage)))) save.stage = 'lab';
// The ribbon is cut once per stage. Those that were open before there was a ribbon have had theirs.
if (!loadSave(KEY)?.opened) save.opened = STAGES.filter((s, i) => i < OPEN_STAGES || (save.reached[before(i)] || 0) >= UNLOCK_TIME).map(s => s.id);
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const num = n => n.toLocaleString('en-US');
const price = p => Math.round(p.cost * (1 + (save.perms[p.id] || 0) * .8));
export const runRecord = () => save.runs ? `Best run ${clock(save.best)} · ${save.wins} ${save.wins === 1 ? 'win' : 'wins'} · ${save.coins} coins` : 'No survival runs yet.';

let music = null, superQueued = false, mode = '', loot = [], hordeUntil = 0, crowd = 0;
let root, view, run, sound, onExit, open = false, screen = '', tab = 'butts', last = 0, hud = 0, readyAt = 0, bannerUntil = 0, dashQueued = false, padWas = [], banked = false;
const keys = new Set(), down = new Set(), stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, heard = {};
const $ = s => root.querySelector(s);
const chips = list => list.map(m => `<span class="${m.good ? 'up' : 'down'}">${m.text}</span>`).join('');
const effectLines = def => def.text ? [{ text: def.text, good: BOOSTS.includes(def) }] : describe(def.mods);
function play(kind, force = 1, gap = 90) { const now = performance.now(); if (now - (heard[kind] || 0) < gap) return; heard[kind] = now; sound?.effect(kind, force); }
function fx(name, force = 1, gap = 120) { const now = performance.now(); if (now - (heard[name] || 0) < gap) return; heard[name] = now; sfx(sound, name, force); }
const wearing = () => save.worn;
let looksNote = '', firstLook = false, past = [];
const nameOf = id => itemName(byId(OUTFITS, id)), listed = ids => ids.map(nameOf).join(', ').replace(/, ([^,]*)$/, ' and $1'), sameLook = (a, b) => a.length === b.length && a.every(x => b.includes(x));
/** Every change of clothes goes through here, so each one can be undone. */
function dressIn(worn, note = '', tries = null) {
  const was = save.worn; past.push({ worn: was, looks: save.looks }); if (past.length > 40) past.shift(); save.worn = worn; looksNote = note; persist();
  const now = performance.now() / 1000; if (tries && !calm.matches) { rolled(was, worn, tries, now); fx('tumble', 1, 0); } else { changed(was, worn, now); fx(worn.length < was.length ? 'unswish' : 'swish', 1, 0); }
}
/** Puts an outfit on, or takes it off, and says what had to go. */
function wear(id) { if (save.worn.includes(id)) return dressIn(save.worn.filter(x => x !== id)); const { worn, off } = putOn(save.worn, id); dressIn(worn, off.length ? `${listed(off)} came off to make room.` : ''); }
function undo() { const last = past.pop(); if (!last) return; const was = save.worn; save.worn = last.worn; save.looks = last.looks; looksNote = ''; persist(); if (!sameLook(was, last.worn)) { changed(was, last.worn, performance.now() / 1000); fx('unswish', 1, 0); } }
function saveLook() { if (!save.worn.length || save.looks.some(l => sameLook(l, save.worn))) return; if (save.looks.length >= MAX_LOOKS) { looksNote = `You can keep ${MAX_LOOKS} looks. Delete one to save this.`; return; } past.push({ worn: save.worn, looks: save.looks }); save.looks = [...save.looks, save.worn]; looksNote = 'Look saved.'; persist(); fx('coins', .5, 0); }
function dropLook(i) { past.push({ worn: save.worn, looks: save.looks }); save.looks = save.looks.filter((_, k) => k !== i); looksNote = 'Look deleted. Undo brings it back.'; persist(); }
/** Draws the lobby again without losing your place in the list. */
function again(act) { const y = $('.rs-scroll')?.scrollTop || 0; act(); lobby(); $('.rs-scroll').scrollTop = y; }
let crap = '', crapPhase = 1, crapAct = '', demo = null, shelfAt = 0; // the open page of the Crapendium
const everyBoss = [...BOSSES, ...SECRETS, ...MONSTERS];
// ---- Daily run ---------------------------------------------------------------
// The date picks the butt, the stage, the twist and every random number, so it is the same for everybody.
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function daily(day = today()) { let n = 7; for (const c of day) n = Math.imul(n, 31) + c.charCodeAt(0) | 0; const r = seeded(n), of = list => list[Math.floor(r() * list.length)]; return { day, seed: n, butt: of(ROSTER), stage: of(STAGES.filter(s => !s.slots)), twist: of(TWISTS) }; }
const score = r => Math.floor(r.t) * 5 + r.kills + r.bossKills * 300;

// ---- What an option says on its card --------------------------------------
const UP = { dmg: v => `+${v} damage`, n: v => `+${v} projectile${v > 1 ? 's' : ''}`, cd: v => `${v.toFixed(2)}s cooldown`, area: v => `+${Math.round(v * 100)}% size`, pierce: v => `+${v} pierce` };
function card(o) {
  if (o.kind === 'weapon') {
    const w = byId(WEAPONS, o.id), mate = byId(PASSIVES, w.with);
    return { type: 'weapon', icon: w.icon, name: w.name, tag: o.level === 1 ? 'New weapon' : `Level ${o.level}`, text: o.level === 1 ? w.text : '', pair: COMBOS.find(c => o.level === 1 && c.needs.includes(o.id) && c.needs.some(id => id !== o.id && run.weapons.some(x => x.id === id))), lines: o.level > 1 ? Object.entries(w.up[o.level - 2]).map(([k, v]) => ({ text: UP[k](v), good: true })) : [], hint: `Evolves with ${pic(mate.icon)} ${mate.name}` };
  }
  if (o.kind === 'evo') { const w = byId(WEAPONS, o.id); return { type: 'weapon', icon: w.evo.icon, name: w.evo.name, tag: 'Evolution!', text: w.evo.text, lines: [], evo: true }; }
  if (o.kind === 'passive') { const p = byId(PASSIVES, o.id), mate = WEAPONS.find(w => w.with === p.id && run.weapons.some(x => x.id === w.id && !x.evo)); return { type: typeOf(p.mods), icon: p.icon, name: p.name, tag: o.level === 1 ? 'New item' : `Level ${o.level}`, lines: describe(p.mods), hint: mate ? `Evolves ${pic(mate.icon)} ${mate.name}` : '' }; }
  if (o.kind === 'deal') { const d = byId(DEALS, o.id); return { type: typeOf(d.mods), icon: d.icon, name: d.name, tag: 'Lasts all run', lines: describe(d.mods) }; }
  if (o.kind === 'over') { const p = byId(PERKS, o.id); return { type: typeOf(p.mods), icon: p.icon, name: p.name, tag: `Endless, x${o.level}`, lines: describe(p.mods) }; }
  if (o.kind === 'heal') return { type: 'health', icon: 'burrito', name: 'Suspicious Burrito', tag: 'Snack', lines: [{ text: `Heal ${Math.round(Math.max(40, run.s.hp * .3))} health`, good: true }] };
  return { type: 'loot', icon: 'coin', name: 'Pocket Change', tag: 'Coins', lines: [{ text: 'A few extra coins', good: true }] };
}
// A chest hands over everything in it, so this is one ticked-off list and not a row of cards to pick from.
function haulHtml({ results, jackpot }) {
  const rows = new Map(); for (const o of results) { const k = card(o), id = `${o.kind}:${o.id}`, was = rows.get(id); if (was) { was.lines.push(...k.lines); was.now = k.tag; } else rows.set(id, { ...k, lines: [...k.lines] }); }
  const n = rows.size, merge = lines => { const seen = new Map(); for (const l of lines) seen.set(l.text, { ...l, x: (seen.get(l.text)?.x || 0) + 1 }); return [...seen.values()].map(l => ({ ...l, text: l.x > 1 ? `${l.text} x${l.x}` : l.text })); };
  return `<h2>${jackpot ? 'Secret stash' : results.length > 1 ? 'Jackpot!' : 'Something in the box'}</h2>${n > 1 ? `<p class="rs-all">You get ${n > 2 ? `all ${n}` : "both"} of these.</p>` : ''}<ul class="rs-haul">${[...rows.values()].map((k, i) => `<li class="${k.evo ? 'evo' : ''}" style="--t:${TYPES[k.type].color};--i:${i}"><i>${pic(k.icon)}</i><div><b>${k.name}</b> <small>${k.now ? (k.tag.startsWith('New') ? `${k.tag}, now ${k.now}` : k.now) : k.tag}</small>${k.text ? `<p>${k.text}</p>` : ''}<div class="rs-chips">${chips(merge(k.lines))}</div></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5L19 7"/></svg></li>`).join('')}</ul><div class="rs-row"><button class="go" data-act="take">${n > 2 ? 'Take them all' : n > 1 ? 'Take both' : 'Take it'}</button></div>`;
}
const cardHtml = (o, i) => { const k = card(o); return `<button class="rs-card ${o.kind}" data-pick="${i}" style="--t:${TYPES[k.type].color};--i:${i}"><i>${pic(k.icon)}</i><div><small><span class="rs-type">${TYPES[k.type].name}</span> ${k.tag}</small><b>${k.name}</b>${k.text ? `<p>${k.text}</p>` : ''}<div class="rs-chips">${chips(k.lines)}</div>${k.pair ? `<em>Combo: ${pic(k.pair.icon)} ${k.pair.name}</em>` : ''}${k.hint ? `<em>${k.hint}</em>` : ''}</div></button>`; };

// ---- Screens ---------------------------------------------------------------
// Redrawing a screen keeps the same button focused, so a keyboard or controller never loses its place.
const mark = el => el && $('#rsBody')?.contains(el) ? Object.entries(el.dataset).filter(([k]) => k !== 'v').map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('') : '';
function show(name, html, wide = false) {
  const p = $('#rsPanel'), was = screen === name ? mark(document.activeElement) : ''; screen = name; readyAt = performance.now() + 280; p.hidden = false; p.className = name + (wide ? ' wide' : ''); $('#rsBody').innerHTML = html; $('#rsBody').scrollTop = 0; $('#rsHud').inert = true;
  p.setAttribute('aria-label', $('#rsBody h2')?.textContent || 'Menu'); const el = (was && $('#rsBody').querySelector(was)) || (root.classList.contains('nav') ? home() : null); (el || p).focus({ preventScroll: true });
  stick.id = null; stick.x = stick.y = 0; keys.clear(); $('#rsStick').hidden = true;
}
function hide() { screen = ''; $('#rsPanel').hidden = true; $('#rsHud').inert = false; last = 0; for (const code of down) { const act = actionOf(code); if (WAYS[act]) keys.add(act); } }

// ---- Settings ----------------------------------------------------------------
let from = '', binding = '', padUsed = false;
const toggle = (id, name, note = '') => `<button class="rs-switch" role="switch" data-opt="${id}" aria-checked="${opts[id]}"><span>${name}${note ? `<small>${note}</small>` : ''}</span><i></i></button>`;
const slider = (id, name, min, max, step, note = '') => `<label class="rs-slide"><span>${name} <output>${opts[id]}%</output>${note ? `<small>${note}</small>` : ''}</span><input type="range" data-set="${id}" min="${min}" max="${max}" step="${step}" value="${opts[id]}"></label>`;
const hasKeys = matchMedia('(any-hover:hover)'), canFill = () => can('fullscreen') || document.fullscreenEnabled;
function settings() {
  const y = screen === 'settings' ? $('#rsBody').scrollTop : 0;
  show('settings', `<h2>Settings</h2>
    <h4>Sound</h4>${toggle('sfx', 'Sound effects')}${slider('sfxVol', 'Sound effects volume', 0, 100, 5)}${toggle('music', 'Music')}${slider('musicVol', 'Music volume', 0, 100, 5)}
    <h4>Screen</h4>${canFill() ? '<button class="rs-wide" data-act="fullscreen">Switch fullscreen on or off</button>' : ''}${slider('text', 'Text size', 100, 140, 10)}${toggle('shake', 'Screen shake')}${toggle('flashes', 'Flashing effects', 'Off also stops enemies blinking white when hit')}${toggle('calm', 'Less movement', 'No sliding or bouncing menus')}
    <h4 id="rsHands">Dash and Super buttons</h4><div class="rs-hands" role="radiogroup" aria-labelledby="rsHands">${HANDS.map(([id, name]) => `<button role="radio" data-hands="${id}" aria-checked="${opts.hands === id}"><i class="${id}" aria-hidden="true"><u></u><u></u></i>${name}</button>`).join('')}</div>
    <h4>Comfort</h4>${slider('speed', 'Game speed', 50, 100, 10, 'Slows everything down equally')}${slider('hurt', 'Damage you take', 25, 100, 25)}${toggle('autoSuper', 'Use the super by itself', 'As soon as it is ready')}${toggle('intros', 'Enemy and boss intros')}${toggle('buzz', 'Vibration', 'On phones and controllers that have it')}
    ${hasKeys.matches ? `<h4>Keys</h4><div class="rs-keys">${ACTIONS.map(a => `<button data-key="${a.id}" aria-pressed="${binding === a.id}"><span>${a.name}</span><b>${binding === a.id ? 'Press a key' : keyName(keyFor(a.id))}</b></button>`).join('')}</div><p>The arrow keys, left Shift, Q and Escape also work. On a controller: left stick to move, A to dash, B or X for the super, Start to pause.</p>` : ''}
    <div class="rs-row"><button data-act="reset">Reset settings</button>${can('quit') && from === 'lobby' ? '<button data-act="close">Quit to desktop</button>' : ''}<button class="go" data-act="leave">Done</button></div>`);
  $('#rsBody').scrollTop = y;
}
function leave() { binding = ''; if (from === 'pause') { screen = ''; pause(); } else lobby(); }
function fullscreen() { if (can('fullscreen')) ask('fullscreen'); else if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
function comfort(o) { if (!root) return; root.classList.toggle('calm', o.calm); root.dataset.side = o.hands; root.classList.toggle('noflash', !o.flashes); root.classList.toggle('big', o.text > 110); root.style.setProperty('--ts', o.text / 100); view.shakeOn = o.shake; view.calm = o.calm || system.matches; view.flashOn = o.flashes; if (run) run.ease = run.soft ? 0 : o.hurt / 100; if (music && music.on !== o.music) music.toggle(o.music); }
onOpts(comfort);
/** A short rumble, on whatever is being held. */
function buzz(ms, strong = .5) { if (!opts.buzz) return; try { if (padUsed) navigator.getGamepads().find(Boolean)?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * .6 }); else navigator.vibrate?.(ms * .4); } catch {} }

// ---- Getting around menus without a pointer ------------------------------------
const spots = () => [...($('.st-sheet') || $('#rsBody')).querySelectorAll('button:not(:disabled),summary,select,input')].filter(el => el.getClientRects().length);
const home = () => $('.st-sheet .go') || $('#rsBody [data-pick]') || $('#rsBody .st-card.on [data-stage]') || $('#rsBody .go') || spots()[0];
/** Move the focus to the nearest thing in that direction; sliders and lists change instead when pushed sideways. */
function steer(dx, dy) {
  root.classList.add('nav'); const all = spots(), now = all.includes(document.activeElement) ? document.activeElement : null; if (!now) { home()?.focus(); return; }
  if (dx && now.type === 'range') { now.value = +now.value + dx * now.step; now.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (dx && now.tagName === 'SELECT') { now.selectedIndex = Math.max(0, Math.min(now.options.length - 1, now.selectedIndex + dx)); now.dispatchEvent(new Event('change', { bubbles: true })); return; }
  const box = $('.rs-scroll'), view = box && !box.contains(now) && box.getBoundingClientRect(); // from outside a list, only what can be seen in it counts
  const a = now.getBoundingClientRect(), gap = (p, q, r, s) => Math.max(0, r - q, p - s); let best = null, low = Infinity;
  for (const el of all) { if (el === now) continue; const b = el.getBoundingClientRect(); if (view && box.contains(el) && (b.bottom > view.bottom + 4 || b.top < view.top - 4)) continue; const mx = (b.left + b.right - a.left - a.right) / 2, my = (b.top + b.bottom - a.top - a.bottom) / 2; if (dx * mx + dy * my < 4 || (dx && gap(a.top, a.bottom, b.top, b.bottom) > 0)) continue; const along = dx ? gap(a.left, a.right, b.left, b.right) : gap(a.top, a.bottom, b.top, b.bottom), side = dx ? Math.abs(my) : gap(a.left, a.right, b.left, b.right) * 2 + Math.abs(mx) * .1, cost = along + side; if (cost < low) { low = cost; best = el; } }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest' }); } else if (dy) scrollBy(dy * 90);
}
const scrollBy = y => { const box = $('.rs-scroll') || $('#rsBody'); box.scrollTop += y; };
function back() { if (screen === 'settings') leave(); else if (screen === 'lobby' && tab === 'stages' && places.close()) return; else if (screen === 'lobby' && tab === 'crap' && crap) $('[data-act=shelf]').click(); else if (screen === 'buy') shop(); else if (screen === 'pause') hide(); }
function turnTab(d) { if (screen !== 'lobby') return; const all = [...root.querySelectorAll('[data-tab]')]; all[(all.findIndex(b => b.dataset.tab === tab) + d + all.length) % all.length].click(); }

const unlocker = b => b.need ? `<button class="go" disabled>${pic('lock')} ${NEEDS[b.need].text}: ${NEEDS[b.need].have(save)} / ${NEEDS[b.need].of}</button>` : `<button class="go" data-act="unlock" ${save.coins < b.cost ? 'disabled' : ''}>Unlock ${b.name} · ${pic('coin')} ${b.cost}</button>`;
/** The stage screen, and what it needs from here. */
const places = stageScreen({ $: s => $(s), root: () => root, save: () => save, persist, pic, clock, chips, stageOpen, before, unlockTime: UNLOCK_TIME, daily, owned, visible, rushLength: RUSH_LENGTH, unlock: unlocker, calm: () => view.calm, zoom: () => opts.text / 100, fx: (n, f = .7) => fx(n, f, 0), voice: d => voice(d, 'crack', .5), redraw: () => again(() => {}),
  heat: () => `<div class="rs-heat"><div><h4>Stink level ${save.heat}</h4><div class="rs-chips">${save.heat ? chips(describe(heatMods(save.heat))) : '<span>Normal difficulty</span>'}</div></div><button data-heat="-1" aria-label="Lower stink level" ${save.heat ? '' : 'disabled'}>−</button><button data-heat="1" aria-label="Raise stink level" ${save.heat < MAX_HEAT ? '' : 'disabled'}>+</button></div>` });
/** Where a butt feels at home, and where it had better be careful. */
const homes = b => { const p = homesOf(b), line = (o, icon, kind) => `<li class="${kind}">${pic(icon)}<span><small>${kind === 'home' ? 'Home Turf' : 'Vulnerable'}</small><b>${o.stage.name}</b> ${o.why}</span></li>`; return `<ul class="rs-homes">${p.home.map(o => line(o, 'door', 'home')).join('')}${p.weak.map(o => line(o, 'hazard', 'weak')).join('')}</ul>`; };
/** Redraws the Stats tab in place, keeping the scroll and the focus where they were. */
function drawStats(d = {}) { const box = $('.rs-scroll'), y = box.scrollTop; box.innerHTML = statsHtml(save, statsUi, pic); box.scrollTop = y; const k = ['sort', 'row', 'all', 'run'].find(k => d[k]); if (k) box.querySelector(`[data-${k}="${d[k]}"]`)?.focus({ preventScroll: true }); }
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M8 8l8 8M16 8l-8 8"/></svg>';
function lobby() {
  if (tab !== 'looks') { firstLook = false; still(); } else if (!save.looksSeen) { firstLook = save.looksSeen = true; persist(); }
  const b = byId(BUTTS, save.butt) || BUTTS[0], has = owned(b), w = byId(WEAPONS, b.weapon);
  const tabs = [['butts', 'Butts'], ['looks', 'Outfits'], ['stages', 'Stages'], ['shop', 'Upgrades'], ['goals', 'Goals'], ['stats', 'Stats'], ['crap', 'Crapendium'], ['book', 'Guide']].map(([id, n]) => `<button data-tab="${id}" aria-pressed="${tab === id}">${n}</button>`).join('');
  let body = '';
  if (tab === 'butts') body = `<div class="rs-hero"><canvas id="rsHero" width="320" height="320"></canvas><div><h3>${b.name}</h3>${b.line ? `<p class="rs-motto">${b.line}</p>` : ''}<div class="rs-chips">${chips(describe(b.mods))}</div><p class="rs-start"><b>${STYLES[b.move].name}.</b> ${STYLES[b.move].text}</p>${shrugs(b).length ? `<p class="rs-start">${pic('shield')} Shrugs off <b>${shrugs(b).join(', ')}</b></p>` : ''}<p class="rs-start">${pic(w.icon)} Starts with <b>${w.name}</b></p><p class="rs-start">${pic(b.sup.icon)} <b>${b.sup.name}</b>, super from level ${SUPER_LEVEL}. ${b.sup.text}</p></div>${homes(b)}</div>
    <div class="rs-butts">${BUTTS.filter(visible).map(x => `<button data-butt="${x.id}" aria-pressed="${x === b}" class="${owned(x) ? '' : 'locked'}"><canvas width="160" height="160"></canvas><span>${x.name}</span>${owned(x) ? '' : `<small>${x.need ? pic('lock') : `${pic('coin')} ${x.cost}`}</small>`}</button>`).join('')}</div>`;
  if (tab === 'stages') body = places.html();
  if (tab === 'looks') { const cell = o => { const on = save.worn.includes(o.id), has = save.outfits.includes(o.id), boss = o.boss && byId(everyBoss, o.boss), known = has || (!SECRETS.includes(boss) || save.secrets.includes(o.boss)) && (!boss?.monster || save.monsters.includes(o.boss)); return `<button data-fit="${o.id}" aria-pressed="${on}" class="${has || (o.cost && save.coins >= o.cost) ? '' : 'locked'}" ${has || (o.cost && save.coins >= o.cost) ? '' : 'disabled'}><canvas width="160" height="160"></canvas>${on ? '<svg class="rs-tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.5l3.5 3.5L17 8.5"/></svg>' : ''}<span>${known ? itemName(o) : 'Unknown'}</span>${has ? '' : `<small>${o.cost ? `${pic('coin')} ${o.cost}` : known ? `Beat ${boss.name}` : boss.monster ? `30:00, ${byId(STAGES, boss.stage).name}` : 'Beat a secret boss'}</small>`}</button>`; };
    // Only what is yours, or for sale. What bosses still have is listed in the Crapendium.
    const group = k => { const list = OUTFITS.filter(o => o.slot === k), show = list.filter(o => o.cost || save.outfits.includes(o.id)), rest = list.length - show.length; return `${show.length ? `<div class="rs-butts">${show.map(cell).join('')}</div>` : ''}${rest ? `<button data-tab="crap" class="rs-more">${pic('skull')} Bosses still have ${rest} of these</button>` : ''}`; };
    const n = save.worn.length, saved = save.looks.some(l => sameLook(l, save.worn)), full = LOOKS.flatMap(([k]) => save.worn.filter(id => byId(OUTFITS, id).slot === k));
    body = `<div class="rs-fitting"><canvas id="rsHero" width="640" height="640" role="img" aria-label="Your butt, wearing ${n ? listed(full) : 'nothing'}"></canvas><div class="rs-worn"><h3>${n ? `${n} ${n === 1 ? 'Item' : 'Items'} Equipped` : 'Butt Naked'}</h3>${n ? `<div class="rs-gear">${full.map(id => `<button data-off="${id}" aria-label="Take off ${nameOf(id)}" title="Take off ${nameOf(id)}"><canvas width="112" height="112"></canvas>${CROSS}</button>`).join('')}</div>` : ''}${looksNote ? `<p role="status">${looksNote}</p>` : firstLook ? '<p>Wear one thing from each group, plus any extras. Tap it again to take it off. Outfits only change how you look.</p>' : ''}</div><div class="rs-acts"><button data-act="surprise" ${save.outfits.length > 1 ? '' : 'disabled'}>${pic('dice')}Surprise Me</button><button data-act="undress" ${n ? '' : 'disabled'}>${pic('hanger')}Strip Down</button><button data-act="undo" ${past.length ? '' : 'disabled'}>${pic('undo')}Undo</button><button data-act="saveLook" ${n && !saved ? '' : 'disabled'}>${pic('savestar')}${n && saved ? 'Saved' : 'Save Look'}</button></div></div>
    <div class="rs-mini" aria-hidden="true"><div><canvas id="rsMini" width="192" height="192"></canvas><b>${n ? `${n} ${n === 1 ? 'Item' : 'Items'} Equipped` : 'Butt Naked'}</b><span>${looksNote}</span></div></div>
    ${save.looks.length ? `<h4>Saved looks</h4><div class="rs-butts">${save.looks.map((l, i) => `<div class="rs-look"><button data-look="${i}" aria-pressed="${sameLook(l, save.worn)}" aria-label="Wear look ${i + 1}: ${listed(l)}"><canvas width="160" height="160"></canvas><span>Look ${i + 1}</span></button><button data-unlook="${i}" aria-label="Delete look ${i + 1}">${CROSS}</button></div>`).join('')}</div>` : ''}${LOOKS.map(([k, n]) => `<h4>${n}</h4>${group(k)}`).join('')}`; }
  if (tab === 'crap') body = crap ? page(save, crap, pic, crapPhase, crapAct) : shelf(save, pic);
  if (tab === 'goals') body = goalsHtml(save, pic);
  if (tab === 'shop') body = `<p>Permanent upgrades. They apply to every run and every butt.</p><div class="rs-shop">${PERMS.map(p => { const n = save.perms[p.id] || 0, full = n >= p.max; return `<button data-perm="${p.id}" ${full || save.coins < price(p) ? 'disabled' : ''}><i>${pic(p.icon)}</i><div><b>${p.name}</b><small>${p.text || describe(p.mods).map(m => m.text).join(', ')}</small><span class="rs-pips">${'●'.repeat(n)}${'○'.repeat(p.max - n)}</span></div><strong>${full ? 'Max' : pic('coin') + ' ' + price(p)}</strong></button>`; }).join('')}</div>`;
  if (tab === 'stats') body = statsHtml(save, statsUi, pic);
  if (tab === 'book') body = book();
  show('lobby', `<div class="rs-top"><h2>Butt Survivors</h2><span class="rs-coins">${pic('coin')} ${save.coins}</span><button data-act="settings" aria-label="Settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 17h18"/><circle cx="8" cy="7" r="3"/><circle cx="16" cy="17" r="3"/></svg></button><button data-act="exit">Simulator</button></div><div class="rs-tabs">${tabs}</div>${tab === 'stages' ? body : `<div class="rs-scroll">${body}</div><div class="rs-foot">${has ? `<button class="go" data-act="start">${places.label() || `Start in ${byId(STAGES, save.stage).name}`}</button>` : unlocker(b)}<small>${runRecord()}</small></div>`}`, true); $('#rsPanel').classList.toggle('stages', tab === 'stages'); $('.rs-tabs [aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest' }); if (tab === 'stages') places.after();
  if (tab === 'butts') { hero = b; $('#rsHero').classList.toggle('locked', !has); root.querySelectorAll('[data-butt]').forEach(el => { const x = byId(BUTTS, el.dataset.butt); portrait(el.querySelector('canvas'), x, !owned(x)); }); }
  if (tab === 'looks') { hero = b; $('#rsBody').querySelector('.rs-foot').classList.add('wide'); root.querySelectorAll('[data-off]').forEach(el => outfitIcon(el.querySelector('canvas'), el.dataset.off)); root.querySelectorAll('[data-look]').forEach(el => outfitPortrait(el.querySelector('canvas'), b, save.looks[el.dataset.look])); }
  if (tab === 'looks') root.querySelectorAll('[data-fit]').forEach(el => { const o = byId(OUTFITS, el.dataset.fit), hidden = o.boss && !save.outfits.includes(o.id) && byId([...SECRETS, ...MONSTERS], o.boss) && ![...save.secrets, ...save.monsters].includes(o.boss); outfitPortrait(el.querySelector('canvas'), b, hidden ? null : el.disabled ? o.id : putOn(save.worn, o.id).worn); });
  if (tab === 'crap') { root.querySelectorAll('[data-face]').forEach(el => { const d = byId(everyBoss, el.dataset.face); foePortrait(el, d, !knows(save, d)); }); root.querySelectorAll('[data-drop]').forEach(el => outfitPortrait(el.querySelector('canvas'), b, el.dataset.drop)); if ($('#crArt')?.dataset.dark) foePortrait($('#crArt'), byId(everyBoss, crap), true); }
  if (tab === 'book') root.querySelectorAll('[data-obj]').forEach(el => objectPortrait(el, el.dataset.obj));
  if (tab === 'book') root.querySelectorAll('[data-foe]').forEach(el => foePortrait(el, byId([...ENEMIES, GOBLIN, ...everyBoss], el.dataset.foe), el.dataset.hidden));
}
// Nothing is ever bought by a single tap: every price gets its own yes or no.
let offered = null;
function wares(kind, id) {
  if (kind === 'perm') { const p = byId(PERMS, id), n = save.perms[id] || 0; return { name: p.name, cost: price(p), free: n < p.max, text: `${p.text || describe(p.mods).map(m => m.text).join(', ')}. Level ${n} of ${p.max} now. It lasts for good.`, icon: p.icon, take() { save.perms[id] = n + 1; } }; }
  if (kind === 'fit') { const o = byId(OUTFITS, id); return { name: o.name, cost: o.cost, free: !!o.cost && !save.outfits.includes(id), text: 'It only changes how you look, and it is yours for good.', draw: el => outfitPortrait(el, byId(BUTTS, save.butt), id), take() { save.outfits.push(id); wear(id); } }; }
  const b = byId(BUTTS, id); return { name: b.name, cost: b.cost, free: !owned(b), text: 'It is yours for good.', draw: el => portrait(el, b, false), take() { save.butts.push(id); } };
}
function offer(kind, id) {
  const w = wares(kind, id); if (!w.free || save.coins < w.cost) return; offered = { kind, id, y: $('.rs-scroll').scrollTop };
  show('buy', `<h2>Buy ${w.name}?</h2><div class="rs-ware">${w.draw ? '<canvas id="rsWare" width="240" height="240"></canvas>' : `<i>${pic(w.icon)}</i>`}<div><p>${w.text}</p><p>Costs ${pic('coin')} <b>${w.cost}</b>. You have ${save.coins}, so ${save.coins - w.cost} would be left.</p></div></div><div class="rs-row"><button data-act="keep">No thanks</button><button class="go" data-act="buy">Buy for ${pic('coin')} ${w.cost}</button></div>`);
  w.draw?.($('#rsWare')); if (root.classList.contains('nav')) $('[data-act=keep]').focus();
}
/** A random look from what you own. */
function luck() { const pick = l => l[Math.floor(Math.random() * l.length)], have = save.outfits.filter(id => byId(OUTFITS, id)); let worn = []; for (const [slot] of LOOKS) { const list = have.filter(id => byId(OUTFITS, id).slot === slot && !worn.some(w => clashes(w, id))); if (list.length && Math.random() < (slot === 'hat' ? .9 : .55)) worn.push(pick(list)); } return tidy(worn.length ? worn : [pick(have)]); }
/** Throws the dice. Not the look you already have, if there is any other. */
function surprise() { let worn = luck(); for (let i = 0; i < 12 && sameLook(worn, save.worn); i++) worn = luck(); dressIn(worn, '', Array.from({ length: 9 }, luck)); }
function buy() { const w = offered && wares(offered.kind, offered.id); if (w?.free && save.coins >= w.cost) { save.coins -= w.cost; w.take(); persist(); fx('coins', 1, 0); } shop(); }
/** Back to the list, where you left it. */
function shop() { const o = offered; offered = null; lobby(); if (!o) return; $('.rs-scroll').scrollTop = o.y; if (root.classList.contains('nav')) root.querySelector(`[data-${o.kind}="${o.id}"]`)?.focus({ preventScroll: true }); }
function book() {
  const row = (icon, name, text) => `<li><i>${pic(icon)}</i><div><b>${name}</b>${text}</div></li>`, wrap = d => `<div class="rs-chips">${chips(effectLines(d))}</div>`;
  const part = (title, items) => `<details><summary>${title} <small>${items.length}</small></summary><ul class="rs-book">${items.join('')}</ul></details>`;
  const foe = f => `<li><canvas data-foe="${f.id}" width="120" height="120"></canvas><div><b>${f.name}</b><p>${STAGES.filter(x => x.foes.includes(f.id) || x.bosses.includes(f.id) || RIVALS[x.id]?.slice(0, 2).includes(f.id)).map(x => `<span title="${x.name}">${pic(x.icon)}</span>`).join(' ')}${f.ail ? ` causes ${pic(byId(AILMENTS, f.ail).icon)} ${byId(AILMENTS, f.ail).name}` : ''}</p>${f.tough && trait(f).length ? `<div class="rs-chips">${chips(trait(f))}</div>` : ''}${f.bio || BIOS[f.id] ? `<p>${f.bio || BIOS[f.id]}</p>` : ''}</div></li>`;
  const trait = f => [f.tough >= 1.15 ? { text: 'Tough', good: false } : f.tough <= .85 ? { text: 'Fragile', good: true } : null, f.hit >= 1.1 ? { text: 'Hits hard', good: false } : f.hit <= .95 ? { text: 'Hits softer', good: true } : null, f.speed >= 70 ? { text: 'Fast', good: false } : f.speed <= 50 ? { text: 'Slow', good: true } : null].filter(Boolean);
  const beast = f => { const known = save.monsters.includes(f.id), st = byId(STAGES, f.stage); return `<li><canvas data-foe="${f.id}" ${known ? '' : 'data-hidden="1"'} width="120" height="120"></canvas><div><b>${known ? f.name : 'Something enormous'}</b><p>${pic(st.icon)} ${st.name}</p><p>${known ? f.bio : 'Nobody has come back to describe it.'}</p></div></li>`; };
  const secret = f => { const known = save.secrets.includes(f.id), st = byId(STAGES, f.stage); return `<li><canvas data-foe="${f.id}" ${known ? '' : 'data-hidden="1"'} width="120" height="120"></canvas><div><b>${known ? f.name : 'Somebody'}</b><p>${pic(st.icon)} ${st.name}</p><p>${known ? f.bio : f.hint}</p></div></li>`; };
  return `<p>Move to dodge; weapons fire by themselves. Collect gems to level up. You can carry ${SLOTS} weapons and ${SLOTS} items. A level 8 weapon plus its matching item evolves in the next ${pic('gift')}. Beat the boss that arrives at 15:00 to win (29:00 in Commodus). Beaten bosses come back later as smaller, weaker versions, one at a time.</p><p>Bosses transform at half health and make a last stand near the end. Each owns five things to wear: the first two wins always drop one, after that the odds are good. A bounty makes sure of it. On stages you have cleared, bosses sometimes turn up as a rare variant.</p><p>After a win you can keep going. Once your build is full, level-ups offer small upgrades that never run out. Something odd happens every three minutes, and at 30:00 the stage's monster arrives (40:00 in Commodus).</p><p>From level ${SUPER_LEVEL} your super can be used whenever it is full: tap the big button, or press ${keyName(keyFor('super'))} (B or X on a controller). Bump into stage objects to set them off. Side jobs are optional.</p><p>${pic('seven')} In Commodus the big machine spins every 20 seconds for the whole room. Two faces alike do something, three do much more, and three misses earn a favor. A favor is a roulette wheel whenever you want one: press ${keyName(keyFor('favor'))} (Y on a controller) or tap the horn. Hold it to buy one for 20 coins of the run, ${MAX_BUYS} times at most. The man with the gold horn cannot be hurt, and sometimes he helps.</p><p>${pic('door')} Every butt has at least one Home Turf: a stage where it can do something nobody else can. ${pic('shield')} Resistant means a hazard does little or nothing to it. ${pic('hazard')} Vulnerable means a hazard hits it harder. The Stages tab lists all three, and any butt can win anywhere.</p>`
    + part('Weapons and evolutions', WEAPONS.map(w => row(w.icon, w.name, `<p>${w.text}</p><p>+ ${pic(byId(PASSIVES, w.with).icon)} ${byId(PASSIVES, w.with).name} = ${pic(w.evo.icon)} <b>${w.evo.name}</b>: ${w.evo.text}</p>`)))
    + part('Items', PASSIVES.map(p => row(p.icon, p.name, wrap(p)))) + part('Dubious deals', DEALS.map(p => row(p.icon, p.name, wrap(p))))
    + part('Combos', COMBOS.map(p => row(p.icon, p.name, `<p>${p.needs.map(id => pic(byId(WEAPONS, id).icon) + ' ' + byId(WEAPONS, id).name).join(' + ')}</p>` + wrap(p))))
    + part('Bathroom events', EVENTS.map(p => row(p.icon, p.name, wrap(p)))) + part('Timed buffs', BOOSTS.map(p => row(p.icon, p.name, wrap(p)))) + part('Timed debuffs', AILMENTS.map(p => row(p.icon, p.name, wrap(p))))
    + part('Super abilities', BUTTS.filter(b => !b.secret || owned(b)).map(b => row(b.sup.icon, b.sup.name, `<p>${pic(b.icon)} ${b.name}</p><p>${b.sup.text}</p>`)))
    + part('Stage objects', STAGES.map(x => `<li><canvas data-obj="${PROPS[x.id].id}" width="120" height="120"></canvas><div><b>${PROPS[x.id].name}</b><p>${pic(x.icon)} ${x.name}</p><p>${PROPS[x.id].text}</p></div></li>`))
    + part('Side jobs', JOBS.map(j => row(j.icon, j.name, `<p>${j.time} seconds. Pays coins, experience, a snack and a buff. Every third job adds a present.</p>`)))
    + part('Enemies', [...ENEMIES, GOBLIN].map(foe)) + '<button data-tab="crap" class="rs-more">' + pic('skull') + ' Every boss has a page in the Crapendium</button>'
    + part('Rivals', Object.entries(RIVALS).map(([id, [a, z, one, two]]) => row(`foe:${a}+foe:${z}`, `${byId(BOSSES, a).name} and ${byId(BOSSES, z).name}`, `<p>${pic(byId(STAGES, id).icon)} ${byId(STAGES, id).name}, at 9:00</p><p>"${one}" "${two}"</p>`)))
    + `<details><summary>Secret bosses <small>${save.secrets.length} of ${SECRETS.length} found</small></summary><p>Every stage hides one. Each one you beat makes you 2% stronger for good.</p><ul class="rs-book">${SECRETS.map(secret).join('')}</ul></details>`
    + part('Endless upgrades', PERKS.map(p => row(p.icon, p.name, wrap(p) + (p.max < 99 ? `<p>Up to ${p.max} times</p>` : '')))) + part('Overtime events', OVERTIME.map(o => row(o.icon, o.name, `<p>${o.text}. ${o.time} seconds, then a present.</p>`)))
    + `<details><summary>Monsters at 30:00 <small>${save.monsters.length} of ${MONSTERS.length} beaten</small></summary><p>Every stage has one. Win, keep going, and it arrives at 30:00 (40:00 in Commodus). Beat it for its outfits.</p><ul class="rs-book">${MONSTERS.map(beast).join('')}</ul></details>`;
}
// Your gear in one row, best weapon first. Tapping it opens the full list.
function loadout() {
  const dealt = Object.values(run.dealt).reduce((a, b) => a + b, 0) || 1, level = w => w.evo ? 'Evolved' : `Level ${w.level}`;
  const guns = run.weapons.map(w => { const d = byId(WEAPONS, w.id), part = (run.dealt[w.id] || 0) / dealt; return { ...w, look: w.evo ? d.evo : d, part, share: part && part < .005 ? 'under 1%' : `${Math.round(part * 100)}%` }; }).sort((a, b) => b.part - a.part);
  const icons = list => list.length ? `<p class="rs-icons">${list.map(([d, n]) => `<span title="${d.name}">${pic(d.icon)}${n}</span>`).join('')}</p>` : '', named = (title, list) => list.length ? `<p>${title}: ${list.map(d => `${pic(d.icon)} ${d.name}`).join(', ')}</p>` : '';
  return `<details class="rs-gear"><summary><span class="rs-gun-head">Share of damage</span><span class="rs-guns">${guns.map((w, i) => `<span class="${!i && w.part ? 'top' : ''}" title="${w.look.name}">${pic(w.look.icon)}<b>${w.share.replace('under ', '&lt;')}</b></span>`).join('')}</span></summary><ul class="rs-book">${guns.map(w => `<li><i>${pic(w.look.icon)}</i><div><b>${w.look.name}</b> <small>${level(w)}</small><div class="rs-share"><u style="width:${w.part * 100}%"></u></div><small>${w.share} of damage</small></div></li>`).join('')}</ul>${icons(Object.entries(run.perks).map(([id, n]) => [byId(PERKS, id), n]))}${named('Combos', run.combos)}${named('Deals', run.deals.map(id => byId(DEALS, id)))}</details>${icons(run.passives.map(p => [byId(PASSIVES, p.id), p.level]))}`;
}
function pause() { if (!run || run.over) return; if (screen) { if (/burst|picked/.test(screen)) pauseNext = true; return; } show('pause', `<h2>Paused</h2><p>${clock(run.t)} · level ${run.level} · ${run.kills} kills</p><p>${pic(run.butt.sup.icon)} <b>${run.butt.sup.name}</b>${run.level < SUPER_LEVEL ? `, from level ${SUPER_LEVEL}` : ''}. ${run.butt.sup.text}</p>${loadout()}<div class="rs-row"><button class="go" data-act="resume">Resume</button><button data-act="settings">Settings</button>${toggle('sfx', 'Sounds')}${toggle('music', 'Music')}<button data-act="quit">End run</button></div>`); }
// Levelling up: a quick ring bursts out of your butt before the cards slide in.
// Picking one makes it flash while the rest drop away. Both are skipped with reduced motion.
let burstEnd = 0, closeAt = 0, closedAt = -1e9;
const system = matchMedia('(prefers-reduced-motion:reduce)'), calm = { get matches() { return opts.calm || system.matches; } };
function burst(now) { const el = $('#rsBurst'); screen = 'burst'; burstEnd = now + 420; el.innerHTML = `<i></i><i></i><b>Level ${run.level}</b>`; el.hidden = false; }
function picked(el) {
  play('boing', .5); if (calm.matches) { closedAt = performance.now(); hide(); return; }
  screen = 'picked'; closeAt = performance.now() + 240; $('#rsPanel').classList.add('closing'); el.classList.add('chosen');
}
function pendingScreen() {
  $('#rsBurst').hidden = true;
  const p = run.pending;
  if (run.marathon && ['win', 'legend'].includes(p.type)) { spoil = null; if (p.type === 'win') run.continueEndless(); else run.close(); hide(); music.jingle('win'); banner(`${pic('hourglass')} ${p.type === 'win' ? 'The stage is beaten' : run.legend.name + ' is no more'}. The run goes on`, 3600, 'super'); return; }
  if (p.type === 'level') { show('level', `<h2>Level ${run.level}</h2><div class="rs-cards">${p.options.map(cardHtml).join('')}</div><div class="rs-row"><button data-act="reroll" ${run.rerolls ? '' : 'disabled'}>${pic('dice')} Reroll ${run.rerolls}</button><button data-act="banish" ${run.banishes && p.options.some(o => ['weapon', 'passive'].includes(o.kind)) ? '' : 'disabled'}>${pic('nope')} Banish ${run.banishes}</button><button data-act="skip">Skip for ${pic('coin')}</button></div>`); }
  if (p.type === 'deal') show('deal', `<h2>The suspicious stall</h2><p>A voice offers you something. There is always a catch.</p><div class="rs-cards">${p.options.map(cardHtml).join('')}</div><div class="rs-row"><button data-act="skip">Back away slowly</button></div>`);
  if (p.type === 'chest') { fx(p.jackpot ? 'secretdown' : 'jobdone'); show('chest', haulHtml(p)); }
  if (p.type === 'win') { spoil = null; play('win'); show('win', `<h2>${run.mode === 'rush' ? 'All ten are down' : byId(BOSSES, run.stage.bosses.at(-1)).name + ' is down'}</h2><p>${clock(run.t)}, ${run.kills} kills. You may retire with dignity, or keep going${run.mode === 'rush' ? ' until something finally gets you' : `. Something odd happens every three minutes, and something enormous arrives at ${clock(monsterAt(run.stage))}`}.</p>${loot.length ? `<p class="rs-news">${pic('gift')} ${loot.slice(-3).map(itemName).join(', ')}</p>` : ''}${loadout()}<div class="rs-row"><button class="go" data-act="quit">Claim victory</button><button data-act="endless">Keep going</button></div>`); }
  if (p.type === 'legend') { const got = loot.filter(o => o.boss === run.legend.id); show('win', `<h2>${run.legend.name} is no more</h2><p>${clock(run.t)}, ${run.kills} kills. There is nothing bigger than that in here. Retire a legend, or keep going: another monster turns up in fifteen minutes.</p><div class="rs-trophy"><canvas id="rsTrophy" width="360" height="360"></canvas>${got.length ? `<p class="rs-news">${pic('party')} ${got.map(itemName).join(', ')}</p>` : ''}</div>${loadout()}<div class="rs-row"><button class="go" data-act="quit">Retire a legend</button><button data-act="legendOn">Keep going</button></div>`); foePortrait($('#rsTrophy'), run.legend); }
}
// Can run twice for one run (tab hidden, then resumed), so it only ever adds the difference.
let bestWas = 0, statsWas = newStats(), statsUi = { butt: '', sort: {}, all: {}, open: '', run: '' }, fxShown = null, paid = 0, counted = 0, fresh = [];
function bank() {
  if (run.test) return 0; // a skipped-ahead test run counts for nothing
  const n = run.payout(), id = run.stage.id; save.coins += n - paid; paid = n; save.kills += run.kills - counted; counted = run.kills; save.best = Math.max(save.best, Math.floor(run.t));
  if (!banked) { banked = true; save.runs++; }
  if (run.mode === 'daily') { const day = run.day; if (save.daily.day !== day) save.daily = { day, best: 0 }; save.daily.best = Math.max(save.daily.best, score(run)); }
  if (run.mode === 'rush') save.rush = Math.max(save.rush, run.won ? RUSH_LENGTH : run.rush?.done || 0);
  if (!run.mode && run.won && save.cleared[id] === undefined) save.cleared[id] = run.heat; if (run.won && !run.counted) { run.counted = true; save.wins++; }
  if (!run.mode) save.reached[id] = Math.max(save.reached[id] || 0, Math.floor(run.t)); if (run.marathon) save.endless[id] = Math.max(save.endless[id] || 0, Math.floor(run.t)); master(save, run, Date.now());
  save.stats = withRun(statsWas, run);
  for (const g of GOALS) if (!save.goals.includes(g.id) && reached(g, run, save)) { save.goals.push(g.id); save.coins += g.pay; fresh.push(g); }
  met.push(...discover(save, run)); persist(); return n;
}
/** Everything the run earned, in one box: coins, outfits, stages and goals. */
function rewards(n, opened) {
  const goals = [...fresh].sort((a, b) => b.pay - a.pay), extra = goals.reduce((a, g) => a + g.pay, 0), few = goals.length > 4 ? goals.slice(0, 3) : goals, rest = goals.slice(few.length); if (!(n + extra) && !loot.length && !opened.length && !met.length) return '';
  const line = (icon, name, more = '') => `<li>${pic(icon)}<span>${name}</span>${more ? `<b>${more}</b>` : ''}</li>`;
  return `<section class="rs-earned"><div class="rs-sum">${loot.length ? '<canvas id="rsLoot" width="200" height="200"></canvas>' : ''}<div><b class="rs-total">${pic('coin')} +${num(n + extra)}</b>${extra ? `<small>${num(n)} from the run, ${num(extra)} from ${goals.length === 1 ? 'a goal' : 'goals'}</small>` : ''}${loot.length ? `<p>New ${loot.length > 1 ? 'outfits' : 'outfit'}: <b>${loot.slice(0, 4).map(itemName).join(', ')}${loot.length > 4 ? ` and ${loot.length - 4} more` : ''}</b></p>` : ''}</div></div>${opened.length || goals.length || met.length ? `<ul>${met.map(b => line(b.icon, `Secret butt found: ${b.name}`)).join('')}${opened.map(x => line(x.icon, `New stage: ${x.name}`)).join('')}${few.map(g => line('flag', g.name, `+${num(g.pay)}`)).join('')}${rest.length ? line('flag', `${rest.length} more goals`, `+${num(rest.reduce((a, g) => a + g.pay, 0))}`) : ''}</ul>` : ''}</section>`;
}
function finish() { if (run.over && !run.test && run.killer && collection(run.killer.id).length) { trophy(save, run.killer.id).deaths++; }
  const beat = run.won && !run.over, foe = run.over && run.killer?.quote && run.enemies.find(e => e.boss && !e.dead && e.def.id === run.killer.id); music.jingle(beat ? 'win' : 'over'); // winning at 15:00 and dying later is still dying
  const shut = STAGES.filter((s, i) => !stageOpen(i)), n = bank(), opened = shut.filter(s => stageOpen(STAGES.indexOf(s))), rush = run.mode === 'rush', day = run.mode === 'daily', mark = rush ? run.won ? RUSH_LENGTH : run.rush.done : day ? score(run) : Math.floor(run.t), was = bestWas, told = v => rush || day ? num(v) : clock(v);
  const versus = run.test ? 'Test run' : mark > was ? was ? `<b>New best!</b> Was ${told(was)}` : rush || day ? '' : 'First run here' : `Best ${rush ? '' : day ? 'today ' : 'here '}${told(was)}`;
  show('over', `<h2>${beat ? 'Victory' : run.over ? 'Wiped out' : 'Enough for today'}</h2><p class="rs-verdict">${ending(run)}</p><div class="rs-score"><span class="rs-big">${rush ? `${mark} / ${RUSH_LENGTH}` : clock(run.t)}</span><span>${day ? `${num(mark)} points. ` : ''}${versus}</span></div><p class="rs-facts-line">${pic(run.stage.icon)} ${run.stage.name} · level ${run.level} · ${num(run.kills)} kills${foe ? `<br>${run.killer.name} had ${Math.max(1, Math.round(foe.hp / foe.max * 100))}% health left` : ''}${run.over && run.won && !run.test && !rush ? `<br>${pic('medal')} You had already beaten the stage, so the win counts` : ''}</p><p class="rs-known">You are now known as <b>${titleFor(run)}</b></p>${rewards(n, opened)}${loadout()}<div class="rs-row"><button class="go" data-act="start">Run again</button><button data-act="lobby">${opened.length ? 'Pick a stage' : 'Butts and stages'}</button>${run.test ? '' : '<button data-act="lobby" data-view="stats">Stats</button>'}</div>`); if (opened.length) tab = 'stages';
  if (loot.length) outfitPortrait($('#rsLoot'), run.butt, tidy(loot.map(o => o.id)));
}

/** kind: '' normal, 'daily', 'rush', 'endless' (a normal run that never stops to celebrate) or 'test' (nothing is saved). */
function start(kind = '') {
  fakeWin('');
  mode = kind; const marathon = kind === 'endless', test = kind === 'test'; if (marathon || test) kind = ''; const perms = { ...save.perms, trophies: save.secrets.length };
  if (kind === 'daily') { const d = daily(); run = new Run({ small: Math.min(root.clientWidth, root.clientHeight) < 560, butt: d.butt.id, stage: d.stage.id, twist: d.twist, rng: seeded(d.seed), mode: kind }); run.day = d.day; }
  else run = new Run({ butt: save.butt, stage: save.stage, heat: save.heat, perms, mode: kind, wild: !kind && save.cleared[save.stage] !== undefined, small: Math.min(root.clientWidth, root.clientHeight) < 560 });
  root.classList.toggle('slots', run.stage.rule === 'slots'); run.marathon = marathon; run.test = test; run.soft = test && places.ui.soft; view.fit = wearing(); view.open = 0; loot = []; superQueued = false; hordeUntil = 0; banked = false; statsWas = save.stats; bestWas = kind === 'rush' ? save.rush : kind === 'daily' ? save.daily.day === run.day ? save.daily.best : 0   : marathon ? save.endless[run.stage.id] || 0 : save.reached[run.stage.id] || 0; paid = counted = 0; fresh = []; met = []; run.viewR = view.size(); run.ease = run.soft ? 0 : opts.hurt / 100; view.reset(); hide(); $('#rsHud').hidden = false; intros = []; pauseNext = false; $('#rsBurst').hidden = true; bannerLock = 0; $('#rsIntro').hidden = true; banner(kind === 'daily' ? `${pic(run.stage.icon)} Daily run: ${run.twist.name}. ${describe(run.twist.mods).map(m => m.text).join(', ')}` : kind === 'rush' ? `${pic('skull')} Boss rush` : test ? `${pic('todo')} Test run: nothing is saved` : `${pic(run.stage.icon)} ${run.stage.name}${marathon ? ', endless' : ''}${run.home ? `<br>${pic('door')} Home Turf. ${run.home.why}` : run.weak ? `<br>${pic('hazard')} Careful. ${run.weak.why}` : ''}`, kind || run.home || run.weak ? 4200 : 2200); drawHud();
}
function banner(text, ms = 2200, kind = '') { if (run?.meal) return; const b = $('#rsBanner'); if (performance.now() < bannerLock && !kind) return; bannerLock = kind ? performance.now() + ms : 0; b.className = kind; b.innerHTML = text; b.hidden = false; bannerUntil = performance.now() + ms; }

let hero = null, bannerLock = 0;
/** The big preview, and a small one that follows you down the list once the big one is out of sight. */
function fittingRoom(t) { const big = $('#rsHero'), mini = $('.rs-mini'), away = big.getBoundingClientRect().bottom < $('.rs-scroll').getBoundingClientRect().top + 30; mini.classList.toggle('on', away); fitting(away ? $('#rsMini') : big, hero, t, save.worn, calm.matches); }
// ---- Introductions ---------------------------------------------------------
// New enemies get a short splash, bosses a long one. The run waits, and a tap or Space skips it.
/** A boss makes itself heard. */
const voice = (d, kind, force = 1) => { const now = performance.now(), key = 'b' + kind; if (now - (heard[key] || 0) < (kind === 'wind' ? 420 : 80)) return; heard[key] = now; bossSfx(sound, d.id, fileOf(d.id).voice, kind, force); };
let introArt = [], intros = [], introEnd = 0, introFrom = 0, pauseNext = false;
function showIntro(e) {
  if (e.e === 'rivals') return showRivals(e);
  const d = e.def, boss = e.e === 'boss', name = d.name, el = $('#rsIntro'), strip = `<div class="ri-strip"><span>${(boss ? (e.monster ? `${clock(monsterAt(run.stage))} /// RUN /// MONSTER /// ` : e.secret ? 'SECRET BOSS /// CLASSIFIED /// ' : e.final ? 'FINAL BOSS /// WARNING /// ' : 'WARNING /// BOSS /// ') : 'NEW ENEMY /// ').repeat(boss ? 14 : 26)}</span></div>`, ail = d.ail && byId(AILMENTS, d.ail);
  screen = 'intro'; introFrom = performance.now(); introEnd = introFrom + (e.monster ? 6200 : e.secret ? 5000 : boss ? 4500 : 2600); dashQueued = false;
  el.className = boss ? e.monster ? 'boss monster' : e.secret ? 'boss secret' : 'boss' : ''; el.style.setProperty('--c', d.color);
  el.innerHTML = `${strip}<div class="ri-mid"><div class="ri-slash"></div><canvas width="560" height="560"></canvas><div class="ri-text"><small>${boss ? (e.monster ? 'The monster of this place' : e.secret ? 'Secret boss' : e.count ? `Boss ${e.count} of ${RUSH_LENGTH}` : e.final ? 'Final boss' : 'Boss') : 'New enemy'}</small><h2 aria-label="${name}">${name.split(' ').map((w, j, all) => { const at = all.slice(0, j).join(' ').length; return `<span>${[...w].map((l, i) => `<i style="animation-delay:${(boss ? 900 : 260) + (at + i) * (boss ? 45 : 24)}ms">${l}</i>`).join('')}</span>`; }).join(' ')}</h2>${boss ? `${fileOf(d.id).sub ? `<p class="ri-sub">${fileOf(d.id).sub}</p>` : ''}<q>${d.quote}</q>${fileOf(d.id).intro ? `<p class="ri-line">${fileOf(d.id).intro}</p>` : ''}${hoard(d)}${e.secret ? `<p class="ri-secret">${pic('eye')} You were not supposed to find this one.</p>` : ''}` : `<p>${AI_TEXT[d.ai]}${ail ? `. Can cause ${pic(ail.icon)} ${ail.name}` : ''}</p>`}</div></div>${strip}<em>Tap to skip</em>`;
  introArt = boss ? [[el.querySelector('canvas'), d]] : []; if (!boss) foePortrait(el.querySelector('canvas'), d); el.hidden = false; if (boss && !e.monster) setTimeout(() => { if (screen === 'intro') voice(d, 'intro', .8); }, 1150); if (e.monster) fx('monster', 1, 0); else if (e.secret) fx('secret', 1, 0); else play(boss ? 'alarm' : 'warn', 1, 0);
}
/** What a boss still has for you, on its introduction. */
function hoard(d) { const p = progress(save, d.id); return run?.test || !p.of ? '' : `<p class="ri-hoard">${pic(p.whole ? 'medal' : 'gift')} ${p.whole ? 'Collection complete' : `Collection ${p.have} of ${p.of}`}${save.bounty === d.id ? ` ${pic('eye')} Bounty` : ''}</p>`; }
function showRivals(e) {
  const el = $('#rsIntro'), strip = `<div class="ri-strip"><span>${'RIVALS /// WARNING /// '.repeat(16)}</span></div>`, side = (d, q, k) => `<div class="rv-side ${k}" style="--c:${d.color}"><canvas width="420" height="420"></canvas><b>${d.name}</b><q>${q}</q></div>`;
  screen = 'intro'; introFrom = performance.now(); introEnd = introFrom + 4600; dashQueued = false; el.className = 'boss rivals';
  el.innerHTML = `${strip}<div class="rv-mid">${side(e.a, e.one, 'l')}<strong>VS</strong>${side(e.b, e.two, 'r')}</div>${strip}<em>Tap to skip</em>`;
  introArt = [...el.querySelectorAll('canvas')].map((c, i) => [c, i ? e.b : e.a]); el.hidden = false; fx('rivals', 1, 0);
}
/** The stage screen shows a boss in the lineup once you have met it. */
const meet = def => { if (!run.test && !save.met.includes(def.id)) { save.met.push(def.id); persist(); } };
function endIntro() { screen = ''; $('#rsIntro').hidden = true; last = 0; if (pauseNext) { pauseNext = false; pause(); } }
const WAYS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
function skipIntro() { if (screen === 'intro' && performance.now() - introFrom > 350) endIntro(); }
let banishing = false;
function click(e) {
  const el = e.target.closest('button') || (screen === 'chest' && e.target.closest('#rsBody') && $('[data-act=take]')); if (!el || !root.contains(el)) return; const d = el.dataset;
  // Ignore the tail end of frantic tapping when a panel pops up mid-fight.
  if (screen === 'picked') return;
  if (performance.now() < readyAt && ['level', 'deal', 'chest', 'win', 'over', 'buy'].includes(screen)) return;
  sound?.unlock();
  if (d.pick !== undefined) { if (banishing) { banishing = false; run.banish(+d.pick); pendingScreen(); return; } run.choose(+d.pick); picked(el); return; }
  if (d.sort || d.row || d.all || d.run) { if (d.sort) { const [k, v] = d.sort.split(':'); statsUi.sort[k] = v; } if (d.row) statsUi.open = statsUi.open === d.row ? '' : d.row; if (d.all) statsUi.all[d.all] = !statsUi.all[d.all]; if (d.run) statsUi.run = d.run; drawStats(d); return; }
  if (d.hands) { setOpt('hands', d.hands); root.querySelectorAll('[data-hands]').forEach(b => b.setAttribute('aria-checked', b === el)); return; }
  if (d.opt) { setOpt(d.opt, !opts[d.opt]); el.setAttribute('aria-checked', opts[d.opt]); if (d.opt === 'sfx') play('boing', .6, 0); return; }
  if (d.key) { binding = binding === d.key ? '' : d.key; settings(); return; }
  if (d.tab) { tab = d.tab; looksNote = ''; crap = ''; places.visit(); lobby(); return; }
  if (screen === 'lobby' && tab === 'stages' && places.click(d, el)) return;
  if (d.crap) { shelfAt = $('.rs-scroll').scrollTop; crap = d.crap; crapPhase = 1; crapAct = ''; lobby(); $('.rs-scroll').scrollTop = 0; $('.cr-back').focus({ preventScroll: true }); if (knows(save, byId(everyBoss, crap)) && !byId(everyBoss, crap).monster) voice(byId(everyBoss, crap), 'intro', .6); return; }
  if (d.phase) { crapPhase = +d.phase; demo = null; if (crapAct === 'death') crapAct = ''; again(() => {}); if (crapPhase > 1) voice(byId(everyBoss, crap), crapPhase < 4 ? 'phase' : 'finale', .6); return; }
  if (d.pose !== undefined) { crapAct = d.pose; demo = null; poseAt = performance.now() / 1000; again(() => {}); const q = byId(everyBoss, crap), kind = { enter: 'intro', attack: 'wind', hurt: 'crack', death: 'down', taunt: 'trick' }[crapAct]; if (kind) voice(q, kind, .6); return; }
  if (d.drop) { again(() => wear(d.drop)); return; }
  if (d.heat) { save.heat = Math.max(0, Math.min(MAX_HEAT, save.heat + +d.heat)); persist(); places.refresh(); (root.querySelector(`[data-heat="${d.heat}"]:not(:disabled)`) || root.querySelector('[data-heat]:not(:disabled)'))?.focus({ preventScroll: true }); return; }
  if (d.butt) { save.butt = d.butt; persist(); lobby(); return; }
  if (d.perm || (d.fit && !save.outfits.includes(d.fit))) { offer(d.perm ? 'perm' : 'fit', d.perm || d.fit); return; }
  if (d.fit || d.off) { again(() => wear(d.fit || d.off)); return; }
  if (d.look) { if (!sameLook(save.looks[d.look], save.worn)) again(() => dressIn(save.looks[d.look])); return; }
  if (d.unlook) { again(() => dropLook(+d.unlook)); return; }
  const act = { start: () => start(screen === 'over' ? run.marathon ? 'endless' : run.test ? 'test' : mode : places.kind()), exit, settings() { from = screen; settings(); }, leave, reset() { resetOpts(); settings(); }, fullscreen, close() { persist(); ask('quit'); }, lobby() { if (d.view) { tab = d.view; statsUi.run = statsUi.butt = ''; } run = null; $('#rsHud').hidden = true; fakeWin(''); places.visit(); lobby(); }, pause, resume: hide, quit: () => finish(),
    allStages() { save.allStages = !save.allStages; if (!stageOpen(STAGES.findIndex(x => x.id === save.stage))) save.stage = 'lab'; persist(); again(() => {}); },
    shelf() { const id = crap; crap = ''; lobby(); $('.rs-scroll').scrollTop = shelfAt; root.querySelector(`[data-crap="${id}"]`)?.focus({ preventScroll: true }); }, bounty() { save.bounty = save.bounty === crap ? '' : crap; persist(); fx('coins', .5, 0); again(() => {}); },
    undress() { again(() => dressIn([])); }, surprise() { again(surprise); }, undo() { again(undo); }, saveLook() { again(saveLook); },
    unlock() { offer('butt', save.butt); }, buy, keep() { shop(); },
    reroll() { run.reroll(); pendingScreen(); }, banish() { banishing = !banishing; $('#rsPanel').classList.toggle('banishing', banishing); el.innerHTML = banishing ? 'Pick one to remove' : `${pic('nope')} Banish ${run.banishes}`; },
    skip() { banishing = false; run.skip(); hide(); }, take() { run.close(); hide(); }, endless() { run.continueEndless(); hide(); }, legendOn() { run.close(); hide(); }, skipTo() { start('test'); skipToMonster(run, true); banner('Test run: nothing is saved', 4000, 'super'); drawHud(); }, }[d.act];
  act?.();
}

// ---- Frame -----------------------------------------------------------------
function drawHud() {
  const p = run.p, s = run.s; $('#rsXp').style.width = Math.min(100, run.xp / xpNeeded(run.level) * 100) + '%';
  $('#rsLevel').textContent = 'Lv ' + run.level; $('#rsClock').textContent = run.rush ? `${run.rush.done}/${RUSH_LENGTH}` : clock(run.t); $('#rsKills').innerHTML = `${pic('skull')} ${run.kills}  ${pic('coin')} ${Math.floor(run.coins)}`;
  $('#rsHp').textContent = `${Math.ceil(p.hp)} / ${Math.round(s.hp)}`; $('#rsHpBar').style.width = p.hp / s.hp * 100 + '%';
  const slots = run.weapons.map(w => { const d = byId(WEAPONS, w.id); return `<span class="${w.evo ? 'evo' : ''}">${pic(w.evo ? d.evo.icon : d.icon)}<b>${w.evo ? '★' : w.level}</b></span>`; }).join('') + '<br>' + run.passives.map(x => `<span>${pic(byId(PASSIVES, x.id).icon)}<b>${x.level}</b></span>`).join('');
  const el = $('#rsSlots'); if (el.dataset.v !== slots) { el.dataset.v = slots; el.innerHTML = slots; }
  const fx = run.effects.map(e => `<span class="${e.bad ? 'bad' : e.bad === null ? 'event' : ''}">${pic(e.def.icon)} ${e.def.name} ${Math.ceil(e.left)}</span>`).join('') + (run.ot?.def ? `<span class="event">${pic(run.ot.def.icon)} ${run.ot.def.name} ${Math.ceil(run.ot.left)}</span>` : ''); if (fxShown !== fx) $('#rsFx').innerHTML = fxShown = fx;
  const bosses = run.enemies.filter(e => e.boss && !e.dead && !e.mini && !(e.scene && e.monster)).slice(0, 2), names = bosses.map(b => b.def.id + (b.phase || '') + (b.wild?.id || '')).join(), bar = $('#rsBoss'); bar.hidden = !bosses.length;
  if (bar.dataset.v !== names) { bar.dataset.v = names; bar.innerHTML = bosses.map(b => { const f = fileOf(b.def.id), mood = b.phase > 1 ? phaseName(b.def, b.phase, b.alt) : ''; return `<section class="p${b.phase || 1}" style="--c:${b.def.color}"><u>${pic('foe:' + b.def.id)}</u><b class="${b.secret ? 'secret' : ''}">${b.wild ? `<em>${b.wild.name}</em> ${b.def.name.replace(/^The /, '')}` : b.def.name}${save.bounty === b.def.id ? ' ' + pic('eye') : ''}</b><small>${mood || f.sub || ''}</small><div class="${b.secret ? 'secret' : b.monster ? 'monster' : 'own'}"><i></i></div></section>`; }).join(''); }
  bosses.forEach((b, i) => { bar.querySelectorAll('div>i')[i].style.width = Math.max(0, b.hp / b.max * 100) + '%'; });
  const sup = $('#rsSuper'), open = run.level >= SUPER_LEVEL; sup.style.setProperty('--ch', run.sup ? 0 : open ? run.charge : 0); sup.className = superReady(run) ? 'ready' : open ? '' : 'shut'; const word = open ? 'Super' : `Lv ${SUPER_LEVEL}`; if (sup.dataset.v !== run.butt.id + word) { sup.dataset.v = run.butt.id + word; sup.innerHTML = `${pic(run.butt.sup.icon)}<span>${word}</span>`; }
  const j = run.job, tag = $('#rsJob'), say = j ? `${pic(j.def.icon)} ${j.def.name} ${j.def.id === 'guard' ? '' : j.def.id === 'clean' ? '' : `${Math.min(j.n, Math.floor(j.have))}/${j.n}`} <u>${Math.ceil(j.def.id === 'clean' ? j.n - j.have : j.left)}s</u>` : ''; if (tag.dataset.v !== say) { tag.dataset.v = say; tag.innerHTML = say; tag.hidden = !say; }
  favorButton();
  const dash = $('#rsDash'); dash.style.setProperty('--cd', p.dashCd / (2.6 * s.dash)); dash.classList.toggle('off', p.dashCd > 0 || run.has('nodash'));
}
/** Commodus only. The wheel button: free roulette wheels first, then a paid one if you keep holding. */
const wheelKey = how => padUsed ? `${how} Y` : hasKeys.matches ? `${how} ${keyName(keyFor('favor'))}` : `${how} the wheel button`;
function favorButton() {
  const b = $('#rsFavor'), O = run.oracle; if (b.hidden === !!O) b.hidden = !O; if (!O) return; const free = O.favors > 0, buy = !free && canBuy(run), left = MAX_BUYS - O.bought, v = `${free}|${O.favors}|${buy}|${left}`; b.style.setProperty('--h', O.hold);
  if (b.dataset.v !== v) { b.dataset.v = v; b.className = free ? 'free' : buy ? 'buy' : 'shut'; b.innerHTML = `${pic('wheel')}<span>${free ? O.favors > 1 ? `Free x${O.favors}` : 'Free' : left ? `Hold ${pic('coin')}${priceOf(run)}` : 'None left'}</span>`; b.setAttribute('aria-label', free ? `Drop a free roulette wheel, ${O.favors} left` : left ? `Hold to buy a roulette wheel for ${priceOf(run)} coins, ${left} left` : 'No roulette wheels left'); }
  if (buy && !O.offered && run.t > 25 && !screen && performance.now() > bannerUntil) { O.offered = true; banner(`${pic('wheel')} ${wheelKey('Hold')} to buy a roulette wheel for ${pic('coin')} ${priceOf(run)}. It hurts whatever is near it`, 4200); }
}
function input() {
  let x = stick.x, y = stick.y;
  if (keys.has('left')) x--; if (keys.has('right')) x++; if (keys.has('up')) y--; if (keys.has('down')) y++;
  const pad = navigator.getGamepads?.()?.find(Boolean); if (pad) { if (Math.hypot(pad.axes[0], pad.axes[1]) > .22) { x = pad.axes[0]; y = pad.axes[1]; } }
  const dash = dashQueued, sup = superQueued || (opts.autoSuper && superReady(run)); const favor = favorQueued; dashQueued = superQueued = favorQueued = false; return { x, y, dash, super: sup, favor: favor || favorHeld || keys.has('favor') || !!pad?.buttons[3]?.pressed };
}
let held = '', heldAt = 0, favorHeld = false, favorQueued = false;
function gamepad() {
  const pad = navigator.getGamepads?.()?.find(Boolean); if (!pad) return; const hit = i => pad.buttons[i]?.pressed && !padWas[i], now = performance.now(), [ax = 0, ay = 0, , ry = 0] = pad.axes;
  if (pad.buttons.some(b => b.pressed) || Math.hypot(ax, ay) > .5) { padUsed = true; root.classList.add('nav'); if (screen && screen !== 'intro' && !$('#rsBody').contains(document.activeElement)) home()?.focus({ preventScroll: true }); }
  if (hit(0)) { sound?.unlock(); if (screen === 'intro') skipIntro(); else if (!screen) dashQueued = true; else if (document.activeElement?.matches?.('#rsBody *')) document.activeElement.click(); }
  if (!screen) { if (hit(2) || hit(1)) superQueued = true; } else if (hit(1)) back();
  if (hit(4)) turnTab(-1); if (hit(5)) turnTab(1);
  if (hit(9)) { if (screen === 'pause') hide(); else if (screen === 'settings') leave(); else pause(); }
  // Hold a direction to keep going.
  const on = i => pad.buttons[i]?.pressed, way = on(12) || ay < -.6 ? 'up' : on(13) || ay > .6 ? 'down' : on(14) || ax < -.6 ? 'left' : on(15) || ax > .6 ? 'right' : '';
  if (way !== held) { held = way; heldAt = now + 260; if (way && screen) steer(...WAYS[way]); } else if (way && screen && now > heldAt + 110) { heldAt = now; steer(...WAYS[way]); }
  if (screen && Math.abs(ry) > .25) scrollBy(ry * 14);
  padWas = pad.buttons.map(b => b.pressed);
}
/** A boss is down: its drops go into the wardrobe at once. */
function spoils(e) {
  const f = fileOf(e.def.id), how = e.how || {}, dare = DARES[f.dare], got = award(save, e.def.id, { time: how.time, twice: how.wild === 'golden', sure: how.wild === 'shiny', rare: ['golden', 'shiny'].includes(how.wild), dare: !!dare && !!how.fight && dare.ok(run, how.fight), darePay: DARE_PAY }); persist();
  const p = progress(save, e.def.id), line = [got.items.length ? `${pic('gift')} ${got.items.map(itemName).join(' and ')} (${p.have} of ${p.of})` : '', got.whole ? `Collection complete! ${itemName(got.whole)}` : '', got.dare ? `Secret challenge done: ${dare.name}` : '', got.coins ? `${pic('coin')} +${got.coins}` : ''].filter(Boolean).join('. '); loot.push(...got.items, ...(got.whole ? [got.whole] : [])); if (line) spoil = { line, at: performance.now() + (e.monster ? 4200 : 2900), rich: got.items.length > 0 };
}
let spoil = null;
/** Hidden butts that this run has brought to light. */
function reveal(list) { for (const b of list) { met.push(b); fx('secretdown', 1, 0); music.jingle('win'); banner(`${pic(b.icon)} Secret butt found: ${b.name}!`, 4600, 'super'); } if (list.length) persist(); }
let met = [];
function events() {
  if (run.events.some(e => ['evolve', 'take', 'bossdown', 'vinny'].includes(e.e)) || run.pending?.results) { const n = save.clues.length; reveal(discover(save, run, run.events)); if (save.clues.length > n) persist(); }
  for (const e of run.events) {
    view.event(e, run);
    if (e.e === 'kill') play('wet', .22, 130); if (e.e === 'ouch') { if (e.by === 'lava') fx('sizzle', .9, 0); else play('slap', .8); buzz(90); } if (e.e === 'floor' && !e.free && e.kind !== 'lava') fx(['mud', 'syrup'].includes(e.kind) ? 'squelch' : 'slide', .6, 0); if (e.e === 'level') play('win', .5, 400); if (e.e === 'dash') play('wet', .8); if (e.e === 'clap') play('slap', .5, 300);
    if (e.e === 'take' && e.kind === 'gem') play('boing', .12, 110); if (e.e === 'take' && e.kind === 'lostduck') fx('quack', 1, 0); else if (e.e === 'take' && e.kind !== 'gem') play('boing', .6);
    if (e.e === 'clink') fx('clink', .8);
    if (e.e === 'super') { fx(e.id, 1, 0); banner(`${pic(e.def.icon)} ${e.def.name}!`, 1500, 'super'); }
    if (e.e === 'superopen') { fx('open'); banner(`${pic(e.def.icon)} Super unlocked: ${e.def.name}. ${matchMedia('(pointer:coarse)').matches ? 'Tap the big button' : padUsed ? 'Press B or X' : `Press ${keyName(keyFor('super'))}`}`, 4500, 'super'); } if (e.e === 'superready') fx('ready', .8);
    if (e.e === 'rule') { fx(e.id, 1, 0); if (run.table && e.id === 'cash') fx('cheer', 1, 0); if (run.table && e.id === 'sevenout') { fx('groan', 1, 0); fx('seven', .8, 0); buzz(300, .8); } } if (e.e === 'prop') fx(e.id, 1, 0); if (['shatter', 'unclog'].includes(e.e)) fx(e.e, .8, 200); if (e.e === 'land' && e.big) fx('stomp'); if (e.e === 'banner' && /horde/.test(e.text)) hordeUntil = run.t + 16;
    if (e.e === 'job') { fx('job'); banner(`Side job: ${pic(e.job.def.icon)} ${e.job.def.name}`, 3000); } if (e.e === 'jobdone') { fx('jobdone'); banner(`Job done! ${pic('coin')} ${e.pay}`, 2400); } if (e.e === 'jobfail') { fx('jobfail', .8); banner(`Job failed: ${e.job.def.name}`, 2000); }
    if (e.e === 'shell' && e.hit) { fx('plate', .8, 0); if (!e.left) fx('shatter', .7, 0); } else if (e.e === 'shell') fx('ready', .5); if (e.e === 'flex') { play('slap', .8, 0); fx('stomp', .6); } if (e.e === 'phased') fx('ward', .35); if (e.e === 'hired') fx('stamp', .7, 200);
    if (e.e === 'jackpot777') { banner(`${pic('seven')}${pic('seven')}${pic('seven')} Jackpot!`, 3600, 'super'); music.jingle('win'); buzz(400, .9); } if (e.e === 'ward') { fx('ward', 1, 0); banner(e.left ? `Blocked. ${e.left} free ${e.left === 1 ? 'hit' : 'hits'} left` : 'Blocked. That was the last free hit', 1500); } if (e.e === 'freewheel') banner(`${pic('wheel')} The big slot gave you a free roulette wheel. ${wheelKey('Press')} to drop it`, 3800, 'super'); if (e.e === 'bought') banner(`${pic('wheel')} Bought a roulette wheel for ${priceOf(run)} coins. You can buy ${e.left || 'no'} more`, 1800); if (e.e === 'block') fx('plate', .7, 120);
    if (e.e === 'rivals') { if (opts.intros) intros.unshift(e); else { banner(`${e.a.name} and ${e.b.name} hate each other`, 3500); fx('rivals', 1, 0); } }
    if (e.e === 'over') { fx('overtime', 1, 0); banner(`${pic(e.def.icon)} ${e.def.name}! ${e.note}`, 4200, 'super'); } if (e.e === 'overdone') { fx('jobdone', 1, 0); banner(`You outlasted ${e.def.name}. There is a present nearby`, 3000); }
    if (e.e === 'mealstart') bannerUntil = bannerLock = 0; if (e.e === 'mealstart') fx('omen', .7, 0); if (e.e === 'gulp' || e.e === 'burp') fx(e.e, 1, 0); if (e.e === 'mealland') buzz(200, .8); if (e.e === 'entry') play('impact', .5, 400);
    if (e.e === 'omen') { fx('omen', 1, 0); banner('The ground is shaking. Something enormous is coming in thirty seconds', 5000, 'kick'); } if (e.e === 'cry') fx('cry', .8, 300); if (e.e === 'rage') { fx('rage', 1, 0); voice(e.def, e.phase < 4 ? 'phase' : 'finale', .8); note(e.def, e.phase); banner(`${phaseName(e.def, e.phase)}!`, 2400, 'kick'); }
    if (e.e === 'monsterdown') { fx('monsterdown', 1, 0); banner(`${e.def.name}: "${e.def.last}"`, 4000, 'super'); if (!run.test) { spoils(e); if (!save.monsters.includes(e.def.id)) save.monsters.push(e.def.id); persist(); } }
    if (e.e === 'bossdown' || e.e === 'corpse') { if (!run.test) spoils(e); voice(e.def, 'down'); music.jingle('win'); }
    if (e.e === 'phase') { voice(e.def, e.phase < 4 ? 'phase' : 'finale'); buzz(260, .8); note(e.def, e.phase); if (e.alt) banner(`Unusual transformation: ${e.name}`, 2600, 'super'); }
    if (e.e === 'strike') { const [name, force] = HITS[matter(e.look)] || ['', 0]; if (name) fx(name, force, 260); else play('impact', .35, 260); }
    if (e.e === 'snap') { fx('shatter', .8, 0); buzz(160, .7); banner(`${pic(e.icon)} ${e.name} gone. It forgot how to do that`, 2600); }
    if (e.e === 'fakewin') { fakeWin('show', e.def); music.jingle('win'); fx('monsterdown', .7, 0); } if (e.e === 'fakerip') { fakeWin('rip'); fx('shatter', 1, 0); fx('monster', 1, 0); buzz(400, 1); banner(`${e.def.name} was only resting`, 3200, 'kick'); setTimeout(() => fakeWin(''), 1000); } if (e.e === 'wind') voice(e.def, 'wind', .55); if (e.e === 'boss-cue') voice(e.def, ['finale', 'crack'].includes(e.what) ? e.what : e.what === 'wind' ? 'wind' : 'trick', e.what === 'finale' ? 1 : .6);
    if (e.e === 'secretdown') { if (!save.secrets.includes(e.def.id)) { save.secrets.push(e.def.id); persist(); } fx('secretdown', 1, 0); banner(`Secret boss beaten! Grab the stash. You are 2% stronger for good`, 5200, 'super'); }
    if (e.e === 'kicked') { banner("You're getting your ass kicked!", 2600, 'kick'); play('slap', 1, 0); }
    if (e.e === 'meet' && opts.intros) intros.push(e);
    if (e.e === 'rivals') { meet(e.a); meet(e.b); } if (e.e === 'boss') { meet(e.def); buzz(400, .9); if (opts.intros) intros.unshift(e); else { banner(`${e.name}: "${e.def.quote}"`, 3500); if (e.monster) fx('monster', 1, 0); else if (e.secret) fx('secret', 1, 0); else play('alarm', 1, 0); } if (e.def.id === 'bigone') setTimeout(() => run && fx('bigflush', .6, 0), 1600); } if (e.e === 'rematch') { banner(`Little ${e.def.name.replace(/^The /, '')} is back for more`, 2600); play('impact', .7); } if (e.e === 'bossdown') banner(e.last ? `${e.name}: "${e.last}"` : `${e.name} defeated`, 3000); if (e.e === 'banner') banner(e.text);
    if (e.e === 'event') banner(`${pic(e.def.icon)} ${e.def.name}: ${describe(e.def.mods).map(m => m.text).join(', ')}`, 3200); if (e.e === 'combo') { banner(`Combo! ${pic(e.def.icon)} ${e.def.name}: ${describe(e.def.mods).map(m => m.text).join(', ')}`, 3200); play('win', .6); }
    if (e.e === 'boost') banner(`${pic(e.def.icon)} ${e.def.name}: ${effectLines(e.def).map(m => m.text).join(', ')}`); if (e.e === 'ail') banner(`${pic(e.def.icon)} ${e.def.name}: ${effectLines(e.def).map(m => m.text).join(', ')}`); if (e.e === 'revive') banner('Back from the bowl!', 2600);
  }
  run.events.length = 0; const fake = $('#rsFake'); if (!fake.hidden && !run.monster?.fake && !fake.classList.contains('rip')) fakeWin('');
}
/** Tell the band what is going on. */
function conduct() {
  if (!music) return; music.play(run ? run.stage.id : 'menu'); if (!run) { music.hush(0); music.set('calm', false); return; }
  const boss = run.enemies.filter(e => e.boss && !e.mini && !e.dead), p = run.p; let near = 0; for (const e of run.enemies) if (Math.abs(e.x - p.x) < 260 && Math.abs(e.y - p.y) < 260) near++;
  crowd += ((near > 34 || run.t < hordeUntil || run.sup ? 1 : 0) - crowd) * .03;
  const lead = boss.find(e => !e.monster && !e.secret); music.star(lead ? { voice: fileOf(lead.def.id).voice, phase: lead.phase || 1, n: [...lead.def.id].reduce((n, c) => n + c.charCodeAt(0), 0) } : null);
  music.set(run.over ? 'calm' : boss.some(e => e.monster) ? 'monster' : boss.some(e => e.secret) ? 'secret' : boss.length ? 'boss' : crowd > .5 ? 'fight' : 'calm', !run.over && p.hp < run.s.hp * (music.danger ? .45 : .35));
  music.hush(screen === 'intro' ? 2 : screen && !['burst', 'picked'].includes(screen) ? 1 : 0);
}
/** The open page: standing around, one of its movements, or the attack itself on a small stage. */
let poseAt = 0;
function crapendium(t, dt) {
  const def = byId(everyBoss, crap), live = $('#crLive'); if (crapAct !== 'attack') { demo = null; bossPreview($('#crArt'), def, view.calm && !crapAct ? 1 : t, { phase: crapPhase, act: crapAct, calm: view.calm }); return; }
  if (demo?.canvas !== live) demo = new Demo(live, def, crapPhase, { butt: save.butt, calm: view.calm, flashes: opts.flashes }); demo.frame(dt);
}
/** Remember how far into this fight you have been. */
const note = (def, phase) => { if (run.test || !(phase > (save.seen[def.id] || 1))) return; save.seen[def.id] = Math.min(4, phase); persist(); };
const HITS = { wet: ['squelch', .5], fire: ['sizzle', .5], shard: ['shatter', .35], solid: ['stomp', .45], brick: ['stomp', .45], teeth: ['stomp', .4] };
/** Number Three's victory screen. It is not yours yet. */
function fakeWin(state, def) { const b = $('#rsFake'); if (!state) { b.hidden = true; b.className = ''; b.innerHTML = ''; return; } if (state === 'rip') { b.className = 'rip'; return; }
  const half = side => `<div class="half ${side}"><div><h2>You did it!</h2>${pic('foe:' + def.id)}<p>${def.name} is down.</p><b>${clock(run.t)}</b><span>${pic('coin')} ${Math.floor(run.coins)}</span></div></div>`; b.innerHTML = `${half('left')}${half('right')}<svg viewBox="-60 -60 120 120">${[-1, 1].map(s => `<g class="${s < 0 ? 'gl' : 'gr'}"><g>${[-36, -13, 10, 33].map(y => `<path d="M0 ${y - 7}Q${s * 24} ${y - 11} ${s * 31} ${y + 4}Q${s * 16} ${y + 1} 0 ${y + 8}Z"/>`).join('')}</g></g>`).join('')}</svg>`; b.className = ''; b.hidden = false; }
function frame(now) {
  if (!open) return; requestAnimationFrame(frame); gamepad(); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (screen === 'lobby' && tab === 'butts' && hero) preview($('#rsHero'), hero, now / 1000, wearing()); if (screen === 'lobby' && tab === 'looks' && hero) fittingRoom(now / 1000); if (screen === 'lobby' && tab === 'crap' && crap && !$('#crArt').dataset.dark) crapendium(now / 1000, dt); if (screen === 'lobby' && tab === 'stages') places.frame(now); conduct(); if (!run) return;
  if (pauseNext && !screen) { pauseNext = false; pause(); }
  if (!screen) {
    const move = input(); let left = dt * opts.speed / 100; while (left > 1e-4 && !run.pending && !run.over) { const step = Math.min(1 / 60, left); run.update(step, move); move.dash = move.super = false; left -= step; }
    events(); hud += dt; if (hud > .1) { hud = 0; drawHud(); }
    if (run.over) { drawHud(); play('impact'); finish(); } else if (run.pending) { drawHud(); banishing = false; if (run.pending.type === 'level' && !calm.matches && now - closedAt > 300) burst(now); else pendingScreen(); }
  }
  if (screen === 'burst' && now > burstEnd) pendingScreen();
  if (screen === 'picked' && now > closeAt) { closedAt = now; hide(); }
  if (spoil && now > spoil.at && !screen) { if (spoil.rich) fx('drop', 1, 0); banner(spoil.line, 4200, 'super'); spoil = null; }
  if (now > bannerUntil) $('#rsBanner').hidden = true;
  if (screen === 'intro') for (const [c, d] of introArt) bossPreview(c, d, (now - introFrom) / 1000 + (calm.matches ? 0 : 2), { calm: calm.matches });
  if (screen === 'intro' && now > introEnd) endIntro();
  if (!screen && !run.pending && !run.over && intros.length) showIntro(intros.shift());
  if (screen !== 'lobby') view.draw(run, screen ? 0 : dt);
}

// ---- Setup -----------------------------------------------------------------
function build() {
  root = document.createElement('section'); root.id = 'run'; root.setAttribute('aria-label', 'Butt Survivors');
  root.innerHTML = `<canvas id="rsCanvas"></canvas><div id="rsHud" hidden><div class="rs-xp"><i id="rsXp"></i></div><div class="rs-bar"><b id="rsLevel"></b><div class="rs-hp"><i id="rsHpBar"></i><span id="rsHp"></span></div><strong id="rsClock"></strong><span id="rsKills"></span><button data-act="pause" aria-label="Pause"><span class="rs-bars"></span></button></div><div id="rsSlots"></div><div id="rsFx"></div><div id="rsJob" hidden></div><div id="rsBoss" hidden></div><button id="rsFavor" class="shut" hidden></button><button id="rsSuper" aria-label="Super ability"></button><button id="rsDash" aria-label="Fart dash">${pic('gas')}<span>Dash</span></button></div><div id="rsStick" hidden><i></i></div><div id="rsBanner" role="status" hidden></div><div id="rsFake" hidden aria-hidden="true"></div><div id="rsBurst" hidden></div><div id="rsIntro" role="alert" hidden></div><div id="rsPanel" role="dialog" aria-modal="true" tabindex="-1" hidden><div id="rsBody"></div></div>`;
  document.body.append(root); view = new RunView($('#rsCanvas')); root.addEventListener('click', click); root.addEventListener('change', e => { if (e.target.matches('[data-who]')) { statsUi.butt = e.target.value; statsUi.open = statsUi.run = ''; drawStats(); $('[data-who]').focus({ preventScroll: true }); } });
  new ResizeObserver(() => { if (!open) return; const r = view.size(); if (run) run.viewR = r; }).observe(root);
  $('#rsIntro').addEventListener('pointerdown', skipIntro);
  const cv = $('#rsCanvas'), pad = $('#rsStick');
  cv.addEventListener('pointerdown', e => { if (screen || stick.id !== null) return; stick.id = e.pointerId; cv.setPointerCapture(e.pointerId); const r = root.getBoundingClientRect(); stick.ox = e.clientX; stick.oy = e.clientY; pad.hidden = false; pad.style.left = e.clientX - r.left + 'px'; pad.style.top = e.clientY - r.top + 'px'; pad.firstChild.style.transform = ''; e.preventDefault(); });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; const dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, l = Math.hypot(dx, dy), k = Math.min(1, l / 46); stick.x = l > 6 ? dx / l * k : 0; stick.y = l > 6 ? dy / l * k : 0; pad.firstChild.style.transform = `translate(${stick.x * 46}px,${stick.y * 46}px)`; });
  const end = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; pad.hidden = true; };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, end);
  $('#rsDash').addEventListener('pointerdown', e => { if (!screen) dashQueued = true; e.preventDefault(); });
  { const b = $('#rsFavor'), up = () => { favorHeld = false; }; b.addEventListener('pointerdown', e => { if (!screen) favorHeld = favorQueued = true; b.setPointerCapture?.(e.pointerId); e.preventDefault(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, up); b.addEventListener('contextmenu', e => e.preventDefault()); }
  $('#rsSuper').addEventListener('pointerdown', e => { if (!screen) superQueued = true; e.preventDefault(); });
  // Capture phase: the sandbox underneath must not hear the keyboard during a run.
  addEventListener('keydown', e => {
    if (!open) return; e.stopImmediatePropagation(); if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (binding) { e.preventDefault(); if (e.code !== 'Escape') setOpt('keys', bind(binding, e.code)); binding = ''; settings(); return; }
    padUsed = false; const act = actionOf(e.code); down.add(e.code); // still held when a menu closes? Then keep walking.
    if (screen === 'intro') { if (['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); if (!e.repeat) skipIntro(); } else if (WAYS[act]) keys.add(act); return; }
    if (!screen) { if (WAYS[act]) keys.add(act); else if (act && !e.repeat) { if (act === 'dash') dashQueued = true; if (act === 'super') superQueued = true; if (act === 'favor') { keys.add('favor'); favorQueued = true; } if (act === 'pause') pause(); } if (act || e.code === 'Space') e.preventDefault(); return; }
    // Whatever was being mashed in the fight must not press a button that just appeared.
    if (e.repeat && ['Space', 'Enter'].includes(e.code)) { e.preventDefault(); return; }
    if (e.code === 'Tab') root.classList.add('nav');
    const arrow = e.code.startsWith('Arrow') && e.code.slice(5).toLowerCase(), field = document.activeElement?.matches?.('select,input[type=range]') && (arrow === 'left' || arrow === 'right' || document.activeElement.tagName === 'SELECT');
    if (arrow && !field) { e.preventDefault(); steer(...WAYS[arrow]); return; }
    if (/^[1-4]$/.test(e.key)) root.querySelector(`button[data-pick="${e.key - 1}"]`)?.click();
    else if (!e.repeat && (e.code === 'Escape' || (act === 'pause' && screen === 'pause'))) back();
  }, true);
  addEventListener('keyup', e => { down.delete(e.code); const act = actionOf(e.code); if (![...down].some(c => actionOf(c) === act)) keys.delete(act); if (open) e.stopImmediatePropagation(); }, true);
  addEventListener('blur', () => { keys.clear(); down.clear(); if (open && screen === 'intro') pauseNext = true; else if (open) pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && open) { keepRun(); if (screen === 'intro') pauseNext = true; else pause(); } });
  addEventListener('pagehide', keepRun);
  root.addEventListener('pointerdown', () => { root.classList.remove('nav'); padUsed = false; }, true);
  root.addEventListener('input', e => { const id = e.target.dataset.set; if (!id) return; setOpt(id, +e.target.value); e.target.closest('label').querySelector('output').textContent = opts[id] + '%'; if (id === 'sfxVol') play('boing', .6, 150); });
  addEventListener('gamepaddisconnected', () => { if (open && padUsed) pause(); });
}
function exit() { music?.stop(); open = false; run = null; root.hidden = true; const under = document.querySelector('main'); if (under) under.inert = false; onExit?.(); }
// A phone may close the game at any time after it leaves the screen, without another word.
function keepRun() { if (open && run && !run.over && run.t > 20 && screen !== 'over') bank(); }
export function openRun(from) { sound = from.sound; onExit = from.onExit; if (!root) build(); music ??= new Music(sound); music.on = opts.music; comfort(opts); const under = document.querySelector('main'); if (under) under.inert = true; open = true; root.hidden = false; run = null; $('#rsHud').hidden = true; $('#rsBanner').hidden = true; view.size(); tab = 'butts'; places.visit(); lobby(); last = 0; requestAnimationFrame(frame); }
