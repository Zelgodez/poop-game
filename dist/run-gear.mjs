// What the bosses leave behind, drawn. Every shape takes two colors and an icon, so each boss gets its own.
// As in run-extras.mjs: the butt has r = 78, hat brims sit near (0, -66), eyes near (+-44, -20).
// FRONT is painted over the butt, BEHIND under it. Trails and auras move, so they are drawn live (see trail, aura).
import { tools } from './run-cast2.mjs';
const TAU = Math.PI * 2;

export const gear = kit => {
  const { INK, oval, ink, circle, box, poly, stroke, star } = kit, { sh, li, at, poo } = tools(kit);
  const two = fn => { for (const s of [-1, 1]) fn(s); };
  const icon = (c, name, x, y, size = 40, rot = 0) => { if (name) at(c, x, y, 1, () => c.drawImage(kit.picture(name, 96), -size / 2, -size / 2, size, size), rot); };
  /** A line with an ink edge. */
  const rope = (c, w, color, d) => { li(c, INK, w + 8, d); li(c, color, w, d); };
  const arms = c => li(c, INK, 11, 'M-92 -28L-70 -24M92 -28L70 -24M-16 -20Q0 -29 16 -20');
  /** Something laid out along the collar line, n pieces from left to right. */
  const beads = (n, dip, fn) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), x = -72 + u * 144; fn(x, -46 + Math.sin(u * Math.PI) * dip, u, i); } };
  /** The body from the hips down, for anything worn like trousers. */
  const SEAT = 'M-86 2Q-88 52 -46 62Q-14 66 0 52Q14 66 46 62Q88 52 86 2Q0 22 -86 2Z', CHEST = 'M-84 -40Q0 -22 84 -40Q92 14 66 46Q38 68 0 52Q-38 68 -66 46Q-92 14 -84 -40Z';
  const cape = (c, a, b, tatter) => { sh(c, tatter ? 'M-50 -62Q-122 30 -130 96L-104 78L-86 108L-60 82L-34 112L0 84L34 112L60 82L86 108L104 78L130 96Q122 30 50 -62Z' : 'M-50 -60Q-112 40 -126 98Q-86 84 -60 102Q-30 86 0 104Q30 86 60 102Q86 84 126 98Q112 40 50 -60Z', a); li(c, b, 6, 'M-70 -20Q-104 40 -112 82M70 -20Q104 40 112 82M-46 20Q-66 60 -66 88M46 20Q66 60 66 88'); };
  const clasp = (c, a, b) => { sh(c, 'M-56 -62Q0 -40 56 -62L52 -48Q0 -26 -52 -48Z', a, 3); circle(c, 0, -42, 9); ink(c, b, 3); };

  const FRONT = {
    // ---- On top
    bob(c, a, b) { sh(c, 'M-84 -14Q-96 -104 0 -108Q96 -104 84 -14Q62 -14 62 -46Q0 -78 -62 -46Q-62 -14 -84 -14Z', a); li(c, b, 6, 'M-62 -84Q-20 -104 24 -96M-74 -58Q-60 -78 -40 -84'); },
    beehive(c, a, b) { sh(c, 'M-44 -58Q-58 -108 -30 -134Q0 -160 30 -134Q58 -108 44 -58Q0 -74 -44 -58Z', a); li(c, b, 6, 'M-44 -80Q0 -64 44 -80M-42 -102Q0 -86 42 -102M-32 -124Q0 -110 32 -124'); },
    box2(c, a, b, i) { sh(c, 'M-42 -58L-46 -118H46L42 -58Z', a); sh(c, 'M-46 -118L-34 -132H58L46 -118Z', b, 3); icon(c, i, 0, -88, 44); },
    brim(c, a, b) { rope(c, 10, a, 'M-52 -52Q0 -82 52 -52'); sh(c, 'M-50 -56Q0 -84 50 -56Q76 -42 80 -26Q0 -60 -80 -26Q-76 -42 -50 -56Z', a + 'cc'); li(c, b, 5, 'M-54 -42Q-20 -58 12 -58'); },
    band(c, a, b, i) { sh(c, 'M-76 -52Q0 -36 76 -52L79 -32Q0 -14 -79 -32Z', a); li(c, b, 5, 'M-76 -42Q0 -26 76 -42'); icon(c, i, 0, -34, 32); },
    muffs(c, a, b) { rope(c, 8, b, 'M-80 -30Q-76 -112 0 -112Q76 -112 80 -30'); two(s => { box(c, s * 84 - 17, -56, 34, 54, 13); ink(c, a); box(c, s * 84 - 9, -46, 18, 34, 8); ink(c, b, 3); }); },
    hard(c, a, b, i) { sh(c, 'M-48 -60Q-52 -112 0 -114Q52 -112 48 -60Z', a); sh(c, 'M-12 -62Q-14 -106 0 -114Q14 -106 12 -62Z', b, 0); box(c, -60, -68, 120, 13, 6); ink(c, a); icon(c, i, 26, -84, 28); },
    bun(c, a, b) { sh(c, 'M-62 -56Q-66 -118 0 -120Q66 -118 62 -56Q0 -44 -62 -56Z', a); for (const [x, y] of [[-32, -88], [-10, -104], [14, -90], [34, -100], [40, -74], [-44, -70]]) oval(c, x, y, 5, 3, b, x * .02); sh(c, 'M-66 -56Q-50 -44 -34 -54Q-16 -42 0 -54Q16 -42 34 -54Q50 -44 66 -56Q0 -40 -66 -56Z', '#79c34d', 3); },
    orbithat(c, a, b, i) { poly(c, [-40, -60], [-48, -104], [-22, -84], [0, -116], [22, -84], [48, -104], [40, -60]); ink(c, a); two(s => { circle(c, s * 22, -72, 6); ink(c, b, 3); }); c.beginPath(); c.ellipse(0, -90, 76, 15, -.12, 0, TAU); c.strokeStyle = b; c.lineWidth = 5; c.stroke(); icon(c, i, -72, -80, 30); icon(c, i, 64, -104, 22); },
    globe(c, a, b, i) { circle(c, 0, -14, 96); c.fillStyle = b + '3a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 16; c.stroke(); c.strokeStyle = a; c.lineWidth = 8; c.stroke(); li(c, '#fffc', 9, 'M-66 -50Q-52 -80 -26 -88'); box(c, -58, 66, 116, 18, 8); ink(c, a); icon(c, i, 66, 48, 30); },
    pipehat(c, a, b) { box(c, -15, -132, 30, 74, 5); ink(c, a); box(c, -22, -138, 44, 15, 5); ink(c, b); box(c, -30, -70, 60, 14, 5); ink(c, b); li(c, '#fff8', 5, 'M-6 -118V-76'); for (const [x, y, r] of [[4, -156, 12], [18, -170, 9]]) { circle(c, x, y, r); c.fillStyle = '#e4eaeecc'; c.fill(); } },
    straw(c, a, b) { c.beginPath(); c.ellipse(0, -62, 88, 17, 0, 0, TAU); ink(c, a); sh(c, 'M-40 -66Q-42 -108 0 -110Q42 -108 40 -66Q0 -54 -40 -66Z', a); li(c, b, 9, 'M-40 -72Q0 -60 40 -72'); li(c, '#0002', 3, 'M-70 -60L-56 -52M-30 -52L-22 -46M30 -52L22 -46M70 -60L56 -52M-24 -100L20 -84M-28 -86L4 -76'); },
    bucket2(c, a, b) { sh(c, 'M-34 -118H34L46 -60H-46Z', a); two(s => { box(c, s * 25 - 9, -134, 18, 20, 3); ink(c, a); }); box(c, -9, -134, 18, 20, 3); ink(c, a); rope(c, 5, b, 'M-42 -76Q0 -40 42 -76'); li(c, INK, 6, 'M0 -134V-160'); sh(c, 'M0 -162L28 -152L0 -142Z', b, 3); },
    flowers(c, a, b) { sh(c, 'M-62 -44Q-64 -108 0 -110Q64 -108 62 -44Q0 -72 -62 -44Z', a); for (const [x, y, k] of [[-40, -70, 1], [-18, -94, 1.1], [16, -78, 1.1], [42, -72, .9], [22, -104, .85]]) at(c, x, y, k, () => { for (let i = 0; i < 5; i++) { const q = i / 5 * TAU; oval(c, Math.cos(q) * 9, Math.sin(q) * 9, 8, 8, INK); } for (let i = 0; i < 5; i++) { const q = i / 5 * TAU; oval(c, Math.cos(q) * 8, Math.sin(q) * 8, 6.5, 6.5, '#fff'); } oval(c, 0, 0, 5, 5, b); }); },
    wavehat(c, a, b) { sh(c, 'M-60 -48Q-72 -120 -8 -134Q56 -142 60 -100Q60 -78 38 -80Q46 -100 24 -100Q-2 -98 6 -74Q22 -54 60 -50Q0 -70 -60 -48Z', a); li(c, b, 7, 'M-46 -66Q-46 -112 0 -120Q32 -124 44 -108'); },
    crown(c, a, b, i) { sh(c, 'M-46 -58L-54 -112L-26 -88L0 -124L26 -88L54 -112L46 -58Q0 -48 -46 -58Z', a); li(c, b, 7, 'M-44 -68Q0 -58 44 -68'); for (const [x, y] of [[-54, -114], [0, -126], [54, -114]]) { circle(c, x, y, 7); ink(c, b, 3); } icon(c, i, 0, -84, 32); },
    beanie2(c, a, b) { sh(c, 'M-52 -56Q-54 -112 0 -114Q54 -112 52 -56Z', a); sh(c, 'M-58 -54Q0 -38 58 -54L56 -74Q0 -60 -56 -74Z', b); li(c, '#0002', 4, 'M-36 -66V-50M-18 -62V-46M0 -60V-44M18 -62V-46M36 -66V-50'); circle(c, 0, -120, 16); ink(c, b); },
    trapper(c, a, b) { two(s => { sh(c, `M${s * 46} -66Q${s * 92} -64 ${s * 84} 4Q${s * 74} 22 ${s * 62} 2Q${s * 62} -34 ${s * 40} -50Z`, a); }); sh(c, 'M-50 -56Q-54 -110 0 -112Q54 -110 50 -56Z', a); sh(c, 'M-56 -52Q-60 -90 -34 -86Q0 -100 34 -86Q60 -90 56 -52Q0 -66 -56 -52Z', b); },
    sirenhat(c, a, b) { box(c, -44, -70, 88, 16, 6); ink(c, '#3a3f52'); sh(c, 'M-28 -70V-98Q-28 -118 0 -118Q28 -118 28 -98V-70Z', a); sh(c, 'M-13 -74V-96Q-10 -106 0 -106Q10 -106 13 -96V-74Z', b, 0); for (const [x, y, x2, y2] of [[-44, -106, -62, -116], [44, -106, 62, -116], [0, -130, 0, -148], [-24, -126, -34, -142], [24, -126, 34, -142]]) stroke(c, b, 6, [x, y], [x2, y2]); },
    cap2(c, a, b, i) { sh(c, 'M-50 -56Q-52 -108 0 -110Q52 -108 50 -56Z', a); sh(c, 'M-50 -62Q0 -46 88 -54Q72 -74 38 -74Q-10 -76 -50 -62Z', b); icon(c, i, 0, -86, 38); },
    cap3(c, a, b) { sh(c, 'M-70 -38Q-78 -108 0 -112Q78 -108 70 -38Q0 -74 -70 -38Z', a); c.setLineDash([3, 13]); li(c, b, 13, 'M-68 -44Q0 -78 68 -44'); c.setLineDash([]); for (const [x, y, r] of [[-34, -80, 7], [4, -96, 8], [36, -78, 6], [-10, -76, 5]]) oval(c, x, y, r, r * .8, b); },
    pharaoh(c, a, b) { two(s => { sh(c, `M${s * 38} -76Q${s * 92} -60 ${s * 88} 26L${s * 56} 30Q${s * 64} -30 ${s * 40} -54Z`, a); li(c, b, 7, `M${s * 60} -56L${s * 78} -48M${s * 62} -34L${s * 86} -28M${s * 62} -12L${s * 88} -8M${s * 60} 10L${s * 88} 12`); }); sh(c, 'M-58 -52Q-58 -112 0 -114Q58 -112 58 -52Q0 -74 -58 -52Z', a); li(c, b, 8, 'M-34 -100L-40 -66M34 -100L40 -66M0 -110V-70'); sh(c, 'M-10 -74Q-14 -118 0 -130Q14 -118 10 -74Z', '#5fae48', 3); two(s => oval(c, s * 4, -112, 2.4, 3, INK)); },
    peak(c, a, b) { sh(c, 'M-78 -34Q-86 -110 0 -112Q86 -110 78 -34Q66 -66 36 -64Q12 -62 0 -34Q-12 -62 -36 -64Q-66 -66 -78 -34Z', a); li(c, b, 6, 'M-52 -86Q-26 -100 -4 -98M20 -96Q44 -92 56 -80'); },
    hood2(c, a, b) { sh(c, 'M-90 0Q-106 -118 0 -128Q106 -118 90 0Q74 14 66 -12Q62 -62 0 -66Q-62 -62 -66 -12Q-74 14 -90 0Z', a); li(c, b, 7, 'M-74 -34Q-72 -92 -14 -106M74 -34Q72 -92 14 -106'); },
    tier(c, a, b, i) { sh(c, 'M-48 -56V-90H48V-56Q0 -44 -48 -56Z', a); sh(c, 'M-30 -90V-118H30V-90Z', a); c.setLineDash([1, 14]); li(c, b, 11, 'M-46 -88H48M-28 -117H30'); c.setLineDash([]); icon(c, i, 0, -134, 34); },
    fedora(c, a, b) { c.beginPath(); c.ellipse(0, -64, 72, 14, -.04, 0, TAU); ink(c, a); sh(c, 'M-40 -68Q-42 -116 -14 -112Q0 -102 14 -112Q42 -116 40 -68Q0 -56 -40 -68Z', a); li(c, b, 10, 'M-40 -74Q0 -62 40 -74'); },
    tophat2(c, a, b, i) { sh(c, 'M-32 -66L-40 -138Q0 -148 40 -138L32 -66Z', a); sh(c, 'M-34 -84H34L32 -68H-32Z', b, 0); c.beginPath(); c.ellipse(0, -64, 60, 12, 0, 0, TAU); ink(c, a); icon(c, i, 0, -110, 40); },
    hosehat(c, a, b) { for (let i = 0; i < 5; i++) { const x = -44 + i * 20, h = [40, 60, 72, 60, 42][i]; rope(c, 13, a, `M${x} -60Q${x - 10} ${-60 - h * .6} ${x + 8} ${-60 - h}`); oval(c, x + 8, -60 - h, 9, 6, INK); } rope(c, 9, b, 'M-56 -58Q0 -48 56 -58'); },
    showerhat(c, a, b) { rope(c, 9, a, 'M60 -40Q104 -120 34 -130'); sh(c, 'M-2 -146Q32 -152 46 -124L-26 -106Q-24 -132 -2 -146Z', a); for (const [x, y] of [[-20, -88], [2, -94], [24, -98], [-14, -68], [10, -74]]) { sh(c, `M${x} ${y - 9}Q${x + 7} ${y + 2} ${x} ${y + 7}Q${x - 7} ${y + 2} ${x} ${y - 9}Z`, b, 2.5); } },
    flamehat(c, a, b) { sh(c, 'M-48 -56Q-62 -92 -42 -118Q-36 -98 -24 -96Q-30 -130 0 -152Q4 -122 18 -106Q28 -118 30 -132Q58 -100 48 -56Q0 -44 -48 -56Z', a); sh(c, 'M-26 -58Q-32 -84 -16 -98Q-8 -84 0 -112Q12 -90 18 -84Q24 -90 26 -96Q36 -78 26 -58Q0 -50 -26 -58Z', b, 0); },
    stem(c, a, b) { sh(c, 'M-60 -54Q-48 -94 0 -94Q48 -94 60 -54Q40 -64 28 -50Q14 -66 0 -50Q-14 -66 -28 -50Q-40 -64 -60 -54Z', a); rope(c, 13, a, 'M0 -92Q2 -124 28 -136'); oval(c, 28, -138, 9, 6, b, .4); },
    windhat(c, a, b) { sh(c, 'M-50 -52Q-56 -92 -20 -98Q30 -112 96 -140Q72 -112 58 -104Q84 -104 108 -112Q84 -86 60 -80Q78 -76 92 -78Q66 -56 48 -52Q0 -66 -50 -52Z', a); li(c, b, 5, 'M-32 -72Q20 -92 62 -108M-22 -62Q30 -78 66 -90'); },
    curls(c, a, b) { const p = [[-62, -50, 22], [62, -50, 22], [-54, -82, 24], [54, -82, 24], [-26, -104, 25], [26, -104, 25], [0, -86, 24]]; for (const [x, y, r] of p) oval(c, x, y, r + 5, r + 5, INK); for (const [x, y, r] of p) oval(c, x, y, r, r, a); for (const [x, y] of [[-54, -84], [26, -106], [56, -80]]) li(c, b, 5, `M${x - 9} ${y}Q${x} ${y - 12} ${x + 9} ${y}Q${x + 4} ${y + 9} ${x - 2} ${y + 2}`); },
    halo2(c, a, b, i) { c.beginPath(); c.ellipse(0, -112, 50, 16, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 21; c.stroke(); c.strokeStyle = a; c.lineWidth = 13; c.stroke(); li(c, b, 4, 'M-44 -114Q0 -136 44 -114'); icon(c, i, -50, -112, 24, -.4); icon(c, i, 50, -112, 24, .4); icon(c, i, 0, -130, 26); },
    points(c, a, b) { two(s => { sh(c, `M${s * 24} -62Q${s * 28} -116 ${s * 66} -130Q${s * 78} -82 ${s * 62} -46Z`, a); sh(c, `M${s * 38} -68Q${s * 42} -98 ${s * 60} -110Q${s * 66} -80 ${s * 56} -58Z`, b, 0); }); },
    bigear(c, a, b) { two(s => { rope(c, 6, b, `M${s * 62} -40L${s * 104} -76`); sh(c, `M${s * 96} -62Q${s * 86} -86 ${s * 106} -96Q${s * 128} -98 ${s * 126} -78Q${s * 120} -58 ${s * 96} -62Z`, a); }); },
    // ---- Over the eyes
    round(c, a, b) { arms(c); two(s => { circle(c, s * 42, -20, 27); ink(c, a, 6); circle(c, s * 42, -20, 19); c.fillStyle = b; c.fill(); li(c, '#fffa', 5, `M${s * 42 - 11} -24Q${s * 42 - 6} -33 ${s * 42 + 3} -33`); }); },
    square(c, a, b) { arms(c); two(s => { box(c, s * 42 - 28, -39, 56, 39, 7); ink(c, a, 5); box(c, s * 42 - 21, -32, 42, 25, 4); c.fillStyle = b; c.fill(); oval(c, s * 40, -18, 6, 7, INK); li(c, '#fff', 4, `M${s * 42 - 15} -20L${s * 42 - 7} -29`); }); },
    goggles2(c, a, b) { rope(c, 9, a, 'M-92 -30Q0 -48 92 -30'); two(s => { box(c, s * 37 - 31, -46, 62, 50, 22); ink(c, a); box(c, s * 37 - 22, -38, 44, 34, 15); ink(c, b, 3); li(c, '#fff', 5, `M${s * 37 - 12} -22L${s * 37 - 2} -32`); }); },
    scope(c, a, b) { arms(c); box(c, -80, -42, 160, 42, 16); ink(c, b); box(c, -68, -31, 136, 20, 9); c.fillStyle = a + '44'; c.fill(); li(c, a, 8, 'M-58 -21H34'); oval(c, 52, -21, 8, 8, a); li(c, '#fff', 3, 'M-54 -24H-20'); },
    glow(c, a, b) { two(s => { sh(c, `M${s * 14} -10Q${s * 22} -44 ${s * 74} -46Q${s * 74} -4 ${s * 14} -10Z`, '#1b0a14'); sh(c, `M${s * 24} -16Q${s * 32} -36 ${s * 64} -38Q${s * 62} -12 ${s * 24} -16Z`, a, 0); oval(c, s * 46, -24, 8, 9, b); }); li(c, a + '88', 5, 'M-88 -52L-98 -60M88 -52L98 -60M-92 -34H-104M92 -34H104'); },
    bugeyes(c, a, b) { two(s => { c.beginPath(); c.ellipse(s * 42, -24, 34, 38, s * .2, 0, TAU); ink(c, a); for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) if (x * x + y * y < 7) oval(c, s * 42 + x * 11 + (y % 2) * 5, -24 + y * 12, 4.2, 4.6, b); }); },
    cat(c, a, b) { arms(c); two(s => { sh(c, `M${s * 10} -28Q${s * 40} -38 ${s * 84} -52Q${s * 78} 6 ${s * 42} 4Q${s * 12} 4 ${s * 10} -28Z`, a); sh(c, `M${s * 20} -23Q${s * 44} -30 ${s * 66} -36Q${s * 64} -4 ${s * 42} -4Q${s * 22} -4 ${s * 20} -23Z`, '#1b1530', 0); star(c, s * 74, -44, 8, b); li(c, '#fff9', 4, `M${s * 34} -12L${s * 44} -24`); }); },
    emblem(c, a, b, i) { arms(c); two(s => { circle(c, s * 42, -20, 30); ink(c, a, 6); circle(c, s * 42, -20, 23); c.fillStyle = b; c.fill(); icon(c, i, s * 42, -20, 36); }); },
    monocle2(c, a, b) { circle(c, 42, -20, 33); ink(c, a, 6); circle(c, 42, -20, 23); ink(c, '#14263a', 3); oval(c, 42, -20, 15, 15, b); oval(c, 42, -20, 5, 13, INK); oval(c, 35, -28, 5, 4, '#fff'); c.setLineDash([4, 6]); li(c, a, 5, 'M74 -10Q92 20 70 46'); c.setLineDash([]); },
    shutters2(c, a, b) { arms(c); two(s => { const d = `M${s * 12} -40H${s * 80}Q${s * 82} 2 ${s * 46} 4Q${s * 14} 2 ${s * 12} -40Z`; sh(c, d, b); c.save(); c.clip(new Path2D(d)); for (let y = -32; y < 6; y += 12) li(c, a, 6, `M-90 ${y}H90`); c.restore(); li(c, a, 5, d); }); },
    patch2(c, a, b) { rope(c, 10, a, 'M-82 -52Q0 -34 84 -16'); sh(c, 'M-66 -40Q-40 -48 -18 -34Q-14 -6 -40 0Q-66 -8 -66 -40Z', a); circle(c, 44, -16, 19); ink(c, b, 4); oval(c, 44, -15, 7, 8, INK); li(c, '#0002', 4, 'M-58 -30L-26 -20M-56 -16L-30 -10'); },
    alieneyes(c, a, b) { two(s => { sh(c, `M${s * 8} 2Q${s * 14} -48 ${s * 74} -54Q${s * 84} 0 ${s * 8} 2Z`, a); li(c, b, 5, `M${s * 26} -18Q${s * 38} -36 ${s * 60} -40`); oval(c, s * 30, -8, 5, 4, '#fff'); }); },
    galaxyeyes(c, a, b) { two(s => { circle(c, s * 42, -21, 31); ink(c, '#160c30'); for (let k = 0; k < 2; k++) { let d = ''; for (let i = 0; i < 20; i++) { const q = i * .32 + k * Math.PI, r = i * 1.35; d += `${i ? 'L' : 'M'}${(s * 42 + Math.cos(q) * r).toFixed(1)} ${(-21 + Math.sin(q) * r).toFixed(1)}`; } li(c, k ? b : a, 6, d); } oval(c, s * 42, -21, 5, 5, '#fff'); star(c, s * 42 + 14, -36, 6, '#fff'); }); },
    spiral2(c, a, b) { two(s => { circle(c, s * 42, -20, 29); ink(c, b); let d = ''; for (let i = 0; i < 34; i++) { const q = i * .45 * s, r = i * .74; d += `${i ? 'L' : 'M'}${(s * 42 + Math.cos(q) * r).toFixed(1)} ${(-20 + Math.sin(q) * r).toFixed(1)}`; } li(c, a, 6, d); }); },
    pixelshades(c, a, b) { const n = ['11111111111111', '01111100111110', '01b11100b11110', '00b1100001b100', '00011000001100'], q = 12; for (const e of [4, 0]) n.forEach((row, y) => [...row].forEach((v, x) => { if (v === '0') return; c.fillStyle = e ? INK : v === 'b' ? b : a; c.fillRect(-84 + x * q - e, -44 + y * q - e, q + e * 2 + .5, q + e * 2 + .5); })); },
    // ---- Around the mouth
    stachio(c, a, b) { sh(c, 'M0 12Q-16 -8 -42 6Q-66 20 -84 -4Q-92 -14 -82 -20Q-94 -10 -88 8Q-76 42 -36 36Q-10 34 0 20Q10 34 36 36Q76 42 88 8Q94 -10 82 -20Q92 -14 84 -4Q66 20 42 6Q16 -8 0 12Z', a); li(c, b, 4, 'M-62 22Q-38 26 -14 14M62 22Q38 26 14 14'); },
    beard(c, a, b) { sh(c, 'M-80 -8Q-60 12 -34 2Q-14 -8 0 6Q14 -8 34 2Q60 12 80 -8Q90 40 62 60Q54 84 36 68Q22 98 4 72Q-14 96 -30 70Q-50 86 -60 60Q-90 40 -80 -8Z', a); li(c, b, 6, 'M-52 22Q-50 42 -38 54M-18 26Q-20 48 -10 60M18 26Q20 48 14 62M52 22Q50 42 42 54'); oval(c, 0, 20, 13, 6, '#4b1420'); },
    gasmask(c, a, b) { rope(c, 9, a, 'M-90 -30Q0 -52 90 -30'); sh(c, 'M-62 -44Q0 -60 62 -44Q70 -4 38 14Q34 42 0 44Q-34 42 -38 14Q-70 -4 -62 -44Z', a); two(s => { circle(c, s * 31, -20, 18); ink(c, b, 4); li(c, '#fff', 4, `M${s * 31 - 8} -22Q${s * 31 - 4} -30 ${s * 31 + 2} -30`); circle(c, s * 42, 26, 17); ink(c, '#c3ccd4', 4); circle(c, s * 42, 26, 8); c.fillStyle = INK; c.fill(); }); box(c, -14, 12, 28, 20, 6); ink(c, '#c3ccd4', 3); li(c, INK, 3, 'M-6 16V28M0 16V28M6 16V28'); },
    fangs2(c, a, b) { sh(c, 'M-36 8Q0 22 36 8Q30 34 0 36Q-30 34 -36 8Z', b); two(s => { sh(c, `M${s * 10} 13L${s * 27} 10L${s * 21} 46Z`, a, 3); }); },
    tongue(c, a, b) { sh(c, 'M-34 8Q0 22 34 8Q28 26 0 28Q-28 26 -34 8Z', '#4b1420'); sh(c, 'M-17 18Q0 22 17 18Q26 58 12 76Q0 86 -12 76Q-26 58 -17 18Z', a); li(c, b, 4, 'M0 28V66'); },
    grill(c, a, b) { sh(c, 'M-46 4Q0 18 46 4Q50 30 34 38Q0 48 -34 38Q-50 30 -46 4Z', b); c.save(); c.clip(new Path2D('M-46 4Q0 18 46 4Q50 30 34 38Q0 48 -34 38Q-50 30 -46 4Z')); for (let x = -36; x <= 36; x += 18) li(c, a, 8, `M${x} 0V50`); li(c, INK, 4, 'M-48 24Q0 36 48 24'); c.restore(); },
    chew(c, a, b, i) { circle(c, 0, 22, 25); ink(c, a); circle(c, 0, 22, 16); ink(c, b, 3); icon(c, i, 0, 22, 30); li(c, '#fff9', 4, 'M-17 14Q-13 4 -4 2'); },
    nose(c, a, b) { sh(c, 'M-26 -4Q-22 -40 0 -42Q22 -40 26 -4Q30 22 0 24Q-30 22 -26 -4Z', a); two(s => oval(c, s * 10, 8, 5, 4, '#0005')); oval(c, -9, -22, 6, 9, b, .3); },
    beak(c, a, b) { sh(c, 'M-48 -4Q0 -26 48 -4Q60 18 0 32Q-60 18 -48 -4Z', a); sh(c, 'M-34 20Q0 36 34 20Q24 46 0 46Q-24 46 -34 20Z', a); li(c, b, 6, 'M-34 0Q0 -14 32 -2'); two(s => oval(c, s * 9, -4, 3, 4, INK)); },
    smile2(c, a, b) { sh(c, 'M-54 -4Q0 26 54 -4Q50 46 0 48Q-50 46 -54 -4Z', '#4b1420'); c.save(); c.clip(new Path2D('M-54 -4Q0 26 54 -4Q50 46 0 48Q-50 46 -54 -4Z')); box(c, -56, -6, 112, 27, 2); c.fillStyle = a; c.fill(); li(c, INK, 3, 'M-36 -4V22M-18 2V22M0 6V24M18 2V22M36 -4V22'); oval(c, 0, 48, 24, 13, b); c.restore(); },
    goatee(c, a, b) { sh(c, 'M-34 0Q-14 -10 0 2Q14 -10 34 0Q18 14 0 10Q-18 14 -34 0Z', a, 3); sh(c, 'M-20 26Q0 34 20 26Q18 60 0 78Q-18 60 -20 26Z', a); li(c, b, 4, 'M-6 36Q-6 52 0 64'); oval(c, 0, 20, 14, 5, '#4b1420'); },
    // ---- Around the collar
    tie(c, a, b, i) { sh(c, 'M-60 -56L-16 -66L0 -48L16 -66L60 -56L22 -34L0 -46L-22 -34Z', '#fff', 3); sh(c, 'M-11 -50H11L18 26L0 52L-18 26Z', a); li(c, b, 5, 'M-13 -20L12 -34M-15 0L13 -15M-15 20L15 4'); icon(c, i, 0, 26, 24); },
    chain(c, a, b, i) { rope(c, 8, a, 'M-72 -46Q0 40 72 -46'); c.setLineDash([2, 14]); li(c, b, 9, 'M-72 -46Q0 40 72 -46'); c.setLineDash([]); circle(c, 0, 8, 20); ink(c, a); icon(c, i, 0, 8, 34); },
    scarf(c, a, b) { sh(c, 'M-76 -56Q0 -24 76 -56L74 -32Q0 2 -74 -32Z', a); sh(c, 'M22 -22L52 -28L62 46L30 50Z', a); li(c, b, 6, 'M-60 -40Q0 -14 60 -40M32 0L56 -4M35 22L58 18M38 50V60M48 49V59M57 47V57'); },
    collar(c, a, b) { beads(9, 34, (x, y) => { circle(c, x, y, 17); ink(c, a); }); beads(9, 34, (x, y) => oval(c, x, y, 15, 15, a)); beads(8, 36, (x, y, u, i) => oval(c, x, y + 3, 5, 4, i % 2 ? b : a)); },
    collar3(c, a, b) { for (const [y, w] of [[-50, 74], [-32, 80], [-14, 84]]) { rope(c, 10, a, `M${-w} ${y}Q0 ${y + 30} ${w} ${y}`); for (let i = -2; i <= 2; i++) { const x = i * 28, q = y + 15 - Math.abs(i) * 5; sh(c, `M${x - 6} ${q}L${x} ${q + 13}L${x + 6} ${q}Z`, b, 2.5); } } },
    bib(c, a, b, i) { rope(c, 5, b, 'M-60 -56Q0 -30 60 -56'); sh(c, 'M-42 -44Q0 -28 42 -44Q56 18 32 36Q0 52 -32 36Q-56 18 -42 -44Z', a); li(c, b, 5, 'M-36 -26Q-44 14 -26 28Q0 40 26 28Q44 14 36 -26'); icon(c, i, 0, 0, 42); },
    lei(c, a, b) { beads(9, 46, (x, y, u, i) => { circle(c, x, y, 13); ink(c, i % 2 ? b : a, 4); oval(c, x - 4, y - 4, 4, 3, '#fff9'); }); },
    boa(c, a, b) { const p = []; beads(13, 40, (x, y, u, i) => p.push([x, y + (i % 2) * 7, i])); for (const [x, y] of p) oval(c, x, y, 19, 19, INK); for (const [x, y, i] of p) { oval(c, x, y, 14.5, 14.5, a); li(c, b, 4, `M${x - 6} ${y + 5}L${x + 5} ${y - 7}`); } for (const s of [-1, 1]) for (let i = 1; i < 4; i++) { oval(c, s * (72 + i * 3), -46 + i * 21, 16, 16, INK); oval(c, s * (72 + i * 3), -46 + i * 21, 12, 12, i % 2 ? b : a); } },
    bowtie2(c, a, b) { sh(c, 'M0 -54Q-40 -86 -50 -58Q-46 -24 0 -46Q46 -24 50 -58Q40 -86 0 -54Z', a); li(c, b, 4, 'M-42 -58Q-26 -62 -12 -52M42 -58Q26 -62 12 -52'); circle(c, 0, -50, 10); ink(c, b, 3); },
    veil(c, a, b) { two(s => sh(c, `M${s * 20} -74Q${s * 104} -70 ${s * 100} 70Q${s * 84} 78 ${s * 72} 62Q${s * 84} -20 ${s * 24} -58Z`, a + 'cc')); sh(c, 'M-48 -58Q0 -84 48 -58Q0 -66 -48 -58Z', b, 3); for (let i = -2; i <= 2; i++) { circle(c, i * 18, -72 + Math.abs(i) * 3, 7); ink(c, i % 2 ? b : a, 3); } },
    // ---- On one cheek
    sash(c, a, b, i) { sh(c, 'M-86 -30Q-40 6 0 30T72 58L56 70Q18 58 -14 44T-90 -4Z', a, 3.5); li(c, '#fff9', 3, 'M-84 -22Q-38 13 2 36T64 60'); circle(c, -2, 36, 17); ink(c, '#ffd24a', 3.5); circle(c, -2, 36, 12); ink(c, b, 2); icon(c, i, -2, 36, 22); },
    patch(c, a, b, i) { at(c, 45, -10, 1, () => { box(c, -31, -29, 62, 58, 12); ink(c, b); box(c, -25, -23, 50, 46, 8); c.fillStyle = a; c.fill(); icon(c, i, 0, 0, 44); }, .13); },
    // ---- From the hips down
    belt(c, a, b, i) { sh(c, 'M-88 14Q0 40 88 14L84 36Q0 62 -84 36Z', a); c.setLineDash([2, 18]); li(c, b, 6, 'M-80 26Q0 50 80 26'); c.setLineDash([]); box(c, -22, 22, 44, 36, 8); ink(c, b); icon(c, i, 0, 40, 30); },
    gloves(c, a, b) { two(s => at(c, s * 84, 14, 1, () => { c.scale(s, 1); sh(c, 'M-16 26L-14 -2Q-22 -14 -12 -18Q-6 -16 -4 -8L-4 -30Q2 -38 8 -30L9 -34Q15 -40 20 -32L20 -26Q28 -30 31 -22L28 4Q26 16 16 26Z', a); li(c, b, 5, 'M-13 18H15M6 -26V-10M18 -28V-10'); })); },
    apron(c, a, b, i) { rope(c, 5, b, 'M-42 -52Q0 -84 42 -52M-88 12L-52 6M88 12L52 6'); sh(c, 'M-40 -52H40Q44 -12 64 2V48Q0 72 -64 48V2Q-44 -12 -40 -52Z', a); li(c, b, 5, 'M-52 40Q0 60 52 40'); icon(c, i, 0, -14, 44); sh(c, 'M-24 14H24V34Q0 44 -24 34Z', a, 3); },
    coat(c, a, b, i) { two(s => sh(c, `M${s * 6} -46L${s * 58} -58Q${s * 98} -10 ${s * 90} 64Q${s * 48} 78 ${s * 12} 66Z`, a)); two(s => sh(c, `M${s * 6} -46L${s * 34} -56L${s * 30} -14Z`, a, 3)); icon(c, i, 50, 4, 32); for (const [x, y, r] of [[-54, 16, 9], [-40, 32, 6], [-60, 36, 5]]) oval(c, x, y, r, r * .8, b); },
    shorts2(c, a, b) { sh(c, SEAT, a); sh(c, 'M-86 -2Q0 18 86 -2L87 14Q0 34 -87 14Z', b, 3); li(c, b, 6, 'M-78 18Q-80 44 -60 54M78 18Q80 44 60 54'); li(c, '#0003', 4, 'M0 24V52'); },
    vest(c, a, b) { two(s => sh(c, `M${s * 10} -40L${s * 50} -58Q${s * 94} -20 ${s * 84} 48Q${s * 46} 66 ${s * 14} 56Z`, a)); two(s => li(c, b, 11, `M${s * 34} -50Q${s * 44} 0 ${s * 36} 56M${s * 16} 14Q${s * 54} 26 ${s * 82} 10`)); },
    diaper2(c, a, b) { sh(c, 'M-90 -4Q0 18 90 -4Q92 36 58 48Q34 86 0 76Q-34 86 -58 48Q-92 36 -90 -4Z', a); two(s => { box(c, s * 66 - 16, 0, 32, 18, 5); ink(c, '#8fd4f2', 3); }); oval(c, 10, 52, 28, 14, b); oval(c, 16, 54, 17, 8, '#c8a24a99'); },
    leotard2(c, a, b) { sh(c, 'M-60 -58Q-46 -36 -30 -30Q0 -20 30 -30Q46 -36 60 -58Q92 -20 88 6Q50 30 22 58Q0 66 -22 58Q-50 30 -88 6Q-92 -20 -60 -58Z', a); li(c, b, 8, 'M-72 -30Q-40 -4 0 -4Q40 -4 72 -30M-80 -8Q-40 18 0 18Q40 18 80 -8'); },
    armies(c, a, b) { two(s => { at(c, s * 88, -2, 1, () => { box(c, -19, -30, 38, 60, 16); ink(c, a); li(c, b, 7, 'M-14 -10H14M-14 10H14'); oval(c, -8, -18, 4, 7, '#fff9'); }, s * .18); }); },
    wrap(c, a, b) { const d = CHEST; sh(c, d, a); c.save(); c.clip(new Path2D(d)); li(c, b, 5, 'M-96 -20Q0 6 96 -34M-96 4Q0 26 96 -6M-96 28Q0 44 96 16M-96 50Q0 66 96 40M-96 -36L96 60M-80 60L90 -20'); c.restore(); rope(c, 9, a, 'M70 44Q98 60 90 90'); },
    suspend(c, a, b) { two(s => { rope(c, 9, a, `M${s * 34} -58Q${s * 48} -10 ${s * 40} 30`); circle(c, s * 41, 22, 8); ink(c, b, 3); }); sh(c, 'M-84 26Q0 50 84 26Q74 56 44 62Q14 66 0 52Q-14 66 -44 62Q-74 56 -84 26Z', b); },
    tutu(c, a, b) { for (const [y, w, f] of [[30, 118, b], [18, 106, a], [6, 94, b]]) { let d = `M${-w} ${y}`; for (let i = 0; i < 9; i++) d += `q${w / 9} ${26} ${w * 2 / 9} 0`; sh(c, d + `Q0 ${y - 30} ${-w} ${y}Z`, f, 3); } },
    pinstripe(c, a, b) { sh(c, CHEST, a); c.save(); c.clip(new Path2D(CHEST)); for (let x = -80; x <= 80; x += 16) li(c, b, 2.5, `M${x} -60V70`); c.restore(); sh(c, 'M-22 -34L0 0L22 -34Z', '#fff', 3); for (const y of [12, 28, 44]) { circle(c, 0, y, 5); ink(c, '#ffd84f', 2.5); } },
    suit(c, a, b) { sh(c, CHEST, a); li(c, b, 8, 'M-86 6Q0 28 86 6'); box(c, -30, -14, 60, 32, 8); ink(c, '#4a5264', 4); for (const [x, f] of [[-16, '#ff5d5d'], [0, '#ffe25e'], [16, '#7dff9a']]) oval(c, x, 2, 5.5, 5.5, f); rope(c, 8, b, 'M58 -26Q86 -6 62 20'); for (const [x, y] of [[-70, 60], [-58, 74]]) sh(c, `M${x} ${y - 10}Q${x + 7} ${y + 2} ${x} ${y + 7}Q${x - 7} ${y + 2} ${x} ${y - 10}Z`, '#6fd0ff', 2); },
    towel2(c, a, b) { sh(c, 'M-88 4Q0 28 88 4Q94 44 78 76Q34 90 -20 80Q-60 84 -78 72Q-94 40 -88 4Z', a); li(c, b, 8, 'M-80 58Q0 78 82 58M-82 44Q0 62 86 44'); sh(c, 'M36 12Q58 16 78 8Q66 32 52 40Q44 26 36 12Z', a, 3); },
    // ---- The front of things on the back
    cape2(c, a, b) { clasp(c, a, b); }, cape3(c, a, b) { sh(c, 'M-60 -40Q-96 -100 -76 -112Q-44 -96 -22 -52Z', a); sh(c, 'M60 -40Q96 -100 76 -112Q44 -96 22 -52Z', a); circle(c, 0, -44, 11); ink(c, b, 4); },
    ring2(c, a, b) { for (const [col, w] of [[INK, 30], [a, 21], [b, 7]]) { c.beginPath(); c.ellipse(0, 4, 122, 26, -.14, .1, Math.PI - .1); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } },
    jet(c, a, b) { rope(c, 9, b, 'M-60 -56L-46 10M60 -56L46 10'); }, tank(c, a, b) { rope(c, 8, b, 'M-60 -58L-48 6M60 -58L48 6'); }, shell2(c, a, b) { rope(c, 8, b, 'M-62 -56L-50 4M62 -56L50 4'); },
  };
  const BEHIND = {
    cape2(c, a, b, i) { cape(c, a, b); }, cape3(c, a, b) { cape(c, a, b, true); },
    tank(c, a, b, i) { two(s => { box(c, s * 74 - 27, -96, 54, 130, 24); ink(c, a); li(c, '#fff8', 7, `M${s * 74 - 12} -76V-10`); box(c, s * 74 - 12, -110, 24, 18, 5); ink(c, b); icon(c, i, s * 82, -40, 34); }); rope(c, 8, b, 'M-74 -106Q0 -140 74 -106'); },
    pole(c, a, b, i) { rope(c, 11, a, 'M-98 86L92 -112'); at(c, 96, -116, 1, () => { sh(c, 'M-24 14Q-30 -20 0 -26Q30 -20 24 14Q10 26 0 16Q-10 26 -24 14Z', b); icon(c, i, 0, -4, 40); }, .75); },
    tail(c, a, b) { rope(c, 22, a, 'M40 40Q132 78 126 6Q122 -42 146 -60'); c.setLineDash([3, 14]); li(c, b, 13, 'M50 46Q130 74 126 6Q122 -42 146 -60'); c.setLineDash([]); circle(c, 146, -62, 14); ink(c, b); },
    tail2(c, a, b) { rope(c, 12, a, 'M36 44Q128 90 128 8Q128 -46 104 -74'); sh(c, 'M104 -112L130 -66L104 -76L80 -62Z', a); oval(c, 104, -84, 6, 9, b); },
    sign(c, a, b, i) { rope(c, 9, '#b7834b', 'M74 40L98 -60'); at(c, 104, -96, 1, () => { box(c, -42, -36, 84, 66, 9); ink(c, a); box(c, -34, -28, 68, 50, 5); c.strokeStyle = b; c.lineWidth = 5; c.stroke(); icon(c, i, 0, -3, 44); }, .14); },
    fan(c, a, b) { for (let i = -4; i <= 4; i++) at(c, 0, 10, 1, () => { sh(c, 'M-15 0Q-28 -98 0 -140Q28 -98 15 0Z', i % 2 ? a : b); oval(c, 0, -106, 8, 14, i % 2 ? b : a); }, i * .36); },
    arms(c, a, b) { two(s => { rope(c, 30, a, `M${s * 60} -10Q${s * 134} 10 ${s * 126} -52`); circle(c, s * 122, -72, 22); ink(c, a); li(c, b, 7, `M${s * 92} -10Q${s * 108} -22 ${s * 118} -14`); li(c, INK, 4, `M${s * 112} -80H${s * 132}M${s * 112} -70H${s * 132}`); }); },
    wings2(c, a, b) { two(s => { sh(c, `M${s * 40} -10Q${s * 70} -112 ${s * 146} -110Q${s * 126} -76 ${s * 142} -52Q${s * 114} -46 ${s * 120} -12Q${s * 94} -18 ${s * 86} 18Q${s * 66} 0 ${s * 40} 14Z`, a); li(c, b, 6, `M${s * 50} -8Q${s * 88} -60 ${s * 130} -98M${s * 56} -4Q${s * 96} -36 ${s * 128} -56M${s * 58} 0Q${s * 86} -12 ${s * 108} -18`); }); },
    wings3(c, a, b) { two(s => { for (const [x, y, r, w] of [[92, -54, -.75, 66], [100, -26, -.4, 58], [92, 0, -.05, 48]]) { c.beginPath(); c.ellipse(s * x, y, w, 21, s * r, 0, TAU); ink(c, a); c.beginPath(); c.ellipse(s * (x - 6), y + 3, w * .62, 8, s * r, 0, TAU); c.fillStyle = b; c.fill(); } }); },
    shell2(c, a, b) { sh(c, 'M-104 36Q-124 -104 0 -112Q124 -104 104 36Z', a); li(c, b, 7, 'M-84 -44H84M-100 -8H100M-34 -98V-44M34 -98V-44M0 -44V-8M-62 -44V-8M62 -44V-8'); for (let x = -76; x <= 76; x += 38) { box(c, x - 12, -128 + Math.abs(x) * .34, 24, 26, 3); ink(c, a); } },
    ring2(c, a, b) { for (const [col, w] of [[INK, 30], [a, 21], [b, 7]]) { c.beginPath(); c.ellipse(0, 4, 122, 26, -.14, Math.PI, TAU); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } },
    skis2(c, a, b) { two(s => { rope(c, 13, s < 0 ? a : b, `M${s * -72} 96L${s * 84} -106Q${s * 96} -126 ${s * 110} -112`); }); },
    tails(c, a, b) { two(s => sh(c, `M${s * 20} 20Q${s * 96} 0 ${s * 92} 40Q${s * 100} 84 ${s * 60} 112Q${s * 34} 88 ${s * 14} 58Z`, a)); two(s => li(c, b, 5, `M${s * 38} 54Q${s * 50} 76 ${s * 58} 92`)); },
    jet(c, a, b, i) { two(s => { sh(c, `M${s * 74 - 24} 30V-58Q${s * 74} -112 ${s * 74 + 24} -58V30Z`, a); sh(c, `M${s * 74 - 17} 34L${s * 74} 88L${s * 74 + 17} 34Z`, b, 3); sh(c, `M${s * 74 - 8} 36L${s * 74} 64L${s * 74 + 8} 36Z`, '#ffe25e', 0); icon(c, i, s * 82, -36, 32); }); },
  };
  return { FRONT, BEHIND, icon };
};
/** The drawings of a list of gear entries, named the way the wardrobe names them. Trails and auras get a still picture for their icon. */
export function gearArt(kit, list) {
  const { FRONT, BEHIND, icon } = gear(kit), out = {};
  for (const { id, gear: g } of list) {
    if (g.shape === 'trail') { out[id + ':icon'] = c => { for (const [x, y, z, q] of [[-88, 70, 44, .35], [-46, 56, 62, .65], [18, 40, 100, 1]]) { c.globalAlpha = q; kit.oval(c, x, y + z * .3, z * .5, z * .2, g.b); icon(c, g.icon, x, y, z); } c.globalAlpha = 1; }; continue; }
    if (g.shape === 'aura') { out[id + ':icon'] = c => { const q = c.createRadialGradient(0, 0, 20, 0, 0, 120); q.addColorStop(0, g.b); q.addColorStop(.6, g.a + 'aa'); q.addColorStop(1, g.a + '00'); c.fillStyle = q; c.fillRect(-120, -120, 240, 240); for (let i = 0; i < 8; i++) kit.star(c, Math.cos(i * TAU / 8) * 92, Math.sin(i * TAU / 8) * 92, 20, '#fff'); icon(c, g.icon, 0, 0, 74); }; continue; }
    if (!FRONT[g.shape] && !BEHIND[g.shape]) throw Error('No shape ' + g.shape);
    if (FRONT[g.shape]) out[id] = c => FRONT[g.shape](c, g.a, g.b, g.icon); if (BEHIND[g.shape]) out[id + ':back'] = c => BEHIND[g.shape](c, g.a, g.b, g.icon);
  }
  return out;
}

const seed = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
/**
 * A trail behind something at x, y of size r. `path` is where it has been, newest first, as { x, y }; with none it stands still.
 * Kept faint and low so it never hides a warning on the floor. calm: reduced motion.
 */
export function trail(c, kit, g, x, y, r, t, path, calm) {
  const { oval, star, circle } = kit, img = kit.picture(g.icon, 64), a = c.globalAlpha, T = calm ? 0 : t, put = (px, py, z, rot = 0) => { c.save(); c.translate(px, py); c.rotate(rot); c.drawImage(img, -z / 2, -z / 2, z, z); c.restore(); };
  if (['swarm', 'orbit', 'rays', 'rings'].includes(g.way)) {
    if (g.way === 'swarm') for (let i = 0; i < 5; i++) { const q = T * (1.5 + seed(i) * 1.2) + i * 1.3, d = r * (1.45 + .35 * Math.sin(T * 2 + i * 2)); c.globalAlpha = a * .85; put(x + Math.cos(q) * d, y + Math.sin(q * 1.3) * d * .75, r * .52, Math.sin(T * 9 + i) * .3); }
    if (g.way === 'orbit') { c.beginPath(); c.ellipse(x, y, r * 1.75, r * .62, -.2, 0, TAU); c.strokeStyle = g.a; c.lineWidth = r * .08; c.globalAlpha = a * .5; c.stroke(); for (let i = 0; i < 3; i++) { const q = T * 2.2 + i / 3 * TAU, dx = Math.cos(q) * r * 1.75, dy = Math.sin(q) * r * .62; c.globalAlpha = a * (Math.sin(q) > 0 ? .95 : .45); put(x + dx * .98 + dy * .2, y + dy - dx * .2, r * (.55 + Math.sin(q) * .12)); } }
    if (g.way === 'rays') for (let i = 0; i < 9; i++) { const q = i / 9 * TAU + T * .5, k = r * (2 + .25 * Math.sin(T * 3 + i)); c.globalAlpha = a * .4; c.beginPath(); c.moveTo(x + Math.cos(q - .07) * r * .8, y + Math.sin(q - .07) * r * .8); c.lineTo(x + Math.cos(q - .13) * k, y + Math.sin(q - .13) * k); c.lineTo(x + Math.cos(q + .13) * k, y + Math.sin(q + .13) * k); c.lineTo(x + Math.cos(q + .07) * r * .8, y + Math.sin(q + .07) * r * .8); c.closePath(); c.fillStyle = i % 2 ? g.a : g.b; c.fill(); }
    if (g.way === 'rings') for (let i = 0; i < 3; i++) { const u = ((calm ? .4 : t * .7) + i / 3) % 1; c.beginPath(); c.ellipse(x, y + r * 1.1, r * (.8 + u * 1.5), r * (.3 + u * .55), 0, 0, TAU); c.globalAlpha = a * (1 - u) * .8; c.strokeStyle = i % 2 ? g.a : g.b; c.lineWidth = r * .13; c.stroke(); if (i === 0) put(x + r * (.8 + u * 1.5), y + r * 1.1, r * .55); }
    c.globalAlpha = a; return;
  }
  const n = path?.length || 0;
  for (let i = n - 1; i >= 1; i--) {
    const q = path[i], u = 1 - i / n, s = seed(q.n), wob = (s - .5) * r; let px = q.x + wob * .6, py = q.y + r * 1.15, z = r * (.42 + u * .5), rot = (s - .5) * 1.2; c.globalAlpha = a * u * .8;
    if (g.way === 'steps') { px = q.x + (q.n % 2 ? .45 : -.45) * r; rot = 0; z = r * .55; oval(c, px, py + z * .25, z * .5, z * .2, g.b + '99'); }
    if (g.way === 'drip') { oval(c, px, py, z * .8, z * .36, g.a); oval(c, px - z * .2, py - z * .06, z * .3, z * .1, g.b); if (i % 3) continue; z *= .8; py -= z * .15; }
    if (g.way === 'drift') { py -= (1 - u) * r * 2.2; px += Math.sin(T * 2 + s * 9) * r * .5; rot += T * (s - .5) * 3; }
    if (g.way === 'fire') { z = r * (.5 + u * .7) * (calm ? 1 : 1 + .15 * Math.sin(t * 15 + q.n)); py -= z * .3; rot = 0; oval(c, px, py + z * .35, z * .5, z * .16, g.b + '88'); }
    if (g.way === 'spark') { py -= Math.abs(Math.sin(T * 5 + s * 9)) * r * .9; star(c, px + wob, py - r * .2, r * .22, g.b); z *= .75; }
    if (g.way === 'glitch') { for (let k = 0; k < 2; k++) { c.fillStyle = [g.a, g.b][(q.n + k) % 2]; c.fillRect(px + (seed(q.n + k * 7 + Math.floor(T * 6)) - .5) * r * 1.6, py - seed(q.n * 3 + k) * r * 1.4, r * .5, r * .17); } if (i % 3) continue; rot = 0; }
    put(px, py, z, rot);
  }
  void circle; c.globalAlpha = a;
}
/** The glow for a finished collection, painted behind the butt. */
export function aura(c, kit, g, x, y, r, t, calm) {
  const T = calm ? .6 : t, a = c.globalAlpha, q = c.createRadialGradient(x, y, r * .5, x, y, r * 2.1); q.addColorStop(0, g.b + 'cc'); q.addColorStop(.5, g.a + '88'); q.addColorStop(1, g.a + '00'); c.fillStyle = q; c.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
  const img = kit.picture(g.icon, 64); for (let i = 0; i < 6; i++) { const u = (T * .55 + i / 6) % 1, b = i * 2.4, px = x + Math.cos(b) * r * 1.35, py = y + r * (1 - u * 2.3), z = r * .5 * Math.sin(u * Math.PI); c.globalAlpha = a * Math.sin(u * Math.PI); if (i % 2) c.drawImage(img, px - z / 2, py - z / 2, z, z); else kit.star(c, px, py, z * .8, '#fff'); } c.globalAlpha = a;
}
