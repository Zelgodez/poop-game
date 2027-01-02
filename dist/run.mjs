// Butt Survivors screens and input. Rules live in run-sim.mjs, drawing in run-view.mjs.
import { dice } from './run-tasks.mjs';
import { KEYS, loadSave, storeSave, loadRuns, storeRun, platform, can, ask } from './platform.mjs';
import { pack, unpack, sound as whole } from './run-keep.mjs';
import { opts, setOpt, resetOpts, onOpts, ACTIONS, HANDS, actionOf, bind, keyFor, keyName } from './options.mjs';
import { TYPES, typeOf, BUTTS, ROSTER, WEAPONS, PASSIVES, DEALS, STYLES, AI_TEXT, BOOSTS, AILMENTS, ENEMIES, BOSSES, STAGES, COMBOS, EVENTS, PERMS, GOBLIN, SUPER_LEVEL, OPEN_STAGES, UNLOCK_TIME, MAX_HEAT, SLOTS, NEEDS, earned, describe, shrugs, heatMods, lengthOf, monsterAt, slotsOf, byId } from './run-data.mjs';
import { Run, xpNeeded } from './run-sim.mjs';
import { bossSfx } from './run-sounds.mjs';
import { award, loadTrophies, loadBounty, trophy, collection, progress } from './run-drops.mjs';
import { fileOf, DARES, DARE_PAY } from './run-dossier.mjs';
import { itemName, knows, loadSeen, seenOf } from './run-crapendium.mjs';
import { lineOf } from './run-classes.mjs';
import { crapScreen } from './run-crapscreen.mjs';
import { dumpScreen } from './run-dumpscreen.mjs';
import { sleeve } from './run-sleeves.mjs';
import { collected, TOTAL, listen, grant, catchUp, menuMix, perform, starFor, track, count, gold, TITLES, TRACKS, LOW, HEALED } from './run-dump.mjs';
import { phaseName } from './run-boss.mjs';
import { matter } from './run-hazards.mjs';
import { RunView, bossPreview, portrait, foePortrait, objectPortrait, outfitPortrait, dyed, pic } from './run-view.mjs';
import { SECRETS, RIVALS, PROPS, JOBS, TWISTS, OUTFITS, BIOS, ending, titleFor } from './run-lore.mjs';
import { RUSH_LENGTH, superReady } from './run-powers.mjs';
import { tidy } from './run-looks.mjs';
import { changed, rolled } from './run-fitting.mjs';
import { wardrobe } from './run-wardrobe.mjs';
import { canBuy, priceOf, MAX_BUYS } from './run-commodus.mjs';
import { HIDDEN, discover, loadClues, loadFound } from './run-secrets.mjs';
import { PERKS, OVERTIME, MONSTERS, skipToMonster } from './run-monsters.mjs';
import { GOALS, reached, live, bestTry, tierOf } from './run-goals.mjs';
import { goalPin, medalPin } from './run-pins.mjs';
import { ailFacts } from './run-facts.mjs';
import { trophyScreen } from './run-trophies.mjs';
import { planScreen, planned } from './run-plan.mjs';
import { careerScreen } from './run-career.mjs';
import { aftermath, before as setOut, moments } from './run-after.mjs';
import { shareCard, deliver, canSend, canCopy, heading } from './run-share.mjs';
import { cheers } from './run-cheer.mjs';
import { loadStats, newStats, withRun } from './run-stats.mjs';
import { Music } from './run-music.mjs';
import { stageScreen } from './run-stages.mjs';
import { master, loadMastery, loadPlaces, loadLast, loadTimes } from './run-mastery.mjs';
import { sfx } from './run-sounds.mjs';
import { shell, TABS, ARROW } from './run-shell.mjs';
import { homeScreen, moreScreen } from './run-home.mjs';
import { splash } from './run-splash.mjs';
import { setupScreen } from './run-setup.mjs';
import { backdrop } from './run-rooms.mjs';
import { measure, neat, trim, turnLeaf } from './run-parts.mjs';
import { buttScreen } from './run-butts.mjs';
import { shout, cardHtml, prizeHtml, gearHtml, endHtml, endScene } from './run-panels.mjs';
import { figure } from './run-show.mjs';
import { mark as sign } from './run-marks.mjs';
import { room, keep, arm, charge } from './run-practice.mjs';
import { spar, again as sparAgain } from './run-demo.mjs';
import { manualScreen } from './run-manual.mjs';
import { programScreen, GOODS, suiteOpen } from './run-program.mjs';
import { settle, tintOf, RANKS } from './run-classes.mjs';
import { shutNow, allArms, newArms, countArms } from './run-arms.mjs';
import { extras, loadExtras, loadLooks, tell, loadBasics } from './run-save.mjs';

const KEY = KEYS[0];
let save = { coins: 0, butts: [], perms: {}, best: 0, kills: 0, runs: 0, wins: 0, butt: 'classic', stage: 'lab', heat: 0, reached: {}, cleared: {}, goals: [], allStages: false, worn: [], looks: [], looksSeen: false, outfits: [], secrets: [], monsters: [], rush: 0, daily: { day: '', best: 0 }, trophies: {}, bounty: '', seen: {}, stats: newStats(), met: [], favs: [], opened: [], mastery: {}, endless: {}, lastWin: null, clues: [], found: [], ...extras() };
const listOf = v => Array.isArray(v) ? v : [];
{ const x = loadSave(KEY); if (x) save = { ...save, ...x, ...loadBasics(x), ...loadExtras(x, GOALS), perms: { ...x.perms }, reached: { ...x.reached }, cleared: { ...x.cleared }, goals: Array.isArray(x.goals) ? x.goals : [], butts: listOf(x.butts), outfits: listOf(x.outfits), worn: tidy(x.worn || [x.wear, x.hat]), looks: loadLooks(x.looks), secrets: listOf(x.secrets), monsters: listOf(x.monsters), daily: { ...save.daily, ...x.daily }, trophies: loadTrophies(x.trophies), bounty: loadBounty(x.bounty), seen: loadSeen(x.seen), stats: loadStats(x.stats), met: listOf(x.met).filter(id => typeof id === 'string'), favs: loadPlaces(x.favs), opened: loadPlaces(x.opened), mastery: loadMastery(x.mastery), endless: loadTimes(x.endless), lastWin: loadLast(x.lastWin), clues: loadClues(x.clues), found: loadFound(x.found) }; delete save.hat; delete save.wear; }
/** What was set before, while somebody is changing it. Until they say so, the old choice is the one that is written down. */
let draft = null;
const persist = () => storeSave(KEY, draft ? { ...save, ...draft } : save);
discover(save); settle(save); tell(save, 'dump', catchUp(save));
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
export const runRecord = () => { const h = kept?.head || (!looked && waiting().find(x => x.head)?.head); return h ? `Run saved at ${clock(h.t)}. Carry on where you left off` : save.runs ? `Best run ${clock(save.best)} · ${save.wins} ${save.wins === 1 ? 'win' : 'wins'} · ${save.coins} coins` : 'No survival runs yet.'; };

let music = null, superQueued = false, mode = '', loot = [], hordeUntil = 0, crowd = 0;
let root, scenery, view, run, sound, onExit, open = false, screen = '', tab = 'home', last = 0, hud = 0, readyAt = 0, bannerUntil = 0, dashQueued = false, padWas = [], banked = false;
const keys = new Set(), down = new Set(), stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, heard = {};
const $ = s => root.querySelector(s);
const chips = list => list.map(m => `<span class="${m.good ? 'up' : 'down'}">${m.text}</span>`).join('');
const effectLines = def => def.text ? [{ text: def.text, good: BOOSTS.includes(def) }] : describe(def.mods);
function play(kind, force = 1, gap = 90) { const now = performance.now(); if (now - (heard[kind] || 0) < gap) return; heard[kind] = now; sound?.effect(kind, force); }
function fx(name, force = 1, gap = 120) { const now = performance.now(); if (now - (heard[name] || 0) < gap) return; heard[name] = now; sfx(sound, name, force); }
const wearing = () => save.worn;
/** Changes clothes: with a twirl, or with the dice if they were thrown. */
function dress(worn, tries = null) { const was = save.worn, now = performance.now() / 1000; save.worn = worn; persist(); if (tries && !calm.matches) { rolled(was, worn, tries, now); fx('tumble', 1, 0); } else { changed(was, worn, now); fx(worn.length < was.length ? 'unswish' : 'swish', 1, 0); } if (tab === 'home') frame_.badges(); }
/** Draws the lobby again without losing your place. */
function again(act) { const at = where(); act(); lobby(); settleAt(at); }
const where = () => ({ list: $('.rs-scroll')?.scrollTop || 0 }), settleAt = at => { const a = $('.rs-scroll'); if (a) a.scrollTop = at?.list || 0; };
const places_ = {}; let trail = []; // where you were on each tab, and the way back from a link
/** Goes to a tab, to the place you left it. What was new on the last one has now been seen. */
const seen = t => { if (save.news[t]) save.news[t] = []; };
let laterAt = 0; // writing the save can wait until the new page is up
function turn(to, keepTrail = false) { farewell = ''; if (draft && !['setup', 'butts', 'stages'].includes(to)) undo(); places_[tab] = where(); if (to !== tab) { seen(tab); clearTimeout(laterAt); laterAt = setTimeout(persist, 500); } if (!keepTrail) trail = []; const same = to === tab; tab = to; SCREENS[tab]?.visit(); lobby(); settleAt(same ? null : places_[to]); }
/** Follows a link such as 'weapon:lob' or 'stage:hell' to its page, and remembers the way back. */
function follow(to) {
  const [kind, id] = to.split(':'), back = { tab, at: where(), open: SCREENS[tab]?.at?.()?.id || '' }, go = (t, open) => { if (trail.length > 8) trail.shift(); trail.push(back); seen(tab); tab = t; SCREENS[t]?.visit(); open?.(); lobby(); settleAt(null); $('#rsPanel').querySelector('.hit')?.scrollIntoView({ block: 'center' }); };
  if (kind === 'stage') return go('stages', () => places.open(id)); if (kind === 'butt') return go('butts', () => cheeks.open(id)); if (kind === 'boss') return go('crap', () => SCREENS.crap.open(id)); if (kind === 'crap') return go('crap', () => SCREENS.crap.open(id, 'list')); if (kind === 'hunt') return go('stages', () => places.hunt(id)); if (kind === 'tab') return turn(id); if (kind === 'plan') return go('plan');
  const t = { tape: 'dump', weapon: 'book', item: 'book', ail: 'book', deal: 'book', combo: 'book', foe: 'book', rule: 'book', goal: 'goals', perm: 'shop', fit: 'looks' }[kind]; if (t) go(t, () => SCREENS[t]?.open?.(id, kind));
}
/** Where a page is found: one step back from it. */
const PARENT = { butts: 'setup', stages: 'setup', crap: 'more', goals: 'more', book: 'more', dump: 'more', stats: 'more', plan: 'more' };
/** Puts everything back the way it was before the setup was opened. */
function undo() { const { mode: m, ...was } = draft; draft = null; Object.assign(save, was); places.ui.mode = m; persist(); }
/** The one way back: out of a detail, to where a link was, or to the page this one belongs to. */
function goBack() { if (SCREENS[tab]?.title && SCREENS[tab].close()) return; const p = trail.pop(); if (!p) { if (($('.st-page') && SCREENS[tab]?.close()) || SCREENS[tab]?.up?.()) return; const was = tab; turn(PARENT[tab] || 'home'); ($(`[data-tab="${was}"]`) || $('[data-first]'))?.focus({ preventScroll: true }); return; } tab = p.tab; SCREENS[tab]?.visit(); if (p.open && SCREENS[tab]) SCREENS[tab].open(p.open, '', true); lobby(); settleAt(p.at); }
const everyBoss = [...BOSSES, ...SECRETS, ...MONSTERS];
// ---- Daily run ---------------------------------------------------------------
// The date picks the butt, the stage, the twist and every random number, so it is the same for everybody.
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const seeded = a => dice('day', a);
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
  if (o.kind === 'over') { const p = byId(PERKS, o.id); return { type: typeOf(p.mods), icon: p.icon, name: p.name, tag: `Endless x${o.level}`, lines: describe(p.mods) }; }
  if (o.kind === 'heal') return { type: 'health', icon: 'burrito', name: 'Suspicious Burrito', tag: 'Snack', lines: [{ text: `Heal ${Math.round(Math.max(40, run.s.hp * .3))} health`, good: true }] };
  return { type: 'loot', icon: 'coin', name: 'Pocket Change', tag: 'Coins', lines: [{ text: 'A few extra coins', good: true }] };
}
// A chest hands over everything in it, so this is one ticked-off list and not a row of cards to pick from.
function haulHtml({ results, jackpot }) {
  const rows = new Map(); for (const o of results) { const k = card(o), id = `${o.kind}:${o.id}`, was = rows.get(id); if (was) { was.lines.push(...k.lines); was.now = k.tag; } else rows.set(id, { ...k, lines: [...k.lines] }); }
  const n = rows.size, merge = lines => { const seen = new Map(); for (const l of lines) seen.set(l.text, { ...l, x: (seen.get(l.text)?.x || 0) + 1 }); return [...seen.values()].map(l => ({ ...l, text: l.x > 1 ? `${l.text} x${l.x}` : l.text })); };
  return `${shout(jackpot ? 'Secret stash!' : n > 1 ? 'Jackpot!' : 'For you!', n > 1 ? `You get ${n > 2 ? `all ${n}` : 'both'} of these` : '')}<ul class="pcs n${n}">${[...rows.values()].map((k, i) => prizeHtml(k, i, pic, effects(merge(k.lines)))).join('')}</ul><div class="pc-row"><button class="go" data-act="take" data-first>${n > 2 ? 'Take them all' : n > 1 ? 'Take both' : 'Take it'}</button></div>`;
}
const effects = list => list.length ? `<span class="rs-chips">${chips(list)}</span>` : '';
const choices = list => `<div class="pcs n${list.length}">${list.map((o, i) => { const k = card(o); return cardHtml(k, i, pic, effects(k.lines), planned(save, o.kind, o.id) ? '<span class="pl-star" title="In your plan" aria-label="in your plan" role="img"><u class="star"></u></span>' : ''); }).join('')}</div>`;

// ---- Screens ---------------------------------------------------------------
// Redrawing a screen keeps the same button focused, so a keyboard or controller never loses its place.
const mark = el => el && $('#rsBody')?.contains(el) ? Object.entries(el.dataset).filter(([k]) => k !== 'v').map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('') : '';
function show(name, html, wide = false) {
  if (run || !['lobby', 'settings', 'buy', 'drop', 'share'].includes(name)) scenery?.show('');
  const p = $('#rsPanel'), was = screen === name ? mark(document.activeElement) : ''; screen = name; homed = null; readyAt = performance.now() + 280; p.hidden = false; p.className = name + (wide ? ' wide' : ''); $('#rsBody').innerHTML = html; $('#rsBody').scrollTop = 0; $('#rsHud').inert = true;
  p.setAttribute('aria-label', $('#rsBody h2')?.textContent || 'Menu'); const el = (was && $('#rsBody').querySelector(was)) || (homed = root.classList.contains('nav') ? home() : null); (el || p).focus({ preventScroll: true });
  stick.id = null; stick.x = stick.y = 0; keys.clear(); $('#rsStick').hidden = true;
}
function hide() { screen = ''; $('#rsPanel').hidden = true; $('#rsHud').inert = false; last = 0; for (const code of down) { const act = actionOf(code); if (WAYS[act]) keys.add(act); } }

// ---- Settings ----------------------------------------------------------------
let from = '', binding = '', padUsed = false;
const toggle = (id, name, note = '') => `<button class="rs-switch" role="switch" data-opt="${id}" aria-checked="${opts[id]}"><span>${name}${note ? `<small>${note}</small>` : ''}</span><i></i></button>`;
const slider = (id, name, min, max, step, note = '') => `<label class="rs-slide"><span><b>${name}</b> <output>${opts[id]}%</output>${note ? `<small>${note}</small>` : ''}</span><input type="range" data-set="${id}" min="${min}" max="${max}" step="${step}" value="${opts[id]}"></label>`;
const hasKeys = matchMedia('(any-hover:hover)'), canFill = () => can('fullscreen') || document.fullscreenEnabled;
function settings() {
  const y = screen === 'settings' ? $('.rs-scroll').scrollTop : 0;
  show('settings', `<div class="rs-top"><button class="bk" data-act="leave">${ARROW}Back</button><h2>Settings</h2></div><div class="hd"><button class="quiet" data-act="reset">Reset settings</button>${can('quit') && from === 'lobby' ? '<button class="quiet" data-act="close">Quit to desktop</button>' : ''}</div><div class="rs-scroll"><div class="set">
    <section><h4>Sound</h4>${toggle('mute', 'Mute everything', 'Music and effects, everywhere in the game')}${toggle('sfx', 'Sound effects')}${slider('sfxVol', 'Effects volume', 0, 100, 5)}${toggle('music', 'Music')}${slider('musicVol', 'Music volume', 0, 100, 5)}</section>
    <section><h4>Screen</h4>${canFill() ? '<button class="rs-wide" data-act="fullscreen">Full screen<b>Switch</b></button>' : ''}${slider('text', 'Text size', 100, 140, 10)}${toggle('shake', 'Screen shake')}${toggle('flashes', 'Flashing effects', 'Off also stops enemies blinking white when hit')}${toggle('calm', 'Less movement', 'No sliding or bouncing menus')}</section>
    <section><h4 id="rsHands">Dash and Super buttons</h4><div class="rs-hands" role="radiogroup" aria-labelledby="rsHands">${HANDS.map(([id, name]) => `<button role="radio" data-hands="${id}" aria-checked="${opts.hands === id}"><i class="${id}" aria-hidden="true"><u></u><u></u></i>${name}</button>`).join('')}</div></section>
    <section><h4>Comfort</h4>${slider('speed', 'Game speed', 50, 100, 10, 'Slows everything down equally')}${slider('hurt', 'Damage you take', 25, 100, 25)}${toggle('autoSuper', 'Use the super by itself', 'As soon as it is ready')}${toggle('goalHud', 'Show tracked goals during a run')}${toggle('intros', 'Enemy and boss intros')}${toggle('buzz', 'Vibration', 'On phones and controllers that have it')}</section>
    ${hasKeys.matches ? `<section><h4>Keys</h4><div class="rs-keys">${ACTIONS.map(a => `<button data-key="${a.id}" aria-pressed="${binding === a.id}"><span>${a.name}</span><b>${binding === a.id ? 'Press a key' : keyName(keyFor(a.id))}</b></button>`).join('')}</div><p>The arrow keys, left Shift, Q and Escape also work. On a controller: left stick to move, A to dash, B or X for the super, Start to pause.</p></section>` : ''}</div></div>`, true);
  $('#rsPanel').classList.add('lobby', 'stages'); $('#rsPanel').dataset.tab = 'settings'; $('.rs-scroll').scrollTop = y; scenery.show('settings');
}
function leave() { binding = ''; if (from === 'pause') { screen = ''; pause(); } else lobby(); }
function fullscreen() { if (can('fullscreen')) ask('fullscreen'); else if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
/** A small window, or a larger one with larger text: the pages get narrower columns. */
let resized = 0; const tidying = new MutationObserver(() => { neat(root, play); tidying.takeRecords(); });
/** The menus are made for a screen of 1280 by 720, like any game: a smaller window shows the same screen smaller, a larger one
    shows it larger. Upright they are made for 390 wide. A phone on its side, or a screen with larger text, gets pages that go on below. */
let shape = 'full', size = 1;
const scale = () => size;
function tighten() {
  const t = opts.text / 100, w = root.clientWidth, h = root.clientHeight, k = Math.min(w / 1280, h / 720), up = w < h * 1.05;
  if (up) { shape = 'up'; size = t * Math.max(1, Math.min(w / 430, h / 760)); } else if (t > 1.01 || k < .62) { shape = 'low'; size = t * Math.max(1, k * 1.25); } else { shape = 'full'; size = k; }
  for (const c of ['full', 'up', 'low']) root.classList.toggle(c, shape === c || c === 'up' && shape === 'low'); root.classList.toggle('tight', w / size <= 1180); root.style.setProperty('--us', size);
}
function comfort(o) { if (!root) return; root.classList.toggle('calm', o.calm); root.dataset.side = o.hands; root.classList.toggle('noflash', !o.flashes); root.classList.toggle('big', o.text > 110); root.style.setProperty('--ts', o.text / 100); tighten(); view.shakeOn = o.shake; view.calm = o.calm || system.matches; view.flashOn = o.flashes; if (run) run.ease = run.soft ? 0 : o.hurt / 100; if (music && music.on !== o.music) music.toggle(o.music); }
onOpts(comfort);
/** A short rumble, on whatever is being held. */
function buzz(ms, strong = .5) { if (!opts.buzz) return; try { if (padUsed) navigator.getGamepads().find(Boolean)?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * .6 }); else navigator.vibrate?.(ms * .4); } catch {} }

// ---- Getting around menus without a pointer ------------------------------------
const folded = 'details:not([open]) > :not(summary)';
/** Everything that can take the focus. What is folded away still has a size in some browsers, so that is asked separately. */
const spots = () => [...$('#rsBody').querySelectorAll('button:not(:disabled),summary,select,input')].filter(el => el.getClientRects().length && !el.closest(folded));
let homed = null; // what got the focus when the screen opened; lists that are filled in afterwards may have something better
/** Where the focus starts on a screen: the main thing on it, as long as it can be seen. */
const home = () => { const all = spots(), first = q => all.find(el => el.matches(q)); return first('[data-first]') || first('.wd-grid button') || first('.cp-leaf.r .alt') || first('.gb button') || first('.st-page .go') || first('[data-pick]') || first('[data-card].on button') || (screen === 'lobby' && all.find(el => el.closest('.rs-scroll') && el.tagName === 'BUTTON' && el.dataset.act !== 'upReset')) || first('[data-turns] button') || first('.go') || all.find(el => !el.closest('.rs-top')) || all[0]; };
/** Move the focus to the nearest thing in that direction; sliders and lists change instead when pushed sideways. */
function steer(dx, dy) {
  root.classList.add('nav'); const all = spots(), now = all.includes(document.activeElement) ? document.activeElement : null; if (!now) { home()?.focus(); return; }
  if (dx && now.type === 'range') { now.value = +now.value + dx * now.step; now.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (dx && now.tagName === 'SELECT') { now.selectedIndex = Math.max(0, Math.min(now.options.length - 1, now.selectedIndex + dx)); now.dispatchEvent(new Event('change', { bubbles: true })); return; }
  const box = $('.rs-scroll'), edge = box?.getBoundingClientRect(), inside = !!box?.contains(now), view = !inside && edge; // from outside a list, only what can be seen in it counts; from inside one, a bar above it is never below
  const a = now.getBoundingClientRect(), gap = (p, q, r, s) => Math.max(0, r - q, p - s); let best = null, low = Infinity;
  for (const el of all) { if (el === now) continue; const b = el.getBoundingClientRect(); if (view && box.contains(el) && (b.bottom > view.bottom + 4 || b.top < view.top - 4)) continue; if (inside && dy && !box.contains(el) && (dy > 0 ? b.top < edge.bottom - 4 : b.bottom > edge.top + 4)) continue; const mx = (b.left + b.right - a.left - a.right) / 2, my = (b.top + b.bottom - a.top - a.bottom) / 2; if (dx * mx + dy * my < 4 || (dx && gap(a.top, a.bottom, b.top, b.bottom) > 0)) continue; const along = dx ? gap(a.left, a.right, b.left, b.right) : gap(a.top, a.bottom, b.top, b.bottom), side = dx ? Math.abs(my) : gap(a.left, a.right, b.left, b.right) * 2 + Math.abs(mx) * .1, cost = along + side; if (cost < low) { low = cost; best = el; } }
  // At the edge of a row that goes on, the next page comes in.
  if (dx && now.closest('[data-turns]') && !best?.closest('[data-turns]')) { const b = root.querySelector(`[data-act=${dx > 0 ? 'pageNext' : 'pageBack'}]:not(:disabled)`); if (b) { SCREENS[tab]?.click(b.dataset, b); return; } }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest' }); } else if (dy) { scrollBy(dy * 90);
    // A page with nothing to press on it: the focus waits on the page buttons rather than on something out of sight.
    if (inside) { const b = now.getBoundingClientRect(); if (b.bottom < edge.top + 8 || b.top > edge.bottom - 8) (all.find(el => { const c = el.getBoundingClientRect(); return box.contains(el) && c.top >= edge.top - 4 && c.bottom <= edge.bottom + 4; }) || root.querySelector('.pgr button:not(:disabled)'))?.focus({ preventScroll: true }); } }
}
const scrollBy = y => { const box = $('.rs-scroll') || $('#rsBody'); box.scrollTop += y; };
function back() { if (cheer.open) { cheer.skip(); return; } if (screen === 'share') { uncard(); return; } if (screen === 'over' && $('.rs-scroll')) { results(); return; } if (screen === 'settings') leave(); else if (screen === 'lobby' && SCREENS[tab]?.close()) return; else if (screen === 'lobby' && tab !== 'home') goBack(); else if (screen === 'buy') shop(); else if (screen === 'pause') hide(); else if (screen === 'count') pause(); else if (screen === 'drop') lobby(); }
function turnTab(d) { if (screen !== 'lobby' || draft) return; const i = TABS.findIndex(t => t[0] === tab); turn(TABS[(i + d + TABS.length) % TABS.length][0]); }

const unlocker = b => b.need ? `<button class="go" disabled>${pic('lock')} ${NEEDS[b.need].text}: ${NEEDS[b.need].have(save)} / ${NEEDS[b.need].of}</button>` : `<button class="go" data-act="unlock" ${save.coins < b.cost ? 'disabled' : ''}>Unlock ${b.name} · ${pic('coin')} ${b.cost}</button>`;
/** The stage screen, and what it needs from here. */
const env = { music: () => music, sound: () => sound, foe: foePortrait, heading: (el, q) => heading(el, q, view.calm), outfit: (el, id, b) => outfitPortrait(el, b || byId(BUTTS, save.butt) || BUTTS[0], id), dressUp: () => { root.dataset.theme = save.theme; }, $: s => $(s), root: () => root, save: () => save, persist, pic, clock, chips, stageOpen, before, unlockTime: UNLOCK_TIME, daily, owned, visible, rushLength: RUSH_LENGTH, unlock: unlocker, calm: () => view.calm, doze: () => doze(), slow: () => pace > 24, zoom: () => scale(), fx: (n, f = .7) => fx(n, f, 0), voice: d => voice(d, 'crack', .5), redraw: () => again(() => {}), flashes: () => opts.flashes, badges: () => frame_.badges(), bar: () => {}, saved: () => ({ farewell, head: kept ? `${byId(BUTTS, kept.head.butt).name}, ${byId(STAGES, kept.head.stage).name}, ${clock(kept.head.t)}` : '' }), records: () => [collected(save).length, TOTAL], places: () => places, neat: () => neat(root, play), first: () => $('[data-first]')?.focus({ preventScroll: true }), keyed: () => keyed, linked: () => trail.length > 0, draft: { begin() { draft ??= { butt: save.butt, stage: save.stage, heat: save.heat, worn: save.worn, mode: places.ui.mode }; } },
  chosen(row) { if (trail.length) return goBack(); if (!draft) return again(() => {}); setup.ui.at = row; turn('setup'); env.first(); }, coins: () => num(save.coins), mode: () => places.ui.mode, go: to => follow(to), practice: o => dojo(o), dress, share: (kind, what) => share(kind, what), offer: (k, id) => offer(k, id), runBack: q => runBack(q), plan: p => { planner.use(p); follow('plan:'); }, title: d => titleFor(d), wear: id => closet.wear(id), slotOf: id => byId(OUTFITS, id)?.slot,
  heat: () => `<div class="rs-heat"><div><h4>Stink level ${save.heat}</h4><div class="rs-chips">${save.heat ? chips(describe(heatMods(save.heat))) : '<span>Normal difficulty</span>'}</div></div><button data-heat="-1" aria-label="Lower stink level" ${save.heat ? '' : 'disabled'}>−</button><button data-heat="1" aria-label="Raise stink level" ${save.heat < MAX_HEAT ? '' : 'disabled'}>+</button></div>` }, places = stageScreen(env), cheeks = buttScreen(env), closet = wardrobe(env), frame_ = shell(env), front = homeScreen(env, frame_), more = moreScreen(env, frame_), setup = setupScreen(env, frame_), manual = manualScreen(env), program = programScreen(env), trophies = trophyScreen(env), career = careerScreen(env), cheer = cheers(env), planner = planScreen(env), files = crapScreen(env), dump = dumpScreen(env), SCREENS = { home: front, more, setup, dump, crap: files, plan: planner, goals: trophies, stats: career, shop: program, stages: places, butts: cheeks, looks: closet, book: manual };
/** Shimmering frames only shimmer while they are in sight: each one costs a repaint every frame, seen or not. */
const SHINY = '.tb-card.rare.done .tb-art,.wd-item.r5,.gilt>button,.cp-card.s-master>button,.st-medals .got';
let watch = null; function doze() { watch ??= new IntersectionObserver(l => { for (const e of l) e.target.classList.toggle('asleep', !e.isIntersecting); }); watch.disconnect(); for (const el of root.querySelectorAll(SHINY)) { el.classList.add('asleep'); watch.observe(el); } }
function lobby() {
  if (run) { run = null; $('#rsHud').hidden = true; fakeWin(''); } view.c.setTransform(1, 0, 0, 1, 0, 0); view.c.fillStyle = '#0a2c31'; view.c.fillRect(0, 0, view.canvas.width, view.canvas.height); // nothing of the last run may show behind a menu
  const page = SCREENS[tab]; show('lobby', `${tab === 'home' ? '' : frame_.head(tab, num(save.coins), page.title?.())}${page.html()}`, true); $('#rsPanel').classList.add('stages'); $('#rsPanel').dataset.tab = tab; measure(root); neat(root, play); scenery.show(page.room ? page.room() : tab, $('[data-spot]')); page.after(); if (homed && homed !== home() && document.activeElement === homed) home().focus({ preventScroll: true }); tidying.takeRecords(); doze();
}
// Nothing is ever bought by a single tap: every price gets its own yes or no.
let offered = null;
function wares(kind, id) {
  if (kind === 'perm') { const p = byId(PERMS, id), n = save.perms[id] || 0; return { name: p.name, cost: price(p), free: n < p.max, text: `${p.text || describe(p.mods).map(m => m.text).join(', ')}. Level ${n} of ${p.max} now. It lasts for good.`, icon: p.icon, take() { save.perms[id] = n + 1; } }; }
  if (kind === 'show') { const o = byId(GOODS, id); return { name: o.name, cost: o.cost, free: suiteOpen(save) && !save.vanity.includes(id), text: `${o.text} It makes nobody any stronger.`, icon: o.icon, take() { save.vanity.push(id); if (o.kind === 'frame' || o.kind === 'theme') { save[o.kind] = o.key; env.dressUp(); } } }; }
  if (kind === 'fit') { const o = byId(OUTFITS, id); return { name: o.name, cost: o.cost, free: !!o.cost && (!o.exec || suiteOpen(save)) && !save.outfits.includes(id), text: 'It only changes how you look, and it is yours for good.', draw: el => outfitPortrait(el, byId(BUTTS, save.butt), id), take() { save.outfits.push(id); closet.wear(id); } }; }
  const b = byId(BUTTS, id); return { name: b.name, cost: b.cost, free: !owned(b), text: 'It is yours for good.', draw: el => portrait(el, b, false), take() { save.butts.push(id); save.butt = id; } };
}
function offer(kind, id) {
  const w = wares(kind, id); if (!w.free || save.coins < w.cost) return; offered = { kind, id, y: $('.rs-scroll')?.scrollTop || 0 };
  show('buy', `<h2>Buy ${w.name}?</h2><div class="rs-ware">${w.draw ? '<canvas id="rsWare" width="240" height="240"></canvas>' : `<i>${pic(w.icon)}</i>`}<div><p>${w.text}</p><p>Costs ${pic('coin')} <b>${num(w.cost)}</b>. You have ${num(save.coins)}, so ${num(save.coins - w.cost)} would be left.</p></div></div><div class="rs-row"><button data-act="keep">No thanks</button><button class="go" data-act="buy">Buy for ${pic('coin')} ${w.cost}</button></div>`);
  w.draw?.($('#rsWare')); if (root.classList.contains('nav')) $('[data-act=keep]').focus();
}
/** A butt you just paid for makes an entrance. */
const enter = b => cheer.show([{ kind: 'butt', butt: b.id, title: 'New butt', name: b.name, line: lineOf(b) }]);
/** The stage introduces itself. The run waits behind it, then the curtain opens on an empty room: whoever lives there
    shows up a little later (CALM in run-sim.mjs). A tap, Space or a step opens it sooner, once there was time to read it. words: what the banner says once it is open. */
let splashed = 0, splashEnd = 0, whooshed = 0, after_ = null, primed = false; const opener = splash(env);
function whoosh(stage, words) {
  clearTimeout(whooshed); opener.open({ stage, butt: view.skin, fit: view.fit, heat: run.heat || 0, known: id => save.trophies[id]?.n }); $('#rsHud').inert = true; primed = false;
  screen = 'splash'; splashed = performance.now(); splashEnd = splashed + opener.until; after_ = words; fx('swish', .6, 0); fx('amb-' + stage.id);
}
/** The buttons wait a moment longer, so that the tap that skips the card does not press one of them too. */
function raise() { screen = ''; last = 0; setTimeout(() => { if ($('#rsPanel').hidden) $('#rsHud').inert = false; }, 320); opener.leave(); whooshed = setTimeout(opener.clear, 760); after_?.(); after_ = null; }
const skipSplash = () => { if (screen === 'splash' && performance.now() - splashed > 700) raise(); };
function buy() { const w = offered && wares(offered.kind, offered.id); if (w?.free && save.coins >= w.cost) { save.coins -= w.cost; save.spent[{ perm: 'perms', butt: 'butts', fit: 'fits', show: 'vanity' }[offered.kind]] += w.cost; w.take(); persist(); fx('coins', 1, 0); const b = offered.kind === 'butt' && byId(BUTTS, offered.id); shop(); if (b) enter(b); return; } shop(); }
/** Back to the list, where you left it. */
function shop() { const o = offered; offered = null; lobby(); if (!o) return; if ($('.rs-scroll')) $('.rs-scroll').scrollTop = o.y; if (root.classList.contains('nav')) root.querySelector(`[data-${o.kind}="${o.id}"]`)?.focus({ preventScroll: true }); }
// Your gear in one row, best weapon first. Tapping it opens the full list.
const loadout = () => gearHtml(run, pic);
/** In the pause menu: what is wrong with you right now, and how your goals are doing. */
function pauseMore() {
  const now = [...run.effects, ...(run.ot?.def ? [run.ot] : [])], ails = now.map(e => { const a = byId(AILMENTS, e.def.id), f = a && ailFacts(a); return `<li class="${e.bad ? 'bad' : ''}"><i>${pic(e.def.icon)}</i><div><b>${e.def.name}</b> <small>${Math.ceil(e.left)}s left</small><p>${e.def.text || describe(e.def.mods || {}).map(m => m.text).join(', ')}</p>${f?.cure ? `<p>${f.cure}</p>` : ''}</div></li>`; }).join('');
  const goals = run.dojo || run.test ? [] : save.tracked.map(id => byId(GOALS, id)).filter(g => g && !save.goals.includes(g.id)), then = goals.length ? { ...save, stats: withRun(statsWas, run), kills: save.kills + run.kills - counted } : save;
  return `${ails ? `<h4>On you right now</h4><ul class="rs-book ps">${ails}</ul>` : ''}${goals.length ? `<h4>Tracked goals</h4><ul class="rs-book ps">${goals.map(g => { const [a, b, u] = run.earned?.has(g.id) ? [1, 1] : live(g, run, then), say = n => u === 'time' ? clock(n) : num(Math.floor(n)); return `<li><i>${pic(a >= b ? 'check' : g.icon || 'pin')}</i><div><b>${g.name}</b><p>${g.text}</p>${b > 1 ? `<div class="rs-share"><u style="width:${a / b * 100}%"></u></div><small>${say(a)} of ${say(b)}</small>` : a >= b ? '<small>Done</small>' : ''}</div></li>`; }).join('')}</ul>` : ''}`;
}
function pause() { if (!run || run.over) return; if (screen === 'splash') raise(); if (screen === 'count') { $('#rsCount').hidden = true; screen = ''; soon = true; } if (screen) { if (/burst|picked|intro/.test(screen)) pauseNext = true; return; } show('pause', `<div class="ps-side"><h2>Paused</h2><p class="ps-now"><span>${pic('hourglass')}${clock(run.t)}</span><span>${pic('star')}Level ${run.level}</span><span>${pic('skull')}${num(run.kills)}</span></p><nav class="ps-list"><button class="go" data-act="resume" data-first>${sign('play')}Resume</button><button data-act="settings">${sign('gear')}Settings</button>${run.dojo || run.test ? '' : `<button data-act="stow">${sign('house')}Save and leave</button>`}<button data-act="quit">${sign('stop')}${run.dojo ? 'Leave practice' : 'End run'}</button></nav><p id="rsStow" role="alert" hidden></p><div class="ps-snd">${toggle('sfx', 'Sounds')}${toggle('music', 'Music')}</div></div><div class="ps-sheet">${pauseMore()}${loadout()}<p class="ps-sup">${pic(run.butt.sup.icon)}<span><b>${run.butt.sup.name}</b>${run.level < SUPER_LEVEL ? `, from level ${SUPER_LEVEL}` : ''}. ${run.butt.sup.text}</span></p></div>`); putAway(); }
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
  if (p.type === 'level') { const coins = Math.round(5 * run.s.gold); show('level', `${shout('Level up!', `You are level ${run.level} now`)}${choices(p.options)}<div class="pc-row"><canvas id="rsMini" width="220" height="190" aria-hidden="true"></canvas><button class="go" data-act="reroll" ${run.rerolls ? '' : 'disabled'}>${sign('loop')}Reroll<b>${run.rerolls}</b></button><button class="quiet" data-act="banish" ${run.banishes && p.options.some(o => ['weapon', 'passive'].includes(o.kind)) ? '' : 'disabled'}>${sign('off')}Banish<b>${run.banishes}</b></button><button class="quiet" data-act="skip">Skip for ${pic('coin')}${coins}</button></div>`); }
  if (p.type === 'deal') show('deal', `${shout('Dubious deals', 'A voice offers you something. There is always a catch.')}${choices(p.options)}<div class="pc-row">${run.dealRolls ? `<button class="go" data-act="reshuffle">${sign('loop')}Other deals<b>${run.dealRolls}</b></button>` : ''}<button class="quiet" data-act="skip">Back away slowly</button></div>`);
  if (p.type === 'chest') { fx(p.jackpot ? 'secretdown' : 'jobdone'); show('chest', haulHtml(p)); }
  const facts = [['hourglass', clock(run.t)], ['skull', `${num(run.kills)} kills`], ['star', `Level ${run.level}`]], drops = list => list.slice(-3).map(itemName).join(', ');
  if (p.type === 'win') { spoil = null; play('win'); const rush = run.mode === 'rush', boss = byId(BOSSES, run.stage.bosses.at(-1)); ended('win', { mood: 'win', foe: rush ? null : boss, title: rush ? 'All ten!' : 'Boss down!', place: rush ? run.stage.name : boss.name, rows: loot.length ? [...facts, ['gift', drops(loot)]] : facts, line: `Retire with dignity, or keep going${rush ? ' until something gets you.' : `. Something enormous arrives at ${clock(monsterAt(run.stage))}.`}`, go: '<button class="go" data-act="quit" data-first>Claim victory</button>', links: '<button data-act="endless">Keep going</button>' }); }
  if (p.type === 'legend') { const got = loot.filter(o => o.boss === run.legend.id); ended('win', { mood: 'win', foe: run.legend, title: 'Legend!', place: `${run.legend.name} is no more`, rows: got.length ? [...facts, ['party', drops(got)]] : facts, line: 'Nothing in here is bigger than that. Another monster turns up in fifteen minutes.', go: '<button class="go" data-act="quit" data-first>Retire a legend</button>', links: '<button data-act="legendOn">Keep going</button>' }); }
}
/** A scene with you in it: a boss that has just gone down, or the end of the run. */
let finale = null;
function ended(name, o) { finale = { ...o, butt: dyed(run.butt, tintOf(save, run.butt)), fit: wearing(), stage: run.stage }; show(name, endHtml(o, pic)); $('#rsPanel').classList.add('ending'); filming(performance.now(), true); }
/** Draws whatever moves on the screens between two bits of a run. */
let filmed = 0;
function filming(now, must) {
  if (!must && (calm.matches || now - filmed < 28)) return; filmed = now; const t = now / 1000, end = $('#enRoom'), mini = $('#rsMini');
  if (end && finale) { const low = $('.en-side h3'); end.parentElement.style.height = shape !== 'up' ? '' : `${low.offsetTop + 12}px`; } if (end && finale) endScene(end, t, run, { ...finale, calm: calm.matches, up: shape === 'up' }); if (mini) figure(mini, dyed(run.butt, tintOf(save, run.butt)), t, { calm: calm.matches, spot: null });
}
// Can run twice for one run (tab hidden, then resumed), so it only ever adds the difference.
let bestWas = 0, statsWas = newStats(), fxShown = null, paid = 0, counted = 0, fresh = [], armsWas = null;
function bank() {
  if (run.test) return 0; // a skipped-ahead test run counts for nothing
  const n = run.payout(), id = run.stage.id; save.coins = Math.max(0, save.coins + n - paid); paid = n; save.kills += run.kills - counted; counted = run.kills; save.best = Math.max(save.best, Math.floor(run.t));
  if (!banked) { banked = true; save.runs++; }
  if (run.mode === 'daily') { const day = run.day; if (save.daily.day !== day && save.daily.day !== today()) save.daily = { day, best: 0 }; if (save.daily.day === day) save.daily.best = Math.max(save.daily.best, score(run)); }
  if (run.mode === 'rush') save.rush = Math.max(save.rush, run.won ? RUSH_LENGTH : run.rush?.done || 0);
  if (!run.mode && run.won && save.cleared[id] === undefined) save.cleared[id] = run.heat; if (run.won && !run.counted) { run.counted = true; save.wins++; }
  if (!run.mode) save.reached[id] = Math.max(save.reached[id] || 0, Math.floor(run.t)); if (run.marathon) save.endless[id] = Math.max(save.endless[id] || 0, Math.floor(run.t)); master(save, run, Date.now());
  save.stats = withRun(statsWas, run);
  for (const g of GOALS) if (!save.goals.includes(g.id) && (run.earned?.has(g.id) || reached(g, run, save))) { save.goals.push(g.id); save.coins += g.pay; fresh.push(g); }
  arm_(); met.push(...discover(save, run)); if (met.length) tell(save, 'butts', met.map(b => b.id)); aftermath(save, run, { title: titleFor(run), goals: fresh, loot, worn: wearing() }); save.live = { id: idOf(run), paid, kills: counted, won: !!run.counted, over: !!run.ended }; persist(); return n;
}
/** Everything the run earned, in one box: coins, outfits, stages and goals. */
function rewards(n, opened) {
  const arms = (run.gains?.arms || []).map(id => byId(WEAPONS, id)), goals = [...fresh].sort((a, b) => b.pay - a.pay), extra = goals.reduce((a, g) => a + g.pay, 0), few = goals.length > 4 ? goals.slice(0, 3) : goals, rest = goals.slice(few.length); if (!(n + extra) && !loot.length && !opened.length && !met.length && !arms.length) return '';
  const line = (icon, name, more = '') => `<li>${pic(icon)}<span>${name}</span>${more ? `<b>${more}</b>` : ''}</li>`;
  return `<section class="rs-earned"><div class="rs-sum">${loot.length ? '<canvas id="rsLoot" width="200" height="200"></canvas>' : ''}<div><b class="rs-total">${pic('coin')} +${num(n + extra)}</b>${extra ? `<small>${num(n)} from the run, ${num(extra)} from ${goals.length === 1 ? 'a goal' : 'goals'}</small>` : ''}${loot.length ? `<p>New ${loot.length > 1 ? 'outfits' : 'outfit'}: <b>${loot.slice(0, 4).map(itemName).join(', ')}${loot.length > 4 ? ` and ${loot.length - 4} more` : ''}</b></p>` : ''}</div></div>${opened.length || goals.length || met.length || arms.length ? `<ul>${arms.map(w => line(w.icon, `New weapon: ${w.name}`)).join('')}${met.map(b => line(b.icon, `Secret butt found: ${b.name}`)).join('')}${opened.map(x => line(x.icon, `New stage: ${x.name}`)).join('')}${few.map(g => line(goalPin(g, true), g.name, `+${num(g.pay)}`)).join('')}${rest.length ? line('flag', `${rest.length} more goals`, `+${num(rest.reduce((a, g) => a + g.pay, 0))}`) : ''}</ul>` : ''}</section>`;
}
/** Ranks and medals this run earned, and how the followed goals moved. */
function progressHtml() {
  const g = run.gains, rows = []; if (!g) return ''; for (const id of g.ranks) { const q = byId(RANKS, id); rows.push([medalPin(q.medal, true, `butt:${run.butt.id}`), `${run.butt.name}: ${q.name}`, q.reward]); } for (const id of g.medals) rows.push([medalPin(id, true, run.stage.icon), id === 'crown' ? 'The Porcelain Crown' : `${id[0].toUpperCase() + id.slice(1)} medal`, run.stage.name]);
  const goals = save.tracked.map(id => byId(GOALS, id)).filter(x => x && !save.goals.includes(x.id)); save.tracked = save.tracked.filter(id => !save.goals.includes(id)); persist();
  for (const x of goals) { const t = bestTry(x, save), [a, b] = x.have ? [x.have(save), x.of] : t ? [t.have, t.of] : [0, 1], say = v => t?.unit === 'time' ? clock(v) : num(Math.floor(v)); rows.push([goalPin(x, false), x.name, b > 1 ? `${say(Math.min(a, b))} of ${say(b)}${t ? ', best try' : ''}` : 'Not yet']); }
  return rows.length ? `<ul class="rs-prog">${rows.map(([i, n, m]) => `<li>${pic(i)}<span>${n}</span><b>${m}</b></li>`).join('')}</ul>` : '';
}
/** What this run put on the stage's record. */
function tapesHtml() { const l = run.gains?.tapes || [], id = run.stage.id; return l.length ? `<section class="rs-tapes"><canvas id="rsSleeve" width="168" height="168"></canvas><div><small>New in the Audio Dump</small><b>${TITLES[id]}</b><ul>${l.map(t => `<li>${pic('note')} ${track(t).name}</li>`).join('')}</ul><span>${count(save, id)} of ${TRACKS.length} collected</span></div><button data-act="hear">Listen</button></section>` : ''; }
/** Anything the run has just earned for the Audio Dump is kept at once. A note says so; the results show it properly. */
function tapes() { const l = grant(save, run.stage.id, listen(run, run.events)); if (!l.length) return; ((run.gains ||= {}).tapes ||= []).push(...l); tell(save, 'dump', l.map(t => `${run.stage.id}:${t}`)); for (const t of l) toasts.push(['vinyl', 'New in the Audio Dump', track(t).name]); persist(); }
/** A weapon whose goal is met joins the level-ups at once, and for good. */
function arm_() {
  if (run.test || run.dojo) return; const l = countArms(save, run, armsWas); if (!l.length) return; ((run.gains ||= {}).arms ||= []).push(...l); tell(save, 'book', l.map(id => 'arm:' + id));
  for (const id of l) { run.shut?.delete(id); const w = byId(WEAPONS, id); toasts.unshift([w.icon, 'New weapon unlocked', w.name, 1]); } persist();
}
let results = () => {};
function finish() { run.ended = true; soon = false; if (run.over && !run.test && run.killer && collection(run.killer.id).length) { const T = trophy(save, run.killer.id); T.deaths++; T.run = 0; }
  const beat = run.won && !run.over, foe = run.over && run.killer?.quote && run.enemies.find(e => e.boss && !e.dead && e.def.id === run.killer.id); music.jingle(beat ? 'win' : 'over'); // winning at 15:00 and dying later is still dying
  const shut = STAGES.filter((s, i) => !stageOpen(i)), n = bank(), gone = run.test || dropKept(), opened = shut.filter(s => stageOpen(STAGES.indexOf(s))), told_ = tell(save, 'stages', opened.map(x => x.id)), rush = run.mode === 'rush', day = run.mode === 'daily', mark = rush ? run.won ? RUSH_LENGTH : run.rush.done : day ? score(run) : Math.floor(run.t), was = bestWas, told = v => rush || day ? num(v) : clock(v);
  const versus = run.test ? 'Test run' : mark > was ? was ? `<b>New best!</b> Was ${told(was)}` : rush || day ? '' : 'First run here' : `Best ${rush ? '' : day ? 'today ' : 'here '}${told(was)}`;
  const best = run.weapons.length && !run.test ? progressHtml() : '';
  const news = [...(run.gains?.arms || []).map(id => byId(WEAPONS, id).icon), ...met.map(b => b.icon), ...opened.map(x => x.icon), ...loot.map(() => 'gift'), ...(run.gains?.tapes || []).map(() => 'vinyl'), ...[...fresh].sort((a, b) => b.pay - a.pay).map(g => goalPin(g, true))], gold_ = n + fresh.reduce((a, g) => a + g.pay, 0), links = [['endMore', 'Details'], ...(opened.length ? [['lobby', 'See the new stage']] : [['lobby', 'Home']])];
  const rows = [rush ? ['crown', `${mark} of ${RUSH_LENGTH} bosses`, versus] : ['hourglass', clock(run.t), day ? '' : versus], ...(day ? [['star', `${num(mark)} points`, versus]] : []), ['skull', `${num(run.kills)} ${run.kills === 1 ? 'kill' : 'kills'}`, foe ? `${run.killer.name} had ${Math.max(1, Math.round(foe.hp / foe.max * 100))}% left` : ''], ...(run.test ? [] : [['coin', `+${num(gold_)} coins`, run.over && run.won && !rush ? 'The stage was already beaten' : '']])];
  results = more => { if (more) { show('over', `<div class="rs-top"><button class="bk" data-act="endBack">${ARROW}Back</button><h2>Details</h2></div><div class="hd">${run.test ? '' : '<button class="quiet" data-act="report">Full report</button><button class="quiet" data-act="shareRun">Share</button>'}</div><div class="rs-scroll rd"><div><p class="rd-who">You are now known as <b>${titleFor(run)}</b></p>${rewards(n, opened)}${tapesHtml()}${best}</div><div>${loadout()}</div></div>`, true); $('#rsPanel').classList.add('lobby', 'stages'); $('#rsPanel').dataset.tab = 'details'; scenery.show('stats');
    if ($('#rsSleeve')) sleeve($('#rsSleeve'), run.stage.id, gold(save, run.stage.id)); if (loot.length) outfitPortrait($('#rsLoot'), run.butt, tidy(loot.map(o => o.id))); return; }
    ended('over', { mood: beat ? 'win' : run.over ? 'lost' : 'left', foe: run.over && typeof run.killer === 'object' ? run.killer : null, title: beat ? 'Stage clear!' : run.over ? 'Wiped out!' : 'That will do', place: run.stage.name, rows, line: ending(run), news, go: '<button class="go" data-act="start" data-first>Run again</button>', links: links.map(([a, t]) => `<button data-act="${a}">${t}</button>`).join('') }); };
  results(); tab = opened.length || run.test ? 'stages' : 'home';
  if (!run.test && !run.dojo) cheer.show(moments(save, run, { goals: fresh, loot, met }));
}

/** Makes a picture to keep or to send. Filled in by run-share.mjs. */
/** Shows a card, with ways to keep it. */
function share(kind, what) {
  carded = { canvas: shareCard(kind, what), name: `butt-survivors-${kind}`, was: screen, y: $('.rs-scroll')?.scrollTop || 0 }; show('share', `<h2>Show it to somebody</h2><div id="rsCard"></div><p id="rsCardNote" role="status">Nothing is sent anywhere unless you send it.</p><div class="rs-row"><button data-act="cardClose">Close</button>${canCopy() ? '<button data-act="cardCopy">Copy</button>' : ''}${canSend() ? '<button data-act="cardSend">Send</button>' : ''}<button class="go" data-act="cardSave">Save picture</button></div>`, true);
  const im = new Image(); im.alt = 'Your card'; im.src = carded.canvas.toDataURL('image/png'); $('#rsCard').append(im);
}
let carded = null; const keepCard = async how => { const t = await deliver(carded.canvas, how, carded.name), el = $('#rsCardNote'); if (el && t) el.textContent = t; };
function uncard() { const y = carded.y, over = carded.was === 'over'; carded = null; if (over) results(); else { lobby(); settleAt({ list: y }); } }

// ---- Practice ----------------------------------------------------------------
// A room with dummies in it. Any butt or weapon may be tried here, owned or not, and nothing at all is saved.
let dojoWas = null;
function dojo(o = {}) {
  dojoWas = { trail: [...trail], at: where(), open: SCREENS[tab]?.at?.()?.id || '', o }; const set = { butt: o.butt || save.butt, weapon: o.weapon, level: 1, movers: 8, ...o }; fakeWin(''); mode = 'dojo'; run = set.boss ? spar(byId(everyBoss, set.boss), set.phase || 1, set.butt, !!set.auto) : room(set); run.set = set; run.set.weapon ??= run.butt.weapon; run.ease = 0;
  root.classList.remove('slots'); view.fit = wearing(); view.skin = dyed(run.butt, tintOf(save, run.butt)); view.open = 0; loot = []; met = []; intros = []; superQueued = false; hordeUntil = 0; banked = true; run.viewR = view.size(); view.reset(); hide(); $('#rsHud').hidden = false; pauseNext = false; $('#rsBurst').hidden = $('#rsIntro').hidden = true; bannerLock = 0; root.classList.add('dojo'); dojoBar(); drawHud(); banner(set.boss ? `${pic('foe:' + set.boss)} ${set.auto ? 'Watch how it is done' : 'Your turn. The arrow shows the way out'}. Nothing here is saved` : `${pic('duck')} Practice. Nothing here is saved, and nothing here can stop you`, 3600);
}
function dojoBar() {
  const s = run.set, w = byId(WEAPONS, s.weapon), el = $('#rsDojo'), q = run.spar; el.hidden = false;
  if (q) { el.innerHTML = `<button data-dojo="phase" aria-label="Phase ${q.phase}. Next one">${pic('foe:' + q.def.id)}<span>Phase ${q.phase}</span></button><button data-dojo="auto" aria-pressed="${!q.auto}">${pic(q.auto ? 'eye' : 'pad')}<span>${q.auto ? 'Watching' : 'In control'}</span></button><button data-dojo="hint" aria-pressed="${q.hint}"><span>Way out: ${q.hint ? 'shown' : 'hidden'}</span></button><button data-dojo="replay">${pic('swap')}<span>Again</span></button><output id="rsClean">${q.clean} of ${q.n} dodged</output><button data-dojo="done" class="go">Leave</button>`; return; }
  el.innerHTML = `<button data-dojo="weapon" aria-label="Weapon: ${w.name}. Next one">${pic(s.level === 'evo' ? w.evo.icon : w.icon)}<span>${s.level === 'evo' ? w.evo.name : w.name}</span></button><button data-dojo="level" aria-label="Weapon level">${s.level === 'evo' ? 'Evolved' : `Level ${s.level}`}</button><button data-dojo="super">${pic(run.butt.sup.icon)}<span>Refill super</span></button><button data-dojo="movers" aria-label="Moving enemies">${pic('foe:germ')}<span>${s.movers ? s.movers > 10 ? 'Crowd' : 'A few' : 'None'}</span></button><button data-dojo="done" class="go">Leave</button>`;
}
function dojoSet(what) {
  if (what === 'done') return leaveDojo(); const s = run.set, q = run.spar;
  if (q) { if (what === 'phase') { const far = seenOf(save, q.def.id); q.phase = q.phase % Math.min(4, far) + 1; q.n = q.clean = 0; sparAgain(run); } if (what === 'auto') { q.auto = !q.auto; q.n = q.clean = 0; sparAgain(run); } if (what === 'hint') q.hint = !q.hint; if (what === 'replay') sparAgain(run); fx('swish', .5); hide(); dojoBar(); if (root.classList.contains('nav')) $(`[data-dojo=${what}]`)?.focus({ preventScroll: true }); return; } if (what === 'super') { charge(run); fx('ready', .8); } if (what === 'movers') { s.movers = s.movers ? s.movers > 10 ? 0 : 22 : 8; run.movers = s.movers; if (!s.movers) for (const e of run.enemies) if (e.roams) e.dead = true; }
  if (what === 'weapon') { const l = WEAPONS.filter(w => w.id === s.weapon || !shutNow(save).includes(w.id)); s.weapon = l[(l.findIndex(w => w.id === s.weapon) + 1) % l.length].id; } if (what === 'level') s.level = s.level === 1 ? 8 : s.level === 8 ? 'evo' : 1; if (what === 'weapon' || what === 'level') arm(run, s.weapon, s.level); fx('swish', .5); hide(); dojoBar(); drawHud(); if (root.classList.contains('nav')) $(`[data-dojo=${what}]`).focus({ preventScroll: true });
}
function leaveDojo() { const was = dojoWas; run = null; mode = ''; root.classList.remove('dojo'); $('#rsDojo').hidden = true; $('#rsHud').hidden = true; $('#rsBanner').hidden = true; lobby(); settleAt(was.at); }

/** The same butt on the same stage again, as in an earlier run. */
function runBack(r) { const b = byId(BUTTS, r.b), i = STAGES.findIndex(x => x.id === r.s); if (owned(b)) save.butt = b.id; if (stageOpen(i)) save.stage = r.s; persist(); start(r.m === 'daily' ? '' : r.m); }
/** Everything on the screen, set up for the run that is about to be played. */
function setOff() {
  root.classList.toggle('slots', run.stage.rule === 'slots'); toastAt = goalsAt = 0; toasts = []; view.skin = dyed(run.butt, tintOf(save, run.butt)); view.fit = wearing(); view.open = 0; superQueued = dashQueued = false; hordeUntil = 0; run.viewR = sight(); run.ease = run.soft ? 0 : opts.hurt / 100; view.reset(); view.zoom = run.wide ? .8 : 1; view.pan = run.meal ? 130 : 0; hide(); $('#rsHud').hidden = false; intros = []; spoil = null; pauseNext = soon = false; keptAt = performance.now(); for (const id of ['#rsBurst', '#rsIntro', '#rsCount', '#rsBanner']) $(id).hidden = true; bannerLock = 0;
}
const sight = () => view.size() * (run?.wide ? 1.25 : 1); // the camera steps back for a monster

// ---- Putting a run away ----------------------------------------------------------
// One run can wait. It is written down whenever the game is paused or leaves the screen, and every half minute, so a
// phone that closes the game or a computer that loses power costs little. It lives apart from the main save, which only
// remembers what the run has been paid. A run that is over is gone for good. See run-keep.mjs and docs/SAVED_RUN.md.
let kept = null, looked = false, found_ = null, keptAt = 0, soon = false, countEnd = 0, countAt = 0, farewell = '', wanted = '';
const idOf = r => 'r' + r.began, waiting = () => { found_ ??= loadRuns(); return save.live?.over && found_[0]?.id === save.live.id ? [] : found_; };
/** Writes the run down. True if it will still be there after the game is closed. */
function putAway() {
  if (!open || !run || run.over || run.ended || run.test || run.dojo) return false; keptAt = performance.now();
  try { kept = { id: idOf(run), head: { butt: run.butt.id, stage: run.stage.id, mode, day: run.day || '', t: run.t, level: run.level, coins: run.payout() }, it: pack({ run, loot, fresh, met, statsWas, bestWas, armsWas }) }; return storeRun(kept); } catch (e) { console.warn('This run cannot be put away:', e.message); return false; }
}
function dropKept() { kept = null; storeRun(null); return true; }
/** Brings a kept run back to life, with what it has been paid according to the main save, which is always right. */
function wake(k) {
  const it = unpack(k.it), was = save.live?.id === k.id ? save.live : null; run = it.run; mode = k.head.mode; ({ loot, fresh, met, statsWas, bestWas } = it); armsWas = it.armsWas || structuredClone(save.arms); if (mode !== 'daily') run.shut = new Set(shutNow(save)); fresh = fresh.filter(g => save.goals.includes(g.id)); paid = was?.paid || 0; counted = was?.kills || 0; banked = !!was; if (was?.won) run.counted = true;
}
/** Looks once for a run from last time, and makes sure it can still be played. */
function findKept() {
  if (looked) return; let bad = null; for (const k of waiting()) { try { if (!byId(BUTTS, k.head.butt) || !byId(STAGES, k.head.stage)) throw new Error('unknown'); whole(k.it); kept = k; break; } catch { bad ??= k; } } looked = true; found_ = null;
  if (!kept && bad) { payOut(bad); farewell = 'Your saved run does not work with this version of the game, so it has ended. You keep everything it earned.'; }
  else if (kept?.head.mode === 'daily' && kept.head.day !== today()) { endKept(); farewell = 'Your saved daily run was from another day, so it has ended. You keep everything it earned.'; }
}
/** For a run that cannot be opened any more: what it had earned when it was written down. */
function payOut(k) { const was = save.live?.id === k.id ? save.live : null, n = Number(k.head?.coins); if (Number.isFinite(n)) save.coins += Math.max(0, Math.min(1e6, n - (was?.paid || 0))); save.live = { id: String(k.id), paid: was?.paid || 0, kills: 0, won: false, over: true }; persist(); dropKept(); }
/** Ends the run that was waiting and pays what it earned. */
function endKept() { const k = kept; try { wake(k); run.ended = true; bank(); } catch { payOut(k); } run = null; dropKept(); }
function carryOn() {
  const k = kept; if (!k) return; try { wake(k); } catch { payOut(k); run = null; farewell = 'That run could not be opened, so it has ended. You keep everything it earned.'; lobby(); return; }
  farewell = ''; trail = []; fakeWin(''); setOff(); drawHud(); soon = true; if (run.pending) pendingScreen();
}
/** Three seconds to see where you are. Nothing moves until they are over. */
function countdown(now) { soon = false; screen = 'count'; countEnd = now + 3000; countAt = 0; $('#rsCount').hidden = false; }
function countOn(now) {
  const n = Math.ceil((countEnd - now) / 1000), el = $('#rsCount'); if (n < 1) { el.hidden = true; run.p.hurt = Math.max(run.p.hurt, 1); hide(); fx('ready', .7); return; }
  if (n !== countAt) { countAt = n; el.innerHTML = `<b>${n}</b><span>Get ready</span>`; fx('count', .7, 0); }
}
function stow() { if (run.t > 20) bank(); if (putAway()) { run = null; trail = []; tab = 'home'; lobby(); $('.kp .go')?.focus({ preventScroll: true }); } else { const n = $('#rsStow'); n.hidden = false; n.textContent = 'This run could not be saved here. The storage may be full or turned off.'; } }
const about = h => `${pic(byId(BUTTS, h.butt).icon)} <b>${byId(BUTTS, h.butt).name}</b> <span>${byId(STAGES, h.stage).name}${h.mode ? `, ${{ daily: 'daily run', rush: 'boss rush', endless: 'endless' }[h.mode]}` : ''}</span> <span>${clock(h.t)}, level ${h.level}</span>`;
function askEnd(kind) { wanted = kind; $('#rsHud').hidden = true; show('drop', `<h2>You have a saved run</h2><p class="kp-what">${about(kept.head)}</p><p>Only one run can be saved. Starting a new one ends it for good. You keep everything it earned.</p><div class="rs-row"><button class="go" data-act="carryOn">Continue saved run</button><button data-act="anew">End it and start new</button><button data-act="notNow">Back</button></div>`); scenery.show('more'); }

/** kind: '' normal, 'daily', 'rush', 'endless' (a normal run that never stops to celebrate) or 'test' (nothing is saved). */
function start(kind = '', sure = false) {
  if (kept && kind !== 'test' && !sure) return askEnd(kind); if (kept && kind !== 'test') endKept(); farewell = '';
  fakeWin(''); save.recent = [save.stage, ...save.recent.filter(x => x !== save.stage)].slice(0, 5);
  mode = kind; const marathon = kind === 'endless', test = kind === 'test'; if (marathon || test) kind = ''; const perms = { ...save.perms, trophies: save.secrets.length };
  if (kind === 'daily') { const d = daily(); run = new Run({ small: Math.min(root.clientWidth, root.clientHeight) < 560, butt: d.butt.id, stage: d.stage.id, twist: d.twist, rng: seeded(d.seed), mode: kind }); run.day = d.day; }
  else run = new Run({ butt: save.butt, stage: save.stage, heat: save.heat, perms, shut: shutNow(save), mode: kind, wild: !kind && save.cleared[save.stage] !== undefined, small: Math.min(root.clientWidth, root.clientHeight) < 560 });
  run.began = Date.now(); run.number = save.runs + 1; setOut(save, run); run.marathon = marathon; run.test = test; run.soft = test && places.ui.soft; loot = []; banked = false; statsWas = save.stats; armsWas = structuredClone(save.arms); bestWas = kind === 'rush' ? save.rush : kind === 'daily' ? save.daily.day === run.day ? save.daily.best : 0 : marathon ? save.endless[run.stage.id] || 0 : save.reached[run.stage.id] || 0; paid = counted = 0; fresh = []; met = []; setOff(); const extra = kind || test || marathon || run.home || run.weak; whoosh(run.stage, () => extra && banner(kind === 'daily' ? `${pic(run.stage.icon)} Daily run: ${run.twist.name}. ${describe(run.twist.mods).map(m => m.text).join(', ')}` : kind === 'rush' ? `${pic('skull')} Boss rush` : test ? `${pic('todo')} Test run: nothing is saved` : `${pic(run.stage.icon)} ${run.stage.name}${marathon ? ', endless' : ''}${run.home ? `<br>${pic('door')} Home Turf. ${run.home.why}` : run.weak ? `<br>${pic('hazard')} Careful. ${run.weak.why}` : ''}`, 3200)); drawHud();
}
function banner(text, ms = 2200, kind = '') { if (run?.meal) return; const b = $('#rsBanner'); if (performance.now() < bannerLock && !kind) return; bannerLock = kind ? performance.now() + ms : 0; b.className = kind; b.innerHTML = text; b.hidden = false; bannerUntil = performance.now() + ms; }

let bannerLock = 0;
// ---- Introductions ---------------------------------------------------------
// New enemies get a short splash, bosses a long one. The run waits, and a tap or Space skips it.
/** A boss makes itself heard. */
const voice = (d, kind, force = 1) => { const now = performance.now(), key = 'b' + kind; if (now - (heard[key] || 0) < (kind === 'wind' ? 420 : 80)) return; heard[key] = now; bossSfx(sound, d.id, fileOf(d.id).voice, kind, force); };
let introArt = [], intros = [], introEnd = 0, introFrom = 0, pauseNext = false;
function showIntro(e) {
  introOf = e.e === 'rivals' ? [e.a.id, e.b.id] : [e.def.id]; introNew = introOf.some(id => !save.warned.includes(id) && !warnedNow.has(id)); if (e.e === 'rivals') return showRivals(e);
  const d = e.def, boss = e.e === 'boss', name = d.name, el = $('#rsIntro'), strip = `<div class="ri-strip"><span>${(boss ? (e.monster ? `${clock(monsterAt(run.stage))} /// RUN /// MONSTER /// ` : e.secret ? 'SECRET BOSS /// CLASSIFIED /// ' : e.final ? 'FINAL BOSS /// WARNING /// ' : 'WARNING /// BOSS /// ') : 'NEW ENEMY /// ').repeat(boss ? 14 : 26)}</span></div>`, ail = d.ail && byId(AILMENTS, d.ail);
  screen = 'intro'; introFrom = performance.now(); introEnd = introFrom + (e.monster ? 6200 : e.secret ? 5000 : boss ? 4500 : 2600); dashQueued = false;
  el.className = boss ? e.monster ? 'boss monster' : e.secret ? 'boss secret' : 'boss' : ''; el.style.setProperty('--c', d.color);
  el.innerHTML = `${strip}<div class="ri-mid"><div class="ri-slash"></div><canvas width="560" height="560"></canvas><div class="ri-text"><small>${boss ? (e.monster ? 'The monster of this place' : e.secret ? 'Secret boss' : e.count ? `Boss ${e.count} of ${RUSH_LENGTH}` : e.final ? 'Final boss' : 'Boss') : 'New enemy'}</small><h2 aria-label="${name}">${name.split(' ').map((w, j, all) => { const at = all.slice(0, j).join(' ').length; return `<span>${[...w].map((l, i) => `<i style="animation-delay:${(boss ? 900 : 260) + (at + i) * (boss ? 45 : 24)}ms">${l}</i>`).join('')}</span>`; }).join(' ')}</h2>${boss ? `${fileOf(d.id).sub ? `<p class="ri-sub">${fileOf(d.id).sub}</p>` : ''}<q>${d.quote}</q>${fileOf(d.id).intro ? `<p class="ri-line">${fileOf(d.id).intro}</p>` : ''}${hoard(d)}${e.secret ? `<p class="ri-secret">${pic('eye')} You were not supposed to find this one.</p>` : ''}` : `<p>${AI_TEXT[d.ai]}${ail ? `. Can cause ${pic(ail.icon)} ${ail.name}` : ''}</p>`}</div></div>${strip}${introNew ? '' : '<em>Tap to skip</em>'}`;
  introArt = boss ? [[el.querySelector('canvas'), d]] : []; if (!boss) foePortrait(el.querySelector('canvas'), d); el.hidden = false; if (boss && !e.monster) setTimeout(() => { if (screen === 'intro') voice(d, 'intro', .8); }, 1150); if (e.monster) fx('monster', 1, 0); else if (e.secret) fx('secret', 1, 0); else play(boss ? 'alarm' : 'warn', 1, 0);
}
/** What a boss still has for you, on its introduction. */
function hoard(d) { const p = progress(save, d.id); return run?.test || !p.of ? '' : `<p class="ri-hoard">${pic(p.whole ? 'medal' : 'gift')} ${p.whole ? 'Collection complete' : `Collection ${p.have} of ${p.of}`}${save.bounty === d.id ? ` ${pic('eye')} Bounty` : ''}</p>`; }
function showRivals(e) {
  const el = $('#rsIntro'), strip = `<div class="ri-strip"><span>${'RIVALS /// WARNING /// '.repeat(16)}</span></div>`, side = (d, q, k) => `<div class="rv-side ${k}" style="--c:${d.color}"><canvas width="420" height="420"></canvas><b>${d.name}</b><q>${q}</q></div>`;
  screen = 'intro'; introFrom = performance.now(); introEnd = introFrom + 4600; dashQueued = false; el.className = 'boss rivals';
  el.innerHTML = `${strip}<div class="rv-mid">${side(e.a, e.one, 'l')}<strong>VS</strong>${side(e.b, e.two, 'r')}</div>${strip}${introNew ? '' : '<em>Tap to skip</em>'}`;
  introArt = [...el.querySelectorAll('canvas')].map((c, i) => [c, i ? e.b : e.a]); el.hidden = false; fx('rivals', 1, 0);
}
/** The stage screen shows a boss in the lineup once you have met it. */
const meet = def => { if (!run.test && !save.met.includes(def.id)) { save.met.push(def.id); persist(); } };
/** Everybody gets to introduce themselves once, in full. After that it can be skipped. A test run only remembers until you close the game. */
let introOf = [], introNew = false; const warnedNow = new Set();
function endIntro() { if (introNew) { for (const id of introOf) { warnedNow.add(id); if (!run.test && !save.warned.includes(id)) save.warned.push(id); } introNew = false; if (!run.test) persist(); } screen = ''; $('#rsIntro').hidden = true; last = 0; if (pauseNext) { pauseNext = false; pause(); } }
const WAYS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
function skipIntro() { if (screen === 'intro' && !introNew && performance.now() - introFrom > 350) endIntro(); }
let banishing = false;
/** Gets the other big tabs ready while nothing is happening, a little at a time. */
let warming = 0; const ready = new Set(), idle = f => globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 50);
function warmUp() {
  const lists = []; for (const t of ['stages', 'looks']) if (!ready.has(t)) { ready.add(t); const l = SCREENS[t].warm(), first = l[0]; l[0] = () => tab === t || first(); lists.push(l); } const me = ++warming, next = () => { while (lists.length && !lists[0].length) lists.shift(); return lists[0]?.shift(); };
  const step = () => { if (me !== warming) return; if (!open || run || screen !== 'lobby') { setTimeout(() => idle(step), 1000); return; } const from = performance.now(); while (performance.now() - from < 5) { const job = next(); if (!job) return; job(); } idle(step); }; setTimeout(() => idle(step), 350);
}
/** A drop-down on a menu page does what a row of buttons would. */
function choose(e) { const n = e.target.dataset?.menu; if (!n || screen !== 'lobby') return; SCREENS[tab]?.click({ [n]: e.target.value }, e.target); $(`[data-menu="${n}"]`)?.focus({ preventScroll: true }); }
let pressed = { tab: '', at: 0 };
/** With a mouse a tab opens as the button goes down, not when it comes back up. */
function press(e) { if (e.pointerType !== 'mouse' || e.button || screen !== 'lobby' || cheer.open) return; const b = e.target.closest?.('.hm nav [data-tab]'); if (!b || b.closest('[inert]') || b.dataset.tab === tab) return; e.preventDefault(); pressed = { tab: b.dataset.tab, at: performance.now() }; sound?.unlock(); turn(b.dataset.tab); }
let keyed = false; // was the last thing pressed with a key or a controller?
function click(e) {
  keyed = !e.detail;
  const el = e.target.closest('button') || (screen === 'chest' && e.target.closest('#rsBody') && $('[data-act=take]')); if (!el || !root.contains(el)) return; const d = el.dataset; if (d.act === 'flipBack' || d.act === 'flipNext') { turnLeaf(d.act === 'flipNext' ? 1 : -1, play); return; }
  // Ignore the tail end of frantic tapping when a panel pops up mid-fight.
  if (screen === 'picked') return;
  if (performance.now() < readyAt && ['level', 'deal', 'chest', 'win', 'over', 'buy'].includes(screen)) return;
  sound?.unlock(); if (d.cheer) { cheer.click(d.cheer === 'all'); return; } if (cheer.open) return;
  if (d.pick !== undefined) { if (banishing) { banishing = false; run.banish(+d.pick); pendingScreen(); return; } run.choose(+d.pick); picked(el); return; }
  if (d.hands) { setOpt('hands', d.hands); root.querySelectorAll('[data-hands]').forEach(b => b.setAttribute('aria-checked', b === el)); return; }
  if (d.opt) { setOpt(d.opt, !opts[d.opt]); el.setAttribute('aria-checked', opts[d.opt]); if (d.opt === 'sfx') play('boing', .6, 0); return; }
  if (d.key) { binding = binding === d.key ? '' : d.key; settings(); return; }
  if (d.tab) { if (d.tab === pressed.tab && d.tab === tab && performance.now() - pressed.at < 700) { pressed.tab = ''; return; } turn(d.tab); return; }
  if (d.link) { follow(d.link); return; }
  if (d.dojo) { dojoSet(d.dojo); return; }
  if (screen === 'lobby' && SCREENS[tab]?.click(d, el)) return;
  if (d.heat) { save.heat = Math.max(0, Math.min(MAX_HEAT, save.heat + +d.heat)); persist(); places.refresh(); (root.querySelector(`[data-heat="${d.heat}"]:not(:disabled)`) || root.querySelector('[data-heat]:not(:disabled)'))?.focus({ preventScroll: true }); return; }
  if (d.perm) { offer('perm', d.perm); return; }
  const act = { endMore() { results(true); fx('page', .7); }, endBack() { results(); $('[data-act=endMore]')?.focus({ preventScroll: true }); }, setupDone() { save.mode = places.ui.mode; draft = null; persist(); fx('ready', .8, 0); turn('home'); env.first(); }, hear: () => { const id = run.stage.id; run = null; $('#rsHud').hidden = true; fakeWin(''); trail = []; follow('tape:' + id); }, carryOn, stow, anew: () => start(wanted, true), notNow: () => lobby(), farewell() { farewell = ''; lobby(); }, start: () => start(screen === 'over' ? run.marathon ? 'endless' : run.test ? 'test' : mode : places.kind()), exit, settings() { from = screen; settings(); }, leave, reset() { resetOpts(); settings(); }, fullscreen, close() { keepRun(); persist(); ask('quit'); }, lobby() { if (d.view) { tab = d.view; } run = null; $('#rsHud').hidden = true; fakeWin(''); SCREENS[tab]?.visit(); trail = []; lobby(); }, pause, resume: hide, quit: () => run.dojo ? leaveDojo() : finish(),
    allArms() { save.arms = shutNow(save).length ? allArms() : newArms(); persist(); again(() => {}); },
    allStages() { save.allStages = !save.allStages; if (!stageOpen(STAGES.findIndex(x => x.id === save.stage))) save.stage = 'lab'; persist(); again(() => {}); },
    report() { const k = `${run.number}:${run.began}`; run = null; $('#rsHud').hidden = true; fakeWin(''); trail = []; tab = 'stats'; career.visit(); career.open(k); lobby(); }, shareRun() { const q = save.reports.find(x => x.n === run.number && x.at === run.began); if (q) share('run', q); }, cardClose() { uncard(); }, cardSave() { keepCard('save'); }, cardCopy() { keepCard('copy'); }, cardSend() { keepCard('send'); },
    unlock() { offer('butt', d.buy || save.butt); }, goBack, buy, keep() { shop(); },
    reroll() { run.reroll(); pendingScreen(); }, reshuffle() { run.reshuffle(); pendingScreen(); }, banish() { banishing = !banishing; $('#rsPanel').classList.toggle('banishing', banishing); el.innerHTML = banishing ? 'Pick one to remove' : `${pic('nope')} Banish ${run.banishes}`; },
    skip() { banishing = false; run.skip(); hide(); }, take() { run.close(); hide(); }, endless() { run.continueEndless(); hide(); }, legendOn() { run.close(); hide(); }, skipTo() { start('test'); skipToMonster(run, true); banner('Test run: nothing is saved', 4000, 'super'); drawHud(); }, }[d.act];
  act?.();
}

// ---- Frame -----------------------------------------------------------------
function drawHud() {
  const p = run.p, s = run.s; $('#rsXp').style.width = Math.min(100, run.xp / xpNeeded(run.level) * 100) + '%';
  $('#rsLevel').textContent = 'Lv ' + run.level; $('#rsClock').textContent = run.rush ? `${run.rush.done}/${RUSH_LENGTH}` : clock(run.t); $('#rsKills').innerHTML = `${pic('skull')} ${run.kills}  ${pic('coin')} ${Math.floor(run.coins)}`;
  $('#rsHp').textContent = `${Math.ceil(p.hp)} / ${Math.round(s.hp)}`; $('#rsHpBar').style.width = p.hp / s.hp * 100 + '%';
  const slots = run.weapons.map(w => { const d = byId(WEAPONS, w.id); return `<span class="${w.evo ? 'evo' : ''}">${pic(w.evo ? d.evo.icon : d.icon)}<b>${w.evo ? '<u class="star"></u>' : w.level}</b></span>`; }).join('') + '<br>' + run.passives.map(x => `<span>${pic(byId(PASSIVES, x.id).icon)}<b>${x.level}</b></span>`).join('');
  const el = $('#rsSlots'); if (el.dataset.v !== slots) { el.dataset.v = slots; el.innerHTML = slots; }
  const fx = run.effects.map(e => `<span class="${e.bad ? 'bad' : e.bad === null ? 'event' : ''}">${pic(e.def.icon)} ${e.def.name} ${Math.ceil(e.left)}</span>`).join('') + (run.ot?.def ? `<span class="event">${pic(run.ot.def.icon)} ${run.ot.def.name} ${Math.ceil(run.ot.left)}</span>` : ''); if (fxShown !== fx) $('#rsFx').innerHTML = fxShown = fx;
  const bosses = run.enemies.filter(e => e.boss && !e.dead && !e.mini && !(e.scene && e.monster)).slice(0, 2), names = bosses.map(b => b.def.id + (b.phase || '') + (b.wild?.id || '')).join(), bar = $('#rsBoss'); bar.hidden = !bosses.length;
  if (bar.dataset.v !== names) { bar.dataset.v = names; bar.innerHTML = bosses.map(b => { const f = fileOf(b.def.id), mood = b.phase > 1 ? phaseName(b.def, b.phase, b.alt) : ''; return `<section class="p${b.phase || 1}" style="--c:${b.def.color}"><u>${pic('foe:' + b.def.id)}</u><b class="${b.secret ? 'secret' : ''}">${b.wild ? `<em>${b.wild.name}</em> ${b.def.name.replace(/^The /, '')}` : b.def.name}${save.bounty === b.def.id ? ' ' + pic('eye') : ''}</b><small>${mood || f.sub || ''}</small><div class="${b.secret ? 'secret' : b.monster ? 'monster' : 'own'}"><i></i></div></section>`; }).join(''); }
  bosses.forEach((b, i) => { bar.querySelectorAll('div>i')[i].style.width = Math.max(0, b.hp / b.max * 100) + '%'; });
  const sup = $('#rsSuper'), open = run.level >= SUPER_LEVEL; sup.style.setProperty('--ch', run.sup ? 0 : open ? run.charge : 0); sup.className = superReady(run) ? 'ready' : open ? '' : 'shut'; const word = open ? 'Super' : `Lv ${SUPER_LEVEL}`; if (sup.dataset.v !== run.butt.id + word) { sup.dataset.v = run.butt.id + word; sup.innerHTML = `${pic(run.butt.sup.icon)}<span>${word}</span>`; }
  const j = run.job, tag = $('#rsJob'), say = j ? `${pic(j.def.icon)} ${j.def.name} ${j.def.id === 'guard' ? '' : j.def.id === 'clean' ? '' : `${Math.min(j.n, Math.floor(j.have))}/${j.n}`} <u>${Math.ceil(j.def.id === 'clean' ? j.n - j.have : j.left)}s</u>` : ''; if (tag.dataset.v !== say) { tag.dataset.v = say; tag.innerHTML = say; tag.hidden = !say; }
  favorButton(); followGoals();
  const dash = $('#rsDash'); dash.style.setProperty('--cd', p.dashCd / (2.6 * s.dash)); dash.classList.toggle('off', p.dashCd > 0 || run.has('nodash'));
}
/** The goals you follow, in a corner, and a short note when one is done. Whatever you did in the run stays done, even if you spoil it later. */
let toastAt = 0, goalsAt = 0, toasts = [];
function followGoals() {
  const el = $('#rsGoals'), now = performance.now(), box = $('#rsToast'); if (run.dojo || run.test) { el.hidden = box.hidden = true; toasts = []; return; }
  if (now > goalsAt) {
    goalsAt = now + 1000; arm_(); const mine = save.tracked.map(id => byId(GOALS, id)).filter(Boolean); run.earned ||= new Set(); run.half ||= new Set(); let then = save; if (mine.some(g => g.have && !save.goals.includes(g.id))) then = { ...save, stats: withRun(statsWas, run), kills: save.kills + run.kills - counted, runs: save.runs + (banked ? 0 : 1) };
    for (const g of GOALS) { if (save.goals.includes(g.id) || run.earned.has(g.id)) continue; if (g.have ? mine.includes(g) && g.have(then) >= g.of : reached(g, run, save)) { run.earned.add(g.id); toasts.push([goalPin(g, true), 'Achievement unlocked', g.name, 1]); } }
    for (const g of mine) { if (run.earned.has(g.id)) continue; const [a, b, u] = live(g, run, then); if (b > 3 && a / b >= .5 && !run.half.has(g.id)) { run.half.add(g.id); if ((g.have ? g.have(save) : 0) / b < .5) toasts.push(['pin', 'Halfway there', g.name]); } }
    const html = opts.goalHud ? mine.filter(g => !save.goals.includes(g.id) || run.earned.has(g.id)).map(g => { const [a, b, u] = run.earned.has(g.id) ? [1, 1] : live(g, run, then), say = n => u === 'time' ? clock(n) : num(Math.floor(n)); return `<span class="${a >= b ? 'ok' : ''}">${pic(a >= b ? 'check' : g.icon || 'pin')}<b>${g.name}</b>${b > 1 ? `<small>${say(a)}/${say(b)}</small><i style="width:${Math.min(100, a / b * 100)}%"></i>` : ''}</span>`; }).join('') : ''; if (el.dataset.v !== html) { el.dataset.v = html; el.innerHTML = html; } el.hidden = !html;
  }
  if (toasts.length && now > toastAt) { const [icon, what, name, big] = toasts.shift(); toastAt = now + 3400; box.className = big ? 'big' : ''; box.innerHTML = `${pic(icon)}<span><small>${what}</small><b>${name}</b></span>`; box.hidden = false; fx(big ? 'jobdone' : 'ready', .6, 0); } else if (!box.hidden && now > toastAt) box.hidden = true;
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
  if (pad.buttons.some(b => b.pressed) || Math.hypot(ax, ay) > .5) { padUsed = true; root.classList.add('nav'); if (screen && !['intro', 'count', 'splash'].includes(screen) && !$('#rsBody').contains(document.activeElement)) home()?.focus({ preventScroll: true }); }
  if (hit(0)) { sound?.unlock(); if (screen === 'intro') skipIntro(); else if (screen === 'splash') skipSplash(); else if (!screen) dashQueued = true; else if (document.activeElement?.matches?.('#rsBody *')) document.activeElement.click(); }
  if (!screen) { if (hit(2) || hit(1)) superQueued = true; } else if (hit(1)) back();
  if (hit(4)) turnTab(-1); if (hit(5)) turnTab(1);
  if (hit(9)) { if (screen === 'pause') hide(); else if (screen === 'settings') leave(); else pause(); }
  // Hold a direction to keep going.
  const on = i => pad.buttons[i]?.pressed, way = on(12) || ay < -.6 ? 'up' : on(13) || ay > .6 ? 'down' : on(14) || ax < -.6 ? 'left' : on(15) || ax > .6 ? 'right' : '';
  if (way !== held) { held = way; heldAt = now + 260; if (way && screen && !['count', 'splash'].includes(screen)) steer(...WAYS[way]); } else if (way && screen && !['count', 'splash'].includes(screen) && now > heldAt + 110) { heldAt = now; steer(...WAYS[way]); }
  if (screen && Math.abs(ry) > .25) scrollBy(ry * 14);
  padWas = pad.buttons.map(b => b.pressed);
}
/** A boss is down: its drops go into the wardrobe at once. */
function spoils(e) {
  const f = fileOf(e.def.id), how = e.how || {}, dare = DARES[f.dare], got = award(save, e.def.id, { time: how.time, clean: !!e.spotless, twice: how.wild === 'golden', sure: how.wild === 'shiny', rare: ['golden', 'shiny'].includes(how.wild), dare: !!dare && !!how.fight && dare.ok(run, how.fight), darePay: DARE_PAY }); persist();
  const p = progress(save, e.def.id), line = [got.items.length ? `${pic('gift')} ${got.items.map(itemName).join(' and ')} (${p.have} of ${p.of})` : '', got.whole ? `Collection complete! ${itemName(got.whole)}` : '', got.dare ? `Secret challenge done: ${dare.name}` : '', got.coins ? `${pic('coin')} +${got.coins}` : ''].filter(Boolean).join('. '); loot.push(...got.items, ...(got.whole ? [got.whole] : [])); if (line) spoil = { line, at: performance.now() + (e.monster ? 4200 : 2900), rich: got.items.length > 0 };
}
let spoil = null;
/** Hidden butts that this run has brought to light. */
function reveal(list) { for (const b of list) { met.push(b); fx('secretdown', 1, 0); music.jingle('win'); banner(`${pic(b.icon)} Secret butt found: ${b.name}!`, 4600, 'super'); } if (list.length) persist(); }
let met = [];
function events() {
  if (run.events.some(e => ['evolve', 'take', 'bossdown', 'vinny'].includes(e.e)) || run.pending?.results) { const n = save.clues.length; reveal(discover(save, run, run.events)); if (save.clues.length > n) persist(); }
  tapes();
  for (const e of run.events) {
    view.event(e, run);
    if (e.e === 'kill') play('wet', .22, 130); if (e.e === 'ouch') { if (e.by === 'lava') fx('sizzle', .9, 0); else play('slap', .8); buzz(90); } if (e.e === 'floor' && !e.free && e.kind !== 'lava') fx(['mud', 'syrup'].includes(e.kind) ? 'squelch' : 'slide', .6, 0); if (e.e === 'level') play('win', .5, 400); if (e.e === 'dash') play('wet', .8); if (e.e === 'clap') play('slap', .5, 300);
    if (e.e === 'take' && e.kind === 'gem') play('boing', .12, 110); if (e.e === 'take' && e.kind === 'lostduck') fx('quack', 1, 0); else if (e.e === 'take' && e.kind !== 'gem') play('boing', .6);
    if (e.e === 'clink') fx('clink', .8);
    if (e.e === 'super') { fx(e.id, 1, 0); banner(`${pic(e.def.icon)} ${e.def.name}!`, 1500, 'super'); }
    if (e.e === 'superopen' && !run.dojo) { fx('open'); banner(`${pic(e.def.icon)} Super unlocked: ${e.def.name}. ${matchMedia('(pointer:coarse)').matches ? 'Tap the big button' : padUsed ? 'Press B or X' : `Press ${keyName(keyFor('super'))}`}`, 4500, 'super'); } if (e.e === 'superready') fx('ready', .8);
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
    if (e.e === 'spar') { const el = $('#rsClean'); if (el) el.textContent = `${e.clean} of ${e.n} dodged`; if (!e.hit) fx('jobdone', .4); } if (['boost', 'ail', 'event', 'combo'].includes(e.e) && !run.test && e.def?.id) (run.metAll ||= new Set()).add(`${e.e}:${e.def.id}`);
    if (e.e === 'boost') banner(`${pic(e.def.icon)} ${e.def.name}: ${effectLines(e.def).map(m => m.text).join(', ')}`); if (e.e === 'ail') banner(`${pic(e.def.icon)} ${e.def.name}: ${effectLines(e.def).map(m => m.text).join(', ')}`); if (e.e === 'reserve') banner(`${pic('suitcase')} Emergency Reserve. Eat something`, 2600); if (e.e === 'revive') banner('Back from the bowl!', 2600);
  }
  run.events.length = 0; const fake = $('#rsFake'); if (!fake.hidden && !run.monster?.fake && !fake.classList.contains('rip')) fakeWin('');
}
/** Tell the band what is going on. */
function conduct() {
  if (!music) return; if (dump.busy) { if (!run && screen === 'lobby' && tab === 'dump') return; dump.quit(); }
  if (!run) { const m = menuMix(save); if (m) perform(music, m); else { music.parts = null; music.play('menu'); music.star(null); music.set('calm', false); } music.hush(0); return; } music.parts = null; music.play(run.stage.id);
  const boss = run.enemies.filter(e => e.boss && !e.mini && !e.dead), p = run.p; let near = 0; for (const e of run.enemies) if (Math.abs(e.x - p.x) < 260 && Math.abs(e.y - p.y) < 260) near++;
  crowd += ((near > 34 || run.t < hordeUntil || run.sup ? 1 : 0) - crowd) * .03;
  const lead = boss.find(e => !e.monster && !e.secret); music.star(lead ? { ...starFor(lead.def.id), phase: lead.phase || 1 } : null);
  music.set(run.over ? 'calm' : boss.some(e => e.monster) ? 'monster' : boss.some(e => e.secret) ? 'secret' : boss.length ? 'boss' : crowd > .5 ? 'fight' : 'calm', !run.over && p.hp < run.s.hp * (music.danger ? HEALED : LOW));
  music.hush(screen === 'intro' ? 2 : screen && !['burst', 'picked', 'splash'].includes(screen) ? 1 : 0);
}
/** Remember how far into this fight you have been. */
const note = (def, phase) => { if (run.test || !(phase > (save.seen[def.id] || 1))) return; save.seen[def.id] = Math.min(4, phase); persist(); };
const HITS = { wet: ['squelch', .5], fire: ['sizzle', .5], shard: ['shatter', .35], solid: ['stomp', .45], brick: ['stomp', .45], teeth: ['stomp', .4] };
/** Number Three's victory screen. It is not yours yet. */
function fakeWin(state, def) { const b = $('#rsFake'); if (!state) { b.hidden = true; b.className = ''; b.innerHTML = ''; return; } if (state === 'rip') { b.className = 'rip'; return; }
  const half = side => `<div class="half ${side}"><div><h2>You did it!</h2>${pic('foe:' + def.id)}<p>${def.name} is down.</p><b>${clock(run.t)}</b><span>${pic('coin')} ${Math.floor(run.coins)}</span></div></div>`; b.innerHTML = `${half('left')}${half('right')}<svg viewBox="-60 -60 120 120">${[-1, 1].map(s => `<g class="${s < 0 ? 'gl' : 'gr'}"><g>${[-36, -13, 10, 33].map(y => `<path d="M0 ${y - 7}Q${s * 24} ${y - 11} ${s * 31} ${y + 4}Q${s * 16} ${y + 1} 0 ${y + 8}Z"/>`).join('')}</g></g>`).join('')}</svg>`; b.className = ''; b.hidden = false; }
let drewAt = 0, pace = 16; // menus: when they were last drawn, and the usual time between two drawings
function frame(now) {
  if (!open) return; requestAnimationFrame(frame); cheer.frame(now); gamepad(); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (screen === 'lobby' && now - drewAt > 14) { const gap = Math.min(100, now - drewAt); pace += (gap - pace) * .06; drewAt = now; SCREENS[tab]?.frame(now, Math.min(.05, gap / 1000)); } if (!run && ['lobby', 'settings'].includes(screen) && !calm.matches) scenery.frame(now / 1000); conduct(); if (!run) return;
  if (pauseNext && !screen) { pauseNext = false; pause(); }
  if (soon && !screen) countdown(now); if (screen === 'count') countOn(now); if (screen === 'splash') { if (now > splashEnd) raise(); else opener.frame(now); }
  if (!screen) {
    const move = input(); if (run.spar?.auto && run.spar.way) { move.x = run.spar.way.x; move.y = run.spar.way.y; } let left = dt * opts.speed / 100; while (left > 1e-4 && !run.pending && !run.over) { const step = Math.min(1 / 60, left); if (run.dojo) keep(run, step); run.update(step, move); if (run.dojo) keep(run, 0); move.dash = move.super = false; left -= step; }
    events(); hud += dt; if (hud > .1) { hud = 0; drawHud(); }
    if (run.over) { drawHud(); play('impact'); finish(); } else if (run.pending) { drawHud(); banishing = false; if (run.pending.type === 'level' && !calm.matches && now - closedAt > 300) burst(now); else pendingScreen(); if (now - keptAt > 12000) putAway(); }
    else if (now - keptAt > 30000) putAway();
  }
  if (screen === 'burst' && now > burstEnd) pendingScreen(); if (['level', 'win', 'over'].includes(screen)) filming(now);
  if (screen === 'picked' && now > closeAt) { closedAt = now; hide(); }
  if (spoil && now > spoil.at && !screen) { if (spoil.rich) fx('drop', 1, 0); banner(spoil.line, 4200, 'super'); spoil = null; }
  if (now > bannerUntil) $('#rsBanner').hidden = true;
  if (screen === 'intro') for (const [c, d] of introArt) bossPreview(c, d, (now - introFrom) / 1000 + (calm.matches ? 0 : 2), { calm: calm.matches });
  if (screen === 'intro' && now > introEnd) endIntro();
  if (!screen && !run.pending && !run.over && intros.length) showIntro(intros.shift());
  if (screen !== 'lobby' && !(screen === 'splash' && primed)) { view.draw(run, screen ? 0 : dt); primed = true; } // one picture of the run is enough to wait behind the title card
}

// ---- Setup -----------------------------------------------------------------
function build() {
  root = document.createElement('section'); root.id = 'run'; root.setAttribute('aria-label', 'Butt Survivors');
  root.innerHTML = `<canvas id="rsCanvas"></canvas><div id="rsHud" hidden><div class="rs-xp"><i id="rsXp"></i></div><div class="rs-bar"><b id="rsLevel"></b><div class="rs-hp"><i id="rsHpBar"></i><span id="rsHp"></span></div><strong id="rsClock"></strong><span id="rsKills"></span><button data-act="pause" aria-label="Pause"><span class="rs-bars"></span></button></div><div id="rsSlots"></div><div id="rsFx"></div><div id="rsJob" hidden></div><div id="rsGoals" hidden></div><div id="rsToast" role="status" hidden></div><div id="rsBoss" hidden></div><div id="rsWhoosh" role="status" hidden></div><button id="rsFavor" class="shut" hidden></button><button id="rsSuper" aria-label="Super ability"></button><button id="rsDash" aria-label="Fart dash">${pic('gas')}<span>Dash</span></button></div><div id="rsStick" hidden><i></i></div><div id="rsBanner" role="status" hidden></div><div id="rsFake" hidden aria-hidden="true"></div><div id="rsDojo" role="toolbar" aria-label="Practice" hidden></div><div id="rsBurst" hidden></div><div id="rsCount" role="status" hidden></div><div id="rsIntro" role="alert" hidden></div><div id="rsPanel" role="dialog" aria-modal="true" tabindex="-1" hidden><div id="rsBody"></div></div>`;
  document.body.append(root); scenery = backdrop($('#rsPanel')); places.ui.mode = save.mode; env.dressUp(); view = new RunView($('#rsCanvas')); root.addEventListener('change', choose); root.addEventListener('click', click); root.addEventListener('pointerdown', press); cheer.build(root);
  new ResizeObserver(() => { tighten(); if (!open) return; view.size(); if (run) run.viewR = sight(); clearTimeout(resized); resized = setTimeout(() => { if (open && screen === 'lobby' && document.activeElement?.tagName !== 'INPUT') again(() => {}); else if (open) neat(root, play); }, 120); }).observe(root);
  tidying.observe($('#rsBody'), { childList: true, subtree: true }); $('#rsBody').addEventListener('toggle', () => neat(root, play), true); $('#rsBody').addEventListener('change', e => { if (e.target.isConnected && e.target.tagName === 'SELECT') trim(e.target); });
  $('#rsIntro').addEventListener('pointerdown', skipIntro);
  const cv = $('#rsCanvas'), pad = $('#rsStick');
  cv.addEventListener('pointerdown', e => { skipSplash(); if ((screen && !['count', 'splash'].includes(screen)) || stick.id !== null) return; stick.id = e.pointerId; cv.setPointerCapture(e.pointerId); const r = root.getBoundingClientRect(); stick.ox = e.clientX; stick.oy = e.clientY; pad.hidden = false; pad.style.left = e.clientX - r.left + 'px'; pad.style.top = e.clientY - r.top + 'px'; pad.firstChild.style.transform = ''; e.preventDefault(); });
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
    if (screen === 'intro') { if (['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); if (!e.repeat) introNew && e.code === 'Escape' ? pause() : skipIntro(); } else if (WAYS[act]) keys.add(act); return; }
    if (screen === 'splash') { e.preventDefault(); if (WAYS[act]) keys.add(act); if (!e.repeat) { if (act === 'pause' || e.code === 'Escape') pause(); else skipSplash(); } return; }
    if (screen === 'count') { e.preventDefault(); if (WAYS[act]) keys.add(act); else if (!e.repeat && (act === 'pause' || e.code === 'Escape')) pause(); return; }
    if (!screen) { if (WAYS[act]) keys.add(act); else if (act && !e.repeat) { if (act === 'dash') dashQueued = true; if (act === 'super') superQueued = true; if (act === 'favor') { keys.add('favor'); favorQueued = true; } if (act === 'pause') pause(); } if (act || e.code === 'Space') e.preventDefault(); return; }
    // Whatever was being mashed in the fight must not press a button that just appeared.
    if (e.repeat && ['Space', 'Enter'].includes(e.code)) { e.preventDefault(); return; }
    if (e.code === 'Tab' || screen && ['Enter', 'Space'].includes(e.code) && !e.target.matches?.('input')) root.classList.add('nav');
    const arrow = e.code.startsWith('Arrow') && e.code.slice(5).toLowerCase(), typing = document.activeElement?.matches?.('input[type=text]'), field = typing ? ['left', 'right'].includes(arrow) : document.activeElement?.matches?.('select,input[type=range]') && (arrow === 'left' || arrow === 'right' || document.activeElement.tagName === 'SELECT');
    if (arrow && !field) { e.preventDefault(); steer(...WAYS[arrow]); return; }
    if (typing && e.code !== 'Escape') { if (e.code === 'Enter') document.activeElement.blur(); return; }
    if (['PageDown', 'PageUp', 'Home', 'End'].includes(e.code) && screen === 'lobby' && !document.activeElement?.matches?.('select,input[type=range]')) { e.preventDefault(); const d = { PageDown: 1, PageUp: -1, Home: -999, End: 999 }[e.code], b = root.querySelector(`[data-act=${d > 0 ? 'pageNext' : 'pageBack'}]:not(:disabled)`); if (!turnLeaf(d, play) && Math.abs(d) === 1) b?.click(); return; }
    if (/^[1-4]$/.test(e.key)) root.querySelector(`button[data-pick="${e.key - 1}"]`)?.click();
    else if (!e.repeat && (e.code === 'Escape' || (act === 'pause' && screen === 'pause'))) back();
  }, true);
  addEventListener('keyup', e => { down.delete(e.code); const act = actionOf(e.code); if (![...down].some(c => actionOf(c) === act)) keys.delete(act); if (open) e.stopImmediatePropagation(); }, true);
  addEventListener('blur', () => { keys.clear(); down.clear(); if (open && screen === 'intro') pauseNext = true; else if (open) pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && open) { keepRun(); if (screen === 'intro') pauseNext = true; else pause(); } });
  addEventListener('pagehide', keepRun);
  root.addEventListener('pointerdown', () => { root.classList.remove('nav'); padUsed = false; }, true);
  root.addEventListener('input', e => { const id = e.target.dataset.set; if (!id) return; setOpt(id, +e.target.value); e.target.closest('label').querySelector('output').textContent = opts[id] + '%'; if (id === 'sfxVol') play('boing', .6, 150); });
  root.addEventListener('focusin', e => { if (screen === 'lobby' && root.classList.contains('nav')) SCREENS[tab]?.focus?.(e.target); });
  addEventListener('gamepaddisconnected', () => { if (open && padUsed) pause(); });
}
function exit() { dump.quit(); music?.stop(); open = false; run = null; root.hidden = true; const under = document.querySelector('main'); if (under) under.inert = false; onExit?.(); }
// A phone may close the game at any time after it leaves the screen, without another word.
function keepRun() { if (!open || !run || run.over || run.ended) return; if (run.t > 20) bank(); putAway(); }
export function openRun(from) { sound = from.sound; onExit = from.onExit; if (!root) build(); music ??= new Music(sound); music.on = opts.music; comfort(opts); const under = document.querySelector('main'); if (under) under.inert = true; open = true; root.hidden = false; run = null; $('#rsHud').hidden = true; $('#rsBanner').hidden = true; view.size(); findKept(); tab = 'home'; trail = []; places.visit(); lobby(); warmUp(); last = 0; requestAnimationFrame(frame); }
