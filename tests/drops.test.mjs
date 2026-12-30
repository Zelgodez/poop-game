// What bosses drop: the promises made to the player, for every boss, plus the pages that show it.
import assert from 'node:assert/strict';
import { OUTFITS } from '../dist/run-lore.mjs';
import { LOOKS } from '../dist/run-looks.mjs';
import { DARES, DARE_PAY, fileOf } from '../dist/run-dossier.mjs';
import { award, collection, glowOf, progress, loadTrophies, loadBounty, BOUNTY_PAY, WHOLE_PAY, SPARE_PAY } from '../dist/run-drops.mjs';
import { EVERY, shelf, page, itemName, homes } from '../dist/run-crapendium.mjs';
const fresh = (x = {}) => ({ coins: 0, outfits: [], worn: [], trophies: {}, bounty: '', secrets: [], monsters: [], stats: { butts: {} }, ...x });
const never = { rng: () => .999 }, always = { rng: () => 0 };

const bosses = EVERY.filter(d => collection(d.id).length); assert.ok(bosses.length >= 100, `${bosses.length} bosses drop things`); assert.deepEqual(EVERY.filter(d => !collection(d.id).length).map(d => d.id), []);
for (const d of bosses) {
  const all = collection(d.id); assert.ok(all.length >= (d.monster || d.stage ? 3 : 5), `${d.id} drops ${all.length}`); assert.ok(glowOf(d.id), `${d.id} has a glow`); assert.ok(new Set(all.map(o => o.slot)).size >= (all.length > 3 ? 3 : 2), `${d.id} covers several places`);
  // Bad luck all the way: one, two, then a promise every third win, until everything is there.
  const s = fresh(), got = []; for (let i = 0; i < 40 && !progress(s, d.id).whole; i++) got.push(award(s, d.id, never).items.length); assert.equal(got[0], 1); assert.equal(got[1], 1); assert.ok(!got.join('').includes('000'), `${d.id}: ${got}`); assert.ok(progress(s, d.id).whole);
  assert.equal(s.outfits[0], all[0].id, `${d.id} gives its signature first`); assert.equal(new Set(s.outfits).size, s.outfits.length); assert.ok(s.outfits.includes(glowOf(d.id).id)); assert.equal(s.coins, WHOLE_PAY);
  const more = award(s, d.id, never); assert.equal(more.items.length, 0); assert.equal(more.coins, SPARE_PAY);
}
{ // Bounty, variants, dares, fastest win.
  const s = fresh({ bounty: 'auditor' }); award(s, 'auditor', never); award(s, 'auditor', never); const c = s.coins, third = award(s, 'auditor', never); assert.equal(third.items.length, 1); assert.equal(s.coins - c, BOUNTY_PAY); while (!progress(s, 'auditor').whole) award(s, 'auditor', never); assert.equal(s.bounty, '', 'the bounty ends with the collection');
  const g = fresh(); assert.equal(award(g, 'kraken', { ...never, twice: true, rare: true }).items.length, 2); assert.ok(g.trophies.kraken.rare); award(g, 'kraken', { ...never }); assert.equal(award(g, 'kraken', { ...never, sure: true }).items.length, 1);
  const q = fresh(); award(q, 'janitor', { ...always, time: 31.24 }); award(q, 'janitor', { ...always, time: 48 }); assert.equal(q.trophies.janitor.best, 312); assert.equal(award(q, 'janitor', { ...always, dare: true, darePay: DARE_PAY }).dare, true); assert.equal(award(q, 'janitor', { ...always, dare: true, darePay: DARE_PAY }).dare, false, 'a challenge pays once');
  const old = fresh({ outfits: [collection('throne')[0].id] }); const next = award(old, 'throne', never); assert.equal(next.items.length, 1, 'an old save gets something new at once');
}
{ // Saves are read with suspicion.
  const t = loadTrophies({ throne: { n: 3.7, best: -4, deaths: 'x', miss: 99, dare: 1, rare: true }, nobody: { n: 4 }, constructor: { n: 1 }, kraken: 7 }); assert.deepEqual(t, { throne: { n: 3, best: 0, deaths: 0, miss: 2, dare: false, rare: true } }); assert.deepEqual(loadTrophies(null), {}); assert.equal(loadBounty('throne'), 'throne'); for (const x of ['nobody', 4, null, '__proto__']) assert.equal(loadBounty(x), '');
}
{ // Every page, known and unknown, each phase, is complete.
  const pic = n => `[${n}]`, full = fresh({ outfits: OUTFITS.map(o => o.id), secrets: EVERY.map(d => d.id), monsters: EVERY.map(d => d.id), bounty: 'throne' }); for (const d of bosses) award(full, d.id, always);
  const none = shelf(fresh(), pic), lots = shelf(full, pic); for (const d of bosses) { assert.ok(lots.includes(`data-crap="${d.id}"`), `${d.id} is on the shelf`); for (const s of [fresh(), full]) for (const phase of [1, 2, 3]) { const h = page(s, d.id, pic, phase); assert.ok(!/undefined|NaN|\[object/.test(h), `${d.id}: ${h.match(/.{40}(undefined|NaN|\[object).{40}/)?.[0]}`); } const f = fileOf(d.id); assert.ok(!f.dare || DARES[f.dare], `${d.id} dare`); }
  assert.ok(!/undefined|NaN/.test(none + lots)); for (const o of OUTFITS) { assert.ok(itemName(o)); assert.ok(LOOKS.some(([k]) => k === o.slot), `${o.id} has a place`); }
}
console.log(`Drops, bounty and Crapendium checks passed for ${bosses.length} bosses and ${OUTFITS.length} outfits.`);
