// The Stages tab, a stage select screen: the game modes along the top, every stage in rows along the bottom, the one you picked big
// in the middle, its facts on the left, and its bosses, medals or loot on the right. All of it fits on one screen. On a phone the
// rows and the rest take turns below the picture. What it all means is in run-mastery.mjs, the pictures are in run-scenes.mjs.
// run.mjs hands over `env`: the save and a few of its own helpers.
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
import { inSight, menu, tabs, off, neat } from './run-parts.mjs';

const TICK = '<svg class="st-tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.5l3.5 3.5L17 8.5"/></svg>';
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C4 15 2 11 3 7.500 4 4 9 3 12 7c3-4 8-3 9 .5 1 3.500-1 7.500-9 13z"/></svg>';
const RIBBON = '<span class="st-ribbon" aria-hidden="true"><i></i><i></i><svg viewBox="0 0 60 60"><g class="a"><path d="M30 34L46 4l5 3-15 31z"/><circle cx="22" cy="46" r="8"/></g><g class="b"><path d="M30 34L14 4 9 7l15 31z"/><circle cx="38" cy="46" r="8"/></g></svg></span>';
const TOLD = {
  standard: () => '', endless: e => `<b>No finish line.</b> The win screen never stops you, and a monster turns up every fifteen minutes. ${e.save.endless[e.at.id] ? `Your longest here: ${e.clock(e.save.endless[e.at.id])}.` : 'It keeps a record of its own.'}`,
  daily: e => { const d = e.day; return `<b>The same for everybody today.</b> You play ${d.butt.name} in ${d.stage.name}, with ${d.twist.name}. ${e.save.daily.day === d.day ? `Your best today: ${e.save.daily.best} points.` : 'You have not tried it yet.'}<span class="rs-chips">${e.chips(describe(d.twist.mods))}</span>`; },
  rush: e => `<b>${e.rushLength} bosses in a row.</b> Nothing else gets in the way. ${e.save.rush ? `Your best: ${e.save.rush} of ${e.rushLength}.` : ''}`,
  sandbox: e => `<b>For trying things out.</b> Nothing from a test run is saved.`,
};
const START = { standard: 'START RUN', daily: 'START DAILY RUN', rush: 'START BOSS RUSH', endless: 'START ENDLESS', sandbox: 'START TEST RUN' };

export function stageScreen(env) {
  const ui = { mode: 'standard', filter: 'all', at: '', soft: false, pane: 'all', hunt: '' }, { $, pic, clock, chips } = env;
  let cards = [], turn = 0, act = null, wideNow = null, odd = false, hop = [], cutAt = 0;
  const save = () => env.save(), open = x => env.stageOpen(STAGES.indexOf(x)), nowAt = () => ui.mode === 'daily' ? env.daily().stage : byId(STAGES, ui.at) || byId(STAGES, save().stage);
  const wide = () => { const r = env.root(), k = env.zoom(); return r.clientWidth / k >= 900 && r.clientHeight / k >= 560; };
  /** Stages worth a visit, from the bounty and the tracked goals. */
  const tips = () => { const s = save(), d = s.bounty && byId(EVERY, s.bounty); return suggested(s, open, d ? places(d).map(h => h.stage.id) : [], s.tracked.map(id => byId(GOALS, id)).filter(Boolean).map(g => pageOf(g)?.[0] || '').filter(l => l.startsWith('stage:'))); };
  const prey = () => ui.hunt && byId(EVERY, ui.hunt), haunts = () => prey() ? places(prey()).map(h => h.stage.id) : [];
  const best = x => save().reached[x.id] || 0, lockText = x => `Survive ${clock(env.unlockTime)} in ${byId(STAGES, env.before(STAGES.indexOf(x))).name}`;
  const list = () => ui.filter === 'recent' ? save().recent.map(id => byId(STAGES, id)).filter(Boolean) : ui.filter === 'pick' ? tips().map(o => o.x) : STAGES.filter(x => passes(ui.filter, save(), x, open(x)));

  // ---- One card -------------------------------------------------------------------
  function card(x) {
    const s = save(), on = open(x), got = medals(s, x), n = got.filter(m => m.done).length, at = nowAt() === x, fav = s.favs.includes(x.id), won = s.lastWin?.stage === x.id, fresh = on && !s.allStages && !s.opened.includes(x.id), tip = tips().find(o => o.x === x), hit = haunts().includes(x.id);
    return `<div class="sg-card${at ? ' on' : ''}${on ? '' : ' shut'}${n === 5 ? ' master' : ''}${ui.hunt ? hit ? ' prey' : ' dim' : ''}" data-card="${x.id}"><button data-stage="${x.id}" aria-pressed="${at}" aria-label="${x.name}. ${on ? `Difficulty ${PLACES[x.id].hard} of 5. ${best(x) ? `Best ${clock(best(x))}` : 'Not played yet'}. ${n} of 5 medals${fav ? '. Favorite' : ''}` : `Locked. ${lockText(x)}`}"><canvas data-art="${x.id}"></canvas>${TICK}<b>${x.name.replace(/\S+-\S+/, '<span>$&</span>')}</b>${on ? n ? `<small>${pic('medal')}${n}</small>` : '' : `<small>${pic('lock')}</small>`}</button>${fav ? `<span class="bt-fav" aria-hidden="true">${HEART}</span>` : ''}${won && !s.lastWin.seen ? `<span class="st-stamp slam" aria-hidden="true">Beaten</span>` : ''}${tip && ui.filter === 'pick' ? `<span class="st-tip">${tip.why}</span>` : ''}${hit ? `<span class="st-tip hunt">${pic('poster')} ${prey().monster || !places(prey()).find(h => h.stage === x).at ? 'Hides here' : `Here at ${clock(places(prey()).find(h => h.stage === x).at)}`}</span>` : ''}${fresh ? RIBBON : ''}</div>`;
  }
  const dice = `<div class="sg-card dice"><button data-act="random" aria-label="Pick one at random">${pic('dice')}<b>Random</b></button></div>`;
  const grid = () => { const l = list(); return l.length ? l.map(card).join('') + dice : `<p class="st-none">${{ fav: 'No favorites yet. Every stage has a heart next to its name.', unbeaten: 'You have beaten every stage.', recent: 'You have not played anywhere yet.', pick: 'Nothing special today. Go wherever you like.', unmastered: 'Every stage is mastered. There is nothing left to prove.' }[ui.filter] || 'Nothing here.'}</p>`; };

  // ---- Everything about one stage ------------------------------------------------------
  /** The other two ways a butt and a stage can go together. Your own butt is always spelled out. */
  /** Faces of the butts this place is good or bad for. Touching one says why. */
  const folk = (name, icon, every, mine, all = every.filter(o => env.visible(o.butt))) => all.length ? `<section><h5 class="st-kind ${icon}">${pic(icon)} ${name}</h5><div class="st-kins">${all.map(o => `<button data-kin="${o.butt.id}" data-why="${o.why}" class="${o.butt.id === mine ? 'me' : ''}" aria-label="${o.butt.name}. ${o.why}">${pic('butt:' + o.butt.id)}</button>`).join('')}</div></section>` : '';
  const faced = (s, x) => `<div class="st-bosses">${x.bosses.map((id, i) => { const d = byId(EVERY, id), met = discovered(s, x, id); return `<button data-boss="${id}" class="${met ? '' : 'dark'}" aria-label="${met ? d.name : 'Not met yet'}, ${clock(slotsOf(x)[i].at)}"><canvas width="112" height="112"></canvas><small>${clock(slotsOf(x)[i].at)}</small></button>`; }).join('')}</div><p class="st-who" role="status">Tap a boss to poke it.</p>`;
  /** The place itself: name, the facts, what to look out for and how your butt likes it. */
  function who(x = nowAt(), s = save()) {
    const on = open(x) || ui.mode === 'daily', p = PLACES[x.id];
    return `<div class="pk-name"><h3 id="stName">${x.name}</h3><p>${p.line}</p><button class="hrt" data-fav="${x.id}" aria-pressed="${s.favs.includes(x.id)}" aria-label="Favorite">${HEART}</button></div>${on ? '' : `<p class="st-shut">${pic('lock')} <span><b>Locked.</b> ${lockText(x)} to open it.${s.reached[env.before(STAGES.indexOf(x))] ? ` You got to ${clock(s.reached[env.before(STAGES.indexOf(x))])}.` : ''}</span></p>`}
      <dl class="pk-rate four"><div><dt>Difficulty</dt><dd title="${HARD[p.hard]}"><span class="bt-dots bt-heat" role="img" aria-label="Difficulty ${p.hard} of 5, ${HARD[p.hard]}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= p.hard ? 'on' : ''}"></i>`).join('')}</span></dd></div><div><dt>Run</dt><dd>${lasts(x, ui.mode, env.rushLength)}</dd></div><div><dt>Best</dt><dd>${best(x) ? clock(best(x)) : 'None'}</dd></div><div><dt>Victories</dt><dd>${victories(s, x)}</dd></div></dl>${wideNow ? about(x) : ''}`;
  }
  function about(x = nowAt(), s = save()) {
    const p = PLACES[x.id], extra = describe(x.mods); return `<div class="cs-about"><ul class="st-perils">${p.perils.map(([i, w]) => `<li>${pic(i)} ${w}</li>`).join('')}</ul>${extra.length ? `<div class="rs-chips">${chips(extra)}</div>` : ''}${ui.mode === 'daily' ? '' : fitness(x)}${ui.mode !== 'daily' && !reachable(s, x.id, ui.mode) ? `<div class="st-fit warn">${pic('poster')}<div><b>Your bounty is not here</b><p>${met(s, byId(EVERY, s.bounty)) ? byId(EVERY, s.bounty).name : 'Whoever it is'} never comes to this place.</p></div><button data-link="hunt:${s.bounty}">Find Stage</button></div>` : ''}${['standard', 'endless', 'sandbox', 'rush'].includes(ui.mode) ? env.heat() : ''}</div>`;
  }
  const pages = () => [...(wideNow ? [] : [['all', 'Stages'], ['about', 'About']]), ...(wideNow && ui.mode !== 'standard' ? [['mode', MODES.find(m => m[0] === ui.mode)[1]]] : []), ['bosses', 'Bosses'], ['medals', 'Medals'], ['loot', 'Loot'], ...(wideNow ? [['folk', 'Butts']] : [])];
  const pane = () => { const l = pages().map(p => p[0]); return l.includes(ui.pane) ? ui.pane : l[0]; };
  const told = x => TOLD[ui.mode]({ save: save(), at: x, day: env.daily(), clock, chips, rushLength: env.rushLength });
  const show_ = {
    all: () => `<div class="cs-top"><span>${STAGES.filter(open).length} of ${STAGES.length} unlocked</span>${menu('filter', 'Show', FILTERS.map(([id, n]) => [id, id === 'all' ? 'All stages' : n]), ui.filter)}</div>${ui.hunt ? `<div class="st-hunt" role="status">${pic('poster')}<span>Looking for <b>${met(save(), prey()) ? prey().name : 'somebody unknown'}</b>. ${haunts().length === 1 ? 'There is one place to find it' : `There are ${haunts().length} places to find it`}.</span><button data-act="unhunt">Show all</button></div>` : ''}<div class="sg-grid" data-all="${STAGES.length + 1}" style="--n:${Math.ceil((STAGES.length + 1) / 2)}">${grid()}</div>`,
    mode: x => `<div class="st-mode">${told(x)}${ui.mode === 'sandbox' ? tools(x) : ''}</div>`,
    about: x => `${ui.mode === 'standard' ? '' : show_.mode(x)}${about(x)}${show_.folk(x)}`,
    bosses: (x, s) => faced(s, x),
    medals(x, s) { const got = medals(s, x), more = nextMedal(s, x), goals = objectives(s, x); return `<ul class="st-cups">${got.map(m => `<li class="${m.id}${m.done ? ' got' : ''}"><i>${pic(medalPin(m.id, m.done, x.icon))}</i><b>${m.name}</b><small>${m.need}</small><span class="st-hid">${m.done ? 'Earned' : 'Not yet'}</span></li>`).join('')}</ul>${open(x) && more ? `<div class="st-next"><div><span>Next: <b>${more.name}</b><em>${more.text}</em></span><i style="--n:${more.part}"></i></div></div>` : open(x) ? '<p class="st-all">Every medal is yours.</p>' : ''}<ul class="st-goals">${goals.map(o => `<li class="${o.done ? 'got' : ''}">${pic(o.done ? 'check' : 'todo')}<span>${o.text}</span>${o.of > 1 ? `<b>${o.have} / ${o.of}</b>` : ''}</li>`).join('')}</ul>`; },
    loot(x, s) {
      const items = wardrobe(x), have = items.filter(o => s.outfits.includes(o.id)).length, down = x.bosses.filter(id => s.trophies[id]?.n || Object.values(s.stats.butts).some(b => b.kinds?.[id])).length, sec = secretOf(x), beast = beastOf(x), row = (name, val, of) => `<li><span>${name}</span><b>${val}</b>${of ? `<i style="--p:${val.split(' ')[0] / of}"></i>` : ''}</li>`;
      return `<ul class="st-have">${row('Bosses defeated', `${down} / ${x.bosses.length}`, x.bosses.length)}${row('Cosmetics collected', `${have} / ${items.length}`, items.length)}${row('Secret boss', s.secrets.includes(sec?.id) ? sec.name : 'Undiscovered')}${row('Overtime monster', s.monsters.includes(beast?.id) ? beast.name : 'Undiscovered')}</ul>${ARMS.filter(a => a.stage === x.id || (a.boss && x.bosses.includes(a.boss))).map(a => { const w = byId(WEAPONS, a.id), off = shut(s, a.id); return `<button class="ln arm-ln${off ? ' off' : ''}" data-link="weapon:${w.id}">${pic(w.icon)}<span><b>${w.name}</b>${off ? `${goalText(s, a.id, met)}${partText(s, a.id) ? `. ${partText(s, a.id)}` : ''}` : 'Weapon unlocked'}</span></button>`; }).join('')}`;
    },
    folk(x) { const mine = save().butt, home = turf(x).filter(h => env.visible(h.butt)); return `<div class="st-kin">${folk('Home Turf', 'door', home, mine)}${folk('Resistant', 'shield', sturdy(x), mine)}${folk('Vulnerable', 'hazard', weaklings(x), mine)}</div><div class="st-why"><p class="st-who" role="status">Pick a butt to see why.</p>${wideNow ? '<button class="st-swap" data-tab="butts">Change Butt</button>' : ''}</div>`; },
  };
  const info = () => show_[pane()](nowAt(), save());
  /** How your butt and this place get along. */
  function fitness(x) { const b = byId(BUTTS, save().butt) || BUTTS[0], h = homeOf(b, x), w = weakOf(b, x), swap = wideNow ? '' : `<button data-tab="butts">Change Butt</button>`; return h ? `<div class="st-fit good">${pic('door')}<div><b>Home Turf Advantage</b><p>${b.name}: ${h.why}</p></div>${swap}</div>` : w ? `<div class="st-fit bad">${pic('hazard')}<div><b>Unfavorable Conditions</b><p>${b.name}: ${w.why}</p></div>${swap}</div>` : wideNow ? '' : `<div class="st-fit">${pic('butt:' + b.id)}<div><b>${b.name}</b></div>${swap}</div>`; }
  const tools = x => `<h5>Sandbox tools</h5><div class="st-tools"><button data-act="allStages">${save().allStages ? 'Lock stages again' : 'Unlock all stages'}</button><button data-act="allArms">${shutNow(save()).length ? 'Unlock all weapons' : 'Lock weapons again'}</button><button data-act="skipTo" ${open(x) ? '' : 'disabled'}>Jump to ${clock(monsterAt(x))}</button><button class="rs-switch" role="switch" data-act="soft" aria-checked="${ui.soft}"><span>Take no damage</span><i></i></button></div>`;
  /** The one green button, whatever it has to say right now. */
  function go(x = nowAt(), short = false) {
    const b = byId(BUTTS, save().butt) || BUTTS[0]; if (ui.mode !== 'daily' && !env.owned(b)) return env.unlock(b);
    if (ui.mode !== 'daily' && !open(x)) return `<button class="go" data-act="start" disabled>LOCKED</button>`;
    return `<button class="go" data-act="start">${short ? 'START' : START[ui.mode]}</button>`;
  }

  function html() {
    wideNow = wide(); if (!byId(STAGES, ui.at)) ui.at = save().stage; const x = nowAt();
    const modes = wideNow ? `<div class="st-modes" role="radiogroup" aria-label="Game mode">${MODES.map(([id, n, i]) => `<button role="radio" data-mode="${id}" aria-checked="${ui.mode === id}">${pic(i)}<span>${n}</span></button>`).join('')}</div>` : menu('mode', 'Mode', MODES.map(([id, n]) => [id, n]), ui.mode);
    const top = `${wideNow ? modes : ''}<section class="cs-pic" aria-label="Picture"><div class="pk-view"><canvas id="stView" role="img" aria-label="${x.name}, with your butt walking around in it"></canvas></div>${wideNow ? `<div class="pk-go">${go(x)}</div>` : ''}</section><section class="cs-who" aria-labelledby="stName">${who(x)}</section>`, tab = tabs(pages(), pane(), 'About this stage'), body = `<div class="cs-pane" role="tabpanel">${info()}</div>`;
    return wideNow ? `<div class="rs-scroll"><div class="pg cs sg wide">${top}<section class="cs-more">${tab}${body}</section><section class="cs-all" aria-label="Every stage">${show_.all()}</section></div></div>` : `<div class="pg cs sg">${top}<div class="cs-more">${tab}<div class="rs-scroll">${body}</div></div><div class="pk-go">${modes}${go(x, true)}</div></div>`;
  }

  // ---- Painting ----------------------------------------------------------------------
  const fit = (el, most = 1.75, r = el.getBoundingClientRect()) => { const d = Math.min(devicePixelRatio || 1, most), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } };
  const art = (el, t, r) => { const x = byId(STAGES, el.dataset.art); fit(el, 1.5, r); scene(el, x, t, { small: true, calm: env.calm(), locked: !open(x) }); };
  const big = (el, t, small) => { const x = nowAt(), d = env.daily(), s = save(); fit(el); scene(el, x, t, { small, calm: env.calm(), locked: !open(x) && ui.mode !== 'daily', butt: ui.mode === 'daily' ? d.butt : byId(BUTTS, s.butt) || BUTTS[0], fit: s.worn, known: id => discovered(s, x, id) }); };
  const faces = () => env.root().querySelectorAll('[data-boss]').forEach(el => foePortrait(el.querySelector('canvas'), byId(EVERY, el.dataset.boss), el.classList.contains('dark')));
  function after() {
    const t = performance.now() / 1000, r = env.root(); cards = [...r.querySelectorAll('[data-art]')]; for (const el of cards) el.fresh = true; faces(); act = null; const v = $('#stView'); if (v) big(v, t); for (const [el, r] of inSight(cards, $('.rs-scroll'))) { art(el, t, r); el.fresh = false; }
    const s = save(); if (s.lastWin && !s.lastWin.seen) { s.lastWin.seen = true; env.persist(); }
    if ($('.st-ribbon') && !cutAt) { cutAt = performance.now(); env.fx('ribbon'); }

  }
  let rest = 0; const seen = el => { const b = $('.rs-scroll').getBoundingClientRect(), r = el.getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom; };
  /** Every frame: the picture you are looking at, and one or two of the cards, taking turns. */
  function frame(now) {
    const t = now / 1000, v = $('#stView'); if (wideNow !== wide()) { env.redraw(); return; }
    if (hop.length && now > hop[0].at) { const { x, last } = hop.shift(); mark(x); if (last) pick(x, true); else env.fx('reel1', .5); }
    if (cutAt && now > cutAt + 2300) { cutAt = 0; const s = save(); env.root().querySelectorAll('.st-ribbon').forEach(el => { s.opened.push(el.parentNode.dataset.card); el.remove(); }); env.persist(); }
    if (act) { const u = t - act.at; if (u > 1.5 || env.calm()) { foePortrait(act.el, act.def, act.dark); act = null; } else if (!act.dark) bossPreview(act.el, act.def, t, { act: u < .9 ? 'hurt' : 'taunt' }); }
    if (env.calm()) { if (off(v)) big(v, t); for (const el of cards) if (el.fresh && seen(el)) { el.fresh = false; art(el, t); } return; }
    odd = !odd; if (v && odd) big(v, t);
    const hot = cards.find(el => el.closest('.sg-card').matches(':hover,:focus-within')), up = cards.filter(seen); if (hot && !odd) art(hot, t); if (env.slow() && ++rest % 3) return; for (let i = 0; i < (up.length > 6 ? 2 : 1); i++) { const el = up[turn++ % (up.length || 1)]; if (el && el !== hot) { art(el, t); el.fresh = false; } }
  }

  // ---- Touching things ---------------------------------------------------------------
  const mark = x => env.root().querySelectorAll('.sg-card[data-card]').forEach(el => { const on = el.dataset.card === x.id; el.classList.toggle('on', on); el.querySelector('[data-stage]').setAttribute('aria-pressed', on); });
  /** The panel, the bar and the cards, without starting the whole screen over. */
  function refresh() { if (!$('.cs-who')) return; $('.cs-who').innerHTML = who(); if (wideNow) $('.pk-go').innerHTML = go(); else { $('.pk-go').lastElementChild.remove(); $('.pk-go').insertAdjacentHTML('beforeend', go(nowAt(), true)); } $('#stView').setAttribute('aria-label', `${nowAt().name}, with your butt walking around in it`); if (pane() !== 'all') $('.cs-pane').innerHTML = info(); env.bar(); act = null; faces(); big($('#stView'), performance.now() / 1000); }
  function pick(x, show = false) {
    const s = save(); if (ui.mode === 'daily') { ui.mode = 'standard'; ui.at = x.id; if (open(x)) s.stage = x.id; env.redraw(); return; }
    ui.at = x.id; if (open(x)) { s.stage = x.id; env.persist(); } mark(x); env.fx('amb-' + x.id); if (show) env.root().querySelector(`[data-card="${x.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: env.calm() ? 'auto' : 'smooth' });
    refresh();
  }
  function random() {
    const pool = list().filter(x => open(x) && x !== nowAt()); if (!pool.length) return; const x = pool[Math.floor(Math.random() * pool.length)], now = performance.now(); if (env.calm() || pool.length < 3) return pick(x, true);
    hop = Array.from({ length: 8 }, (_, i) => ({ at: now + i * 65 + i * i * 5, x: pool[Math.floor(Math.random() * pool.length)] })); hop.push({ at: now + 900, x, last: true });
  }
  /** True if the tap was meant for this screen. */
  function click(d, el) {
    if (d.stage) { hop = []; pick(byId(STAGES, d.stage)); return true; }
    if (d.fav) { const s = save(), id = d.fav, on = !s.favs.includes(id); s.favs = on ? [...s.favs, id] : s.favs.filter(q => q !== id); env.persist(); env.fx('swish', .6); el.setAttribute('aria-pressed', on); const c = env.root().querySelector(`[data-card="${id}"]`); if (ui.filter === 'fav') env.redraw(); else if (on) c?.insertAdjacentHTML('beforeend', `<span class="bt-fav" aria-hidden="true">${HEART}</span>`); else c?.querySelector('.bt-fav')?.remove(); return true; }
    if (d.filter) { ui.filter = d.filter; hop = []; env.redraw(); return true; }
    if (d.mode) { ui.mode = d.mode; if (d.mode !== 'standard' && ui.pane !== 'all') ui.pane = wideNow ? 'mode' : 'about'; hop = []; env.redraw(); return true; }
    if (d.pane) { ui.pane = d.pane; env.fx('swish', .4); env.root().querySelectorAll('[data-pane]').forEach(q => q.setAttribute('aria-selected', q === el)); $('.cs-pane').innerHTML = info(); act = null; if (!wideNow) $('.rs-scroll').scrollTop = 0; neat(env.root()); if (d.pane === 'all') after(); else faces(); return true; }
    if (d.kin) { $('.st-who').innerHTML = `<b>${byId(BUTTS, d.kin).name}</b> ${d.why}`; env.fx('step-' + byId(BUTTS, d.kin).move, .6); return true; }
    if (d.boss) { const def = byId(EVERY, d.boss), dark = el.classList.contains('dark'); if (act) foePortrait(act.el, act.def, act.dark); act = { el: el.querySelector('canvas'), def, dark, at: performance.now() / 1000 }; $('.st-who').innerHTML = dark ? 'You have not met this one yet.' : `<b>${def.name}</b> ${def.quote ? `"${def.quote}"` : ''}`; el.classList.remove('poke'); void el.offsetWidth; el.classList.add('poke'); if (!dark) env.voice(def); return true; }
    const own = { unhunt() { ui.hunt = ''; env.redraw(); }, random, soft() { ui.soft = !ui.soft; el.setAttribute('aria-checked', ui.soft); } }[d.act]; own?.(); return !!own;
  }
  /** Every room is painted once. Doing that beforehand, one at a time, keeps the first visit quick. */
  const warm = () => { const el = document.createElement('canvas'); el.width = 320; el.height = 180; const jobs = [() => { const shown = [...html().matchAll(/data-boss="(\w+)"/g)].map(m => byId(EVERY, m[1])).filter(Boolean); jobs.push(...shown.map(d => () => foePortrait(el, d))); }, () => scene(el, nowAt(), 0, { butt: byId(BUTTS, save().butt) || BUTTS[0], fit: save().worn }), ...STAGES.map(x => () => scene(el, x, 0, { small: true }))]; return jobs; };
  return { ui, html, after, warm, frame, click, refresh, at: nowAt, open(id, kind, back) { if (!back) { ui.mode = ui.mode === 'daily' ? 'standard' : ui.mode; ui.filter = 'all'; } ui.at = id; if (open(byId(STAGES, id))) { save().stage = id; env.persist(); } }, close: () => false, hunt(id) { ui.hunt = id; ui.filter = 'all'; ui.pane = 'all'; if (ui.mode === 'daily' || ui.mode === 'rush') ui.mode = 'standard'; const x = byId(STAGES, haunts().find(q => open(byId(STAGES, q)))); if (x) { ui.at = x.id; save().stage = x.id; env.persist(); } setTimeout(() => env.root().querySelector('.sg-card.prey')?.scrollIntoView({ block: 'center' }), 0); }, visit() { ui.at = save().stage; ui.hunt = ''; ui.pane = 'all'; hop = []; }, kind: () => ({ standard: '', sandbox: 'test' }[ui.mode] ?? ui.mode), label: () => ({ daily: 'Start Daily Run', rush: 'Start Boss Rush', endless: `Start Endless in ${byId(STAGES, save().stage).name}`, sandbox: 'Start Test Run' }[ui.mode]) };
}
