// The Butts tab, on the plan of the Stage Select: a gallery of living cards, and beside it the butt you are looking at with
// everything it can do. What the classes, ratings and ranks mean is in run-classes.mjs. run.mjs hands over `env`.
import { medalPin } from './run-pins.mjs';
import { BUTTS, WEAPONS, STAGES, STYLES, SUPER_LEVEL, AILMENTS, NEEDS, shrugs, byId } from './run-data.mjs';
import { classOf, hardOf, lineOf, CLASSES, CLASS_LIST, BUTT_FILTERS, ratings, pros, cons, ranks, rankOf, recordOf, masteredButt, wonStages, dareOf, mayDye, tintOf } from './run-classes.mjs';
import { places } from './run-homes.mjs';
import { path } from './run-secrets.mjs';
import { stage, portraitCard } from './run-show.mjs';
import { Show } from './run-practice.mjs';
import { dyed } from './run-view.mjs';
import { EVERY } from './run-crapendium.mjs';
import { met } from './run-bossfile.mjs';
import { shut, goalText } from './run-arms.mjs';
import { TICK, HEART, fit, wide, seen, inSight, layout, hold, link, bar, clock, int } from './run-parts.mjs';

const ACTS = [['idle', 'Idle', 'coldface'], ['move', 'Move', 'shoe'], ['dash', 'Dash', 'gas'], ['attack', 'Attack', 'swords'], ['evo', 'Evolution', 'dna'], ['super', 'Super', 'star'], ['defeat', 'Defeat', 'skull'], ['victory', 'Victory', 'trophy']], POSES = ['idle', 'move', 'defeat', 'victory'];
const TINTS = ['Original', 'Second color', 'Prestige', 'Obsidian', 'Cotton candy'];

export function buttScreen(env) {
  const ui = { at: '', filter: 'all', kind: '', act: 'idle', sheet: false, mine: false }, { $, pic, chips } = env; let isWide = null, cards = [], turn = 0, show = null, since = 0, hop = [];
  const save = () => env.save(), now = () => byId(BUTTS, ui.at) || byId(BUTTS, save().butt) || BUTTS[0], hidden = b => !env.visible(b), skin = b => dyed(b, tintOf(save(), b)), worn = () => save().worn;
  const list = () => BUTTS.filter(b => {
    const s = save(), own = env.owned(b); if (ui.kind && classOf(b) !== ui.kind) return false; if (hidden(b)) return ui.filter === 'secret' || (ui.filter === 'all' && !ui.kind);
    return { all: true, owned: own, buy: !own && !b.need && !b.secret, fav: s.favButts.includes(b.id), home: places(b).home.some(o => o.stage.id === s.stage), unmastered: !masteredButt(s, b), secret: !!b.secret }[ui.filter];
  });
  const best = b => { const got = ranks(save(), b).filter(r => r.done); return got.at(-1); };
  const why = b => b.need ? `${NEEDS[b.need].text}` : b.secret ? 'Secret' : `${pic('coin')} ${b.cost}`;

  // ---- One card ---------------------------------------------------------------------
  function card(b) {
    const s = save(), dark = hidden(b), own = env.owned(b), at = now() === b, r = !dark && best(b), fresh = s.news.butts.includes(b.id), fav = s.favButts.includes(b.id), used = s.butt === b.id;
    const label = dark ? 'A hidden butt. Nobody has found it yet' : `${b.name}. ${classOf(b)}. ${own ? used ? 'In use' : 'Yours' : b.need ? `Locked. ${NEEDS[b.need].text}` : `For sale at ${b.cost} coins`}${r ? `. ${r.name}` : ''}${fresh ? '. New' : ''}`;
    return `<div class="st-card bt-card${at ? ' on' : ''}${own ? '' : ' shut'}${!dark && rankOf(s, b) >= 5 ? ' gilt' : ''}" data-card="${b.id}" style="--l:${dark ? '#26355a' : b.tones[0]}"><button data-butt="${b.id}" aria-pressed="${at}" aria-label="${label}"><canvas data-art="${b.id}"></canvas>${TICK}<b>${dark ? '???' : b.name}</b><span class="st-line"><small>${dark ? 'Undiscovered' : classOf(b)}</small>${own ? r ? `<span class="bt-rank" title="${r.name}">${pic(r.medal)}</span>` : '' : dark ? '' : `<small class="bt-price">${b.need || b.secret ? pic('lock') : why(b)}</small>`}</span></button>${dark ? '' : `<button data-favbutt="${b.id}" data-fav aria-pressed="${fav}" aria-label="${fav ? 'Remove' : 'Add'} ${b.name} ${fav ? 'from' : 'to'} favorites">${HEART}</button>`}${used && !dark ? '<span class="bt-used">In use</span>' : ''}${fresh ? '<span class="nw">New</span>' : ''}</div>`;
  }
  const NONE = { fav: 'No favorites yet. Tap the heart on a butt to keep it here.', buy: 'Nothing left to buy. You own every cheek in the shop.', unmastered: 'Every butt is mastered. Go outside.', home: 'No butt you know has its Home Turf on the stage you picked.', secret: 'Nothing here.' };
  const grid = () => { const l = list(); return l.length ? l.map(card).join('') : `<p class="st-none">${NONE[ui.filter] || 'No butt fits both filters.'}</p>`; };

  // ---- Everything about one butt --------------------------------------------------------
  const dots = (n, name) => `<span class="bt-dots" role="img" aria-label="${name} ${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  function secretPanel(b) {
    const p = path(b, save()); return `<div class="st-in"><div class="st-view bt-view"><canvas id="btView" role="img" aria-label="A shape nobody recognizes"></canvas></div><h3 id="pnName">???</h3><p class="st-tag">"${p.hint}"</p><h4>What is known</h4><p class="st-dim">${p.have} of ${p.of} ${p.of === 1 ? 'thing' : 'things'} done. ${p.have ? 'You are on the right track.' : 'That line up there is all anybody will tell you.'}</p>${bar(p.have, p.of, 'gold')}${p.have ? `<ul class="st-goals2">${p.steps.filter(q => q[1]).map(q => `<li class="got">${pic('check')}<span>${byId(EVERY, q[0]) ? `Defeat ${byId(EVERY, q[0]).name}` : q[0]}</span></li>`).join('')}</ul>` : ''}</div><div class="st-go"><button class="go" disabled>UNDISCOVERED</button></div>`;
  }
  function panel() {
    const b = now(), s = save(); if (hidden(b)) return secretPanel(b); const own = env.owned(b), w = byId(WEAPONS, b.weapon), home = places(b), st = s.stats.butts[b.id], got = ranks(s, b), r = recordOf(s, b), up = pros(b), down = cons(b), d = dareOf(b), gun = st && Object.entries(st.by).filter(([id]) => byId(WEAPONS, id)).sort((p, q) => q[1].d - p[1].d)[0], proof = b.proof || {};
    const row = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`, turf = (l, icon, word, cls) => l.map(o => link(`stage:${o.stage.id}`, `${pic(icon)}<span><small>${word}</small><b>${o.stage.name}</b> ${o.why}</span>`, cls)).join('');
    return `<div class="st-in"><div class="st-view bt-view"><canvas id="btView" role="img" aria-label="${b.name}, ${ACTS.find(a => a[0] === ui.act)[1].toLowerCase()}"></canvas></div>
      <div class="bt-acts" role="group" aria-label="Show">${ACTS.map(([id, n, i]) => `<button data-pose2="${id}" aria-pressed="${ui.act === id}">${pic(id === 'attack' ? w.icon : id === 'evo' ? w.evo.icon : id === 'super' ? b.sup.icon : i)}<span>${n}</span></button>`).join('')}</div>
      <h3 id="pnName">${b.name}</h3><p class="st-tag">${lineOf(b)}</p><p class="bt-class"><b>${classOf(b)}</b><span>${CLASSES[classOf(b)]}</span><span class="bt-hard">Difficulty ${dots(hardOf(b), 'Difficulty')}</span></p>
      <dl class="bt-rate">${ratings(b).map(([n, v]) => `<div><dt>${n}</dt><dd>${dots(v, n)}</dd></div>`).join('')}</dl>
      <div class="st-two even"><section><h4>Advantages</h4><div class="rs-chips">${up.length ? chips(up) : '<span>None</span>'}</div></section><section><h4>Disadvantages</h4><div class="rs-chips">${down.length ? chips(down) : '<span>None</span>'}</div></section></div>
      <h4>Signature movement</h4><p class="bt-p">${pic('shoe')}<span><b>${STYLES[b.move].name}.</b> ${STYLES[b.move].text}</span></p>${shrugs(b).length ? `<p class="bt-p">${pic('shield')}<span>Shrugs off ${[...shrugs(b).filter(n => !(proof.ails || []).some(id => byId(AILMENTS, id).name.toLowerCase() === n)).map(n => `<b>${n}</b>`), ...(proof.ails || []).map(id => link(`ail:${id}`, byId(AILMENTS, id).name, 'word'))].join(', ')}</span></p>` : ''}
      <h4>Starting weapon</h4>${link(`weapon:${w.id}`, `${pic(w.icon)}<span><b>${w.name}</b> ${w.text}</span>`)}${shut(s, w.id) ? `<p class="st-dim">${pic('lock')} ${b.name} always carries it. For everybody else: ${goalText(s, w.id, met).replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())}.</p>` : ''}${shut(s, w.id) && !own ? '' : link(`weapon:${w.id}`, `${pic(w.evo.icon)}<span><small>Evolves into</small><b>${w.evo.name}</b> ${w.evo.text}</span>`)}
      <h4>Super</h4><p class="bt-p">${pic(b.sup.icon)}<span><b>${b.sup.name}.</b> ${b.sup.text} <small>From level ${SUPER_LEVEL}.</small></span></p>
      <h4>Home Turf</h4>${turf(home.home, 'door', 'Home Turf', 'good')}${turf(home.weak, 'hazard', 'Vulnerable', 'bad')}
      <h4>Mastery <small>${got.filter(q => q.done).length} of ${got.length}</small></h4><ol class="bt-ranks">${got.map(q => `<li class="${q.done ? 'got' : ''}"><i>${pic(medalPin(q.medal, q.done, `butt:${b.id}`))}</i><div><b>${q.name}</b><span>${q.text}</span>${q.done ? '' : `${bar(q.have, q.of)}<small>${int(q.have)} / ${int(q.of)}</small>`}<em>${pic('gift')} ${q.reward}</em></div></li>`).join('')}</ol>
      ${[1, 2, 3, 4].some(i => mayDye(s, b, i)) ? `<div class="bt-dye" role="radiogroup" aria-label="Color">${TINTS.map((n, i) => mayDye(s, b, i) ? `<button role="radio" data-dye="${i}" aria-checked="${tintOf(s, b) === i}"><canvas data-dyed="${i}" width="96" height="96"></canvas>${n}</button>` : '').join('')}</div>` : ''}
      <h4>Personal records</h4><dl class="st-facts three">${row('Runs', int(st?.runs || 0))}${row('Victories', int(st?.wins || 0))}${row('Best survival', st?.best ? clock(st.best) : 'None')}${row('Total kills', int(st?.kills || 0))}${row('Favorite weapon', gun ? link(`weapon:${gun[0]}`, byId(WEAPONS, gun[0]).name, 'word') : 'None')}${row('Stages beaten', `${wonStages(s, b).length} / ${STAGES.length}`)}</dl></div>
      <div class="st-go bt-go">${own ? `<button class="go" data-act="start">START RUN</button>` : b.need || b.secret ? `<button class="go" disabled>${pic('lock')} ${b.need ? `${NEEDS[b.need].text}: ${NEEDS[b.need].have(s)} / ${NEEDS[b.need].of}` : 'LOCKED'}</button>` : `<button class="go" data-act="unlock" data-buy="${b.id}" ${s.coins < b.cost ? 'disabled' : ''}>UNLOCK FOR ${pic('coin')} ${b.cost}</button>`}<button class="alt" data-act="tryButt">${own ? 'Practice' : 'Try before you buy'}</button>${own ? `<button class="alt" data-act="shareButt" aria-label="Share ${b.name}">${pic('share')}</button>` : ''}</div>`;
  }
  function html() {
    isWide = wide(env); if (!byId(BUTTS, ui.at)) ui.at = save().butt; const n = BUTTS.filter(b => env.owned(b)).length, all = BUTTS.length;
    return layout(isWide, `<div class="st-filters"><div>${BUTT_FILTERS.map(([id, t]) => `<button data-bfilter="${id}" aria-pressed="${ui.filter === id}">${t}</button>`).join('')}</div></div><div class="st-filters low"><label class="pk">Playstyle <select data-kind><option value="">Any</option>${CLASS_LIST.map(c => `<option ${ui.kind === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label><span class="st-count">${n} of ${all} yours</span><button class="tg" role="switch" data-act="mine" aria-checked="${ui.mine}">Owned only<i></i></button><button data-act="randomButt">${pic('dice')}<span>Random Butt</span></button></div><div class="st-grid bt-grid">${grid()}</div>`, panel, ui.sheet);
  }

  // ---- Painting -------------------------------------------------------------------------
  const art = (el, t, live, r) => { const b = byId(BUTTS, el.dataset.art), dark = hidden(b); fit(el, 1.5, r); portraitCard(el, dark ? b : skin(b), t, { mystery: dark, dark: !dark && !env.owned(b) && now() !== b && !live, calm: env.calm() }); };
  function big(t, dt) {
    const el = $('#btView'); if (!el) return; const b = now(); if (hidden(b)) { fit(el); portraitCard(el, b, t, { mystery: true, calm: env.calm() }); return; }
    if (POSES.includes(ui.act)) { show = null; fit(el); stage(el, skin(b), env.calm() ? t : t - since, worn(), ui.act, { calm: env.calm(), size: isWide ? .84 : .8 }); return; }
    const key = `${b.id}|${ui.act}|${worn().join()}|${tintOf(save(), b)}`; if (show?.key !== key || show.canvas !== el) { show = new Show(el, b.id, ui.act, { fit: worn(), calm: env.calm(), flashes: env.flashes() }); show.key = key; show.view.skin = skin(b); } show.frame(dt || 0);
  }
  const dyes = () => env.root().querySelectorAll('[data-dyed]').forEach(el => portraitCard(el, dyed(now(), +el.dataset.dyed), 1, { calm: true }));
  function after() { const t = performance.now() / 1000; show = null; cards = [...env.root().querySelectorAll('[data-art]')]; const box = $('.st-wrap .rs-scroll'); for (const el of cards) el.fresh = true; for (const [el, r] of inSight(cards, box)) { art(el, t, false, r); el.fresh = false; } big(t, .016); dyes(); if ($('.st-sheet')) hold(env, () => sheet(false)); $('[data-kind]')?.addEventListener('change', e => { ui.kind = e.target.value; env.redraw(); $('[data-kind]').focus({ preventScroll: true }); }); }
  let odd = false;
  function frame(at, dt) {
    const t = at / 1000; if (isWide !== wide(env)) { ui.sheet = false; env.redraw(); return; }
    if (hop.length && at > hop[0].at) { const { b, last } = hop.shift(); mark(b); if (last) pick(b, true); else env.fx('reel1', .5); }
    const box = $('.st-wrap .rs-scroll'); odd = !odd; if (env.calm()) { for (const el of cards) if (el.fresh && seen(el, box)) { el.fresh = false; art(el, t); } if (!POSES.includes(ui.act)) big(t, dt); return; }
    if (odd || !POSES.includes(ui.act)) big(t, dt); if (ui.sheet && !isWide) return; if (odd) return; const hot = cards.find(el => el.closest('.st-card').matches(':hover,:focus-within')), on = cards.find(el => el.dataset.art === now().id), up = inSight(cards, box).map(q => q[0]); if (hot) art(hot, t, true); if (on && on !== hot && up.includes(on)) art(on, t, true);
    for (const el of up) if (el.fresh) { art(el, 2.6); el.fresh = false; } const el = up[turn++ % (up.length || 1)]; if (el && el !== hot && el !== on) art(el, 2.6);
  }

  // ---- Touching things ---------------------------------------------------------------------
  const mark = b => env.root().querySelectorAll('.bt-card').forEach(el => { const on = el.dataset.card === b.id; el.classList.toggle('on', on); el.querySelector('[data-butt]').setAttribute('aria-pressed', on); });
  function refresh(top) { const p = $('.st-panel') || $('.st-sheet'), y = p?.querySelector('.st-in').scrollTop || 0; show = null; if ($('.st-panel')) { p.innerHTML = panel(); p.querySelector('.st-in').scrollTop = top ? 0 : y; } big(performance.now() / 1000, .016); dyes(); }
  /** Looking at a butt picks it at once if it is yours. One that is not only gets looked at. */
  function pick(b, reveal = false) {
    const s = save(); ui.at = b.id; ui.act = 'idle'; since = performance.now() / 1000; const isNew = s.news.butts.indexOf(b.id); if (isNew >= 0) { s.news.butts.splice(isNew, 1); env.root().querySelector(`[data-card="${b.id}"] .nw`)?.remove(); env.persist(); env.badges(); }
    if (!hidden(b)) env.fx('step-' + b.move, .7); if (env.owned(b) && s.butt !== b.id) { s.butt = b.id; env.persist(); env.root().querySelectorAll('.bt-used').forEach(el => el.remove()); env.root().querySelector(`[data-card="${b.id}"]`)?.insertAdjacentHTML('beforeend', '<span class="bt-used">In use</span>'); const own = s.looks.find(l => l.butt === b.id); if (own) env.dress([...own.items]); env.bar(); } mark(b); if (reveal) env.root().querySelector(`[data-card="${b.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: env.calm() ? 'auto' : 'smooth' }); if (!isWide) sheet(true); else refresh(true);
  }
  function sheet(on) { ui.sheet = on; env.redraw(); const el = on ? $('.st-sheet .go:not(:disabled)') || $('.st-grab') : env.root().querySelector(`[data-butt="${now().id}"]`); el?.focus({ preventScroll: true }); }
  function random() {
    const pool = list().filter(b => b !== now() && !hidden(b) && (!ui.mine || env.owned(b))); if (!pool.length) return; const b = pool[Math.floor(Math.random() * pool.length)], at = performance.now(); if (env.calm() || pool.length < 3) return pick(b, true);
    hop = Array.from({ length: 8 }, (_, i) => ({ at: at + i * 65 + i * i * 5, b: pool[Math.floor(Math.random() * pool.length)] })); hop.push({ at: at + 900, b, last: true });
  }
  function click(d, el) {
    const s = save(); if (d.butt) { hop = []; pick(byId(BUTTS, d.butt)); return true; }
    if (d.favbutt) { const id = d.favbutt, on = !s.favButts.includes(id), n = byId(BUTTS, id).name; s.favButts = on ? [...s.favButts, id] : s.favButts.filter(x => x !== id); env.persist(); env.fx('swish', .6); el.setAttribute('aria-pressed', on); el.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${n} ${on ? 'from' : 'to'} favorites`); if (ui.filter === 'fav') env.redraw(); return true; }
    if (d.bfilter) { ui.filter = d.bfilter; env.redraw(); $('.st-wrap .rs-scroll').scrollTop = 0; return true; }
    if (d.pose2) { ui.act = d.pose2; since = performance.now() / 1000; show = null; env.root().querySelectorAll('[data-pose2]').forEach(x => x.setAttribute('aria-pressed', x === el)); $('#btView').setAttribute('aria-label', `${now().name}, ${el.textContent.toLowerCase()}`); env.fx({ dash: 'dash', victory: 'jobdone', defeat: 'unswish' }[d.pose2] || 'swish', .5); if (env.calm()) big(since, .016); return true; }
    if (d.dye !== undefined) { (s.ranks[now().id] ||= { dare: 0, got: [], tint: 0 }).tint = +d.dye; env.persist(); env.fx('swish', .7); refresh(); cards.filter(c => c.dataset.art === now().id).forEach(c => art(c, 2.6)); env.bar(); return true; }
    const own = { unsheet: () => sheet(false), randomButt: random, mine() { ui.mine = !ui.mine; el.setAttribute('aria-checked', ui.mine); }, tryButt: () => env.practice({ butt: now().id }), shareButt() { const s = save(), b = now(), st = s.stats.butts[b.id], home = places(b).home[0]; env.share('butt', { butt: skin(b), fit: worn(), rank: rankOf(s, b) ? `${ranks(s, b).filter(q => q.done).at(-1)?.name || 'Rookie'}, ${classOf(b)}` : classOf(b), line: lineOf(b), stage: home?.stage, lines: [['Runs', int(st?.runs || 0)], ['Victories', int(st?.wins || 0)], ['Best survival', st?.best ? clock(st.best) : 'None'], ['Kills', int(st?.kills || 0)], ['Stages beaten', `${wonStages(s, b).length} / ${STAGES.length}`], ['Super', b.sup.name]] }); } }[d.act]; own?.(); return !!own;
  }
  return { ui, html, after, frame, click, refresh, open(id, kind, back) { ui.at = id; if (!back) { ui.filter = 'all'; ui.kind = ''; } ui.sheet = !wide(env); }, close: () => ui.sheet && !isWide ? (sheet(false), true) : false, visit() { ui.at = save().butt; ui.sheet = false; ui.act = 'idle'; hop = []; }, at: now };
}

