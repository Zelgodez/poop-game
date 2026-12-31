// The larger celebrations: a medal, a trophy, a finished collection, a new butt. One at a time, and a tap skips the lot.
import { byId, BUTTS } from './run-data.mjs';
import { portraitCard } from './run-show.mjs';

export function cheers(env) {
  let el, list = [], at = 0, now = null, back = null; const LONG = 3.2;
  const sound = { cup: 'jobdone', medal: 'ready', crown: 'cheer', frame: 'drop', butt: 'secretdown' };
  function next() {
    now = list.shift(); if (!now) { el.hidden = true; el.innerHTML = ''; back?.isConnected && back.focus({ preventScroll: true }); back = null; return; } at = performance.now() / 1000;
    el.className = `ch-${now.kind}${env.calm() ? ' calm' : ''}`; el.innerHTML = `<div class="ch-in"><div class="ch-art">${now.butt || now.fit ? '<canvas width="320" height="320"></canvas>' : env.pic(now.art)}</div><small>${now.title}</small><h3>${now.name}</h3><p>${now.line || ''}</p><button data-cheer="1">${list.length ? 'Next' : 'Lovely'}</button>${list.length ? '<button data-cheer="all" class="ch-skip">Skip all</button>' : ''}</div>`; el.hidden = false; env.fx(sound[now.kind] || 'ready', .9);
    if (now.fit) env.outfit(el.querySelector('canvas'), now.fit); el.querySelector('button').focus({ preventScroll: true });
  }
  return {
    build(root) { el = document.createElement('div'); el.id = 'rsCheer'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Celebration'); root.append(el); },
    show(l) { if (!l.length) return; if (el.hidden) back = document.activeElement; list.push(...l); if (el.hidden) next(); }, get open() { return !!el && !el.hidden; },
    click(all) { if (performance.now() / 1000 - at < .25) return; if (all) list = []; next(); }, skip() { list = []; next(); },
    frame(t) { if (!el || el.hidden || !now) return; const u = t / 1000 - at; if (now.butt) { const b = byId(BUTTS, now.butt), c = el.querySelector('canvas'); if (c) portraitCard(c, b, t / 1000, { calm: env.calm(), act: u < 1.2 ? 'run' : '' }); } if (u > LONG && !el.contains(document.activeElement)) next(); },
  };
}
