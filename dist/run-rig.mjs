// Bosses in motion. Every boss has a body of its own, made of separate moving parts, and its own way to go:
// run-bodies0.mjs to run-bodies7.mjs. This file works out what each body is doing from the fight (the pose P described in
// run-body.mjs), paints the damage it has taken, and adds the shadow, the shields and the dust. No boss is animated here.
import { bodyKit, clamp, ease, rnd, REST } from './run-body.mjs';
import { mirror } from './run-cast2.mjs';
import { mood } from './run-faces.mjs';
import { fileOf } from './run-dossier.mjs';
import { bodies0 } from './run-bodies0.mjs';
import { bodies1 } from './run-bodies1.mjs';
import { bodies2 } from './run-bodies2.mjs';
import { bodies3 } from './run-bodies3.mjs';
import { bodies4 } from './run-bodies4.mjs';
import { bodies5 } from './run-bodies5.mjs';
import { bodies6 } from './run-bodies6.mjs';
import { bodies7 } from './run-bodies7.mjs';
const TAU = Math.PI * 2, { sin, cos, abs, max, min, floor, PI, hypot } = Math;
/** What an old-fashioned move looks like while it winds up. The newer ones say so themselves (run-fight.mjs). */
export const CUES = { charge: 'rush', ring: 'slam', aimed: 'throw', spiral: 'spin', summon: 'call', wall: 'sweep', mines: 'throw', blink: 'spin', pull: 'inhale', stomp: 'jump', rain: 'call', cross: 'point', sweep: 'sweep', sprinkler: 'spin', blow: 'blow', spills: 'throw', cage: 'point', chase: 'point', diapers: 'throw', tantrum: 'slam', cooler: 'throw', mop: 'sweep', beam: 'blow', flood: 'call', quake: 'slam', stream: 'blow', slams: 'jump', rampage: 'rush', vacuum: 'inhale', debris: 'throw', family: 'call' };

export const rigs = kit => {
  const { INK, oval, circle, box, stroke, star, ink } = kit, K = bodyKit(kit), { glow, at, sh } = K;
  const BODIES = Object.assign({}, ...[bodies0, bodies1, bodies2, bodies3, bodies4, bodies5, bodies6, bodies7].map(make => make(K)));
  for (const b of Object.values(BODIES)) { const paint = b.draw; b.draw = (...a) => { K.dress(''); paint(...a); }; }
  const RIGS = Object.fromEntries(Object.entries(BODIES).map(([id, b]) => [id, b.draw]));
  /** Portraits and small copies show the same body, standing still. */
  const still = Object.fromEntries(Object.entries(BODIES).map(([id, b]) => [id, (c, f, turn = 0, flip = false) => { const z = .74 * (b.fit || 1), was = mood.style; mood.style = was || fileOf(id).face || ''; mood.rage = 0; c.save(); c.scale(z, z); c.translate(0, 4 + (b.low || 0)); mirror(flip); b.draw(c, f, { ...REST, gait: turn * PI / 4, t: REST.t + turn * .2 }); mirror(false); c.restore(); mood.style = was; }]));
  still.hellhead = (c, f) => BODIES.cerberus.draw(c, f, { ...REST, only: true });

  /** Wounds painted onto a boss, by how it will end. */
  const spots = (seed, n, fn) => { for (let i = 0; i < n; i++) { let x = -54 + rnd(seed + i * 3) * 108; const y = -50 + rnd(seed + i * 3 + 1) * 104; if (abs(x) < 27 && y > -48 && y < 26) x += x < 0 ? -27 : 27; fn(x, y, rnd(seed + i * 3 + 2), i); } }; // off the face
  const fissure = (c, x, y, u, w, q) => { c.beginPath(); c.moveTo(x, y); let a = u * TAU; for (let i = 0; i < 4; i++) { a += (rnd(x + i * 7) - .5) * 1.8; x += cos(a) * 13; y += sin(a) * 13; c.lineTo(x, y); } c.strokeStyle = q; c.lineWidth = w; c.stroke(); };
  const WEAR = {
    shatter(c, s, h) { spots(s, 5 + h * 5, (x, y, u) => { fissure(c, x, y, u, 6, INK); fissure(c, x, y, u, h > 1 ? 2.500 : 0.01, '#9ff0ff'); }); },
    crumble(c, s, h) { spots(s, 5 + h * 5, (x, y, u) => { fissure(c, x, y, u, 5, '#3a2a1c'); oval(c, x, y, 5 + u * 6, 4 + u * 3, '#0004'); }); },
    melt(c, s, h) { spots(s, 6 + h * 5, (x, y, u) => { const l = 18 + u * 36; stroke(c, '#0003', 11, [x + 2, y], [x + 2, y + l]); stroke(c, '#ffffff66', 8, [x, y], [x, y + l]); oval(c, x, y + l, 6, 8, '#ffffff66'); }); },
    burn(c, s, h) { spots(s, 6 + h * 6, (x, y, u) => { oval(c, x, y, 11 + u * 11, 8 + u * 8, '#2a1410bb', u * 3); oval(c, x, y, 4 + u * 5, 3 + u * 3, h > 1 ? '#ffb03a' : '#d8502a', u * 3); }); },
    glitch(c, s, h) { spots(s, 9 + h * 9, (x, y, u, i) => { c.fillStyle = ['#ff2fa8cc', '#2fffe0cc', '#1b1530cc', '#fff27acc'][i % 4]; c.fillRect(x - 10, y, 14 + u * 28, 5 + u * 7); }); },
    swarm(c, s, h) { spots(s, 5 + h * 5, (x, y, u) => { oval(c, x, y, 5 + u * 7, 5 + u * 6, INK); oval(c, x + 1, y + 1, 3 + u * 5, 3 + u * 4, '#0c0718'); }); },
    confetti(c, s, h) { spots(s, 3 + h * 4, (x, y, u) => at(c, x, y, 1, () => { stroke(c, INK, 4, [-14, 0], [14, 0]); for (let i = -2; i < 3; i++) stroke(c, INK, 3, [i * 6, -6], [i * 6, 6]); }, u * 3)); },
    deflate(c, s, h) { spots(s, 3 + h * 3, (x, y, u) => at(c, x, y, 1, () => { box(c, -12, -9, 24, 18, 3); c.fillStyle = '#ffffffaa'; c.fill(); c.setLineDash([4, 4]); c.strokeStyle = INK; c.lineWidth = 2.500; c.stroke(); c.setLineDash([]); }, u * 3)); },
    nova(c, s, h) { spots(s, 5 + h * 5, (x, y, u) => { fissure(c, x, y, u, 9, '#ff7a2a99'); fissure(c, x, y, u, 3.500, '#fff3c0'); }); },
    spiral(c, s, h) { spots(s, 3 + h * 3, (x, y, u) => { c.beginPath(); for (let i = 0; i < 18; i++) c.lineTo(x + cos(i * .7) * i * .9, y + sin(i * .7) * i * .9); c.strokeStyle = '#7fe9ffcc'; c.lineWidth = 4; c.stroke(); }); },
    poof(c, s, h) { const at4 = [[31, 42], [-31, 46], [-21, -60], [38, -4], [22, -58]]; for (let i = 0; i < 2 + Math.round(h * 3); i++) { const [x, y] = at4[(s + i) % 5]; at(c, x, y, 1, () => { for (const a of i % 2 ? [0] : [-.75, .75]) at(c, 0, 0, 1, () => { box(c, -12, -4.5, 24, 9, 4.5); ink(c, '#fff1d6', 2); oval(c, -8, 0, 1, 1, '#d9b88c'); oval(c, 8, 0, 1, 1, '#d9b88c'); }, a); box(c, -4, -4, 8, 8, 2); c.fillStyle = '#f2bfa4'; c.fill(); }, rnd(s + i * 5) * 1.4 - .7); } },
    fling(c, s, h) { spots(s, 4 + h * 4, (x, y, u) => { oval(c, x, y, 10 + u * 8, 7 + u * 5, '#6a2f8a77', u); star(c, x, y, 5 + u * 4, '#fff27acc'); }); },
  };
  const TINT = { shatter: '#7fe9ff', crumble: '#c98a4a', melt: '#9be24f', burn: '#ff6a2a', glitch: '#ff2fa8', swarm: '#5b6b4a', confetti: '#ffd84f', deflate: '#ff9cc2', nova: '#ffb35c', spiral: '#4cbde4', poof: '#dfe6ea', fling: '#c04fd0' };
  const sheets = [];
  /** Draws a body on a sheet of its own, so that damage and flashes stay inside its outline, and puts it down. */
  function sheet(c, paint, after) {
    const m = c.getTransform(), px = hypot(m.a, m.b) || 1, z = min(900, Math.ceil(300 * px / 64) * 64), s = sheets.pop() || document.createElement('canvas'); if (s.width !== z) s.width = s.height = z; const q = s.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, z, z); q.setTransform(z / 300, 0, 0, z / 300, z / 2, z / 2); q.lineCap = q.lineJoin = 'round'; paint(q); after?.(q); c.drawImage(s, -150, -150, 300, 300); sheets.push(s);
  }
  const seedOf = id => [...id].reduce((n, q) => n * 3 + q.charCodeAt(0), 7) % 977;
  /** The damage of a phase, painted once for each boss, phase and size. Only the middle of the sheet ever holds any: BOX, in the body's own units. */
  const marks = new Map(), WHOLE = { poof: 1, deflate: 1, confetti: 1 }, BOX = [-92, -86, 184, 190];
  const marked = (id, ph, z, [x, y, w, h]) => {
    const key = id + ph + ':' + z; let s = marks.get(key); if (s) return s;
    const end = WEAR[fileOf(id).end] ? fileOf(id).end : 'nova'; s = document.createElement('canvas'); s.width = w; s.height = h; const q = s.getContext('2d'); q.translate(z / 2 - x, z / 2 - y); q.scale(z / 300, z / 300); q.lineCap = q.lineJoin = 'round'; q.globalAlpha = WHOLE[end] || .35 + ph * .1; WEAR[end](q, seedOf(id), [0, 0, .1, .5, .8][ph]);
    if (marks.size > 11) marks.delete(marks.keys().next().value); marks.set(key, s); return s;
  };
  let cut = null;
  /** Lays it over the body, a line's width in from the edge, so that no mark ever breaks the outline. Pixel for pixel, which costs next to nothing. */
  const scar = (q, id, ph) => {
    if (ph < 2 || !q.canvas) return; const z = q.canvas.width, at4 = [BOX[0] + 150, BOX[1] + 150, BOX[2], BOX[3]].map(v => Math.round(v * z / 300)), [x, y, w, h] = at4, d = Math.round(z / 60); cut ||= document.createElement('canvas'); if (cut.width !== w || cut.height !== h) { cut.width = w; cut.height = h; } const m = cut.getContext('2d'); m.imageSmoothingEnabled = false; m.globalCompositeOperation = 'copy'; m.drawImage(marked(id, ph, z, at4), 0, 0); m.globalCompositeOperation = 'destination-in';
    for (const [a, b] of [[-d, 0], [d, 0], [0, -d], [0, d]]) m.drawImage(q.canvas, x + a, y + b, w, h, 0, 0, w, h); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-atop'; q.drawImage(cut, x, y); q.restore();
  };
  const feel = (def, p, f) => { mood.style = f.face || ''; mood.feel = p.hit > .45 || p.stun ? 'hurt' : p.wind > .15 || p.act > .5 || p.on ? 'wind' : (p.t * .27) % 1 < .04 ? 'blink' : ''; mood.x = p.look[0]; mood.y = p.look[1]; mood.rage = BODIES[def.id].cool ? 0 : p.ph - 1; };
  const unfeel = () => { mood.style = mood.feel = ''; mood.x = mood.y = mood.rage = 0; };

  const memory = new WeakMap();
  /** Works out the pose. Springs carry over from frame to frame in m. */
  function pose(e, t, o) {
    let m = memory.get(e); if (!m) memory.set(e, m = { hit: 0, flash: 0, lx: 0, ly: 0, x: e.x, y: e.y, vx: 0, vy: 0, sway: 0, dsway: 0, bob: 0, dbob: 0, gait: 0, go: 0, taunt: 0 });
    const dt = clamp(t - (m.t ?? t), 0, .1); m.t = t; if (e.flash > 0 && m.flash <= 0) m.hit = 1; m.flash = e.flash; m.hit = max(0, m.hit - dt * 4); const face = e.face || 1;
    const px = o.player ? o.player.x - e.x : 200, py = o.player ? o.player.y - e.y : 60, d = hypot(px, py) || 1; m.lx += (px / d - m.lx) * min(1, dt * 6); m.ly += (py / d - m.ly) * min(1, dt * 6);
    if (dt > 0) { let mx = e.x - m.x, my = e.y - m.y; if (hypot(mx, my) > 90) mx = my = 0; m.x = e.x; m.y = e.y; const vx = mx / dt, vy = my / dt, l = hypot(mx, my); m.vx += (vx - m.vx) * min(1, dt * 9); m.vy += (vy - m.vy) * min(1, dt * 9); m.gait += l / max(20, e.r * .3); m.go += (clamp(hypot(m.vx, m.vy) / 55) - m.go) * min(1, dt * 7);
      for (const [k, dk, to] of [['sway', 'dsway', clamp(m.vx / 170, -1.6, 1.6) * face + m.hit * -.5], ['bob', 'dbob', clamp(m.vy / 170, -1.3, 1.3) - m.hit * .4]]) for (let n = 0; n < 2; n++) { m[dk] += ((to - m[k]) * 90 - m[dk] * 7) * dt / 2; m[k] = clamp(m[k] + m[dk] * dt / 2, -2, 2); } m.taunt = clamp(m.taunt + (o.beaten ? dt : -dt) * 1.6); }
    const a = e.acting, since = t - (e.swing ?? -9); let wind = 0, on = 0, act = since < .5 && since >= 0 ? 1 - since / .5 : 0, cue = e.cue || '';
    if (a && t < a.until + .5) { cue = a.cue; if (t < a.hit) { wind = clamp((t - a.from) / max(.05, a.hit - a.from)); act = 0; } else if (t < a.until) { on = 1; act = max(0, 1 - (t - a.hit) / .4); } else act = 1 - (t - a.until) / .5; }
    else if (e.mode === 'rush') { cue = 'rush'; on = 1; } else if (['wind', 'leap', 'fuse', 'lap'].includes(e.mode)) { cue = e.mode === 'leap' ? 'jump' : 'rush'; wind = 1; } else if (e.whirl > t) { cue = 'spin'; on = 1; } else if (e.pull > 0 || e.sucking > t) { cue = 'inhale'; on = 1; } else if (e.push > 0) { cue = 'blow'; on = 1; } else if (!(e.stun > 0) && !(e.entry > t) && e.clock < .55 && e.clock > 0) wind = 1 - e.clock / .55;
    if (e.high > 4) { cue = 'jump'; on = 1; wind = 0; }
    const q = (t + (e.id || 0) * 1.7) % 8.5, fid = q < 2 && !wind && !on ? sin(q / 2 * PI) : 0, born = e.changed ?? -9;
    return Object.assign({ t: t + (e.id || 0) * .7, ph: clamp(e.phase || e.phaseLook || 1, 1, 4), wind, act, on, cue, hit: m.hit, look: [m.lx * face, m.ly], go: o.calm ? m.go * .4 : m.go, gait: m.gait, sway: o.calm ? 0 : m.sway, bob: o.calm ? 0 : m.bob, fid, taunt: m.taunt, stun: e.stun > 0, since: t - born, lost: !!e.lost, calm: !!o.calm, vx: m.lx, vy: m.ly, alt: !!e.alt }, e.pose);
  }

  /** The way in: from the sky, on wheels, up through the floor, or piece by piece. */
  const entrance = (e, how, u) => how === 'glitch' ? { sx: u < .9 ? .6 + rnd(floor(u * 12)) * .7 : 1, sy: u < .9 ? .5 + rnd(floor(u * 12) + 5) * .8 : 1, alpha: u < .9 ? .35 + rnd(floor(u * 16)) * .5 : 1 } : e.def.wheels || e.def.trike ? { x: (1 - ease(u)) * -420 } : how === 'hover' || how === 'spin' ? { y: -(1 - ease(u)) * 260, alpha: min(1, u * 2), sx: ease(u), sy: ease(u) } : how === 'sway' ? { y: (1 - ease(u)) * 60, sy: ease(u), sx: 1.3 - ease(u) * .3 } : { y: -((1 - min(1, u / .7)) ** 1.5) * 520, sy: u > .7 ? 1 - sin((u - .7) / .3 * PI) * .22 : 1.1, sx: u > .7 ? 1 + sin((u - .7) / .3 * PI) * .16 : .95 };

  /** One boss, everything included. o: pic(name) an icon; calm, flash, player, beaten. */
  function drawBoss(c, e, t, o) {
    const def = e.def, b = BODIES[def.id]; if (!b) return; const f = fileOf(def.id), p = pose(e, t, o), { ph, wind, act, hit } = p, face = e.face || 1, k = e.r / 50, entry = e.entry > t ? clamp(1 - (e.entry - t) / max(.1, e.entry - e.born)) : 1, en = entry < 1 ? entrance(e, f.idle || 'hover', entry) : {}, tint = TINT[f.end] || '#ffe25e', calm = o.calm ? .35 : 1;
    if (e.swarm > t) { for (let n = 0; n < 26; n++) { const a = n * 2.4 + t * (1.5 + n % 3), l = e.r * (.3 + (n % 7) * .16), z = 20 + n % 4 * 5; c.drawImage(o.pic('foe:' + (e.swarmOf || 'bat')), e.x + cos(a) * l - z / 2, e.y + sin(a * 1.3) * l * .8 - z / 2, z, z); } return; }
    const lift = b.float ? (12 + sin(p.t * 2.1) * 6) * k * calm : abs(sin(p.gait)) * 4 * p.go * k, x = -p.vx * hit * 9 * k + (en.x || 0) * -face, y = -p.vy * hit * 6 * k - lift + (en.y || 0) - (e.high || 0), sx = (en.sx ?? 1) * (1 + (p.cue === 'jump' ? wind * .1 : wind * .03) - act * .03), sy = (en.sy ?? 1) * (1 - (p.cue === 'jump' ? wind * .16 : wind * .04) + act * .04 - hit * .04), floorY = e.y + e.r * .95, alpha = c.globalAlpha * (en.alpha ?? 1) * (e.ghosted ? .28 : 1);
    if (!e.decoy && !e.scene) oval(c, e.x + x * .6, floorY, e.r * .95 * (1 - clamp(-y / 600) * .6), e.r * .28, '#0f203055');
    if (ph > 1 && !e.decoy) for (let n = 0; n < 3 + ph; n++) { const a = n * TAU / (3 + ph) + .5; stroke(c, '#0f203055', 5, [e.x + cos(a) * e.r * .7, floorY + sin(a) * e.r * .2], [e.x + cos(a + .15) * e.r * 1.15, floorY + sin(a + .15) * e.r * .36], [e.x + cos(a - .05) * e.r * 1.5, floorY + sin(a) * e.r * .46]); }
    if (ph === 4 && entry === 1 && !e.decoy) glow(c, e.x, e.y, e.r * 1.9 * (1 + sin(t * 7) * .06), tint + '55');
    if (e.wild && !e.decoy) for (let j = 0; j < 10; j++) { const u = (t * .8 + j / 10) % 1, a = j * 2.4; star(c, e.x + cos(a) * e.r * 1.2, e.y + e.r * .8 - u * e.r * 2.2, 9 * (1 - u), e.wild.tint || '#fff6c8'); }
    if (e.sucking > t) for (let j = 0; j < 4; j++) { const u = 1 - (t * 1.3 + j / 4) % 1; c.beginPath(); c.arc(e.x, e.y, e.r + u * 330, j * 1.7 + t * 3, j * 1.7 + t * 3 + 4.2); c.strokeStyle = `rgba(${def.id === 'auditor' ? '255,210,80' : '190,150,255'},${(1 - u) * .7})`; c.lineWidth = 5; c.stroke(); }
    const lash = def.trike && e.stun > 1 ? (3 - e.stun) ** 2 * PI * 1.5 : 0, z = k * 1.02 * (b.fit || 1); c.save(); c.translate(e.x + x, e.y + y); c.globalAlpha = alpha; c.rotate(lash + p.sway * .05 * face - hit * p.vx * .09 + (e.mode === 'rush' && !def.wheels ? face * .12 : 0) + (p.stun ? sin(t * 5) * .1 * calm : 0) + (e.kneel > t ? face * .4 : 0) + (p.since < 1.2 && p.since >= 0 ? sin(t * 50) * .04 * calm : 0)); if (e.grown) c.scale(1 + e.grown * .06, 1);
    c.scale(sx * z * face, sy * z); c.translate(0, b.low || 0); kit.calm = K.calm = o.calm; feel(def, p, f);
    if (ph > 1 || e.flash > 0 && o.flash || e.wild?.tint) sheet(c, q => { mirror(face < 0); b.draw(q, def.color, p); mirror(false); }, q => { if (!b.clean && !def.monster) scar(q, def.id, ph); q.globalCompositeOperation = 'source-atop'; if (e.wild?.tint) { q.globalAlpha = .34; q.fillStyle = e.wild.tint; q.fillRect(-150, -150, 300, 300); } if (e.flash > 0 && o.flash) { q.globalAlpha = .4; q.fillStyle = '#fff'; q.fillRect(-150, -150, 300, 300); } });
    else { mirror(face < 0); b.draw(c, def.color, p); mirror(false); }
    unfeel(); c.restore(); c.globalAlpha = 1; if (p.stun && !e.decoy) for (let j = 0; j < 4; j++) { const a = t * 4 + j * TAU / 4; star(c, e.x + cos(a) * e.r * .7, e.y - e.r * 1.15 + sin(a) * e.r * .18, 10, '#ffe25e'); }
    extras(c, e, t, o, ph, f, wind, entry, tint);
  }
  /** Steam, sweat, shields and warnings over the top. */
  function extras(c, e, t, o, ph, f, wind, entry, tint) {
    if (e.ghosted) return; const top = e.y - e.r * 1.1;
    if (ph > 1 && entry === 1) for (let j = 0; j < [0, 0, 1, 2, 4][ph]; j++) { const u = (t * (.7 + ph * .15) + j * .19) % 1, x = e.x + (j % 2 ? -1 : 1) * e.r * (.8 + j * .06), y = e.y - e.r * .2 - u * e.r * 1.1; if (f.end === 'burn' || ph > 2 && ['nova', 'shatter'].includes(f.end)) oval(c, x, y, 7 * (1 - u) + 1, 9 * (1 - u) + 1, j % 2 ? '#ffe25e' : '#ff7a2a'); else { c.globalAlpha = (1 - u) * .5; oval(c, x, y, 4 + u * 7, 4 + u * 6, j % 2 ? '#ffffff' : tint); c.globalAlpha = 1; } }
    if (e.guard && !e.fake || e.plate > 0) { for (let j = 0; j < 6; j++) { const a = t * 1.4 + j * TAU / 6; c.save(); c.translate(e.x + cos(a) * e.r * 1.25, e.y + sin(a) * e.r * 1.05); c.rotate(a); box(c, -7, -e.r * .34, 14, e.r * .68, 5); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.fillStyle = e.plate > 0 ? '#eef6fa' : '#ffd84f'; c.fill(); c.restore(); } }
    if (e.shield > t && !(e.entry > t)) { const u = clamp((t - (e.changed ?? t)) / 1.35); for (let j = 0; j < 12; j++) { const a = j / 12 * TAU + t * 2, l = e.r * (1.1 + u * .9); star(c, e.x + cos(a) * l, e.y + sin(a) * l, 11, j % 2 ? '#fff' : tint); } c.beginPath(); c.arc(e.x, e.y, e.r * 1.4, 0, TAU); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); }
    if (e.entry > t && !e.shown) { const u = clamp(1 - (e.entry - t) / max(.1, e.entry - e.born)); c.beginPath(); c.ellipse(e.x, e.y + e.r * .95, e.r * (1.9 - u * .7), e.r * (.6 - u * .22), 0, 0, TAU); c.strokeStyle = '#ff4d60'; c.lineWidth = 4; c.setLineDash([12, 8]); c.stroke(); c.setLineDash([]); }
    if (e.fed > t - .4) { const u = (t - e.fed) / .4; c.drawImage(o.pic('poop'), e.x - 14, top + u * e.r - 14, 28 * (1 - u * .6), 28 * (1 - u * .6)); }
    if (e.scrap && t - e.scrap.at < .35) { const u = (t - e.scrap.at) / .35; oval(c, e.scrap.x + (e.x - e.scrap.x) * u, e.scrap.y + (e.y - e.scrap.y) * u, 13 * (1 - u * .5), 11 * (1 - u * .5), e.scrap.color); }
    if (e.purse > 0) { c.drawImage(o.pic('moneybag'), e.x + e.r * .8, top - 10, 30, 30); c.font = '900 14px system-ui'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText(e.purse, e.x + e.r * .8 + 15, top + 30); c.fillStyle = '#ffe25e'; c.fillText(e.purse, e.x + e.r * .8 + 15, top + 30); }
  }

  /** A fallen boss. u runs from 0 to 1 over DYING seconds. Each body has its own last scene; with motion turned down it only fades. */
  function drawDeath(c, g, u, o) {
    const b = BODIES[g.def.id], f = fileOf(g.def.id), face = g.face || 1, z = g.r / 50 * 1.02 * (b.fit || 1), p = { ...REST, t: u * DYING + 2, ph: g.phase || 4, look: [.3, .2], hit: 0, wind: 0, u, calm: !!o.calm, sway: sin(u * 30) * (1 - u), dying: true }; c.save(); c.translate(g.x, g.y); c.scale(z * face, z); c.translate(0, b.low || 0); kit.calm = K.calm = o.calm; feel(g.def, { ...p, hit: 1 }, f); mirror(face < 0);
    const me = (q = {}) => { const a = (q.a ?? 1) * c.globalAlpha; if (a <= .01 || (q.k ?? 1) <= .01) return; c.save(); const was = c.globalAlpha; c.globalAlpha = a; c.translate(q.x || 0, (q.y || 0) + (q.px || 0)); c.rotate(q.r || 0); const k = q.k ?? 1; c.scale(k * (q.sx ?? 1), k * (q.sy ?? 1)); if (q.clip) { c.beginPath(); c.rect(...q.clip); c.clip(); } sheet(c, s => b.draw(s, g.def.color, { ...p, ...q.p }), s => { if (!b.clean && !g.def.monster) scar(s, g.def.id, min(3, p.ph)); }); c.globalAlpha = was; c.restore(); };
    if (o.calm) { c.globalAlpha = 1 - u; me(); } else if (b.die) b.die(c, g.def.color, p, u, me); else me({ a: 1 - u });
    mirror(false); unfeel(); c.restore(); c.globalAlpha = 1; if (u < .18 && !o.calm) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, l = g.r * (.8 + u * 9); star(c, g.x + cos(a) * l, g.y + sin(a) * l, 14 * (1 - u * 5.5), '#fff6c8'); }
  }
  /** Drifting odds and ends across the screen while one of the later bosses is around. */
  function ambience(c, e, t, o, view) {
    if (o.calm || e.late < 2 || e.entry > t) return; const f = fileOf(e.def.id), bits = (f.bits || 'poop').split(' '), n = 5 + e.late * 2 + (e.phase || 1) * 2; c.globalAlpha = .2; for (let i = 0; i < n; i++) { const u = (t * (.05 + rnd(i) * .05) * (e.phase || 1) + rnd(i + 40)) % 1, x = view.ox + (((rnd(i + 80) * 2 - 1) + sin(t * .4 + i) * .1) * view.vx), y = view.oy - view.vy - 40 + u * (view.vy * 2 + 80), z = 24 + rnd(i) * 20; c.save(); c.translate(x, y); c.rotate(t * (rnd(i) - .5) * 2); c.drawImage(o.pic(bits[i % bits.length]), -z / 2, -z / 2, z, z); c.restore(); } c.globalAlpha = 1;
  }
  return { RIGS, BODIES, still, drawBoss, drawDeath, ambience, TINT };
};
/** How long a fallen boss stays on screen. */
export const DYING = 2.8;
