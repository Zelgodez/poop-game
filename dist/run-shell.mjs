// What is around every menu: the tabs with their badges, and the bar at the bottom with everything the next run will be.
import { BUTTS, STAGES, byId } from './run-data.mjs';
import { homeOf, weakOf } from './run-homes.mjs';
import { GOALS, standing } from './run-goals.mjs';
import { scene } from './run-scenes.mjs';
import { outfitPortrait, dyed } from './run-view.mjs';
import { tintOf } from './run-classes.mjs';
import { EVERY } from './run-crapendium.mjs';
import { reachable } from './run-bossfile.mjs';
import { fit } from './run-parts.mjs';

export const TABS = [['butts', 'Butts'], ['looks', 'Outfits'], ['stages', 'Stages'], ['shop', 'Upgrades'], ['goals', 'Goals'], ['stats', 'Stats'], ['crap', 'Crapendium'], ['book', 'Guide'], ['dump', 'Audio Dump']];
/** On a phone the eight sit in five places. */
export const GROUPS = [['Play', 'play', ['butts', 'stages']], ['Wardrobe', 'hanger', ['looks']], ['Progress', 'trophy', ['shop', 'goals']], ['Collection', 'skull', ['crap', 'book', 'dump']], ['Profile', 'chart', ['stats']]];
const MODE = { standard: 'Standard', daily: 'Daily Run', rush: 'Boss Rush', endless: 'Endless', sandbox: 'Sandbox' }, SMALL = ['book', 'stats', 'crap', 'dump'];

export function shell(env) {
  const last = { Play: 'butts', Progress: 'shop', Collection: 'crap' }, ui = { folded: null }, { $, pic } = env, save = () => env.save();
  const short = tab => SMALL.includes(tab) || (env.root().clientHeight < 480 && env.root().clientWidth > env.root().clientHeight);
  const narrow = () => env.root().clientWidth / env.zoom() < 700, badge = ids => { const n = ids.reduce((a, id) => a + (save().news[id]?.length || 0), 0); return n ? `<i class="nb" aria-label="${n} new">${n > 9 ? '9+' : n}</i>` : ''; };
  const group = tab => GROUPS.find(g => g[2].includes(tab)), button = (id, n, on) => `<button data-tab="${id}" aria-pressed="${on}">${n}<span class="nx" data-news="${id}">${badge([id])}</span></button>`;
  const tabs = tab => { const list = narrow() ? group(tab)[2] : TABS.map(t => t[0]); return list.length < 2 ? '' : `<nav class="rs-tabs" aria-label="Sections">${list.map(id => button(id, TABS.find(t => t[0] === id)[1], id === tab)).join('')}</nav>`; };
  const dock = tab => { if (!narrow()) return ''; const at = group(tab); if (last[at[0]]) last[at[0]] = tab; return `<nav class="dk" aria-label="Main menu">${GROUPS.map(([n, icon, ids]) => `<button data-tab="${last[n] || ids[0]}" data-group="${n}" ${n === at[0] ? 'aria-current="page"' : ''}>${pic(icon)}<span>${n}</span><span class="nx" data-news="${ids.join()}">${badge(ids)}</span></button>`).join('')}</nav>`; };
  const badges = () => env.root().querySelectorAll('[data-news]').forEach(el => { el.innerHTML = badge(el.dataset.news.split(',')); });

  // ---- The run bar ------------------------------------------------------------------
  /** What will actually be played: the daily run picks for you. */
  function next() { const s = save(), m = env.mode(), d = m === 'daily' ? env.daily() : null, b = d ? d.butt : byId(BUTTS, s.butt) || BUTTS[0], x = d ? d.stage : byId(STAGES, s.stage) || STAGES[0]; return { b, x, m, d, ok: d || env.owned(b) }; }
  function notes({ b, x, m }) {
    const s = save(), h = homeOf(b, x), w = weakOf(b, x), out = []; if (h) out.push(`<span class="up" title="${h.why}">${pic('door')} Home Turf</span>`); if (w) out.push(`<span class="down" title="${w.why}">${pic('hazard')} Vulnerable here</span>`);
    if (s.bounty && byId(EVERY, s.bounty)) out.push(!reachable(s, x.id, m) ? `<button class="down" data-link="hunt:${s.bounty}">${pic('poster')} ${byId(EVERY, s.bounty).name} is not here. Find a stage</button>` : `<button data-link="boss:${s.bounty}">${pic('poster')} ${byId(EVERY, s.bounty).name}</button>`);
    for (const id of s.tracked) { const g = byId(GOALS, id); if (!g) continue; const [have, of] = standing(g, s); out.push(`<button data-link="goal:${id}">${pic('pin')} ${g.name}${of > 1 ? ` <small>${Math.min(100, Math.floor(have / of * 100))}%</small>` : ''}</button>`); } return out;
  }
  const START = { standard: 'START RUN', daily: 'START DAILY RUN', rush: 'START BOSS RUSH', endless: 'START ENDLESS', sandbox: 'START TEST RUN' };
  function bar(tab) {
    const n = next(), { b, x, m, ok } = n, list = notes(n), small = ui.folded ?? short(tab), num = save().worn.length;
    return `<button class="rb-butt" data-tab="butts" aria-label="Butt: ${b.name}. Change it"><span class="fr fr-${save().frame || 'none'}"><canvas id="rbButt" width="112" height="112"></canvas></span><span><small>Butt</small><b>${b.name}</b></span></button><button class="rb-fit" data-tab="looks" aria-label="Outfit: ${num} ${num === 1 ? 'item' : 'items'}. Change it">${pic('hanger')}<span><small>Outfit</small><b>${num || 'None'}</b></span></button><button class="rb-stage" data-tab="stages" aria-label="Stage: ${x.name}. Change it"><canvas id="rbStage"></canvas><span><small>Stage</small><b>${x.name}</b></span></button><button class="rb-mode" data-tab="stages" aria-label="Mode: ${MODE[m]}. Change it"><span><small>Mode</small><b>${MODE[m]}</b></span></button>
      ${list.length ? `<div class="rb-notes">${list.join('')}</div>` : ''}<button class="go" data-act="start" ${ok ? '' : 'disabled'}>${ok ? START[m] : 'LOCKED'}</button><button class="rb-fold" data-act="foldBar" aria-label="${small ? 'Show the whole bar' : 'Make the bar smaller'}" aria-expanded="${!small}"><svg class="st-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg></button>`;
  }
  const foot = tab => `<div class="rb ${ui.folded ?? short(tab) ? 'small' : ''}" role="region" aria-label="Your next run">${bar(tab)}</div>${dock(tab)}`;
  function paint(t = performance.now() / 1000) { const n = next(), el = $('#rbButt'), s = $('#rbStage'); if (el) outfitPortrait(el, dyed(n.b, tintOf(save(), n.b)), save().worn); if (s) { fit(s, 1.5); scene(s, n.x, t); } }
  /** Redraws the bar where it stands. */
  function refresh(tab) { const el = $('.rb'); if (!el) return; el.classList.toggle('small', ui.folded ?? short(tab)); el.innerHTML = bar(tab); paint(); }
  return { ui, tabs, dock, foot, paint, refresh, badges, narrow, fold(tab) { ui.folded = !(ui.folded ?? short(tab)); refresh(tab); $('.rb-fold')?.focus({ preventScroll: true }); } };
}
