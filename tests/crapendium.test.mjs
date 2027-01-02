// The Crapendium: every page of every boss, the bounty board, finding and sorting, what is said about attacks and about the two of you.
import assert from 'node:assert/strict';
import { STAGES } from '../dist/run-data.mjs';
import { newStats } from '../dist/run-stats.mjs';
import { extras } from '../dist/run-save.mjs';
import { hasIcon } from '../dist/run-art.mjs';
import { award, collection, glowOf, progress } from '../dist/run-drops.mjs';
import { EVERY, itemName } from '../dist/run-crapendium.mjs';
import * as F from '../dist/run-bossfile.mjs';
import { ORDER, spreadHtml, leaves, listFor, indexHtml, boardHtml, countHtml, pageHtml, cardHtml, TABS } from '../dist/run-crappages.mjs';
import { FIGHTS } from '../dist/run-fights.mjs';
import { suggested, nextMedal, lasts, medals, HARD, PLACES } from '../dist/run-mastery.mjs';

const pic = n => { for (const q of n.split('+')) assert.ok(hasIcon(q) || q.includes(':'), 'no picture: ' + n); return `<i>${n}</i>`; };
const blank = (x = {}) => ({ ...extras(), coins: 0, outfits: [], worn: [], trophies: {}, bounty: '', secrets: [], monsters: [], met: [], seen: {}, reached: {}, cleared: {}, favs: [], stats: newStats(), ...x });
const clean = (h, what) => assert.ok(!/undefined|NaN|\[object|null/.test(h), `${what}: ${h.match(/.{0,50}(undefined|NaN|\[object|null).{0,40}/)?.[0]}`), part = +(process.argv[2]?.split('/')[0] || 0);
const ui = o => ({ tab: 'over', phase: 1, act: '', item: '', play: true, loop: true, rate: 1, zoom: 1, room: true, bare: false, full: false, ...o }), shelf = o => ({ view: 'stage', filter: 'all', sort: 'name', find: '', swap: false, ...o });
const none = blank(), full = blank({ met: EVERY.map(d => d.id), secrets: EVERY.map(d => d.id), monsters: EVERY.map(d => d.id), bounty: 'janitor', metAt: { janitor: 1.7e12 } }); for (const d of EVERY) { award(full, d.id, { rng: () => 0, time: 30, clean: true }); award(full, d.id, { rng: () => 0 }); }

// ---- Every page
for (const d of EVERY) {
  const dark = pageHtml(none, d, pic, ui()); clean(dark, d.id); assert.ok(!dark.includes(d.name), `${d.id} stays a secret until you meet`); assert.ok(!cardHtml(none, d, pic).includes(d.name));
  for (const [tab] of TABS) for (const act of ['', 'attack', 'death']) clean(pageHtml(full, d, pic, ui({ tab, act, phase: 3, item: collection(d.id)[0].id })), `${d.id} ${tab}`);
  const known = blank({ met: [d.id], secrets: [d.id], monsters: [d.id] }), loot = pageHtml(known, d, pic, ui({ tab: 'loot' })), fight = pageHtml(known, d, pic, ui({ tab: 'fight' })); for (const o of [...collection(d.id), glowOf(d.id)]) assert.ok(loot.includes(itemName(o)), `${d.id} names ${o.id}`);
  assert.ok(fight.includes(F.phaseTitle(d, 1)) && fight.includes('Not seen yet'), 'later phases are kept back'); assert.ok(!fight.includes('data-dodge="3"'));
  const names = [1, 2, 3, 4].map(i => F.phaseTitle(d, i).toLowerCase()); assert.equal(new Set(names).size, 4, `${d.id} phases: ${names}`);
  for (const i of [1, 2, 3, 4]) { const t = F.tactics(d, i); for (const k of ['name', 'danger', 'warning', 'counter', 'chance']) assert.ok(t[k]?.length > 3, `${d.id} ${i} ${k}`); assert.ok(t.used.length); assert.equal(!!t.limb, i === 2); assert.equal(t.name, FIGHTS[d.id].m[i - 1][0]); }
}
assert.equal(F.phaseTitle(EVERY.find(d => d.id === 'janitor'), 4), 'Runaway Polisher');

// ---- The book: one boss over two pages, the contents, the bounty board and the count
assert.deepEqual([...ORDER].map(d => d.id).sort(), EVERY.map(d => d.id).sort(), 'every boss has its pages');
for (const d of EVERY) { const dark = spreadHtml(none, d, pic), lit = spreadHtml(full, d, pic); clean(dark + lit, d.id); assert.ok(!dark.includes(d.name), `${d.id} stays a secret in the book`); assert.ok(lit.includes(d.name) && lit.includes('data-act="cpFile"')); assert.equal(lit.split('data-drop=').length - 1, collection(d.id).length); }
/** All pages of the contents put together, turned one by one. */
const whole = (s, ui, two) => { let out = '', at = -1; for (ui.page = 0; ui.page !== at; ui.page++) { at = ui.page; out += listFor(s, pic, ui, two); if (ui.page < at) break; } return out; }, on = (h, id) => h.split(`data-crap="${id}"`).length - 1;
for (const two of [true, false]) { const all = whole(full, shelf(), two), once = whole(full, shelf({ view: 'all' }), two); clean(all + once, 'the contents'); for (const d of EVERY) { assert.ok(on(all, d.id) >= 1, d.id); assert.ok(on(once, d.id) >= 1, `${d.id} is listed`); } }
for (const each of [8, 9]) { const l = leaves(full, shelf({ view: 'all' }), each).flatMap(q => q.list.map(([d]) => d.id)); assert.equal(l.length, EVERY.length); assert.equal(new Set(l).size, EVERY.length, 'each of them once'); assert.ok(leaves(full, shelf({ view: 'all' }), each).every(q => q.list.length <= each)); }
for (const [f] of F.FILTERS) for (const s of [none, full]) for (const view of ['stage', 'all']) clean(indexHtml(s, pic, shelf({ filter: f, view })), f); for (const [by] of F.SORTS) assert.equal(F.sorted(full, EVERY, by).length, EVERY.length);
for (const s of [none, full, blank({ met: ['janitor', 'teal'] })]) for (const swap of [true, false]) clean(boardHtml(s, pic, { swap }) + countHtml(s, pic), 'board and count');
assert.deepEqual(F.sorted(full, EVERY, 'recent')[0].id, 'janitor'); const hit = (s, q) => EVERY.filter(d => F.search(s, d, q)).map(d => d.id), jan = EVERY.find(d => d.id === 'janitor');
assert.ok(hit(full, 'night janitor').includes('janitor')); assert.ok(hit(full, itemName(collection('janitor')[1])).includes('janitor'), 'by clothes'); assert.ok(hit(full, 'soggy').includes('janitor'), 'by effect'); assert.ok(hit(full, 'charge').length > 5, 'by attack'); assert.ok(hit(full, STAGES[3].name).length >= 5, 'by stage'); assert.deepEqual(hit(none, 'janitor'), [], 'no names given away'); assert.ok(hit(none, STAGES[0].name).length >= 5);
const n = F.counts(full); assert.equal(n.of, EVERY.reduce((k, d) => k + collection(d.id).length, 0)); assert.equal(n.met, EVERY.length); assert.equal(n.beaten, EVERY.length); assert.equal(F.counts(none).met, 0);

// ---- Where you stand
{ const s = blank(); assert.equal(F.standing(s, jan), ''); s.met.push('janitor'); assert.equal(F.standing(s, jan), 'met'); award(s, 'janitor', { rng: () => 0 }); assert.equal(F.standing(s, jan), 'beaten'); while (progress(s, 'janitor').of - progress(s, 'janitor').have > 1) award(s, 'janitor', { rng: () => 0 }); assert.equal(F.standing(s, jan), 'near'); assert.equal(F.relation(s, jan)[0], 'Unfinished Business'); award(s, 'janitor', { rng: () => 0 }); assert.equal(F.standing(s, jan), 'whole'); s.trophies.janitor.dare = true; assert.equal(F.standing(s, jan), 'master'); s.trophies.janitor.n = 100; assert.equal(F.relation(s, jan)[0], 'Restraining Order'); s.trophies.janitor.n = 9; assert.equal(F.relation(s, jan)[0], 'Personal Punching Bag'); s.trophies.janitor.deaths = 12; assert.equal(F.relation(s, jan)[0], 'Your Nemesis'); }
{ const s = blank({ reached: { lab: 400 } }); assert.ok(F.met(s, jan), 'older saves: you were there at 3:00'); assert.ok(!F.met(blank({ reached: { lab: 100 } }), jan)); }

// ---- The bounty and the stages
assert.ok(F.reachable(full, 'lab') && !F.reachable(full, 'hell') && F.reachable(full, 'hell', 'rush') && F.reachable(none, 'hell')); const tips = F.recommended(blank({ met: ['janitor', 'teal'] })); assert.deepEqual(tips.map(d => d.id).sort(), ['janitor', 'teal']); assert.deepEqual(F.recommended(none), []);
assert.deepEqual(suggested(none, () => true).map(o => o.x.id), [STAGES[0].id]); assert.deepEqual(suggested(none, () => true, ['hell'], ['stage:web', 'stage:hell']).map(o => o.x.id), ['hell', 'web']);
for (const x of STAGES) { assert.ok(HARD[PLACES[x.id].hard]); const q = nextMedal(none, x); assert.equal(q.id, 'bronze'); assert.equal(q.part, 0); const s = blank({ reached: { [x.id]: 400 } }), m = medals(s, x).find(o => !o.done); assert.equal(nextMedal(s, x).id, m.id); assert.ok(nextMedal(s, x).part <= 1); } assert.equal(lasts(STAGES.find(x => x.id === 'commodus'), 'standard'), '29 min'); assert.equal(lasts(STAGES[0], 'standard'), '15 min'); assert.equal(lasts(STAGES[0], 'endless'), 'Unlimited');
console.log(`Crapendium checks passed: ${EVERY.length} bosses, ${EVERY.length * 4} phases explained.`);
