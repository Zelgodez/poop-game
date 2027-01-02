// The Upgrades tab, "The Improvement Program": one board with every permanent upgrade on it, a column for each department, and the one
// you picked beside it: what it does now, next and at most. Two more pages hang off the board: what they all add up to (with the full
// refund), and the Executive Suite, where coins go once there is nothing left to improve.
import { PERMS, PERM_GROUPS, STATS, describe, byId } from './run-data.mjs';
import { EXECUTIVE } from './run-dossier.mjs';
import { rarityOf, RARITY } from './run-rarity.mjs';
import { CROSS, wide, bar, int } from './run-parts.mjs';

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

export function programScreen(env) {
  const ui = { at: '', page: 'perms', sure: false }, { $, pic } = env; let isWide = null;
  const save = () => env.save(), now = () => byId(PERMS, ui.at), group = p => PERM_GROUPS.find(g => g[0] === p.group), gold = p => save().vanity.includes(`gold_${p.group}`), next = p => levelOf(save(), p) < p.max ? costAt(p, levelOf(save(), p)) : Infinity;
  const say = (p, n) => !n ? 'Nothing yet' : p.text ? `+${n} ${COUNT[p.id]}` : describe(p.mods, n).map(m => m.text).join(', '), dots = p => `<span class="up-dots" role="img" aria-label="Level ${levelOf(save(), p)} of ${p.max}">${Array.from({ length: p.max }, (_, i) => `<i class="${i < levelOf(save(), p) ? 'on' : ''}"></i>`).join('')}</span>`;
  /** One upgrade on the board: its picture, its name, how far it is and what the next level costs. */
  function card(p) {
    const s = save(), n = levelOf(s, p), full = n >= p.max, cost = next(p); return `<button class="up-tile${ui.at === p.id ? ' on' : ''}${full ? ' full' : ''}${gold(p) ? ' gold' : ''}" data-up="${p.id}" aria-pressed="${ui.at === p.id}" aria-label="${p.name}. Level ${n} of ${p.max}. ${full ? 'Finished' : `${cost} coins for the next one`}${s.pins.includes(p.id) ? '. Pinned' : ''}"><i>${pic(p.icon)}</i><b>${p.name}</b><span class="up-low">${dots(p)}${full ? `<span class="up-cost">${pic('check')}</span>` : `<span class="up-cost${cost <= s.coins ? '' : ' no'}">${int(cost)}</span>`}</span>${s.pins.includes(p.id) ? `<u>${pic('pin')}</u>` : ''}</button>`;
  }
  const board = () => `<div class="up-board">${PERM_GROUPS.map(g => `<section style="--g:${g[2]}"><h4 title="${g[4]}">${pic(g[3])}<span>${g[1]}</span></h4><div>${PERMS.filter(p => p.group === g[0]).map(card).join('')}</div></section>`).join('')}</div>`;
  /** What everything adds up to. */
  function totals() {
    const all = sums(save()), keys = Object.keys(all).filter(k => all[k]); if (!keys.length) return '<p class="up-intro">Nothing yet. You are as nature made you.</p>';
    const word = (k, v) => k[0] === '#' ? `+${v}` : describe({ [k]: v })[0].text.replace(` ${STATS[k][0]}`, ''), name = k => k[0] === '#' ? COUNT[k.slice(1)] : STATS[k][0]; return `<dl class="up-sum">${keys.map(k => `<div><dt>${name(k)}</dt><dd>${word(k, all[k])}</dd></div>`).join('')}</dl>`;
  }
  const row = (n, v, cls = '') => `<div class="${cls}"><dt>${n}</dt><dd>${v}</dd></div>`;
  function one(p) {
    const s = save(), n = levelOf(s, p), full = n >= p.max, a = affordable(s, p), c = next(p), g = group(p), on = s.pins.includes(p.id);
    return `<section class="up-one${gold(p) ? ' gold' : ''}" style="--g:${g[2]}"><div class="gd-top"><i>${pic(p.icon)}</i><div><h3 id="pnName">${p.name}</h3><p>${p.line}</p></div></div><p class="up-lv">${dots(p)}<b>${n} of ${p.max}</b></p><dl class="up-table">${row('Current', say(p, n))}${full ? '' : row('Next level', say(p, n + 1), 'next')}${row('Maximum', say(p, p.max))}</dl>
      ${full ? '<p class="st-dim">Finished. There is no more of this to buy.</p>' : `<button class="go up-buy" data-act="up1" ${c <= s.coins ? '' : 'disabled'}>${c <= s.coins ? `Upgrade for ${pic('coin')} ${int(c)}` : `${pic('coin')} ${int(c)}. ${int(c - s.coins)} short`}</button>`}
      <div class="up-more">${!full && a.levels > 1 ? `<button data-act="upMax">${a.levels} levels for ${pic('coin')} ${int(a.cost)}</button>` : ''}<button data-act="upPin" aria-pressed="${on}">${pic('pin')}${on ? 'Unpin' : 'Pin'}</button>${n ? `<button data-act="upBack">${pic('undo')}Refund one: ${pic('coin')} ${int(costAt(p, n - 1))}</button>` : ''}</div></section>`;
  }
  const back = () => { const n = invested(save()); return ui.sure ? `<div class="up-sure" role="alertdialog" aria-label="Refund everything"><b>Hand back every upgrade for ${pic('coin')} ${int(n)}?</b><button data-act="upAll" class="go">Refund it all</button><button data-act="upKeep">Keep them</button></div>` : `<button data-act="upAsk" ${n ? '' : 'disabled'}>${pic('undo')}<span>Refund everything</span></button>`; };
  function foot() { const d = doneOf(save()); return `<div class="up-foot"><span class="st-count">${d.have} of ${d.of} levels ${bar(d.have, d.of)}</span><button data-uppage="sums">${pic('chart')}All bonuses</button><button data-uppage="suite">${pic('crown')}Executive Suite</button></div>`; }

  // ---- The Executive Suite ----------------------------------------------------------------------
  const maxed = g => PERMS.filter(p => p.group === g).every(p => levelOf(save(), p) >= p.max), open = () => suiteOpen(save()), using = o => o.kind === 'frame' ? save().frame === o.key : o.kind === 'theme' ? save().theme === o.key : false;
  function good(o) {
    const s = save(), has = s.vanity.includes(o.id), can = open() && (o.kind !== 'gold' || maxed(o.group)), sample = o.kind === 'frame' ? `<span class="fr fr-${o.key}">${pic('butt:classic')}</span>` : o.kind === 'theme' ? `<span class="up-theme" data-theme="${o.key}"><u></u><u></u><u></u><u></u></span>` : `<i class="${o.kind === 'gold' ? 'gilded' : o.kind === 'cup' ? 'cup' : ''}">${pic(o.icon)}</i>`;
    return `<article class="up-good${has ? ' has' : ''}">${sample}<div><b>${o.name}</b><small>${o.text}</small></div>${has ? o.kind === 'frame' || o.kind === 'theme' ? `<button data-use="${o.id}" aria-pressed="${using(o)}">${using(o) ? 'In use' : 'Use'}</button>` : `<em>Yours</em>` : `<button data-good="${o.id}" ${can && s.coins >= o.cost ? '' : 'disabled'} aria-label="Buy ${o.name} for ${o.cost} coins">${can ? '' : pic('lock')}${pic('coin')} ${int(o.cost)}</button>`}</article>`;
  }
  const worn = o => { const has = save().outfits.includes(o.id); return `<article class="up-good${has ? ' has' : ''}"><canvas data-good2="${o.id}" width="120" height="120"></canvas><div><b>${o.name}</b><small>${RARITY[rarityOf(o)][1]}. Worn from the Outfits screen.</small></div>${has ? '<em>Yours</em>' : `<button data-goodfit="${o.id}" ${open() && save().coins >= o.cost ? '' : 'disabled'}>${open() ? '' : pic('lock')}${pic('coin')} ${int(o.cost)}</button>`}</article>`; };
  const suite = () => `<p class="up-intro">${open() ? 'Nothing in here makes you any stronger. That is the point.' : `Opens once ${Math.round(SUITE_AT * 100)}% of the program is done. You are at ${Math.round(doneOf(save()).part * 100)}%.`}</p>${SHELVES.map(([kind, name]) => `<h4>${name}</h4><div class="up-goods">${kind === 'wear' ? EXECUTIVE.map(worn).join('') : GOODS.filter(o => o.kind === kind).map(good).join('')}</div>`).join('')}`;

  const PAGES = { suite: () => `<div class="gd-head"><h3>${pic('crown')}The Executive Suite</h3></div>${suite()}`, sums: () => `<div class="gd-head"><h3>${pic('chart')}All your bonuses</h3></div>${totals()}<div class="up-undo">${back()}</div>` };
  function html() {
    isWide = wide(env); if (PAGES[ui.page]) return `<div class="rs-scroll">${PAGES[ui.page]()}</div>`; if (isWide && !now()) ui.at = PERMS[0].id;
    return isWide ? `<div class="rs-scroll"><div class="pg up wide"><section aria-label="Every upgrade">${board()}${foot()}</section><section class="up-pick" aria-labelledby="pnName">${one(now())}</section></div></div>` : `<div class="rs-scroll"><div class="pg up">${board()}${foot()}</div></div><div class="pk-foot wd-pick">${now() ? `${one(now())}<button class="wd-shut" data-act="unpick" aria-label="Close">${CROSS}</button>` : ''}</div>`;
  }
  function after() { for (const el of env.root().querySelectorAll('[data-good2]')) env.outfit(el, el.dataset.good2); }
  /** Draws the page again, with the board where it was. */
  function redraw() { const y = $('.rs-scroll')?.scrollTop || 0; env.redraw(); if ($('.rs-scroll')) $('.rs-scroll').scrollTop = y; }
  /** After money has moved: everything is drawn again, with the coins counting along. */
  function changed(id, act, sound = 'coins') { env.persist(); env.fx(sound, 1); redraw(); (env.root().querySelector(`[data-act="${act}"]:not(:disabled)`) || env.root().querySelector(`[data-up="${id}"]`))?.focus({ preventScroll: true }); if (!env.calm()) { env.root().querySelector(`[data-up="${id}"]`)?.classList.add('paid'); $('.up-one')?.classList.add('paid'); } }
  function pay(p, n) { const s = save(), a = affordable(s, p, n); if (!a.levels) return; s.coins -= a.cost; s.spent.perms += a.cost; s.perms[p.id] = levelOf(s, p) + a.levels; if (s.perms[p.id] >= p.max) env.fx('jobdone', .8); changed(p.id, n > 1 ? 'upMax' : 'up1'); }
  function click(d) {
    const s = save(), p = now(); if (d.up) { ui.at = d.up; env.fx('swish', .4); redraw(); env.root().querySelector(`[data-up="${d.up}"]`).focus({ preventScroll: true }); if (!isWide) env.root().querySelector(`[data-up="${d.up}"]`).scrollIntoView({ block: 'nearest' }); return true; }
    if (d.uppage) { ui.page = d.uppage; ui.sure = false; env.redraw(); $('.rs-top .bk')?.focus({ preventScroll: true }); return true; }
    if (d.good) { env.offer('show', d.good); return true; } if (d.goodfit) { env.offer('fit', d.goodfit); return true; }
    if (d.use) { const o = byId(GOODS, d.use), k = o.kind; s[k] = s[k] === o.key ? '' : o.key; env.persist(); env.fx('swish', .7); env.dressUp(); env.redraw(); env.root().querySelector(`[data-use="${d.use}"]`)?.focus({ preventScroll: true }); return true; }
    const own = { unpick() { const id = ui.at; ui.at = ''; redraw(); env.root().querySelector(`[data-up="${id}"]`)?.focus({ preventScroll: true }); }, up1: () => pay(p, 1), upMax: () => pay(p, 99), upPin() { s.pins = s.pins.includes(p.id) ? s.pins.filter(x => x !== p.id) : [...s.pins, p.id]; changed(p.id, 'upPin', 'swish'); },
      upBack() { const n = levelOf(s, p); if (!n) return; s.coins += costAt(p, n - 1); s.spent.perms = Math.max(0, s.spent.perms - costAt(p, n - 1)); s.perms[p.id] = n - 1; changed(p.id, 'upBack'); }, upAsk() { ui.sure = true; env.redraw(); $('[data-act=upKeep]').focus({ preventScroll: true }); }, upKeep() { ui.sure = false; env.redraw(); $('[data-act=upAsk]').focus({ preventScroll: true }); }, upAll() { s.coins += invested(s); s.spent.perms = 0; for (const q of PERMS) delete s.perms[q.id]; ui.sure = false; changed('', 'upAsk'); } }[d.act]; own?.(); return !!own;
  }
  const shut = () => { const was = ui.page; ui.page = 'perms'; ui.sure = false; env.redraw(); env.root().querySelector(`[data-uppage="${was}"]`)?.focus({ preventScroll: true }); return true; };
  return { ui, html, after, frame() { if (isWide !== wide(env)) env.redraw(); }, click, refresh: () => env.redraw(), at: now, open(id) { ui.page = 'perms'; ui.at = id; }, close: () => ui.page !== 'perms' ? shut() : false, up: () => ui.page !== 'perms' && shut(), visit() { ui.page = 'perms'; ui.sure = false; ui.at = ''; } };
}
