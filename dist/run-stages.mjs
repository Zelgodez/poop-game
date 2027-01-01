// The Stages tab: game modes, filters, the grid of cards, and everything about the stage you picked. On a wide screen that
// is a panel on the right that stays put; on a small one a sheet that slides up. What it all means is in run-mastery.mjs,
// the pictures are in run-scenes.mjs. run.mjs hands over `env`: the save and a few of its own helpers.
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
import { inSight } from './run-parts.mjs';

const TICK = '<svg class="st-tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.5l3.5 3.5L17 8.5"/></svg>';
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C4 15 2 11 3 7.500 4 4 9 3 12 7c3-4 8-3 9 .5 1 3.500-1 7.500-9 13z"/></svg>';
const RIBBON = '<span class="st-ribbon" aria-hidden="true"><i></i><i></i><svg viewBox="0 0 60 60"><g class="a"><path d="M30 34L46 4l5 3-15 31z"/><circle cx="22" cy="46" r="8"/></g><g class="b"><path d="M30 34L14 4 9 7l15 31z"/><circle cx="38" cy="46" r="8"/></g></svg></span>';
const TOLD = {
  standard: () => '', endless: e => `<b>No finish line.</b> The win screen never stops you, and a monster turns up every fifteen minutes. ${e.save.endless[e.at.id] ? `Your longest here: ${e.clock(e.save.endless[e.at.id])}.` : 'It keeps a record of its own.'}`,
  daily: e => { const d = e.day; return `<b>The same for everybody today.</b> You play ${d.butt.name} in ${d.stage.name}, with ${d.twist.name}. ${e.save.daily.day === d.day ? `Your best today: ${e.save.daily.best} points.` : 'You have not tried it yet.'}<span class="rs-chips">${e.chips(describe(d.twist.mods))}</span>`; },
  rush: e => `<b>${e.rushLength} bosses in a row.</b> Nothing else gets in the way. ${e.save.rush ? `Your best: ${e.save.rush} of ${e.rushLength}.` : ''}`,
  sandbox: e => `<b>For trying things out.</b> Nothing from a test run is saved.`,
};
const START = { standard: 'START RUN', daily: 'START DAILY RUN', rush: 'START BOSS RUSH', endless: 'START ENDLESS RUN', sandbox: 'START TEST RUN' };

export function stageScreen(env) {
  const ui = { mode: 'standard', filter: 'all', at: '', sheet: false, soft: false, more: false, hunt: '' }, { $, pic, clock, chips } = env;
  let cards = [], turn = 0, act = null, wideNow = null, odd = false, hop = [], cutAt = 0;
  const save = () => env.save(), open = x => env.stageOpen(STAGES.indexOf(x)), nowAt = () => ui.mode === 'daily' ? env.daily().stage : byId(STAGES, ui.at) || byId(STAGES, save().stage);
  const wide = () => { const r = env.root(), k = env.zoom(); return r.clientWidth / k >= 900 && r.clientHeight / k >= 540; };
  const pips = n => `<span class="st-pips" role="img" aria-label="Difficulty ${n} of 5, ${HARD[n]}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}">${pic('flame')}</i>`).join('')}</span><small class="st-hard h${n}">${HARD[n]}</small>`;
  /** Stages worth a visit, from the bounty and the tracked goals. */
  const tips = () => { const s = save(), d = s.bounty && byId(EVERY, s.bounty); return suggested(s, open, d ? places(d).map(h => h.stage.id) : [], s.tracked.map(id => byId(GOALS, id)).filter(Boolean).map(g => pageOf(g)?.[0] || '').filter(l => l.startsWith('stage:'))); };
  const prey = () => ui.hunt && byId(EVERY, ui.hunt), haunts = () => prey() ? places(prey()).map(h => h.stage.id) : [];
  const best = x => save().reached[x.id] || 0, lockText = x => `Survive ${clock(env.unlockTime)} in ${byId(STAGES, env.before(STAGES.indexOf(x))).name}`;
  const list = () => ui.filter === 'recent' ? save().recent.map(id => byId(STAGES, id)).filter(Boolean) : ui.filter === 'pick' ? tips().map(o => o.x) : STAGES.filter(x => passes(ui.filter, save(), x, open(x)));

  // ---- One card -------------------------------------------------------------------
  function card(x) {
    const s = save(), on = open(x), got = medals(s, x), n = got.filter(m => m.done).length, at = nowAt() === x, fav = s.favs.includes(x.id), won = s.lastWin?.stage === x.id, fresh = on && !s.allStages && !s.opened.includes(x.id), tip = tips().find(o => o.x === x), found = s.news.crap.filter(id => byId(EVERY, id) && places(byId(EVERY, id)).some(h => h.stage === x)).length, hit = haunts().includes(x.id);
    return `<div class="st-card${at ? ' on' : ''}${on ? '' : ' shut'}${n === 5 ? ' master' : ''}${ui.hunt ? hit ? ' prey' : ' dim' : ''}" data-card="${x.id}" style="--l:${x.accent}"><button data-stage="${x.id}" aria-pressed="${at}" aria-label="${x.name}. ${on ? `Difficulty ${PLACES[x.id].hard} of 5. ${best(x) ? `Best ${clock(best(x))}` : 'Not played yet'}. ${n} of 5 medals` : `Locked. ${lockText(x)}`}"><canvas data-art="${x.id}"></canvas>${TICK}<b>${x.name}</b><span class="st-line">${pips(PLACES[x.id].hard)}</span><span class="st-line two"><small>${pic('hourglass')} ${lasts(x, ui.mode, env.rushLength)}</small><small>${on ? best(x) ? `Best ${clock(best(x))}` : 'New to you' : 'Locked'}</small></span>${on ? `<span class="st-medals">${got.map(m => `<span class="${m.id}${m.done ? ' got' : ''}" title="${m.name}: ${m.need}${m.done ? '. Earned' : ''}">${pic(medalPin(m.id, m.done, m.done ? 'star' : ''))}</span>`).join('')}</span>` : `<span class="st-need">${lockText(x)}</span>`}</button><button data-fav="${x.id}" aria-pressed="${fav}" aria-label="${fav ? 'Remove' : 'Add'} ${x.name} ${fav ? 'from' : 'to'} favorites">${HEART}</button>${won ? `<span class="st-stamp${s.lastWin.seen ? '' : ' slam'}" aria-hidden="true">Beaten</span>` : ''}${tip && !ui.hunt ? `<span class="st-tip">${tip.why}</span>` : ''}${hit ? `<span class="st-tip hunt">${pic('poster')} ${prey().monster || !places(prey()).find(h => h.stage === x).at ? 'Hides here' : `Here at ${clock(places(prey()).find(h => h.stage === x).at)}`}</span>` : ''}${found ? `<i class="nb st-new" aria-label="${found} new in the Crapendium">${found}</i>` : ''}${fresh ? RIBBON : ''}</div>`;
  }
  const grid = () => { const l = list(); return l.length ? l.map(card).join('') : `<p class="st-none">${{ fav: 'No favorites yet. Tap the heart on a stage to keep it here.', unbeaten: 'You have beaten every stage.', recent: 'You have not played anywhere yet.', pick: 'Nothing special today. Go wherever you like.', unmastered: 'Every stage is mastered. There is nothing left to prove.' }[ui.filter] || 'Nothing here.'}</p>`; };

  // ---- Everything about one stage ------------------------------------------------------
  /** The other two ways a butt and a stage can go together. Your own butt is always spelled out. */
  const folk = (name, icon, every, mine, all = every.filter(o => env.visible(o.butt))) => all.length ? `<h5 class="st-kind ${icon}">${pic(icon)} ${name}</h5><ul class="st-folk">${all.map(o => `<li class="${o.butt.id === mine ? 'me' : ''}">${pic('butt:' + o.butt.id)}<span><b>${o.butt.name}</b> ${o.why}</span></li>`).join('')}</ul>` : '';
  function panel() {
    const s = save(), x = nowAt(), p = PLACES[x.id], on = open(x) || ui.mode === 'daily', got = medals(s, x), extra = describe(x.mods), home = turf(x).filter(h => env.visible(h.butt)), goals = objectives(s, x), items = wardrobe(x), have = items.filter(o => s.outfits.includes(o.id)).length, down = x.bosses.filter(id => s.trophies[id]?.n || Object.values(s.stats.butts).some(b => b.kinds?.[id])).length, sec = secretOf(x), beast = beastOf(x), day = env.daily(), told = TOLD[ui.mode]({ save: s, at: x, day, clock, chips, rushLength: env.rushLength });
    const row = (name, val, of) => `<li><span>${name}</span><b>${val}</b>${of ? `<i style="--p:${val.split(' ')[0] / of}"></i>` : ''}</li>`;
    return `<div class="st-in"><div class="st-view"><canvas id="stView" role="img" aria-label="${x.name}, with your butt walking around in it"></canvas></div><h3 id="stName">${x.name}</h3><p class="st-tag">"${p.line}"</p>${on ? '' : `<p class="st-shut">${pic('lock')} <span><b>Locked.</b> ${lockText(x)} to open it.${s.reached[env.before(STAGES.indexOf(x))] ? ` You got to ${clock(s.reached[env.before(STAGES.indexOf(x))])}.` : ''}</span></p>`}${told ? `<div class="st-mode">${told}${ui.mode === 'sandbox' ? tools(x) : ''}</div>` : ''}
      ${ui.mode === 'daily' ? '' : fitness(x)}${ui.mode !== 'daily' && !reachable(s, x.id, ui.mode) ? `<div class="st-fit warn">${pic('poster')}<div><b>Your bounty is not here</b><p>${met(s, byId(EVERY, s.bounty)) ? byId(EVERY, s.bounty).name : 'Whoever it is'} never comes to this place.</p></div><button data-link="hunt:${s.bounty}">Find Stage</button></div>` : ''}
      <dl class="st-facts"><div><dt>Difficulty</dt><dd>${pips(p.hard)}</dd></div><div><dt>Run</dt><dd>${lasts(x, ui.mode, env.rushLength)}</dd></div><div><dt>Best survival</dt><dd>${best(x) ? clock(best(x)) : 'None'}</dd></div><div><dt>Victories</dt><dd>${victories(s, x)}</dd></div></dl>
      <ul class="st-cups">${got.map(m => `<li class="${m.id}${m.done ? ' got' : ''}"><i>${pic(medalPin(m.id, m.done, x.icon))}</i><b>${m.name}</b><small>${m.need}</small><span class="st-hid">${m.done ? 'Earned' : 'Not yet'}</span></li>`).join('')}</ul>${on && nextMedal(s, x) ? `<div class="st-next">${pic(medalPin(nextMedal(s, x).id, false, x.icon))}<div><span>Next: <b>${nextMedal(s, x).name}</b><em>${nextMedal(s, x).text}</em></span><i style="--n:${nextMedal(s, x).part}"></i></div></div>` : on ? '<p class="st-all">Every medal is yours.</p>' : ''}
      <div class="st-two"><section><h4>Hazards</h4><ul class="st-perils">${p.perils.map(([i, w]) => `<li>${pic(i)} ${w}</li>`).join('')}</ul></section><section><h4>Modifiers</h4><div class="rs-chips">${extra.length ? chips(extra) : '<span>None</span>'}</div></section></div>
      <h4>${pic('door')} Home Turf</h4>${home.length ? `<ul class="st-turf">${home.map(h => `<li class="${h.butt.id === s.butt ? 'me' : ''}">${pic('butt:' + h.butt.id)}<span><b>${h.butt.name}</b> ${h.why}</span></li>`).join('')}</ul>` : ''}${folk('Resistant', 'shield', sturdy(x), s.butt)}${folk('Vulnerable', 'hazard', weaklings(x), s.butt)}
      <h4>Boss lineup</h4><div class="st-bosses">${x.bosses.map((id, i) => { const d = byId(EVERY, id), met = discovered(s, x, id); return `<button data-boss="${id}" class="${met ? '' : 'dark'}" aria-label="${met ? d.name : 'Not met yet'}, ${clock(slotsOf(x)[i].at)}"><canvas width="112" height="112"></canvas><small>${clock(slotsOf(x)[i].at)}</small></button>`; }).join('')}</div><p class="st-who" role="status">Tap a boss to poke it.</p>
      <h4>Collection</h4><ul class="st-have">${row('Bosses defeated', `${down} / ${x.bosses.length}`, x.bosses.length)}${row('Cosmetics collected', `${have} / ${items.length}`, items.length)}${row('Secret boss', s.secrets.includes(sec?.id) ? sec.name : 'Undiscovered')}${row('Overtime monster', s.monsters.includes(beast?.id) ? beast.name : 'Undiscovered')}</ul>${ARMS.filter(a => a.stage === x.id || (a.boss && x.bosses.includes(a.boss))).map(a => { const w = byId(WEAPONS, a.id), off = shut(s, a.id); return `<button class="ln arm-ln${off ? ' off' : ''}" data-link="weapon:${w.id}">${pic(w.icon)}<span><b>${w.name}</b> ${off ? `${goalText(s, a.id, met)}${partText(s, a.id) ? `. ${partText(s, a.id)}` : ''}` : 'Weapon unlocked'}</span></button>`; }).join('')}
      <details class="st-goals" ${ui.more ? 'open' : ''}><summary>Mastery objectives <small>${goals.filter(o => o.done).length} / ${goals.length}</small></summary><ul>${goals.map(o => `<li class="${o.done ? 'got' : ''}">${pic(o.done ? 'check' : 'todo')}<span>${o.text}</span>${o.of > 1 ? `<b>${o.have} / ${o.of}</b>` : ''}</li>`).join('')}</ul></details>
      ${['standard', 'endless', 'sandbox', 'rush'].includes(ui.mode) ? env.heat() : ''}</div><div class="st-go">${go(x)}</div>`;
  }
  /** How your butt and this place get along. */
  function fitness(x) { const b = byId(BUTTS, save().butt) || BUTTS[0], h = homeOf(b, x), w = weakOf(b, x), swap = `<button data-tab="butts">Change Butt</button>`; return h ? `<div class="st-fit good">${pic('door')}<div><b>Home Turf Advantage</b><p>${b.name}: ${h.why}</p></div>${swap}</div>` : w ? `<div class="st-fit bad">${pic('hazard')}<div><b>Unfavorable Conditions</b><p>${b.name}: ${w.why}</p></div>${swap}</div>` : `<div class="st-fit">${pic('butt:' + b.id)}<div><b>${b.name}</b><p>Nothing special for this butt here.</p></div>${swap}</div>`; }
  const tools = x => `<h5>Sandbox tools</h5><div class="st-tools"><button data-act="allStages">${save().allStages ? 'Lock stages again' : 'Unlock all stages'}</button><button data-act="allArms">${shutNow(save()).length ? 'Unlock all weapons' : 'Lock weapons again'}</button><button data-act="skipTo" ${open(x) ? '' : 'disabled'}>Jump to ${clock(monsterAt(x))}</button><button class="rs-switch" role="switch" data-act="soft" aria-checked="${ui.soft}"><span>Take no damage</span><i></i></button><button data-act="exit">Leave for the Butt Simulator</button></div>`;
  /** The one green button, whatever it has to say right now. */
  function go(x = nowAt(), short = false) {
    const b = byId(BUTTS, save().butt) || BUTTS[0]; if (ui.mode !== 'daily' && !env.owned(b)) return env.unlock(b);
    if (ui.mode !== 'daily' && !open(x)) return `<button class="go" data-act="start" disabled>LOCKED</button>`;
    return `<button class="go" data-act="start">${short ? 'START' : START[ui.mode]}</button>`;
  }

  function html() {
    wideNow = wide(); if (!byId(STAGES, ui.at)) ui.at = save().stage;
    return `<div class="st-modes" role="radiogroup" aria-label="Game mode">${MODES.map(([id, n, i]) => `<button role="radio" data-mode="${id}" aria-checked="${ui.mode === id}">${pic(i)}<span>${n}</span></button>`).join('')}</div>
      <div class="st-wrap ${wideNow ? 'wide' : ''}"><div class="rs-scroll"><div class="st-filters"><div>${FILTERS.map(([id, n]) => `<button data-filter="${id}" aria-pressed="${ui.filter === id}">${n}</button>`).join('')}</div><button data-act="random">${pic('dice')}<span>Random Stage</span></button></div>${ui.hunt ? `<div class="st-hunt" role="status">${pic('poster')}<span>Looking for <b>${met(save(), prey()) ? prey().name : 'somebody unknown'}</b>. ${haunts().length === 1 ? 'There is one place to find it' : `There are ${haunts().length} places to find it`}.</span><button data-act="unhunt">Show all</button></div>` : ''}<div class="st-grid">${grid()}</div></div>${wideNow ? `<aside class="st-panel" aria-labelledby="stName">${panel()}</aside>` : ''}</div>${wideNow ? '' : ui.sheet ? `<button class="st-back" data-act="unsheet" aria-label="Back to the stages" tabindex="-1"></button><div class="st-sheet" role="dialog" aria-modal="true" aria-labelledby="stName"><button class="st-grab" data-act="unsheet" aria-label="Back to the stages"><i></i></button>${panel()}</div>` : ''}`;
  }

  // ---- Painting ----------------------------------------------------------------------
  const fit = (el, most = 1.75, r = el.getBoundingClientRect()) => { const d = Math.min(devicePixelRatio || 1, most), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } };
  const art = (el, t, r) => { const x = byId(STAGES, el.dataset.art); fit(el, 1.5, r); scene(el, x, t, { small: true, calm: env.calm(), locked: !open(x) }); };
  const big = (el, t, small) => { const x = nowAt(), d = env.daily(), s = save(); fit(el); scene(el, x, t, { small, calm: env.calm(), locked: !open(x) && ui.mode !== 'daily', butt: ui.mode === 'daily' ? d.butt : byId(BUTTS, s.butt) || BUTTS[0], fit: s.worn, known: id => discovered(s, x, id) }); };
  const faces = () => env.root().querySelectorAll('[data-boss]').forEach(el => foePortrait(el.querySelector('canvas'), byId(EVERY, el.dataset.boss), el.classList.contains('dark')));
  function after() {
    const t = performance.now() / 1000, r = env.root(); cards = [...r.querySelectorAll('[data-art]')]; for (const el of cards) el.fresh = true; faces(); act = null; const v = $('#stView'); if (v) big(v, t); if (null) big(null, t, true); for (const [el, r] of inSight(cards, $('.st-wrap .rs-scroll'))) { art(el, t, r); el.fresh = false; }
    $('.st-goals')?.addEventListener('toggle', e => { ui.more = e.target.open; }); const s = save(); if (s.lastWin && !s.lastWin.seen) { s.lastWin.seen = true; env.persist(); }
    if ($('.st-ribbon') && !cutAt) { cutAt = performance.now(); env.fx('ribbon'); }
    if ($('.st-sheet')) { for (const q of ['.rs-top', '.rs-tabs', '.st-modes', '.st-wrap']) $(q).inert = true; swipe($('.st-sheet')); }
  }
  let rest = 0; const seen = el => { const b = $('.st-wrap .rs-scroll').getBoundingClientRect(), r = el.getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom; };
  /** Every frame: the picture you are looking at, and one or two of the cards, taking turns. */
  function frame(now) {
    const t = now / 1000, v = $('#stView'); if (wideNow !== wide()) { ui.sheet = false; env.redraw(); return; }
    if (hop.length && now > hop[0].at) { const { x, last } = hop.shift(); mark(x); if (last) pick(x, true); else env.fx('reel1', .5); }
    if (cutAt && now > cutAt + 2300) { cutAt = 0; const s = save(); env.root().querySelectorAll('.st-ribbon').forEach(el => { s.opened.push(el.parentNode.dataset.card); el.remove(); }); env.persist(); }
    if (act) { const u = t - act.at; if (u > 1.5 || env.calm()) { foePortrait(act.el, act.def, act.dark); act = null; } else if (!act.dark) bossPreview(act.el, act.def, t, { act: u < .9 ? 'hurt' : 'taunt' }); }
    if (env.calm()) { for (const el of cards) if (el.fresh && seen(el)) { el.fresh = false; art(el, t); } return; }
    odd = !odd; if (v && odd) big(v, t); else if (!v && odd && null) big(null, t, true); if (ui.sheet && !wideNow) return;
    const hot = cards.find(el => el.closest('.st-card').matches(':hover,:focus-within')), up = cards.filter(seen); if (hot && !odd) art(hot, t); if (env.slow() && ++rest % 3) return; for (let i = 0; i < (up.length > 6 ? 2 : 1); i++) { const el = up[turn++ % (up.length || 1)]; if (el && el !== hot) { art(el, t); el.fresh = false; } }
  }

  // ---- Touching things ---------------------------------------------------------------
  const mark = x => env.root().querySelectorAll('.st-card').forEach(el => { const on = el.dataset.card === x.id; el.classList.toggle('on', on); el.querySelector('[data-stage]').setAttribute('aria-pressed', on); });
  /** The panel, the bar and the cards, without starting the whole screen over. */
  function refresh(top) { const p = $('.st-panel') || $('.st-sheet'), y = p?.querySelector('.st-in').scrollTop || 0; if ($('.st-panel')) { p.innerHTML = panel(); p.querySelector('.st-in').scrollTop = top ? 0 : y; } env.bar(); act = null; faces(); const t = performance.now() / 1000; if ($('#stView')) big($('#stView'), t); if (null) big(null, t, true); $('.st-goals')?.addEventListener('toggle', e => { ui.more = e.target.open; }); }
  function pick(x, show = false) {
    const s = save(); if (ui.mode === 'daily') { ui.mode = 'standard'; env.root().querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-checked', b.dataset.mode === 'standard')); }
    ui.at = x.id; if (open(x)) { s.stage = x.id; env.persist(); } mark(x); env.fx('amb-' + x.id); if (show) env.root().querySelector(`[data-card="${x.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: env.calm() ? 'auto' : 'smooth' });
    if (!wideNow && !show) sheet(true); else refresh(true);
  }
  function sheet(on) { ui.sheet = on; env.redraw(); const el = on ? $('.st-sheet .go:not(:disabled)') || $('.st-grab') : env.root().querySelector(`[data-stage="${nowAt().id}"]`); el?.focus({ preventScroll: true }); }
  /** Pull the sheet down to put it away. */
  function swipe(el) {
    let y0 = null, dy = 0, t0 = 0; const inner = el.querySelector('.st-in'); el.addEventListener('touchstart', e => { y0 = inner.scrollTop <= 0 || e.target.closest('.st-grab') ? e.touches[0].clientY : null; dy = 0; t0 = e.timeStamp; }, { passive: true });
    el.addEventListener('touchmove', e => { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy < -4) { y0 = null; el.style.transform = ''; return; } if (dy > 4) { if (e.cancelable) e.preventDefault(); el.style.transition = 'none'; el.style.transform = `translateY(${dy}px)`; } }, { passive: false });
    const end = e => { if (y0 === null) return; y0 = null; el.style.transition = ''; if (dy > 110 || (dy > 40 && dy / (e.timeStamp - t0) > .5)) { sheet(false); } else el.style.transform = ''; }; el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  }
  function random() {
    const pool = list().filter(x => open(x) && x !== nowAt()); if (!pool.length) return; const x = pool[Math.floor(Math.random() * pool.length)], now = performance.now(); if (env.calm() || pool.length < 3) return pick(x, true);
    hop = Array.from({ length: 8 }, (_, i) => ({ at: now + i * 65 + i * i * 5, x: pool[Math.floor(Math.random() * pool.length)] })); hop.push({ at: now + 900, x, last: true });
  }
  /** True if the tap was meant for this screen. */
  function click(d, el) {
    if (d.stage) { hop = []; pick(byId(STAGES, d.stage)); return true; }
    if (d.fav) { const s = save(), on = !s.favs.includes(d.fav), n = byId(STAGES, d.fav).name; s.favs = on ? [...s.favs, d.fav] : s.favs.filter(id => id !== d.fav); env.persist(); env.fx('swish', .6); el.setAttribute('aria-pressed', on); el.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${n} ${on ? 'from' : 'to'} favorites`); if (ui.filter === 'fav') env.redraw(); return true; }
    if (d.filter) { ui.filter = d.filter; hop = []; env.redraw(); $('.st-wrap .rs-scroll').scrollTop = 0; return true; }
    if (d.mode) { ui.mode = d.mode; hop = []; env.redraw(); if (!wideNow && d.mode !== 'standard') sheet(true); return true; }
    if (d.boss) { const def = byId(EVERY, d.boss), dark = el.classList.contains('dark'); if (act) foePortrait(act.el, act.def, act.dark); act = { el: el.querySelector('canvas'), def, dark, at: performance.now() / 1000 }; $('.st-who').innerHTML = dark ? 'You have not met this one yet.' : `<b>${def.name}</b> ${def.quote ? `"${def.quote}"` : ''}`; el.classList.remove('poke'); void el.offsetWidth; el.classList.add('poke'); if (!dark) env.voice(def); return true; }
    const own = { unhunt() { ui.hunt = ''; env.redraw(); }, sheet: () => sheet(true), unsheet: () => sheet(false), random, soft() { ui.soft = !ui.soft; el.setAttribute('aria-checked', ui.soft); } }[d.act]; own?.(); return !!own;
  }
  /** Every room is painted once. Doing that beforehand, one at a time, keeps the first visit quick. */
  const warm = () => { const el = document.createElement('canvas'); el.width = 320; el.height = 180; const jobs = [() => { const shown = [...html().matchAll(/data-boss="(\w+)"/g)].map(m => byId(EVERY, m[1])).filter(Boolean); jobs.push(...shown.map(d => () => foePortrait(el, d))); }, () => scene(el, nowAt(), 0, { butt: byId(BUTTS, save().butt) || BUTTS[0], fit: save().worn }), ...STAGES.map(x => () => scene(el, x, 0, { small: true }))]; return jobs; };
  return { ui, html, after, warm, frame, click, refresh, at: nowAt, open(id, kind, back) { if (!back) { ui.mode = ui.mode === 'daily' ? 'standard' : ui.mode; ui.filter = 'all'; } ui.at = id; if (open(byId(STAGES, id))) { save().stage = id; env.persist(); } ui.sheet = !wide(); }, close: () => ui.sheet && !wideNow ? (sheet(false), true) : false, hunt(id) { ui.hunt = id; ui.filter = 'all'; if (ui.mode === 'daily' || ui.mode === 'rush') ui.mode = 'standard'; const x = byId(STAGES, haunts().find(q => open(byId(STAGES, q)))); if (x) { ui.at = x.id; save().stage = x.id; env.persist(); } ui.sheet = false; setTimeout(() => env.root().querySelector('.st-card.prey')?.scrollIntoView({ block: 'center' }), 0); }, visit() { ui.at = save().stage; ui.hunt = ''; ui.sheet = false; hop = []; }, kind: () => ({ standard: '', sandbox: 'test' }[ui.mode] ?? ui.mode), label: () => ({ daily: 'Start Daily Run', rush: 'Start Boss Rush', endless: `Start Endless in ${byId(STAGES, save().stage).name}`, sandbox: 'Start Test Run' }[ui.mode]) };
}
