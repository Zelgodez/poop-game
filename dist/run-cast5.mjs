// The regulars at Commodus. Each fits a radius of about 50 around 0,0 and looks to the right.
import { tools, facing } from './run-cast2.mjs';
const TAU = Math.PI * 2;

export const moreFoes5 = kit => {
  const { INK, oval, ink, circle, box, poly, stroke, eyes } = kit, { sh, li, at, word, poo, grin, body, arm } = tools(kit);
  const VEIN = '#b9b2c4', GOLD = '#ffd24a', PURPLE = '#5b2a86';
  /** Veins in stone. */
  const veins = (c, ...d) => d.forEach(q => li(c, VEIN, 3, q));
  /** The square spiral border every Greek thing here has. */
  const key = (c, x, y, n, z, q = INK) => { let d = ''; for (let i = 0; i < n; i++) d += `M${x + i * z} ${y + z}V${y}H${x + i * z + z * .75}V${y + z * .7}H${x + i * z + z * .4}V${y + z * .4}`; li(c, q, z * .17, d); };
  const wing = (c, s, x, y, k = 1, q = '#fff') => at(c, x, y, k, () => { c.scale(s, 1); sh(c, 'M0 6Q8 -26 40 -34Q38 -24 30 -20Q42 -20 44 -12Q38 -6 30 -7Q38 -2 36 5Q22 14 0 14Z', q, 4); li(c, '#c3c9dc', 3, 'M10 0Q20 -14 32 -22M12 6Q22 -4 32 -8'); });
  return facing({
    /** A nickel with somewhere to be. */
    loosechange(c, f) { at(c, 0, 0, 1, () => { circle(c, 5, 2, 42); ink(c, '#a8761c'); circle(c, -2, 0, 41); ink(c, f); circle(c, -2, 0, 32); c.strokeStyle = '#b07a16'; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; stroke(c, '#b07a16', 2.5, [-2 + Math.cos(a) * 36, Math.sin(a) * 36], [-2 + Math.cos(a) * 40, Math.sin(a) * 40]); } li(c, '#4f9a3a', 5, 'M-28 -14Q-26 -32 -8 -34M24 -16Q22 -30 8 -34'); for (const [x, y, r] of [[-29, -20, -.9], [-22, -28, -.4], [22, -26, .5], [27, -18, 1]]) oval(c, x, y, 7, 3.5, '#6fbf4a', r); eyes(c, 0, -5, 12, 9); grin(c, 0, 13, 14, 8, 4); }, .1); for (const s of [-1, 1]) { li(c, INK, 10, `M${s * 14} 40l${s * 5} 12h7`); li(c, '#8a5630', 4, `M${s * 14} 40l${s * 5} 12h7`); } },
    /** Tells the pit boss everything. */
    stoolpigeon(c, f) {
      for (const s of [-1, 1]) li(c, INK, 6, `M${s * 8} 34L${s * 12} 50M${s * 12} 50l-8 4M${s * 12} 50l8 4`); sh(c, 'M-26 26Q-58 24 -62 10Q-44 12 -34 -2Z', '#6c7690', 4); sh(c, 'M-34 10Q-32 -16 -2 -16Q30 -16 30 14Q28 40 0 40Q-30 40 -34 10Z', f, 5); sh(c, 'M-26 4Q-8 -2 8 12Q-2 30 -24 26Q-32 14 -26 4Z', '#7a86a3', 4); li(c, '#59637c', 3, 'M-18 12Q-6 12 0 18M-18 20Q-8 20 -4 24');
      circle(c, 16, -26, 21); ink(c, '#7f8cad'); li(c, '#7fd0b0', 7, 'M0 -10Q14 -2 30 -11'); li(c, '#b48ad8', 4, 'M2 -4Q14 3 29 -5'); sh(c, 'M33 -28L52 -21L34 -16Z', '#f0b04a', 3.5); eyes(c, 20, -30, 9, 8); sh(c, 'M-8 -40H40V-46H28L25 -58H4L1 -46H-8Z', '#2b2b38', 3.5); li(c, '#c4304e', 4, 'M1 -47H28'); at(c, -30, -22, 1, () => { box(c, -11, -14, 22, 28, 3); ink(c, '#fffdf4', 3.5); li(c, '#8d99a6', 2.5, 'M-6 -6H6M-6 0H6M-6 6H2'); li(c, INK, 6, 'M8 12L18 -4'); li(c, '#ffd24a', 2.5, 'M8 12L18 -4'); }, -.15);
    },
    /** Twenty-five centuries old and still not emptied. */
    amphora(c, f) {
      at(c, 0, -46, 1, () => { li(c, '#b8d86a', 5, 'M-10 -4Q-16 -12 -8 -18M8 -2Q15 -12 8 -20'); }); for (const s of [-1, 1]) { li(c, INK, 15, `M${s * 12} -34Q${s * 42} -36 ${s * 30} -4`); li(c, f, 7, `M${s * 12} -34Q${s * 42} -36 ${s * 30} -4`); } sh(c, 'M-15 -44H15L12 -26Q40 -14 34 10Q28 36 12 46H-12Q-28 36 -34 10Q-40 -14 -12 -26Z', f, 5); box(c, -20, -50, 40, 10, 4); ink(c, '#2b2033'); box(c, -16, 42, 32, 9, 3); ink(c, '#2b2033'); sh(c, 'M-36 2Q0 12 36 2L33 18Q0 28 -33 18Z', '#2b2033', 0); key(c, -28, 9, 5, 11, '#e8925a'); eyes(c, 2, -12, 11, 9); li(c, INK, 5, 'M-8 0Q3 -5 13 0'); poo(c, 0, -53, .5); li(c, INK, 3, 'M18 26L10 32L16 38');
    },
    /** It fell off somebody at the buffet. Nobody has come back for it. */
    toga(c, f) {
      sh(c, 'M-24 -34Q0 -54 24 -34Q40 -18 34 14Q44 34 40 50L26 40L12 54L-2 42L-16 54L-28 41L-42 50Q-40 30 -34 12Q-42 -16 -24 -34Z', f, 5); li(c, PURPLE, 7, 'M22 -34Q4 -4 -34 12M34 16Q8 26 -36 32'); li(c, '#c9c2d8', 4, 'M-14 -6Q-20 24 -16 46M8 6Q12 28 10 46M24 0Q30 22 26 36'); circle(c, 20, -30, 8); ink(c, GOLD, 3.5); oval(c, 0, -26, 17, 13, '#241638'); for (const s of [-1, 1]) { oval(c, 2 + s * 7, -27, 4.5, 5.5, '#ffe98a'); oval(c, 3 + s * 7, -26, 2, 2.6, INK); } sh(c, 'M-44 -8Q-58 -16 -60 -2Q-50 6 -38 6Z', f, 4); for (const [x, y] of [[-20, -44], [-8, -50], [8, -50], [20, -43]]) oval(c, x, y, 8, 4, '#6fbf4a', x * .03);
    },
    /** Loves you. Is terrible at showing it. */
    cherub(c, f) {
      wing(c, -1, -18, -4, 1.05); wing(c, 1, 18, -4, 1.05); for (const s of [-1, 1]) { circle(c, s * 13, 42, 11); ink(c, f); } circle(c, 0, 20, 25); ink(c, f); sh(c, 'M-27 20Q0 34 27 20L23 42Q0 52 -23 42Z', '#fff', 4); circle(c, 0, 37, 5); ink(c, GOLD, 2.5); circle(c, 0, -20, 26); ink(c, f); for (const [x, y] of [[-22, -32], [-14, -42], [-2, -46], [10, -43], [20, -34]]) { circle(c, x, y, 9); ink(c, '#ffd86b', 3); } for (const s of [-1, 1]) oval(c, s * 16, -12, 6, 4, '#ff9fb0'); eyes(c, 2, -21, 10, 8); li(c, INK, 5, 'M-7 -8Q3 -1 12 -8'); arm(c, f, 10, [18, 8], [34, 10], [40, 2]); at(c, 44, 0, 1, () => { li(c, INK, 10, 'M0 -26Q22 0 0 26'); li(c, GOLD, 5, 'M0 -26Q22 0 0 26'); li(c, INK, 2.5, 'M0 -26L-10 0L0 26'); li(c, INK, 7, 'M-12 0H20'); li(c, '#a9704a', 3, 'M-12 0H18'); poly(c, [18, -8], [32, 0], [18, 8]); ink(c, '#ff5f7c', 3); });
    },
    /** Everything is complimentary if you are fast enough. */
    harpy(c, f) {
      wing(c, -1, -14, 2, 1.25, f); wing(c, 1, 14, 2, 1.25, f); for (const s of [-1, 1]) { li(c, INK, 9, `M${s * 10} 34V48M${s * 10} 48l-7 5M${s * 10} 48l7 5`); li(c, '#f0b04a', 4, `M${s * 10} 34V48M${s * 10} 48l-7 5M${s * 10} 48l7 5`); } sh(c, 'M-22 2Q0 -10 22 2Q26 34 0 42Q-26 34 -22 2Z', f, 5); li(c, '#4a2a6a', 3, 'M-10 14q5 6 10 0q5 6 10 0M-6 24q4 6 8 0q4 6 8 0'); sh(c, 'M-26 -22Q-32 -56 0 -56Q32 -56 27 -20L18 -8H-18Z', '#c4304e', 4); circle(c, 0, -24, 20); ink(c, '#f0c7a0'); sh(c, 'M-20 -28Q-8 -46 20 -30Q4 -32 -4 -40Q-8 -30 -20 -28Z', '#c4304e', 3); eyes(c, 2, -26, 9, 7); for (const s of [-1, 1]) li(c, INK, 3, `M${2 + s * 15} -34l${s * 5} -4`); li(c, '#c4304e', 5, 'M-5 -12Q3 -7 11 -12'); at(c, 32, 26, 1, () => { box(c, -15, -10, 30, 20, 3); ink(c, '#8fe3dc', 3.5); word(c, 'COMP', 0, 0.5, 9); }, -.2);
    },
    /** Rolled out of the cheese course and grew a hairdo. */
    gorgonzola(c, f) {
      const G = '#4f9a3a'; for (const [d, x, y] of [['M-22 -22Q-48 -34 -40 -54', -40, -56], ['M-8 -30Q-20 -52 -8 -66', -8, -66], ['M10 -30Q26 -46 18 -62', 18, -64], ['M24 -20Q50 -26 48 -48', 48, -50]]) { li(c, INK, 15, d); li(c, G, 8, d); circle(c, x, y, 9); ink(c, '#6fbf4a', 3.5); oval(c, x + 3, y - 2, 2, 2.5, INK); li(c, '#e23b5e', 2.5, `M${x + 8} ${y + 2}l7 2`); }
      sh(c, 'M-46 22L30 -26Q48 -20 48 4V40Q0 56 -46 46Z', f, 5); sh(c, 'M-46 22L48 6V40Q0 56 -46 46Z', '#fff3c4', 4); for (const [x, y, r] of [[-28, 34, 5], [34, 36, 7], [-10, 44, 4], [30, 16, 4]]) { oval(c, x, y, r, r * .85, '#6a8fc0'); oval(c, x + 1, y + 1, r * .6, r * .5, '#3f6a9a'); } eyes(c, 4, 18, 13, 9); grin(c, 5, 32, 13, 7, 4);
    },
    /** Nobody sits here. Nobody has for some time. */
    seatguard(c, f) {
      for (const s of [-1, 1]) { li(c, INK, 18, `M${s * 12} 30V48`); li(c, '#d9a878', 10, `M${s * 12} 30V48`); } sh(c, 'M-28 -8H28L32 34H-32Z', f, 5); for (let i = -2; i < 3; i++) li(c, '#8d1c3c', 4, `M${i * 11} 14V32`); li(c, GOLD, 7, 'M-28 10H28'); circle(c, 0, -24, 21); ink(c, '#d9a878'); sh(c, 'M-25 -20Q-28 -50 0 -50Q28 -50 25 -20L16 -8V-24L4 -26L6 -8H-6L-4 -26L-16 -24V-8Z', '#e0a83a', 4.5); sh(c, 'M-30 -44Q0 -84 34 -42Q22 -48 14 -46Q0 -56 -14 -46Q-24 -48 -30 -44Z', '#c4304e', 4); for (const s of [-1, 1]) { oval(c, s * 9, -25, 4.5, 4.5, '#fff'); oval(c, s * 9 + 1.5, -24, 2.2, 2.6, INK); }
      li(c, INK, 11, 'M-38 52V-54'); li(c, '#a9704a', 5, 'M-38 52V-54'); poly(c, [-46, -50], [-38, -74], [-30, -50]); ink(c, '#dfe7ec', 3.5); at(c, 24, 14, 1, () => { circle(c, 0, 0, 31); ink(c, '#a5243f', 5); circle(c, 0, 0, 25); c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke(); word(c, 'TAKEN', 0, 0, 14, '#fff', INK); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; oval(c, Math.cos(a) * 28, Math.sin(a) * 28, 2.4, 2.4, GOLD); } });
    },
    /** A head for business. Only a head. */
    bust(c, f) {
      box(c, -34, 30, 68, 22, 4); ink(c, '#4b2a70'); key(c, -26, 36, 5, 10.500, GOLD); sh(c, 'M-40 32Q-38 6 -16 4H16Q40 6 42 32Z', f, 5); veins(c, 'M-28 28L-18 16L-22 8', 'M26 28L20 18'); sh(c, 'M-26 -20Q-30 -56 2 -56Q34 -54 28 -18Q26 10 2 14Q-22 10 -26 -20Z', f, 5); sh(c, 'M-30 -22Q-38 -40 -26 -48Q-22 -64 -4 -60Q8 -70 20 -58Q36 -56 34 -38Q40 -28 30 -20Q28 -38 14 -40Q0 -34 -14 -40Q-26 -36 -30 -22Z', '#e2dccf', 4); sh(c, 'M-18 0Q0 -8 22 0Q26 24 12 30Q2 38 -8 30Q-22 22 -18 0Z', '#e2dccf', 4); li(c, VEIN, 3, 'M-8 12V24M2 14V30M12 12V24'); grin(c, 2, 4, 11, 6, 4); sh(c, 'M2 -18L10 -4H-4Z', f, 3); for (const s of [-1, 1]) { oval(c, 2 + s * 12, -20, 8, 7, '#fff'); oval(c, 4 + s * 12, -19, 3.4, 4, '#c4202f'); } stroke(c, INK, 6, [-20, -34], [-4, -27]); stroke(c, INK, 6, [25, -34], [9, -27]); veins(c, 'M24 -12L18 -6L22 2'); li(c, INK, 3.5, 'M-26 -8L-18 -4L-22 4');
    },
  });
};
