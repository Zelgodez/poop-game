// The home screen: the whole window is the stage you picked, with your butt standing in it. One short list of things to do, a
// plate that says what you are about to play, and your coins. The rest of the collection is one step away, under More.
import { scene } from './run-scenes.mjs';
import { dyed, STUDIO } from './run-view.mjs';
import { tintOf } from './run-classes.mjs';
import { fit } from './run-parts.mjs';
import { mark } from './run-marks.mjs';
import { MODE } from './run-shell.mjs';
import { dust } from './run-rooms.mjs';
import { lin, soft, beams, fill, poly, grain, shade } from './run-paint.mjs';
import { listed } from './run-goals.mjs';
import { EVERY } from './run-crapendium.mjs';
import { met } from './run-bossfile.mjs';

/** A patch of daylight under your butt, in the floor of the stage. */
export const light = c => { const b = c.createRadialGradient(238, 200, 8, 238, 200, 74); b.addColorStop(0, '#fff4cf8c'); b.addColorStop(1, '#fff4cf00'); c.fillStyle = b; c.fillRect(160, 120, 156, 150); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#fff0bda8'); g.addColorStop(.55, '#ffe39a66'); g.addColorStop(1, '#ffe39a00'); c.save(); c.translate(238, 251); c.scale(92, 20); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); c.save(); c.translate(238, 253); c.scale(42, 7.500); const s = c.createRadialGradient(0, 0, 0, 0, 0, 1); s.addColorStop(0, '#10202a99'); s.addColorStop(.7, '#10202a77'); s.addColorStop(1, '#10202a00'); c.fillStyle = s; c.fillRect(-1, -1, 2, 2); c.restore(); };
export function homeScreen(env, frame_) {
  const { $, pic } = env, save = () => env.save(); let odd = false, rest = 0, lit = '', stand = .58;
  const row = (to, icon, name) => `<button data-tab="${to}">${mark(icon)}<span>${name}</span>${frame_.news(to)}</button>`;
  function html() {
    const n = frame_.next(), { head, farewell } = env.saved(), mode = n.m === 'standard' ? '' : `<i></i><span>${MODE[n.m]}</span>`, plate = `<b>${n.b.name}</b><i></i><span>${n.x.name}</span>${mode}`;
    const start = `<button class="go hm-go" data-act="start" ${n.ok ? '' : 'disabled'} ${head ? '' : 'data-first'}>${mark(n.ok ? 'play' : 'lock')}<span>${n.ok ? 'Start run' : 'Locked'}</span></button>`;
    return `<div class="hm"><div class="hm-view"><canvas id="hmRoom" role="img" aria-label="${n.b.name} in ${n.x.name}"></canvas><canvas id="hmVeil" aria-hidden="true"></canvas></div>
      <div class="hm-side"><h1 class="logo3">Butt<br>Survivors</h1><p class="hm-what">${plate}</p>${farewell ? `<div class="hm-note" role="status"><p>${farewell}</p><button data-act="farewell">OK</button></div>` : ''}
      <nav class="hm-list" aria-label="Main menu">${head ? `<button class="go hm-go" data-act="carryOn" data-first>${mark('play')}<span>Continue run<small>${head}</small></span></button><button data-act="start" ${n.ok ? '' : 'disabled'}>${mark('pen')}<span>New run</span></button>` : start}${row('setup', 'sliders', 'Change setup')}${row('looks', 'shirt', 'Outfits')}${row('shop', 'up', 'Upgrades')}${row('more', 'dots', 'More')}</nav></div>
      <div class="hm-top"><span class="rs-coins">${pic('coin')} ${env.coins()}</span><button data-act="settings" aria-label="Settings">${mark('gear')}</button></div>
      <button class="hm-plate${(n.b.name + n.x.name + mode).length > 34 ? ' long' : ''}" data-tab="setup" aria-label="Change setup. ${n.b.name}, ${n.x.name}${n.m === 'standard' ? '' : `, ${MODE[n.m]}`}">${plate}${mark('pencil')}</button></div>`;
  }
  const upright = el => el.clientHeight > el.clientWidth * .8;
  function view(t) {
    const el = $('#hmRoom'); if (!el) return; const s = save(), n = frame_.next(), tall = upright(el); fit(el, 1.5);
    scene(el, n.x, t, { calm: env.calm(), butt: n.d ? n.b : dyed(n.b, tintOf(s, n.b)), fit: s.worn, still: true, quiet: tall, span: 172, known: id => s.trophies[id]?.n, cam: tall ? { z: 1.3, x: .5, y: .74 } : { z: 1.5, x: stand, y: .63 }, under: light }); if (!env.calm()) dust(el, t, tall ? [0, .2, 1, .7] : [.4, 0, .6, .8]); veil(el, n.x, tall);
  }
  /** What lies over the room: sunlight, the dark behind the words, and something large and blurred right in front of you. */
  function veil(over, stage, tall) {
    const el = $('#hmVeil'), key = `${over.width}x${over.height}${stage.id}`; if (lit === key && el.width === over.width) return; lit = key; el.width = over.width; el.height = over.height; const g = el.getContext('2d'), k = tall ? el.width / 390 : el.height / 720, W = el.width / k, H = el.height / k; g.scale(k, k); g.lineJoin = g.lineCap = 'round';
    beams(g, W, H, tall ? [[W * .62, 40], [W * .8, 70]] : [[W * .78, 60], [W * .88, 120, .8], [W * 1.02, 60]], -20, H * (tall ? .9 : .96), tall ? -150 : -400, '#fbe0a6', tall ? .26 : .34);
    if (tall) { shade(g, W, H, { top: .62, th: H * .42, color: '4,40,50' }); g.fillStyle = lin(g, 0, H * .84, 0, H, '#06272f00', '#06272f'); g.fillRect(0, H * .84, W, H); return; }
    shade(g, W, H, { left: .97, lw: W * .5, bottom: .3, bh: H * .14, top: .36, th: 130, color: '4,34,44' });
    const z = 330, s = document.createElement('canvas'); s.width = s.height = 360; const c = s.getContext('2d'); c.drawImage(STUDIO.picture(stage.icon, 256), 30, 30, 300, 300); c.globalCompositeOperation = 'source-atop'; c.fillStyle = lin(c, 0, 0, 360, 360, '#0d3a47e0', '#04171ff0'); c.fillRect(0, 0, 360, 360);
    soft(g, W, H, 4, q => { q.save(); q.translate(66, H - 62); q.rotate(-.1); q.drawImage(s, -z / 2, -z / 2, z, z); q.restore(); q.fillStyle = '#04171fee'; q.fillRect(-10, H - 20, 330, 40); }, 'source-over', .96); grain(g, W, H, .05);
  }
  /** Between the menu and the name plate, whatever is written on it. On a phone held sideways the plate is out of the way, at the top. */
  const place = () => {
    const el = $('#hmRoom'), q = $('.hm-plate'), list = $('.hm-list'); if (!el || !q?.offsetWidth || !list) return; const a = el.getBoundingClientRect(), side = (list.getBoundingClientRect().right - a.left) / a.width, plate = (q.getBoundingClientRect().left - a.left) / a.width;
    stand = env.root().classList.contains('low') ? (side + 1) / 2 : Math.max(.5, Math.min(.58, plate - .083));
  };
  const after = () => { place(); lit = ''; view(performance.now() / 1000); };
  const frame = now => { const el = $('#hmRoom'); if (!el) return; if (env.calm()) { if (Math.abs(el.clientWidth / el.clientHeight - el.width / el.height) > .02) after(); return; } if (env.slow() && ++rest % 2) return; odd = !odd; if (odd) view(now / 1000); };
  return { html, after, frame, click: () => false, close: () => false, visit() {}, refresh: () => env.redraw(), at: () => null };
}

/** Everything you collect, and everything you can read: one large button each. */
export function moreScreen(env, frame_) {
  const { pic } = env; const s = () => env.save();
  const list = () => { const v = s(), all = listed(v), rec = env.records(); return [['crap', 'book', 'Crapendium', `${EVERY.filter(d => met(v, d)).length} of ${EVERY.length} met`], ['goals', 'trophy', 'Goals', `${all.filter(g => v.goals.includes(g.id)).length} of ${all.length} done`], ['dump', 'goldvinyl', 'Audio Dump', `${rec[0]} of ${rec[1]} tracks`], ['book', 'grad', 'Guide', 'How all of this works'], ['plan', 'ruler', 'Build Planner', 'Plan the perfect mess'], ['stats', 'chart', 'Stats', `${v.runs} ${v.runs === 1 ? 'run' : 'runs'} so far`]]; };
  const html = () => `<div class="scr mr"><nav class="mr-grid" aria-label="Collection">${list().map(([id, icon, name, now], i) => `<button class="tile" data-tab="${id}" ${i ? '' : 'data-first'}><i>${pic(icon)}</i><b>${name}</b><small>${now}</small>${frame_.news(id)}</button>`).join('')}</nav><button class="quiet mr-out" data-act="exit">${mark('house')}Butt Simulator</button></div>`;
  return { html, after() {}, frame() {}, click: () => false, close: () => false, visit() {}, refresh: () => env.redraw(), at: () => null };
}
