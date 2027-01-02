// The Butts tab. The butt you are looking at is the page: a big picture of it, its stats and the button that starts the run. Beside
// that is everybody else to pick from, and everything there is to know about it. What the classes, ratings and ranks mean is in run-classes.mjs. run.mjs hands over `env`.
import { medalPin } from './run-pins.mjs';
import { BUTTS, WEAPONS, STAGES, STYLES, SUPER_LEVEL, AILMENTS, NEEDS, shrugs, byId } from './run-data.mjs';
import { classOf, hardOf, lineOf, CLASSES, CLASS_LIST, BUTT_FILTERS, ratings, pros, cons, ranks, rankOf, masteredButt, wonStages, mayDye, tintOf } from './run-classes.mjs';
import { places } from './run-homes.mjs';
import { path } from './run-secrets.mjs';
import { stage, portraitCard } from './run-show.mjs';
import { Show } from './run-practice.mjs';
import { dyed } from './run-view.mjs';
import { EVERY } from './run-crapendium.mjs';
import { met } from './run-bossfile.mjs';
import { shut, goalText } from './run-arms.mjs';
import { TICK, HEART, PLAY, fit, wide, seen, inSight, off, face, link, bar, menu, fold, clock, int } from './run-parts.mjs';

const ACTS = [['idle', 'Standing'], ['attack', 'Attack'], ['evo', 'Evolution'], ['super', 'Super'], ['dash', 'Dash'], ['victory', 'Victory']], POSES = ['idle', 'victory'];
const TINTS = ['Original', 'Second color', 'Prestige', 'Obsidian', 'Cotton candy'];

export function buttScreen(env) {
  const ui = { at: '', filter: 'all', kind: '', act: 'idle' }, { $, pic, chips } = env; let isWide = null, cards = [], turn = 0, show = null, since = 0, hop = [];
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
    return `<div class="bt-card${at ? ' on' : ''}${own ? '' : ' shut'}${used ? ' used' : ''}${!dark && rankOf(s, b) >= 5 ? ' gilt' : ''}" data-card="${b.id}"><button data-butt="${b.id}" aria-pressed="${at}" aria-label="${label}${fav ? '. Favorite' : ''}"><canvas data-art="${b.id}"></canvas>${TICK}<b>${dark ? '???' : b.name}</b>${own || dark ? '' : `<small>${b.need || b.secret ? pic('lock') : why(b)}</small>`}</button>${fav && !dark ? `<span class="bt-fav" aria-hidden="true">${HEART}</span>` : ''}${fresh ? '<span class="nw">New</span>' : ''}</div>`;
  }
  const NONE = { fav: 'No favorites yet. Every butt has a heart next to its name.', buy: 'Nothing left to buy. You own every cheek in the shop.', unmastered: 'Every butt is mastered. Go outside.', home: 'No butt you know has its Home Turf on the stage you picked.', secret: 'Nothing here.' };
  const grid = () => { const l = list(); return l.length ? l.map(card).join('') : `<p class="st-none">${NONE[ui.filter] || 'No butt fits both filters.'}</p>`; };

  // ---- Everything about one butt --------------------------------------------------------
  const dots = (n, name) => `<span class="bt-dots" role="img" aria-label="${name} ${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const view = label => `<div class="pk-view"><canvas id="btView" role="img" aria-label="${label}"></canvas></div>`, named = ui => ACTS.find(a => a[0] === ui.act)[1].toLowerCase();
  const rows = l => l.map(([n, v]) => `<div><dt>${n}</dt><dd>${dots(v, n)}</dd></div>`).join('');
  /** The button at the end: start, unlock, or what is still missing. */
  function foot(b = now(), s = save()) {
    if (hidden(b)) return '<button class="go" disabled>Undiscovered</button>'; const own = env.owned(b);
    return `${own ? `<button class="go" data-act="start">START RUN</button>` : b.need || b.secret ? `<button class="go" disabled>${pic('lock')} ${b.need ? `${NEEDS[b.need].text}: ${NEEDS[b.need].have(s)} / ${NEEDS[b.need].of}` : 'Locked'}</button>` : `<button class="go" data-act="unlock" data-buy="${b.id}" ${s.coins < b.cost ? 'disabled' : ''}>Unlock for ${pic('coin')} ${b.cost}</button>`}<button class="alt" data-act="tryButt">${own ? 'Practice' : 'Try it'}</button>${own ? `<button class="alt sq" data-act="shareButt" aria-label="Share ${b.name}">${pic('share')}</button>` : ''}`;
  }
  /** The butt itself: picture, name and stats. */
  function hero(b = now(), s = save()) {
    if (hidden(b)) return `${view('A shape nobody recognizes')}<div class="pk-name"><h3 id="pnName">???</h3><p>Nobody has found this one yet</p></div>${isWide ? `<div class="pk-go">${foot()}</div>` : ''}`;
    return `${view(`${b.name}, ${named(ui)}`)}<div class="pk-name"><h3 id="pnName">${b.name}</h3><p>${lineOf(b)}</p><button class="hrt" data-favbutt="${b.id}" aria-pressed="${s.favButts.includes(b.id)}" aria-label="Favorite">${HEART}</button></div><dl class="pk-rate">${rows(ratings(b))}</dl>${isWide ? `<div class="pk-go">${foot()}</div>` : ''}`;
  }
  function secretInfo(b) {
    const p = path(b, save()); return `<section><h4>What is known</h4><p class="pk-say">"${p.hint}"</p><p class="st-dim">${p.have} of ${p.of} ${p.of === 1 ? 'thing' : 'things'} done. ${p.have ? 'You are on the right track.' : 'That line up there is all anybody will tell you.'}</p>${bar(p.have, p.of, 'gold')}${p.have ? `<ul class="st-goals2">${p.steps.filter(q => q[1]).map(q => `<li class="got">${pic('check')}<span>${byId(EVERY, q[0]) ? `Defeat ${byId(EVERY, q[0]).name}` : q[0]}</span></li>`).join('')}</ul>` : ''}</section>`;
  }
  /** A move you can watch: pressing it plays it in the big picture. */
  const move = (act, icon, kind, name, text) => `<button class="mv" data-show="${act}" aria-pressed="${ui.act === act}"><i>${pic(icon)}</i><span><small>${kind}</small><b>${name}</b>${text}</span>${PLAY}</button>`;
  function info() {
    const b = now(), s = save(); if (hidden(b)) return secretInfo(b); const own = env.owned(b), w = byId(WEAPONS, b.weapon), home = places(b), st = s.stats.butts[b.id], got = ranks(s, b), up = pros(b), down = cons(b), gun = st && Object.entries(st.by).filter(([id]) => byId(WEAPONS, id)).sort((p, q) => q[1].d - p[1].d)[0], proof = b.proof || {}, closed = shut(s, w.id);
    const row = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`, turf = (l, icon, word, cls) => l.map(o => link(`stage:${o.stage.id}`, `${pic(icon)}<span><small>${word}</small><b>${o.stage.name}</b>${o.why}</span>`, cls)).join('');
    return `<section><h4>${classOf(b)}</h4><p class="pk-say">${CLASSES[classOf(b)]}</p><p class="bt-hard">Difficulty ${dots(hardOf(b), 'Difficulty')}</p>${up.length + down.length ? `<div class="rs-chips">${chips([...up, ...down])}</div>` : ''}</section>
      <section><h4>Moves</h4><div class="mvs">${move('dash', 'shoe', 'Movement', STYLES[b.move].name, STYLES[b.move].text)}${move('attack', w.icon, 'Attack', w.name, w.text)}${closed && !own ? '' : move('evo', w.evo.icon, 'Evolves into', w.evo.name, w.evo.text)}${move('super', b.sup.icon, `Super, from level ${SUPER_LEVEL}`, b.sup.name, b.sup.text)}${move('victory', 'trophy', 'After a win', 'Victory dance', 'Nobody asked for it.')}</div>
      ${closed ? `<p class="st-dim">${pic('lock')} ${b.name} always carries it. For everybody else: ${goalText(s, w.id, met).replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())}.</p>` : ''}${shrugs(b).length ? `<p class="bt-p">${pic('shield')}<span>Shrugs off ${[...shrugs(b).filter(n => !(proof.ails || []).some(id => byId(AILMENTS, id).name.toLowerCase() === n)).map(n => `<b>${n}</b>`), ...(proof.ails || []).map(id => link(`ail:${id}`, byId(AILMENTS, id).name, 'word'))].join(', ')}</span></p>` : ''}<p class="bt-p">${link(`weapon:${w.id}`, `${w.name} in the Guide`, 'word')}</p></section>
      ${home.home.length + home.weak.length ? `<section><h4>Home Turf</h4>${turf(home.home, 'door', 'Home Turf', 'good')}${turf(home.weak, 'hazard', 'Vulnerable', 'bad')}</section>` : ''}
      ${[1, 2, 3, 4].some(i => mayDye(s, b, i)) ? `<section><h4>Color</h4><div class="bt-dye" role="radiogroup" aria-label="Color">${TINTS.map((n, i) => mayDye(s, b, i) ? `<button role="radio" data-dye="${i}" aria-checked="${tintOf(s, b) === i}"><canvas data-dyed="${i}" width="96" height="96"></canvas>${n}</button>` : '').join('')}</div></section>` : ''}
      <section>${fold('ranks', 'Mastery', `${got.filter(q => q.done).length} of ${got.length}`, `<ol class="bt-ranks">${got.map(q => `<li class="${q.done ? 'got' : ''}"><i>${pic(medalPin(q.medal, q.done, `butt:${b.id}`))}</i><div><b>${q.name}</b><span>${q.text}</span>${q.done ? '' : `${bar(q.have, q.of)}<small>${int(q.have)} / ${int(q.of)}</small>`}<em>${pic('gift')} ${q.reward}</em></div></li>`).join('')}</ol>`)}
      ${fold('record', 'Records', st?.runs ? `${int(st.runs)} ${st.runs === 1 ? 'run' : 'runs'}` : 'No runs yet', `<dl class="st-facts three">${row('Runs', int(st?.runs || 0))}${row('Victories', int(st?.wins || 0))}${row('Best survival', st?.best ? clock(st.best) : 'None')}${row('Total kills', int(st?.kills || 0))}${row('Favorite weapon', gun ? link(`weapon:${gun[0]}`, byId(WEAPONS, gun[0]).name, 'word') : 'None')}${row('Stages beaten', `${wonStages(s, b).length} / ${STAGES.length}`)}</dl>`)}</section>`;
  }
  function html() {
    isWide = wide(env); if (!byId(BUTTS, ui.at)) ui.at = save().butt;
    return `<div class="rs-scroll"><div class="pg bt ${isWide ? 'wide' : ''}"><div class="pk-pair"><section class="pk-hero st-fix" aria-labelledby="pnName">${hero()}</section><section class="pk-list" aria-label="Every butt"><div class="st-filters">${menu('bfilter', 'Show', [{ label: 'Butts', list: BUTT_FILTERS.map(([id, t]) => [id, id === 'all' ? 'All butts' : t]) }, { label: 'Playstyle', list: CLASS_LIST.map(c => [`is:${c}`, c]) }], ui.kind ? `is:${ui.kind}` : ui.filter)}<button data-act="randomButt" aria-label="Pick one at random">${pic('dice')}</button></div><div class="bt-grid">${grid()}</div></section></div><section class="pk-info st-fix" aria-label="More about it">${info()}</section></div></div>${isWide ? '' : `<div class="pk-go pk-foot">${foot()}</div>`}`;
  }

  // ---- Painting -------------------------------------------------------------------------
  const art = (el, t, live, r) => { const b = byId(BUTTS, el.dataset.art), dark = hidden(b); fit(el, 1.5, r); portraitCard(el, dark ? b : skin(b), t, { mystery: dark, dark: !dark && !env.owned(b) && now() !== b && !live, calm: env.calm() }); };
  function big(t, dt) {
    const el = $('#btView'); if (!el) return; const b = now(); if (hidden(b)) { fit(el); portraitCard(el, b, t, { mystery: true, calm: env.calm() }); return; }
    if (POSES.includes(ui.act)) { show = null; fit(el); stage(el, skin(b), env.calm() ? t : t - since, worn(), ui.act, { calm: env.calm(), size: .8 }); return; }
    const key = `${b.id}|${ui.act}|${worn().join()}|${tintOf(save(), b)}`; if (show?.key !== key || show.canvas !== el) { show = new Show(el, b.id, ui.act, { fit: worn(), calm: env.calm(), flashes: env.flashes() }); show.key = key; show.view.skin = skin(b); } show.frame(dt || 0);
  }
  const dyes = () => env.root().querySelectorAll('[data-dyed]').forEach(el => portraitCard(el, dyed(now(), +el.dataset.dyed), 1, { calm: true }));
  function after() { const t = performance.now() / 1000; show = null; cards = [...env.root().querySelectorAll('[data-art]')]; const box = $('.rs-scroll'); for (const el of cards) el.fresh = true; for (const [el, r] of inSight(cards, box)) { art(el, t, false, r); el.fresh = false; } big(t, .016); dyes(); }
  let odd = false;
  function frame(at, dt) {
    const t = at / 1000; if (isWide !== wide(env)) { env.redraw(); return; }
    if (hop.length && at > hop[0].at) { const { b, last } = hop.shift(); mark(b); if (last) pick(b, true); else env.fx('reel1', .5); }
    const box = $('.rs-scroll'); odd = !odd; if (env.calm()) { for (const el of cards) if (el.fresh && seen(el, box)) { el.fresh = false; art(el, t); } if (!POSES.includes(ui.act) || off($('#btView'))) big(t, dt); return; }
    if (odd || !POSES.includes(ui.act)) big(t, dt); if (odd) return; const hot = cards.find(el => el.closest('.bt-card').matches(':hover,:focus-within')), on = cards.find(el => el.dataset.art === now().id), up = inSight(cards, box).map(q => q[0]); if (hot) art(hot, t, true); if (on && on !== hot && up.includes(on)) art(on, t, true);
    for (const el of up) if (el.fresh) { art(el, 2.6); el.fresh = false; } const el = up[turn++ % (up.length || 1)]; if (el && el !== hot && el !== on) art(el, 2.6);
  }

  // ---- Touching things ---------------------------------------------------------------------
  const mark = b => env.root().querySelectorAll('.bt-card').forEach(el => { const on = el.dataset.card === b.id; el.classList.toggle('on', on); el.querySelector('[data-butt]').setAttribute('aria-pressed', on); });
  function refresh(top) { const el = $('.pk-hero'); if (!el) return; show = null; el.innerHTML = hero(); $('.pk-info').innerHTML = info(); if (!isWide) $('.pk-foot').innerHTML = foot(); if (top) face(); big(performance.now() / 1000, .016); dyes(); }
  /** Plays a move in the big picture. Pressing it again stops it. */
  function play(act) { ui.act = ui.act === act ? 'idle' : act; since = performance.now() / 1000; show = null; for (const el of env.root().querySelectorAll('[data-show]')) el.setAttribute('aria-pressed', el.dataset.show === ui.act); $('#btView').setAttribute('aria-label', `${now().name}, ${named(ui)}`); env.fx(ui.act === 'dash' ? 'dash' : 'swish', .5); if (env.calm()) big(since, .016); if (!isWide) $('.rs-scroll').scrollTo({ top: 0, behavior: env.calm() ? 'auto' : 'smooth' }); else face(); }
  /** Looking at a butt picks it at once if it is yours. One that is not only gets looked at. */
  function pick(b, reveal = false) {
    const s = save(); ui.at = b.id; ui.act = 'idle'; since = performance.now() / 1000; const isNew = s.news.butts.indexOf(b.id); if (isNew >= 0) { s.news.butts.splice(isNew, 1); env.root().querySelector(`[data-card="${b.id}"] .nw`)?.remove(); env.persist(); env.badges(); }
    if (!hidden(b)) env.fx('step-' + b.move, .7); if (env.owned(b) && s.butt !== b.id) { s.butt = b.id; env.persist(); env.root().querySelectorAll('.bt-card').forEach(el => el.classList.toggle('used', el.dataset.card === b.id)); const own = s.looks.find(l => l.butt === b.id); if (own) env.dress([...own.items]); env.bar(); } mark(b); if (reveal) env.root().querySelector(`[data-card="${b.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: env.calm() ? 'auto' : 'smooth' }); refresh(true);
  }
  function random() {
    const pool = list().filter(b => b !== now() && !hidden(b) && env.owned(b)); if (!pool.length) return; const b = pool[Math.floor(Math.random() * pool.length)], at = performance.now(); if (env.calm() || pool.length < 3) return pick(b, true);
    hop = Array.from({ length: 8 }, (_, i) => ({ at: at + i * 65 + i * i * 5, b: pool[Math.floor(Math.random() * pool.length)] })); hop.push({ at: at + 900, b, last: true });
  }
  function click(d, el) {
    const s = save(); if (d.butt) { hop = []; pick(byId(BUTTS, d.butt)); return true; }
    if (d.show) { play(d.show); return true; }
    if (d.favbutt) { const id = d.favbutt, on = !s.favButts.includes(id); s.favButts = on ? [...s.favButts, id] : s.favButts.filter(x => x !== id); env.persist(); env.fx('swish', .6); el.setAttribute('aria-pressed', on); const c = env.root().querySelector(`[data-card="${id}"]`); if (ui.filter === 'fav') env.redraw(); else if (on) c?.insertAdjacentHTML('beforeend', `<span class="bt-fav" aria-hidden="true">${HEART}</span>`); else c?.querySelector('.bt-fav')?.remove(); return true; }
    if (d.bfilter) { const is = d.bfilter.startsWith('is:'); ui.kind = is ? d.bfilter.slice(3) : ''; ui.filter = is ? 'all' : d.bfilter; env.redraw(); return true; }
    if (d.dye !== undefined) { (s.ranks[now().id] ||= { dare: 0, got: [], tint: 0 }).tint = +d.dye; env.persist(); env.fx('swish', .7); refresh(); cards.filter(c => c.dataset.art === now().id).forEach(c => art(c, 2.6)); env.bar(); return true; }
    const own = { randomButt: random, tryButt: () => env.practice({ butt: now().id }), shareButt() { const s = save(), b = now(), st = s.stats.butts[b.id], home = places(b).home[0]; env.share('butt', { butt: skin(b), fit: worn(), rank: rankOf(s, b) ? `${ranks(s, b).filter(q => q.done).at(-1)?.name || 'Rookie'}, ${classOf(b)}` : classOf(b), line: lineOf(b), stage: home?.stage, lines: [['Runs', int(st?.runs || 0)], ['Victories', int(st?.wins || 0)], ['Best survival', st?.best ? clock(st.best) : 'None'], ['Kills', int(st?.kills || 0)], ['Stages beaten', `${wonStages(s, b).length} / ${STAGES.length}`], ['Super', b.sup.name]] }); } }[d.act]; own?.(); return !!own;
  }
  return { ui, html, after, frame, click, refresh, open(id, kind, back) { ui.at = id; if (!back) { ui.filter = 'all'; ui.kind = ''; } }, close: () => false, visit() { ui.at = save().butt; ui.act = 'idle'; hop = []; }, at: now };
}

