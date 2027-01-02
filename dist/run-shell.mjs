// What is around every menu page: one line at the top with the way back, the name of the page and your coins. Everything starts
// from the home screen (run-home.mjs), so there are no tabs to keep track of.
import { BUTTS, STAGES, byId } from './run-data.mjs';
import { homeOf, weakOf } from './run-homes.mjs';
import { GOALS, standing } from './run-goals.mjs';
import { EVERY } from './run-crapendium.mjs';
import { reachable } from './run-bossfile.mjs';

/** Every page, in the order the shoulder buttons go through them: id, name, and its one line of wit. */
export const TABS = [['home', 'Home', ''], ['butts', 'Butts', 'Choose your cheeks.'], ['looks', 'Outfits', 'Clothes do not make the butt.'], ['stages', 'Stages', 'Somewhere to go.'], ['shop', 'Upgrades', 'Building a better behind.'], ['goals', 'Goals', 'Questionable accomplishments.'], ['crap', 'Crapendium', 'Know your enemies. Steal their clothes.'], ['book', 'Guide', 'Required bathroom reading.'], ['dump', 'Audio Dump', 'Music to go to.'], ['stats', 'Stats', 'Your permanent record. It will follow you around.']];
export const MODE = { standard: 'Standard', daily: 'Daily Run', rush: 'Boss Rush', endless: 'Endless', sandbox: 'Sandbox' };
export const START = { standard: 'START RUN', daily: 'START DAILY RUN', rush: 'START BOSS RUSH', endless: 'START ENDLESS', sandbox: 'START TEST RUN' };
export const ARROW = '<svg class="st-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

export function shell(env) {
  const { pic } = env, save = () => env.save();
  const badge = id => { const n = save().news[id]?.length || 0; return n ? `<i class="nb" aria-label="${n} new">${n > 9 ? '9+' : n}</i>` : ''; }, news = id => `<span class="nx" data-news="${id}">${badge(id)}</span>`;
  const badges = () => env.root().querySelectorAll('[data-news]').forEach(el => { el.innerHTML = badge(el.dataset.news); });
  const head = (tab, coins) => { const [, name, line] = tab === 'plan' ? ['', 'Build Planner', 'Plan the perfect mess.'] : TABS.find(t => t[0] === tab); return `<div class="rs-top"><button class="bk" data-act="goBack">${ARROW}Back</button><h2>${name}</h2><p>${line}</p><span class="rs-coins">${pic('coin')} ${coins}</span></div>`; };
  /** What will actually be played: the daily run picks for you. */
  function next() { const s = save(), m = env.mode(), d = m === 'daily' ? env.daily() : null, b = d ? d.butt : byId(BUTTS, s.butt) || BUTTS[0], x = d ? d.stage : byId(STAGES, s.stage) || STAGES[0]; return { b, x, m, d, ok: d || env.owned(b) }; }
  /** Only what matters to the run you are about to start: how butt and stage get along, the bounty, the goals you track. */
  function notes({ b, x, m }) {
    const s = save(), h = homeOf(b, x), w = weakOf(b, x), out = []; if (h) out.push(`<span class="up">${pic('door')}<span><b>Home Turf</b> ${h.why}</span></span>`); if (w) out.push(`<span class="down">${pic('hazard')}<span><b>Vulnerable here</b> ${w.why}</span></span>`);
    if (s.bounty && byId(EVERY, s.bounty)) out.push(!reachable(s, x.id, m) ? `<button class="down" data-link="hunt:${s.bounty}">${pic('poster')}<span><b>${byId(EVERY, s.bounty).name}</b> is not here. Find a stage</span></button>` : `<button data-link="boss:${s.bounty}">${pic('poster')}<span><b>Bounty</b> ${byId(EVERY, s.bounty).name}</span></button>`);
    for (const id of s.tracked) { const g = byId(GOALS, id); if (!g) continue; const [have, of] = standing(g, s); out.push(`<button data-link="goal:${id}">${pic('pin')}<span><b>${g.name}</b> ${of > 1 ? `${Math.min(100, Math.floor(have / of * 100))}%` : ''}</span></button>`); } return out;
  }
  return { head, next, notes, news, badges };
}
