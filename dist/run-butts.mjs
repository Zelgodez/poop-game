// The Butts page, a character select screen: the one you look at stands on a pedestal in the lab, the others wait in a row below.
// Moving along the row only looks. Selecting is what the yellow button is for; going back changes nothing. What it all means
// is a step further, under Details, and everybody at once is under All butts. Classes, ratings and ranks: run-classes.mjs.
import { medalPin } from './run-pins.mjs';
import { BUTTS, WEAPONS, STAGES, STYLES, SUPER_LEVEL, AILMENTS, NEEDS, shrugs, byId } from './run-data.mjs';
import { classOf, hardOf, lineOf, CLASS_LIST, BUTT_FILTERS, ratings, pros, cons, ranks, rankOf, masteredButt, wonStages, mayDye, tintOf } from './run-classes.mjs';
import { places } from './run-homes.mjs';
import { path } from './run-secrets.mjs';
import { stage, portraitCard, figure } from './run-show.mjs';
import { mark as sign } from './run-marks.mjs';
import { Show } from './run-practice.mjs';
import { dyed } from './run-view.mjs';
import { EVERY } from './run-crapendium.mjs';
import { met } from './run-bossfile.mjs';
import { shut, goalText } from './run-arms.mjs';
import { TICK, HEART, PLAY, ARROWS, fit, wide, flat, seen, inSight, off, link, bar, menu, tabs, neat, pager, flips, clock, int } from './run-parts.mjs';

const ACTS = [['idle', 'Standing'], ['attack', 'Attack'], ['evo', 'Evolution'], ['super', 'Super'], ['dash', 'Dash'], ['victory', 'Victory']], POSES = ['idle', 'victory'];
const TINTS = ['Original', 'Second color', 'Prestige', 'Obsidian', 'Cotton candy'];

export function buttScreen(env) {
  const ui = { at: '', filter: 'all', kind: '', act: 'idle', pane: 'moves', medal: -1, view: '', page: -1, sheet: 0 }, { $, pic, chips } = env; let isWide = null, cards = [], turn = 0, show = null, since = 0, hop = [];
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
    return `<div class="bt-card${at ? ' on' : ''}${own ? '' : ' shut'}" data-card="${b.id}"><button data-butt="${b.id}" aria-pressed="${at}" ${at ? 'data-first' : ''} aria-label="${label}${fav ? '. Favorite' : ''}"><canvas data-art="${b.id}"></canvas><b>${dark ? '???' : b.name}</b></button>${used ? `<i class="ok">${sign('check')}</i>` : own ? '' : `<i class="lk">${pic('lock')}</i>`}${fav && !dark ? `<span class="bt-fav" aria-hidden="true">${HEART}</span>` : ''}${fresh ? '<span class="nw">New</span>' : ''}</div>`;
  }
  const NONE = { fav: 'No favorites yet. Every butt has a heart next to its name.', buy: 'Nothing left to buy. You own every cheek in the shop.', unmastered: 'Every butt is mastered. Go outside.', home: 'No butt you know has its Home Turf on the stage you picked.', secret: 'Nothing here.' };
  const dice = `<div class="bt-card dice"><button data-act="randomButt" aria-label="Pick one at random">${pic('dice')}<b>Random</b></button></div>`;
  /** On a phone everybody does not fit at once: twenty to a page. */
  const LOT = () => isWide ? 24 : env.root().clientHeight < 700 ? 16 : 20, sheets = () => Math.ceil((list().length + 1) / LOT()), grid = () => { const l = list(), n = sheets(); ui.sheet = Math.max(0, Math.min(ui.sheet, n - 1)); return l.length ? [...l.map(card), dice].slice(...n > 1 ? [ui.sheet * LOT(), (ui.sheet + 1) * LOT()] : [0]).join('') : `<p class="st-none">${NONE[ui.filter] || 'No butt fits both filters.'}</p>`; };
  const all = () => `<div class="scr bt-all"><div class="tools"><span>${BUTTS.filter(b => env.owned(b)).length} of ${BUTTS.length} unlocked</span>${menu('bfilter', 'Show', [{ label: 'Butts', list: BUTT_FILTERS.map(([id, t]) => [id, id === 'all' ? 'All butts' : t]) }, { label: 'Playstyle', list: CLASS_LIST.map(c => [`is:${c}`, c]) }], ui.kind ? `is:${ui.kind}` : ui.filter)}${pager(ui.sheet, sheets())}</div><div class="bt-grid" data-all="${LOT()}" data-turns>${grid()}</div></div>`;
  /** The row at the bottom: everybody you know of, a few at a time. */
  const row = () => BUTTS.filter(b => !hidden(b) || b === now()), SIZE = () => isWide ? 7 : flat(env) ? 8 : 4, pageOf = b => Math.floor(Math.max(0, row().indexOf(b)) / SIZE()), leaves = () => Math.ceil(row().length / SIZE());
  function one(b) {
    const s = save(), own = env.owned(b), at = now() === b, dark = hidden(b), name = dark ? '???' : b.name, used = s.butt === b.id;
    return `<button class="st-one${at ? ' on' : ''}${own ? '' : ' shut'}" data-butt="${b.id}" aria-pressed="${at}" ${at ? 'data-first' : ''} aria-label="${name}${used ? ', equipped' : own ? '' : ', locked'}${s.news.butts.includes(b.id) ? ', new' : ''}"><canvas data-art="${b.id}"></canvas>${own ? '' : `<i class="lk">${pic('lock')}</i>`}${used ? `<i class="ok">${sign('check')}</i>` : ''}${s.news.butts.includes(b.id) ? '<span class="nw">New</span>' : ''}<b>${name}</b></button>`;
  }
  const strip = () => { const at = ui.page, l = row().slice(at * SIZE(), at * SIZE() + SIZE()), n = leaves(); return `<button class="rnd" data-act="pageBack" aria-label="Butts before" ${at ? '' : 'disabled'}>${sign('prev')}</button><div class="bt-row" role="group" aria-label="Butts, page ${at + 1} of ${n}" data-turns>${l.map(one).join('')}</div><button class="rnd" data-act="pageNext" aria-label="More butts" ${at < n - 1 ? '' : 'disabled'}>${sign('next')}</button>`; };
  const spots_ = () => `<span class="spots" aria-hidden="true">${Array.from({ length: leaves() }, (_, i) => `<i class="${i === ui.page ? 'on' : ''}"></i>`).join('')}</span>`;

  // ---- Everything about one butt --------------------------------------------------------
  const dots = (n, name) => `<span class="bt-dots" role="img" aria-label="${name} ${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const view = label => `<div class="pk-view"><canvas id="btView" role="img" aria-label="${label}"></canvas></div>`, named = ui => ACTS.find(a => a[0] === ui.act)[1].toLowerCase();
  const rows = l => l.map(([n, v]) => `<div><dt>${n}</dt><dd>${dots(v, n)}</dd></div>`).join('');
  /** The yellow button: select, unlock, or what is still missing. */
  function foot(b = now(), s = save()) {
    if (hidden(b)) return `<button class="go" disabled>${sign('lock')}Undiscovered</button>`; const own = env.owned(b), used = s.butt === b.id;
    return own ? `<button class="go" data-act="takeButt">${sign(used ? 'check' : 'play')}<span>${used ? 'Equipped' : `Select <u>${b.name}</u>`}</span></button>` : b.need || b.secret ? `<button class="go" disabled>${sign('lock')}<span>${b.need ? `${NEEDS[b.need].text}: ${NEEDS[b.need].have(s)} / ${NEEDS[b.need].of}` : 'Locked'}</span></button>` : `<button class="go" data-act="unlock" data-buy="${b.id}" ${s.coins < b.cost ? 'disabled' : ''}><span>${s.coins < b.cost ? 'You need' : 'Unlock for'}</span> ${pic('coin')} ${int(b.cost)}</button>`;
  }
  const heart = b => `<button class="hrt" data-favbutt="${b.id}" aria-pressed="${save().favButts.includes(b.id)}" aria-label="Favorite">${HEART}</button>`;
  /** Who it is, in six lines at most: its playstyle, weapon and super, and what it is good and bad at. */
  function who(b = now()) {
    if (hidden(b)) { const p = path(b, save()); return `<h3 id="pnName">???</h3><p class="bt-hint">"${p.hint}"</p><p class="st-dim">${p.have} of ${p.of} ${p.of === 1 ? 'thing' : 'things'} done</p>`; }
    const w = byId(WEAPONS, b.weapon), good = pros(b), bad = cons(b), l = [...good.slice(0, Math.max(3 - bad.length, 2)), ...bad].slice(0, 3);
    return `<h3 id="pnName">${b.name}</h3><ul class="bt-facts"><li>${sign('scales')}<span>${classOf(b)}</span></li><li>${pic(w.icon)}<span>${w.name}</span></li><li>${pic(b.sup.icon)}<span>${b.sup.name}<em>Lv ${SUPER_LEVEL}</em></span></li>${l.map(m => `<li class="${m.good ? 'up' : 'down'}">${sign('up')}<span>${m.text}</span></li>`).join('')}</ul>`;
  }
  const more = b => hidden(b) ? '' : `<button class="quiet" data-act="details">Details${sign('next')}</button>${heart(b)}`;
  /** Under Details: its class and what it is good and bad at. */
  const about = (b = now(), l = [...pros(b), ...cons(b)]) => `<div class="cs-about"><p class="bt-hard"><b>${classOf(b)}</b> Difficulty ${dots(hardOf(b), 'Difficulty')}</p><dl class="pk-rate">${rows(ratings(b))}</dl>${l.length ? `<div class="rs-chips">${chips(l)}</div>` : ''}</div>`;
  /** Where it feels at home, where it does not, and what it never catches. */
  function traits(b) {
    const home = places(b), proof = b.proof || {}, turf = (l, icon, word) => l.map(o => link(`stage:${o.stage.id}`, `${pic(icon)}<span><b>${word}: ${o.stage.name}</b>${o.why}</span>`)).join(''), never = [...shrugs(b).filter(n => !(proof.ails || []).some(id => byId(AILMENTS, id).name.toLowerCase() === n)).map(n => `<b>${n}</b>`), ...(proof.ails || []).map(id => link(`ail:${id}`, byId(AILMENTS, id).name, 'word'))];
    return `${about(b)}<div class="cs-list">${turf(home.home, 'door', 'Home Turf')}${turf(home.weak, 'hazard', 'Vulnerable')}${shrugs(b).length ? `<p class="bt-p">${pic('shield')}<span>Shrugs off ${never.join(', ')}</span></p>` : ''}</div>`;
  }
  /** A move you can watch: pressing it plays it in the big picture. */
  const move = (act, icon, kind, name, text) => `<button class="mv" data-show="${act}" aria-pressed="${ui.act === act}"><i>${pic(icon)}</i><span><span class="mv-n"><b>${name}</b><small>${kind}</small></span>${text}</span>${PLAY}</button>`;
  const PANES = [['moves', 'Moves'], ['traits', 'Traits'], ['mastery', 'Mastery'], ['records', 'Records']];
  const show_ = {
    moves(b, s) { const own = env.owned(b), w = byId(WEAPONS, b.weapon), closed = shut(s, w.id); return `<div class="mvs">${move('dash', 'shoe', 'Movement', STYLES[b.move].name, STYLES[b.move].text)}${move('attack', w.icon, 'Attack', w.name, w.text)}${closed && !own ? '' : move('evo', w.evo.icon, 'Evolves into', w.evo.name, w.evo.text)}${move('super', b.sup.icon, `Super, from level ${SUPER_LEVEL}`, b.sup.name, b.sup.text)}${move('victory', 'trophy', 'After a win', 'Victory dance', 'Nobody asked for it.')}</div>${closed ? `<p class="st-dim">${pic('lock')} ${b.name} always carries ${w.name}. For everybody else: ${goalText(s, w.id, met).replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())}.</p>` : ''}`; },
    traits,
    /** Six medals in a row, and what the one you picked asks for. That is the next one until you pick another. */
    mastery(b, s) {
      const l = ranks(s, b), next = l.findIndex(q => !q.done), at = ui.medal >= 0 ? ui.medal : next < 0 ? l.length - 1 : next, q = l[at], art = r => pic(medalPin(r.medal, r.done, `butt:${b.id}`));
      return `<div class="cs-medals" role="group" aria-label="Ranks">${l.map((r, i) => `<button data-medal="${i}" aria-pressed="${i === at}" aria-label="${r.name}${r.done ? ', earned' : ''}" class="${r.done ? 'got' : ''}">${art(r)}</button>`).join('')}</div><div class="cs-rank" role="status"><h4>${q.name}</h4><p>${q.text}</p>${q.done ? `<p class="got">${pic('check')} Earned</p>` : `<div>${bar(q.have, q.of)}<b>${int(q.have)} / ${int(q.of)}</b></div>`}<p>${pic('gift')} ${q.reward}</p></div>`;
    },
    records(b, s) { const st = s.stats.butts[b.id], gun = st && Object.entries(st.by).filter(([id]) => byId(WEAPONS, id)).sort((p, q) => q[1].d - p[1].d)[0], row = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`; return `<dl class="cs-facts">${row('Runs', int(st?.runs || 0))}${row('Victories', int(st?.wins || 0))}${row('Best survival', st?.best ? clock(st.best) : 'None')}${row('Total kills', int(st?.kills || 0))}${row('Favorite weapon', gun ? link(`weapon:${gun[0]}`, byId(WEAPONS, gun[0]).name, 'word') : 'None')}${row('Stages beaten', `${wonStages(s, b).length} of ${STAGES.length}`)}</dl>`; },
  };
  const info = () => show_[ui.pane](now(), save());
  /** The colors you have earned for it, on the picture itself. */
  const dye = (b = now(), s = save()) => !hidden(b) && [1, 2, 3, 4].some(i => mayDye(s, b, i)) ? `<div class="bt-dye" role="radiogroup" aria-label="Color">${TINTS.map((n, i) => mayDye(s, b, i) ? `<button role="radio" data-dye="${i}" aria-checked="${tintOf(s, b) === i}" aria-label="${n}"><canvas data-dyed="${i}" width="96" height="96"></canvas></button>` : '').join('')}</div>` : '';
  const label = (b = now()) => hidden(b) ? 'A shape nobody recognizes' : `${b.name}, ${named(ui)}`;
  const details = b => `<div class="scr bt-info"><section class="bt-show" aria-label="Picture">${view(label())}<div class="bt-by"><h3 id="pnName">${b.name}</h3>${heart(b)}<p>${lineOf(b)}</p><div class="cs-dye">${dye()}</div><div class="bt-alts"><button class="alt" data-act="tryButt">${sign('play')}${env.owned(b) ? 'Practice' : 'Try it'}</button>${env.owned(b) ? `<button class="alt" data-act="shareButt">${pic('share')}Share</button>` : ''}</div></div></section><section class="bt-read">${tabs(PANES, ui.pane, 'About this butt')}<div class="cs-pane" role="tabpanel">${info()}</div></section></div>`;
  function html() {
    isWide = wide(env); if (!byId(BUTTS, ui.at)) ui.at = save().butt; if (ui.view === 'all') return all(); if (ui.view === 'info' && !hidden(now())) return details(now());
    if (ui.page < 0 || ui.page >= leaves()) ui.page = pageOf(now()); const b = now();
    return `<div class="scr bt"><section class="bt-pic" aria-label="Picture"><div class="bt-spot" data-spot></div><canvas id="btView" role="img" aria-label="${label()}"></canvas>${isWide ? '' : `<button class="rnd side" data-act="buttBefore" aria-label="Butt before">${sign('prev')}</button><button class="rnd side far" data-act="buttAfter" aria-label="Next butt">${sign('next')}</button>`}</section>${isWide ? '' : spots_()}
      <section class="bt-who" aria-labelledby="pnName" aria-live="polite">${who(b)}</section><div class="bt-act">${foot(b)}</div><div class="bt-more">${more(b)}</div><section class="bt-strip" aria-label="Every butt">${strip()}</section><button class="quiet bt-every" data-act="everybody">${sign('grid')}All butts</button></div>`;
  }

  // ---- Painting -------------------------------------------------------------------------
  const art = (el, t, live, r) => { const b = byId(BUTTS, el.dataset.art), dark = hidden(b); fit(el, 1.5, r); if (!ui.view && isWide && !dark) { figure(el, skin(b), t, { dark: !env.owned(b), calm: env.calm() || now() !== b }); return; } portraitCard(el, dark ? b : skin(b), t, { mystery: dark, dark: !dark && !env.owned(b) && now() !== b && !live, calm: env.calm() }); };
  /** Where it stands: on the pedestal the room has painted, or in the middle of its own picture under Details. */
  const ground = el => { const m = $('.bt-spot'); if (!m) return null; const a = el.getBoundingClientRect(), r = m.getBoundingClientRect(), k = el.width / a.width, q = r.width * (isWide ? .262 : now().id === 'abduct' ? .27 : .36); return [(r.left + r.width / 2 - a.left) * k, (r.bottom - a.top - q * 1.27) * k, q * k]; };
  function big(t, dt) {
    const el = $('#btView'); if (!el) return; const b = now(), on = !ui.view; if (on) { fit(el, 1.5); el.getContext('2d').clearRect(0, 0, el.width, el.height); } if (hidden(b)) { figure(el, b, t, { mystery: true, calm: env.calm(), spot: on && ground(el) }); return; }
    if (on || POSES.includes(ui.act)) { show = null; if (!on) fit(el); stage(el, skin(b), env.calm() ? t : t - since, worn(), on ? 'idle' : ui.act, { calm: env.calm(), size: on ? .8 : .8 * Math.min(1, el.height / el.width / (b.id === 'abduct' ? 1 : .76)), back: !on, spot: on ? ground(el) : undefined }); return; }
    const key = `${b.id}|${ui.act}|${worn().join()}|${tintOf(save(), b)}`; if (show?.key !== key || show.canvas !== el) { show = new Show(el, b.id, ui.act, { fit: worn(), calm: env.calm(), flashes: env.flashes() }); show.key = key; show.view.skin = skin(b); } show.frame(dt || 0);
  }
  const dyes = () => env.root().querySelectorAll('[data-dyed]').forEach(el => portraitCard(el, dyed(now(), +el.dataset.dyed), 1, { calm: true }));
  function after() { const t = performance.now() / 1000; show = null; cards = [...env.root().querySelectorAll('[data-art]')]; const box = $('#rsBody'); for (const el of cards) el.fresh = true; for (const [el, r] of inSight(cards, box)) { art(el, t, false, r); el.fresh = false; } big(t, .016); dyes(); const s = $('.bt-strip'); if (s && !s.bound) { s.bound = true; flips(s, d => leaf(d)); } const g = $('.bt-grid'); if (g && sheets() > 1) flips(g, d => sheet(d)); }
  let odd = false;
  function frame(at, dt) {
    const t = at / 1000; if (isWide !== wide(env)) { env.redraw(); return; }
    if (hop.length && at > hop[0].at) { const { b, last } = hop.shift(); mark(b); if (last) look(b); else env.fx('reel1', .5); }
    const box = $('#rsBody'); odd = !odd; if (env.calm()) { for (const el of cards) if (el.fresh && seen(el, box)) { el.fresh = false; art(el, t); } if (ui.view === 'info' && !POSES.includes(ui.act) || off($('#btView'))) big(t, dt); return; }
    if (odd || ui.view === 'info' && !POSES.includes(ui.act)) big(t, dt); if (odd) return; const hot = cards.find(el => el.parentElement.matches(':hover,:focus-visible')), on = cards.find(el => el.dataset.art === now().id), up = inSight(cards, box).map(q => q[0]); if (hot) art(hot, t, true); if (on && on !== hot && up.includes(on)) art(on, t, true);
    for (const el of up) if (el.fresh) { art(el, 2.6); el.fresh = false; } const el = up[turn++ % (up.length || 1)]; if (el && el !== hot && el !== on) art(el, 2.6);
  }

  // ---- Touching things ---------------------------------------------------------------------
  const mark = b => env.root().querySelectorAll('button[data-butt]').forEach(el => { const on = el.dataset.butt === b.id; (el.closest('.bt-card') || el).classList.toggle('on', on); el.setAttribute('aria-pressed', on); });
  function refresh() {
    if (ui.view) return env.redraw(); if (!$('.bt-who')) return; show = null; $('.bt-who').innerHTML = who(); $('.bt-act').innerHTML = foot(); $('.bt-more').innerHTML = more(now()); $('#btView').setAttribute('aria-label', label()); big(performance.now() / 1000, .016);
  }
  /** Turns the row by a page. to: who is looked at afterwards, if anybody. */
  function leaf(d, to = null) { const p = Math.max(0, Math.min(leaves() - 1, ui.page + d)); if (p === ui.page) return false; ui.page = p; const had = document.activeElement, edge = had?.matches('.st-one'); $('.bt-strip').innerHTML = strip(); const dots_ = $('.spots'); if (dots_) dots_.outerHTML = spots_(); cards = [...env.root().querySelectorAll('[data-art]')]; cards.forEach(el => art(el, 2.6)); env.fx('swish', .35); if (to) return true; const l = [...env.root().querySelectorAll('.st-one')]; if (edge) l.at(d > 0 ? 0 : -1).focus({ preventScroll: true }); else if (had?.dataset.act) ($(`[data-act=${had.dataset.act}]:not(:disabled)`) || l[0]).focus({ preventScroll: true }); return true; }
  /** Plays a move in the big picture. Pressing it again stops it. */
  function play(act) { ui.act = ui.act === act ? 'idle' : act; since = performance.now() / 1000; show = null; for (const el of env.root().querySelectorAll('[data-show]')) el.setAttribute('aria-pressed', el.dataset.show === ui.act); $('#btView').setAttribute('aria-label', `${now().name}, ${named(ui)}`); env.fx(ui.act === 'dash' ? 'dash' : 'swish', .5); if (env.calm()) big(since, .016); }
  function sheet(d) { const p = Math.max(0, Math.min(sheets() - 1, ui.sheet + d)); if (p === ui.sheet) return; ui.sheet = p; env.fx('swish', .35); env.redraw(); $('.bt-grid button')?.focus({ preventScroll: true }); }
  /** Looking at one. Nothing is equipped yet. */
  function pick(b) {
    const s = save(), was = ui.at; ui.at = b.id; ui.act = 'idle'; ui.medal = -1; since = performance.now() / 1000; const isNew = s.news.butts.indexOf(b.id); if (isNew >= 0) { s.news.butts.splice(isNew, 1); env.root().querySelector(`[data-butt="${b.id}"] .nw`)?.remove(); env.persist(); }
    if (was !== b.id && !hidden(b)) env.fx('step-' + b.move, .7); if (pageOf(b) !== ui.page) leaf(pageOf(b) - ui.page, b); mark(b); refresh(); neat(env.root());
  }
  /** And this is the one. */
  function take(b = now()) { const s = save(); if (!env.owned(b)) return; if (s.butt !== b.id) { s.butt = b.id; const own = s.looks.find(l => l.butt === b.id); if (own) env.dress([...own.items]); } env.persist(); env.fx('ready', .7); env.chosen('butt'); }
  const step = d => { const l = row(), b = l[(l.indexOf(now()) + d + l.length) % l.length]; pick(b); };
  /** From the grid of everybody back to the pedestal, with the same portrait under your finger. */
  const look = b => { ui.view = ''; ui.at = b.id; ui.page = pageOf(b); env.redraw(); pick(b); env.first(); };
  function random() {
    const pool = list().filter(b => b !== now() && !hidden(b) && env.owned(b)); if (!pool.length) return; const b = pool[Math.floor(Math.random() * pool.length)], at = performance.now(); if (env.calm() || pool.length < 3) return look(b);
    hop = Array.from({ length: 8 }, (_, i) => ({ at: at + i * 65 + i * i * 5, b: pool[Math.floor(Math.random() * pool.length)] })); hop.push({ at: at + 900, b, last: true });
  }
  function click(d, el) {
    const s = save(); if (d.butt) { const b = byId(BUTTS, d.butt); hop = []; if (ui.view === 'all') look(b); else if (now() === b && env.keyed()) take(); else pick(b); return true; }
    if (d.show) { play(d.show); return true; }
    if (d.medal) { ui.medal = +d.medal; env.fx('swish', .35); $('.cs-pane').innerHTML = info(); $(`[data-medal="${d.medal}"]`).focus({ preventScroll: true }); return true; }
    if (d.pane) { ui.pane = d.pane; env.fx('swish', .4); env.root().querySelectorAll('[data-pane]').forEach(q => q.setAttribute('aria-selected', q === el)); $('.cs-pane').innerHTML = info(); neat(env.root()); return true; }
    if (d.favbutt) { const id = d.favbutt, on = !s.favButts.includes(id); s.favButts = on ? [...s.favButts, id] : s.favButts.filter(x => x !== id); env.persist(); env.fx('swish', .6); el.setAttribute('aria-pressed', on); return true; }
    if (d.bfilter) { const is = d.bfilter.startsWith('is:'); ui.kind = is ? d.bfilter.slice(3) : ''; ui.filter = is ? 'all' : d.bfilter; env.redraw(); return true; }
    if (d.dye !== undefined) { (s.ranks[now().id] ||= { dare: 0, got: [], tint: 0 }).tint = +d.dye; env.persist(); env.fx('swish', .7); show = null; $('.cs-dye').innerHTML = dye(); dyes(); big(performance.now() / 1000, .016); return true; }
    const go = v => { ui.view = v; ui.act = 'idle'; env.fx('swish', .4); env.redraw(); env.first(); }, own = { takeButt: () => take(), details: () => go('info'), everybody() { ui.sheet = Math.floor(Math.max(0, list().indexOf(now())) / LOT()); go('all'); }, pageBack: () => ui.view ? sheet(-1) : leaf(-1), pageNext: () => ui.view ? sheet(1) : leaf(1), buttBefore: () => step(-1), buttAfter: () => step(1), randomButt: random, tryButt: () => env.practice({ butt: now().id }), shareButt() { const s = save(), b = now(), st = s.stats.butts[b.id], home = places(b).home[0]; env.share('butt', { butt: skin(b), fit: worn(), rank: rankOf(s, b) ? `${ranks(s, b).filter(q => q.done).at(-1)?.name || 'Rookie'}, ${classOf(b)}` : classOf(b), line: lineOf(b), stage: home?.stage, lines: [['Runs', int(st?.runs || 0)], ['Victories', int(st?.wins || 0)], ['Best survival', st?.best ? clock(st.best) : 'None'], ['Kills', int(st?.kills || 0)], ['Stages beaten', `${wonStages(s, b).length} / ${STAGES.length}`], ['Super', b.sup.name]] }); } }[d.act]; own?.(); return !!own;
  }
  return { ui, html, after, frame, click, refresh, open(id, kind, back) { ui.at = id; ui.view = back ? ui.view : 'info'; if (!back) { ui.filter = 'all'; ui.kind = ''; } ui.page = pageOf(now()); }, focus(el) { if (!ui.view && el.dataset.butt && el.dataset.butt !== ui.at) pick(byId(BUTTS, el.dataset.butt)); }, close() { if (!ui.view || (ui.view === 'info' && env.linked())) return false; ui.view = ''; env.redraw(); env.first(); return true; }, room: () => ui.view ? 'stages' : 'butts', title: () => ui.view === 'info' ? now().name : ui.view === 'all' ? 'All butts' : 'Butts', visit() { ui.at = save().butt; ui.act = 'idle'; ui.pane = 'moves'; ui.view = ''; ui.page = -1; hop = []; }, at: now };
}
