// The stretch lab is a page of its own, so nothing else notices when it breaks: its styles must begin with a rule, and everything its script reaches for must be there.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../dist/' + f, import.meta.url), 'utf8'), page = read('lab.html'), code = read('game.js');
const css = page.split('<style>')[1].split('</style>')[0]; assert(/^\s*:root\{[^}]*--lime[^}]*--cream/.test(css), 'the colors come first, with nothing broken before them'); assert.equal(css.split('{').length, css.split('}').length);
const used = new Set([...css.matchAll(/var\((--\w+)\)/g)].map(m => m[1])); for (const v of used) assert(css.includes(v + ':'), v + ' is set');
for (const [, id] of code.matchAll(/(?:\$|getElementById)\('([\w-]+)'\)/g)) assert(page.includes(`id="${id}"`), `#${id} is on the page`);
assert(read('index.html').includes('id="labBtn"') && read('pilot.js').includes("'lab:back'") && code.includes("'lab:back'"), 'it opens over the game and can be left');
console.log('Stretch lab checks passed.');
