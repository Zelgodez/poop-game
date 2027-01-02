// What you see between two bits of a run: levelling up, a present, a deal, a break, and how it ended. Each one is a single
// screen with one yellow button. Only the words and pictures are made here; what a button does is decided in run.mjs.
import { STUDIO, foePortrait } from './run-view.mjs';
import { scene } from './run-scenes.mjs';
import { fit } from './run-parts.mjs';
import { mark } from './run-marks.mjs';
import { TYPES, WEAPONS, PASSIVES, DEALS, ENEMIES, describe, byId } from './run-data.mjs';
import { PERKS } from './run-monsters.mjs';
import { EVERY } from './run-crapendium.mjs';
import { lin, rad, beams, shade, grain, glow, mix, TAU } from './run-paint.mjs';
import { dust } from './run-rooms.mjs';
const { sin, cos, abs, max, min, PI } = Math;

const RAYS = `<svg class="ray" viewBox="0 0 40 90" aria-hidden="true"><path d="M36 4L10 20 30 24zM38 38L2 42 38 52zM30 66L10 72 36 86z"/></svg>`;
/** A shout: large leaning letters, a yellow stroke under them and a few lines flying off. */
export const shout = (words, under = '') => `<div class="sh" style="--n:${words.length}">${RAYS}<div><h2>${words}</h2></div>${RAYS}${under ? `<p>${under}</p>` : ''}</div>`;

// ---- The color behind a picture -------------------------------------------
const hues = {};
/** The color a picture mostly is, so that the burst behind it belongs to it. Gray things get the color of their kind. */
function hueOf(icon, other) {
  if (hues[icon] !== undefined) return hues[icon] ?? other; let x = 0, y = 0, all = 0;
  const c = document.createElement('canvas'); c.width = c.height = 28; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(STUDIO.picture(icon, 64), 0, 0, 28, 28); const d = g.getImageData(0, 0, 28, 28).data;
  for (let i = 0; i < d.length; i += 4) { const a = max(d[i], d[i + 1], d[i + 2]), b = min(d[i], d[i + 1], d[i + 2]), s = a - b; if (d[i + 3] < 120 || a < 60) continue; all++; if (s < 46) continue; const h = (a === d[i] ? (d[i + 1] - d[i + 2]) / s : a === d[i + 1] ? 2 + (d[i + 2] - d[i]) / s : 4 + (d[i] - d[i + 1]) / s) / 6 * TAU; x += cos(h) * s; y += sin(h) * s; }
  const strong = Math.hypot(x, y) / max(1, all); hues[icon] = strong < 26 ? null : `hsl(${Math.round((Math.atan2(y, x) / TAU * 360 + 360) % 360)} 74% 47%)`; return hues[icon] ?? other;
}
const TICK = `<svg class="pc-tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M6.500 12.500l4 4L17.500 8.500"/></svg>`;
/** One thing on offer, as a picture card. k: what run.mjs says about it. */
export const cardHtml = (k, i, pic, say, star) => `<button class="pc${k.evo ? ' evo' : ''}" data-pick="${i}" ${i ? '' : 'data-first'} style="--t:${TYPES[k.type].color};--h:${k.evo ? '#e0a100' : hueOf(k.icon, TYPES[k.type].color)};--i:${i}"><i class="pc-art">${pic(k.icon)}</i><span class="pc-tag">${k.tag}</span><span class="pc-body"><b>${k.name}${star}</b>${k.text ? `<span class="pc-say">${k.text}</span>` : ''}${say}${k.pair ? `<em>Combo: ${pic(k.pair.icon)} ${k.pair.name}</em>` : ''}${k.hint ? `<em>${k.hint}</em>` : ''}</span>${TICK}</button>`;
/** Everything that was in a present. Nothing to choose, so nothing to press. */
export const prizeHtml = (k, i, pic, say) => `<li class="pc won${k.evo ? ' evo' : ''}" style="--t:${TYPES[k.type].color};--h:${k.evo ? '#e0a100' : hueOf(k.icon, TYPES[k.type].color)};--i:${i}"><i class="pc-art">${pic(k.icon)}</i><span class="pc-tag">${k.now ? (k.tag.startsWith('New') ? `New, now ${k.now.toLowerCase()}` : k.now) : k.tag}</span><span class="pc-body"><b>${k.name}</b>${k.text ? `<span class="pc-say">${k.text}</span>` : ''}${say}</span>${TICK}</li>`;

// ---- What you are carrying --------------------------------------------------
/** Your weapons with their share of the damage, your items, and whatever else is going on. */
export function gearHtml(run, pic) {
  const dealt = Object.values(run.dealt).reduce((a, b) => a + b, 0) || 1, share = n => n && n < .005 ? 'under 1%' : `${Math.round(n * 100)}%`, cell = (icon, name, small, part) => `<li><i>${pic(icon)}</i><b>${name}</b><small>${small}</small>${part === undefined ? '' : `<u style="--w:${part * 100}%"></u>`}</li>`;
  const guns = run.weapons.map(w => { const d = byId(WEAPONS, w.id); return { w, look: w.evo ? d.evo : d, part: (run.dealt[w.id] || 0) / dealt }; }).sort((a, b) => b.part - a.part), rest = [...Object.entries(run.perks).map(([id, n]) => { const p = byId(PERKS, id); return [p.icon, `${p.name}${n > 1 ? ` x${n}` : ''}`, describe(p.mods)]; }), ...run.combos.map(c => [c.icon || 'star', c.name, describe(c.mods)]), ...run.deals.map(id => { const d = byId(DEALS, id); return [d.icon, d.name, describe(d.mods)]; })];
  return `<section class="gr"><h4>Weapons and their share of the damage</h4><ul>${guns.map(g => cell(g.look.icon, g.look.name, `${g.w.evo ? 'Evolved' : `Level ${g.w.level}`} · ${share(g.part)}`, g.part)).join('')}</ul>${run.passives.length ? `<h4>Items</h4><ul>${run.passives.map(p => { const d = byId(PASSIVES, p.id); return cell(d.icon, d.name, `Level ${p.level}`); }).join('')}</ul>` : ''}${rest.length ? `<h4>Combos, deals and extras</h4><p class="gr-rest">${rest.map(([icon, name, l]) => `<span title="${l.map(m => m.text).join(', ')}">${pic(icon)}${name}</span>`).join('')}</p>` : ''}</section>`;
}

// ---- How it ended -----------------------------------------------------------
/** The results: the stage with you in it on the left, what it came to on the right. o: { title, place, mood, rows, line, news, go, links }. */
export const endHtml = (o, pic) => `<div class="en ${o.mood}"><div class="en-view"><canvas id="enRoom" aria-hidden="true"></canvas></div><div class="en-side">${shout(o.title)}<h3>${o.place}</h3><ul class="en-rows">${o.rows.map(([icon, big, small]) => `<li><i>${pic(icon)}</i><b>${big}</b>${small ? `<small>${small}</small>` : ''}</li>`).join('')}</ul>${o.line ? `<p class="en-line">${o.line}</p>` : ''}${o.news?.length ? `<button class="en-news" data-act="endMore"><span>${o.news.slice(0, 5).map(pic).join('')}</span><b>${o.news.length} new</b>${mark('next')}</button>` : ''}<div class="en-go">${o.go}</div><nav class="en-links">${o.links}</nav></div></div>`;
const shot = {};
const portrait = def => shot[def.id] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 420; foePortrait(c, def); return c; })();
/** Whoever did it, or whoever it was done to. */
function other(c, t, run, o, x, y, z) {
  const def = o.foe; if (!def) return; const boss = EVERY.find(d => d.id === def.id), pic = boss ? portrait(boss) : byId(ENEMIES, def.id) ? STUDIO.picture('foe:' + def.id, 256) : null; if (!pic) return; const size = boss ? z : z * .5, bob = o.calm || o.down ? 0 : abs(sin(t * 3)) * z * .03;
  c.save(); c.translate(x, y); c.fillStyle = '#10202a66'; c.beginPath(); c.ellipse(0, 0, size * .36, size * .07, 0, 0, TAU); c.fill(); if (o.down) { c.translate(0, -size * .22); c.rotate(1.32); c.globalAlpha = .95; c.drawImage(pic, -size / 2, -size / 2, size, size); } else c.drawImage(pic, -size / 2, -size * .96 - bob, size, size); c.restore();
}
const STRIP = ['#ff5fa8', '#ffd23f', '#f7f0dc', '#64d6e8', '#9be05a'];
/** Paper that comes down for as long as you look at it. */
function confetti(c, W, H, t, x0, w) { for (let i = 0; i < 46; i++) { const v = 60 + mix(i + 2) * 70, y = ((mix(i) * 900 + t * v) % (H + 60)) - 30, x = x0 + mix(i + 40) * w + sin(t * 1.3 + i) * 18, a = t * (1 + mix(i + 9) * 3) + i; c.save(); c.translate(x, y); c.rotate(a * .6); c.scale(1, .35 + .65 * abs(cos(a))); c.fillStyle = STRIP[i % 5]; c.beginPath(); if (i % 3) c.roundRect(-5, -9, 10, 18, 2); else { c.moveTo(-5, -10); c.quadraticCurveTo(9, -3, -3, 2); c.quadraticCurveTo(-9, 8, 7, 12); c.lineTo(9, 8); c.quadraticCurveTo(0, 6, 4, 2); c.quadraticCurveTo(14, -6, 0, -12); } c.fill(); c.lineWidth = 2; c.strokeStyle = '#1c1826aa'; c.stroke(); c.restore(); } }
/** The stage again, with you in it: a trophy over your head, or whoever finished you standing around. o: { butt, fit, stage, mood, foe, calm }. */
export function endScene(el, t, run, o) {
  fit(el, 1.5); if (o.calm) t = 2.2; const tall = el.clientHeight > el.clientWidth * .8, win = o.mood === 'win', z = tall ? 1 : 1.24, cam = tall ? { z, x: o.foe ? win ? .6 : .36 : .5, y: .76 } : { z, x: o.foe ? win ? .33 : .22 : .28, y: .76 }, c = el.getContext('2d');
  const at = scene(el, o.stage, t, { calm: o.calm, butt: o.butt, fit: o.fit, still: true, quiet: true, mood: win ? 'idle' : o.mood === 'lost' ? 'defeat' : 'idle', cam, under: q => { const g = q.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, win ? '#fff0bdb0' : '#ffe39a44'); g.addColorStop(1, '#ffe39a00'); q.save(); q.translate(238, 251); q.scale(92, 20); q.fillStyle = g; q.fillRect(-1, -1, 2, 2); q.restore(); q.save(); q.translate(238, 253); q.scale(40, 7); q.fillStyle = '#10202a88'; q.beginPath(); q.arc(0, 0, 1, 0, TAU); q.fill(); q.restore(); } });
  const k = tall ? el.width / 390 : el.height / 720, W = el.width / k, H = el.height / k, px = (at.X + 236 * at.k) / k, py = (at.Y + 252 * at.k) / k, r = 29 * at.k / k; c.setTransform(k, 0, 0, k, 0, 0); c.lineJoin = c.lineCap = 'round';
  if (o.foe) other(c, t, run, { ...o, down: win }, px + r * (win ? -3.1 : tall ? 3 : 3.3), py + (win ? -4 : 8), r * (win ? 2.5 : 4.4));
  if (win) {
    const y = py - r * 4.15 + (o.calm ? 0 : sin(t * 2.4) * 5), s = r * 2.5; glow(c, px, y, s * 1.5, '#ffe9a8', .8); c.save(); c.translate(px, y); c.rotate(-PI * 1.13); c.fillStyle = '#ffd23f'; c.strokeStyle = '#1c1826'; c.lineWidth = 2.5; for (let i = 0; i < 12; i++) { const far = (i % 2 ? .98 : .87) + (o.calm ? 0 : sin(t * 3 + i * 1.7) * .03); c.beginPath(); c.moveTo(s * .68, -s * .016); c.lineTo(s * far, -s * .042); c.lineTo(s * far, s * .042); c.lineTo(s * .68, s * .016); c.closePath(); c.fill(); c.stroke(); c.rotate(PI * 1.26 / 11); } c.restore();
    c.drawImage(STUDIO.picture('trophy', 320), px - s / 2, y - s / 2, s, s); c.drawImage(STUDIO.picture('poop', 128), px - s * .125, y - s * .25, s * .25, s * .25); confetti(c, W, H, t, tall ? 0 : 20, tall ? W : W * .56);
  } else if (o.mood === 'lost') for (let i = 0; i < 5; i++) { const a = t * (1.6 + i * .2) + i * 1.9, x = px + cos(a) * r * 1.3, y = py - r * 2.2 + sin(a * 1.7) * r * .5; c.drawImage(STUDIO.picture(i % 2 ? 'star' : 'foe:fly', 64), x - 13, y - 13, 26, 26); }
  if (!o.calm) dust(el, t, tall ? [0, .1, 1, .6] : [0, 0, .6, .8]); c.setTransform(k, 0, 0, k, 0, 0);
  if (win) beams(c, W, H, tall ? [[W * .2, 60], [W * .5, 90]] : [[W * .1, 70], [W * .22, 120, .8]], -20, H * .9, 190, '#fbe0a6', .26); else { c.fillStyle = '#0a1c3c55'; c.fillRect(0, 0, W, H); }
  shade(c, W, H, tall ? { top: .55, th: 150, color: '4,34,44' } : { right: .97, rw: W * .66, bottom: .4, bh: 160, top: .3, th: 120, color: '4,34,44' }); if (tall) { c.fillStyle = lin(c, 0, H * .88, 0, H, '#06272f00', '#06272f'); c.fillRect(0, H * .88, W, H); }
}
