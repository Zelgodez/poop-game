// Every badge has a pin, with a shape, a metal and a picture that exists, and no pin gives a secret away.
import assert from 'node:assert/strict';
import { GOALS, CATEGORIES, categoryOf, tierOf } from '../dist/run-goals.mjs';
import { SHAPES, goalPin, medalPin, partPin, isPin } from '../dist/run-pins.mjs';
import { hasIcon } from '../dist/run-art.mjs';
import { BUTTS, STAGES, ENEMIES, BOSSES, GOBLIN } from '../dist/run-data.mjs';
import { MEDALS } from '../dist/run-mastery.mjs';
import { RANKS } from '../dist/run-classes.mjs';
import { readFileSync } from 'node:fs';

const foes = new Set([...ENEMIES, ...BOSSES, GOBLIN].map(f => f.id)), real = n => { const [k, id] = n.split(':'); return hasIcon(n) || k === 'butt' && BUTTS.some(b => b.id === id) || k === 'foe' && foes.has(id); };
const check = n => { assert(isPin(n)); const [, shape, tier, , ...art] = n.split('/'); assert(SHAPES[shape.split('-')[0]], n); assert(+tier >= 0 && +tier <= 5, n); for (const a of art.join('/').split('+')) assert(!a || real(a), 'no picture: ' + n); };
let plain = 0; for (const g of GOALS) { for (const got of [true, false]) check(goalPin(g, got)); assert.notEqual(goalPin(g, true), goalPin(g, false)); assert(goalPin(g, true).includes(`/${tierOf(g)}/1/`)); if (!g.icon && goalPin(g, true).endsWith('/trophy')) plain++; if (g.hush) assert(goalPin(g, false).endsWith('/search'), 'a secret stays one'); }
assert(plain <= 1, 'goals have pictures of their own');
assert.equal(new Set(CATEGORIES.map(([id]) => { const g = GOALS.find(q => categoryOf(q) === id && !q.hush && !q.secret); return g ? goalPin(g, true).split('/')[1] : 'ghost'; })).size, CATEGORIES.length, 'a shape for each kind');
for (const [id] of MEDALS) for (const x of STAGES) check(medalPin(id, true, x.icon)); for (const q of RANKS) for (const b of BUTTS) check(medalPin(q.medal, false, `butt:${b.id}`)); check(medalPin('gold', false)); for (const k of ['lead', 'comp', 'bass', 'drums']) check(partPin(k, 'note'));
const css = ['run.css', 'menus.css'].map(f => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8')).join(''); for (const name of ['tb-card', 'ad-band', 'wd-info', 'bt-ranks', 'st-cups']) for (const [rule] of css.matchAll(new RegExp(`[^{}]*\\.${name}[^{}]*\\{[^}]*\\}`, 'g'))) assert(!/border-left|inset \d+px 0[ ;}]/.test(rule), 'no stripe on badges: ' + rule);
console.log(`Pin checks passed: ${GOALS.length} goals, ${Object.keys(SHAPES).length} shapes.`);
