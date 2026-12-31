// The Upgrades tab, "The Improvement Program": what every permanent upgrade does now, next and at most, what they add up to,
// full refunds, and the Executive Suite, where coins go once there is nothing left to improve.
import { PERMS, PERM_GROUPS, STATS, describe, byId } from './run-data.mjs';
import { EXECUTIVE } from './run-dossier.mjs';
import { rarityOf, RARITY } from './run-rarity.mjs';
import { wide, layout, hold, bar, int } from './run-parts.mjs';

/** What the next level costs, and what all the levels up to n cost together. */
export const costAt = (p, n) => Math.round(p.cost * (1 + n * .8)), costTo = (p, n) => Array.from({ length: n }, (_, i) => costAt(p, i)).reduce((a, b) => a + b, 0);
export const levelOf = (save, p) => Math.min(p.max, save.perms[p.id] || 0), invested = save => PERMS.reduce((n, p) => n + costTo(p, levelOf(save, p)), 0);
/** How many levels a purse can pay for, up to `most`. */
export function affordable(save, p, most = 99) { let n = levelOf(save, p), left = save.coins, k = 0; while (n < p.max && k < most && left >= costAt(p, n)) { left -= costAt(p, n); n++; k++; } return { levels: k, cost: save.coins - left }; }
export const doneOf = save => { const have = PERMS.reduce((n, p) => n + levelOf(save, p), 0), of = PERMS.reduce((n, p) => n + p.max, 0); return { have, of, part: have / of }; };
/** Everything the upgrades add up to: { stat: amount }, plus the ones that are counted rather than measured. */
export function sums(save, more = {}) { const out = {}; for (const p of PERMS) { const n = Math.min(p.max, levelOf(save, p) + (more[p.id] || 0)); for (const k in p.mods) out[k] = (out[k] || 0) + p.mods[k] * n; if (p.text && n) out['#' + p.id] = n; } return out; }
const COUNT = { reroll: 'rerolls per run', reserve: 'emergency snacks', bulk: 'new sets of deals', pass: 'banishes per run' };

/** Things to spend on when there is nothing left to improve. None of them makes anybody stronger. */
export const SUITE_AT = .5;
export const suiteOpen = save => doneOf(save).part >= SUITE_AT || save.vanity.length > 0;
export const GOODS = [
  ...PERM_GROUPS.map(([id, name, , icon]) => ({ id: `gold_${id}`, kind: 'gold', group: id, name: `Golden ${name}`, icon, cost: 600, text: `Gilds every ${name.toLowerCase()} upgrade. Max them all first.` })),
  ...[['bubbles', 'Suds', 900, 'Soap, going round and round.'], ['paper', 'Rolling Paper', 1200, 'Two ply, never ending.'], ['neon', 'Vacancy Sign', 1800, 'It buzzes. You can hear it, too.'], ['slots', 'Slot Lights', 2600, 'Straight off the machine.'], ['gold', 'Golden Plumbing', 4000, 'It still leaks.']].map(([id, name, cost, text]) => ({ id: `frame_${id}`, kind: 'frame', key: id, name, icon: 'frame', cost, text })),
  ...[['marble', 'Marble Lobby', 800, 'Cold to the touch.'], ['avocado', 'Avocado, 1974', 1000, 'Matching tub not included.'], ['rust', 'Old Pipes', 1000, 'Character, the landlord calls it.'], ['midnight', 'Midnight Flush', 1500, 'For when you should be asleep.'], ['casino', 'High Roller Lounge', 2200, 'No clocks. No windows.']].map(([id, name, cost, text]) => ({ id: `theme_${id}`, kind: 'theme', key: id, name, icon: 'mirrorglass', cost, text })),
  { id: 'dye_3', kind: 'dye', name: 'Obsidian', icon: 'crystal', cost: 3000, text: 'A color for every butt you own. Pick it on the Butts screen.' }, { id: 'dye_4', kind: 'dye', name: 'Cotton Candy', icon: 'lolly', cost: 3000, text: 'Every butt, spun sugar. Pick it on the Butts screen.' },
  ...[['plunger', 'The Golden Plunger', 'plunger', 1000, 'For outstanding suction.'], ['duck', 'Crystal Duck', 'duck', 1500, 'It judges you, quietly.'], ['seat', 'Marble Seat', 'toilet', 2500, 'Do not sit on it.'], ['roll', 'The Last Roll', 'roll', 4000, 'From the great shortage.'], ['poop', 'Self Portrait', 'poop', 7500, 'Bronze. Life size.']].map(([id, name, icon, cost, text]) => ({ id: `cup_${id}`, kind: 'cup', name, icon, cost, text: `${text} Stands in the Trophy Bowl.` })),
];
const SHELVES = [['gold', 'Golden icons'], ['frame', 'Profile frames'], ['theme', 'Menu themes'], ['dye', 'Colors for every butt'], ['wear', 'The Executive Suite collection'], ['cup', 'Decorative trophies']];
const FILTERS = [['all', 'All'], ['can', 'Affordable'], ['pins', 'Pinned'], ...PERM_GROUPS.map(g => [g[0], g[1]])], SORTS = [['dept', 'Department'], ['cost', 'Next cost'], ['left', 'Levels left']];

export function programScreen(env) {
  const ui = { at: '', filter: 'all', sort: 'dept', hide: false, sheet: '', page: 'perms', sure: false }, { $, pic } = env; let isWide = null, peek = '';
  const save = () => env.save(), now = () => byId(PERMS, ui.at), group = p => PERM_GROUPS.find(g => g[0] === p.group), gold = p => save().vanity.includes(`gold_${p.group}`), next = p => levelOf(save(), p) < p.max ? costAt(p, levelOf(save(), p)) : Infinity;
  const say = (p, n) => !n ? 'Nothing yet' : p.text ? `+${n} ${COUNT[p.id]}` : describe(p.mods, n).map(m => m.text).join(', '), dots = p => `<span class="up-dots" role="img" aria-label="Level ${levelOf(save(), p)} of ${p.max}">${Array.from({ length: p.max }, (_, i) => `<i class="${i < levelOf(save(), p) ? 'on' : ''}"></i>`).join('')}</span>`;
  function list() {
    const s = save(), l = PERMS.filter(p => (ui.filter === 'all' || p.group === ui.filter || (ui.filter === 'can' && affordable(s, p, 1).levels) || (ui.filter === 'pins' && s.pins.includes(p.id))) && !(ui.hide && next(p) === Infinity)), dept = p => PERM_GROUPS.findIndex(g => g[0] === p.group);
    return l.sort(ui.sort === 'cost' ? (a, b) => next(a) - next(b) : ui.sort === 'left' ? (a, b) => (b.max - levelOf(s, b)) - (a.max - levelOf(s, a)) : (a, b) => dept(a) - dept(b));
  }
  function card(p) {
    const s = save(), n = levelOf(s, p), full = n >= p.max, cost = next(p), g = group(p); return `<button class="up-card${ui.at === p.id ? ' on' : ''}${full ? ' full' : ''}${gold(p) ? ' gold' : ''}" data-up="${p.id}" aria-pressed="${ui.at === p.id}" style="--g:${g[2]}"><i>${pic(p.icon)}</i><span class="up-name"><b>${p.name}</b><small>${full ? 'Done' : `Level ${n}/${p.max}`}${s.pins.includes(p.id) ? pic('pin') : ''}</small></span>${dots(p)}<span class="up-line"><span>${full ? say(p, n) : `${say(p, n)} <em>to</em> ${say(p, n + 1)}`}</span>${full ? '' : `<b class="${cost <= s.coins ? '' : 'no'}">${pic('coin')} ${int(cost)}</b>`}</span></button>`;
  }
  function grid() {
    const l = list(); if (!l.length) return `<p class="st-none">${ui.filter === 'pins' ? 'Nothing pinned. Pin an upgrade to save up for it.' : ui.filter === 'can' ? 'Nothing you can pay for right now. Go and earn it.' : 'All done here.'}</p>`;
    if (ui.sort !== 'dept') return `<div class="up-grid">${l.map(card).join('')}</div>`; return PERM_GROUPS.filter(g => l.some(p => p.group === g[0])).map(g => `<section class="up-dept" style="--g:${g[2]}"><h4><i>${pic(g[3])}</i><b>${g[1]}</b><small>${g[4]}</small></h4><div class="up-grid">${l.filter(p => p.group === g[0]).map(card).join('')}</div></section>`).join('');
  }
  /** What everything adds up to, with what one more level would change. */
  function totals(id = peek || ui.at) {
    const p = byId(PERMS, id), more = p && levelOf(save(), p) < p.max ? { [p.id]: 1 } : {}, was = sums(save()), will = sums(save(), more), keys = [...new Set([...Object.keys(was), ...Object.keys(will)])].filter(k => will[k]); if (!keys.length) return '<p class="st-dim">Nothing yet. You are as nature made you.</p>';
    const word = (k, v) => k[0] === '#' ? `+${v}` : describe({ [k]: v })[0].text.replace(` ${STATS[k][0]}`, ''), name = k => k[0] === '#' ? COUNT[k.slice(1)] : STATS[k][0]; return `<dl class="up-sum">${keys.map(k => { const a = was[k] || 0, b = will[k], up = Math.abs(a - b) > 1e-9; return `<div class="${up ? 'up' : ''}"><dt>${name(k)}</dt><dd>${a || !up ? word(k, a) : '0'}${up ? `<em>${word(k, b)}</em>` : ''}</dd></div>`; }).join('')}</dl>`;
  }
  const row = (n, v, cls = '') => `<div class="${cls}"><dt>${n}</dt><dd>${v}</dd></div>`;
  function one(p) {
    const s = save(), n = levelOf(s, p), full = n >= p.max, a = affordable(s, p), c = next(p), g = group(p), on = s.pins.includes(p.id);
    return `<section class="up-one${gold(p) ? ' gold' : ''}" style="--g:${g[2]}"><div class="gd-top"><i>${pic(p.icon)}</i><div><h3 id="pnName">${p.name}</h3><p>${p.line}</p></div></div><p class="up-lv"><b>Level ${n}/${p.max}</b>${dots(p)}<small>${g[1]}</small></p><dl class="up-table">${row('Current', say(p, n))}${full ? '' : row('Next level', say(p, n + 1), 'next')}${row('Maximum', say(p, p.max))}</dl>
      ${full ? '<p class="st-dim">Finished. There is no more of this to buy.</p>' : `<button class="go up-buy" data-act="up1" ${c <= s.coins ? '' : 'disabled'}>${c <= s.coins ? `Upgrade for ${pic('coin')} ${int(c)}` : `${pic('coin')} ${int(c)}. ${int(c - s.coins)} short`}</button>`}
      <div class="up-more">${!full && a.levels > 1 ? `<button data-act="upMax">${a.levels} levels for ${pic('coin')} ${int(a.cost)}</button>` : ''}<button data-act="upPin" aria-pressed="${on}">${pic('pin')}${on ? 'Unpin' : 'Pin'}</button>${n ? `<button data-act="upBack">${pic('undo')}Refund one: ${pic('coin')} ${int(costAt(p, n - 1))}</button>` : ''}</div></section>`;
  }
  const bonus = () => `<section class="up-bonus"><h4>Your permanent bonuses</h4><div id="upSum">${totals()}</div></section>`;
  function panel() { const p = now(); return `<div class="st-in">${p ? one(p) : ''}${bonus()}</div>`; }
  const back = () => { const n = invested(save()); return ui.sure ? `<div class="up-sure" role="alertdialog" aria-label="Refund everything"><b>Hand back every upgrade for ${pic('coin')} ${int(n)}?</b><button data-act="upAll" class="go">Refund it all</button><button data-act="upKeep">Keep them</button></div>` : `<button data-act="upAsk" ${n ? '' : 'disabled'}>${pic('undo')}<span>Refund everything</span></button>`; };
  function perms() {
    const s = save(), d = doneOf(s); return `<dl class="up-facts">${row('Invested', `${pic('coin')} ${int(invested(s))}`)}${row('Levels', `${d.have} of ${d.of}`)}${row('Completed', `${Math.round(d.part * 100)}% ${bar(d.have, d.of)}`)}</dl>
      <div class="st-filters"><div>${FILTERS.map(([id, t]) => `<button data-upfilter="${id}" aria-pressed="${ui.filter === id}">${t}</button>`).join('')}</div></div><div class="st-filters low"><label class="pk">Sort by <select data-upsort>${SORTS.map(([id, t]) => `<option value="${id}" ${ui.sort === id ? 'selected' : ''}>${t}</option>`).join('')}</select></label><button class="tg" role="switch" data-act="upHide" aria-checked="${ui.hide}">Hide finished<i></i></button><span class="st-count"></span>${back()}</div>${grid()}`;
  }

  // ---- The Executive Suite ----------------------------------------------------------------------
  const maxed = g => PERMS.filter(p => p.group === g).every(p => levelOf(save(), p) >= p.max), open = () => suiteOpen(save()), using = o => o.kind === 'frame' ? save().frame === o.key : o.kind === 'theme' ? save().theme === o.key : false;
  function good(o) {
    const s = save(), has = s.vanity.includes(o.id), can = open() && (o.kind !== 'gold' || maxed(o.group)), sample = o.kind === 'frame' ? `<span class="fr fr-${o.key}">${pic('butt:classic')}</span>` : o.kind === 'theme' ? `<span class="up-theme" data-theme="${o.key}"><u></u><u></u><u></u><u></u></span>` : `<i class="${o.kind === 'gold' ? 'gilded' : o.kind === 'cup' ? 'cup' : ''}">${pic(o.icon)}</i>`;
    return `<article class="up-good${has ? ' has' : ''}">${sample}<div><b>${o.name}</b><small>${o.text}</small></div>${has ? o.kind === 'frame' || o.kind === 'theme' ? `<button data-use="${o.id}" aria-pressed="${using(o)}">${using(o) ? 'In use' : 'Use'}</button>` : `<em>Yours</em>` : `<button data-good="${o.id}" ${can && s.coins >= o.cost ? '' : 'disabled'} aria-label="Buy ${o.name} for ${o.cost} coins">${can ? '' : pic('lock')}${pic('coin')} ${int(o.cost)}</button>`}</article>`;
  }
  const worn = o => { const has = save().outfits.includes(o.id); return `<article class="up-good${has ? ' has' : ''}"><canvas data-good2="${o.id}" width="120" height="120"></canvas><div><b>${o.name}</b><small>${RARITY[rarityOf(o)][1]}. Worn from the Outfits screen.</small></div>${has ? '<em>Yours</em>' : `<button data-goodfit="${o.id}" ${open() && save().coins >= o.cost ? '' : 'disabled'}>${open() ? '' : pic('lock')}${pic('coin')} ${int(o.cost)}</button>`}</article>`; };
  const suite = () => `<p class="up-intro">${open() ? 'Nothing in here makes you any stronger. That is the point.' : `Opens once ${Math.round(SUITE_AT * 100)}% of the program is done. You are at ${Math.round(doneOf(save()).part * 100)}%.`}</p>${SHELVES.map(([kind, name]) => `<h4>${name}</h4><div class="up-goods">${kind === 'wear' ? EXECUTIVE.map(worn).join('') : GOODS.filter(o => o.kind === kind).map(good).join('')}</div>`).join('')}`;

  function html() {
    isWide = wide(env); const top = `<div class="up-head"><div><h3>The Improvement Program</h3><p>Building a better behind.</p></div><div class="pgs" role="group" aria-label="Pages"><button data-uppage="perms" aria-pressed="${ui.page === 'perms'}">Upgrades</button><button data-uppage="suite" aria-pressed="${ui.page === 'suite'}">${pic('crown')}Executive Suite</button></div></div>`;
    if (ui.page === 'suite') return `<div class="st-wrap"><div class="rs-scroll">${top}${suite()}</div></div>`; return layout(isWide, `${top}${perms()}${isWide ? '' : bonus()}`, () => isWide ? panel() : `<div class="st-in">${now() ? one(now()) : ''}</div>`, ui.sheet && now());
  }
  function after() {
    for (const el of env.root().querySelectorAll('[data-good2]')) env.outfit(el, el.dataset.good2); $('[data-upsort]')?.addEventListener('change', e => { ui.sort = e.target.value; env.redraw(); $('[data-upsort]').focus({ preventScroll: true }); });
    const show = e => { const id = e.target.closest?.('[data-up]')?.dataset.up || ''; if (id === peek) return; peek = id; const el = $('#upSum'); if (el) el.innerHTML = totals(); }, box = $('.st-wrap .rs-scroll'); box.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') show(e); }); box.addEventListener('pointerleave', () => { peek = ''; const el = $('#upSum'); if (el) el.innerHTML = totals(); }); box.addEventListener('focusin', show); if ($('.st-sheet')) hold(env, () => sheet(false));
  }
  function sheet(on) { ui.sheet = on; env.redraw(); (on ? $('.st-sheet .go:not(:disabled)') || $('.st-grab') : env.root().querySelector(`[data-up="${ui.at}"]`))?.focus({ preventScroll: true }); }
  /** After money has moved: everything is drawn again, with the coins counting along. */
  function changed(id, act, sound = 'coins') { env.persist(); env.fx(sound, 1); peek = ''; env.redraw(); (env.root().querySelector(`[data-act="${act}"]:not(:disabled)`) || env.root().querySelector(`[data-up="${id}"]`))?.focus({ preventScroll: true }); if (!env.calm()) { env.root().querySelector(`[data-up="${id}"]`)?.classList.add('paid'); $('.up-one')?.classList.add('paid'); } }
  function pay(p, n) { const s = save(), a = affordable(s, p, n); if (!a.levels) return; s.coins -= a.cost; s.spent.perms += a.cost; s.perms[p.id] = levelOf(s, p) + a.levels; if (s.perms[p.id] >= p.max) env.fx('jobdone', .8); changed(p.id, n > 1 ? 'upMax' : 'up1'); }
  function click(d) {
    const s = save(), p = now(); if (d.up) { ui.at = d.up; env.fx('swish', .4); if (isWide) { env.root().querySelectorAll('.up-card').forEach(el => { const on = el.dataset.up === d.up; el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); }); peek = ''; $('.st-panel').innerHTML = panel(); } else sheet(true); return true; }
    if (d.upfilter) { ui.filter = d.upfilter; env.redraw(); env.root().querySelector(`[data-upfilter="${d.upfilter}"]`)?.focus({ preventScroll: true }); return true; } if (d.uppage) { ui.page = d.uppage; ui.sheet = false; env.redraw(); env.root().querySelector(`[data-uppage="${d.uppage}"]`)?.focus({ preventScroll: true }); return true; }
    if (d.good) { env.offer('show', d.good); return true; } if (d.goodfit) { env.offer('fit', d.goodfit); return true; }
    if (d.use) { const o = byId(GOODS, d.use), k = o.kind; s[k] = s[k] === o.key ? '' : o.key; env.persist(); env.fx('swish', .7); env.dressUp(); env.redraw(); env.root().querySelector(`[data-use="${d.use}"]`)?.focus({ preventScroll: true }); return true; }
    const own = { unsheet: () => sheet(false), up1: () => pay(p, 1), upMax: () => pay(p, 99), upHide() { ui.hide = !ui.hide; env.redraw(); $('[data-act=upHide]').focus({ preventScroll: true }); }, upPin() { s.pins = s.pins.includes(p.id) ? s.pins.filter(x => x !== p.id) : [...s.pins, p.id]; changed(p.id, 'upPin', 'swish'); },
      upBack() { const n = levelOf(s, p); if (!n) return; s.coins += costAt(p, n - 1); s.spent.perms = Math.max(0, s.spent.perms - costAt(p, n - 1)); s.perms[p.id] = n - 1; changed(p.id, 'upBack'); }, upAsk() { ui.sure = true; env.redraw(); $('[data-act=upKeep]').focus({ preventScroll: true }); }, upKeep() { ui.sure = false; env.redraw(); $('[data-act=upAsk]').focus({ preventScroll: true }); }, upAll() { s.coins += invested(s); s.spent.perms = 0; for (const q of PERMS) delete s.perms[q.id]; ui.sure = false; changed('', 'upAsk'); } }[d.act]; own?.(); return !!own;
  }
  return { ui, html, after, frame() { if (isWide !== wide(env)) { ui.sheet = false; env.redraw(); } }, click, refresh: () => env.redraw(), at: now, open(id) { ui.page = 'perms'; ui.at = id; ui.filter = 'all'; ui.hide = false; ui.sheet = !wide(env); }, close: () => ui.sheet && !isWide ? (sheet(false), true) : false, visit() { ui.sheet = false; ui.sure = false; peek = ''; if (!now() && wide(env)) ui.at = PERMS[0].id; } };
}
