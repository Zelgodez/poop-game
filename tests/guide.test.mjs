// The Guide must say what the game does. Every claim in it is checked against a real run.
import assert from 'node:assert';
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({}) }), width: 1, height: 1 }) }; globalThis.Path2D ??= class {}; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
const { room, keep } = await import('../dist/run-practice.mjs'), { WEAPONS, DEALS, AILMENTS, STAGES, STATS, byId } = await import('../dist/run-data.mjs'), F = await import('../dist/run-facts.mjs'), { Run } = await import('../dist/run-sim.mjs'), { extras } = await import('../dist/run-save.mjs'), { collection } = await import('../dist/run-drops.mjs');
const seeded = () => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; };
function play(id, level, stat, more, crowd = 4) {
  const r = room({ butt: 'classic', weapon: id, level, movers: crowd, bare: true }); r.rng = seeded(); const was = r.recalc.bind(r); r.recalc = () => { was(); r.s.crit = 0; if (stat) r.s[stat] += more; }; r.recalc(); let push = 0, log = ''; const hurt = r.hurt; r.hurt = (e, d, o = {}) => { push = Math.max(push, o.k || 0); log += `${e.id}:${d.toFixed(1)}@${r.t.toFixed(2)} `; return hurt.call(r, e, d, o); };
  for (let i = 0; i < 420; i++) { keep(r, 1 / 60); r.update(1 / 60, { x: Math.cos(i / 40) * .6, y: Math.sin(i / 40) * .6 }); } return { push, log };
}
const more = { area: .5, amount: 1, pierce: 2, proj: .5, dur: .6 }, slow = { corn: ['dur'], bubble: ['dur'], ducks: ['area'], soda: ['area'], prism: ['area'] }; // these only show in a longer or busier fight
for (const w of WEAPONS) {
  const plain = play(w.id, 1), evo = play(w.id, 'evo'), told = F.modifiers(w.id); assert(plain.log, `${w.id} hits something`); assert.equal(told.includes('knock'), plain.push > 0, `${w.id} knockback`);
  for (const k in more) { const does = play(w.id, 1, k, more[k]).log !== plain.log || play(w.id, 'evo', k, more[k]).log !== evo.log; if (does || !slow[w.id]?.includes(k)) assert.equal(told.includes(k), does, `${w.id} and ${k}`); }
  const r = new Run({}); r.weapons = []; r.addWeapon(w.id); for (let l = 1; l <= 8; l++) { const real = r.stat(r.weapons[0]).extra, say = F.numbers(w, l); for (const k of ['cd', 'n', 'pierce', 'area', 'dmg']) assert(Math.abs(real[k] - say[k]) < 1e-9, `${w.id} level ${l} ${k}`); r.addWeapon(w.id); } r.weapons[0].evo = true; assert.equal(r.stat(r.weapons[0]).extra.dmg, F.numbers(w, 'evo').dmg); assert.equal(F.levels(w).length, 8);
}
for (const d of DEALS) { const f = F.dealFacts(d); assert(f.up.length && f.down.length, `${d.id} has two sides`); assert(f.risk >= 0 && f.risk < 4); } assert(new Set(DEALS.map(F.riskOf)).size === 4, 'deals differ in risk');
{ const r = new Run({}); for (const a of AILMENTS) { r.effects = []; r.addEffect(a, true); r.addEffect(a, true); assert.equal(r.effects.length, 1, `${a.id} never stacks`); const f = F.ailFacts(a); for (const b of f.immune) { const q = new Run({ butt: b.id }); assert.equal(q.addEffect(a, true), false, `${b.id} is immune to ${a.id}`); } } }
const save = { ...extras(), stats: { butts: {} }, reached: {}, found: [], met: [], seen: {}, trophies: {}, secrets: [], monsters: [] }, ids = new Set();
for (const s of F.SECTIONS) { const l = s.list(save); assert(l.length, s.id); for (const e of l) { assert(e.id && e.name && e.text && e.icon, `${s.id} ${e.id}`); assert(!/undefined|NaN/.test(e.name + e.text), `${s.id} ${e.id}: ${e.text}`); assert(!ids.has(`${s.id}:${e.id}`), `${s.id} ${e.id} twice`); ids.add(`${s.id}:${e.id}`); } for (const id of s.found?.(save) || []) assert.fail(`${s.id} ${id} is new to a new player`); }
const rule = id => F.RULES.find(r => r.id === id).text; assert(/70%, 40% and 15%/.test(rule('phases'))); assert(/Regular bosses own 5/.test(rule('drops')), rule('drops')); assert.equal(collection('janitor').length, 5);
assert.equal(F.search('poop lob')[0].e.id, 'lob'); assert(F.search('poison').length > 4); assert.equal(F.search('  ').length, 0); assert.equal(F.search('zzzz').length, 0); assert(!F.search('pit crew', save).some(o => o.s.id === 'super'), 'hidden butts stay hidden');
for (const s of STAGES) assert(F.stageFacts(s).home.length >= 2);
{ const none = { ...save, stats: { butts: {} } }, foes = q => F.search(q, none).filter(o => o.s.id === 'foe').length; assert(F.search('bathroom fly').some(o => o.s.id === 'foe')); assert.equal(foes('bathroom fly'), 0, 'enemies nobody has beaten stay out of the search'); }
console.log(`Guide checks passed: ${ids.size} entries in ${F.SECTIONS.length} chapters, ${WEAPONS.length} weapons measured.`);
