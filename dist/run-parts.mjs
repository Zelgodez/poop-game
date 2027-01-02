// Small things every menu screen uses: the drawn marks, canvases that fit their box, sheets that swipe away, links.
export const TICK = '<svg class="st-tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.5l3.5 3.5L17 8.5"/></svg>';
export const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C4 15 2 11 3 7.5 4 4 9 3 12 7c3-4 8-3 9 .5 1 3.5-1 7.5-9 13z"/></svg>';
export const CHEVRON = '<svg class="st-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>';
export const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M8 8l8 8M16 8l-8 8"/></svg>';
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
export const wide = env => { const r = env.root(), k = env.zoom(); return r.clientWidth / k >= 900 && r.clientHeight / k >= 540; };
export const seen = (el, box) => { const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom && r.width > 0; };
/** The canvases of a list that are in sight, each with its box: [[el, rect]]. They are all measured before anything is painted,
    because a size read after painting makes the browser lay out the whole page again. The card around a canvas is measured first:
    cards out of sight are skipped by the browser (content-visibility), and reading something inside one would wake it up. */
export function inSight(els, box) { const b = box.getBoundingClientRect(); return els.filter(el => { const r = el.parentElement.getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom && r.width > 0; }).map(el => [el, el.getBoundingClientRect()]); }
/** Pull a sheet down to put it away. */
export function swipe(el, inner, close) {
  let y0 = null, dy = 0, t0 = 0; el.addEventListener('touchstart', e => { y0 = inner.scrollTop <= 0 || e.target.closest('.st-grab') ? e.touches[0].clientY : null; dy = 0; t0 = e.timeStamp; }, { passive: true });
  el.addEventListener('touchmove', e => { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy < -4) { y0 = null; el.style.transform = ''; return; } if (dy > 4) { if (e.cancelable) e.preventDefault(); el.style.transition = 'none'; el.style.transform = `translateY(${dy}px)`; } }, { passive: false });
  const end = e => { if (y0 === null) return; y0 = null; el.style.transition = ''; if (dy > 110 || (dy > 40 && dy / (e.timeStamp - t0) > .5)) close(); else el.style.transform = ''; }; el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
}
/** The body of a screen on the Stage Select plan: a list on the left and a panel that stays, or a list and a sheet. */
export const layout = (isWide, list, panel, sheet, label = 'pnName') => `<div class="st-wrap ${isWide ? 'wide' : ''}"><div class="rs-scroll">${list}</div>${isWide ? `<aside class="st-panel" aria-labelledby="${label}">${panel()}</aside>` : ''}</div>${!isWide && sheet ? `<button class="st-back" data-act="unsheet" aria-label="Back to the list" tabindex="-1"></button><div class="st-sheet" role="dialog" aria-modal="true" aria-labelledby="${label}"><button class="st-grab" data-act="unsheet" aria-label="Back to the list"><i></i></button>${panel()}</div>` : ''}`;
/** While a sheet is open nothing behind it can be reached. */
export function hold(env, close) { const s = env.$('.st-sheet'); if (!s) return; for (const q of ['.rs-top', '.st-modes', '.st-wrap']) { const el = env.$(q); if (el) el.inert = true; } swipe(s, s.querySelector('.st-in'), close); }

/** One drop-down in place of a row of buttons. Choosing something is the same as clicking a button with data-<name>.
    groups: [[value, text], ...] or [{ label, list: [[value, text], ...] }, ...] */
export const menu = (name, label, groups, value) => { const one = ([v, t]) => `<option value="${v}" ${v === value ? 'selected' : ''}>${t}</option>`; return `<label class="pk"><span>${label}</span><select data-menu="${name}">${groups.map(g => g.list ? `<optgroup label="${g.label}">${g.list.map(one).join('')}</optgroup>` : one(g)).join('')}</select></label>`; };
/** Something to open when you want to know more. It stays open while you look at other things. */
const opened = new Set(); globalThis.document?.addEventListener('toggle', e => { const id = e.target.dataset?.fold; if (id) opened[e.target.open ? 'add' : 'delete'](id); }, true);
export const fold = (id, title, more, html) => `<details class="fd" data-fold="${id}" ${opened.has(id) ? 'open' : ''}><summary>${title}${more ? ` <small>${more}</small>` : ''}</summary>${html}</details>`;
