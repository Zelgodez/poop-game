// Pictures to keep or to send: a run, a butt, an outfit. Drawn here, saved here, and sent nowhere by itself.
import { BUTTS, STAGES, WEAPONS, byId } from './run-data.mjs';
import { scene } from './run-scenes.mjs';
import { preview, STUDIO } from './run-view.mjs';
import { ask, can } from './platform.mjs';
import { OUTCOME, culprit } from './run-report.mjs';
import { clock, int, short } from './run-parts.mjs';

/** The picture at the top of a report. */
export const heading = (canvas, r, calm = true) => { scene(canvas, byId(STAGES, r.s), 3.1, { calm, butt: byId(BUTTS, r.b), fit: r.worn, still: true, cam: { z: 1, x: .5, y: .64 } }); };

// ---- Cards to share ----------------------------------------------------------------------
const W = 1200, H = 675, FONT = "ui-rounded,'Arial Rounded MT Bold',system-ui,sans-serif";
const words = (c, t, x, y, size, color = '#fff', o = {}) => { c.font = `${o.italic ? 'italic ' : ''}${o.weight || 900} ${size}px ${FONT}`; c.textAlign = o.align || 'left'; let z = size; while (o.max && c.measureText(t).width > o.max && z > 12) { z -= 2; c.font = `${o.italic ? 'italic ' : ''}${o.weight || 900} ${z}px ${FONT}`; } c.fillStyle = color; c.fillText(t, x, y); };
const box = (c, x, y, w, h, r, fill, edge) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = 3; c.stroke(); } };
const wrap = (c, text, x, y, w, size, color, lines = 3) => { c.font = `700 ${size}px ${FONT}`; c.textAlign = 'left'; c.fillStyle = color; let row = '', n = 0; for (const q of text.split(' ')) { if (c.measureText(row + q).width > w && row) { c.fillText(row.trim(), x, y + n * size * 1.3); row = ''; if (++n >= lines) return; } row += q + ' '; } c.fillText(row.trim(), x, y + n * size * 1.3); };
function base(c, stage, hue = '#ffd84f') {
  const im = document.createElement('canvas'); im.width = W; im.height = H; scene(im, stage, 3.1, { calm: true }); c.drawImage(im, 0, 0); const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#0b1a2ef5'); g.addColorStop(.62, '#0b1a2ed9'); g.addColorStop(1, '#0b1a2e33'); c.fillStyle = g; c.fillRect(0, 0, W, H); box(c, 14, 14, W - 28, H - 28, 26, '', hue); words(c, 'BUTT SURVIVORS', 52, 74, 30, '#ffd84f', { italic: true });
}
const pictureOf = (butt, fit, z) => { const q = document.createElement('canvas'); q.width = q.height = z; preview(q, butt, 1, fit, { calm: true, still: true }); return q; };
const tiles = (c, list, x, y, w, cols) => list.forEach(([n, v], i) => { const cw = (w - (cols - 1) * 12) / cols, px = x + i % cols * (cw + 12), py = y + Math.floor(i / cols) * 96; box(c, px, py, cw, 84, 14, '#1f3a5ce6'); words(c, n, px + 16, py + 30, 19, '#a9c0da', { weight: 700, max: cw - 30 }); words(c, v, px + 16, py + 66, 31, '#fff', { max: cw - 30 }); });
export const CARDS = {
  run(c, r) {
    const b = byId(BUTTS, r.b), s = byId(STAGES, r.s), k = culprit(r.killer), [how] = OUTCOME[r.o]; base(c, s, r.o === 'w' || r.o === 'e' ? '#ffd84f' : '#ff7a6b'); c.drawImage(pictureOf(b, r.worn, 470), 742, 96);
    words(c, how, 52, 150, 66, r.o === 'w' || r.o === 'e' ? '#c3f966' : '#fff', { italic: true, max: 640 }); words(c, `${b.name} in ${s.name}`, 52, 196, 28, '#dfeaf8', { max: 660 }); if (k) words(c, `Finished by ${k.name}`, 52, 232, 22, '#ff9c8f', { weight: 700, max: 660 }); else if (r.title) words(c, `Known as ${r.title}`, 52, 232, 22, '#a9c0da', { weight: 700, max: 660 });
    tiles(c, [['Survived', clock(r.t)], ['Kills', int(r.kills)], ['Level', int(r.level)], ['Bosses', int(r.bosses)], ['Damage', short(r.dealt)], ['Coins', int(r.coins)]], 52, 262, 660, 3); r.weapons.forEach((w, i) => { const d = byId(WEAPONS, w.id), x = 52 + i * 92; box(c, x, 474, 82, 82, 16, w.e ? '#5a4a1f' : '#1f3a5ce6', w.e ? '#ffd84f' : ''); c.drawImage(STUDIO.picture(w.e ? d.evo.icon : d.icon, 116), x + 12, 486, 58, 58); }); words(c, r.n ? `Run #${int(r.n)}` : '', 52, 624, 22, '#a9c0da', { weight: 700 });
  },
  butt(c, { butt, fit, rank, lines, line, stage }) { base(c, stage || STAGES[0]); c.drawImage(pictureOf(butt, fit, 500), 720, 90); words(c, butt.name, 52, 170, 74, '#fff', { max: 660 }); wrap(c, line, 52, 214, 640, 26, '#dfeaf8', 3); tiles(c, lines, 52, 330, 660, 3); words(c, rank, 52, 624, 24, '#ffd84f', { max: 660 }); },
  look(c, { butt, look, names }) { base(c, STAGES[0], '#ff7ab8'); c.drawImage(pictureOf(butt, look.items, 540), 690, 70); words(c, look.name, 52, 170, 70, '#fff', { italic: true, max: 640 }); words(c, `Worn by ${butt.name}`, 52, 214, 26, '#dfeaf8', { weight: 700 }); names.slice(0, 9).forEach((n, i) => { box(c, 52, 246 + i * 42, 560, 35, 10, '#1f3a5ce6'); words(c, n, 68, 271 + i * 42, 20, '#fff', { weight: 700, max: 530 }); }); if (names.length > 9) words(c, `and ${names.length - 9} more`, 52, 646, 20, '#a9c0da', { weight: 700 }); },
};
export function shareCard(kind, what) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.lineJoin = 'round'; CARDS[kind](x, what); return c; }
const blob = c => new Promise(ok => c.toBlob(ok, 'image/png'));
/** Saves, copies or hands over a card. Resolves to what to tell the player. */
export async function deliver(canvas, how, name) {
  try {
    const b = await blob(canvas), file = new File([b], `${name}.png`, { type: 'image/png' });
    if (how === 'send') { await navigator.share({ files: [file], title: 'Butt Survivors' }); return 'Shared.'; } if (how === 'copy') { await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); return 'Copied. Paste it anywhere.'; }
    if (can('savePicture')) { const ok = await ask('savePicture', `${name}.png`, new Uint8Array(await b.arrayBuffer())); return ok ? 'Saved.' : 'Not saved.'; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'Saved to your downloads. If nothing happened, press and hold the picture instead.';
  } catch (e) { return e?.name === 'AbortError' ? '' : 'That did not work here. Press and hold, or right-click, the picture to keep it.'; }
}
export const canSend = () => { try { return !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }); } catch { return false; } }, canCopy = () => !!(navigator.clipboard?.write && globalThis.ClipboardItem);
