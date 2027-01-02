// The Goals tab: a trophy cabinet with a place for every category. Behind it every goal of one, the whole list, and what to try next.
import { GOALS, CATEGORIES, TIERS, categoryOf, tierOf, kindOf, quipOf, bestTry, standing, pageOf, closest, suggested, listed } from './run-goals.mjs';
import { GOODS } from './run-program.mjs';
import { TRACKED } from './run-save.mjs';
import { opts, setOpt } from './options.mjs';
import { byId } from './run-data.mjs';
import { goalPin } from './run-pins.mjs';
import { bar, int, clock, menu, wide } from './run-parts.mjs';
import { mark as sign } from './run-marks.mjs';

const KINDS = ['Career', 'Single Run', 'Stage', 'Character', 'Secret'], WHAT = { Career: 'Adds up over all your runs', 'Single Run': 'All in one go', Stage: 'Needs one place', Character: 'Needs one butt', Secret: 'Nobody is telling' };
/** Adds or removes a goal from the three you follow. Returns what to tell the player if it cannot. */
export function track(save, id) { if (save.tracked.includes(id)) { save.tracked = save.tracked.filter(x => x !== id); return ''; } if (save.tracked.length >= TRACKED) return `You can follow ${TRACKED} goals at a time. Let go of one first.`; save.tracked = [...save.tracked, id]; return ''; }

export function trophyScreen(env) {
  let isWide = null; const ui = { cat: '', show: 'all', kind: '', hit: '', note: '' }, { $, pic } = env, save = () => env.save(), done = g => save().goals.includes(g.id), all = () => listed(save()), of = c => all().filter(g => categoryOf(g) === c);
  const dark = g => g.hush && !done(g), unit = (n, u) => u === 'time' ? clock(n) : int(Math.floor(n)), ready = g => !done(g) && g.have && standing(g, save())[0] >= g.of;
  function progress(g) {
    if (done(g)) return ''; if (dark(g)) return '<small class="tb-left">Hidden until you do it</small>'; if (ready(g)) return '<small class="tb-left up">Ready. It pays out after your next run</small>'; const t = bestTry(g, save());
    if (g.have) { const [a, b] = standing(g, save()); return b > 1 ? `${bar(a, b)}<small class="tb-left"><b>${int(Math.floor(a))}/${int(b)}${g.unit ? ' ' + g.unit : ''}</b>${Math.floor(a / b * 1000) / 10}% complete<span>${int(Math.ceil(b - a))}${g.unit ? ' ' + g.unit : ''} remaining</span></small>` : ''; }
    return t ? `${bar(t.have, t.of)}<small class="tb-left"><b>${unit(t.have, t.unit)}/${unit(t.of, t.unit)}</b>${t.have ? 'Best try so far' : 'Not tried yet'}</small>` : '';
  }
  function card(g) {
    const d = done(g), t = tierOf(g), k = kindOf(g), on = save().tracked.includes(g.id), page = !dark(g) && pageOf(g), fresh = save().news.goals.includes(g.id);
    return `<article class="tb-card t${t}${t >= 3 ? ' rare' : ''}${d ? ' done' : ''}${ui.hit === g.id ? ' hit' : ''}" id="goal-${g.id}"><i class="tb-art" data-pin="${goalPin(g, d)}"></i><div class="tb-text"><h4>${dark(g) ? 'Something odd' : g.name}${fresh ? '<em class="nw">New</em>' : ''}</h4><p class="tb-quip">${dark(g) ? 'You will know it when it happens.' : quipOf(g)}</p><p>${dark(g) ? 'Keep your eyes open.' : g.text}</p>${progress(g)}</div>
      <footer><span class="tb-tier">${TIERS[t][1]}</span><span class="tb-state">${d ? 'Earned' : 'Locked'}</span><span title="${WHAT[k]}">${k}</span><span class="tb-pay">${pic('coin')}${int(g.pay)}${d ? ' paid' : ''}</span>${d || dark(g) ? '' : `<button data-track="${g.id}" aria-pressed="${on}" aria-label="${on ? 'Stop tracking' : 'Track'} ${g.name}">${pic('pin')}${on ? 'Tracking' : 'Track<span class="more"> Goal</span>'}</button>`}${page ? `<button data-link="${page[0]}">${page[1]}</button>` : ''}</footer></article>`;
  }
  const shelf = (title, list, none, more = '') => `<section class="tb-row"><h4>${title}${more}</h4>${list.length ? `<div class="tb-grid">${list.map(card).join('')}</div>` : `<p class="st-dim">${none}</p>`}</section>`;
  const cups = () => GOODS.filter(o => o.kind === 'cup' && save().vanity.includes(o.id)), won = () => cups().length ? `<div class="gl-cups" aria-label="Your trophies">${cups().map(o => `<figure>${pic(o.icon)}<figcaption>${o.name}</figcaption></figure>`).join('')}</div>` : '';
  /** The cabinet. On a wide screen the trophies you bought stand on the bottom shelf. */
  function front() {
    const l = all(), n = l.filter(done).length; isWide = wide(env);
    return `<div class="hd"><p class="gl-sum"><b>${int(n)}</b> of ${int(l.length)} done</p><button class="quiet" data-cat="next">${sign('up')}<span>Next up</span></button><button class="quiet" data-cat="all">${sign('grid')}<span>Every goal</span></button></div><div class="scr gl"><div class="gl-cats">${CATEGORIES.map(([id, name, icon]) => { const l = of(id), n = l.filter(done).length; return `<button data-cat="${id}" aria-label="${name}, ${n} of ${l.length} done"><i>${pic(icon)}</i><b>${name}</b>${bar(n, l.length)}<small>${n} / ${l.length}</small></button>`; }).join('')}</div>${isWide ? won() || '<p class="gl-none">Trophies from the Executive Suite stand here.</p>' : ''}</div>`;
  }
  /** The ones you follow and the ones you are close to. */
  function next() {
    const s = save(), follow = s.tracked.map(id => byId(GOALS, id)).filter(Boolean), near = closest(s, 4).filter(g => !s.tracked.includes(g.id));
    return `${shelf('Tracked', follow, 'Nothing tracked. Pick up to three goals and watch them during a run.', `<button class="tg" role="switch" data-act="goalHud" aria-checked="${opts.goalHud}">Show in runs<i></i></button>`)}${shelf('Closest to done', near.length ? near : suggested(s, 4), 'You have started on everything there is.')}${wide(env) ? '' : won()}`;
  }
  function list() {
    const base = ui.cat === 'all' ? all() : of(ui.cat), l = base.filter(g => (ui.show === 'all' || (ui.show === 'done') === done(g)) && (!ui.kind || kindOf(g) === ui.kind)).sort((a, b) => done(a) - done(b));
    return l.length ? `<div class="tb-grid">${l.map(card).join('')}</div>` : '<p class="st-none">Nothing here fits.</p>';
  }
  function html() {
    if (!ui.cat) return front(); const base = ui.cat === 'next' ? [] : ui.cat === 'all' ? all() : of(ui.cat);
    return `${base.length ? `<div class="hd"><p class="gl-sum"><b>${base.filter(done).length}</b> of ${base.length} done</p>${menu('show', 'Show', [['all', 'All'], ['todo', 'To do'], ['done', 'Done'], { label: 'Kind', list: KINDS.map(k => [`is:${k}`, k]) }], ui.kind ? `is:${ui.kind}` : ui.show)}</div>` : ''}<div class="rs-scroll tb"><p class="tb-note" id="tbNote" role="status">${ui.note}</p>${ui.cat === 'next' ? next() : list()}</div>`;
  }
  const top = (y = 0) => { const b = $('.rs-scroll'); if (b) b.scrollTop = y; };
  const focus = q => env.root().querySelector(q)?.focus({ preventScroll: true });
  function click(d) {
    const s = save(); if (d.track) { const y = $('.rs-scroll').scrollTop; ui.note = track(s, d.track); env.persist(); env.fx(ui.note ? 'unswish' : 'swish', .7); env.redraw(); $('.rs-scroll').scrollTop = ui.note ? 0 : y; ui.note = ''; focus(`[data-track="${d.track}"]`); return true; }
    if (d.cat) { ui.cat = d.cat; ui.show = 'all'; ui.kind = ''; env.redraw(); top(); env.first(); return true; } if (d.show) { const is = d.show.startsWith('is:'); ui.kind = is ? d.show.slice(3) : ''; ui.show = is ? 'all' : d.show; env.redraw(); return true; }
    if (d.act === 'cats') { const was = ui.cat; ui.cat = ''; ui.hit = ''; env.redraw(); focus(`[data-cat="${was}"]`); return true; } if (d.act === 'goalHud') { setOpt('goalHud', !opts.goalHud); env.redraw(); focus('[data-act=goalHud]'); return true; } return false;
  }
  /** Pins are drawn as they come into view: a hundred and eighty of them at once would hold everything up. */
  let eyes = null; function pins() { eyes?.disconnect(); const put = el => { el.innerHTML = pic(el.dataset.pin); eyes.unobserve(el); }; eyes = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) put(e.target); }, { rootMargin: '500px' }); for (const el of env.root().querySelectorAll('[data-pin]')) eyes.observe(el); }
  const shut = () => { if (!ui.cat) return false; click({ act: 'cats' }); return true; };
  return { ui, html, after: pins, title: () => ui.cat === 'next' ? 'Next Up' : ui.cat === 'all' ? 'Every Goal' : CATEGORIES.find(c => c[0] === ui.cat)?.[1] || 'Goals', room: () => 'goals', frame() { if (!ui.cat && isWide !== wide(env)) env.redraw(); }, click, refresh: () => env.redraw(), at: () => ui.cat ? { id: `@${ui.cat}` } : null, open(id) { if (id[0] === '@') { ui.cat = id.slice(1); return; } const g = byId(GOALS, id); ui.hit = id; ui.cat = g ? categoryOf(g) : ''; ui.show = 'all'; ui.kind = ''; }, close: shut, visit() { ui.hit = ''; ui.cat = ''; } };
}
