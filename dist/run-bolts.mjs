// What enemies throw. Every shot keeps the same red outline, because red is what says "this hurts";
// the picture inside it belongs to whoever threw it, and a coloured trail hints at the ailment it carries.
const TAU = Math.PI * 2, RED = '#ff3b5f', DARK = '#5c0f26';
const p = (c, d, fill, ink = '#2a1c30', w = 5) => { const q = new Path2D(d); c.lineJoin = c.lineCap = 'round'; if (w) { c.strokeStyle = ink; c.lineWidth = w * 2; c.stroke(q); } c.fillStyle = fill; c.fill(q); };
const dot = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };
const blob = (fill, shine) => c => { p(c, 'M-4 -34Q14 -38 22 -22Q40 -16 32 4Q36 24 16 26Q4 40 -10 28Q-34 30 -30 8Q-40 -10 -22 -18Q-20 -34 -4 -34Z', fill); dot(c, -9, -12, 8, shine); dot(c, 10, 9, 5, shine); };
/** Pictures drawn for this; everything else is one of the game's icons. They fit a radius of about 38. */
const DRAWN = {
  arrow: c => { for (const [s, w] of [['#2a1c30', 15], ['#d9a866', 6]]) { c.lineCap = 'round'; c.strokeStyle = s; c.lineWidth = w; c.stroke(new Path2D('M-26 0H18')); } p(c, 'M34 0L20 -17Q10 -20 10 -8Q10 4 34 20Z', '#ff8fb8'); p(c, 'M-22 0L-36 -13H-22L-12 0L-22 13H-36Z', '#fff'); },
  rubble: c => { p(c, 'M-28 -20L6 -34L32 -12L26 20L-4 34L-32 14Z', '#f3efe6'); p(c, 'M-12 -10L6 -18L10 0L-6 8Z', '#c5bed0', '', 0); },
  lash: c => { p(c, 'M-32 -8Q-20 -26 0 -26Q20 -26 32 -8Q20 14 0 14Q-20 14 -32 -8Z', '#f7b6e8'); dot(c, 0, -6, 11, '#2a1c30'); dot(c, -3, -9, 4, '#fff'); for (const x of [-22, 0, 22]) p(c, `M${x - 3} 12L${x} 28L${x + 4} 12Z`, '#2a1c30', '', 0); },
  fuse: c => { p(c, 'M-34 -13H34V13H-34Z', '#d6f3ff'); p(c, 'M-34 -13H-20V13H-34ZM20 -13H34V13H20Z', '#c98745', '#2a1c30', 3); for (const [s, w] of [['#2a1c30', 7], ['#ffd24a', 3]]) { c.strokeStyle = s; c.lineWidth = w; c.stroke(new Path2D('M-18 0L-6 -6L4 6L18 0')); } },
  parcel: c => { p(c, 'M-28 -24H28V26H-28Z', '#d9a866'); p(c, 'M-6 -24H6V26H-6Z', '#d8433a', '', 0); p(c, 'M10 4H24V18H10Z', '#fff', '', 0); },
  clip: c => { for (const [s, w] of [['#2a1c30', 17], ['#8fc4ff', 7]]) { c.lineCap = 'round'; c.strokeStyle = s; c.lineWidth = w; c.stroke(new Path2D('M12 -14V16Q12 28 0 28Q-13 28 -13 16V-18Q-13 -31 2 -31Q22 -31 22 -16V18')); } },
  coffee: c => { p(c, 'M0 -38Q30 -2 26 14Q20 36 0 36Q-20 36 -26 14Q-30 -2 0 -38Z', '#7a4a28'); p(c, 'M-14 8Q-14 24 0 27Q-8 18 -8 6Z', '#d9a878', '', 0); },
  can: c => { p(c, 'M-22 -26H22V28H-22Z', '#e8745a'); p(c, 'M-22 -8H22V12H-22Z', '#fff3d8', '', 0); p(c, 'M-22 -28Q0 -36 22 -28Q0 -18 -22 -28Z', '#dfe8ee', '#2a1c30', 3); },
  gumball: c => { dot(c, 0, 0, 34, '#2a1c30'); dot(c, 0, 0, 28, '#4fc3f0'); dot(c, -9, -10, 8, '#e4f8ff'); },
  plate2: c => { dot(c, 0, 0, 36, '#2a1c30'); dot(c, 0, 0, 30, '#5b6480'); dot(c, 0, 0, 20, '#3a4152'); dot(c, 0, 0, 9, '#dfe8ee'); },
  staple: c => { c.lineCap = 'square'; c.lineJoin = 'miter'; for (const [s, w] of [['#2a1c30', 24], ['#dfe8ee', 13]]) { c.strokeStyle = s; c.lineWidth = w; c.stroke(new Path2D('M-27 20V-14H27V20')); } },
  egg: c => { p(c, 'M0 -36Q30 -20 29 8Q26 34 0 34Q-26 34 -29 8Q-30 -20 0 -36Z', '#fff6e0'); dot(c, -9, -8, 7, '#fff'); for (const [x, y] of [[10, 4], [-7, 17], [13, -13]]) dot(c, x, y, 4, '#c99a6a'); },
  fry: c => { p(c, 'M-34 -9L30 -15L34 9L-30 15Z', '#ffcf4d'); p(c, 'M-26 -3L25 -8L26 -2L-26 3Z', '#ffe89a', '', 0); },
  bean: c => { p(c, 'M-30 -8Q-26 -30 -4 -22Q6 -18 16 -24Q36 -26 34 -4Q30 26 -4 26Q-34 24 -30 -8Z', '#c8743a'); p(c, 'M-18 -8Q-14 -16 -5 -13Q-13 -9 -14 -2Q-18 -2 -18 -8Z', '#f0b07a', '', 0); },
  cherry: c => { for (const w of [13, 6]) { c.strokeStyle = w > 6 ? '#2a1c30' : '#8fd04a'; c.lineWidth = w; c.stroke(new Path2D('M0 4Q0 -20 18 -32')); } dot(c, 0, 10, 29, '#2a1c30'); dot(c, 0, 10, 24, '#ff9ac0'); dot(c, -8, 2, 8, '#fff'); },
  price: c => { p(c, 'M-34 0L-14 -24H32V24H-14Z', '#ffe45c'); dot(c, -14, 0, 6, '#2a1c30'); p(c, 'M2 -10H22M2 8H22', '#0000', '#2a1c30', 3); },
  tile: c => { p(c, 'M-28 -28H28V28H-28Z', '#f4f7fa'); p(c, 'M-15 0L-4 12L16 -13', '#0000', '#27a35a', 5); },
  hook: c => { for (const [k, w] of [['#2a1c30', 22], ['#dfe8ee', 11]]) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D('M12 -28V10Q12 28 -5 28Q-22 28 -22 8L-10 14')); } },
  snowball: c => { dot(c, 0, 0, 35, '#2a1c30'); dot(c, 0, 0, 29, '#8fcdea'); dot(c, -5, -5, 23, '#f4fcff'); dot(c, 9, 4, 5, '#b9e2f4'); dot(c, -8, 8, 4, '#b9e2f4'); },
  zap: c => { dot(c, 0, 0, 34, '#2a1c30'); dot(c, 0, 0, 28, '#8a4dff'); dot(c, 0, 0, 17, '#dcc6ff'); dot(c, 0, 0, 8, '#fff'); },
  tear: c => { p(c, 'M0 -38Q30 -2 26 14Q20 36 0 36Q-20 36 -26 14Q-30 -2 0 -38Z', '#6fd0ff'); p(c, 'M-14 8Q-14 24 0 27Q-8 18 -8 6Z', '#e4f8ff', '', 0); },
  goo: blob('#9bd43f', '#e2ffa0'), grease: blob('#f0c24a', '#fff0b0'), wax: blob('#ff9b3d', '#ffe0a8'), mud: blob('#9a6236', '#d9a878'),
};
const THROWS = {
  spritz: 'tear', fries: 'fry', imp: 'flame', snowman: 'snowball', mask: 'goo', snakeeyes: 'dice', slot: 'cherry', meanduck: 'tear', beans: 'bean', pricegun: 'price', phish: 'hook', captcha: 'tile', beaker: 'goo', stapler: 'staple', speaker: 'note', ketchup: 'grease', waxman: 'wax', raygun: 'zap',
  teal: 'tire', janitor: 'tear', inspector: 'paper', plumber: 'nut', throne: 'bolt', coach: 'whistle', flylord: 'goo', chef: 'egg', sludge: 'grease', kraken: 'tear', yeti: 'snowball', phantom: 'skull', baby: 'tear', unicorn: 'star', devil: 'flame', ufo: 'zap', pitboss: 'chip', ladyluck: 'card', hardeight: 'dice', bigone: 'rock', lifeguard: 'floaty', carl: 'tear', filter: 'goo', butcher: 'bone', queen: 'price', manager: 'paper', checkout: 'zap', loading: 'hourglass', troll: 'rage', bluescreen: 'monitor', deadpixel: 'pixel',
  professor: 'flask', hr: 'paper', copier: 'paper', auditor: 'clip', treadmill: 'shoe', spotter: 'plate2', bouncer: 'tag', dj: 'note', honeywagon: 'goo', waitress: 'coffee', fryer: 'fry', patty: 'fry', sampler: 'cheese', forklift: 'can', exterminator: 'gas', pipes: 'nut', sunburn: 'tear', sandcastle: 'shell', doris: 'floaty', slide: 'floaty', penguin: 'fishbone', skier: 'snowball', icefisher: 'hook', resurfacer: 'snowball', ghosthunter: 'zap', mummy: 'roll', count: 'fangs', tub: 'tear', gingerbread: 'candy', gumball: 'gumball', cake: 'cherry', magician: 'card', astronaut: 'tear', vactoilet: 'zap', meteorshower: 'rock', blackhole: 'rock', firewall: 'flame', pepper: 'flame', cerberus: 'bone', ferryman: 'coin', dryer: 'steam',
  ceo: 'briefcase', rocker: 'note', meatloaf: 'fork', whale: 'tear', icecream: 'ice', larry: 'eye', tooth: 'fangs', hal: 'zap', nana: 'flame', house: 'chip', warmspot: 'steam', rotisserie: 'bone', history: 'eye',
  cherub: 'arrow', gorgonzola: 'cheese', bust: 'rubble', humancondition: 'ticket', seatsaver: 'lash', slottech: 'fuse', hermes: 'parcel', midas: 'coin', medusa: 'snake', atlas: 'seven', zeus: 'bolt', hades: 'ticket', typhon: 'coin',
  superbug: 'goo', board: 'briefcase', portatitan: 'mud', buffet: 'fry', blackfriday: 'price', mainline: 'nut', browntide: 'shell', quackzilla: 'flame', dumpmoth: 'snowball', grimwiper: 'skull', sugarcrash: 'candy', highroller: 'chip', uranus: 'rock', thecloud: 'cursor', numberthree: 'flame',
};
const TRAIL = { smelly: '#b4e34d', clogged: '#b4e34d', cold: '#a8ecff', soaked: '#6fd0ff', feverish: '#ffb03d', sticky: '#ffd95a', slippery: '#ffd95a', spooked: '#d0b0ff', dizzy: '#ffe9f4', reversed: '#d0b0ff', shrunk: '#d0b0ff' };
const POINTED = new Set(['fry', 'staple', 'tear', 'cursor', 'fork', 'price']), UPRIGHT = new Set(['skull', 'flame', 'monitor', 'eye', 'steam', 'hourglass']);
export const thrown = def => THROWS[def?.id] || 'goo';
const made = new Map(), SIZE = 112;
function sprite(name, boss, kit) {
  const key = name + boss; if (made.has(key)) return made.get(key);
  const make = () => { const v = document.createElement('canvas'); v.width = v.height = SIZE; return v; }, art = make(), a = art.getContext('2d'); a.translate(SIZE / 2, SIZE / 2);
  if (DRAWN[name]) DRAWN[name](a); else a.drawImage(kit.picture(name, 96), -40, -40, 80, 80);
  // The outline is the picture's own silhouette, stamped in a circle: dark red outside, bright red inside.
  const out = make(), o = out.getContext('2d'), tint = colour => { const v = make(), q = v.getContext('2d'); q.drawImage(art, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = colour; q.fillRect(0, 0, SIZE, SIZE); return v; }, ring = (v, r) => { for (let i = 0; i < 20; i++) o.drawImage(v, Math.cos(i / 20 * TAU) * r, Math.sin(i / 20 * TAU) * r); };
  ring(tint(DARK), boss ? 14 : 11); ring(tint(RED), boss ? 10 : 7); o.drawImage(art, 0, 0); made.set(key, out); return out;
}
export function foeShots(c, list, t, kit, seen) {
  // Trails are gathered into one path per colour and step, which is far cheaper than one circle at a time.
  const trails = new Map();
  for (const b of list) { const hint = TRAIL[b.ail]; if (!hint || !seen(b)) continue; if (!trails.has(hint)) trails.set(hint, []); trails.get(hint).push(b); }
  for (const [hint, shots] of trails) { c.fillStyle = hint; for (let i = 1; i <= 3; i++) { c.globalAlpha = .95 - i * .2; c.beginPath(); for (const b of shots) { const v = Math.hypot(b.vx, b.vy) || 1, d = b.r * (1.35 + i * .75), x = b.x - b.vx / v * d, y = b.y - b.vy / v * d, q = b.r * (.78 - i * .15); c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } c.fill(); } }
  c.globalAlpha = 1;
  for (const b of list) if (seen(b)) { const name = b.look || thrown(b.by), z = b.r * (b.by?.quote ? 4.1 : 4.7), a = POINTED.has(name) ? Math.atan2(b.vy, b.vx) + (name === 'tear' ? -Math.PI / 2 : name === 'price' ? Math.PI : 0) : UPRIGHT.has(name) ? 0 : b.x * .012 + t * 2.4; c.save(); c.translate(b.x, b.y); c.rotate(a); c.drawImage(sprite(name, b.by?.quote ? 1 : 0, kit), -z / 2, -z / 2, z, z); c.restore(); }
}
