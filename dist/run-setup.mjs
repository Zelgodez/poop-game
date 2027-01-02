// Change setup: four rows say what you are about to play. Tap one, choose, and you are back at that row. Nothing counts until
// Done; going back puts everything the way it was. Who keeps the draft: run.mjs (env.draft).
import { MAX_HEAT, describe, heatMods, monsterAt } from './run-data.mjs';
import { MODES, PLACES, HARD } from './run-mastery.mjs';
import { shutNow } from './run-arms.mjs';
import { scene } from './run-scenes.mjs';
import { dyed } from './run-view.mjs';
import { tintOf } from './run-classes.mjs';
import { fit, off, clock } from './run-parts.mjs';
import { mark } from './run-marks.mjs';
import { MODE } from './run-shell.mjs';
import { told } from './run-stages.mjs';

const LEVELS = ['Normal', 'Smelly', 'Ripe', 'Rank', 'Toxic', 'Unlivable'], NEXT = mark('next', 'nx');
export function setupScreen(env, frame_) {
  const ui = { view: '', at: 'butt' }, { $, pic, chips } = env, save = () => env.save(), places = () => env.places(); let odd = false;
  /** Whether the stink level has any say in this kind of run. */
  const mayHeat = m => m !== 'daily';
  const row = (id, icon, name, now, to, more = '') => `<${to ? 'button' : 'div'} class="su-row" data-row="${id}" ${to || ''} ${ui.at === id && to ? 'data-first' : ''}><i>${pic(icon)}</i><b>${name}</b><span>${now}${more ? `<small>${more}</small>` : ''}</span>${to ? NEXT : ''}</${to ? 'button' : 'div'}>`;
  function rows(n, s) {
    const day = n.d, heat = s.heat; return `<div class="su-rows">${row('butt', 'butt:' + n.b.id, 'Butt', n.b.name, day ? '' : 'data-tab="butts"')}${row('stage', n.x.icon, 'Stage', n.x.name, day ? '' : 'data-tab="stages"')}${row('mode', MODES.find(m => m[0] === n.m)[2], 'Mode', MODE[n.m], 'data-view="mode"')}
      ${mayHeat(n.m) ? row('heat', 'gas', 'Difficulty', LEVELS[heat], 'data-view="heat"') : row('heat', 'gas', 'Difficulty', `${HARD[PLACES[n.x.id].hard]}`)}${n.m === 'sandbox' ? row('tools', 'wrench', 'Sandbox tools', places().ui.soft ? 'No damage' : '', 'data-view="tools"') : ''}</div>${day ? `<p class="su-told">${told('daily', env, n.x)}</p>` : ''}${notes(n)}`;
  }
  const notes = n => { const l = frame_.notes(n); return l.length ? `<div class="su-notes">${l.slice(0, 3).join('')}</div>` : ''; };
  const pick = (attr, on, name, text, icon = '') => `<button class="su-pick" role="radio" ${attr} aria-checked="${on}" ${on ? 'data-first' : ''}>${icon ? `<i>${pic(icon)}</i>` : ''}<span><b>${name}</b><small>${text}</small></span>${mark('check', 'ok')}</button>`;
  const SAY = { standard: 'Survive fifteen minutes. Beat the boss.', daily: 'The same butt, stage and twist for everybody, until midnight.', rush: 'Every boss in a row, and nothing in between.', endless: 'No finish line. It ends when you do.', sandbox: 'For trying things out. Nothing is saved.' };
  const views = {
    mode: n => `<div class="su-list" role="radiogroup" aria-label="Mode">${MODES.map(([id, name, icon]) => pick(`data-mode="${id}"`, n.m === id, name, SAY[id], icon)).join('')}</div>`,
    heat: (n, s) => `<div class="su-list" role="radiogroup" aria-label="Difficulty">${Array.from({ length: MAX_HEAT + 1 }, (_, h) => pick(`data-level="${h}"`, s.heat === h, LEVELS[h], h ? describe(heatMods(h)).map(m => m.text).join(', ') : 'The way it was meant to smell.')).join('')}</div>`,
    tools: (n, s) => `<div class="su-list"><button class="su-pick" data-act="allStages"><span><b>${s.allStages ? 'Lock stages again' : 'Unlock all stages'}</b><small>And every butt with them</small></span></button><button class="su-pick" data-act="allArms"><span><b>${shutNow(s).length ? 'Unlock all weapons' : 'Lock weapons again'}</b><small>To try every one of them</small></span></button><button class="su-pick" data-act="skipTo"><span><b>Jump to ${clock(monsterAt(n.x))}</b><small>Start a test run right before the monster</small></span></button><button class="su-pick" role="switch" data-soft="1" aria-checked="${places().ui.soft}"><span><b>Take no damage</b><small>In test runs only</small></span>${mark('check', 'ok')}</button></div>`,
  };
  const NAME = { mode: 'Mode', heat: 'Difficulty', tools: 'Sandbox tools' };
  function html() {
    const n = frame_.next(), s = save(); if (ui.view === 'tools' && n.m !== 'sandbox') ui.view = '';
    return `<div class="scr su"><section class="su-pic" aria-label="Picture"><canvas id="suView" role="img" aria-label="${n.b.name} in ${n.x.name}"></canvas></section><section class="su-side" ${ui.view ? 'data-sub' : ''}>${ui.view ? `<h3>${NAME[ui.view]}</h3>${views[ui.view](n, s)}` : rows(n, s)}</section>${ui.view ? '' : '<div class="act"><button class="go" data-act="setupDone">Done</button></div>'}</div>`;
  }
  const patch = c => { c.save(); c.translate(238, 251); c.scale(70, 15); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#10202a88'); g.addColorStop(.5, '#fff0bd77'); g.addColorStop(1, '#ffe39a00'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
  const paint = t => { const el = $('#suView'); if (!el) return; const n = frame_.next(), s = save(); fit(el, 1.5); scene(el, n.x, t, { calm: env.calm(), butt: n.d ? n.b : dyed(n.b, tintOf(s, n.b)), fit: s.worn, still: true, known: id => s.trophies[id]?.n, cam: el.height < el.width * .42 ? { z: 1, x: .5, y: .58 } : { z: 1.12, x: .5, y: .72 }, under: patch }); };
  const after = () => paint(performance.now() / 1000), frame = now => { if (env.calm()) { if (off($('#suView'))) after(); return; } odd = !odd; if (odd) paint(now / 1000); };
  function click(d) {
    if (d.view) { ui.view = d.view; ui.at = d.view; env.fx('swish', .4); env.redraw(); env.first(); return true; }
    if (d.mode) { places().ui.mode = d.mode; return settle('mode'); } if (d.level !== undefined) { save().heat = +d.level; return settle('heat'); }
    if (d.soft) { places().ui.soft = !places().ui.soft; env.fx('swish', .4); env.redraw(); return true; }
    return false;
  }
  const settle = at => { ui.view = ''; ui.at = at; env.fx('swish', .6); env.redraw(); env.first(); return true; };
  return { ui, html, after, frame, click, close: () => ui.view ? settle(ui.view) : false, visit() { ui.view = ''; env.draft.begin(); }, refresh: () => env.redraw(), at: () => null };
}
