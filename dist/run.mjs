// Butt Survivors screens and input. Rules live in run-sim.mjs, drawing in run-view.mjs.
import { BUTTS, WEAPONS, PASSIVES, DEALS, BOOSTS, AILMENTS, ENEMIES, BOSSES, STAGES, PERMS, MAX_HEAT, SLOTS, describe, heatMods, byId } from './run-data.mjs';
import { Run, xpNeeded } from './run-sim.mjs';
import { RunView, portrait, foePortrait } from './run-view.mjs';

const KEY = 'butt-survivors-v1';
let save = { coins: 0, butts: [], perms: {}, best: 0, kills: 0, runs: 0, wins: 0, butt: 'classic', stage: 'lab', heat: 0 };
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && typeof x === 'object') save = { ...save, ...x, perms: { ...x.perms }, butts: Array.isArray(x.butts) ? x.butts : [] }; } catch {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const owned = b => !b.cost || save.butts.includes(b.id);
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const price = p => Math.round(p.cost * (1 + (save.perms[p.id] || 0) * .8));
export const runRecord = () => save.runs ? `Best run ${clock(save.best)} · ${save.wins} ${save.wins === 1 ? 'win' : 'wins'} · ${save.coins} coins` : 'No survival runs yet.';

let root, view, run, sound, onExit, open = false, screen = '', tab = 'butts', last = 0, hud = 0, readyAt = 0, bannerUntil = 0, dashQueued = false, padWas = [], banked = false;
const keys = new Set(), stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, heard = {};
const $ = s => root.querySelector(s);
const chips = list => list.map(m => `<span class="${m.good ? 'up' : 'down'}">${m.text}</span>`).join('');
const effectLines = def => def.text ? [{ text: def.text, good: BOOSTS.includes(def) }] : describe(def.mods);
function play(kind, force = 1, gap = 90) { const now = performance.now(); if (now - (heard[kind] || 0) < gap) return; heard[kind] = now; sound?.effect(kind, force); }

// ---- What an option says on its card --------------------------------------
const UP = { dmg: v => `+${v} damage`, n: v => `+${v} projectile${v > 1 ? 's' : ''}`, cd: v => `${v.toFixed(2)}s cooldown`, area: v => `+${Math.round(v * 100)}% size`, pierce: v => `+${v} pierce` };
function card(o) {
  if (o.kind === 'weapon') {
    const w = byId(WEAPONS, o.id), mate = byId(PASSIVES, w.with);
    return { icon: w.icon, name: w.name, tag: o.level === 1 ? 'New weapon' : `Level ${o.level}`, text: o.level === 1 ? w.text : '', lines: o.level > 1 ? Object.entries(w.up[o.level - 2]).map(([k, v]) => ({ text: UP[k](v), good: true })) : [], hint: `Evolves with ${mate.icon} ${mate.name}` };
  }
  if (o.kind === 'evo') { const w = byId(WEAPONS, o.id); return { icon: w.evo.icon, name: w.evo.name, tag: 'Evolution!', text: w.evo.text, lines: [], evo: true }; }
  if (o.kind === 'passive') { const p = byId(PASSIVES, o.id), mate = WEAPONS.find(w => w.with === p.id && run.weapons.some(x => x.id === w.id && !x.evo)); return { icon: p.icon, name: p.name, tag: o.level === 1 ? 'New item' : `Level ${o.level}`, lines: describe(p.mods), hint: mate ? `Evolves ${mate.icon} ${mate.name}` : '' }; }
  if (o.kind === 'deal') { const d = byId(DEALS, o.id); return { icon: d.icon, name: d.name, tag: 'Lasts all run', lines: describe(d.mods) }; }
  if (o.kind === 'heal') return { icon: '🌯', name: 'Suspicious Burrito', tag: 'Snack', lines: [{ text: 'Heal 40 health', good: true }] };
  return { icon: '🪙', name: 'Pocket Change', tag: 'Coins', lines: [{ text: 'A few extra coins', good: true }] };
}
const cardHtml = (o, i) => { const k = card(o); return `<button class="rs-card ${o.kind}" data-pick="${i}"><i>${k.icon}</i><div><small>${k.tag}</small><b>${k.name}</b>${k.text ? `<p>${k.text}</p>` : ''}<div class="rs-chips">${chips(k.lines)}</div>${k.hint ? `<em>${k.hint}</em>` : ''}</div></button>`; };

// ---- Screens ---------------------------------------------------------------
function show(name, html, wide = false) { screen = name; readyAt = performance.now() + 280; const p = $('#rsPanel'); p.hidden = false; p.className = name + (wide ? ' wide' : ''); $('#rsBody').innerHTML = html; $('#rsBody').scrollTop = 0; p.focus({ preventScroll: true }); stick.id = null; stick.x = stick.y = 0; keys.clear(); $('#rsStick').hidden = true; }
function hide() { screen = ''; $('#rsPanel').hidden = true; last = 0; }

function lobby() {
  const b = byId(BUTTS, save.butt) || BUTTS[0], has = owned(b), w = byId(WEAPONS, b.weapon);
  const tabs = [['butts', 'Butts'], ['shop', 'Upgrades'], ['book', 'Encyclopedia']].map(([id, n]) => `<button data-tab="${id}" aria-pressed="${tab === id}">${n}</button>`).join('');
  let body = '';
  if (tab === 'butts') body = `<div class="rs-hero"><canvas id="rsHero" width="320" height="320"></canvas><div><h3>${b.name}</h3><p>${b.text}</p><div class="rs-chips">${chips(describe(b.mods))}</div><p class="rs-start">${w.icon} Starts with <b>${w.name}</b></p></div></div>
    <div class="rs-butts">${BUTTS.map(x => `<button data-butt="${x.id}" aria-pressed="${x === b}" class="${owned(x) ? '' : 'locked'}"><canvas width="160" height="160"></canvas><span>${x.name}</span>${owned(x) ? '' : `<small>🪙 ${x.cost}</small>`}</button>`).join('')}</div>
    <h4>Where</h4><div class="rs-stages">${STAGES.map(s => `<button data-stage="${s.id}" aria-pressed="${save.stage === s.id}"><b>${s.icon} ${s.name}</b><small>${s.text}</small></button>`).join('')}</div>
    <div class="rs-heat"><div><h4>Stink level ${save.heat}</h4><div class="rs-chips">${save.heat ? chips(describe(heatMods(save.heat))) : '<span>Normal difficulty</span>'}</div></div><button data-heat="-1" aria-label="Lower stink level" ${save.heat ? '' : 'disabled'}>−</button><button data-heat="1" aria-label="Raise stink level" ${save.heat < MAX_HEAT ? '' : 'disabled'}>+</button></div>`;
  if (tab === 'shop') body = `<p>Permanent upgrades. They apply to every run and every butt.</p><div class="rs-shop">${PERMS.map(p => { const n = save.perms[p.id] || 0, full = n >= p.max; return `<button data-perm="${p.id}" ${full || save.coins < price(p) ? 'disabled' : ''}><i>${p.icon}</i><div><b>${p.name}</b><small>${p.text || describe(p.mods).map(m => m.text).join(', ')}</small><span class="rs-pips">${'●'.repeat(n)}${'○'.repeat(p.max - n)}</span></div><strong>${full ? 'Max' : '🪙 ' + price(p)}</strong></button>`; }).join('')}</div>`;
  if (tab === 'book') body = book();
  show('lobby', `<div class="rs-top"><h2>Butt Survivors</h2><span class="rs-coins">🪙 ${save.coins}</span><button data-act="exit">Sandbox</button></div><div class="rs-tabs">${tabs}</div><div class="rs-scroll">${body}</div><div class="rs-foot">${has ? '<button class="go" data-act="start">Start run</button>' : `<button class="go" data-act="unlock" ${save.coins < b.cost ? 'disabled' : ''}>Unlock ${b.name} · 🪙 ${b.cost}</button>`}<small>${runRecord()}</small></div>`, true);
  if (tab === 'butts') { portrait($('#rsHero'), b, !has); root.querySelectorAll('[data-butt]').forEach((el, i) => portrait(el.querySelector('canvas'), BUTTS[i], !owned(BUTTS[i]))); }
  if (tab === 'book') root.querySelectorAll('[data-foe]').forEach(el => foePortrait(el, byId([...ENEMIES, ...BOSSES], el.dataset.foe)));
}
function book() {
  const row = (icon, name, text) => `<li><i>${icon}</i><div><b>${name}</b>${text}</div></li>`, wrap = d => `<div class="rs-chips">${chips(effectLines(d))}</div>`;
  const part = (title, items) => `<details><summary>${title} <small>${items.length}</small></summary><ul class="rs-book">${items.join('')}</ul></details>`;
  const foe = f => `<li><canvas data-foe="${f.id}" width="120" height="120"></canvas><div><b>${f.name}</b><p>${f.at ? `Arrives at ${clock(f.at)}` : f.from ? `From ${clock(f.from * 60)}` : 'From the start'}${f.ail ? `, causes ${byId(AILMENTS, f.ail).icon} ${byId(AILMENTS, f.ail).name}` : ''}</p></div></li>`;
  return `<p>Move to dodge; weapons fire by themselves. Collect gems to level up. You can carry ${SLOTS} weapons and ${SLOTS} items. A level 8 weapon plus its matching item evolves in the next 🎁. Survive to 12:00 and beat the Porcelain God to win.</p>`
    + part('Weapons and evolutions', WEAPONS.map(w => row(w.icon, w.name, `<p>${w.text}</p><p>+ ${byId(PASSIVES, w.with).icon} ${byId(PASSIVES, w.with).name} = ${w.evo.icon} <b>${w.evo.name}</b>: ${w.evo.text}</p>`)))
    + part('Items', PASSIVES.map(p => row(p.icon, p.name, wrap(p)))) + part('Dubious deals', DEALS.map(p => row(p.icon, p.name, wrap(p))))
    + part('Timed buffs', BOOSTS.map(p => row(p.icon, p.name, wrap(p)))) + part('Timed debuffs', AILMENTS.map(p => row(p.icon, p.name, wrap(p))))
    + part('Enemies', ENEMIES.map(foe)) + part('Bosses', BOSSES.map(foe));
}
function loadout() {
  const dealt = Object.values(run.dealt).reduce((a, b) => a + b, 0) || 1;
  return `<ul class="rs-book">${run.weapons.map(w => { const d = byId(WEAPONS, w.id), k = w.evo ? d.evo : d, share = Math.round((run.dealt[w.id] || 0) / dealt * 100); return `<li><i>${k.icon}</i><div><b>${k.name}</b> <small>${w.evo ? 'Evolved' : 'Level ' + w.level}</small><div class="rs-share"><u style="width:${share}%"></u></div><small>${share}% of damage</small></div></li>`; }).join('')}</ul>${run.passives.length ? `<p class="rs-icons">${run.passives.map(p => `<span title="${byId(PASSIVES, p.id).name}">${byId(PASSIVES, p.id).icon}${p.level}</span>`).join('')}</p>` : ''}${run.deals.length ? `<p>Deals: ${run.deals.map(id => byId(DEALS, id).icon + ' ' + byId(DEALS, id).name).join(', ')}</p>` : ''}`;
}
function pause() { if (!run || run.over || screen) return; show('pause', `<h2>Paused</h2><p>${clock(run.t)} · level ${run.level} · ${run.kills} kills</p>${loadout()}<div class="rs-row"><button class="go" data-act="resume">Resume</button><button data-act="shake">Shake: ${view.shakeOn ? 'on' : 'off'}</button><button data-act="quit">End run</button></div>`); }
function pendingScreen() {
  const p = run.pending;
  if (p.type === 'level') { show('level', `<h2>Level ${run.level}</h2><div class="rs-cards">${p.options.map(cardHtml).join('')}</div><div class="rs-row"><button data-act="reroll" ${run.rerolls ? '' : 'disabled'}>🎲 Reroll ${run.rerolls}</button><button data-act="banish" ${run.banishes ? '' : 'disabled'}>🚫 Banish ${run.banishes}</button><button data-act="skip">Skip, +🪙</button></div>`); }
  if (p.type === 'deal') show('deal', `<h2>The suspicious stall</h2><p>A voice offers you something. There is always a catch.</p><div class="rs-cards">${p.options.map(cardHtml).join('')}</div><div class="rs-row"><button data-act="skip">Back away slowly</button></div>`);
  if (p.type === 'chest') { play('win', .8); show('chest', `<h2>${p.results.length > 1 ? 'Jackpot!' : 'Something in the box'}</h2><div class="rs-cards">${p.results.map(o => { const k = card(o); return `<div class="rs-card ${k.evo ? 'evo' : ''}"><i>${k.icon}</i><div><small>${k.tag}</small><b>${k.name}</b>${k.text ? `<p>${k.text}</p>` : ''}<div class="rs-chips">${chips(k.lines)}</div></div></div>`; }).join('')}</div><div class="rs-row"><button class="go" data-act="take">Take it</button></div>`); }
  if (p.type === 'win') { play('win'); show('win', `<h2>The Porcelain God has fallen</h2><p>${clock(run.t)}, ${run.kills} kills. You may retire with dignity, or keep going until something finally gets you.</p>${loadout()}<div class="rs-row"><button class="go" data-act="quit">Claim victory</button><button data-act="endless">Keep going</button></div>`); }
}
function bank() { if (banked) return 0; banked = true; const n = run.payout(); save.coins += n; save.best = Math.max(save.best, Math.floor(run.t)); save.kills += run.kills; save.runs++; if (run.won) save.wins++; persist(); return n; }
function finish() { const n = bank(); show('over', `<h2>${run.won ? 'Flushed with success' : 'Wiped out'}</h2><p class="rs-big">${clock(run.t)}</p><p>Level ${run.level} · ${run.kills} kills · <b>+🪙 ${n}</b></p>${loadout()}<div class="rs-row"><button class="go" data-act="start">Run again</button><button data-act="lobby">Butts and upgrades</button></div>`); }

function start() { run = new Run({ butt: save.butt, stage: save.stage, heat: save.heat, perms: save.perms }); banked = false; run.viewR = view.size(); view.reset(); hide(); $('#rsHud').hidden = false; banner('Survive.'); drawHud(); }
function banner(text, ms = 2200) { const b = $('#rsBanner'); b.textContent = text; b.hidden = false; bannerUntil = performance.now() + ms; }

let banishing = false;
function click(e) {
  const el = e.target.closest('button'); if (!el || !root.contains(el)) return; const d = el.dataset;
  // Ignore the tail end of frantic tapping when a panel pops up mid-fight.
  if (performance.now() < readyAt && ['level', 'deal', 'chest', 'win', 'over'].includes(screen)) return;
  sound?.unlock();
  if (d.pick !== undefined) { if (banishing) { banishing = false; run.banish(+d.pick); pendingScreen(); return; } run.choose(+d.pick); play('boing', .5); hide(); return; }
  if (d.tab) { tab = d.tab; lobby(); return; }
  if (d.butt || d.stage || d.heat) { const y = $('.rs-scroll').scrollTop; if (d.butt) save.butt = d.butt; if (d.stage) save.stage = d.stage; if (d.heat) save.heat = Math.max(0, Math.min(MAX_HEAT, save.heat + +d.heat)); persist(); lobby(); $('.rs-scroll').scrollTop = d.butt ? 0 : y; return; }
  if (d.perm) { const p = byId(PERMS, d.perm), c = price(p); if (save.coins >= c && (save.perms[p.id] || 0) < p.max) { save.coins -= c; save.perms[p.id] = (save.perms[p.id] || 0) + 1; persist(); play('win', .5); const y = $('.rs-scroll').scrollTop; lobby(); $('.rs-scroll').scrollTop = y; } return; }
  const act = { start, exit, lobby() { run = null; $('#rsHud').hidden = true; lobby(); }, pause, resume: hide, quit: () => finish(),
    unlock() { const b = byId(BUTTS, save.butt); if (save.coins < b.cost || owned(b)) return; save.coins -= b.cost; save.butts.push(b.id); persist(); play('win'); lobby(); },
    reroll() { run.reroll(); pendingScreen(); }, banish() { banishing = !banishing; $('#rsPanel').classList.toggle('banishing', banishing); el.textContent = banishing ? 'Pick one to remove' : `🚫 Banish ${run.banishes}`; },
    skip() { banishing = false; run.skip(); hide(); }, take() { run.close(); hide(); }, endless() { run.continueEndless(); hide(); }, shake() { view.shakeOn = !view.shakeOn; el.textContent = `Shake: ${view.shakeOn ? 'on' : 'off'}`; } }[d.act];
  act?.();
}

// ---- Frame -----------------------------------------------------------------
function drawHud() {
  const p = run.p, s = run.s; $('#rsXp').style.width = Math.min(100, run.xp / xpNeeded(run.level) * 100) + '%';
  $('#rsLevel').textContent = 'Lv ' + run.level; $('#rsClock').textContent = clock(run.t); $('#rsKills').textContent = `💀 ${run.kills}  🪙 ${Math.floor(run.coins)}`;
  $('#rsHp').textContent = `${Math.ceil(p.hp)} / ${Math.round(s.hp)}`; $('#rsHpBar').style.width = p.hp / s.hp * 100 + '%';
  const slots = run.weapons.map(w => { const d = byId(WEAPONS, w.id); return `<span class="${w.evo ? 'evo' : ''}">${w.evo ? d.evo.icon : d.icon}<b>${w.evo ? '★' : w.level}</b></span>`; }).join('') + '<br>' + run.passives.map(x => `<span>${byId(PASSIVES, x.id).icon}<b>${x.level}</b></span>`).join('');
  const el = $('#rsSlots'); if (el.dataset.v !== slots) { el.dataset.v = slots; el.innerHTML = slots; }
  $('#rsFx').innerHTML = run.effects.map(e => `<span class="${e.bad ? 'bad' : ''}">${e.def.icon} ${e.def.name} ${Math.ceil(e.left)}</span>`).join('');
  const boss = run.enemies.find(e => e.boss); $('#rsBoss').hidden = !boss; if (boss) { $('#rsBoss b').textContent = boss.def.name; $('#rsBoss i').style.width = Math.max(0, boss.hp / boss.max * 100) + '%'; }
  const dash = $('#rsDash'); dash.style.setProperty('--cd', p.dashCd / (2.6 * s.dash)); dash.classList.toggle('off', p.dashCd > 0 || run.has('nodash'));
}
function input() {
  let x = stick.x, y = stick.y; const on = (...k) => k.some(c => keys.has(c));
  if (on('KeyA', 'ArrowLeft')) x--; if (on('KeyD', 'ArrowRight')) x++; if (on('KeyW', 'ArrowUp')) y--; if (on('KeyS', 'ArrowDown')) y++;
  const pad = navigator.getGamepads?.()?.find(Boolean); if (pad) { if (Math.hypot(pad.axes[0], pad.axes[1]) > .22) { x = pad.axes[0]; y = pad.axes[1]; } }
  const dash = dashQueued; dashQueued = false; return { x, y, dash };
}
function gamepad() {
  const pad = navigator.getGamepads?.()?.find(Boolean); if (!pad) return; const hit = i => pad.buttons[i]?.pressed && !padWas[i];
  if (hit(0)) { if (!screen) dashQueued = true; else { const el = root.querySelector('.rs-focus') || $('#rsPanel .go') || $('#rsPanel [data-pick]'); el?.click(); } }
  if (hit(9)) screen === 'pause' ? hide() : pause();
  if (screen && (hit(12) || hit(13) || hit(14) || hit(15))) { const all = [...$('#rsPanel').querySelectorAll('button:not(:disabled)')], now = all.findIndex(b => b.classList.contains('rs-focus')), next = all[(now + (hit(13) || hit(15) ? 1 : -1) + all.length) % all.length]; all[now]?.classList.remove('rs-focus'); next?.classList.add('rs-focus'); next?.scrollIntoView({ block: 'nearest' }); }
  padWas = pad.buttons.map(b => b.pressed);
}
function events() {
  for (const e of run.events) {
    view.event(e, run);
    if (e.e === 'kill') play('wet', .22, 130); if (e.e === 'ouch') play('slap', .8); if (e.e === 'level') play('win', .5, 400); if (e.e === 'dash') play('wet', .8); if (e.e === 'clap') play('slap', .5, 300);
    if (e.e === 'take' && e.kind === 'gem') play('boing', .12, 110); if (e.e === 'take' && e.kind !== 'gem') play('boing', .6);
    if (e.e === 'boss') { banner(`${e.name} has arrived`, 3500); play('impact', 1); } if (e.e === 'bossdown') banner(`${e.name} defeated`, 3000); if (e.e === 'banner') banner(e.text);
    if (e.e === 'boost') banner(`${e.def.icon} ${e.def.name}: ${effectLines(e.def).map(m => m.text).join(', ')}`); if (e.e === 'ail') banner(`${e.def.icon} ${e.def.name}: ${effectLines(e.def).map(m => m.text).join(', ')}`); if (e.e === 'revive') banner('Back from the bowl!', 2600);
  }
  run.events.length = 0;
}
function frame(now) {
  if (!open) return; requestAnimationFrame(frame); gamepad(); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (!run) return;
  if (!screen) {
    const move = input(); let left = dt; while (left > 1e-4 && !run.pending && !run.over) { const step = Math.min(1 / 60, left); run.update(step, move); move.dash = false; left -= step; }
    events(); hud += dt; if (hud > .1) { hud = 0; drawHud(); }
    if (run.over) { drawHud(); play('impact'); finish(); } else if (run.pending) { drawHud(); banishing = false; pendingScreen(); }
  }
  if (now > bannerUntil) $('#rsBanner').hidden = true;
  if (screen !== 'lobby') view.draw(run, screen ? 0 : dt);
}

// ---- Setup -----------------------------------------------------------------
function build() {
  root = document.createElement('section'); root.id = 'run'; root.setAttribute('aria-label', 'Butt Survivors');
  root.innerHTML = `<canvas id="rsCanvas"></canvas><div id="rsHud" hidden><div class="rs-xp"><i id="rsXp"></i></div><div class="rs-bar"><b id="rsLevel"></b><div class="rs-hp"><i id="rsHpBar"></i><span id="rsHp"></span></div><strong id="rsClock"></strong><span id="rsKills"></span><button data-act="pause" aria-label="Pause">❚❚</button></div><div id="rsSlots"></div><div id="rsFx"></div><div id="rsBoss" hidden><b></b><div><i></i></div></div><button id="rsDash" aria-label="Fart dash">💨<span>Dash</span></button></div><div id="rsStick" hidden><i></i></div><div id="rsBanner" role="status" hidden></div><div id="rsPanel" tabindex="-1" hidden><div id="rsBody"></div></div>`;
  document.body.append(root); view = new RunView($('#rsCanvas')); root.addEventListener('click', click);
  new ResizeObserver(() => { if (!open) return; const r = view.size(); if (run) run.viewR = r; }).observe(root);
  const cv = $('#rsCanvas'), pad = $('#rsStick');
  cv.addEventListener('pointerdown', e => { if (screen || stick.id !== null) return; stick.id = e.pointerId; cv.setPointerCapture(e.pointerId); const r = root.getBoundingClientRect(); stick.ox = e.clientX; stick.oy = e.clientY; pad.hidden = false; pad.style.left = e.clientX - r.left + 'px'; pad.style.top = e.clientY - r.top + 'px'; pad.firstChild.style.transform = ''; e.preventDefault(); });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; const dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, l = Math.hypot(dx, dy), k = Math.min(1, l / 46); stick.x = l > 6 ? dx / l * k : 0; stick.y = l > 6 ? dy / l * k : 0; pad.firstChild.style.transform = `translate(${stick.x * 46}px,${stick.y * 46}px)`; });
  const end = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; pad.hidden = true; };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, end);
  $('#rsDash').addEventListener('pointerdown', e => { if (!screen) dashQueued = true; e.preventDefault(); });
  // Capture phase: the sandbox underneath must not hear the keyboard during a run.
  addEventListener('keydown', e => {
    if (!open) return; e.stopImmediatePropagation(); if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!screen) { if (e.code === 'Space' || e.code === 'ShiftLeft') { if (!e.repeat) dashQueued = true; } else if (e.code === 'Escape' || e.code === 'KeyP') pause(); else keys.add(e.code); if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); return; }
    if (/^[1-4]$/.test(e.key)) root.querySelector(`button[data-pick="${e.key - 1}"]`)?.click();
    else if ((e.code === 'Escape' || e.code === 'KeyP') && screen === 'pause' && !e.repeat) hide();
  }, true);
  addEventListener('keyup', e => { keys.delete(e.code); if (open) e.stopImmediatePropagation(); }, true);
  addEventListener('blur', () => { keys.clear(); if (open) pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && open) pause(); });
  addEventListener('pagehide', () => { if (open && run && !run.over && run.t > 20) bank(); });
}
function exit() { open = false; run = null; root.hidden = true; onExit?.(); }
export function openRun(opts) { sound = opts.sound; onExit = opts.onExit; if (!root) build(); open = true; root.hidden = false; run = null; $('#rsHud').hidden = true; $('#rsBanner').hidden = true; view.size(); tab = 'butts'; lobby(); last = 0; requestAnimationFrame(frame); }
