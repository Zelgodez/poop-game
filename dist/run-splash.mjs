// The title card of a stage, between pressing Start and the run. It is the same painted world as the menu behind it: the
// camera pulls back from your butt until the whole place is in the picture, the name lands, and whoever is waiting at the
// end throws a shadow. Then the picture opens from the middle, onto the run. With motion turned down it is a still
// picture that fades. Everything written on it is live: the name, the line, the difficulty and the dangers.
import { scene } from './run-scenes.mjs';
import { PIECES } from './run-scenery.mjs';
import { STUDIO } from './run-view.mjs';
import { PLACES } from './run-mastery.mjs';
import { light } from './run-home.mjs';
import { dust } from './run-rooms.mjs';
import { fit } from './run-parts.mjs';
import { lin, beams, shade, grain } from './run-paint.mjs';
import { BOSSES, byId } from './run-data.mjs';

/** The color of a stage as light: paler, and never so strong that it paints over things. */
const warm = a => '#' + [1, 3, 5].map((i, n) => Math.round(parseInt(a.slice(i, i + 2), 16) * .45 + [255, 236, 190][n] * .55).toString(16).padStart(2, '0')).join('');
const DARK = '#071c26', sheet = (w, h) => { const s = document.createElement('canvas'); s.width = w; s.height = h; return s; };
/** Somebody as one flat shape. */
function outline(def) { const z = 320, s = sheet(z, z), c = s.getContext('2d'); c.drawImage(STUDIO.foe(def), 0, 0, z, z); c.globalCompositeOperation = 'source-in'; c.fillStyle = DARK; c.fillRect(0, 0, z, z); return s; }
/** What stands left and right in front of the camera: the pieces of each stage that are easiest to know by their outline. */
const FRONT = { lab: [1, 0], office: [1, 2], locker: [0, 2], porta: [1, 0], diner: [1, 0], store: [1, 2], sewer: [0, 2], beach: [0, 1], pool: [2, 0], frozen: [0, 1], haunted: [0, 2], candy: [2, 1], craps: [1, 0], space: [0, 1], web: [1, 2], hell: [0, 1], commodus: [0, 1] };
/** Something from the stage, large, dark and out of focus, right in front of the camera. */
function close(el, stage, n) {
  const z = 220, s = sheet(z, z), c = s.getContext('2d'), three = !!PIECES[stage.id]; c.drawImage(three ? STUDIO.scenery.piece(stage, n % 3) : STUDIO.picture(stage.decor[n % stage.decor.length], 256), 10, 10, z - 20, z - 20);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = lin(c, 0, 0, 0, z, '#0c3644e8', '#04171ff8'); c.fillRect(0, 0, z, z);
  const t = sheet(52, 52), d = t.getContext('2d'); d.imageSmoothingQuality = 'high'; d.drawImage(s, 0, 0, 52, 52); el.width = el.height = 208; const g = el.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(t, 0, 0, 208, 208);
}

export function splash(env) {
  const { $, pic } = env, box = () => $('#rsWhoosh'); let now_ = null, odd = false, from = 0, lit = '';
  /** o: { stage, butt, fit, heat, known }. Shown first and filled second, so that a screen reader says the name. */
  function open(o) {
    const el = box(), p = PLACES[o.stage.id]; now_ = { ...o, shape: outline(byId(BOSSES, o.stage.bosses.at(-1))) }; from = performance.now(); lit = ''; el.className = env.calm() ? 'still' : ''; el.hidden = false;
    el.innerHTML = `<div class="sp-far"><canvas class="sp-room" aria-hidden="true"></canvas></div><canvas class="sp-veil" aria-hidden="true"></canvas><canvas class="sp-near a" aria-hidden="true"></canvas><canvas class="sp-near b" aria-hidden="true"></canvas>
      <div class="sp-words"><h2 class="sp-name">${o.stage.name.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')}</h2><p class="sp-line">${p.line}</p><ul class="sp-facts"><li><span class="bt-dots bt-heat" role="img" aria-label="Difficulty ${p.hard} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= p.hard ? 'on' : ''}"></i>`).join('')}</span></li>${p.perils.slice(0, 2).map(([icon, text]) => `<li>${pic(icon)}${text}</li>`).join('')}${o.heat ? `<li>${pic('gas')}Stink level ${o.heat}</li>` : ''}</ul></div><em class="sp-skip">Tap to skip</em>`;
    const [a, b] = FRONT[o.stage.id] || [0, 1]; close(el.querySelector('.a'), o.stage, a); close(el.querySelector('.b'), o.stage, b); const name = el.querySelector('.sp-name'); name.style.fontSize = ''; for (let z = parseFloat(getComputedStyle(name).fontSize); z > 30 && name.scrollWidth > name.clientWidth + 1;) name.style.fontSize = `${z -= 3}px`; draw(from);
  }
  function draw(now) {
    const room = box().querySelector('.sp-room'); if (!room) return; const t = now / 1000, calm = env.calm(), rise = calm ? 1 : Math.min(1, Math.max(0, (now - from - 500) / 1500)), up = 1 - (1 - rise) ** 3, tall = env.root().classList.contains('up') && !env.root().classList.contains('low'); fit(room, 1.5);
    const under = c => { c.save(); c.beginPath(); c.rect(0, 0, 480, 186); c.clip(); const z = tall ? 150 : 196, x = (tall ? 286 : 342) + (calm ? 0 : Math.sin(t * .9) * 3), y = 200 - z * (.5 + .45 * up); c.globalAlpha = .5 * up; const g = c.createRadialGradient(x, y + z * .45, 10, x, y + z * .45, z * .72); g.addColorStop(0, now_.stage.accent); g.addColorStop(1, now_.stage.accent + '00'); c.fillStyle = g; c.fillRect(0, 0, 480, 186); c.globalAlpha = .8 * up; c.drawImage(now_.shape, x - z / 2, y, z, z); c.restore(); light(c); };
    scene(room, now_.stage, t, { calm, butt: now_.butt, fit: now_.fit, known: now_.known, still: true, quiet: true, sharp: 4, cam: tall ? { z: 1.06, x: .5, y: .8 } : { z: 1.2, x: .6, y: .74 }, under }); if (!calm) dust(room, t, tall ? [0, .1, 1, .8] : [.35, 0, .65, .8]); veil(room, tall);
  }
  /** What lies over the picture: the light of the place, and the dark behind the words. */
  function veil(room, tall) {
    const el = box().querySelector('.sp-veil'), key = `${el.clientWidth}x${el.clientHeight}`; if (lit === key) return; lit = key; fit(el, 1); const g = el.getContext('2d'), k = tall ? el.width / 390 : el.height / 720, W = el.width / k, H = el.height / k; g.setTransform(k, 0, 0, k, 0, 0); g.lineJoin = g.lineCap = 'round';
    beams(g, W, H, tall ? [[W * .5, 40], [W * .66, 64]] : [[W * .54, 60], [W * .65, 120, .85]], -20, H * (tall ? .62 : .98), tall ? -170 : -420, warm(now_.stage.accent), tall ? .22 : .3);
    if (tall) { shade(g, W, H, { top: .8, th: H * .34, color: '4,34,44' }); g.save(); g.translate(W / 2, 92); g.scale(1, .5); const d = g.createRadialGradient(0, 0, 20, 0, 0, W * .62); d.addColorStop(0, '#04222ce0'); d.addColorStop(1, '#04222c00'); g.fillStyle = d; g.fillRect(-W / 2, -240, W, 480); g.restore(); g.fillStyle = lin(g, 0, H * .61, 0, H * .678, '#06272f00', '#06272f'); g.fillRect(0, H * .6, W, H * .4 + 1); } else shade(g, W, H, { left: .97, lw: W * .54, bottom: .4, bh: H * .2, top: .4, th: 150, right: .3, rw: W * .16, color: '4,34,44' }); grain(g, W, H, .05);
  }
  return {
    open, get until() { return env.calm() ? 2200 : 2800; },
    frame(now) { if (!now_) return; if (env.calm()) { const r = box().querySelector('.sp-room'); if (Math.abs(r.clientWidth / r.clientHeight - r.width / r.height) > .02) draw(now); return; } odd = !odd; if (odd) draw(now); },
    /** The curtain: the picture stays as it is while it opens. */
    leave() { now_ = null; box().classList.add('go'); }, clear() { box().hidden = true; box().innerHTML = ''; },
  };
}
