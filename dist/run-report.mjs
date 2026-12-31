// One run on one page: the numbers, what you carried, who you met, how it ended. And a card to show other people.
import { BUTTS, STAGES, WEAPONS, PASSIVES, DEALS, byId } from './run-data.mjs';
import { OUTFITS } from './run-lore.mjs';
import { GOALS } from './run-goals.mjs';
import { itemName, EVERY } from './run-crapendium.mjs';
import { FOES, HAZARDS } from './run-stats.mjs';
import { clock, int, short, pct, link, safe } from './run-parts.mjs';

export const OUTCOME = { d: ['Wiped out', 'skull'], w: ['Victory', 'trophy'], e: ['Won and carried on', 'hourglass'], a: ['Gave up', 'flag'] };
export const MODE = { daily: 'Daily Run', rush: 'Boss Rush', endless: 'Endless', '': 'Standard' };
export const culprit = id => { if (!id) return null; const f = byId(FOES, id), boss = byId(EVERY, id); return f ? { name: f.name, icon: `foe:${id}`, to: boss ? `boss:${id}` : `foe:${id}`, quote: f.quote } : { name: HAZARDS[id] || (id === 'other' ? 'Unknown causes' : id[0].toUpperCase() + id.slice(1)), icon: 'skull', to: '' }; };
const day = at => at ? new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
export const rowsOf = r => [['Character', byId(BUTTS, r.b).name], ['Mode', `${MODE[r.m] ?? 'Standard'}${r.heat ? `, Stink ${r.heat}` : ''}`], ['Survival', clock(r.t)], ['Level reached', int(r.level)], ['Kills', int(r.kills)], ['Bosses defeated', int(r.bosses)], ['Damage dealt', short(r.dealt)], ['Damage received', int(r.taken)], ['Healing received', int(r.healed)], ['Coins earned', int(r.coins)], ['Supers used', int(r.supers)], ['Dashes', int(r.dashes)], ['Snacks eaten', int(r.food)]];
const WORD = { met: 'arrives', down: 'defeated', evo: 'evolves', win: 'Stage beaten' };
export function reportHtml(r, pic, actions = '') {
  const b = byId(BUTTS, r.b), s = byId(STAGES, r.s), [how, icon] = OUTCOME[r.o] || OUTCOME.d, all = r.weapons.reduce((n, w) => n + w.d, 0), k = culprit(r.killer);
  const guns = r.weapons.map(w => { const d = byId(WEAPONS, w.id), l = w.e ? d.evo : d; return `<li><i>${pic(l.icon)}</i>${link(`${w.e ? 'evo' : 'weapon'}:${w.id}`, l.name)}<small>${w.e ? 'Evolved' : `Level ${w.l}`}, since ${clock(w.g)}</small><b>${short(w.d)}</b><span class="mt" role="img" aria-label="${pct(w.d, all)} of weapon damage"><i style="width:${all ? w.d / (r.weapons[0].d || 1) * 100 : 0}%"></i></span><small>${pct(w.d, all)}, ${int(w.k)} kills</small></li>`; }).join('');
  const items = r.items.map(p => { const d = byId(PASSIVES, p.id); return `<button class="rp-chip" data-link="item:${p.id}">${pic(d.icon)}${d.name} <b>${p.l}</b></button>`; }).join(''), deals = r.deals.map(id => byId(DEALS, id)).map(d => `<button class="rp-chip" data-link="deal:${d.id}">${pic(d.icon)}${d.name}</button>`).join('');
  const line = r.marks.map(m => { const f = m.k === 'evo' ? byId(WEAPONS, m.id)?.evo : m.k === 'win' ? { name: '', icon: 'trophy' } : byId(EVERY, m.id); if (!f) return ''; const ic = m.k === 'met' || m.k === 'down' ? `foe:${m.id}` : f.icon; return `<li class="k-${m.k}"><time>${clock(m.t)}</time><i>${pic(ic)}</i><span>${m.k === 'win' ? WORD.win : `<b>${f.name}</b> ${WORD[m.k]}`}</span></li>`; }).join('');
  const goals = r.goals.map(id => byId(GOALS, id)).filter(Boolean), loot = r.loot.map(id => byId(OUTFITS, id)).filter(Boolean);
  return `<article class="rp"><header class="rp-top"><canvas id="rpArt" width="640" height="260" role="img" aria-label="${b.name} in ${s.name}"></canvas><div><small>${r.n ? `Run #${int(r.n)}` : 'A run'}${r.at ? `, ${day(r.at)}` : ''}</small><h3>${s.name}</h3><p class="rp-how o-${r.o}">${pic(icon)}${how} at ${clock(r.t)}</p>${r.title ? `<p>Known as <b>${safe(r.title)}</b></p>` : ''}</div></header>${actions}
    <dl class="rp-nums">${rowsOf(r).map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${k ? `<section><h4>Cause of death</h4><p class="rp-death"><i>${pic(k.icon)}</i>${k.to ? link(k.to, k.name) : `<b>${k.name}</b>`}${k.quote ? `<q>${k.quote}</q>` : ''}</p></section>` : ''}
    <section><h4>Weapons</h4>${guns ? `<ul class="rp-guns">${guns}</ul>` : '<p class="st-dim">None.</p>'}</section>${items ? `<section><h4>Items</h4><div class="rp-chips">${items}</div></section>` : ''}${deals ? `<section><h4>Deals</h4><div class="rp-chips">${deals}</div></section>` : ''}
    ${line ? `<section><h4>Timeline</h4><ol class="rp-line">${line}</ol></section>` : ''}${goals.length ? `<section><h4>Goals completed</h4><div class="rp-chips">${goals.map(g => `<button class="rp-chip" data-link="goal:${g.id}">${pic(g.icon || 'flag')}${g.name}</button>`).join('')}</div></section>` : ''}${loot.length ? `<section><h4>Clothes earned</h4><div class="rp-chips">${loot.map(o => `<button class="rp-chip" data-link="fit:${o.id}">${pic('hanger')}${itemName(o)}</button>`).join('')}</div></section>` : ''}</article>`;
}
