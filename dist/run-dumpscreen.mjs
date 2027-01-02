// The Audio Dump: one record on the easel, the others on the shelf below. Picking a sleeve puts that record up; Play starts it.
// Behind it lie a desk to mix them on (with the toilet that plays them), your own favorites and mixes, and a soundboard.
// While something is on here the menu music waits. Leaving puts every sound setting back the way it was.
import { STAGES, BOSSES, byId } from './run-data.mjs';
import { TUNES, Music, lineup } from './run-music.mjs';
import { sfx, bossSfx } from './run-sounds.mjs';
import { fileOf } from './run-dossier.mjs';
import { bossPreview } from './run-view.mjs';
import { opts } from './options.mjs';
import { HEART, fit, bar, menu, wide, flips } from './run-parts.mjs';
import { mark as sign } from './run-marks.mjs';
import { sleeve, jukebox, partName } from './run-sleeves.mjs';
import { partPin } from './run-pins.mjs';
import { TRACKS, TITLES, TOTAL, PARTS, MAX_MIXES, TONE, BOARDS, track, has, count, gold, golds, collected, hidden, lacks, trackOf, guests, habits, starFor, plainMix, nameOf, sameMix, perform, board } from './run-dump.mjs';

const PLAYS = { lead: 'note', comp: 'keys', bass: 'amp', drums: 'drum' };
const PLAY = sign('play'), STOP = sign('pause'), NEXT = sign('skipOn'), PREV = sign('skipBack'), MIX = sign('loop');
const TASTE = 10, SONG = 45, DESK = [['calm', 'Calm', 'log'], ['fight', 'Horde', 'foe:rat'], ['boss', 'Boss', 'skull']], VIEWS = [['desk', 'Mixing Desk', 'amp'], ['mine', 'My Music', 'goldvinyl'], ['board', 'Soundboard', 'horn']], BARS = 54;

export function dumpScreen(env) {
  const ui = { view: 'records', at: '', trk: 'calm', page: -1, kind: 'voices', plain: true, mine: { guest: '', parts: [...PARTS] }, shuffle: '', choosing: false, note: '', say: '' }, { $, pic } = env, save = () => env.save(), d = () => save().dump;
  let isWide = null, cur = null, on = false, taste = null, played = 0, swapAt = 0, was = '', came = 0, turn = 0, spin = 0, beat = -1, tipTo = 0, queue = [], order = [], shown = '', busyRow = '', busyTo = 0; const pulse = {}, sleeves = new Map(), stand = document.createElement('canvas'); stand.width = stand.height = 280;
  let dish = null, tape = null; // the soundboard has a volume and a stop of its own
  const now = () => performance.now() / 1000, at = () => byId(STAGES, ui.at) || byId(STAGES, save().stage) || STAGES[0], music = () => env.music(), vol = () => d().vol ?? (opts.musicVol || 65), keep = () => env.persist();
  const setup = () => ui.plain ? { guest: '', parts: [...PARTS] } : { guest: ui.mine.guest, parts: [...ui.mine.parts] }, desk = () => on && cur?.stage === at().id ? cur : { stage: at().id, sec: 'calm', low: false, ...setup() };

  // ---- Playing ------------------------------------------------------------------------
  function claim() { const m = music(), s = env.sound(); s?.unlock(); on = true; if (!m) return; m.force = true; m.log ??= []; m.hush(0); if (s) { s.player = vol() / 100; s.apply(); } }
  /** Puts something on. What has not been collected plays for a moment only, then gives way to what was on before. */
  function put(next, keepShuffle = false) {
    const x = byId(STAGES, next.stage), t = track(trackOf(next)), need = lacks(save(), next); if (need.some(id => hidden(save(), x, track(id)))) { say('Nobody knows what that sounds like yet'); return false; }
    const from = on && !taste ? cur : taste?.back || null, other = !on || cur?.stage !== next.stage; if (!keepShuffle) ui.shuffle = ''; if (other) { was = cur?.stage || ''; swapAt = env.calm() ? 0 : now(); if (was) dishFx('flush', .45); music()?.stop(); }
    if (next.guest && next.guest !== cur?.guest) came = now(); cur = { ...next, parts: [...next.parts] }; taste = need.length ? { left: TASTE, back: from && from.stage === next.stage && !lacks(save(), from).length ? from : null, need } : null; played = tipTo = 0; claim(); if (music()) perform(music(), cur);
    if (t) ui.trk = t.id; say(taste ? `Preview of ${nameOf(next)}` : `${t ? t.name : nameOf(next)}, ${x.name}`); paint(); return true;
  }
  function stop() { on = false; taste = null; ui.shuffle = ''; const m = music(); m?.stop(); if (m) m.log = null; hush(); paint(); }
  /** Leaving: the menu music and the settings come back as they were. */
  function quit() { if (!on && !music()?.force) return; on = false; taste = null; ui.shuffle = ''; const m = music(), s = env.sound(); m.stop(); m.force = false; m.log = null; m.parts = null; m.star(null); if (s) { s.player = null; s.apply(); } hush(); }
  const list = () => ui.shuffle === 'favs' ? d().favs.filter(k => collected(save()).includes(k)) : collected(save());
  const byKey = key => { const [stage, id] = key.split(':'), t = track(id); return { stage, sec: t.sec, low: !!t.low, guest: '', parts: [...PARTS] }; };
  function skip() { const l = list(); if (!l.length) return; const here = cur && `${cur.stage}:${trackOf(cur)}`; let key; if (ui.shuffle) { order = order.filter(k => l.includes(k) && k !== here); if (!order.length) order = l.filter(k => k !== here || l.length < 2).sort(() => Math.random() - .5); key = order.shift(); } else key = l[(l.indexOf(here) + 1) % l.length]; ui.plain = true; put(byKey(key), true); load(key.split(':')[0], key.split(':')[1]); }
  const say = t => { ui.say = t; ui.note = t; const el = $('#adSay'); if (el) el.textContent = t; };

  // ---- The soundboard's own wire ---------------------------------------------------------
  function wire() { const s = env.sound(); s?.unlock(); if (!s?.ctx || !s.out || opts.mute) return null; if (!dish || dish.ctx !== s.ctx) { const g = s.ctx.createGain(); g.connect(s.out); dish = Object.create(s, { master: { value: g, writable: true }, song: { value: g, writable: true }, muted: { value: false, writable: true } }); tape = null; } dish.master.gain.setTargetAtTime((ui.boardVol ?? 65) / 100, s.ctx.currentTime, .01); return dish; }
  const dishFx = (name, f) => { const w = wire(); if (w) sfx(w, name, f); };
  function hush() { if (!dish) return; const g = dish.master, c = dish.ctx; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .015); setTimeout(() => g.disconnect(), 120); dish = tape = null; lit(''); }
  function lit(key, secs = 0) { busyRow = key; busyTo = now() + secs; env.root().querySelectorAll('[data-hit]').forEach(b => b.classList.toggle('ringing', b.dataset.hit === key)); const s = $('#adQuiet'); if (s) s.disabled = !key; }
  function hit(key) {
    hush(); const w = wire(), [kind, id, what] = key.split('/'), o = board(save(), kind, env.visible).list.find(q => q.id === id); if (!o) return; const line = o.lines?.find(l => l[0] === what), text = line ? `${o.name}: ${line[2]}` : `${o.name}: ${o.says}`, cap = $('#adCap'); if (cap) cap.textContent = opts.mute ? 'Everything is muted in Settings' : text; if (!w) return;
    if (kind === 'voices') bossSfx(w, id, fileOf(id).voice, what, 1); else if (id === 'win' || id === 'over') { tape = new Music(w); tape.id = 'menu'; tape.rig(w.ctx); tape.bus.gain.cancelScheduledValues(0); tape.bus.gain.value = .6; tape.jingle(id); } else sfx(w, id, .9); lit(key, kind === 'supers' ? 3 : 2);
  }

  // ---- The shelf ---------------------------------------------------------------------------
  const SIZE = () => wide(env) ? 5 : 4, leaves = () => Math.ceil(STAGES.length / SIZE()), pageOf = id => Math.floor(STAGES.findIndex(x => x.id === id) / SIZE()), pips = x => `<span class="ad-pips" aria-hidden="true">${TRACKS.map(t => `<i class="${has(save(), x.id, t.id) ? 'got' : ''}"></i>`).join('')}</span>`;
  const card = x => { const n = count(save(), x.id), g = gold(save(), x.id), here = at() === x, fresh = save().news.dump.some(k => k.startsWith(x.id + ':')); return `<button class="ad-card${here ? ' on' : ''}${n ? '' : ' none'}" data-rec="${x.id}" aria-pressed="${here}" aria-label="${TITLES[x.id]}, ${x.name}. ${n} of ${TRACKS.length} collected${g ? '. Gold record' : ''}${fresh ? '. New' : ''}"><canvas data-sleeve="${x.id}" width="264" height="264"></canvas>${pips(x)}${fresh ? '<span class="nw">New</span>' : ''}</button>`; };
  const shelf = () => { const k = SIZE(), n = leaves(); return `<button class="rnd" data-act="pageBack" aria-label="Records before" ${ui.page ? '' : 'disabled'}>${sign('prev')}</button><div class="ad-row" role="group" aria-label="Records, page ${ui.page + 1} of ${n}" data-turns>${STAGES.slice(ui.page * k, ui.page * k + k).map(card).join('')}</div><button class="rnd" data-act="pageNext" aria-label="More records" ${ui.page < n - 1 ? '' : 'disabled'}>${sign('next')}</button>`; };
  /** Is the track you are looking at the one that plays? */
  const live = () => on && cur?.stage === at().id && trackOf(cur) === ui.trk;
  /** What is on the easel: the stage, the track, and for one you do not have yet what it takes. */
  function label() {
    const x = at(), t = track(ui.trk), s = save(), got = has(s, x.id, t.id), dark = hidden(s, x, t), key = `${x.id}:${t.id}`, fav = d().favs.includes(key);
    return `<h3 id="pnName">${x.name}</h3><p class="ad-t"><b>${dark ? '???' : t.name}</b><span>${dark ? '' : t.what}</span>${got ? `<button class="hrt" data-heart="${key}" aria-pressed="${fav}" aria-label="${fav ? 'Remove from' : 'Add to'} favorites">${HEART}</button>` : ''}</p><div class="ad-six" role="group" aria-label="Tracks">${TRACKS.map((q, i) => { const g = has(s, x.id, q.id), h = hidden(s, x, q); return `<button data-track="${q.id}" class="${g ? 'got' : ''}" aria-pressed="${q.id === t.id}" aria-label="${h ? 'Unknown track' : `${q.name}, ${q.what}`}${g ? s.news.dump.includes(`${x.id}:${q.id}`) ? ', new' : '' : ', locked'}">${g ? i + 1 : sign('lock')}</button>`; }).join('')}</div>${got ? '' : `<p class="ad-hint">${pic('lock')}<span>${t.need(x)}</span></p>`}`;
  }
  const records = () => `<div class="scr ad"><section class="ad-easel"><div class="ad-spot" data-spot></div><canvas id="adBig" role="img" aria-label="The record ${TITLES[at().id]} on an easel"></canvas></section><section class="ad-deck" aria-labelledby="pnName"><div id="adNow">${label()}</div><div class="ad-wave"><canvas id="adWave" aria-hidden="true"></canvas><p id="adState" role="status"></p></div><div class="ad-ctl" id="adCtl">${controls()}</div></section><section class="ad-shelf" id="adShelf" aria-label="The records">${shelf()}</section><nav class="ad-doors" aria-label="More music">${doors()}</nav></div>`;
  const doors = () => VIEWS.map(([id, n, icon]) => `<button class="quiet" data-aview="${id}">${pic(icon)}<span>${n}</span></button>`).join('');
  const mixName = m => `${nameOf(m)}${m.guest ? ` with ${byId(BOSSES, m.guest).name}` : ''}`, partsText = m => m.parts.length === PARTS.length ? 'Full band' : m.parts.map(partName).join(', ') || 'Silence';
  function mine() {
    const f = d().favs, m = d().mixes; const n = collected(save()).length, g = golds(save()).length; return `<p class="ad-sum">${pic(g ? 'goldvinyl' : 'vinyl')}<span>${n} of ${TOTAL} tracks collected${g ? `, ${g} gold ${g === 1 ? 'record' : 'records'}` : ''}</span>${bar(n, TOTAL)}</p><div class="ad-list"><section><h4>Favorites</h4>${f.length ? `<button data-act="adFavs" class="quiet" aria-pressed="${ui.shuffle === 'favs'}">${MIX} Shuffle favorites</button><ul class="ad-rows">${f.map(k => { const [s, t] = k.split(':'); return `<li><button data-play="${k}">${PLAY}<span><b>${track(t).name}</b><small>${TITLES[s]} · ${byId(STAGES, s).name}</small></span></button><button data-heart="${k}" aria-pressed="true" aria-label="Remove ${track(t).name}, ${byId(STAGES, s).name}, from favorites">${HEART}</button></li>`; }).join('')}</ul>` : `<p class="ad-none">Tap the heart next to a track you have collected, and it waits for you here.</p>`}
      </section><section><h4>Saved mixes <small>${m.length} of ${MAX_MIXES}</small></h4>${m.length ? `<ul class="ad-rows">${m.map((q, i) => `<li><button data-mix="${i}">${q.guest ? pic('foe:' + q.guest) : PLAY}<span><b>${mixName(q)}</b><small>${byId(STAGES, q.stage).name} · ${partsText(q)}</small></span></button><button data-bin="${i}" aria-label="Delete ${mixName(q)}, ${byId(STAGES, q.stage).name}">${ui.bin === i ? 'Sure?' : 'Delete'}</button></li>`).join('')}</ul>` : `<p class="ad-none">Open a record, change the band on the mixing desk and press Save mix.</p>`}</section></div>`;
  }
  function sounds() {
    const b = board(save(), ui.kind, env.visible); return `<div class="ad-tools">${menu('kind', 'Show', BOARDS, ui.kind)}<button id="adQuiet" data-act="adQuiet" disabled>${STOP} Stop</button><label class="ad-vol"><span>Volume</span><input type="range" id="adBoardVol" min="0" max="100" step="5" value="${ui.boardVol ?? 65}"></label></div>
      <p id="adCap" class="ad-cap" role="status" aria-label="Caption">${opts.mute ? 'Everything is muted in Settings' : 'Captions appear here'}</p>${b.list.length ? `<ul class="ad-hits ${ui.kind}">${b.list.map(o => o.lines ? `<li>${pic(o.icon)}<b>${o.name}</b><span>${o.lines.map(([k, n]) => `<button data-hit="voices/${o.id}/${k}" aria-label="${o.name}: ${n}">${n}</button>`).join('')}</span></li>` : `<li><button data-hit="${ui.kind}/${o.id}">${pic(o.icon)}<span><b>${o.name}</b><small>${o.sub || ''}</small></span></button></li>`).join('')}</ul>` : ''}<p class="ad-none">${b.list.length < b.of ? `${b.list.length} of ${b.of}. ${b.need}` : `All ${b.of} collected`}</p>`;
  }

  // ---- The player -----------------------------------------------------------------------------
  let status = ['', ''], stated = '';
  function playing() {
    if (!cur) { status = ['', '']; const x = at(); return `<h3 id="pnName">${TITLES[x.id]}</h3><p class="st-tag">${x.name}</p>`; }
    const x = byId(STAGES, cur.stage), m = music(), hot = on && m ? m.hot : cur.low, L = lineup(cur.stage, cur.sec, hot, cur.sec === 'boss' && cur.guest ? starFor(cur.guest) : null), wait = on && m ? m.waiting : '';
    const state = now() < tipTo ? 'Collect it to hear it in full' : !on ? '' : opts.mute ? 'Everything is muted in Settings' : taste ? `Preview. ${Math.ceil(taste.left)} seconds left` : wait === 'roll' ? 'Drum roll...' : wait ? 'Changing on the next bar' : ui.view === 'desk' ? 'Now playing' : ''; const names = PARTS.filter(k => cur.parts.includes(k)).map(k => `<span class="${k}">${pic(partPin(k, PLAYS[k]))}${k === 'drums' ? 'Drums' : TONE[L[k]]}</span>`).join('');
    status = [state, wait]; return `<h3 id="pnName">${nameOf(cur)}</h3><p class="st-tag">${TITLES[x.id]} · ${x.name}${cur.guest ? ` · ${cur.sec === 'boss' ? 'Guest' : 'Waiting for the boss theme'}: ${byId(BOSSES, cur.guest).name}` : ''}</p><div class="ad-band" aria-label="Playing now">${names || '<span>Nobody</span>'}</div>`;
  }
  function mixer() {
    const q = desk(), s = save(), team = guests(s), g = byId(BOSSES, ui.mine.guest), bits = ui.plain ? PARTS : ui.mine.parts, set = { ...q, ...setup() }, menu = d().menu, free = !lacks(s, set).length, held = d().mixes.some(m => sameMix(m, set));
    return `<div class="ad-desk">${DESK.map(([sec, n, icon]) => `<button data-sec="${sec}" aria-pressed="${on && cur.stage === q.stage && q.sec === sec}">${pic(icon)}<b>${n}</b></button>`).join('')}</div>
      <button class="rs-switch" role="switch" data-act="adLow" aria-checked="${q.low}"><span>Low health<small>${lacks(s, { ...q, low: true }).includes('low') ? 'A short preview until you collect The Close Call here' : 'Faster and darker, with a heartbeat'}</small></span><i></i></button>
      <div class="ad-two" role="group" aria-label="Which arrangement"><button data-act="adPlain" aria-pressed="${ui.plain}">Original</button><button data-act="adMine" aria-pressed="${!ui.plain}">My mix</button></div>
      <div class="ad-parts" role="group" aria-label="Parts of the band">${PARTS.map(k => `<button class="${k}" data-part="${k}" aria-pressed="${bits.includes(k)}">${partName(k)}</button>`).join('')}</div>
      <div class="ad-guest">${g && !ui.plain ? pic('foe:' + g.id) : pic('note')}<div><b>${g && !ui.plain ? g.name : 'House band'}</b><small>${g && !ui.plain ? habits(g.id).join('. ') + '. Guests play the boss theme' : team.length ? 'A boss you have beaten can lead the boss theme here' : 'Beat a boss and it will play for you'}</small></div><button data-act="adChoose" aria-expanded="${ui.choosing}" ${team.length ? '' : 'disabled'}>${ui.choosing ? 'Close' : 'Choose'}</button></div>
      ${ui.choosing ? `<div class="ad-cast"><button data-guest="" aria-pressed="${ui.plain || !g}">${pic('note')}<small>House band</small></button>${team.map(b => `<button data-guest="${b.id}" aria-pressed="${!ui.plain && g === b}">${pic('foe:' + b.id)}<small>${b.name}</small></button>`).join('')}</div>` : ''}
      <div class="ad-acts"><button data-act="adSave" ${free && !held && d().mixes.length < MAX_MIXES ? '' : 'disabled'}>${held ? 'Mix saved' : 'Save mix'}</button><button data-act="adMenu" ${free ? '' : 'disabled'} aria-pressed="${sameMix(menu, set)}">${sameMix(menu, set) ? 'Is the menu music' : 'Use as menu music'}</button>${menu ? '<button data-act="adUsual">Usual menu music</button>' : ''}</div>${free ? '' : '<p class="ad-none">Collect this arrangement to save it or use it in the menus.</p>'}`;
  }
  const controls = () => { const playing_ = ui.view === 'records' ? live() : on, dark = ui.view === 'records' && hidden(save(), at(), track(ui.trk)); return `<button class="rnd" data-act="adPrev" aria-label="Track before">${PREV}</button><button class="go" data-act="adPlay" ${dark ? 'disabled' : ''} aria-label="${playing_ ? 'Stop' : 'Play'}">${playing_ ? STOP : PLAY}</button><button class="rnd" data-act="adNext" aria-label="Next track">${NEXT}</button><button class="rnd" data-act="adShuffle" aria-label="Shuffle collected" title="Shuffle collected" aria-pressed="${ui.shuffle === 'all'}" ${collected(save()).length ? '' : 'disabled'}>${MIX}</button><label class="ad-vol"><span>Volume</span><input type="range" id="adVol" min="0" max="100" step="5" value="${vol()}" aria-label="Volume"></label>`; };
  /** The mixing desk: the toilet that plays the records on the left, everything you can change about the band on the right. */
  const deskPage = () => `<div class="scr ad-in"><section class="ad-left"><div class="ad-view"><canvas id="adBox" role="img" aria-label="A toilet with a record spinning on the seat"></canvas><p id="adState" class="ad-state"></p></div><div id="adNow">${playing()}</div><div class="ad-ctl" id="adCtl">${controls()}</div></section><section class="ad-side" id="adMixer" aria-label="The mixing desk">${mixer()}</section></div>`;
  /** What is on, at the bottom of every page but the album's own. */
  const strip = () => !cur ? '' : `<div class="ad-strip"><button data-act="adOpen">${pic('vinyl')}<span><b id="adMini">${nameOf(cur)}</b><small>${byId(STAGES, cur.stage).name}</small></span></button><button class="rnd" data-act="adNext" aria-label="Next collected track" ${collected(save()).length ? '' : 'disabled'}>${NEXT}</button><button data-act="adPlay" class="go" aria-label="${on ? 'Stop' : 'Play'}">${on ? STOP : PLAY}</button></div>`;
  const html = () => { isWide = wide(env); if (ui.page < 0 || ui.page >= leaves()) ui.page = pageOf(at().id); return ui.view === 'records' ? records() : ui.view === 'desk' ? deskPage() : `<div class="rs-scroll">${ui.view === 'mine' ? mine() : sounds()}</div><div id="adStrip">${strip()}</div>`; };
  function after() {
    queue = [...env.root().querySelectorAll('[data-sleeve]')]; for (const el of [...queue]) if (sleeves.has(keyOf(el))) draw(el); shown = stated = ''; if ($('#adShelf')) flips($('#adShelf'), leaf); hearVol(); $('#adBoardVol')?.addEventListener('input', e => { ui.boardVol = +e.target.value; dish?.master.gain.setTargetAtTime(ui.boardVol / 100, dish.ctx.currentTime, .02); });
  }
  const hearVol = () => $('#adVol')?.addEventListener('input', e => { d().vol = +e.target.value; keep(); const s = env.sound(); if (on && s) { s.player = vol() / 100; s.apply(); } });
  const keyOf = el => el.dataset.sleeve + (gold(save(), el.dataset.sleeve) ? '+' : '');
  function draw(el) { el.getContext('2d').drawImage(art(el.dataset.sleeve), 0, 0); queue.splice(queue.indexOf(el), 1); }
  const art = id => { const k = id + (gold(save(), id) ? '+' : ''); let q = sleeves.get(k); if (!q) { q = document.createElement('canvas'); q.width = q.height = 264; sleeve(q, id, k.endsWith('+')); sleeves.set(k, q); } return q; };
  /** Replaces the parts that changed, and keeps the focus where it was. */
  function paint() {
    const f = document.activeElement, sel = f && env.root().contains(f) ? ['act', 'track', 'sec', 'part', 'guest', 'heart', 'rec'].filter(k => f.dataset[k] !== undefined).map(k => `[data-${k}="${f.dataset[k]}"]`)[0] : '', in_ = f?.closest?.('#adNow,#adCtl,#adMixer,#adStrip,#adShelf'), main = ui.view === 'records', put_ = (id, h) => { const el = $('#' + id); if (el && el.innerHTML !== h) el.innerHTML = h; };
    put_('adNow', shown = main ? label() : playing()); put_('adCtl', controls()); hearVol(); if (!main) put_('adMixer', mixer()); put_('adStrip', strip()); env.neat(); if (sel && in_ && !env.root().contains(f)) env.$('#' + in_.id)?.querySelector(sel)?.focus({ preventScroll: true });
  }
  /** Puts another record on the easel, and its page of the shelf with it. */
  function load(id, trk) { const was_ = ui.at; ui.at = id; ui.trk = trk || TRACKS.find(t => has(save(), id, t.id))?.id || 'calm'; if (ui.view !== 'records') return paint(); if (was_ !== id) lift = now(); const p = pageOf(id); if (p !== ui.page) { ui.page = p; rack(); } else env.root().querySelectorAll('[data-rec]').forEach(b => { b.classList.toggle('on', b.dataset.rec === id); b.setAttribute('aria-pressed', b.dataset.rec === id); }); paint(); seen(id); }
  function rack() { $('#adShelf').innerHTML = shelf(); queue = [...env.root().querySelectorAll('[data-sleeve]')]; for (const el of [...queue]) draw(el); }
  function leaf(q) { const p = Math.max(0, Math.min(leaves() - 1, ui.page + q)); if (p === ui.page) return; const had = document.activeElement?.dataset || {}; ui.page = p; rack(); env.fx('swish', .35); const l = env.root().querySelectorAll('.ad-card'); (had.act && $(`[data-act=${had.act}]:not(:disabled)`) || (had.act || had.rec ? l[q > 0 ? 0 : l.length - 1] : null))?.focus({ preventScroll: true }); }
  /** One track on or back. While something plays, only what you have collected; otherwise everything, record after record. */
  function step(q) { if (on && q > 0) return skip(); const x = at(), l = STAGES.flatMap(s => TRACKS.map(t => [s, t])), i = l.findIndex(([s, t]) => s === x && t.id === ui.trk); let j = i; do j = (j + q + l.length) % l.length; while ((on ? !has(save(), l[j][0].id, l[j][1].id) : hidden(save(), ...l[j])) && j !== i); const [s, t] = l[j]; if (on) { ui.plain = true; put(byKey(`${s.id}:${t.id}`)); } load(s.id, t.id); }
  let lift = 0;
  /** The easel: the record turns behind its sleeve while it plays. */
  function easel(t) {
    const el = $('#adBig'), m = $('.ad-spot'); if (!el || !m) return; fit(el, 1.5); const c = el.getContext('2d'), a = el.getBoundingClientRect(), b = m.getBoundingClientRect(), k = el.width / a.width, z = b.width * k, x = (b.left - a.left) * k, y = (b.bottom - a.top) * k, u = env.calm() ? 1 : Math.min(1, (now() - lift) / .35), e = 1 - (1 - u) ** 3, out = z * (.28 + .05 * spin) * e, R = z * .47, INK = '#1c1420';
    c.clearRect(0, 0, el.width, el.height); c.save(); c.translate(0, (1 - e) * z * .06); c.lineJoin = c.lineCap = 'round'; c.fillStyle = '#0006'; c.beginPath(); c.ellipse(x + z * .56, y, z * .66, z * .035, 0, 0, 7); c.fill();
    const X = x + z / 2 + out, Y = y - z * .56; c.save(); c.translate(X, Y); c.fillStyle = '#15131c'; c.strokeStyle = INK; c.lineWidth = z * .018; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.stroke(); c.lineWidth = z * .006; c.strokeStyle = '#ffffff1c'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 0, R * (.92 - i * .09), 0, 7); c.stroke(); } const g = c.createConicGradient(-.6, 0, 0); for (const [p, q] of [[0, 0], [.1, .2], [.2, 0], [.5, 0], [.6, .2], [.7, 0], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${q})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * .96, 0, 7); c.fill(); c.rotate(turn); c.fillStyle = gold(save(), at().id) ? '#ffc93c' : '#d9574f'; c.strokeStyle = INK; c.lineWidth = z * .012; c.beginPath(); c.arc(0, 0, R * .34, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fdf1d8'; c.fillRect(-R * .2, -R * .2, R * .4, R * .07); c.fillRect(-R * .13, R * .13, R * .26, R * .05); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, R * .05, 0, 7); c.fill(); c.restore();
    c.fillStyle = '#0005'; c.fillRect(x + z * .02, y - z * 1.03, z * 1.01, z * 1.0); c.save(); c.beginPath(); c.roundRect(x, y - z * 1.055, z, z, z * .025); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(big(at().id), x, y - z * 1.055, z, z); c.restore(); c.strokeStyle = INK; c.lineWidth = z * .018; c.beginPath(); c.roundRect(x, y - z * 1.055, z, z, z * .025); c.stroke();
    c.fillStyle = '#a5643f'; c.lineWidth = z * .016; c.beginPath(); c.roundRect(x - z * .06, y - z * .075, z * 1.12, z * .06, z * .015); c.fill(); c.stroke(); c.fillStyle = '#ffd9a855'; c.fillRect(x - z * .05, y - z * .068, z * 1.1, z * .012); for (const q of [.06, .84]) { c.fillStyle = '#7b4733'; c.beginPath(); c.roundRect(x + z * q, y - z * .018, z * .1, z * .03, z * .01); c.fill(); c.stroke(); } c.restore();
  }
  const large = new Map(), big = id => { const k = id + (gold(save(), id) ? '+' : ''); let q = large.get(k); if (!q) { if (large.size > 5) large.delete(large.keys().next().value); q = document.createElement('canvas'); q.width = q.height = 640; sleeve(q, id, k.endsWith('+')); large.set(k, q); } return q; };
  /** The tune as a row of bars. They fill up as it goes round, and the loud ones jump. */
  function wave(t) {
    const el = $('#adWave'); if (!el) return; fit(el, 2); const c = el.getContext('2d'), W = el.width, H = el.height, w = W / BARS, seed = STAGES.indexOf(at()) * 7 + TRACKS.findIndex(q => q.id === ui.trk) * 3, here = live(), part = here ? (played % SONG) / SONG : 0, loud = here ? Math.max(0, ...PARTS.map(k => pulse[k] || 0)) : 0, dark = !has(save(), at().id, ui.trk); c.clearRect(0, 0, W, H);
    for (let i = 0; i < BARS; i++) { const q = Math.abs(Math.sin(i * .71 + seed) * .55 + Math.sin(i * 1.93 + seed * 2) * .45), edge = Math.sin((i + .5) / BARS * Math.PI) ** .5, near = Math.max(0, 1 - Math.abs(i / BARS - part) * 9), h = Math.max(.07, (.14 + q * .76) * edge * (1 + loud * near * .5) * (here ? 1 : .8)) * H * .9, x = i * w; c.fillStyle = i / BARS <= part && here ? '#ffc93c' : dark ? '#3b6b76' : '#7fa9b0'; c.beginPath(); c.roundRect(x + w * .22, (H - h) / 2, w * .5, h, w * .25); c.fill(); }
  }

  function frame(t, dt) {
    const sec = t / 1000, m = music(), s = env.sound(), calm = env.calm(); if (queue.length) { if (isWide !== wide(env)) return env.redraw(); const b = $('#rsBody').getBoundingClientRect(), el = queue.find(e => { const r = e.getBoundingClientRect(); return r.bottom > b.top - 200 && r.top < b.bottom + 300; }); if (el) draw(el); }
    if (busyRow && now() > busyTo) lit('');
    if (on && m && s?.ctx) { const c = s.ctx.currentTime; for (const k of PARTS) pulse[k] = Math.max(0, (pulse[k] || 0) - dt * 3.200); while (m.log?.length && m.log[0].t <= c) { const e = m.log.shift(); if (e.k === 'beat') beat = e.v; else pulse[e.k] = Math.max(pulse[e.k] || 0, e.v); }
      const sounding = s.ctx.state === 'running' && !document.hidden; if (sounding) played += dt;
      if (taste && sounding && !m.waiting) { taste.left -= dt; if (taste.left <= 0) { const { back, need } = taste, x = byId(STAGES, cur.stage); taste = null; if (back) { cur = back; perform(m, cur); } else { on = false; m.stop(); m.log = null; } ui.shuffle = ''; tipTo = now() + 5; paint(); say(`That was a taste. ${need.map(id => track(id).need(x)).join('. ')} to keep it`); } }
      if (ui.shuffle && played > SONG) skip();
    } else for (const k of PARTS) pulse[k] = 0;
    const now_ = playing(), main = ui.view === 'records'; if (!main && now_ !== shown && $('#adNow')) { shown = now_; $('#adNow').innerHTML = now_; env.neat(); } if (stated !== status.join('|') && $('#adState')) { stated = status.join('|'); const q = $('#adState'); q.textContent = status[0]; q.classList.toggle('wait', !!status[1]); }
    if (isWide !== wide(env)) return env.redraw(); spin += ((on ? 1 : 0) - spin) * Math.min(1, dt * 4); if (!calm) turn += dt * 3.4 * spin; if (main) { easel(sec); wave(sec); return; } const el = $('#adBox'); if (!el) return; fit(el, 1.75); const who = !ui.plain && ui.mine.guest || cur?.guest, g = byId(BOSSES, who), u = calm ? 1 : Math.min(1, (now() - came) / .7);
    if (g) bossPreview(stand, g, calm ? 1 : sec, { calm, act: calm ? '' : u < 1 ? 'walk' : now() - came < 2.6 ? 'taunt' : on && cur?.sec === 'boss' ? 'walk' : '' });
    const id = on || cur?.stage === at().id ? cur.stage : at().id; jukebox(el, { id, was, playing: on, turn, pulse, beat, beats: TUNES[id].beats || 4, golds: golds(save()), calm, swap: swapAt && now() - swapAt < .7 ? (now() - swapAt) / .7 : 1, guest: g ? stand : null, come: u, parts: cur?.parts || PARTS, taste: taste ? taste.left / TASTE : undefined });
  }
  const tune = change => { ui.plain = false; change(); if (on && cur.stage === at().id) { if (ui.mine.guest !== cur.guest && ui.mine.guest) came = now(); const next = { ...cur, ...setup() }; cur = next; perform(music(), cur); } paint(); };
  const seen = id => { const l = save().news.dump, n = l.length; save().news.dump = l.filter(k => !k.startsWith(id + ':')); if (save().news.dump.length !== n) { keep(); env.badges(); env.root().querySelector(`[data-card="${id}"] .nw`)?.remove(); } };
  function pick(id) { ui.choosing = false; if (at().id === id && ui.at) return; env.fx('swish', .5); load(id); }
  const go = v => { ui.view = v; ui.bin = null; ui.choosing = false; if (v !== 'board') hush(); env.redraw(); env.first(); };
  let own_ = {};
  const wanted = () => { const t = track(ui.trk); return { stage: at().id, sec: t.sec, low: !!t.low, ...setup() }; };
  function click(q, el) {
    if (q.aview) { env.fx('swish', .4); go(q.aview); return true; } if (q.rec) { if (at().id === q.rec && env.keyed()) own_.adPlay(); else pick(q.rec); return true; }
    if (q.track) { ui.trk = q.track; env.fx('swish', .3); if (on && !hidden(save(), at(), track(q.track)) && !live()) put(wanted()); else paint(); return true; }
    if (q.sec) { put({ ...desk(), sec: q.sec, ...setup() }); return true; } if (q.part) { tune(() => { const l = ui.mine.parts; ui.mine.parts = PARTS.filter(k => k === q.part ? !l.includes(k) : l.includes(k)); }); return true; }
    if (q.guest !== undefined) { ui.mine.guest = q.guest; ui.plain = !q.guest && ui.mine.parts.length === PARTS.length; if (q.guest) came = now(); const next = { ...desk(), ...setup() }; if (q.guest) next.sec = 'boss'; if (q.guest || on) put(next); else paint(); if (q.guest) say(`${byId(BOSSES, q.guest).name} joins. ${habits(q.guest).join('. ')}`); return true; }
    if (q.heart) { const f = d().favs, i = f.indexOf(q.heart); if (i < 0) f.push(q.heart); else f.splice(i, 1); keep(); env.fx('swish', .4); if (ui.view === 'mine') again(); else paint(); return true; }
    if (q.play) { ui.at = q.play.split(':')[0]; ui.plain = true; put(byKey(q.play)); return true; } if (q.mix !== undefined) { const m = d().mixes[+q.mix]; ui.at = m.stage; ui.plain = plainMix(m); ui.mine = { guest: m.guest, parts: [...m.parts] }; put({ ...m }); return true; }
    if (q.bin !== undefined) { if (ui.bin === +q.bin) { d().mixes.splice(+q.bin, 1); ui.bin = null; keep(); } else ui.bin = +q.bin; again(`[data-bin="${q.bin}"]`); return true; }
    if (q.kind) { ui.kind = q.kind; hush(); again(); return true; } if (q.hit) { hit(q.hit); return true; }
    own_ = { adPlay() { if (ui.view === 'records' ? live() : on) stop(); else put(ui.view === 'records' ? wanted() : cur && cur.stage === at().id && !lacks(save(), cur).length ? cur : wanted()); }, adPrev: () => step(-1), adNext: () => ui.view === 'records' ? step(1) : skip(), pageBack: () => leaf(-1), pageNext: () => leaf(1), adShuffle() { ui.shuffle = ui.shuffle === 'all' ? '' : 'all'; if (ui.shuffle) { order = []; skip(); } else paint(); }, adFavs() { ui.shuffle = ui.shuffle === 'favs' ? '' : 'favs'; if (ui.shuffle) { order = []; if (list().length) skip(); } else paint(); el.isConnected && el.setAttribute('aria-pressed', ui.shuffle === 'favs'); },
      adLow() { const q_ = desk(); put({ ...q_, ...setup(), low: !q_.low }); }, adPlain() { ui.plain = true; if (on && cur.stage === at().id) { cur = { ...cur, ...setup() }; perform(music(), cur); } paint(); }, adMine() { tune(() => {}); }, adChoose() { ui.choosing = !ui.choosing; paint(); },
      adSave() { const m = { ...desk(), ...setup() }; if (d().mixes.length < MAX_MIXES && !d().mixes.some(o => sameMix(o, m))) d().mixes.push(m); keep(); env.fx('stamp', .7); if (ui.view === 'mine') again(); else paint(); say('Mix saved in My Music'); }, adMenu() { d().menu = { ...desk(), ...setup() }; keep(); env.fx('stamp', .7); paint(); say('This is the menu music now'); }, adUsual() { d().menu = null; keep(); paint(); say('The usual menu music is back'); },
      adOpen() { ui.at = cur.stage; ui.trk = trackOf(cur) || 'calm'; ui.page = -1; go('records'); }, adQuiet() { hush(); } }; const own = own_[q.act]; own?.(); return !!own;
  }
  function again(focus) { const y = $('.rs-scroll')?.scrollTop || 0; env.redraw(); $('.rs-scroll').scrollTop = y; if (focus) env.root().querySelector(focus)?.focus({ preventScroll: true }); }
  return { ui, html, after, frame, click, quit, refresh() {}, get busy() { return on || !!music()?.force; }, playing: () => on ? cur : null, close() { if (ui.choosing) { ui.choosing = false; paint(); return true; } if (ui.view !== 'records' && !env.linked()) { const was_ = ui.view; go('records'); $(`[data-aview="${was_}"]`)?.focus({ preventScroll: true }); return true; } return false; }, open(id) { ui.view = 'records'; ui.at = byId(STAGES, id) ? id : ''; ui.page = -1; ui.trk = TRACKS.find(t => has(save(), at().id, t.id))?.id || 'calm'; if (ui.at) seenSoon(id); },
    visit() { ui.view = 'records'; ui.choosing = false; ui.bin = null; ui.page = -1; ui.trk = on && cur?.stage === at().id && trackOf(cur) || TRACKS.find(t => has(save(), at().id, t.id))?.id || 'calm'; }, title: () => VIEWS.find(v => v[0] === ui.view)?.[1] || 'Audio Dump', at: () => ui.at ? { id: ui.at } : null };
  function seenSoon(id) { setTimeout(() => seen(id), 0); }
}
