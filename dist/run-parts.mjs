// Small things every menu screen uses: the drawn marks, canvases that fit their box, the plan of a page, links.
export const TICK = '<svg class="st-tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.5l3.5 3.5L17 8.5"/></svg>';
export const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C4 15 2 11 3 7.5 4 4 9 3 12 7c3-4 8-3 9 .5 1 3.5-1 7.5-9 13z"/></svg>';
export const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M8 8l8 8M16 8l-8 8"/></svg>';
export const PLAY = '<svg class="ply" viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5.5v13l11-6.500z"/><path class="b" d="M7.500 6h3.500v12H7.500zM14 6h3.500v12H14z"/></svg>';
export const ARROWS = { [-1]: '<svg class="st-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', 1: '<svg class="st-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>' };
export const clock = t => t >= 3600 ? `${Math.floor(t / 3600)}:${String(Math.floor(t % 3600 / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}` : `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const span = t => t >= 3600 ? `${Math.floor(t / 3600)}h ${Math.floor(t % 3600 / 60)}m` : clock(t);
export const int = n => Math.round(n).toLocaleString('en-US'), short = n => n >= 1e9 ? (n / 1e9).toFixed(1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e5 ? Math.round(n / 1e3) + 'K' : int(n);
export const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '0%';
export const safe = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Something that opens its own page elsewhere: 'weapon:lob', 'stage:hell', 'boss:janitor', 'ail:sticky', 'butt:cow'. */
export const link = (to, html, cls = '') => `<button class="ln ${cls}" data-link="${to}">${html}</button>`;
export const bar = (have, of, cls = '') => `<span class="mt ${cls}" role="img" aria-label="${int(Math.min(have, of))} of ${int(of)}"><i style="width:${of ? Math.min(100, have / of * 100) : 0}%"></i></span>`;
export const empty = (pic, icon, title, text) => `<div class="mt-none">${pic(icon)}<b>${title}</b><p>${text}</p></div>`;
/** Sizes a canvas to the box it is shown in. */
export const fit = (el, most = 1.75, r = el.getBoundingClientRect()) => { const d = Math.min(devicePixelRatio || 1, most), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (el.width !== w || el.height !== h) { el.width = w; el.height = h; return true; } return false; };
/** Has a picture's box changed shape since it was painted? Only asked when nothing moves. */
export const off = el => { const r = el?.getBoundingClientRect(); return !!r?.width && Math.abs(el.width / el.height - r.width / r.height) > .02; };
/** Is this the layout for a wide screen? See tighten() in run.mjs. */
export const wide = env => env.root().classList.contains('full');
/** A phone on its side: the pages of a phone, with more room to the right. */
export const flat = env => env.root().classList.contains('low');
export const seen = (el, box) => { const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom && r.width > 0; };
/** The canvases of a list that are in sight, each with its box: [[el, rect]]. They are all measured before anything is painted,
    because a size read after painting makes the browser lay out the whole page again. The card around a canvas is measured first:
    cards out of sight are skipped by the browser (content-visibility), and reading something inside one would wake it up. */
export function inSight(els, box) { const b = box.getBoundingClientRect(); return els.filter(el => { const r = el.parentElement.getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom && r.width > 0; }).map(el => [el, el.getBoundingClientRect()]); }
/** A screen with a list, and a page for each thing in it. One or the other, never side by side: whatever you look at has the whole window. */
export const layout = (list, page, open, label = 'pnName') => `<div class="rs-scroll">${open ? `<section class="st-page" aria-labelledby="${label}">${page()}</section>` : list}</div>`;
/** Opens or closes that page. The list is where you left it when you come back. */
export function paged(env, ui, on) { const box = () => env.$('.rs-scroll'), y = box()?.scrollTop || 0; if (on && !ui.sheet) ui.y = y; const was = ui.sheet; ui.sheet = on; env.redraw(); if (box()) box().scrollTop = on ? 0 : was ? ui.y || 0 : y; }
/** Tells the style sheet how much of the page shows at once (--vh), now and whenever the window changes. */
let box_ = null; const settle = () => box_?.style.setProperty('--vh', box_.clientHeight + 'px'), sizes = globalThis.ResizeObserver && new ResizeObserver(settle);
export function measure(root) { sizes.disconnect(); box_ = root.querySelector('.rs-scroll'); if (box_) { settle(); sizes.observe(box_); } }

/** Everything on one screen. A list that has to show all of itself gets the biggest tiles that fit; a longer one is dealt out in pages.
    pack: the number of columns and the height of a tile for n tiles in a box of w by h. */
export function pack(w, h, n, ratio = 1, gap = 6) { let best = [1, 0]; for (let c = 2; c <= 18; c++) { const r = Math.ceil(n / c), t = Math.floor(Math.min((w - gap * (c - 1)) / c * ratio, (h - gap * (r - 1)) / r) * 10) / 10; if (t > best[1]) best = [c, t]; } return best; }
/** Shrinks what is in a box of a fixed size until all of it shows. The box itself never changes, whatever is in it. */
export function snug(el, least = .66) { el.style.zoom = ''; let z = 1; for (let i = 0; i < 5 && z > least && el.scrollHeight > el.clientHeight + 1; i++) { z = Math.max(least, Math.floor(z * Math.max(.9, el.clientHeight / el.scrollHeight) * 100 - .01) / 100); el.style.zoom = z; } }
const brush = globalThis.document?.createElement('canvas').getContext('2d');
/** Makes the words in a closed drop-down small enough to be read in full. */
export function trim(el) { el.style.removeProperty('font-size'); const s = getComputedStyle(el), room = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - 2; if (room < 20) return; brush.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const w = brush.measureText(el.selectedOptions[0]?.text || '').width; if (w > room) el.style.setProperty('font-size', Math.max(10, Math.floor(parseFloat(s.fontSize) * room / w * 10) / 10) + 'px', 'important'); }
/** Goes over a page that was just drawn: nothing may be cut off, and nothing may need a scroll bar that can do without. */
export function neat(root, fx) {
  const big = root.classList.contains('big');
  for (const grid of big ? [] : root.querySelectorAll('.scr [data-all]')) { const box = grid.closest('.scr'), a = box.getBoundingClientRect(), b = grid.getBoundingClientRect(), full = root.classList.contains('full'); if (root.classList.contains('low')) { grid.style.setProperty('--c', Math.max(4, Math.floor(grid.clientWidth / 100))); grid.style.setProperty('--tile', '120px'); continue; } const [c, t] = pack(grid.clientWidth, (a.bottom - b.top) * grid.clientWidth / b.width - (full ? 40 : 24), +grid.dataset.all, full ? 1.3 : 1.5, 8); grid.style.setProperty('--c', c); grid.style.setProperty('--tile', Math.max(60, t) + 'px'); }
  // The name of the page may not run into what is beside it.
  const h = root.querySelector('.rs-top h2'); if (h && root.classList.contains('up')) { h.style.fontSize = ''; const z = root.clientWidth / h.parentElement.offsetWidth || 1, mid = root.clientWidth / 2, edge = q => root.querySelector(q)?.getBoundingClientRect(), a = edge('.rs-top .bk'), b = edge('.rs-top .rs-coins'), room = 2 * Math.min(mid - a.right, b?.width ? b.left - mid : mid - 8) - 10, w = h.offsetWidth * z; if (w > room) h.style.setProperty('font-size', Math.floor(parseFloat(getComputedStyle(h).fontSize) * room / w) + 'px', 'important'); }
  if (h) h.classList.toggle('long', h.offsetWidth > root.clientWidth * .38 && !root.classList.contains('up'));
  // A long name gets smaller letters, and two lines at most.
  const full = root.classList.contains('full'), who = root.querySelector('.bt-who');
  for (const el of root.querySelectorAll('#pnName,#stName')) { el.style.fontSize = ''; const s = parseFloat(getComputedStyle(el).fontSize); let z = s; for (let i = 0; i < 9 && z > 17 && (el.scrollWidth > el.clientWidth + 1 || el.clientHeight > z * 2.3); i++) el.style.fontSize = (z = Math.floor(z * 9) / 10) + 'px'; }
  // Beside the big butt there is room for one line, sideways on a phone as well. A name that needs two makes the facts under it close up.
  if (who) { const el = who.querySelector('#pnName'); who.classList.remove('two'); if (el && (full || root.classList.contains('low'))) { el.style.fontSize = ''; el.style.whiteSpace = 'nowrap'; el.style.width = 'max-content'; const s = parseFloat(getComputedStyle(el).fontSize), z = s * Math.min(1, (who.clientWidth - 6) / el.offsetWidth), two = z < s * .76; el.style.whiteSpace = el.style.width = ''; el.style.fontSize = Math.floor(two ? s * .76 : z) + 'px'; who.classList.toggle('two', two); } }
  if (!big) for (const el of root.querySelectorAll('#run.full .bt-read .cs-pane,#run.full .sg-side,#run.full .su-side,.wd.wide .wd-info')) snug(el);
  const cols = root.querySelector('.leaf .gd-cols,.rs-scroll>.st-page .gd-cols'); if (cols && root.classList.contains('full')) { const box = cols.closest('.rs-scroll'); cols.style.zoom = ''; for (let z = 1; z > .8 && cols.getBoundingClientRect().bottom + box.scrollTop > box.getBoundingClientRect().bottom - 6;) cols.style.zoom = z = Math.round(z * 100 - 4) / 100; }
  for (const el of root.querySelectorAll('.fitn,.bt-card b,.wd-item b')) { el.style.fontSize = ''; for (let z = parseFloat(getComputedStyle(el).fontSize); z > 9 && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);) el.style.fontSize = (z -= .5) + 'px'; }
  for (const el of root.querySelectorAll('select')) if (el.clientWidth) trim(el);
  bind(root, fx);
  const sheet = root.querySelector('.ps-sheet'); if (sheet) { if (root.classList.contains('full')) snug(sheet); else sheet.style.zoom = ''; }
  const card = root.querySelector('#rsPanel:not(.lobby):not(.ending):not(.pause):not([hidden])>#rsBody'), body = root.querySelector('#rsBody'); if (body && body !== card) body.style.zoom = ''; if (card) { card.style.zoom = ''; const ts = +getComputedStyle(card).zoom || 1, least = root.clientWidth < 700 ? .86 : .7; let z = 1; for (let i = 0; i < 5 && !big && z > least && card.scrollHeight > card.clientHeight + 1; i++) { z = Math.max(least, Math.floor(z * Math.max(.88, card.clientHeight / card.scrollHeight) * 100 - .01) / 100); card.style.zoom = ts * z; } }
}
/** Which page of a list this is, with a button on either side. */
export const pager = (at, of) => `<div class="pgr${of > 1 ? '' : ' one'}"><button data-act="pageBack" aria-label="Page before" ${at ? '' : 'disabled'}>${ARROWS[-1]}</button><span aria-live="polite" aria-label="Page ${at + 1} of ${of}">${at + 1} / ${of}</span><button data-act="pageNext" aria-label="Next page" ${at < of - 1 ? '' : 'disabled'}>${ARROWS[1]}</button></div>`;
/** Turning pages with the wheel or a swipe. */
export function flips(el, turn, both = false) {
  let last = 0, x = 0, y = 0, swiped = 0; el.addEventListener('wheel', e => { e.preventDefault(); if (Math.abs(e.deltaY) + Math.abs(e.deltaX) < 8 || e.timeStamp < last + 160) return; last = e.timeStamp; turn(e.deltaY + e.deltaX > 0 ? 1 : -1); }, { passive: false });
  el.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; }); el.addEventListener('pointerup', e => { let d = e.clientX - x, o = e.clientY - y; if (both && Math.abs(o) > Math.abs(d)) [d, o] = [o, d]; if (e.pointerType !== 'mouse' && Math.abs(d) > 46 && Math.abs(d) > Math.abs(o) * 1.3) { swiped = e.timeStamp; turn(d < 0 ? 1 : -1); } }); el.addEventListener('click', e => { if (swiped && e.timeStamp - swiped < 400) { swiped = 0; e.stopPropagation(); e.preventDefault(); } }, true);
}

/** A page longer than the screen is a book, not a scroll: split() finds the places where it can be cut without going through anything. */
const SOLID = 'button,figure,svg,canvas,tr,li:not(.cp-phase),article,.cp-card,.ad-card,.gd-item,.ca-chart,.set>section,[data-one]', heads = /^H[1-6]$/;
let book = null, turned = 0;
// The last number of a row is the height of the heads of its table, which stay on top of every page.
function split(box) {
  const edge = box.getBoundingClientRect(), k = edge.height / box.offsetHeight || 1, room = box.clientHeight, bits = [], y = v => (v - edge.top) / k + box.scrollTop;
  const walk = el => { for (const c of el.children) { const r = c.getBoundingClientRect(); if (r.height < 1 || getComputedStyle(c).position === 'absolute') continue; if (r.height / k > room * .3 && c.childElementCount && (r.height / k > room || !c.matches(SOLID))) walk(c); else bits.push([y(r.top), y(r.bottom), heads.test(c.tagName), c.tagName === 'TR' && c.closest('tbody') && c.closest('.ca-scroll') ? c.closest('table').tHead?.offsetHeight || 0 : 0]); } }; walk(box);
  bits.sort((a, b) => a[0] - b[0]); const rows = []; for (const [a, b, h, t] of bits) { const l = rows.at(-1); if (l && a < l[1] - 1) { l[1] = Math.max(l[1], b); l[2] &&= h; } else rows.push([a, b, h, t]); }
  const from = [0], to = []; let end = 0, hard = 0; rows.forEach(([a, b], i) => { let s = a, j = i; while (j && rows[j - 1][2] && rows[j - 1][0] > from.at(-1) + 20) s = rows[--j][0]; if (b - from.at(-1) > room - 4 && s > from.at(-1) + 20) { to.push(Math.min(a, (j ? rows[j - 1][1] : end) + 4)); from.push(Math.max(0, j ? rows[j - 1][1] : 0, s - 10) - (rows[j][3] && j && rows[j - 1][3] ? rows[j][3] : 0)); } while (b - from.at(-1) > room + 2) { to.push(from.at(-1) + room); from.push(from.at(-1) + room - 24); hard++; } end = b; }); to.push(end);
  return { box, room, from, to, hard };
}
const leafOf = (b, y) => { let i = 0; while (i < b.from.length - 1 && b.from[i + 1] <= y + 1) i++; return i; };
/** Opens the book at a page and covers what belongs to the next one. */
function openAt(i, way = 0) {
  const b = book; if (!b) return; i = Math.max(0, Math.min(i, b.from.length - 1)); b.at = i; b.box.scrollTop = b.from[i]; b.set = b.box.scrollTop; const rest = b.room - (b.to[i] - b.from[i]); b.box.style.clipPath = rest > 1 && i < b.from.length - 1 ? `inset(0 0 ${Math.floor(rest)}px 0)` : '';
  const old = b.top?.querySelector('.pgr'), now = pager(i, b.from.length).replace('pgr"', 'pgr flip"').replace('pageBack', 'flipBack').replace('pageNext', 'flipNext'); if (old) { const had = old.contains(document.activeElement) && document.activeElement.dataset.act; old.outerHTML = now; if (had) (b.top.querySelector(`[data-act=${had}]:not(:disabled)`) || b.top.querySelector('.pgr button:not(:disabled)')).focus({ preventScroll: true }); } else { const coins = b.top?.querySelector('.rs-coins'); if (coins) coins.insertAdjacentHTML('beforebegin', now); else b.top?.insertAdjacentHTML('beforeend', now); }
  if (way && !b.root.classList.contains('calm')) b.box.animate([{ opacity: .2, translate: `${way * 18}px 0` }, { opacity: 1, translate: '0 0' }], 130);
}
export function turnLeaf(d, fx) { if (!book?.box.isConnected || book.from.length < 2) return false; const end = book.from.length - 1, to = Math.abs(d) > 1 ? Math.max(0, Math.min(end, book.at + d)) : book.at + d; if (to < 0 || to > end || to === book.at) return true; fx?.('swish', .35); openAt(to, d); return true; }
/** Makes a book of the page on the screen, if it needs one. A phone, and very large text, scroll as they always do. */
function bind(root, fx) {
  const box = root.querySelector('#rsPanel.lobby .cp-page #cpPane') || root.querySelector('#rsPanel.lobby .rs-scroll'), can = box && root.classList.contains('full') && !box.querySelector(':scope>.cs,:scope>.up.wide') && !box.matches('.wd-rail'); if (!can) { if (book) { book.top?.querySelector('.pgr.flip')?.remove(); book = null; } return; }
  const y = box.scrollTop; box.classList.add('leaf'); box.style.clipPath = ''; box.style.removeProperty('padding-bottom'); book = Object.assign(split(box), { root, top: root.querySelector('#rsPanel .rs-top') }); const n = book.from.length; box.dataset.cut = book.hard; if (n < 2) { book.top?.querySelector('.pgr.flip')?.remove(); box.scrollTop = 0; return; }
  const more = book.from[n - 1] + book.room - box.scrollHeight; if (more > 0) box.style.paddingBottom = parseFloat(getComputedStyle(box).paddingBottom) + more + 2 + 'px'; openAt(leafOf(book, y + (y ? book.room * .4 : 0)));
  if (box.bound) return; box.bound = true; let wait = 0; box.addEventListener('scroll', () => { if (book?.box !== box || Math.abs(box.scrollTop - book.set) < 2) return; clearTimeout(wait); wait = setTimeout(() => { if (book?.box === box && Math.abs(box.scrollTop - book.set) > 2) openAt(leafOf(book, box.scrollTop + book.room * .4)); }, 70); });
  box.addEventListener('focusin', e => { if (book?.box !== box) return; const a = box.getBoundingClientRect(), r = e.target.getBoundingClientRect(), y = (r.top + Math.min(r.height / 2, 30) - a.top) / (a.height / box.offsetHeight) + box.scrollTop, i = leafOf(book, y); if (i !== book.at) openAt(i, Math.sign(i - book.at)); }); flips(box, d => turnLeaf(d, fx), true);
}

/** One drop-down in place of a row of buttons. Choosing something is the same as clicking a button with data-<name>.
    groups: [[value, text], ...] or [{ label, list: [[value, text], ...] }, ...] */
export const menu = (name, label, groups, value) => { const one = ([v, t]) => `<option value="${v}" ${v === value ? 'selected' : ''}>${t}</option>`; return `<label class="pk"><span>${label}</span><select data-menu="${name}">${groups.map(g => g.list ? `<optgroup label="${g.label}">${g.list.map(one).join('')}</optgroup>` : one(g)).join('')}</select></label>`; };
/** A panel that shows one thing at a time. Choosing a tab is a click with data-pane. */
export const tabs = (list, at, label) => `<div class="cs-tabs" role="tablist" aria-label="${label}">${list.map(([id, n]) => `<button role="tab" data-pane="${id}" aria-selected="${id === at}" ${id === at ? 'data-first' : ''}>${n}</button>`).join('')}</div>`;
/** Something to open when you want to know more. It stays open while you look at other things. */
const opened = new Set(); globalThis.document?.addEventListener('toggle', e => { const id = e.target.dataset?.fold; if (id) opened[e.target.open ? 'add' : 'delete'](id); }, true);
export const fold = (id, title, more, html) => `<details class="fd" data-fold="${id}" ${opened.has(id) ? 'open' : ''}><summary>${title}${more ? ` <small>${more}</small>` : ''}</summary>${html}</details>`;
