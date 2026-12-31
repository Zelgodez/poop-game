// The one place where the game meets whatever it is running in: a browser, Steam, an iPhone or an Android phone.
//
// In a browser there is nothing to set up. A store version sets `globalThis.ButtHost` before the game loads:
//   kind             'steam', 'ios' or 'android'
//   load(key)        resolves to the text saved under that key, or null
//   save(key, text)  resolves once it is safely stored
//   achieve(id)      optional; anything else the store can do is a function here too
// The rest of the game never asks which store it is in. It asks can('something') and calls ask('something').
const host = globalThis.ButtHost && typeof globalThis.ButtHost === 'object' ? globalThis.ButtHost : null;
export const platform = Object.freeze({ kind: host?.kind || 'web', store: !!host });
export const can = what => typeof host?.[what] === 'function';
/** Ask the store version to do something. Never throws; resolves to undefined where it cannot be done. */
export async function ask(what, ...args) { try { return can(what) ? await host[what](...args) : undefined; } catch { return undefined; } }

// ---- Saves ----------------------------------------------------------------
// Every save is counted in `_n`. Up to three copies exist: the browser's, the browser's backup from the start of the
// session, and the store's own file. Whichever readable copy has been saved most often is the one that counts, so a
// phone clearing its browser storage, or a half-written file, costs nothing. Clocks are not trusted for this.
export const KEYS = ['butt-survivors-v1', 'butt-simulator-flight-v3', 'butt-options-v1', 'butt-run-v1'];
export const RUN = KEYS[3]; // a run that was put away, apart from everything else so that it can never harm it
const BACKUP = '.backup', BROKEN = '.broken';
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, text) => { try { localStorage.setItem(key, text); return true; } catch { return false; } };
const drop = key => { try { localStorage.removeItem(key); } catch {} };
const parse = text => { try { const x = JSON.parse(text); return x && typeof x === 'object' && !Array.isArray(x) ? x : null; } catch { return null; } };
const count = x => Number.isFinite(x?._n) ? x._n : 0;
/** The best of several texts: the readable one saved most often; the earlier one if they are level. */
export const newest = texts => texts.map(parse).filter(Boolean).reduce((a, b) => !a || count(b) > count(a) ? b : a, null);

const loaded = new Map(), saves = new Map(), lines = new Map();
// If the store's copy cannot be read, or not in time, the game still starts from the browser's copy, but nothing is
// written to the store this session: a fresh start must never replace progress we failed to read.
const readable = new Set();
const fetchSave = key => Promise.race([Promise.resolve().then(() => host.load(key)), new Promise((_, late) => setTimeout(late, 4000))]);
if (can('load')) await Promise.all(KEYS.map(async key => { try { const text = await fetchSave(key); if (typeof text === 'string') loaded.set(key, text); readable.add(key); } catch {} }));

export function loadSave(key) {
  const own = read(key), best = newest([own, loaded.get(key), read(key + BACKUP)]);
  if (own && !parse(own)) write(key + BROKEN, own); // Kept, in case it can be rescued by hand.
  saves.set(key, count(best)); if (!best) return null;
  const { _n, ...save } = best; write(key + BACKUP, JSON.stringify(best)); return save;
}
/** True if at least the browser or the store will have it. */
export function storeSave(key, save) {
  const n = (saves.get(key) || 0) + 1, text = JSON.stringify({ ...save, _n: n }); saves.set(key, n); return send(key, text, write(key, text));
}
/** Every readable copy of the run that was put away, newest first. An empty one means it is over, whatever older copies say. */
export function loadRuns() {
  const all = [read(RUN), loaded.get(RUN), read(RUN + BACKUP)].map(parse).filter(Boolean).sort((a, b) => count(b) - count(a)); saves.set(RUN, count(all[0]));
  const end = all.findIndex(x => !x.id); return (end < 0 ? all : all.slice(0, end)).filter((x, i, l) => !i || count(x) !== count(l[i - 1]));
}
/** Puts a run away and keeps the copy before it. Without a run: there is none any more. */
export function storeRun(run) {
  const n = (saves.get(RUN) || 0) + 1, text = JSON.stringify({ ...run, _n: n }), was = read(RUN); saves.set(RUN, n);
  if (!run) drop(RUN + BACKUP); else if (parse(was)) write(RUN + BACKUP, was);
  let kept = write(RUN, text); if (!kept) { drop(RUN + BACKUP); kept = write(RUN, text); } // a full browser has room for one copy, perhaps
  return send(RUN, text, kept);
}
function send(key, text, kept) {
  if (!can('save') || !readable.has(key)) return kept;
  // One write at a time per save, and only the latest one waits.
  const line = lines.get(key) || { busy: false, next: null }; lines.set(key, line); line.next = text;
  if (!line.busy) { line.busy = true; (async () => { while (line.next !== null) { const t = line.next; line.next = null; await ask('save', key, t); } line.busy = false; })(); }
  return true;
}
