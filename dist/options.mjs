// Settings shared by the sandbox and Butt Survivors, in every version of the game.
import { KEYS, loadSave, storeSave } from './platform.mjs';
export const DEFAULTS = {
  mute: false, sfx: true, sfxVol: 65, music: true, musicVol: 65,
  shake: true, flashes: true, calm: false, text: 100,
  speed: 100, hurt: 100, autoSuper: false, buzz: true, intros: true, goalHud: true, hands: 'right', keys: {},
};
/** Where the Dash and Super buttons sit. */
export const HANDS = [['right', 'Both on the right'], ['left', 'Both on the left'], ['dashleft', 'Dash left, Super right'], ['superleft', 'Super left, Dash right']];
const LIMITS = { sfxVol: [0, 100], musicVol: [0, 100], text: [100, 140], speed: [50, 100], hurt: [25, 100] };
/** Keep only settings we know, of the right kind and in range. */
export function tidy(raw) {
  const o = { ...DEFAULTS, keys: {} };
  for (const k in DEFAULTS) if (raw && typeof raw[k] === typeof DEFAULTS[k]) o[k] = raw[k];
  for (const [k, [a, b]] of Object.entries(LIMITS)) o[k] = Number.isFinite(o[k]) ? Math.max(a, Math.min(b, o[k])) : DEFAULTS[k];
  if (!HANDS.some(([id]) => id === o.hands)) o.hands = DEFAULTS.hands;
  o.keys = {}; for (const a of ACTIONS) if (typeof raw?.keys?.[a.id] === 'string') o.keys[a.id] = raw.keys[a.id];
  return o;
}
// ---- Keys -------------------------------------------------------------------
// Each action has one key that can be changed, and a spare that always works unless it was given to something else.
export const ACTIONS = [
  { id: 'up', name: 'Move up', key: 'KeyW', spare: ['ArrowUp'] }, { id: 'left', name: 'Move left', key: 'KeyA', spare: ['ArrowLeft'] },
  { id: 'down', name: 'Move down', key: 'KeyS', spare: ['ArrowDown'] }, { id: 'right', name: 'Move right', key: 'KeyD', spare: ['ArrowRight'] },
  { id: 'dash', name: 'Dash', key: 'Space', spare: ['ShiftLeft'] }, { id: 'super', name: 'Super', key: 'KeyE', spare: ['KeyQ'] },
  { id: 'pause', name: 'Pause', key: 'KeyP', spare: ['Escape'] }, { id: 'favor', name: 'Roulette wheel (Commodus)', key: 'KeyF', spare: [] },
];
export const keyFor = (id, keys = opts.keys) => keys[id] || ACTIONS.find(a => a.id === id).key;
export const actionOf = (code, keys = opts.keys) => (ACTIONS.find(a => keyFor(a.id, keys) === code) || ACTIONS.find(a => a.spare.includes(code)))?.id;
/** Give an action a key. If another action had it, the two swap, so nothing is ever left without one. */
export function bind(id, code, keys = opts.keys) {
  if (!code || ['Escape', 'Tab', 'Enter', 'F11', 'MetaLeft', 'MetaRight'].includes(code)) return keys;
  const other = ACTIONS.find(a => a.id !== id && keyFor(a.id, keys) === code), next = { ...keys, [id]: code }; if (other) next[other.id] = keyFor(id, keys); return next;
}
let layout = null; try { globalThis.navigator?.keyboard?.getLayoutMap?.().then(m => { layout = m; }, () => {}); } catch {}
/** What is printed on the key, on this keyboard where the browser can tell. */
export const keyName = code => (code.startsWith('Key') || code.startsWith('Digit')) ? (layout?.get(code) || code.slice(-1)).toUpperCase() : code.replace(/^Arrow(.*)/, '$1 arrow').replace(/^(Shift|Control|Alt)(Left|Right)$/, (_, k, s) => `${s} ${k}`).replace(/^Numpad/, 'Numpad ');

// ---- The settings themselves ------------------------------------------------
const KEY = KEYS[2], old = loadSave(KEY);
// The first time, carry over what was set before this file existed.
const before = () => { const run = loadSave(KEYS[0]), box = loadSave(KEYS[1])?.settings, v = Number.isFinite(box?.volume) ? Math.round(box.volume * 100) : 65; return { music: run?.music, intros: run?.intros, shake: box?.shake, sfxVol: v, musicVol: v }; };
export const opts = tidy(old || before());
const heard = new Set();
export const onOpts = fn => { heard.add(fn); fn(opts); };
export function setOpt(k, v) { Object.assign(opts, tidy({ ...opts, [k]: v })); storeSave(KEY, opts); for (const fn of heard) fn(opts); }
export function resetOpts() { Object.assign(opts, tidy({})); storeSave(KEY, opts); for (const fn of heard) fn(opts); }
