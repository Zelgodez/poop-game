// The Crapendium tab: the shelf and the bounty board, and a file with a moving picture for every boss.
import { STAGES, BUTTS, byId } from './run-data.mjs';
import { bossPreview, foePortrait } from './run-view.mjs';
import { scene } from './run-scenes.mjs';
import { stage } from './run-show.mjs';
import { Demo } from './run-demo.mjs';
import { opts, setOpt } from './options.mjs';
import { EVERY } from './run-crapendium.mjs';
import { met, places } from './run-bossfile.mjs';
import { shelfHtml, listFor, pageHtml, RATES } from './run-crappages.mjs';

const CRY = { enter: 'intro', attack: 'wind', hurt: 'crack', death: 'down', taunt: 'trick' }, LAST = { enter: 2.6, hurt: 1.1, death: 3.5, taunt: 2.4, stunned: 2, walk: 2.4 };
const rooms = new Map(); // a small still of every stage, for behind the cards
const still = id => { if (!rooms.has(id)) { const c = document.createElement('canvas'); c.width = 200; c.height = 150; scene(c, byId(STAGES, id), 3.1, { small: true, calm: true }); rooms.set(id, `linear-gradient(#0b1a2e55,#0b1a2e99),url(${c.toDataURL('image/jpeg', .7)})`); } return rooms.get(id); };

export function crapScreen(env) {
  const ui = { view: 'stage', filter: 'all', sort: 'name', find: '', swap: false, id: '', tab: 'over', phase: 1, act: '', item: '', play: true, loop: true, rate: 1, zoom: 1, room: true, bare: false, full: false }, { $, pic } = env;
  let demo = null, at = 0, down = 0, queue = [], cards = [], turn = 0, keep = 0, typing = 0, roomAt = 0, rest = 0;
  const save = () => env.save(), def = () => byId(EVERY, ui.id), butt = () => byId(BUTTS, save().butt) || BUTTS[0], open = s => env.stageOpen(STAGES.indexOf(s));
  const cry = kind => { const d = def(); if (kind && d) env.voice(d, kind); };
  const html = () => `<div class="rs-scroll" id="cpBox">${ui.id ? pageHtml(save(), def(), pic, ui, opts.sfx) : shelfHtml(save(), pic, ui, open)}</div>`;
  const box = () => $('#cpBox'), paint = el => { const d = byId(EVERY, el.dataset.face); foePortrait(el, d, !met(save(), d)); if (el.dataset.back) el.style.backgroundImage = still(el.dataset.back); };
  const near = el => { const b = box().getBoundingClientRect(), r = el.getBoundingClientRect(); return r.bottom > b.top - 200 && r.top < b.bottom + 300; };
  function collect() { cards = [...env.root().querySelectorAll('[data-face]')]; queue = [...cards]; }
  function after() {
    collect(); demo = null; for (let i = 0; i < 8; i++) drip(); roomAt = -1; if (ui.id) $('#cpRoom') && size($('#cpRoom'));
    env.root().querySelectorAll('[data-pf]').forEach(el => bossPreview(el, def(), 1, { phase: +el.dataset.pf, calm: true })); env.root().querySelectorAll('[data-drop]').forEach(el => env.outfit(el.querySelector('canvas'), el.dataset.drop));
    $('#cpFind')?.addEventListener('input', e => { ui.find = e.target.value.trim(); clearTimeout(typing); typing = setTimeout(relist, 120); }); $('#cpSort')?.addEventListener('change', e => { ui.sort = e.target.value; relist(); });
    env.root().querySelector('.cp-tabs')?.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); e.stopPropagation(); const l = [...e.currentTarget.children], i = l.indexOf(document.activeElement); l[(i + k + l.length) % l.length].click(); });
  }
  function relist() { const l = $('#cpList'); if (!l) return; l.innerHTML = listFor(save(), pic, ui); collect(); env.doze(); }
  /** Paints a card or two at a time, the ones in sight first. */
  function drip() { if (!queue.length) return; let i = queue.findIndex(near); if (i < 0) return; paint(queue.splice(i, 1)[0]); }
  const size = (el, most = 1.75) => { const r = el.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, most), w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k)); if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } };
  function frame(now, dt) {
    const t = now / 1000, calm = env.calm(); for (let i = 0; i < 3; i++) drip();
    if (!ui.id || !$('#cpArt')) { if (calm || queue.some(near) || (env.slow() && ++rest % 3)) return; // the one under the pointer moves, and the ones in sight take turns
      const live = cards.filter(el => el.dataset.back && near(el) && met(save(), byId(EVERY, el.dataset.face))), hot = live.find(el => el.closest('.cp-card').matches(':hover,:focus-within')); if (hot) bossPreview(hot, byId(EVERY, hot.dataset.face), t, { act: 'walk' }); for (let i = 0; i < Math.min(2, live.length); i++) { const el = live[turn++ % live.length]; if (el !== hot) bossPreview(el, byId(EVERY, el.dataset.face), t, {}); } return; }
    const d = def(), el = $('#cpArt'), step = ui.play ? dt * ui.rate : 0, room = $('#cpRoom'); at += step;
    if (ui.room && room && (roomAt < 0 || (!calm && ui.act !== 'attack' && now - roomAt > 66))) { roomAt = now; size(room, 1.25); scene(room, places(d)[0].stage, ui.play && !calm ? t : 3.1, { calm: calm || !ui.play, locked: false, quiet: true }); }
    if (ui.act === 'attack') {
      if (demo?.canvas !== el) { demo = new Demo(el, d, ui.phase, { butt: butt().id, calm, flashes: env.flashes(), hint: !ui.bare }); demo.once = true; }
      demo.speed = ui.play ? ui.rate : 0; demo.hint = !ui.bare; if (demo.over) { if (!ui.loop) { demo.speed = 0; return; } demo.start(); cry('wind'); } demo.zoom = ui.zoom * 1.2; if (ui.play || !demo.shown) { demo.shown = true; demo.frame(dt); } return;
    }
    demo = null; size(el); const end = LAST[ui.act]; if (end && !ui.loop && at > end) at = end - .02; if (ui.loop && end && Math.floor(at / end) !== Math.floor((at - step) / end) && at > end) cry(CRY[ui.act]);
    el.from = 0; bossPreview(el, d, calm && !ui.act ? 1 : at, { phase: ui.phase, act: ui.act, calm, zoom: ui.zoom });
    const fit = $('#cpTry'); if (fit) { size(fit); stage(fit, butt(), t, [...save().worn.filter(id => id !== ui.item && env.slotOf(id) !== env.slotOf(ui.item)), ui.item], 'idle', { calm }); }
  }
  /** Draws again without moving the page. */
  function again(focus) { const y = box()?.scrollTop || 0, f = $('.cp-file')?.scrollTop || 0; env.redraw(); if (box()) box().scrollTop = y; if ($('.cp-file')) $('.cp-file').scrollTop = f; if (focus) env.root().querySelector(focus)?.focus({ preventScroll: true }); }
  function look(id, tab = 'over') { if (!ui.id) down = box()?.scrollTop || 0; Object.assign(ui, { id, tab, phase: 1, act: '', item: '', bare: false, full: false, play: true, zoom: 1 }); at = 0; demo = null; }
  function close() { if (ui.full || ui.bare) { ui.full = ui.bare = false; again('[data-act=cpFull]'); return true; } if (!ui.id) { if (ui.swap) { ui.swap = false; again(); return true; } return false; } const id = ui.id; ui.id = ''; env.redraw(); box().scrollTop = down; env.root().querySelector(`#cpList [data-crap="${id}"]`)?.focus({ preventScroll: true }); env.fx('page', .6); return true; }
  const aim = id => { const s = save(); s.bounty = s.bounty === id ? '' : id; ui.swap = false; env.persist(); env.fx(s.bounty ? 'stamp' : 'swish', .8); again(); if (s.bounty && !env.calm()) env.root().querySelector('.cp-poster,.cp-aim[aria-pressed=true]')?.classList.add('slam'); };
  function click(d, el) {
    if (d.crap) { look(d.crap); env.redraw(); box().scrollTop = 0; $('[data-act=cpBack]')?.focus({ preventScroll: true }); env.fx('page', .7); if (met(save(), def()) && !def().monster) cry('intro'); return true; }
    if (d.aim) { aim(d.aim); return true; } if (d.view) { ui.view = d.view; env.fx('page', .5); again(`[data-view=${d.view}]`); return true; } if (d.sift) { ui.filter = d.sift; again(`[data-sift=${d.sift}]`); return true; }
    if (d.file) { ui.tab = d.file; ui.item = ''; env.fx('page', .5); again(`[data-file=${d.file}]`); if ($('.cp-file')) $('.cp-file').scrollTop = 0; return true; }
    if (d.phase) { ui.phase = +d.phase; if (ui.act === 'death') ui.act = ''; at = 0; demo = null; again(`[data-phase="${d.phase}"]`); if (ui.phase > 1) cry(ui.phase < 4 ? 'phase' : 'finale'); return true; }
    if (d.watch) { ui.phase = +d.watch; ui.act = 'attack'; ui.play = true; at = 0; demo = null; again(`[data-watch="${d.watch}"]`); $('.cp-view').scrollIntoView({ block: 'nearest', behavior: env.calm() ? 'auto' : 'smooth' }); cry('wind'); return true; }
    if (d.dodge) { env.practice({ boss: ui.id, phase: +d.dodge, auto: false }); return true; }
    if (d.pose !== undefined) { ui.act = d.pose; ui.play = true; at = 0; demo = null; again(d.pose ? `[data-pose=${d.pose}]` : '[data-pose=""]'); cry(CRY[d.pose]); return true; }
    if (d.drop) { ui.item = ui.item === d.drop ? '' : d.drop; env.fx('swish', .5); again(`[data-drop="${d.drop}"]`); return true; }
    const own = { cpBack: close, swapAim() { ui.swap = !ui.swap; again('[data-act=swapAim]'); }, dropAim() { save().bounty && aim(save().bounty); },
      cpFav() { const s = save(), on = s.favBosses.includes(ui.id); s.favBosses = on ? s.favBosses.filter(id => id !== ui.id) : [...s.favBosses, ui.id]; env.persist(); env.fx('swish', .5); el.setAttribute('aria-pressed', !on); },
      wearDrop() { env.wear(ui.item); again('[data-act=wearDrop]'); }, cpPlay() { ui.play = !ui.play; if (ui.play && !ui.loop && LAST[ui.act] && at >= LAST[ui.act] - .05) at = 0; again('[data-act=cpPlay]'); }, cpAgain() { at = 0; ui.play = true; demo = null; again('[data-act=cpAgain]'); cry(CRY[ui.act]); }, cpLoop() { ui.loop = !ui.loop; again('[data-act=cpLoop]'); },
      cpRate() { ui.rate = RATES[(RATES.indexOf(ui.rate) + 1) % RATES.length]; again('[data-act=cpRate]'); }, cpZoom() { ui.zoom = { 1: 1.5, 1.5: 2, 2: 1 }[ui.zoom]; again('[data-act=cpZoom]'); }, cpRoomy() { ui.room = !ui.room; again('[data-act=cpRoomy]'); }, cpSound() { setOpt('sfx', !opts.sfx); again('[data-act=cpSound]'); cry('crack'); }, cpBare() { ui.bare = !ui.bare; again(ui.bare ? '.cp-unbare' : '[data-act=cpBare]'); }, cpFull() { ui.full = !ui.full; again('[data-act=cpFull]'); } }[d.act];
    own?.(); return !!own;
  }
  return { ui, html, after, frame, click, close, refresh() {}, open(id, kind) { if (kind === 'list') { ui.id = ''; ui.filter = id; } else look(id); }, visit() { ui.id = ''; ui.full = ui.bare = false; ui.swap = false; ui.find = ''; }, at: () => ui.id ? { id: ui.id } : null };
}
