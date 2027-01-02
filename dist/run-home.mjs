// The home screen: your butt standing around in the stage it is about to visit, and one list with everything there is.
import { PERMS } from './run-data.mjs';
import { listed } from './run-goals.mjs';
import { affordable } from './run-program.mjs';
import { scene } from './run-scenes.mjs';
import { dyed } from './run-view.mjs';
import { tintOf } from './run-classes.mjs';
import { fit } from './run-parts.mjs';
import { MODE, START } from './run-shell.mjs';

export function homeScreen(env, frame_) {
  const { $, pic } = env, save = () => env.save(); let odd = false, rest = 0;
  const row = (tab, name, now) => `<button data-tab="${tab}"><span>${name}${frame_.news(tab)}</span><small>${now}</small></button>`;
  function html() {
    const s = save(), n = frame_.next(), worn = s.worn.length, can = PERMS.filter(p => affordable(s, p, 1).levels).length, shown = listed(s), goals = shown.filter(g => s.goals.includes(g.id)).length, kept = env.kept(), notes = frame_.notes(n);
    return `<div class="hm"><div class="hm-view"><canvas id="hmRoom" role="img" aria-label="${n.b.name} in ${n.x.name}"></canvas></div>
      <div class="hm-side"><h1 class="hm-logo">Butt<br>Survivors</h1>${kept}<button class="go hm-go" data-act="start" ${n.ok ? '' : 'disabled'}>${n.ok ? kept.includes('carryOn') ? 'Start a new run' : START[n.m] : 'LOCKED'}</button>${notes.length ? `<div class="hm-notes">${notes.join('')}</div>` : ''}
      <nav class="hm-list" aria-label="Main menu">${row('butts', 'Butt', n.b.name)}${row('stages', 'Stage', `${n.x.name}${n.m === 'standard' ? '' : `, ${MODE[n.m]}`}`)}${row('looks', 'Outfit', worn ? `${worn} ${worn === 1 ? 'item' : 'items'} on` : 'Naked')}${row('shop', 'Upgrades', can ? `${can} you can afford` : 'Save up')}${row('goals', 'Goals', `${goals} of ${shown.length}`)}</nav>
      <nav class="hm-more" aria-label="Collection">${[['crap', 'Crapendium'], ['book', 'Guide'], ['dump', 'Audio Dump'], ['stats', 'Stats']].map(([id, name]) => `<button data-tab="${id}">${name}${frame_.news(id)}</button>`).join('')}</nav>
      <footer class="hm-foot"><span class="rs-coins">${pic('coin')} ${env.coins()}</span><button data-act="settings">Settings</button><button data-act="exit">Butt Simulator</button></footer></div></div>`;
  }
  /** One picture, one camera: the stage as the Stages page shows it, only closer. The butt is part of it and grows with it. */
  const view = t => { const el = $('#hmRoom'); if (!el) return; const s = save(), n = frame_.next(), tall = el.clientHeight > el.clientWidth * .8; fit(el, 1.5); scene(el, n.x, t, { calm: env.calm(), butt: n.d ? n.b : dyed(n.b, tintOf(s, n.b)), fit: s.worn, still: true, known: id => s.trophies[id]?.n, cam: { z: tall ? 1.3 : 1.7, x: .5, y: .66 } }); };
  const after = () => view(performance.now() / 1000);
  const frame = now => { const el = $('#hmRoom'); if (!el) return; if (env.calm()) { if (Math.abs(el.clientWidth / el.clientHeight - el.width / el.height) > .02) after(); return; } if (env.slow() && ++rest % 2) return; odd = !odd; if (odd) view(now / 1000); };
  return { html, after, frame, click: () => false, close: () => false, visit() {}, refresh: () => env.redraw(), at: () => null };
}
