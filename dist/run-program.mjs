// The Upgrades page, "The Improvement Program": every permanent upgrade as one icon, and the one you look at lying on the bench in the
// gym: what it does now, what the next rank does, and one yellow button that buys it. Two more pages lie behind it: what they all add
// up to (with the full refund), and the Executive Suite, where coins go once there is nothing left to improve.
import { PERMS, PERM_GROUPS, STATS, describe, byId } from './run-data.mjs';
import { EXECUTIVE } from './run-dossier.mjs';
import { rarityOf, RARITY } from './run-rarity.mjs';
import { wide, fit, bar, int, tabs } from './run-parts.mjs';
import { mark as sign } from './run-marks.mjs';
import { STUDIO } from './run-view.mjs';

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
const SHELVES = [['gold', 'Golden icons'], ['frame', 'Profile frames'], ['theme', 'Menu themes'], ['dye', 'Butt colors'], ['wear', 'Clothes'], ['cup', 'Trophies']];

export function programScreen(env) {
  const ui = { at: '', page: 'perms', sure: false, shelf: 'gold' }, { $, pic } = env; let isWide = null;
  const save = () => env.save(), now = () => byId(PERMS, ui.at), group = p => PERM_GROUPS.find(g => g[0] === p.group), gold = p => save().vanity.includes(`gold_${p.group}`), next = p => levelOf(save(), p) < p.max ? costAt(p, levelOf(save(), p)) : Infinity;
  const cap = t => t[0].toUpperCase() + t.slice(1), dots = p => `<span class="up-dots" role="img" aria-label="Rank ${levelOf(save(), p)} of ${p.max}">${Array.from({ length: p.max }, (_, i) => `<i class="${i < levelOf(save(), p) ? 'on' : ''}"></i>`).join('')}</span>`;
  const word = (k, v) => k[0] === '#' ? `+${v}` : v ? describe({ [k]: v })[0].text.replace(` ${STATS[k][0]}`, '') : '0', label = k => cap(k[0] === '#' ? COUNT[k.slice(1)] : STATS[k][0]);
  /** One upgrade: its picture and how far it is. */
  function card(p) {
    const s = save(), n = levelOf(s, p), full = n >= p.max, cost = next(p); return `<button class="up-tile${ui.at === p.id ? ' on' : ''}${full ? ' full' : ''}${gold(p) ? ' gold' : ''}" data-up="${p.id}" aria-pressed="${ui.at === p.id}" ${ui.at === p.id ? 'data-first' : ''} aria-label="${p.name}. Rank ${n} of ${p.max}. ${full ? 'Maxed' : `${cost} coins for the next one`}${s.pins.includes(p.id) ? '. Pinned' : ''}"><i>${pic(p.icon)}</i>${dots(p)}${full ? `<b class="ok">${sign('check')}</b>` : ''}${s.pins.includes(p.id) ? `<u>${pic('pin')}</u>` : ''}</button>`;
  }
  /** What everything adds up to. */
  function totals() {
    const all = sums(save()), keys = Object.keys(all).filter(k => all[k]); if (!keys.length) return '<p class="up-intro">Nothing yet. You are as nature made you.</p>';
    return `<dl class="up-sum">${keys.map(k => `<div><dt>${label(k)}</dt><dd>${word(k, all[k])}</dd></div>`).join('')}</dl>`;
  }
  /** What it is called, what it does now and what it would do next. */
  function one(p) {
    const n = levelOf(save(), p), full = n >= p.max, mods = p.text ? { ['#' + p.id]: 1 } : p.mods, step = Object.entries(mods).map(([k, v]) => `<p class="up-step"><span>${label(k)}</span><span>${full ? `<b>${word(k, v * n)}</b>` : `${word(k, v * n)} ${sign('next')}<b>${word(k, v * (n + 1))}</b>`}</span></p>`).join('');
    return `<h3 id="pnName">${p.name}</h3><p class="up-line">${p.line}</p>${step}<p class="up-lv"><span>Rank ${n} / ${p.max}</span>${dots(p)}</p>`;
  }
  function buttons(p) {
    const s = save(), n = levelOf(s, p), full = n >= p.max, a = affordable(s, p), c = next(p), on = s.pins.includes(p.id);
    return `<button class="rnd" data-act="upPin" aria-pressed="${on}" aria-label="${on ? 'Unpin' : 'Pin'}" title="${on ? 'Unpin' : 'Pin'}">${pic('pin')}</button>${n ? `<button class="quiet" data-act="upBack" aria-label="Refund one rank, ${costAt(p, n - 1)} coins back">${sign('undo')}<span>Refund</span> ${pic('coin')} ${int(costAt(p, n - 1))}</button>` : ''}${!full && a.levels > 1 ? `<button class="quiet" data-act="upMax">${a.levels} ranks ${pic('coin')} ${int(a.cost)}</button>` : ''}${full ? `<button class="go" disabled>${sign('check')}Maxed</button>` : `<button class="go" data-act="up1" ${c <= s.coins ? '' : 'disabled'}>${c <= s.coins ? 'Upgrade' : 'You need'} ${pic('coin')} ${int(c)}</button>`}`;
  }
  const back = () => { const n = invested(save()); return ui.sure ? `<div class="up-sure" role="alertdialog" aria-label="Refund everything"><b>Hand back every upgrade for ${pic('coin')} ${int(n)}?</b><button data-act="upAll" class="go">Refund it all</button><button class="quiet" data-act="upKeep">Keep them</button></div>` : `<button class="quiet" data-act="upAsk" ${n ? '' : 'disabled'}>${sign('undo')}Refund everything${n ? ` ${pic('coin')} ${int(n)}` : ''}</button>`; };
  // ---- The Executive Suite ----------------------------------------------------------------------
  const maxed = g => PERMS.filter(p => p.group === g).every(p => levelOf(save(), p) >= p.max), open = () => suiteOpen(save()), using = o => o.kind === 'frame' ? save().frame === o.key : o.kind === 'theme' ? save().theme === o.key : false;
  function good(o) {
    const s = save(), has = s.vanity.includes(o.id), can = open() && (o.kind !== 'gold' || maxed(o.group)), sample = o.kind === 'frame' ? `<span class="fr fr-${o.key}">${pic('butt:classic')}</span>` : o.kind === 'theme' ? `<span class="up-theme" data-theme="${o.key}"><u></u><u></u><u></u><u></u></span>` : `<i class="${o.kind === 'gold' ? 'gilded' : o.kind === 'cup' ? 'cup' : ''}">${pic(o.icon)}</i>`;
    return `<article class="up-good${has ? ' has' : ''}">${sample}<div><b>${o.name}</b><small>${o.text}</small></div>${has ? o.kind === 'frame' || o.kind === 'theme' ? `<button data-use="${o.id}" aria-pressed="${using(o)}">${using(o) ? 'In use' : 'Use'}</button>` : `<em>Yours</em>` : `<button data-good="${o.id}" ${can && s.coins >= o.cost ? '' : 'disabled'} aria-label="Buy ${o.name} for ${o.cost} coins">${can ? '' : pic('lock')}${pic('coin')} ${int(o.cost)}</button>`}</article>`;
  }
  const worn = o => { const has = save().outfits.includes(o.id); return `<article class="up-good${has ? ' has' : ''}"><canvas data-good2="${o.id}" width="120" height="120"></canvas><div><b>${o.name}</b><small>${RARITY[rarityOf(o)][1]}. Worn from the Outfits screen.</small></div>${has ? '<em>Yours</em>' : `<button data-goodfit="${o.id}" ${open() && save().coins >= o.cost ? '' : 'disabled'}>${open() ? '' : pic('lock')}${pic('coin')} ${int(o.cost)}</button>`}</article>`; };
  const suite = () => `<p class="up-intro" data-ok="${open()}">${open() ? 'Nothing in here makes you any stronger. That is the point.' : `Opens once ${Math.round(SUITE_AT * 100)}% of the program is done. You are at ${Math.round(doneOf(save()).part * 100)}%.`}</p>${tabs(SHELVES, ui.shelf, 'The shelves')}<div class="up-goods">${ui.shelf === 'wear' ? EXECUTIVE.map(worn).join('') : GOODS.filter(o => o.kind === ui.shelf).map(good).join('')}</div>`;

  const PAGES = { suite: () => suite(), sums: () => { const d = doneOf(save()); return `<div class="up-all"><p class="up-have">${d.have} of ${d.of} ranks ${bar(d.have, d.of)}</p>${totals()}</div><div class="up-undo">${back()}</div>`; } }, TITLES = { suite: 'Executive Suite', sums: 'All bonuses' };
  /** On a phone the way to the other two pages is at the end of the board. */
  const all = () => PERMS.map(card).join('') + (isWide ? '' : [['sums', 'chart', 'All bonuses'], ['suite', 'crown', 'Executive Suite']].map(([id, icon, name]) => `<button class="up-door" data-uppage="${id}" aria-label="${name}">${pic(icon)}</button>`).join(''));
  function html() {
    isWide = wide(env); if (PAGES[ui.page]) return `<div class="scr up-page">${PAGES[ui.page]()}</div>`; if (!now()) ui.at = PERMS[0].id;
    return `<div class="scr up"><section class="up-item" aria-labelledby="pnName"><div class="up-spot" data-spot></div><canvas id="upBig" aria-hidden="true"></canvas><div class="up-say" aria-live="polite">${one(now())}</div></section><section class="up-board" aria-label="Every upgrade">${all()}</section><div class="up-act">${buttons(now())}</div>
      ${isWide ? `<nav class="up-doors" aria-label="More about upgrades"><button class="quiet" data-uppage="sums">${pic('chart')}All bonuses</button><button class="quiet" data-uppage="suite">${pic('crown')}Executive Suite</button></nav>` : ''}</div>`;
  }
  /** How far down its square a picture goes, so that nothing floats above the bench. */
  const bases = {}, base = name => bases[name] ??= (() => { const im = STUDIO.picture(name, 96), c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 96, 96); const d = g.getImageData(0, 0, 96, 96).data; for (let i = d.length - 1; i > 0; i -= 4) if (d[i] > 90) return Math.floor(i / 384) / 96; return 1; })();
  /** The thing itself, as large as life, lying on the bench. */
  function big(t) {
    const el = $('#upBig'), m = $('.up-spot'); if (!el || !m) return; fit(el, 1.5); const c = el.getContext('2d'), a = el.getBoundingClientRect(), r = m.getBoundingClientRect(), k = el.width / a.width, z = r.width * k, x = (r.left + r.width / 2 - a.left) * k, y = (r.bottom - a.top) * k, foot = base(now().icon), up = env.calm() ? 0 : Math.sin(t * 1.8) * z * .012, im = STUDIO.picture(now().icon, 512), hop = since ? Math.max(0, 1 - (t - since) / .5) : 0;
    c.clearRect(0, 0, el.width, el.height); const g = c.createRadialGradient(x, y - z * .5, 0, x, y - z * .5, z * .9); g.addColorStop(0, '#ffe2934d'); g.addColorStop(1, '#ffe29300'); c.fillStyle = g; c.fillRect(0, 0, el.width, el.height); c.fillStyle = '#1a0c1066'; c.beginPath(); c.ellipse(x, y - z * .03, z * .42, z * .06, 0, 0, 7); c.fill();
    const q = z * (1 + Math.sin(hop * Math.PI) * .12); c.imageSmoothingQuality = 'high'; c.drawImage(im, x - q / 2, y - foot * q + up - Math.sin(hop * Math.PI) * z * .1, q, q);
  }
  let since = 0;
  function after() { big(performance.now() / 1000); for (const el of env.root().querySelectorAll('[data-good2]')) env.outfit(el, el.dataset.good2); }
  /** Looks at another one, or shows what has changed about this one. */
  function redraw() { if (!$('.up-say')) return env.redraw(); $('.up-say').innerHTML = one(now()); $('.up-act').innerHTML = buttons(now()); $('.up-board').innerHTML = all(); env.neat(); big(performance.now() / 1000); }
  /** After money has moved: the coins count along. */
  function changed(id, act, sound = 'coins') { env.persist(); env.fx(sound, 1); env.redraw(); (env.root().querySelector(`[data-act="${act}"]:not(:disabled)`) || env.root().querySelector(`[data-up="${id}"]`))?.focus({ preventScroll: true }); if (!env.calm() && sound === 'coins') since = performance.now() / 1000; }
  function pay(p, n) { const s = save(), a = affordable(s, p, n); if (!a.levels) return; s.coins -= a.cost; s.spent.perms += a.cost; s.perms[p.id] = levelOf(s, p) + a.levels; if (s.perms[p.id] >= p.max) env.fx('jobdone', .8); changed(p.id, n > 1 ? 'upMax' : 'up1'); }
  function look(id) { if (ui.at === id) return; ui.at = id; env.fx('swish', .4); redraw(); env.root().querySelector(`[data-up="${id}"]`).focus({ preventScroll: true }); }
  function click(d) {
    const s = save(), p = now(); if (d.up) { look(d.up); return true; } if (d.pane) { ui.shelf = d.pane; env.fx('swish', .4); env.redraw(); env.root().querySelector(`[data-pane="${d.pane}"]`).focus({ preventScroll: true }); return true; }
    if (d.uppage) { ui.page = d.uppage; ui.sure = false; env.redraw(); $('.rs-top .bk')?.focus({ preventScroll: true }); return true; }
    if (d.good) { env.offer('show', d.good); return true; } if (d.goodfit) { env.offer('fit', d.goodfit); return true; }
    if (d.use) { const o = byId(GOODS, d.use), k = o.kind; s[k] = s[k] === o.key ? '' : o.key; env.persist(); env.fx('swish', .7); env.dressUp(); env.redraw(); env.root().querySelector(`[data-use="${d.use}"]`)?.focus({ preventScroll: true }); return true; }
    const own = { up1: () => pay(p, 1), upMax: () => pay(p, 99), upPin() { s.pins = s.pins.includes(p.id) ? s.pins.filter(x => x !== p.id) : [...s.pins, p.id]; changed(p.id, 'upPin', 'swish'); },
      upBack() { const n = levelOf(s, p); if (!n) return; s.coins += costAt(p, n - 1); s.spent.perms = Math.max(0, s.spent.perms - costAt(p, n - 1)); s.perms[p.id] = n - 1; changed(p.id, 'upBack'); }, upAsk() { ui.sure = true; env.redraw(); $('[data-act=upKeep]').focus({ preventScroll: true }); }, upKeep() { ui.sure = false; env.redraw(); $('[data-act=upAsk]').focus({ preventScroll: true }); }, upAll() { s.coins += invested(s); s.spent.perms = 0; for (const q of PERMS) delete s.perms[q.id]; ui.sure = false; changed('', 'upAsk'); } }[d.act]; own?.(); return !!own;
  }
  const shut = () => { const was = ui.page; ui.page = 'perms'; ui.sure = false; env.redraw(); env.root().querySelector(`[data-uppage="${was}"]`)?.focus({ preventScroll: true }); return true; };
  return { ui, html, after, frame(now_) { if (isWide !== wide(env)) return env.redraw(); if (ui.page === 'perms' && !env.calm()) big(now_ / 1000); }, click, refresh: () => env.redraw(), at: now, open(id) { ui.page = 'perms'; ui.at = id; }, focus(el) { if (el.dataset.up) look(el.dataset.up); }, title: () => TITLES[ui.page], room: () => ui.page === 'suite' ? 'goals' : 'shop', close: () => ui.page !== 'perms' ? shut() : false, up: () => ui.page !== 'perms' && shut(), visit() { ui.page = 'perms'; ui.sure = false; ui.at ||= ''; } };
}
