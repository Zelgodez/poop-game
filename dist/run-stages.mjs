// The Stages page: six places at a time, as large pictures. Opening one fills the window with it and says what is dangerous there,
// how long you lasted, and whether your butt will like it. Its bosses, medals and loot are one step deeper. What it all means is
// in run-mastery.mjs, the pictures are in run-scenes.mjs. run.mjs hands over `env`: the save and a few of its own helpers.
import { medalPin } from './run-pins.mjs';
import { ARMS, shut, shutNow, goalText, partText } from './run-arms.mjs';
import { STAGES, BUTTS, WEAPONS, describe, monsterAt, slotsOf, byId } from './run-data.mjs';
import { PLACES, MODES, FILTERS, medals, objectives, victories, wardrobe, secretOf, beastOf, discovered, passes, nextMedal, HARD, lasts, suggested } from './run-mastery.mjs';
import { scene } from './run-scenes.mjs';
import { turf, sturdy, weaklings } from './run-homes.mjs';
import { foePortrait, bossPreview } from './run-view.mjs';
import { places, met, reachable } from './run-bossfile.mjs';
import { homeOf, weakOf } from './run-homes.mjs';
import { GOALS, pageOf } from './run-goals.mjs';
import { EVERY } from './run-crapendium.mjs';
import { inSight, menu, off, neat, wide as roomy, pager, flips } from './run-parts.mjs';
import { mark as sign } from './run-marks.mjs';

const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C4 15 2 11 3 7.500 4 4 9 3 12 7c3-4 8-3 9 .5 1 3.500-1 7.500-9 13z"/></svg>';
const RIBBON = '<span class="st-ribbon" aria-hidden="true"><i></i><i></i><svg viewBox="0 0 60 60"><g class="a"><path d="M30 34L46 4l5 3-15 31z"/><circle cx="22" cy="46" r="8"/></g><g class="b"><path d="M30 34L14 4 9 7l15 31z"/><circle cx="38" cy="46" r="8"/></g></svg></span>';
const TOLD = {
  standard: () => '', endless: e => `<b>No finish line.</b> The win screen never stops you, and a monster turns up every fifteen minutes. ${e.save.endless[e.at.id] ? `Your longest here: ${e.clock(e.save.endless[e.at.id])}.` : 'It keeps a record of its own.'}`,
  daily: e => { const d = e.day; return `<b>The same for everybody today.</b> You play ${d.butt.name} in ${d.stage.name}, with ${d.twist.name}. ${e.save.daily.day === d.day ? `Your best today: ${e.save.daily.best} points.` : 'You have not tried it yet.'}<span class="rs-chips">${e.chips(describe(d.twist.mods))}</span>`; },
  rush: e => `<b>${e.rushLength} bosses in a row.</b> Nothing else gets in the way. ${e.save.rush ? `Your best: ${e.save.rush} of ${e.rushLength}.` : ''}`,
  sandbox: e => `<b>For trying things out.</b> Nothing from a test run is saved.`,
};
/** What a kind of run has to say for itself. */
export const told = (mode, env, x) => TOLD[mode]({ save: env.save(), at: x, day: env.daily(), clock: env.clock, chips: env.chips, rushLength: env.rushLength });
const PAGE = 6;

export function stageScreen(env) {
  const ui = { mode: 'standard', filter: 'all', at: '', soft: false, view: '', pane: '', group: 0, hunt: '', page: 0 }, { $, pic, clock, chips } = env;
  let cards = [], turn = 0, act = null, wideNow = null, odd = false, hop = [], cutAt = 0;
  const save = () => env.save(), open = x => env.stageOpen(STAGES.indexOf(x)), nowAt = () => byId(STAGES, ui.at) || byId(STAGES, save().stage), wide = () => roomy(env);
  /** Stages worth a visit, from the bounty and the tracked goals. */
  const tips = () => { const s = save(), d = s.bounty && byId(EVERY, s.bounty); return suggested(s, open, d ? places(d).map(h => h.stage.id) : [], s.tracked.map(id => byId(GOALS, id)).filter(Boolean).map(g => pageOf(g)?.[0] || '').filter(l => l.startsWith('stage:'))); };
  const prey = () => ui.hunt && byId(EVERY, ui.hunt), haunts = () => prey() ? places(prey()).map(h => h.stage.id) : [];
  const best = x => save().reached[x.id] || 0, lockText = x => `Survive ${clock(env.unlockTime)} in ${byId(STAGES, env.before(STAGES.indexOf(x))).name}`;
  const list = () => ui.hunt ? STAGES.filter(x => haunts().includes(x.id)) : ui.filter === 'recent' ? save().recent.map(id => byId(STAGES, id)).filter(Boolean) : ui.filter === 'pick' ? tips().map(o => o.x) : STAGES.filter(x => passes(ui.filter, save(), x, open(x)));

  // ---- One card -------------------------------------------------------------------
  function card(x, i) {
    const s = save(), on = open(x), got = medals(s, x), n = got.filter(m => m.done).length, used = s.stage === x.id, fav = s.favs.includes(x.id), won = s.lastWin?.stage === x.id, fresh = on && !s.allStages && !s.opened.includes(x.id), tip = ui.filter === 'pick' && tips().find(o => o.x === x), hit = ui.hunt && places(prey()).find(h => h.stage === x);
    return `<button class="tile sg-card${used ? ' on' : ''}${on ? '' : ' shut'}" data-stage="${x.id}" data-card="${x.id}" ${(ui.at ? ui.at === x.id : used) ? 'data-first' : ''} aria-label="${x.name}. ${used ? 'Chosen. ' : ''}${on ? `Difficulty ${PLACES[x.id].hard} of 5. ${best(x) ? `Best ${clock(best(x))}` : 'Not played yet'}. ${n} of 5 medals${fav ? '. Favorite' : ''}` : `Locked. ${lockText(x)}`}"><canvas data-art="${x.id}"></canvas>${used ? `<i class="ok">${sign('check')}</i>` : on ? '' : `<i class="lk">${pic('lock')}</i>`}${fav ? `<span class="bt-fav" aria-hidden="true">${HEART}</span>` : ''}${won && !s.lastWin.seen ? '<span class="st-stamp slam" aria-hidden="true">Beaten</span>' : ''}${tip ? `<span class="st-tip">${tip.why}</span>` : ''}${hit ? `<span class="st-tip">${prey().monster || !hit.at ? 'Hides here' : `Here at ${clock(hit.at)}`}</span>` : ''}${fresh ? RIBBON : ''}<b>${x.name}</b></button>`;
  }
  const NONE = { fav: 'No favorites yet. Every stage has a heart next to its name.', unbeaten: 'You have beaten every stage.', recent: 'You have not played anywhere yet.', pick: 'Nothing special today. Go wherever you like.', unmastered: 'Every stage is mastered. There is nothing left to prove.' };
  const leaves = () => Math.max(1, Math.ceil(list().length / PAGE));
  function choose() {
    const l = list(), n = leaves(); ui.page = Math.max(0, Math.min(ui.page, n - 1)); const at = l.slice(ui.page * PAGE, ui.page * PAGE + PAGE);
    return `<div class="scr sg"><div class="tools">${ui.hunt ? `<p class="st-hunt" role="status">${pic('poster')}<span>Looking for <b>${met(save(), prey()) ? prey().name : 'somebody unknown'}</b></span></p><button class="quiet" data-act="unhunt">Show all</button>` : `<span>${STAGES.filter(open).length} of ${STAGES.length} open</span>${menu('filter', 'Show', FILTERS.map(([id, t]) => [id, id === 'all' ? 'All stages' : t]), ui.filter)}<button class="quiet" data-act="random">${pic('dice')}<em>Random</em></button>`}${pager(ui.page, n)}</div><div class="sg-six" data-turns>${at.map(card).join('') || `<p class="st-none">${NONE[ui.filter] || 'Nothing here.'}</p>`}</div></div>`;
  }

  // ---- Everything about one stage ------------------------------------------------------
  /** The butts this place is good or bad for, and why. */
  /** Who likes it here and who does not. Side by side with the picture there is room for one group at a time. */
  const folk = groups => {
    const mine = save().butt, full = groups.filter(g => g[2].length), split = wideNow && full.length > 1 && full.reduce((n, g) => n + g[2].length, 0) > 6, at = Math.min(ui.group, full.length - 1);
    const list = all => `<ul class="sb">${all.map(o => `<li><button class="${o.butt.id === mine ? 'me' : ''}" data-link="butt:${o.butt.id}">${pic('butt:' + o.butt.id)}<span><b>${o.butt.name}</b><small>${o.why}</small></span></button></li>`).join('')}</ul>`;
    return split ? `<div class="cs-tabs sb-tabs" role="tablist" aria-label="Butts">${full.map(([name, icon, all], i) => `<button role="tab" data-group="${i}" aria-selected="${i === at}">${pic(icon)}${name}</button>`).join('')}</div>${list(full[at][2])}` : full.map(([name, icon, all]) => `<h5 class="sb-head ${icon}">${pic(icon)}${name}</h5>${list(all)}`).join('');
  };
  const beaten = (s, id) => { const n = Math.max(s.trophies[id]?.n || 0, Object.values(s.stats.butts).reduce((q, b) => q + (b.kinds?.[id] || 0), 0)); return n ? `Beaten ${n === 1 ? 'once' : `${n} times`}` : 'Not beaten yet'; };
  const faced = (s, x) => `<ul class="sb">${x.bosses.map((id, i) => { const d = byId(EVERY, id), met = discovered(s, x, id); return `<li><button data-boss="${id}" class="${met ? '' : 'dark'}"><canvas width="112" height="112"></canvas><span><b>${met ? d.name : 'Somebody unknown'}</b><small>${met ? beaten(s, id) : 'You have not met this one yet'}</small></span><em>${clock(slotsOf(x)[i].at)}</em></button></li>`; }).join('')}</ul><p class="st-who" role="status">Tap a boss to poke it.</p>`;
  /** The place itself: name, the facts, what to look out for and how your butt likes it. */
  function who(x = nowAt(), s = save()) {
    const on = open(x), p = PLACES[x.id], extra = describe(x.mods), fact = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`;
    return `<div class="sg-name"><h3 id="stName">${x.name}</h3><button class="hrt" data-fav="${x.id}" aria-pressed="${s.favs.includes(x.id)}" aria-label="Favorite">${HEART}</button></div><p class="sg-line">${p.line}</p>${on ? '' : `<p class="st-shut">${pic('lock')} <span>${lockText(x)} to open it.${s.reached[env.before(STAGES.indexOf(x))] ? ` You got to ${clock(s.reached[env.before(STAGES.indexOf(x))])}.` : ''}</span></p>`}
      <dl class="sg-facts">${fact('Difficulty', `<span class="bt-dots bt-heat" role="img" aria-label="${p.hard} of 5, ${HARD[p.hard]}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= p.hard ? 'on' : ''}"></i>`).join('')}</span>`)}${fact('Best time', best(x) ? clock(best(x)) : 'None yet')}${fact('Wins', victories(s, x))}</dl>
      <ul class="sg-perils">${p.perils.map(([i, w]) => `<li>${pic(i)}<span>${w}</span></li>`).join('')}</ul>${extra.length ? `<div class="rs-chips">${chips(extra)}</div>` : ''}${fitness(x)}`;
  }
  const PANES = [['bosses', 'Bosses', 'skull'], ['medals', 'Medals', 'medal'], ['loot', 'Loot', 'gift'], ['folk', 'Butts', 'door']];
  const doors = () => `<nav class="sg-doors" aria-label="More about this stage">${PANES.map(([id, n, i]) => `<button data-pane="${id}">${pic(i)}${n}</button>`).join('')}</nav>`;
  /** The yellow button. */
  const go = (x = nowAt()) => open(x) ? `<button class="go" data-act="takeStage">${sign(save().stage === x.id ? 'check' : 'play')}<span>Select stage</span></button>` : `<button class="go" disabled>${sign('lock')}<span>Locked</span></button>`;
  const side = x => ui.pane ? `<h3 class="sg-sub" id="stName">${PANES.find(p => p[0] === ui.pane)[1]}</h3><div class="cs-pane">${show_[ui.pane](x, save())}</div>` : `${who(x)}${doors()}`;
  const page = x => `<div class="scr sg-page"><section class="sg-view" aria-label="Picture"><canvas id="stView" role="img" aria-label="${x.name}, with your butt walking around in it"></canvas></section><section class="sg-side" aria-labelledby="stName" ${ui.pane ? 'data-sub' : ''}>${side(x)}</section>${ui.pane ? '' : `<div class="act">${go(x)}</div>`}</div>`;
  const show_ = {
    bosses: (x, s) => faced(s, x),
    medals(x, s) { const got = medals(s, x), more = nextMedal(s, x), goals = objectives(s, x); return `<ul class="st-cups">${got.map(m => `<li class="${m.id}${m.done ? ' got' : ''}"><i>${pic(medalPin(m.id, m.done, x.icon))}</i><b>${m.name}</b><small>${m.need}</small><span class="st-hid">${m.done ? 'Earned' : 'Not yet'}</span></li>`).join('')}</ul>${open(x) && more ? `<div class="st-next"><div><span>Next: <b>${more.name}</b><em>${more.text}</em></span><i style="--n:${more.part}"></i></div></div>` : open(x) ? '<p class="st-all">Every medal is yours.</p>' : ''}<ul class="st-goals">${goals.map(o => `<li class="${o.done ? 'got' : ''}">${pic(o.done ? 'check' : 'todo')}<span>${o.text}</span>${o.of > 1 ? `<b>${o.have} / ${o.of}</b>` : ''}</li>`).join('')}</ul>`; },
    loot(x, s) {
      const items = wardrobe(x), have = items.filter(o => s.outfits.includes(o.id)).length, down = x.bosses.filter(id => s.trophies[id]?.n || Object.values(s.stats.butts).some(b => b.kinds?.[id])).length, sec = secretOf(x), beast = beastOf(x), row = (name, val, of) => `<li><span>${name}</span><b>${val}</b>${of ? `<i style="--p:${val.split(' ')[0] / of}"></i>` : ''}</li>`;
      return `<ul class="st-have">${row('Bosses defeated', `${down} / ${x.bosses.length}`, x.bosses.length)}${row('Cosmetics collected', `${have} / ${items.length}`, items.length)}${row('Secret boss', s.secrets.includes(sec?.id) ? sec.name : 'Undiscovered')}${row('Overtime monster', s.monsters.includes(beast?.id) ? beast.name : 'Undiscovered')}</ul>${ARMS.filter(a => a.stage === x.id || (a.boss && x.bosses.includes(a.boss))).map(a => { const w = byId(WEAPONS, a.id), off = shut(s, a.id); return `<button class="ln arm-ln${off ? ' off' : ''}" data-link="weapon:${w.id}">${pic(w.icon)}<span><b>${w.name}</b>${off ? `${goalText(s, a.id, met)}${partText(s, a.id) ? `. ${partText(s, a.id)}` : ''}` : 'Weapon unlocked'}</span></button>`; }).join('')}`;
    },
    folk: x => { const seen = l => l.filter(o => env.visible(o.butt)); return folk([['Home Turf', 'door', seen(turf(x))], ['Resistant', 'shield', seen(sturdy(x))], ['Vulnerable', 'hazard', seen(weaklings(x))]]); },
  };
  /** How your butt and this place get along. */
  function fitness(x) { const b = byId(BUTTS, save().butt) || BUTTS[0], h = homeOf(b, x), w = weakOf(b, x); return h ? `<div class="st-fit good">${pic('door')}<div><b>Home Turf for ${b.name}</b><p>${h.why}</p></div></div>` : w ? `<div class="st-fit bad">${pic('hazard')}<div><b>${b.name} is vulnerable here</b><p>${w.why}</p></div></div>` : ''; }
  function html() { wideNow = wide(); return ui.view ? page(nowAt()) : choose(); }

  // ---- Painting ----------------------------------------------------------------------
  const fit = (el, most = 1.75, r = el.getBoundingClientRect()) => { const d = Math.min(devicePixelRatio || 1, most), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } };
  const art = (el, t, r) => { const x = byId(STAGES, el.dataset.art); fit(el, 1.5, r); scene(el, x, t, { small: true, calm: env.calm(), locked: !open(x) }); };
  const big = (el, t) => { const x = nowAt(), s = save(), b = byId(BUTTS, s.butt) || BUTTS[0]; fit(el, 1.5); scene(el, x, t, { calm: env.calm(), locked: !open(x), butt: b, fit: s.worn, known: id => discovered(s, x, id), still: wideNow, span: wideNow ? 60 : 0, cam: wideNow ? { z: 1.22, x: .33, y: .72 } : undefined }); };
  const faces = () => env.root().querySelectorAll('[data-boss]').forEach(el => foePortrait(el.querySelector('canvas'), byId(EVERY, el.dataset.boss), el.classList.contains('dark')));
  function after() {
    const t = performance.now() / 1000, r = env.root(); cards = [...r.querySelectorAll('[data-art]')]; for (const el of cards) el.fresh = true; faces(); act = null; const v = $('#stView'); if (v) big(v, t); for (const [el, r] of inSight(cards, $('#rsBody'))) { art(el, t, r); el.fresh = false; } const six = $('.sg-six'); if (six) flips(six, d => leaf(d));
    const s = save(); if (s.lastWin && !s.lastWin.seen) { s.lastWin.seen = true; env.persist(); }
    if ($('.st-ribbon') && !cutAt) { cutAt = performance.now(); env.fx('ribbon'); }

  }
  let rest = 0; const seen = el => { const b = $('#rsBody').getBoundingClientRect(), r = el.getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom; };
  /** Every frame: the picture you are looking at, and one or two of the cards, taking turns. */
  function frame(now) {
    const t = now / 1000, v = $('#stView'); if (wideNow !== wide()) { env.redraw(); return; }
    if (hop.length && now > hop[0].at) { const { x, last } = hop.shift(); if (last) pick(x); else { const i = list().indexOf(x); if (Math.floor(i / PAGE) !== ui.page) { ui.page = Math.floor(i / PAGE); env.redraw(); } mark(x); env.fx('reel1', .5); } }
    if (cutAt && now > cutAt + 2300) { cutAt = 0; const s = save(); env.root().querySelectorAll('.st-ribbon').forEach(el => { s.opened.push(el.closest('[data-card]').dataset.card); el.remove(); }); env.persist(); }
    if (act) { const u = t - act.at; if (u > 1.5 || env.calm()) { foePortrait(act.el, act.def, act.dark); act = null; } else if (!act.dark) bossPreview(act.el, act.def, t, { act: u < .9 ? 'hurt' : 'taunt' }); }
    if (env.calm()) { if (v && off(v)) big(v, t); for (const el of cards) if (el.fresh && seen(el)) { el.fresh = false; art(el, t); } return; }
    odd = !odd; if (v && odd) big(v, t);
    const hot = cards.find(el => el.parentElement.matches(':hover,:focus-visible')), up = cards.filter(seen); if (hot && !odd) art(hot, t); if (env.slow() && ++rest % 3) return; for (let i = 0; i < (up.length > 6 ? 2 : 1); i++) { const el = up[turn++ % (up.length || 1)]; if (el && el !== hot) { art(el, t); el.fresh = false; } }
  }

  // ---- Touching things ---------------------------------------------------------------
  const mark = x => env.root().querySelectorAll('.sg-card').forEach(el => el.classList.toggle('hop', el.dataset.card === x.id));
  const refresh = () => env.redraw();
  function leaf(d) { const p = Math.max(0, Math.min(leaves() - 1, ui.page + d)); if (p === ui.page || ui.view) return; const had = document.activeElement, by = had?.dataset.act, card_ = had?.matches('.sg-card'); ui.page = p; ui.at = ''; env.fx('swish', .35); env.redraw(); const l = env.root().querySelectorAll('.sg-card'); if (card_) l[d > 0 ? 0 : l.length - 1].focus({ preventScroll: true }); else if (by) ($(`[data-act=${by}]:not(:disabled)`) || l[0])?.focus({ preventScroll: true }); }
  /** Opens the page of a stage. */
  function pick(x) { ui.at = x.id; ui.view = 'one'; ui.pane = ''; env.fx('amb-' + x.id); env.redraw(); env.first(); }
  function take(x = nowAt()) { if (!open(x)) return; save().stage = x.id; env.persist(); env.fx('ready', .7); env.chosen('stage'); }
  function random() {
    const pool = list().filter(x => open(x) && x.id !== save().stage); if (!pool.length) return; const x = pool[Math.floor(Math.random() * pool.length)], now = performance.now(); if (env.calm() || pool.length < 3) return pick(x);
    hop = Array.from({ length: 8 }, (_, i) => ({ at: now + i * 65 + i * i * 5, x: pool[Math.floor(Math.random() * pool.length)] })); hop.push({ at: now + 900, x, last: true });
  }
  /** True if the tap was meant for this screen. */
  function click(d, el) {
    if (d.stage) { hop = []; pick(byId(STAGES, d.stage)); return true; }
    if (d.fav) { const s = save(), id = d.fav, on = !s.favs.includes(id); s.favs = on ? [...s.favs, id] : s.favs.filter(q => q !== id); env.persist(); env.fx('swish', .6); el.setAttribute('aria-pressed', on); return true; }
    if (d.filter) { ui.filter = d.filter; ui.page = 0; ui.at = ''; hop = []; env.redraw(); return true; }
    if (d.group) { ui.group = +d.group; env.fx('swish', .4); env.redraw(); $(`[data-group="${d.group}"]`)?.focus({ preventScroll: true }); return true; }
    if (d.pane) { ui.pane = d.pane; ui.group = 0; env.fx('swish', .4); env.redraw(); env.first(); return true; }
    if (d.boss) { const def = byId(EVERY, d.boss), dark = el.classList.contains('dark'); if (act) foePortrait(act.el, act.def, act.dark); act = { el: el.querySelector('canvas'), def, dark, at: performance.now() / 1000 }; $('.st-who').innerHTML = dark ? 'You have not met this one yet.' : `${def.quote ? `"${def.quote}" ` : ''}<button class="ln word" data-link="boss:${def.id}">Open the boss file</button>`; el.classList.remove('poke'); void el.offsetWidth; el.classList.add('poke'); if (!dark) env.voice(def); return true; }
    const own = { unhunt() { ui.hunt = ''; ui.page = 0; env.redraw(); }, random, takeStage: () => take(), pageBack: () => leaf(-1), pageNext: () => leaf(1) }[d.act]; own?.(); return !!own;
  }
  /** Every room is painted once. Doing that beforehand, one at a time, keeps the first visit quick. */
  const warm = () => { const el = document.createElement('canvas'); el.width = 320; el.height = 180; const jobs = [() => { const shown = [...html().matchAll(/data-boss="(\w+)"/g)].map(m => byId(EVERY, m[1])).filter(Boolean); jobs.push(...shown.map(d => () => foePortrait(el, d))); }, () => scene(el, nowAt(), 0, { butt: byId(BUTTS, save().butt) || BUTTS[0], fit: save().worn }), ...STAGES.map(x => () => scene(el, x, 0, { small: true }))]; return jobs; };
  return { ui, html, after, warm, frame, click, refresh, at: nowAt, open(id, kind, back) { ui.at = id; if (!back) { ui.filter = 'all'; ui.view = 'one'; ui.pane = ''; } ui.page = Math.floor(STAGES.findIndex(x => x.id === id) / PAGE); },
    close() { if (!ui.view || (!ui.pane && env.linked())) return false; if (ui.pane) { const was = ui.pane; ui.pane = ''; env.redraw(); $(`[data-pane="${was}"]`)?.focus({ preventScroll: true }); } else { ui.view = ''; env.redraw(); env.first(); } return true; },
    hunt(id) { ui.hunt = id; ui.view = ''; ui.at = ''; ui.page = 0; if (['daily', 'rush'].includes(ui.mode)) ui.mode = 'standard'; }, visit() { ui.at = save().stage; ui.view = ui.pane = ui.hunt = ''; ui.filter = 'all'; ui.page = Math.floor(STAGES.findIndex(x => x.id === ui.at) / PAGE); hop = []; }, room: () => ui.view ? '' : 'stages', title: () => ui.view ? '' : 'Stages', kind: () => ({ standard: '', sandbox: 'test' }[ui.mode] ?? ui.mode) };
}
