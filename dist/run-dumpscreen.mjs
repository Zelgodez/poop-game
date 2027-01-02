// The Audio Dump: a shelf of records, a toilet that plays them, a desk to mix them on, and a soundboard.
// While something is on here the menu music waits. Leaving puts every sound setting back the way it was.
import { STAGES, BOSSES, byId } from './run-data.mjs';
import { TUNES, Music, lineup } from './run-music.mjs';
import { sfx, bossSfx } from './run-sounds.mjs';
import { fileOf } from './run-dossier.mjs';
import { bossPreview } from './run-view.mjs';
import { opts, setOpt } from './options.mjs';
import { tabs, HEART, layout, paged, fit, bar, menu } from './run-parts.mjs';
import { sleeve, jukebox, partName } from './run-sleeves.mjs';
import { partPin } from './run-pins.mjs';
import { TRACKS, TITLES, TOTAL, PARTS, MAX_MIXES, TONE, BOARDS, track, has, count, gold, golds, collected, hidden, lacks, trackOf, guests, habits, starFor, plainMix, nameOf, sameMix, perform, board } from './run-dump.mjs';

const PLAYS = { lead: 'note', comp: 'keys', bass: 'amp', drums: 'drum' };
const svg = d => `<svg class="ad-i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, PLAY = svg('<path d="M7 4l13 8-13 8z"/>'), STOP = svg('<rect x="5" y="5" width="14" height="14" rx="2"/>'), NEXT = svg('<path d="M4 4l11 8-11 8zM17 4h3v16h-3z"/>'), MIX = svg('<path class="l" d="M3 7h4l9 10h5M3 17h4l3-3.300M13 9.500L16 7h5M18 4l3 3-3 3M18 14l3 3-3 3"/>');
const TASTE = 10, SONG = 45, DESK = [['calm', 'Calm', 'log'], ['fight', 'Horde', 'foe:rat'], ['boss', 'Boss', 'skull']], VIEWS = [['records', 'Records'], ['mine', 'My Music'], ['board', 'Soundboard']];

export function dumpScreen(env) {
  const ui = { view: 'records', at: '', sheet: false, pane: 'tracks', kind: 'voices', plain: true, mine: { guest: '', parts: [...PARTS] }, shuffle: '', choosing: false, note: '', say: '' }, { $, pic } = env, save = () => env.save(), d = () => save().dump;
  let cur = null, on = false, taste = null, played = 0, swapAt = 0, was = '', came = 0, turn = 0, spin = 0, beat = -1, tipTo = 0, queue = [], order = [], shown = '', busyRow = '', busyTo = 0; const pulse = {}, sleeves = new Map(), stand = document.createElement('canvas'); stand.width = stand.height = 280;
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
    say(taste ? `Preview of ${nameOf(next)}` : `${t ? t.name : nameOf(next)}, ${x.name}`); paint(); return true;
  }
  function stop() { on = false; taste = null; ui.shuffle = ''; const m = music(); m?.stop(); if (m) m.log = null; hush(); paint(); }
  /** Leaving: the menu music and the settings come back as they were. */
  function quit() { if (!on && !music()?.force) return; on = false; taste = null; ui.shuffle = ''; const m = music(), s = env.sound(); m.stop(); m.force = false; m.log = null; m.parts = null; m.star(null); if (s) { s.player = null; s.apply(); } hush(); }
  const list = () => ui.shuffle === 'favs' ? d().favs.filter(k => collected(save()).includes(k)) : collected(save());
  const byKey = key => { const [stage, id] = key.split(':'), t = track(id); return { stage, sec: t.sec, low: !!t.low, guest: '', parts: [...PARTS] }; };
  function skip() { const l = list(); if (!l.length) return; const here = cur && `${cur.stage}:${trackOf(cur)}`; let key; if (ui.shuffle) { order = order.filter(k => l.includes(k) && k !== here); if (!order.length) order = l.filter(k => k !== here || l.length < 2).sort(() => Math.random() - .5); key = order.shift(); } else key = l[(l.indexOf(here) + 1) % l.length]; ui.plain = true; ui.at = key.split(':')[0]; put(byKey(key), true); marks(); }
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
  const pips = x => `<span class="ad-pips" aria-hidden="true">${TRACKS.map((t, i) => `<i class="${has(save(), x.id, t.id) ? 'got' : ''}">${i + 1}</i>`).join('')}</span>`;
  const card = x => { const n = count(save(), x.id), g = gold(save(), x.id), fresh = save().news.dump.filter(k => k.startsWith(x.id + ':')).length; return `<div class="ad-card${g ? ' gold' : ''}${n ? '' : ' none'}" data-card="${x.id}"><button data-rec="${x.id}" aria-label="${TITLES[x.id]}, ${x.name}. ${n} of ${TRACKS.length} collected${g ? '. Gold record' : ''}"><span class="ad-art"><i class="ad-disc" aria-hidden="true"></i><canvas data-sleeve="${x.id}" width="264" height="264"></canvas></span><b>${TITLES[x.id]}</b><small>${x.name}</small>${pips(x)}</button>${fresh ? `<span class="nw">New</span>` : ''}</div>`; };
  const mixName = m => `${nameOf(m)}${m.guest ? ` with ${byId(BOSSES, m.guest).name}` : ''}`, partsText = m => m.parts.length === PARTS.length ? 'Full band' : m.parts.map(partName).join(', ') || 'Silence';
  function records() { const n = collected(save()).length, g = golds(save()).length; return `<div class="ad-sum">${pic(g ? 'goldvinyl' : 'vinyl')}<div><b>${n} of ${TOTAL} collected</b>${bar(n, TOTAL)}<small>${g ? `${g} gold ${g === 1 ? 'record' : 'records'}. ` : ''}Each stage has one tune and six ways to play it</small></div><button data-act="adShuffle" aria-pressed="${ui.shuffle === 'all'}" ${n ? '' : 'disabled'}>${MIX} Shuffle collected</button></div><div class="ad-grid">${STAGES.map(card).join('')}</div>`; }
  function mine() {
    const f = d().favs, m = d().mixes; return `<h4>Favorites</h4>${f.length ? `<button data-act="adFavs" class="ad-wide" aria-pressed="${ui.shuffle === 'favs'}">${MIX} Shuffle favorites</button><ul class="ad-rows">${f.map(k => { const [s, t] = k.split(':'); return `<li><button data-play="${k}">${PLAY}<span><b>${track(t).name}</b><small>${TITLES[s]} · ${byId(STAGES, s).name}</small></span></button><button data-heart="${k}" aria-pressed="true" aria-label="Remove ${track(t).name}, ${byId(STAGES, s).name}, from favorites">${HEART}</button></li>`; }).join('')}</ul>` : `<p class="ad-none">Tap the heart beside a track you have collected and it waits for you here.</p>`}
      <h4>Saved mixes <small>${m.length} of ${MAX_MIXES}</small></h4>${m.length ? `<ul class="ad-rows">${m.map((q, i) => `<li><button data-mix="${i}">${q.guest ? pic('foe:' + q.guest) : PLAY}<span><b>${mixName(q)}</b><small>${byId(STAGES, q.stage).name} · ${partsText(q)}</small></span></button><button data-bin="${i}" aria-label="Delete ${mixName(q)}, ${byId(STAGES, q.stage).name}">${ui.bin === i ? 'Sure?' : 'Delete'}</button></li>`).join('')}</ul>` : `<p class="ad-none">Open a record, change the band on the mixing desk and press Save mix.</p>`}`;
  }
  function sounds() {
    const b = board(save(), ui.kind, env.visible); return `<div class="ad-tools">${menu('kind', 'Show', BOARDS, ui.kind)}<button id="adQuiet" data-act="adQuiet" disabled>${STOP} Stop</button><label class="ad-vol"><span>Volume</span><input type="range" id="adBoardVol" min="0" max="100" step="5" value="${ui.boardVol ?? 65}"></label></div>
      <p id="adCap" class="ad-cap" role="status" aria-label="Caption">${opts.mute ? 'Everything is muted in Settings' : 'Captions appear here'}</p>${b.list.length ? `<ul class="ad-hits ${ui.kind}">${b.list.map(o => o.lines ? `<li>${pic(o.icon)}<b>${o.name}</b><span>${o.lines.map(([k, n]) => `<button data-hit="voices/${o.id}/${k}" aria-label="${o.name}: ${n}">${n}</button>`).join('')}</span></li>` : `<li><button data-hit="${ui.kind}/${o.id}">${pic(o.icon)}<span><b>${o.name}</b><small>${o.sub || ''}</small></span></button></li>`).join('')}</ul>` : ''}<p class="ad-none">${b.list.length < b.of ? `${b.list.length} of ${b.of}. ${b.need}` : `All ${b.of} collected`}</p>`;
  }

  // ---- The player -----------------------------------------------------------------------------
  let status = ['', ''], stated = '';
  function playing() {
    if (!cur) { status = ['Stopped', '']; const x = at(); return `<h3 id="adName">${TITLES[x.id]}</h3><p class="st-tag">${x.name}</p><p class="ad-none">Press Play, or pick any track below.</p>`; }
    const x = byId(STAGES, cur.stage), m = music(), hot = on && m ? m.hot : cur.low, L = lineup(cur.stage, cur.sec, hot, cur.sec === 'boss' && cur.guest ? starFor(cur.guest) : null), wait = on && m ? m.waiting : '';
    const state = now() < tipTo ? 'Collect it to hear it in full' : !on ? 'Stopped' : opts.mute ? 'Everything is muted in Settings' : taste ? `Preview. ${Math.ceil(taste.left)} seconds left` : wait === 'roll' ? 'Drum roll...' : wait ? 'Changing on the next bar' : 'Now playing'; const names = PARTS.filter(k => cur.parts.includes(k)).map(k => `<span class="${k}">${pic(partPin(k, PLAYS[k]))}${k === 'drums' ? 'Drums' : TONE[L[k]]}</span>`).join('');
    status = [state, wait]; return `<h3 id="adName">${nameOf(cur)}</h3><p class="st-tag">${TITLES[x.id]} · ${x.name}${cur.guest ? ` · ${cur.sec === 'boss' ? 'Guest' : 'Waiting for the boss theme'}: ${byId(BOSSES, cur.guest).name}` : ''}</p><div class="ad-band" aria-label="Playing now">${names || '<span>Nobody</span>'}</div>`;
  }
  function rows() {
    const x = at(), s = save(); return TRACKS.map((t, i) => { const got = has(s, x.id, t.id), dark = hidden(s, x, t), key = `${x.id}:${t.id}`, live = on && cur?.stage === x.id && trackOf(cur) === t.id, fav = d().favs.includes(key), hint = t.need(x);
      return `<li class="${got ? 'got' : dark ? 'dark' : 'shut'}${live ? ' live' : ''}"><button data-track="${t.id}" ${dark ? 'disabled' : ''} aria-pressed="${live}"><i>${i + 1}</i><span><b>${dark ? '???' : t.name}</b><small>${got ? t.what : hint}</small></span>${got ? s.news.dump.includes(key) ? '<em class="new">New</em>' : '' : dark ? '' : '<em>Preview</em>'}</button>${got ? `<button data-heart="${key}" aria-pressed="${fav}" aria-label="${fav ? 'Remove' : 'Add'} ${t.name} ${fav ? 'from' : 'to'} favorites">${HEART}</button>` : ''}</li>`; }).join('');
  }
  function mixer() {
    const q = desk(), s = save(), team = guests(s), g = byId(BOSSES, ui.mine.guest), bits = ui.plain ? PARTS : ui.mine.parts, set = { ...q, ...setup() }, menu = d().menu, free = !lacks(s, set).length, held = d().mixes.some(m => sameMix(m, set));
    return `<div class="ad-desk">${DESK.map(([sec, n, icon]) => `<button data-sec="${sec}" aria-pressed="${on && cur.stage === q.stage && q.sec === sec}">${pic(icon)}<b>${n}</b></button>`).join('')}</div>
      <button class="rs-switch" role="switch" data-act="adLow" aria-checked="${q.low}"><span>Low health<small>${lacks(s, { ...q, low: true }).includes('low') ? 'A short preview until you collect The Close Call here' : 'Faster and darker, with a heartbeat'}</small></span><i></i></button>
      <div class="ad-two" role="group" aria-label="Which arrangement"><button data-act="adPlain" aria-pressed="${ui.plain}">Original</button><button data-act="adMine" aria-pressed="${!ui.plain}">My mix</button></div>
      <div class="ad-parts" role="group" aria-label="Parts of the band">${PARTS.map(k => `<button class="${k}" data-part="${k}" aria-pressed="${bits.includes(k)}">${partName(k)}</button>`).join('')}</div>
      <h4>Guest performer</h4><div class="ad-guest">${g && !ui.plain ? pic('foe:' + g.id) : pic('note')}<div><b>${g && !ui.plain ? g.name : 'House band'}</b><small>${g && !ui.plain ? habits(g.id).join('. ') + '. Guests play the boss theme' : team.length ? 'A boss you have beaten can lead the boss theme here' : 'Beat a boss and it will play for you'}</small></div><button data-act="adChoose" aria-expanded="${ui.choosing}" ${team.length ? '' : 'disabled'}>${ui.choosing ? 'Close' : 'Choose'}</button></div>
      ${ui.choosing ? `<div class="ad-cast"><button data-guest="" aria-pressed="${ui.plain || !g}">${pic('note')}<small>House band</small></button>${team.map(b => `<button data-guest="${b.id}" aria-pressed="${!ui.plain && g === b}">${pic('foe:' + b.id)}<small>${b.name}</small></button>`).join('')}</div>` : ''}
      <div class="ad-acts"><button data-act="adSave" ${free && !held && d().mixes.length < MAX_MIXES ? '' : 'disabled'}>${held ? 'Mix saved' : 'Save mix'}</button><button data-act="adMenu" ${free ? '' : 'disabled'} aria-pressed="${sameMix(menu, set)}">${sameMix(menu, set) ? 'Is the menu music' : 'Use as menu music'}</button>${menu ? '<button data-act="adUsual">Usual menu music</button>' : ''}</div>${free ? '' : '<p class="ad-none">Collect this arrangement to save it or use it in the menus.</p>'}${!opts.music ? '<p class="ad-none">Music is off in Settings, so it only plays in here.</p>' : ''}
      <button class="rs-switch" role="switch" data-act="adCalm" aria-checked="${opts.calm}"><span>Less movement<small>Nothing spins or bounces</small></span><i></i></button>`;
  }
  const controls = () => `<button class="go" data-act="adPlay" aria-label="${on ? 'Stop' : 'Play'}">${on ? STOP + ' Stop' : PLAY + ' Play'}</button><button data-act="adNext" aria-label="Next collected track" ${collected(save()).length ? '' : 'disabled'}>${NEXT}</button><button data-act="adShuffle" aria-label="Shuffle collected" aria-pressed="${ui.shuffle === 'all'}" ${collected(save()).length ? '' : 'disabled'}>${MIX}</button>`;
  /** An album: the turntable and its buttons on the left, its tracks or the mixing desk on the right. */
  const panel = () => `<div class="ad-in"><section class="ad-deck"><div class="st-view ad-view"><canvas id="adBox" role="img" aria-label="A toilet with a record spinning on the seat"></canvas><p id="adState" class="ad-state"></p></div><div id="adNow">${playing()}</div><p id="adSay" class="st-hid" role="status">${ui.say}</p><div class="ad-bar"><span id="adCtl">${controls()}</span><label class="ad-vol"><span>Volume</span><input type="range" id="adVol" min="0" max="100" step="5" value="${vol()}"></label></div></section><section class="ad-side">${tabs([['tracks', `Tracks, ${count(save(), at().id)} of ${TRACKS.length}`], ['desk', 'Mixing Desk']], ui.pane, TITLES[at().id])}<ul class="ad-tracks" id="adTracks" ${ui.pane === 'tracks' ? '' : 'hidden'}>${rows()}</ul><div id="adMixer" ${ui.pane === 'desk' ? '' : 'hidden'}>${mixer()}</div></section></div>`;
  /** What is on, at the bottom of every page but the album's own. */
  const strip = () => !cur || ui.sheet ? '' : `<div class="ad-strip"><button data-act="adOpen">${pic('vinyl')}<span><b id="adMini">${nameOf(cur)}</b><small>${byId(STAGES, cur.stage).name}</small></span></button><button data-act="adNext" aria-label="Next collected track" ${collected(save()).length ? '' : 'disabled'}>${NEXT}</button><button data-act="adPlay" class="go">${on ? STOP + ' Stop' : PLAY + ' Play'}</button></div>`;
  const html = () => layout(`<div class="ad-views" role="group" aria-label="Audio Dump">${VIEWS.map(([id, n]) => `<button data-aview="${id}" aria-pressed="${ui.view === id}">${n}</button>`).join('')}</div>${{ records, mine, board: sounds }[ui.view]()}`, panel, ui.sheet, 'adName') + `<div id="adStrip">${strip()}</div>`;
  function after() {
    queue = [...env.root().querySelectorAll('[data-sleeve]')]; for (const el of [...queue]) if (sleeves.has(keyOf(el))) draw(el); shown = stated = ''; marks(); $('#adVol')?.addEventListener('input', e => { d().vol = +e.target.value; keep(); const s = env.sound(); if (on && s) { s.player = vol() / 100; s.apply(); } });
    $('#adBoardVol')?.addEventListener('input', e => { ui.boardVol = +e.target.value; dish?.master.gain.setTargetAtTime(ui.boardVol / 100, dish.ctx.currentTime, .02); });
  }
  const keyOf = el => el.dataset.sleeve + (gold(save(), el.dataset.sleeve) ? '+' : '');
  function draw(el) { const k = keyOf(el); let s = sleeves.get(k); if (!s) { s = document.createElement('canvas'); s.width = s.height = 264; sleeve(s, el.dataset.sleeve, k.endsWith('+')); sleeves.set(k, s); } el.getContext('2d').drawImage(s, 0, 0); queue.splice(queue.indexOf(el), 1); }
  const marks = () => env.root().querySelectorAll('.ad-card').forEach(c => { c.classList.toggle('on', c.dataset.card === at().id); c.classList.toggle('turning', on && c.dataset.card === cur?.stage); c.firstElementChild.setAttribute('aria-pressed', c.dataset.card === at().id); });
  /** Replaces the parts that changed, and keeps the focus where it was. */
  function paint() {
    const f = document.activeElement, sel = f && env.root().contains(f) ? ['act', 'track', 'sec', 'part', 'guest', 'heart'].filter(k => f.dataset[k] !== undefined).map(k => `[data-${k}="${f.dataset[k]}"]`)[0] : '', in_ = f?.closest?.('#adCtl,#adTracks,#adMixer,#adStrip');
    if ($('#adNow')) { $('#adNow').innerHTML = shown = playing(); $('#adCtl').innerHTML = controls(); $('#adTracks').innerHTML = rows(); $('#adMixer').innerHTML = mixer(); $('[data-pane=tracks]').textContent = `Tracks, ${count(save(), at().id)} of ${TRACKS.length}`; } if ($('#adStrip')) $('#adStrip').innerHTML = strip();
    for (const b of env.root().querySelectorAll('.ad-sum [data-act=adShuffle]')) b.setAttribute('aria-pressed', ui.shuffle === 'all'); marks(); if (sel && in_) env.$('#' + in_.id)?.querySelector(sel)?.focus({ preventScroll: true });
  }
  function sheet(open) { paged(env, ui, open); if (open) $('#adCtl .go')?.focus({ preventScroll: true }); else env.root().querySelector(`[data-rec="${at().id}"]`)?.focus({ preventScroll: true }); }

  function frame(t, dt) {
    const sec = t / 1000, m = music(), s = env.sound(), calm = env.calm(); if (queue.length) { const b = $('.rs-scroll').getBoundingClientRect(), el = queue.find(e => { const r = e.getBoundingClientRect(); return r.bottom > b.top - 200 && r.top < b.bottom + 300; }); if (el) draw(el); }
    if (busyRow && now() > busyTo) lit('');
    if (on && m && s?.ctx) { const c = s.ctx.currentTime; for (const k of PARTS) pulse[k] = Math.max(0, (pulse[k] || 0) - dt * 3.200); while (m.log?.length && m.log[0].t <= c) { const e = m.log.shift(); if (e.k === 'beat') beat = e.v; else pulse[e.k] = Math.max(pulse[e.k] || 0, e.v); }
      const sounding = s.ctx.state === 'running' && !document.hidden; if (sounding) played += dt;
      if (taste && sounding && !m.waiting) { taste.left -= dt; if (taste.left <= 0) { const { back, need } = taste, x = byId(STAGES, cur.stage); taste = null; if (back) { cur = back; perform(m, cur); } else { on = false; m.stop(); m.log = null; } ui.shuffle = ''; tipTo = now() + 5; paint(); say(`That was a taste. ${need.map(id => track(id).need(x)).join('. ')} to keep it`); note(); } }
      if (ui.shuffle && played > SONG) skip();
    } else for (const k of PARTS) pulse[k] = 0;
    const now_ = playing(); if (now_ !== shown && $('#adNow')) { shown = now_; $('#adNow').innerHTML = now_; note(); } if (stated !== status.join('|') && $('#adState')) { stated = status.join('|'); const q = $('#adState'); q.textContent = status[0]; q.classList.toggle('wait', !!status[1]); }
    const el = $('#adBox'); if (!el) return; fit(el, 1.75); spin += ((on ? 1 : 0) - spin) * Math.min(1, dt * 4); if (!calm) turn += dt * 3.4 * spin; const who = !ui.plain && ui.mine.guest || cur?.guest, g = byId(BOSSES, who), u = calm ? 1 : Math.min(1, (now() - came) / .7);
    if (g) bossPreview(stand, g, calm ? 1 : sec, { calm, act: calm ? '' : u < 1 ? 'walk' : now() - came < 2.6 ? 'taunt' : on && cur?.sec === 'boss' ? 'walk' : '' });
    const id = on || cur?.stage === at().id ? cur.stage : at().id; jukebox(el, { id, was, playing: on, turn, pulse, beat, beats: TUNES[id].beats || 4, golds: golds(save()), calm, swap: swapAt && now() - swapAt < .7 ? (now() - swapAt) / .7 : 1, guest: g ? stand : null, come: u, parts: cur?.parts || PARTS, taste: taste ? taste.left / TASTE : undefined });
  }
  function note() { if (ui.note && $('#adNow') && ui.note.startsWith('That was')) $('#adNow').insertAdjacentHTML('beforeend', `<p class="ad-need">${pic('lock')} ${ui.note}</p>`); }
  const tune = change => { ui.plain = false; change(); if (on && cur.stage === at().id) { if (ui.mine.guest !== cur.guest && ui.mine.guest) came = now(); const next = { ...cur, ...setup() }; cur = next; perform(music(), cur); } paint(); };
  const seen = id => { const l = save().news.dump, n = l.length; save().news.dump = l.filter(k => !k.startsWith(id + ':')); if (save().news.dump.length !== n) { keep(); env.badges(); env.root().querySelector(`[data-card="${id}"] .nw`)?.remove(); } };
  function pick(id) { ui.at = id; ui.choosing = false; ui.pane = 'tracks'; env.fx('swish', .5); sheet(true); seen(id); }
  function click(q, el) {
    if (q.aview) { ui.view = q.aview; ui.bin = null; hush(); env.redraw(); $('.rs-scroll').scrollTop = 0; env.root().querySelector(`[data-aview=${q.aview}]`)?.focus({ preventScroll: true }); return true; } if (q.rec) { pick(q.rec); return true; }
    if (q.track) { const t = track(q.track), next = { stage: at().id, sec: t.sec, low: !!t.low, ...setup() }; if (on && sameMix(cur, next)) stop(); else put(next); return true; }
    if (q.sec) { put({ ...desk(), sec: q.sec, ...setup() }); return true; } if (q.part) { tune(() => { const l = ui.mine.parts; ui.mine.parts = PARTS.filter(k => k === q.part ? !l.includes(k) : l.includes(k)); }); return true; }
    if (q.guest !== undefined) { ui.mine.guest = q.guest; ui.plain = !q.guest && ui.mine.parts.length === PARTS.length; if (q.guest) came = now(); const next = { ...desk(), ...setup() }; if (q.guest) next.sec = 'boss'; if (q.guest || on) put(next); else paint(); if (q.guest) say(`${byId(BOSSES, q.guest).name} joins. ${habits(q.guest).join('. ')}`); return true; }
    if (q.heart) { const f = d().favs, i = f.indexOf(q.heart); if (i < 0) f.push(q.heart); else f.splice(i, 1); keep(); env.fx('swish', .4); if (ui.view === 'mine') again(); else paint(); return true; }
    if (q.play) { ui.at = q.play.split(':')[0]; ui.plain = true; put(byKey(q.play)); return true; } if (q.mix !== undefined) { const m = d().mixes[+q.mix]; ui.at = m.stage; ui.plain = plainMix(m); ui.mine = { guest: m.guest, parts: [...m.parts] }; put({ ...m }); return true; }
    if (q.bin !== undefined) { if (ui.bin === +q.bin) { d().mixes.splice(+q.bin, 1); ui.bin = null; keep(); } else ui.bin = +q.bin; again(`[data-bin="${q.bin}"]`); return true; }
    if (q.pane) { ui.pane = q.pane; env.fx('swish', .4); env.root().querySelectorAll('[data-pane]').forEach(b => b.setAttribute('aria-selected', b === el)); $('#adTracks').hidden = q.pane !== 'tracks'; $('#adMixer').hidden = q.pane !== 'desk'; return true; }
    if (q.kind) { ui.kind = q.kind; hush(); again(); return true; } if (q.hit) { hit(q.hit); return true; }
    const own = { adPlay() { if (on) stop(); else put(cur && cur.stage === at().id && !lacks(save(), cur).length ? cur : { stage: at().id, sec: 'calm', low: false, ...setup() }); if (ui.view !== 'records') paint(); }, adNext() { skip(); }, adShuffle() { ui.shuffle = ui.shuffle === 'all' ? '' : 'all'; if (ui.shuffle) { order = []; skip(); } else paint(); }, adFavs() { ui.shuffle = ui.shuffle === 'favs' ? '' : 'favs'; if (ui.shuffle) { order = []; if (list().length) skip(); } else paint(); el.isConnected && el.setAttribute('aria-pressed', ui.shuffle === 'favs'); },
      adLow() { const q_ = desk(); put({ ...q_, ...setup(), low: !q_.low }); }, adPlain() { ui.plain = true; if (on && cur.stage === at().id) { cur = { ...cur, ...setup() }; perform(music(), cur); } paint(); }, adMine() { tune(() => {}); }, adChoose() { ui.choosing = !ui.choosing; paint(); },
      adSave() { const m = { ...desk(), ...setup() }; if (d().mixes.length < MAX_MIXES && !d().mixes.some(o => sameMix(o, m))) d().mixes.push(m); keep(); env.fx('stamp', .7); if (ui.view === 'mine') again(); else paint(); say('Mix saved in My Music'); }, adMenu() { d().menu = { ...desk(), ...setup() }; keep(); env.fx('stamp', .7); paint(); say('This is the menu music now'); }, adUsual() { d().menu = null; keep(); paint(); say('The usual menu music is back'); },
      adCalm() { setOpt('calm', !opts.calm); paint(); }, adOpen() { ui.at = cur.stage; sheet(true); }, adQuiet() { hush(); }, unsheet() { sheet(false); } }[q.act]; own?.(); return !!own;
  }
  function again(focus) { const y = $('.rs-scroll')?.scrollTop || 0; env.redraw(); $('.rs-scroll').scrollTop = y; if (focus) env.root().querySelector(focus)?.focus({ preventScroll: true }); }
  return { ui, html, after, frame, click, quit, refresh() {}, get busy() { return on || !!music()?.force; }, playing: () => on ? cur : null, close() { if (ui.sheet) { sheet(false); return true; } if (ui.choosing) { ui.choosing = false; paint(); return true; } return false; }, open(id) { ui.view = 'records'; ui.at = byId(STAGES, id) ? id : ''; ui.sheet = !!ui.at; ui.pane = 'tracks'; if (ui.at) seenSoon(id); }, visit() { ui.sheet = false; ui.choosing = false; ui.bin = null; }, at: () => ui.at ? { id: ui.at } : null };
  function seenSoon(id) { setTimeout(() => seen(id), 0); }
}
