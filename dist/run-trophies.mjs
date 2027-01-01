// The Goals tab, "The Trophy Bowl": what you have done, what is nearly done, what to try next, and every goal by category.
import { GOALS, CATEGORIES, TIERS, categoryOf, tierOf, kindOf, quipOf, bestTry, standing, pageOf, closest, suggested, listed } from './run-goals.mjs';
import { GOODS } from './run-program.mjs';
import { TRACKED } from './run-save.mjs';
import { opts, setOpt } from './options.mjs';
import { byId } from './run-data.mjs';
import { goalPin } from './run-pins.mjs';
import { bar, int, link, clock } from './run-parts.mjs';

const KINDS = ['Career', 'Single Run', 'Stage', 'Character', 'Secret'], WHAT = { Career: 'Adds up over all your runs', 'Single Run': 'All in one go', Stage: 'Needs one place', Character: 'Needs one butt', Secret: 'Nobody is telling' };
/** Adds or removes a goal from the three you follow. Returns what to tell the player if it cannot. */
export function track(save, id) { if (save.tracked.includes(id)) { save.tracked = save.tracked.filter(x => x !== id); return ''; } if (save.tracked.length >= TRACKED) return `You can follow ${TRACKED} goals at a time. Let go of one first.`; save.tracked = [...save.tracked, id]; return ''; }

export function trophyScreen(env) {
  const ui = { cat: '', show: 'all', kind: '', hit: '', note: '' }, { $, pic } = env, save = () => env.save(), done = g => save().goals.includes(g.id), all = () => listed(save()), of = c => all().filter(g => categoryOf(g) === c);
  const dark = g => g.hush && !done(g), unit = (n, u) => u === 'time' ? clock(n) : int(Math.floor(n)), ready = g => !done(g) && g.have && standing(g, save())[0] >= g.of;
  function progress(g) {
    if (done(g)) return ''; if (dark(g)) return '<small class="tb-left">Hidden until you do it</small>'; if (ready(g)) return '<small class="tb-left up">Ready. It pays out after your next run</small>'; const t = bestTry(g, save());
    if (g.have) { const [a, b] = standing(g, save()); return b > 1 ? `${bar(a, b)}<small class="tb-left"><b>${int(Math.floor(a))}/${int(b)}${g.unit ? ' ' + g.unit : ''}</b>${Math.floor(a / b * 1000) / 10}% complete<span>${int(Math.ceil(b - a))}${g.unit ? ' ' + g.unit : ''} remaining</span></small>` : ''; }
    return t ? `${bar(t.have, t.of)}<small class="tb-left"><b>${unit(t.have, t.unit)}/${unit(t.of, t.unit)}</b>${t.have ? 'Best try so far' : 'Not tried yet'}</small>` : '';
  }
  function card(g) {
    const d = done(g), t = tierOf(g), k = kindOf(g), on = save().tracked.includes(g.id), page = !dark(g) && pageOf(g), fresh = save().news.goals.includes(g.id);
    return `<article class="tb-card t${t}${t >= 3 ? ' rare' : ''}${d ? ' done' : ''}${ui.hit === g.id ? ' hit' : ''}" id="goal-${g.id}"><i class="tb-art" data-pin="${goalPin(g, d)}"></i><div class="tb-text"><h4>${dark(g) ? 'Something odd' : g.name}${fresh ? '<em class="nw">New</em>' : ''}</h4><p class="tb-quip">${dark(g) ? 'You will know it when it happens.' : quipOf(g)}</p><p>${dark(g) ? 'Keep your eyes open.' : g.text}</p>${progress(g)}</div>
      <footer><span class="tb-tier">${TIERS[t][1]}</span><span class="tb-state">${d ? 'Earned' : 'Locked'}</span><span title="${WHAT[k]}">${k}</span><span class="tb-pay">${pic('coin')}${int(g.pay)}${d ? ' paid' : ''}</span>${d || dark(g) ? '' : `<button data-track="${g.id}" aria-pressed="${on}" aria-label="${on ? 'Stop tracking' : 'Track'} ${g.name}">${pic('pin')}${on ? 'Tracking' : 'Track Goal'}</button>`}${page ? `<button data-link="${page[0]}">${page[1]}</button>` : ''}</footer></article>`;
  }
  const shelf = (title, list, none, more = '') => `<section class="tb-row"><h4>${title}${more}</h4>${list.length ? `<div class="tb-grid">${list.map(card).join('')}</div>` : `<p class="st-dim">${none}</p>`}</section>`;
  function front() {
    const s = save(), cups = GOODS.filter(o => o.kind === 'cup' && s.vanity.includes(o.id)), recent = s.goals.slice(-4).reverse().map(id => byId(GOALS, id)).filter(Boolean), follow = s.tracked.map(id => byId(GOALS, id)).filter(Boolean);
    return `<div class="tb-cats">${CATEGORIES.map(([id, name, icon]) => { const l = of(id), n = l.filter(done).length; return `<button data-cat="${id}"><i>${pic(icon)}</i><b>${name}</b><small>${n} of ${l.length}</small>${bar(n, l.length, n === l.length ? 'gold' : '')}</button>`; }).join('')}</div>
      ${cups.length ? `<div class="tb-shelf" aria-label="Your trophies">${cups.map(o => `<figure>${pic(o.icon)}<figcaption>${o.name}</figcaption></figure>`).join('')}</div>` : ''}
      ${shelf('Tracked', follow, 'Nothing tracked. Pick up to three goals and watch them during a run.', `<button class="tg" role="switch" data-act="goalHud" aria-checked="${opts.goalHud}">Show in runs<i></i></button>`)}${shelf('Closest to done', closest(s, 4).filter(g => !s.tracked.includes(g.id)), 'Play a run or two and this fills up.')}${shelf('Try next', suggested(s, 4), 'You have started on everything there is.')}${shelf('Recently completed', recent, 'Nothing yet. Everybody starts somewhere, usually sitting down.')}`;
  }
  function list() {
    const c = CATEGORIES.find(q => q[0] === ui.cat), base = ui.cat === 'all' ? all() : of(ui.cat), l = base.filter(g => (ui.show === 'all' || (ui.show === 'done') === done(g)) && (!ui.kind || kindOf(g) === ui.kind)).sort((a, b) => done(a) - done(b)), n = base.filter(done).length;
    return `<div class="gd-head"><button data-act="cats" class="bk"><svg class="st-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>All</button><h3>${c ? pic(c[2]) + c[1] : 'Every goal'}</h3><small>${n} of ${base.length} done</small></div><div class="st-filters low"><div class="pgs">${[['all', 'All'], ['todo', 'To do'], ['done', 'Done']].map(([id, t]) => `<button data-show="${id}" aria-pressed="${ui.show === id}">${t}</button>`).join('')}</div><label class="pk">Kind <select data-gkind><option value="">Any</option>${KINDS.map(k => `<option ${ui.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>${l.length ? `<div class="tb-grid">${l.map(card).join('')}</div>` : '<p class="st-none">Nothing here fits.</p>'}`;
  }
  function html() {
    const l = all(), n = l.filter(done).length, fact = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`; return `<div class="st-wrap"><div class="rs-scroll tb"><div class="tb-head"><div><h3>The Trophy Bowl</h3><p>An impressive record of questionable accomplishments.</p></div>${ui.cat ? '' : `<button data-cat="all">${pic('grid')}Every goal</button>`}</div><dl class="up-facts four">${fact('Completed', int(n))}${fact('Remaining', int(l.length - n))}${fact('Completion', `${Math.floor(n / l.length * 1000) / 10}% ${bar(n, l.length, 'gold')}`)}${fact('Tracked', `${save().tracked.length} of ${TRACKED}`)}</dl><p class="tb-note" id="tbNote" role="status">${ui.note}</p>${ui.cat ? list() : front()}</div></div>`;
  }
  const focus = q => env.root().querySelector(q)?.focus({ preventScroll: true });
  function click(d) {
    const s = save(); if (d.track) { const y = $('.rs-scroll').scrollTop; ui.note = track(s, d.track); env.persist(); env.fx(ui.note ? 'unswish' : 'swish', .7); env.redraw(); $('.rs-scroll').scrollTop = ui.note ? 0 : y; ui.note = ''; focus(`[data-track="${d.track}"]`); return true; }
    if (d.cat) { ui.cat = d.cat; ui.show = 'all'; ui.kind = ''; env.redraw(); $('.rs-scroll').scrollTop = 0; focus('.gd-head .bk'); return true; } if (d.show) { ui.show = d.show; env.redraw(); focus(`[data-show="${d.show}"]`); return true; }
    if (d.act === 'cats') { const was = ui.cat; ui.cat = ''; ui.hit = ''; env.redraw(); $('.rs-scroll').scrollTop = 0; focus(`[data-cat="${was}"]`); return true; } if (d.act === 'goalHud') { setOpt('goalHud', !opts.goalHud); env.redraw(); focus('[data-act=goalHud]'); return true; } return false;
  }
  /** Pins are drawn as they come into view: a hundred and eighty of them at once would hold everything up. */
  let eyes = null; function pins() { eyes?.disconnect(); const put = el => { el.innerHTML = pic(el.dataset.pin); eyes.unobserve(el); }; eyes = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) put(e.target); }, { rootMargin: '500px' }); for (const el of env.root().querySelectorAll('[data-pin]')) eyes.observe(el); }
  return { ui, html, after() { pins(); $('[data-gkind]')?.addEventListener('change', e => { ui.kind = e.target.value; env.redraw(); focus('[data-gkind]'); }); }, frame() {}, click, refresh: () => env.redraw(), at: () => ui.cat ? { id: `@${ui.cat}` } : null, open(id) { if (id[0] === '@') { ui.cat = id.slice(1); return; } const g = byId(GOALS, id); ui.hit = id; ui.cat = g ? categoryOf(g) : ''; ui.show = 'all'; ui.kind = ''; }, close() { if (!ui.cat) return false; click({ act: 'cats' }); return true; }, visit() { ui.hit = ''; ui.cat = ''; } };
}
