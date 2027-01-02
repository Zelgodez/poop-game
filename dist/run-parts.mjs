// Small things every menu screen uses: the drawn marks, canvases that fit their box, the plan of a page, links.
export const TICK = '<svg class="st-tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.5l3.5 3.5L17 8.5"/></svg>';
export const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C4 15 2 11 3 7.5 4 4 9 3 12 7c3-4 8-3 9 .5 1 3.5-1 7.5-9 13z"/></svg>';
export const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M8 8l8 8M16 8l-8 8"/></svg>';
export const PLAY = '<svg class="ply" viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5.5v13l11-6.500z"/><path class="b" d="M7.500 6h3.500v12H7.500zM14 6h3.500v12H14z"/></svg>';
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
export const wide = env => { const r = env.root(), k = env.zoom(); return r.clientWidth / k >= 900 && r.clientHeight / k >= 540; };
export const seen = (el, box) => { const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom && r.width > 0; };
/** The canvases of a list that are in sight, each with its box: [[el, rect]]. They are all measured before anything is painted,
    because a size read after painting makes the browser lay out the whole page again. The card around a canvas is measured first:
    cards out of sight are skipped by the browser (content-visibility), and reading something inside one would wake it up. */
export function inSight(els, box) { const b = box.getBoundingClientRect(); return els.filter(el => { const r = el.parentElement.getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom && r.width > 0; }).map(el => [el, el.getBoundingClientRect()]); }
/** The body of a screen: a list, and what you picked from it. Side by side where there is room. On a phone it opens as its own page.
    Either way there is one thing that scrolls, and it is the page. */
export const layout = (isWide, list, panel, open, label = 'pnName') => `<div class="rs-scroll">${!isWide && open ? `<section class="st-panel st-page" aria-labelledby="${label}">${panel()}</section>` : `<div class="st-wrap ${isWide ? 'wide' : ''}"><div class="st-list">${list}</div>${isWide ? `<aside class="st-panel st-fix" aria-labelledby="${label}">${panel()}</aside>` : ''}</div>`}</div>`;
/** Opens or closes that page. The list is where you left it when you come back. */
export function paged(env, ui, on) { const box = () => env.$('.rs-scroll'), y = box()?.scrollTop || 0; if (on && !ui.sheet) ui.y = y; const was = ui.sheet; ui.sheet = on; env.redraw(); if (box() && was !== on) box().scrollTop = on ? 0 : ui.y || 0; }
/** What you picked stays in sight while the page goes by. If it is taller than the window, its lower end is what stays.
    The sizes are kept on the page for the style sheet: --vh is how much of the page shows at once. */
let box_ = null, held = [], last = 0; const low = el => Math.min(0, box_.clientHeight - el.offsetHeight - 16);
const settle = () => { if (!box_) return; box_.style.setProperty('--vh', box_.clientHeight + 'px'); for (const el of held) { el.st = low(el); el.style.setProperty('--st', el.st + 'px'); } const top = box_.querySelector('.pk-hero'); box_.style.scrollPaddingTop = top && !box_.querySelector('.pg.wide') ? top.offsetHeight + 8 + 'px' : ''; };
const sizes = globalThis.ResizeObserver && new ResizeObserver(settle);
export function stick(root) {
  sizes.disconnect(); box_ = root.querySelector('.rs-scroll'); held = box_ ? [...box_.querySelectorAll('.st-fix')] : []; if (!box_) return; last = box_.scrollTop; settle(); sizes.observe(box_); for (const el of held) sizes.observe(el); const hero = box_.querySelector('.pk-hero'); if (hero) sizes.observe(hero);
  box_.addEventListener('scroll', () => { const y = box_.scrollTop, dy = y - last; last = y; for (const el of held) { const end = low(el); if (el.st > end && dy > 0) { el.st = Math.max(end, el.st - dy); el.style.setProperty('--st', el.st + 'px'); } } }, { passive: true });
}
/** Something new was picked: whatever shows it starts from the top again, wherever the page is. */
export function face() { if (box_) for (const el of held) if (el.st < 0 && el.getBoundingClientRect().top < box_.getBoundingClientRect().top - 2) { el.st = 0; el.style.setProperty('--st', '0px'); } }

/** One drop-down in place of a row of buttons. Choosing something is the same as clicking a button with data-<name>.
    groups: [[value, text], ...] or [{ label, list: [[value, text], ...] }, ...] */
export const menu = (name, label, groups, value) => { const one = ([v, t]) => `<option value="${v}" ${v === value ? 'selected' : ''}>${t}</option>`; return `<label class="pk"><span>${label}</span><select data-menu="${name}">${groups.map(g => g.list ? `<optgroup label="${g.label}">${g.list.map(one).join('')}</optgroup>` : one(g)).join('')}</select></label>`; };
/** Something to open when you want to know more. It stays open while you look at other things. */
const opened = new Set(); globalThis.document?.addEventListener('toggle', e => { const id = e.target.dataset?.fold; if (id) opened[e.target.open ? 'add' : 'delete'](id); }, true);
export const fold = (id, title, more, html) => `<details class="fd" data-fold="${id}" ${opened.has(id) ? 'open' : ''}><summary>${title}${more ? ` <small>${more}</small>` : ''}</summary>${html}</details>`;
