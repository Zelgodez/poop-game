// The Outfits page: a dressing room. Your butt stands in front of the mirror; next to it hangs one kind of thing at a time, a page
// of tiles. Tapping what is yours puts it on or takes it off. Trying something on never needs owning it. run.mjs hands over `env`.
import { BUTTS, STAGES, byId } from './run-data.mjs';
import { OUTFITS, SECRETS } from './run-lore.mjs';
import { MONSTERS } from './run-monsters.mjs';
import { LOOKS, clashes, putOn, tidy } from './run-looks.mjs';
import { MAX_LOOKS } from './run-save.mjs';
import { collection, progress, glowOf } from './run-drops.mjs';
import { suiteOpen } from './run-program.mjs';
import { EVERY, itemName, homes, knows } from './run-crapendium.mjs';
import { RANKS, tintOf } from './run-classes.mjs';
import { RARITY, rarityOf } from './run-rarity.mjs';
import { fitting, still } from './run-fitting.mjs';
import { scene } from './run-scenes.mjs';
import { Show } from './run-practice.mjs';
import { outfitPortrait, outfitIcon, foePortrait, dyed, STUDIO } from './run-view.mjs';
import { HEART, fit, wide, flat, link, bar, safe, menu, pager, flips, int } from './run-parts.mjs';
import { mark as sign } from './run-marks.mjs';

const byItem = new Map(OUTFITS.map(o => [o.id, o]));
export { RARITY, rarityOf };
const SHORT = { hat: 'Hats', eyes: 'Eyes', face: 'Mouth', neck: 'Neck', cheek: 'Cheeks', pants: 'Bottoms', back: 'Back', extra: 'Extras', trail: 'Trails', aura: 'Glows' }, ONE = { hat: 'Hat', eyes: 'Eyes', face: 'Mouth', neck: 'Neck', cheek: 'Cheek', pants: 'Bottoms', back: 'Back', extra: 'Extras', trail: 'Trail', aura: 'Glow' };
const SLOTS = LOOKS.map(l => l[0]), BACKS = [['room', 'Dressing room'], ['mirror', 'Bathroom mirror'], ['stage', 'Your stage'], ['plain', 'Plain'], ['dark', 'Dark'], ['light', 'Light']], ACTS = [['stand', 'Stand'], ['walk', 'Walk'], ['run', 'Run'], ['dash', 'Dash'], ['attack', 'Attack'], ['super', 'Super']];
export const LOOK_NAMES = ['Corporate Misconduct', 'The Italian Stallion', 'Public Indecency', 'Casino Royale Flush', 'Licensed to Wipe', 'The Turd Shift', 'Business in the Back', 'Dress Code Violation', 'Laundry Day', 'Moon Landing', 'Cheek to Cheek', 'Number Two Energy', 'Formal Sitting', 'The Morning After Tacos', 'Seat Filler', 'Crack of Dawn'];

const SPARE = globalThis.document?.createElement('canvas');
export function wardrobe(env) {
  const ui = { cat: 'all', show: 'all', rare: '', at: '', set: '', look: -1, act: 'stand', back: 'room', zoom: false, bare: false, menu: false, trying: null, note: '', name: false, page: 0, seek: '' }, { $, pic } = env; let isWide = null, cards = [], show = null, past = [];
  const save = () => env.save(), butt = () => byId(BUTTS, save().butt) || BUTTS[0], has = o => owned().has(o.id), worn = () => ui.trying || save().worn, boss = o => o.boss && byId(EVERY, o.boss), dark = o => !has(o) && !!o.boss && !knows(save(), boss(o)), title = o => dark(o) ? '???' : itemName(o), item = id => byItem.get(id);
  /** What you own, as a set: the list asks thousands of times. */
  let mine = null, from = null; const owned = () => { const l = save().outfits; if (from !== l || mine.size !== l.length) { from = l; mine = new Set(l); } return mine; };
  const same = (a, b) => a.length === b.length && a.every(x => b.includes(x)), names = ids => ids.map(id => itemName(item(id))).join(', ').replace(/, ([^,]*)$/, ' and $1');
  const pass = o => (ui.cat === 'all' || (ui.cat === 'worn' && worn().includes(o.id)) || o.slot === ui.cat) && (ui.show === 'all' || (ui.show === 'owned' ? has(o) : ui.show === 'locked' ? !has(o) : ui.show === 'new' ? save().news.looks.includes(o.id) : has(o) && !same(putOn(save().worn, o.id).off, []) === false)) && (ui.rare === '' || rarityOf(o) === +ui.rare);
  const rank = o => (has(o) ? 0 : 100) + (dark(o) ? 50 : 0) + (o.cost ? 0 : 20) + rarityOf(o), list = () => OUTFITS.filter(pass).map(o => [rank(o), o]).sort((a, b) => a[0] - b[0]).map(q => q[1]), count = k => { const l = OUTFITS.filter(o => k === 'all' || o.slot === k); return [l.filter(has).length, l.length]; };
  const bosses = () => EVERY.filter(d => collection(d.id).length);
  const source = o => dark(o) ? boss(o).monster ? `30:00 or later, ${byId(STAGES, boss(o).stage).name}` : 'A secret boss' : o.exec ? 'The Executive Suite' : o.cost ? 'The shop' : o.whole ? `Everything of ${boss(o).name}` : o.boss ? boss(o).name : o.rank ? `${RANKS[o.need - 1].name} with ${byId(BUTTS, o.rank).name}` : 'A gift';

  // ---- The list ------------------------------------------------------------------
  const tile = o => { const own = has(o), on = save().worn.includes(o.id), r = rarityOf(o), at = ui.at === o.id, fresh = save().news.looks.includes(o.id); return `<button class="tile wd-item${on ? ' on' : ''}${own ? '' : ' shut'}${at && !on ? ' at' : ''}" data-item="${o.id}" aria-pressed="${on}" aria-label="${title(o)}. ${RARITY[r][1]} ${ONE[o.slot].toLowerCase()}. ${on ? 'You are wearing it' : own ? 'Yours' : o.cost ? `For sale at ${o.cost} coins` : `Locked. From ${source(o)}`}${fresh ? '. New' : ''}"><canvas data-icon="${o.id}"></canvas>${on ? `<i class="ok">${sign('check')}</i>` : own ? '' : o.cost ? `<small>${pic('coin')}${int(o.cost)}</small>` : `<i class="lk">${pic('lock')}</i>`}${fresh ? '<span class="nw">New</span>' : ''}<b>${title(o)}</b></button>`; };
  const setCard = d => { const p = progress(save(), d.id), known = knows(save(), d); return `<button class="wd-set${p.whole ? ' whole' : ''}${ui.set === d.id ? ' at' : ''}" data-set2="${d.id}" aria-label="${known ? d.name : 'A secret boss'}: ${p.have} of ${p.of}"><canvas data-face2="${d.id}" width="120" height="120"></canvas><span><b>${known ? d.name : '???'}</b><small>${p.have} of ${p.of}${p.whole ? ', complete' : ''}</small>${bar(p.have, p.of, 'gold')}</span>${save().trackSet === d.id ? pic('pin') : ''}</button>`; };
  function setPage(d) {
    const all = collection(d.id), p = progress(save(), d.id), known = knows(save(), d), together = tidy(all.map(o => o.id)), apart = all.filter(o => !together.includes(o.id)), s = save();
    return `<div class="wd-head"><canvas data-face2="${d.id}" width="160" height="160"></canvas><div><h3>${known ? d.name : 'A secret boss'} Collection</h3><p>${p.have} of ${p.of} collected${p.whole ? '. Complete!' : ''}</p>${bar(p.have, p.of, 'gold')}</div></div>
      <div class="wd-acts"><button data-act="trySet">${pic('mirrorglass')}Preview full set</button><button data-act="wearSet" ${all.some(has) ? '' : 'disabled'}>${pic('hanger')}Wear what fits</button><button data-act="trackSet" aria-pressed="${s.trackSet === d.id}">${pic('pin')}${s.trackSet === d.id ? 'Tracked' : 'Track'}</button><button data-link="boss:${d.id}">${pic('skull')}View boss</button><button data-act="bountySet" aria-pressed="${s.bounty === d.id}">${pic('poster')}${s.bounty === d.id ? 'Bounty set' : 'Set bounty'}</button></div>
      ${apart.length ? `<p class="st-dim">Not everything here goes together: ${apart.map(title).join(' and ')} ${apart.length > 1 ? 'take' : 'takes'} the place of something else. The preview shows as much as one butt can carry.</p>` : ''}`;
  }
  const lookCard = (l, i) => `<div class="wd-look${same(l.items, save().worn) ? ' on' : ''}${ui.look === i ? ' at' : ''}"><button data-look2="${i}" aria-pressed="${same(l.items, save().worn)}" aria-label="Wear ${safe(l.name)}: ${names(l.items)}"><canvas data-looked="${i}"></canvas><b>${safe(l.name)}</b><small>${l.items.length} ${l.items.length === 1 ? 'item' : 'items'}${l.butt ? `, for ${byId(BUTTS, l.butt).name}` : ''}</small></button><button data-favlook="${i}" data-fav aria-pressed="${l.fav}" aria-label="Favorite ${safe(l.name)}">${HEART}</button><button class="wd-more" data-looker="${i}" aria-expanded="${ui.look === i}" aria-label="Manage ${safe(l.name)}">${pic('gear')}</button></div>`;
  const order = () => { const l = save().looks; return l.map((_, i) => i).sort((a, b) => l[b].fav - l[a].fav || a - b); };
  function lookPage() {
    const s = save(), l = s.looks[ui.look];
    return `<div class="wd-acts"><button data-act="saveLook" ${s.worn.length && !s.looks.some(q => same(q.items, s.worn)) && s.looks.length < MAX_LOOKS ? '' : 'disabled'}>${pic('savestar')}Save what you wear</button><span class="st-count">${s.looks.length} of ${MAX_LOOKS}</span></div>
      ${l ? `<section class="wd-menu" aria-label="Manage ${safe(l.name)}"><label>Name <input type="text" maxlength="28" value="${safe(l.name)}" data-lookname></label><button data-act="nameLook">${pic('dice')}Suggest a name</button><button data-act="copyLook">Duplicate</button><button data-act="swapLook" ${s.worn.length ? '' : 'disabled'}>Replace with what you wear</button><label>Belongs to <select data-lookbutt><option value="">Any butt</option>${BUTTS.filter(b => env.owned(b)).map(b => `<option value="${b.id}" ${l.butt === b.id ? 'selected' : ''}>${b.name}</option>`).join('')}</select></label><button data-act="shareLook">${pic('share')}Make a card</button><button data-act="dropLook" class="bad">Delete</button><button data-act="closeLook">Done</button>${l.butt ? `<p>${byId(BUTTS, l.butt).name} puts this on whenever you pick it.</p>` : ''}</section>` : ''}
      ${s.looks.length ? '' : `<div class="mt-none">${pic('savestar')}<b>No saved looks yet</b><p>Put something on, then save it here. A look can belong to one butt, and it wears it whenever you pick it.</p></div>`}`;
  }
  /** The clothes hang on pages, as many to a page as there is room for. drawn: the tiles on this page, so that a click only has to change the ones it changes. */
  let drawn = new Map(), made = '', per = 1, room = ''; const fits = globalThis.ResizeObserver && new ResizeObserver(() => { const g = $('.wd-grid'); if (g && room !== `${g.clientWidth} ${g.clientHeight}`) fill(); }); const plain = () => SLOTS.includes(ui.cat) || ['all', 'worn'].includes(ui.cat), setting = () => [ui.cat, ui.show, ui.rare].join();
  const CARD = () => isWide ? [112, 126, 14] : flat(env) ? [84, 96, 10] : [72, 82, 9];
  /** What hangs in the list now: the words above it, the things, how one is drawn, and how big it is at least (width, height, space between). */
  function stock() {
    if (ui.cat === 'sets') {
      const d = byId(EVERY, ui.set); if (d) return { top: setPage(d), list: [...collection(d.id), glowOf(d.id)].filter(Boolean), draw: tile, size: CARD() };
      const s = save(), l = bosses(), rank = q => { const p = progress(s, q.id); return (s.trackSet === q.id ? -10 : 0) + (p.whole ? 2 : p.have ? 0 : knows(s, q) ? 1 : 3) - p.have / p.of; }; return { top: `<p class="st-dim">${l.filter(d => progress(s, d.id).whole).length} of ${l.length} complete. The last piece brings a glow that cannot be had any other way.</p>`, list: [...l].sort((a, b) => rank(a) - rank(b)), draw: setCard, size: isWide ? [230, 74, 10] : [160, 62, 8], cls: 'wd-sets' };
    }
    if (ui.cat === 'looks') return { top: lookPage(), list: order(), draw: i => lookCard(save().looks[i], i), size: isWide ? [150, 168, 14] : [104, 130, 10], cls: 'big' };
    const l = list(); return { top: l.length ? '' : `<div class="mt-none">${pic('hanger')}<b>Nothing here</b><p>${ui.cat === 'worn' ? 'Your butt is wearing nothing at all.' : ui.show === 'new' ? 'You have seen everything you own.' : 'Try another filter.'}</p></div>`, list: l, draw: tile, size: CARD() };
  }
  const body = () => { const { top, cls = '' } = stock(); return `${top ? `<div class="wd-top">${top}</div>` : ''}<div class="wd-grid ${cls}"></div>`; }, shown = l => l.slice(ui.page * per, (ui.page + 1) * per);
  /** Hangs up the page you are on. */
  function fill() {
    const grid = $('.wd-grid'); if (!grid) return; const { list: l, draw, size: [w, h, gap] } = stock(), W = grid.clientWidth, H = grid.clientHeight; if (W < 40) return; room = `${W} ${H}`; const n = Math.max(1, Math.floor((W + gap) / (w + gap))), rows = Math.max(1, Math.floor((H + gap) / (h + gap))), tall = Math.floor(Math.min((H - gap * (rows - 1)) / rows, h * 1.24)); per = n * rows;
    if (ui.seek) { const i = l.findIndex(o => o.id === ui.seek); if (i >= 0) ui.page = Math.floor(i / per); ui.seek = ''; } const pages = Math.max(1, Math.ceil(l.length / per)); ui.page = Math.max(0, Math.min(ui.page, pages - 1)); grid.style.setProperty('--n', n); grid.style.setProperty('--tile', tall + 'px'); grid.style.gap = gap + 'px';
    const now = shown(l), made = now.map(draw); drawn = new Map(now.map((o, i) => [o.id, made[i]])); grid.innerHTML = made.join(''); $('.pgr').outerHTML = pager(ui.page, pages); cards = [...env.root().querySelectorAll('[data-icon],[data-face2],[data-looked]')]; for (const el of cards) el.fresh = true; reveal(50);
  }
  /** One page on or back. */
  function leaf(d) { const b = env.root().querySelector(`[data-act=${d > 0 ? 'pageNext' : 'pageBack'}]`); if (!b || b.disabled) return; ui.page += d; env.fx('swish', .35); fill(); const c = [d, -d].map(q => env.root().querySelector(`[data-act=${q > 0 ? 'pageNext' : 'pageBack'}]:not(:disabled)`)).find(Boolean); if (document.activeElement === document.body) c?.focus({ preventScroll: true }); }


  // ---- The mirror -------------------------------------------------------------------
  const inSlot = k => worn().filter(id => item(id).slot === k);
  const some = (ids, n = 3) => ids.length > n ? `${ids.slice(0, n - 1).map(id => itemName(item(id))).join(', ')} and ${ids.length - n + 1} more` : names(ids);
  /** The plate on the dresser: what you picked and where it is from, or what your butt is wearing. */
  function details() {
    const o = item(ui.at), s = save(), d = o && boss(o), hid = o && dark(o); if (!o) return `<h3 id="pnName">${butt().name}</h3><p>${s.worn.length ? some(s.worn) : 'The original look. Timeless.'}</p>`;
    const own = has(o), off = s.worn.includes(o.id) ? [] : putOn(worn().filter(x => x !== o.id), o.id).off, p = d && progress(s, d.id);
    return `<h3 id="pnName">${title(o)}</h3><p><b class="r${rarityOf(o)}">${RARITY[rarityOf(o)][1]}</b> ${ONE[o.slot].toLowerCase()} from ${hid ? source(o).replace(/^A /, 'a ') : d ? link(`boss:${d.id}`, d.name, 'word') : o.rank ? link(`butt:${o.rank}`, source(o), 'word') : source(o).replace(/^(The|A) /, q => q.toLowerCase())}${d && !hid ? `, ${p.have} of ${p.of} found` : ''}${off.length && !own ? `. Takes off ${some(off, 2)}` : ''}</p>${ui.trying || (d && !hid) ? `<div class="wd-acts">${ui.trying ? '<button data-act="stopTry">Put it back</button>' : ''}${d && !hid ? `<button data-act="seeSet">${pic('medal')}Whole set</button>${own ? '' : `<button data-act="bountyIt" aria-pressed="${s.bounty === d.id}">${pic('poster')}${s.bounty === d.id ? 'Bounty set' : 'Set bounty'}</button>`}` : ''}</div>` : ''}`;
  }
  /** What the butt in the mirror does and what it stands in front of. */
  const actBar = () => `<div class="wd-tools" role="group" aria-label="The mirror">${menu('wdact', 'Move', ACTS, ui.act)}${menu('wdback', 'Background', BACKS, ui.back)}<button class="quiet" data-act="zoomIt" aria-pressed="${ui.zoom}">${pic('search')}Zoom</button><button class="quiet" data-act="bareIt" aria-pressed="${ui.bare}">${pic('eye')}Hide outfit</button></div>`;
  /** The row at the bottom. The yellow button keeps the look, or buys what you are trying on. */
  function tools() {
    const s = save(), n = s.worn.length, saved = s.looks.some(l => same(l.items, s.worn)), o = item(ui.at), b = (act, icon, name, ok) => `<button class="rnd" data-act="${act}" aria-label="${name}" title="${name}" ${ok ? '' : 'disabled'}>${icon}</button>`;
    const go = o && !has(o) ? o.exec && !suiteOpen(s) ? `<button class="go" data-tab="shop">Executive Suite</button>` : o.cost ? `<button class="go" data-act="buyIt" ${s.coins < o.cost ? 'disabled' : ''}>${s.coins < o.cost ? 'You need' : 'Buy for'} ${pic('coin')} ${int(o.cost)}</button>` : `<button class="go" disabled>${sign('lock')}<span class="fitn">${dark(o) || !boss(o) ? source(o) : `Beat ${boss(o).name}`}</span></button>` : `<button class="go" data-act="saveLook" ${n && !saved ? '' : 'disabled'}>${n && saved ? `${sign('check')}Saved` : 'Save look'}</button>`;
    return `${b('undo', sign('undo'), 'Undo', past.length)}${b('surprise', pic('dice'), 'Surprise me', s.outfits.length > 1)}${b('undress', pic('hanger'), 'Strip down', n)}${go}`;
  }
  const CATS = [['all', 'All clothes'], ['worn', 'Wearing'], ...SLOTS.map(k => [k, SHORT[k]]), ['sets', 'Boss collections'], ['looks', 'Saved looks']];
  const top = () => { const slot = SLOTS.includes(ui.cat), lock = save().locks.includes(ui.cat); return `<div class="wd-cat"><button class="rnd" data-act="catBack" aria-label="Kind before">${sign('prev')}</button>${menu('cat', 'Kind', CATS, ui.cat)}<button class="rnd" data-act="catNext" aria-label="Next kind">${sign('next')}</button></div><div class="tools">${plain() && ui.cat !== 'worn' ? menu('wdshow', 'Only', [['all', 'Everything'], ['owned', 'Owned'], ['locked', 'Locked'], ['new', 'New'], { label: 'Rarity', list: RARITY.map(([, n], i) => [`r:${i}`, n]) }], ui.rare ? `r:${ui.rare}` : ui.show) : ''}${slot ? `<button class="quiet" data-act="lockSlot" aria-pressed="${lock}" title="Surprise me leaves this alone">${pic('lock')}<em>${lock ? 'Kept' : 'Keep'}</em></button>` : ''}${pager(0, 1)}</div>`; };
  function html() {
    isWide = wide(env); made = setting();
    return `<div class="scr wd"><section class="wd-side" aria-label="The mirror"><div class="wd-spot" data-spot></div><div class="pk-view${ui.back === 'room' ? '' : ' own'}"><canvas id="wdBig" role="img" aria-label="${seen()}"></canvas></div><p class="wd-note" role="status">${ui.note}</p><button class="rnd wd-mir" data-act="mirror" aria-expanded="${!!ui.mirror}" aria-label="Mirror settings">${pic('mirror')}</button>${ui.mirror ? actBar() : ''}<div class="wd-say">${details()}</div></section>
      <section class="wd-rail" aria-label="Clothes">${top()}<div class="wd-body">${body()}</div><div class="wd-foot">${tools()}</div></section></div>`;
  }
  const seen = () => `${butt().name}, wearing ${worn().length ? names(worn()) : 'nothing'}`;

  // ---- Painting ------------------------------------------------------------------------
  const { box, oval, stroke, INK } = STUDIO, sky = (c, w, h, a, b) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); };
  const BACK = {
    mirror(c, w, h) { sky(c, w, h, '#bfe3ea', '#8fc3cf'); c.strokeStyle = '#7ab3c1'; c.lineWidth = 2; for (let x = 0; x < w; x += h / 7) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += h / 7) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.save(); c.scale(h / 320, h / 320); const W = w / h * 320; box(c, W / 2 - 118, 14, 236, 208, 14); c.fillStyle = '#f4f7f9'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); box(c, W / 2 - 106, 26, 212, 184, 8); c.fillStyle = '#d8f0f7'; c.fill(); stroke(c, '#fff', 9, [W / 2 - 84, 120], [W / 2 - 20, 42]); stroke(c, '#fff', 5, [W / 2 - 62, 134], [W / 2 + 6, 50]); c.fillStyle = '#e9f1f4'; c.fillRect(0, 262, W, 58); stroke(c, INK, 5, [0, 262], [W, 262]); c.restore(); },
    plain(c, w, h) { c.fillStyle = '#5fc9de'; c.fillRect(0, 0, w, h); }, dark(c, w, h) { sky(c, w, h, '#0b1226', '#05070f'); }, light(c, w, h) { sky(c, w, h, '#ffffff', '#e6ebf2'); }, stage: null,
  };
  let papered = ''; const paper = document.createElement('canvas'); // the backdrop, drawn once
  let wall = null; const back = t => ui.back === 'room' ? null : ui.back === 'stage' ? (c, el) => { wall ??= document.createElement('canvas'); if (wall.width !== el.width || wall.height !== el.height) { wall.width = el.width; wall.height = el.height; } scene(wall, byId(STAGES, save().stage), t); c.drawImage(wall, 0, 0); } : (c, el) => { const key = [ui.back, el.width, el.height].join(); if (papered !== key) { papered = key; paper.width = el.width; paper.height = el.height; BACK[ui.back](paper.getContext('2d'), el.width, el.height); } c.drawImage(paper, 0, 0); };
  /** Where the room has painted the mirror: the middle of the dresser in front of it, and how large a butt looks right there. */
  const ground = el => { const m = $('.wd-spot'), a = el.getBoundingClientRect(), r = m.getBoundingClientRect(), k = el.width / a.width; return [(r.left + r.width / 2 - a.left) * k, (r.bottom - a.top) * k, r.width * .33 * k]; };
  function big(t, dt) {
    const el = $('#wdBig'), b = dyed(butt(), tintOf(save(), butt())), on = ui.bare ? [] : worn(); if (el) { fit(el); if (['dash', 'attack', 'super'].includes(ui.act)) { const key = [ui.act, b.id, on.join(), ui.zoom, ui.back].join('|'); if (show?.key !== key || show.canvas !== el) { show = new Show(el, b.id, ui.act, { fit: on, calm: env.calm(), flashes: env.flashes(), zoom: ui.zoom ? 1.6 : 1, stage: ui.back === 'stage' ? save().stage : 'lab' }); show.key = key; show.view.skin = b; } show.frame(dt || 0); } else { show = null; fitting(el, b, t, on, env.calm(), { back: back(env.calm() ? 1 : t), act: ui.act, zoom: ui.zoom ? 1.45 : 1, spot: ground(el) }); } }
  }
  const paint = (el, r) => { const d = el.dataset; if (d.icon) { const o = item(d.icon); fit(el, 1.5, r); if (o.slot === 'trail' || o.slot === 'aura') outfitPortrait(el, butt(), dark(o) ? [] : o.id); else outfitIcon(el, o.id); if (dark(o)) shadow(el); } else if (d.face2) { const f = byId(EVERY, d.face2); foePortrait(el, f, !knows(save(), f)); } else if (d.looked) { fit(el, 1.5, r); const l = save().looks[d.looked]; if (l) outfitPortrait(el, byId(BUTTS, l.butt) || butt(), l.items); } };
  const shadow = el => { const c = el.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#0a1024'; c.fillRect(0, 0, el.width, el.height); c.restore(); };
  /** Paints the tiles of a new page, for at most so many milliseconds a frame. Tiles of one kind are all the same size, so one is measured. */
  function reveal(most) { const from = performance.now(), sizes = {}; for (const el of cards) { if (!el.fresh) continue; if (performance.now() - from > most) return; paint(el, sizes[el.parentElement.className.split(' ')[0]] ??= el.getBoundingClientRect()); el.fresh = false; } }
  /** After a click: only the tiles that look different now, the plate and the buttons. Anything bigger draws the whole page. */
  function redraw() {
    const p = $('.wd-say'), low = $('.wd-foot'), grid = $('.wd-body > .wd-grid'), held = document.activeElement, key = held && Object.entries(held.dataset || {})[0], again = () => { const q = key && [...env.root().querySelectorAll(`[data-${key[0].replace(/[A-Z]/g, c => '-' + c.toLowerCase())}]:not(:disabled)`)].find(q => q.dataset[key[0]] === key[1]); q?.focus({ preventScroll: true }); };
    if (!p || !grid || isWide !== wide(env) || !plain() || made !== setting() || !!ui.mirror !== !!$('.wd-tools')) { env.redraw(); again(); return; }
    const l = shown(list()); if (l.length !== drawn.size || [...drawn.keys()].some((id, i) => id !== l[i].id)) { env.redraw(); if (held?.dataset.item) (env.root().querySelector(`[data-item="${held.dataset.item}"]`) || env.root().querySelector('.wd-item') || $('[data-act=undo]'))?.focus({ preventScroll: true }); else again(); return; }
    for (const o of l) { const h = tile(o); if (h === drawn.get(o.id)) continue; drawn.set(o.id, h); const el = grid.querySelector(`[data-item="${o.id}"]`), t = document.createElement('template'); t.innerHTML = h; const next = t.content.firstChild, back = held === el; next.querySelector('canvas').replaceWith(el.querySelector('canvas')); el.replaceWith(next); if (back) next.focus({ preventScroll: true }); }
    show = null; p.innerHTML = details(); low.innerHTML = tools(); $('.wd-note').textContent = ui.note; $('#wdBig').setAttribute('aria-label', seen()); $('.pk-view').classList.toggle('own', ui.back !== 'room'); env.neat(); env.badges(); if (!env.root().contains(document.activeElement) || document.activeElement === document.body) again(); big(performance.now() / 1000, .016);
  }
  function after() {
    const t = performance.now() / 1000; show = null; fill(); env.neat(); big(t, .016); listen(env.root()); flips($('.wd-body'), leaf); fits?.disconnect(); fits?.observe($('.wd-grid')); }
  function listen(root) {
    const on = (q, f) => root.querySelectorAll(q).forEach(el => el.addEventListener('change', f)); on('[data-lookname]', e => { rename(e.target.value); }); on('[data-lookbutt]', e => { mark(); const l = save().looks[ui.look]; if (e.target.value) for (const q of save().looks) if (q.butt === e.target.value) q.butt = ''; l.butt = e.target.value; env.persist(); env.redraw(); });
  }
  function frame(at, dt) { if (isWide !== wide(env)) { env.redraw(); return; } big(at / 1000, dt); reveal(6); }
  /** Pictures to have ready before the tab is opened. */
  const warm = () => [() => html(), ...list().slice(0, 64).filter(o => !['trail', 'aura'].includes(o.slot) && !dark(o)).map(o => () => outfitIcon(SPARE, o.id))];

  // ---- Changing clothes -------------------------------------------------------------------
  const copy = () => save().looks.map(l => ({ ...l, items: [...l.items] })), mark = () => { past.push({ worn: [...save().worn], looks: copy() }); if (past.length > 40) past.shift(); };
  /** Every change goes through here, so each one can be undone. */
  function dress(next, note = '', tries = null) { ui.trying = null; ui.note = note; if (same(next, save().worn)) return; mark(); env.dress(next, tries); }
  function wear(id) { const s = save(); if (s.worn.includes(id)) return dress(s.worn.filter(x => x !== id)); const { worn: w, off } = putOn(s.worn, id); dress(w, off.length ? `${names(off)} came off to make room.` : ''); }
  function undo() { const p = past.pop(); if (!p) return; const s = save(), was = s.worn; ui.trying = null; ui.note = ''; s.looks = p.looks; if (ui.look >= s.looks.length) ui.look = -1; if (!same(was, p.worn)) env.dress(p.worn); else env.persist(); }
  function rename(v) { const l = save().looks[ui.look], n = v.replace(/[<>&"]/g, '').trim().slice(0, 28); if (!l || !n || n === l.name) return; mark(); l.name = n; env.persist(); redraw(); }
  const freeName = () => { const used = save().looks.map(l => l.name), l = LOOK_NAMES.filter(n => !used.includes(n)); return l.length ? l[Math.floor(Math.random() * l.length)] : `Look ${save().looks.length + 1}`; };
  /** A random look from what you own. Locked hooks keep what they hold. */
  function luck() { const s = save(), one = l => l[Math.floor(Math.random() * l.length)], kept = s.worn.filter(id => s.locks.includes(item(id).slot)); let w = [...kept]; for (const slot of SLOTS) { if (s.locks.includes(slot)) continue; const l = s.outfits.map(item).filter(o => o && o.slot === slot && !w.some(x => clashes(x, o.id))); if (l.length && Math.random() < (slot === 'hat' ? .9 : .55)) w.push(one(l).id); } if (!w.length) { const l = s.outfits.filter(id => item(id) && !s.locks.includes(item(id).slot)); if (l.length) w.push(one(l)); } return tidy(w); }
  /** Picks a thing. Yours goes on (or off); the rest is tried on in the mirror. */
  function pick(id) { const o = item(id), i = save().news.looks.indexOf(id); if (i >= 0) { save().news.looks.splice(i, 1); env.persist(); } ui.at = id; ui.note = ''; if (has(o)) wear(id); else { const s = save(); ui.trying = dark(o) ? null : putOn(s.worn, id).worn; env.fx('swish', .6); } ui.bare = false; redraw(); }
  const kind = k => { ui.cat = k; ui.page = 0; ui.at = ''; ui.set = ''; ui.look = -1; ui.trying = null; env.fx('swish', .35); }, turn = d => { const i = CATS.findIndex(c => c[0] === ui.cat); kind(CATS[(i + d + CATS.length) % CATS.length][0]); };
  function click(d, el) {
    const s = save(), go = f => { f(); redraw(); return true; };
    if (d.item) { pick(d.item); return true; } if (d.cat) return go(() => kind(d.cat)); if (d.wdshow) return go(() => { const r = d.wdshow.startsWith('r:'); ui.page = 0; ui.rare = r ? d.wdshow.slice(2) : ''; ui.show = r ? 'all' : d.wdshow; });
    if (d.set2) return go(() => { ui.cat = 'sets'; ui.back2 = ui.page; ui.page = 0; ui.set = d.set2; ui.at = ''; });
    if (d.look2) return go(() => { ui.at = ''; dress(s.looks[d.look2].items); }); if (d.looker) return go(() => { ui.look = ui.look === +d.looker ? -1 : +d.looker; }); if (d.favlook) return go(() => { s.looks[d.favlook].fav = !s.looks[d.favlook].fav; env.persist(); });
    if (d.wdact) { ui.act = d.wdact; show = null; return true; } if (d.wdback) return go(() => { ui.back = d.wdback; });
    const D = byId(EVERY, ui.set), L = s.looks[ui.look], flip = k => { ui[k] = !ui[k]; show = null; el.setAttribute('aria-pressed', ui[k]); }, bounty = id => { s.bounty = s.bounty === id ? '' : id; env.persist(); env.fx('stamp', .8); };
    const own = { mirror: () => { ui.mirror = !ui.mirror; redraw(); }, pageBack: () => leaf(-1), pageNext: () => leaf(1), catBack: () => go(() => turn(-1)), catNext: () => go(() => turn(1)), zoomIt: () => flip('zoom'), bareIt: () => flip('bare'), buyIt: () => env.offer('fit', ui.at), stopTry: () => go(() => { ui.trying = null; ui.at = ''; }), seeSet: () => go(() => { ui.cat = 'sets'; ui.page = ui.back2 = 0; ui.set = item(ui.at).boss; ui.at = ''; }), sets: () => go(() => { ui.set = ''; }),
      bountyIt: () => go(() => bounty(item(ui.at).boss)), bountySet: () => go(() => bounty(ui.set)), trackSet: () => go(() => { s.trackSet = s.trackSet === ui.set ? '' : ui.set; env.persist(); env.fx('swish', .5); }),
      trySet: () => go(() => { ui.at = ''; ui.trying = tidy([...collection(D.id), glowOf(D.id)].filter(Boolean).filter(o => !dark(o)).map(o => o.id)); if (!ui.trying.length) { ui.trying = null; ui.note = 'Nobody knows yet what this one leaves behind.'; } env.fx('swish', .8); }), wearSet: () => go(() => { let w = s.worn; for (const o of [...collection(D.id), glowOf(D.id)]) if (o && has(o) && !w.includes(o.id) && !w.some(x => (item(x).boss === D.id) && clashes(x, o.id))) w = putOn(w, o.id).worn; dress(w); }),
      lockSlot: () => go(() => { s.locks = s.locks.includes(ui.cat) ? s.locks.filter(k => k !== ui.cat) : [...s.locks, ui.cat]; env.persist(); env.fx('swish', .4); }),
      surprise: () => go(() => { let w = luck(); for (let i = 0; i < 12 && same(w, s.worn); i++) w = luck(); ui.at = ''; dress(w, '', Array.from({ length: 9 }, luck)); }), undress: () => go(() => { ui.at = ''; dress([]); }), undo: () => go(undo),
      saveLook: () => go(() => { if (!s.worn.length || s.looks.some(l => same(l.items, s.worn))) return; if (s.looks.length >= MAX_LOOKS) { ui.note = `You can keep ${MAX_LOOKS} looks. Delete one to save this.`; return; } mark(); s.looks = [...s.looks, { name: freeName(), items: [...s.worn], fav: false, butt: '' }]; ui.note = `Saved as ${s.looks.at(-1).name}. Rename it under Looks.`; env.persist(); env.fx('coins', .5); }),
      nameLook: () => rename(freeName()), copyLook: () => go(() => { if (s.looks.length >= MAX_LOOKS) { ui.note = `You can keep ${MAX_LOOKS} looks.`; return; } mark(); s.looks = [...s.looks, { ...L, items: [...L.items], name: `${L.name} 2`.slice(0, 28), butt: '', fav: false }]; ui.look = s.looks.length - 1; env.persist(); }), swapLook: () => go(() => { mark(); L.items = [...s.worn]; env.persist(); ui.note = `${L.name} is now what you wear.`; }), closeLook: () => go(() => { ui.look = -1; }), shareLook: () => env.share('look', { butt: byId(BUTTS, L.butt) || byId(BUTTS, save().butt) || BUTTS[0], look: L, names: L.items.map(id => title(item(id))) }),
      dropLook: () => go(() => { mark(); s.looks = s.looks.filter((_, i) => i !== ui.look); ui.look = -1; ui.note = 'Look deleted. Undo brings it back.'; env.persist(); }) }[d.act]; own?.(); return !!own;
  }
  return { ui, html, after, warm, frame, click, refresh: () => env.redraw(), wear, dress,
    open(id) { const o = item(id); if (!o) return; ui.cat = o.slot; ui.show = 'all'; ui.rare = ''; ui.at = ui.seek = id; ui.trying = has(o) || dark(o) ? null : putOn(save().worn, id).worn; }, close() { if (ui.trying || ui.set || ui.look >= 0) { ui.trying = null; ui.at = ''; if (ui.set) { ui.set = ''; ui.page = ui.back2 || 0; } ui.look = -1; redraw(); return true; } return false; }, up() { if (!ui.set) return false; ui.set = ''; ui.page = ui.back2 || 0; ui.trying = null; redraw(); return true; }, visit() { still(); Object.assign(ui, { page: 0, at: '', trying: null, note: '', look: -1, bare: false, mirror: false }); }, at: () => null };
}
