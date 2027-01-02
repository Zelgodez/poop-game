// Every run opens on a few seconds of walking: no introductions, no enemies and no fight until then.
import assert from 'node:assert/strict';
import { Run, CALM } from '../dist/run-sim.mjs';
import { STAGES } from '../dist/run-data.mjs';
assert(CALM >= 3);
for (const s of STAGES) for (const mode of ['', 'rush']) {
  const r = new Run({ butt: 'classic', stage: s.id, mode }); if (r.meal) continue; r.queue = []; r.pending = null; let first = 0;
  for (let i = 0; i < 60 * 14 && !first; i++) { r.queue = []; r.pending = null; r.update(1 / 60, { x: 1, y: 0 }); if (r.events.some(e => ['meet', 'boss', 'rivals'].includes(e.e)) || r.enemies.length) first = r.t; r.events.length = 0; }
  assert(first >= CALM, `${s.id} ${mode}: quiet until ${CALM}, not ${first}`); assert(first < CALM + 2, `${s.id} ${mode}: and then it begins`);
}
console.log('Calm start checks passed.');

// No colored stripes down the side of cards, ever again.
{ const { readFileSync } = await import('node:fs'); for (const f of ['run.css', 'menus.css', 'style.css']) if (/border-(left|right|inline-start)\s*:|border-width:0 0 0 \d/.test(readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8'))) throw Error(`${f} has a side stripe`); }

// Everything that looks like a picture is drawn by us: no emoji, and no stars, notes or arrows borrowed from a font either.
{ const { readFileSync, readdirSync } = await import('node:fs'), at = new URL('../dist/', import.meta.url);
  for (const f of readdirSync(at).filter(f => /\.(mjs|js|css|html)$/.test(f))) { const m = /[\u2190-\u21ff\u2300-\u23ff\u2460-\u27bf\u2900-\u2bff\u266a\ufe0f]|\p{Extended_Pictographic}/u.exec(readFileSync(new URL(f, at), 'utf8')); if (m) throw Error(`${f} has the symbol ${m[0]}`); } }
// One thing scrolls on a page, and it is the page: nothing in a menu gets a box with a scrollbar of its own.
{ const { readFileSync } = await import('node:fs'), css = ['run.css', 'menus.css'].map(f => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8')).join('');
  for (const [, who, what] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (/overflow-y:(auto|scroll)/.test(what) && /max-height:\d+px/.test(what)) throw Error(`${who.trim()} scrolls inside the page`); }
console.log('Drawn art and single scroll checks passed.');
