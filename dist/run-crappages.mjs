// The Crapendium in words: a spread for every boss, the contents, the bounty board, what you have done so far, and the file on every boss.
// HTML only, so it can be checked without a browser. run-crapscreen.mjs puts it on screen and makes it move.
import { ARMS, shut } from './run-arms.mjs';
import { STAGES, WEAPONS, slotsOf, lengthOf, monsterAt, AILMENTS, byId } from './run-data.mjs';
import { SECRETS, RIVALS, BIOS } from './run-lore.mjs';
import { menu, HEART } from './run-parts.mjs';
import { mark as sign } from './run-marks.mjs';
import { MONSTERS } from './run-monsters.mjs';
import { fileOf, DARES, DARE_PAY } from './run-dossier.mjs';
import { collection, glowOf, progress, BOUNTY_PAY } from './run-drops.mjs';
import { LOOKS } from './run-looks.mjs';
import { FIGHTS } from './run-fights.mjs';
import { GUIDE } from './run-guide.mjs';
import { EVERY, itemName, seenOf, movesOf, POSES } from './run-crapendium.mjs';
import { places, tally, met, standing, LEVELS, danger, tactics, SPAN, phaseTitle, relation, recommended, passes, search, sorted, counts, FILTERS, SORTS } from './run-bossfile.mjs';

const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, many = n => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${(n / 1e3).toFixed(1)}K` : Math.round(n).toLocaleString('en-US');
const safe = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), times = n => n === 1 ? 'Once' : n ? `${many(n)} times` : 'Never';
const STATE = { '': 'Unknown', met: 'Met', beaten: 'Defeated', near: 'Nearly complete', whole: 'Collection complete', master: 'Fully mastered' };
const slotName = o => LOOKS.find(([k]) => k === o.slot)[1], pieces = id => [...collection(id), glowOf(id)].filter(Boolean);
/** The last one is for phones, where the buttons under the photo have no room of their own. */
export const TABS = [['over', 'Overview'], ['fight', 'Combat'], ['loot', 'Collection'], ['past', 'History'], ['watch', 'Watch']];
export const RATES = [.25, .5, 1, 2];

/** One boss on the shelf. when: a time or 'Secret', in the stage view. */
export function cardHtml(save, d, pic, when = '') {
  const p = progress(save, d.id), at = standing(save, d), n = tally(save, d.id).n, aim = save.bounty === d.id, dare = save.trophies[d.id]?.dare, name = at ? d.name : '???';
  return `<div class="cp-card s-${at || 'dark'}${aim ? ' aim' : ''}"><button data-crap="${d.id}" aria-label="${at ? name : 'Unknown boss'}${when ? `, ${when}` : ''}. ${STATE[at]}. ${p.have} of ${p.of} collected${aim ? '. Your bounty' : ''}"><span class="cp-pic"><canvas data-face="${d.id}" data-back="${places(d)[0].stage.id}" width="180" height="180"></canvas>${at ? '' : '<b class="cp-q" aria-hidden="true">?</b>'}</span>${when ? `<small class="cp-when">${when}</small>` : ''}${aim ? '<span class="cp-ribbon">Wanted</span>' : ''}<span class="cp-marks">${n ? `<i title="Defeated">${pic('check')}</i>` : ''}${dare ? `<i title="Secret challenge done">${pic('star')}</i>` : ''}</span><b class="cp-name">${name}</b><span class="cp-prog"><u style="width:${p.of ? p.have / p.of * 100 : 0}%"></u><em>${p.whole ? `${pic('medal')} All ${p.of}` : `${p.have} / ${p.of}`}</em></span></button></div>`;
}

// ---- The book -------------------------------------------------------------------------------------
/** Who shows up on a stage, with the time, in the order you meet them. */
const cast = s => { const pair = RIVALS[s.id]; return [...s.bosses.flatMap((id, i) => (i === 2 && pair ? pair : [id]).map(q => [byId(EVERY, q), clock(slotsOf(s)[i].at)])), [SECRETS.find(d => d.stage === s.id), 'Secret'], [MONSTERS.find(d => d.stage === s.id), clock(monsterAt(s))]].filter(([d]) => d); };
/** Every boss once, in the order of the stages: the pages of the book. */
export const ORDER = [...new Set([...STAGES.flatMap(s => cast(s).map(([d]) => d)), ...EVERY])];
const turner = (way, off, text) => `<button class="rnd cp-turn ${way < 0 ? 'l' : 'r'}" data-act="${way < 0 ? 'pageBack' : 'pageNext'}" aria-label="${text}" ${off ? 'disabled' : ''}>${sign(way < 0 ? 'prev' : 'next')}</button>`;
const sheets = (left, right, before = '', after = '') => `<div class="cp-book" data-spot>${before}<section class="cp-leaf l">${left}</section><section class="cp-leaf r">${right}</section>${after}</div>`;
const dots = d => `<span class="cp-threat" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= danger(d) + 1 ? 'on' : ''}"></i>`).join('')}</span> ${LEVELS[danger(d)]}`;
const DOORS = [['index', 'All bosses', 'list'], ['board', 'Bounty', 'poster'], ['count', 'Progress', 'medal']];

/** One boss over two pages: the photo on the left, the essentials on the right. */
export function spreadHtml(save, d, pic) {
  const known = met(save, d), p = progress(save, d.id), i = ORDER.indexOf(d), h = places(d), aim = save.bounty === d.id, secret = SECRETS.includes(d), f = fileOf(d.id), has = o => save.outfits.includes(o.id), n = tally(save, d.id).n;
  const left = `<div class="cp-photo">${known ? `<canvas id="cpRoom" aria-hidden="true"></canvas><canvas id="cpArt" role="img" aria-label="${d.name}"></canvas>` : `<canvas data-face="${d.id}" class="cp-shadow" width="420" height="420" role="img" aria-label="A shadow"></canvas>`}</div><p class="cp-cap">${known ? `"${d.quote}"` : 'No photo yet'}</p>`;
  const five = `<p class="cp-line"><b>Drops</b><span>${p.have} / ${p.of}</span></p><div class="cp-five">${collection(d.id).map(o => `<button data-drop="${o.id}" class="${has(o) ? '' : 'shut'}" ${known ? '' : 'disabled'} aria-label="${known ? itemName(o) : 'Unknown'}${has(o) ? '' : ', not yours yet'}"><canvas width="130" height="130"></canvas></button>`).join('')}</div>`;
  const right = `<h3 id="pnName">${known ? d.name : '???'}</h3><p class="cp-sub">${known ? f.sub || '' : d.monster ? `Win at ${clock(lengthOf(h[0].stage))} and keep going` : secret ? d.hint : 'You have not met yet'}</p>${five}<dl class="cp-brief"><div><dt>${secret ? 'Hides in' : 'Found in'}</dt><dd>${h[0].stage.name}${h[0].at ? ` at ${clock(h[0].at)}` : ''}${h.length > 1 ? `, and ${h.length - 1} more` : ''}</dd></div>${known ? `<div><dt>Threat</dt><dd>${dots(d)}</dd></div><div><dt>Defeated</dt><dd>${times(n)}</dd></div>` : ''}</dl><div class="act">${!known && (secret || d.monster) ? '' : `<button class="go" data-aim="${d.id}" aria-pressed="${aim}">${aim ? 'Bounty is set' : 'Set bounty'}</button>`}${known ? `<button class="alt" data-act="cpFile">Details</button>` : ''}</div>`;
  return `<div class="scr cp" id="cpBox">${sheets(left, right, turner(-1, !i, 'Boss before'), turner(1, i === ORDER.length - 1, 'Next boss'))}<nav class="cp-doors" aria-label="More in this book">${DOORS.map(([id, t, icon]) => `<button class="quiet" data-desk="${id}">${icon === 'list' ? sign(icon) : pic(icon)}<span>${t}</span></button>`).join('')}</nav></div>`;
}

/** The pages of the contents: a stage each, or a number of cards each when they are sorted some other way. ui: { view: 'stage' | 'all', filter, sort, find } */
export function leaves(save, ui, each) {
  const keep = d => collection(d.id).length && passes(save, d, ui.filter) && (!ui.find || search(save, d, ui.find));
  if (ui.view === 'stage') return STAGES.map(s => ({ stage: s, list: cast(s).filter(([d]) => keep(d)) })).filter(l => l.list.length);
  const l = sorted(save, EVERY.filter(keep), ui.sort).map(d => [d, '']), out = []; for (let i = 0; i < l.length; i += each) out.push({ list: l.slice(i, i + each), from: i, all: l.length }); return out;
}
/** Two pages of the contents, or one on a phone. */
export function listFor(save, pic, ui, two = true) {
  const all = leaves(save, ui, two ? 8 : 9), step = two ? 2 : 1, n = Math.max(1, Math.ceil(all.length / step)); ui.page = Math.max(0, Math.min(ui.page || 0, n - 1));
  if (!all.length) return sheets(`<p class="cp-none">${ui.find ? 'Nobody matches that. Bosses you have not met only show up under their stage.' : { bounty: 'No bounty yet. You can set one on the page of any boss.', fav: 'No favorites yet. There is a heart in the details of every boss.', dark: 'You have met everybody. Everybody has met you.', alive: 'Nobody is left standing.', near: 'No collection is nearly finished.' }[ui.filter] || 'Nobody here.'}</p>`, '');
  const leaf = l => !l ? '' : `<h4 class="cp-room">${l.stage ? `${pic(l.stage.icon)}<span>${l.stage.name}</span>` : `<span>${l.from + 1} to ${l.from + l.list.length} of ${l.all}</span>`}</h4><div class="cp-shelf" data-turns>${l.list.map(([d, when]) => cardHtml(save, d, pic, when)).join('')}</div>`, i = ui.page * step;
  return sheets(leaf(all[i]), two ? leaf(all[i + 1]) : '', turner(-1, !ui.page, 'Page before'), turner(1, ui.page >= n - 1, 'Next page')) + `<p class="cp-no" role="status">Page ${ui.page + 1} of ${n}</p>`;
}
export const indexHtml = (save, pic, ui, two = true) => `<div class="scr cp" id="cpBox"><div class="cp-bar">${menu('sift', 'Show', FILTERS, ui.filter)}${menu('cpby', 'Sort', [['stage', 'By stage'], ...SORTS], ui.view === 'stage' ? 'stage' : ui.sort)}<label class="gd-find">${pic('search')}<input type="text" id="cpFind" placeholder="Search" aria-label="Search the Crapendium" value="${safe(ui.find)}" autocomplete="off" spellcheck="false" maxlength="40"></label></div><div id="cpList">${listFor(save, pic, ui, two)}</div></div>`;

/** The bounty board: the one you are after, or some good ones to start with. */
export function boardHtml(save, pic, ui, open = () => true) {
  const d = save.bounty && byId(EVERY, save.bounty), tips = recommended(save, open), tip = q => { const p = progress(save, q.id); return `<li><button data-aim="${q.id}"><canvas data-face="${q.id}" width="96" height="96"></canvas><span><b>${q.name}</b><small>${p.have} of ${p.of}, ${p.of - p.have} to go</small></span></button></li>`; }, known = d && met(save, d), p = d && progress(save, d.id), h = d && places(d);
  const list = tips.length ? `<h4>${d ? 'Or go after' : 'Good ones to start with'}</h4><ul class="cp-tips">${tips.map(tip).join('')}</ul>` : '<p>Meet a boss or two first. Then you can put a price on them.</p>';
  const left = `<div class="cp-poster${d ? '' : ' none'}"><small>Wanted</small>${d ? `<canvas data-face="${d.id}" width="320" height="320"></canvas>` : '<span class="cp-blank" aria-hidden="true">?</span>'}<b>${pic('coin')} ${BOUNTY_PAY}</b></div>`;
  const right = d ? `<h3 id="pnName">${known ? d.name : 'Somebody unknown'}</h3><ul class="cp-want"><li>${pic('hanger')}<span>Collection ${p.have} of ${p.of}</span></li><li>${pic('gift')}<span>${p.whole ? 'Nothing left to drop, but it still pays' : 'Always drops something you do not own'}</span></li><li>${pic('coin')}<span>${BOUNTY_PAY} coins more</span></li><li>${pic('door')}<span>${h.length === 1 ? h[0].stage.name : `${h.length} eligible stages`}</span></li></ul>${ui.swap ? list : ''}<div class="act"><button class="go" data-link="hunt:${d.id}">Find stage</button><button class="alt" data-act="swapAim" aria-expanded="${ui.swap}">Change</button><button class="alt" data-act="dropAim" aria-label="Cancel the bounty">Cancel</button></div>` : `<h3 id="pnName">No bounty yet</h3><p>Pick one boss. It always drops something you do not own yet, and pays ${BOUNTY_PAY} coins more.</p>${list}`;
  return `<div class="scr cp" id="cpBox">${sheets(left, right)}</div>`;
}
/** What you have done so far, in eight numbers. */
export function countHtml(save, pic) {
  const n = counts(save), num = (icon, have, of, text) => `<li>${pic(icon)}<div><b>${have}${of ? `<small> / ${of}</small>` : ''}</b><span>${text}</span></div></li>`;
  return `<div class="scr cp" id="cpBox">${sheets(`<ul class="cp-nums">${num('eye', n.met, n.all, 'Bosses met')}${num('skull', n.beaten, n.all, 'Defeated')}${num('hanger', n.have, n.of, 'Clothes taken')}${num('medal', n.whole, n.all, 'Collections complete')}</ul>`, `<ul class="cp-nums">${num('lock', n.secrets, n.secretsOf, 'Secrets found')}${num('hazard', n.monsters, n.monstersOf, 'Monsters beaten')}${num('gem', n.legend, n.legendOf, 'Legendary items')}${num('star', n.dares, 0, 'Secret challenges')}</ul>`)}</div>`;
}

// ---- One boss ----------------------------------------------------------------------------------
const fact = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
const placeList = (d, pic) => places(d).map(h => `<button class="ln" data-link="stage:${h.stage.id}">${pic(h.stage.icon)}<span>${h.stage.name}</span><small>${d.monster ? `${clock(h.at)}, after the win` : h.at ? clock(h.at) : 'Secret'}</small></button>`).join('');
const aimButton = (save, d, pic) => { const on = save.bounty === d.id, p = progress(save, d.id); return `<button data-aim="${d.id}" class="cp-aim" aria-pressed="${on}">${pic('poster')}<span><b>${on ? 'Bounty is on' : 'Set a bounty'}</b><small>${p.whole ? 'Nothing left to win, but it pays extra coins' : `Always drops something new, and pays ${BOUNTY_PAY} coins more. One boss at a time`}</small></span></button>`; };

/** The weapon you get for beating this one. */
function bounty(save, d, pic) { const a = ARMS.find(q => q.boss === d.id); if (!a) return ''; const w = byId(WEAPONS, a.id), off = shut(save, a.id); return `<h4>${off ? 'Beat it to unlock' : 'Weapon unlocked'}</h4><div class="cp-where"><button class="ln arm-ln${off ? ' off' : ''}" data-link="weapon:${w.id}">${pic(w.icon)}<span>${w.name}</span><small>${off ? 'Locked' : 'Yours'}</small></button></div>`; }
function overview(save, d, pic) {
  const f = fileOf(d.id), secret = SECRETS.includes(d), rival = Object.values(RIVALS).find(r => r.slice(0, 2).includes(d.id)), other = rival && byId(EVERY, rival.slice(0, 2).find(id => id !== d.id));
  return `<p class="cp-bio">${d.bio || BIOS[d.id] || f.intro || ''}</p><dl class="cp-dl cp-two">${fact('Threat level', dots(d))}${fact('Occupation', f.job)}${fact('Weakness', f.weak)}${fact('Favorite food', f.food)}${fact('Cause of digestive distress', f.cause)}${fact('Says', `"${d.quote}"`)}${other ? fact('Cannot stand', met(save, other) ? `<button class="cp-link" data-crap="${other.id}">${other.name}</button>` : 'Somebody you have not met') : ''}</dl><h4>${secret ? 'Hides in' : 'Found in'}</h4><div class="cp-where">${placeList(d, pic)}</div>${bounty(save, d, pic)}${aimButton(save, d, pic)}`;
}
function combat(save, d, pic, ui) {
  const far = seenOf(save, d.id), g = GUIDE[d.id], moves = movesOf(d), ail = d.ail && byId(AILMENTS, d.ail);
  const phase = i => { const [from, to] = SPAN[i - 1]; if (i > far) return `<li class="cp-phase dark"><div class="cp-range"><i style="left:${100 - from}%;width:${from - to}%"></i></div><h5>${pic('lock')} Phase ${i}</h5><p>Not seen yet. Get it down to ${from}% to find out.</p></li>`; const t = tactics(d, i), li = (icon, k, v) => v ? `<div>${pic(icon)}<dt>${k}</dt><dd>${v}</dd></div>` : '';
    return `<li class="cp-phase p${i}${ui.phase === i ? ' on' : ''}"><div class="cp-range" role="img" aria-label="From ${from}% to ${to}% health"><i style="left:${100 - from}%;width:${from - to}%"></i></div><div class="cp-ph"><canvas data-pf="${i}" width="150" height="150"></canvas><div><small>Phase ${i} · ${from}% to ${to}%</small><h5>${phaseTitle(d, i)}</h5></div></div><p>${g[i - 1]}</p><dl class="cp-tac">${li('target', 'Signature attack', t.name)}${li('hazard', 'Danger', t.danger)}${li('eye', 'Warning', t.warning)}${li('shoe', 'Counter', t.counter)}${t.limb ? li(t.limb.icon, 'Weak point', `${t.limb.name}. It comes loose in this phase. Shoot it off to stun the boss and make it forget an attack.`) : ''}${li('drop', 'Room', t.floor && t.floor + '.')}${li('clock', 'Opportunity', t.chance)}</dl><div class="cp-try"><button data-watch="${i}">${pic('eye')} Watch the attack</button><button data-dodge="${i}">${pic('pad')} Take control</button></div></li>`; };
  return `<ol class="cp-phases">${[1, 2, 3, 4].map(phase).join('')}</ol>${moves.length || ail ? `<h4>In between</h4><ul class="cp-list">${moves.map(m => `<li>${m}</li>`).join('')}${ail ? `<li>Can cause ${pic(ail.icon)} <button class="cp-link" data-link="ail:${ail.id}">${ail.name}</button></li>` : ''}</ul>` : ''}`;
}
function loot(save, d, pic, ui) {
  const p = progress(save, d.id), has = o => save.outfits.includes(o.id), whole = glowOf(d.id), pick = pieces(d.id).find(o => o.id === ui.item);
  const item = o => `<button data-drop="${o.id}" class="${has(o) ? '' : 'shut'}${o.whole ? ' whole' : ''}" aria-pressed="${ui.item === o.id}" aria-label="${itemName(o)}${has(o) ? '' : ', not yours yet'}"><canvas width="160" height="160"></canvas><span>${has(o) ? '' : pic('lock')} ${itemName(o)}</span><small>${o.whole ? 'Glow' : slotName(o)}${o.legend ? ', legendary' : ''}</small></button>`;
  return `<div class="cr-meter" role="img" aria-label="${p.have} of ${p.of} collected"><i style="width:${p.of ? p.have / p.of * 100 : 0}%"></i><b>${p.have} / ${p.of}</b></div>
    ${pick ? `<div class="cp-fit"><canvas id="cpTry" role="img" aria-label="Your butt wearing ${itemName(pick)}"></canvas><div><h5>${itemName(pick)}</h5><p>${pick.whole ? 'The reward for the complete collection.' : `${slotName(pick)}${pick.legend ? ', legendary' : ''}.`} ${has(pick) ? 'Yours.' : 'Just trying it on.'}</p><div class="cp-try">${has(pick) ? `<button class="go" data-act="wearDrop">${save.worn.includes(pick.id) ? 'Take it off' : 'Wear it'}</button>` : ''}<button data-link="fit:${pick.id}">See it in Outfits</button></div></div></div>` : '<p>Tap something to try it on.</p>'}
    <div class="cp-loot">${collection(d.id).map(item).join('')}</div>${whole ? `<h4>Collection reward</h4><div class="cp-loot one">${item(whole)}<p>${p.whole ? 'Every piece is yours, and so is this.' : `Own all ${p.of} pieces and this is yours too, with 150 coins on top. ${p.of - p.have} to go.`}</p></div>` : ''}${aimButton(save, d, pic)}`;
}
function past(save, d, pic) {
  const t = tally(save, d.id), T = save.trophies[d.id] || {}, p = progress(save, d.id), [label, why] = relation(save, d), dare = DARES[fileOf(d.id).dare], row = (k, v) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`, when = save.metAt[d.id];
  return `<div class="cp-bond"><small>You two</small><b>${label}</b><p>${why}</p></div><table class="cp-table"><tbody>${row('Encountered', times(t.met))}${row('Defeated', times(t.n))}${row('Killed you', times(t.deaths))}${row('Fastest victory', T.best ? `${(T.best / 10).toFixed(1)} seconds` : 'None yet')}${row('Damage dealt', many(t.dealt))}${row('Damage received', many(t.taken))}${row('Longest winning streak', T.streak || 0)}${row('Flawless victories', T.clean || 0)}${row('Collection', `${p.have} / ${p.of}`)}${when ? row('Last met', new Date(when).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })) : ''}${T.rare ? row('Rare variant', 'Defeated') : ''}</tbody></table>
    ${dare ? `<div class="cp-dare${T.dare ? ' done' : ''}">${pic(T.dare ? 'star' : 'flag')}<div><small>Secret challenge</small>${t.n ? `<b>${dare.name}</b><p>${dare.text}. ${T.dare ? 'Done.' : `Pays ${DARE_PAY} coins, once.`}</p>` : '<b>Sealed</b><p>Beat it once to find out what it is.</p>'}</div></div>` : ''}`;
}
/** ui: { tab, phase, act, item, play, loop, rate, zoom, room, bare, full } */
export function pageHtml(save, d, pic, ui, sound = false) {
  const known = met(save, d), p = progress(save, d.id), secret = SECRETS.includes(d);
  if (!known) { const h = places(d)[0]; return `<div class="cp-page cp-book" data-spot><div class="cp-view cp-leaf l"><canvas data-face="${d.id}" class="cp-shadow" width="420" height="420"></canvas></div><div class="cp-file cp-leaf r"><h3 id="pnName">${d.monster ? 'Something enormous' : 'Somebody'}</h3><p>${d.monster ? `Win at ${clock(lengthOf(h.stage))} and keep going. Nobody has come back to describe it.` : secret ? d.hint : 'You have not met yet. Stay alive long enough and you will.'}</p><p>It owns ${p.of} things you could wear.</p><div class="cp-where">${placeList(d, pic)}</div>${secret || d.monster ? '' : aimButton(save, d, pic)}</div></div>`; }
  const f = fileOf(d.id), far = seenOf(save, d.id), at = standing(save, d), tool = (act, icon, text, on) => `<button data-act="${act}" ${on === undefined ? '' : `aria-pressed="${!!on}"`} aria-label="${text}" title="${text}">${pic(icon)}</button>`;
  return `<div class="cp-page cp-book t-${ui.tab}" data-spot><div class="cp-view cp-leaf l${ui.full ? ' full' : ''}${ui.bare ? ' bare' : ''}" style="--c:${d.color}"><div class="cp-photo cp-screen"><canvas id="cpRoom" aria-hidden="true" ${ui.room ? '' : 'hidden'}></canvas><canvas id="cpArt" role="img" aria-label="${ui.act === 'attack' ? `${d.name} using ${FIGHTS[d.id].m[ui.phase - 1][0]}` : d.name}"></canvas>${ui.bare ? `<button class="cp-unbare" data-act="cpBare">${pic('eye')} Show buttons</button>` : ''}</div>
      <div class="cp-tools" role="toolbar" aria-label="Viewer">${tool('cpPlay', ui.play ? 'pausebars' : 'play', ui.play ? 'Pause' : 'Play')}${tool('cpAgain', 'swap', 'Replay')}<button data-act="cpRate" aria-label="Speed ${ui.rate} times. Change it">${ui.rate}x</button><button data-act="cpSound" aria-pressed="${sound}" aria-label="Sound">${pic(sound ? 'sound' : 'soundoff')}</button>${tool('cpFull', 'grow', ui.full ? 'Leave full screen' : 'Full screen', ui.full)}${tool('cpLoop', 'loop', 'Loop', ui.loop)}${tool('cpZoom', 'search', `Zoom ${ui.zoom} times. Change it`)}${tool('cpRoomy', 'door', 'Show the stage', ui.room)}${tool('cpBare', 'eye', 'Hide the buttons')}</div>
      <div class="cp-names" role="group" aria-label="Phase">${[1, 2, 3, 4].map(i => `<button data-phase="${i}" aria-pressed="${ui.phase === i}" ${i > far ? 'disabled' : ''} aria-label="Phase ${i}, ${i > far ? 'not seen yet' : phaseTitle(d, i)}"><b>${i}</b><span>${i > far ? pic('lock') : phaseTitle(d, i)}</span></button>`).join('')}</div>
      <div class="cp-poses" role="group" aria-label="Movements"><button data-pose="attack" class="wide" aria-pressed="${ui.act === 'attack'}">${pic('target')} Attacks: ${FIGHTS[d.id].m[ui.phase - 1][0]}</button>${POSES.map(([k, name]) => `<button data-pose="${k}" aria-pressed="${ui.act === k}" ${k === 'death' && far < 5 ? 'disabled' : ''}>${k === 'death' && far < 5 ? pic('lock') : ''}${name}</button>`).join('')}</div>
      <p class="cp-cap">${ui.act === 'attack' ? `The arrow shows the way out. ${pic('pad')} <button class="cp-link" data-dodge="${ui.phase}">Try it yourself</button>` : ui.act === 'death' ? GUIDE[d.id][4] : ui.phase === 1 ? `"${d.quote}"` : phaseTitle(d, ui.phase)}</p></div>
    <div class="cp-file cp-leaf r"><div class="cp-who"><div><h3 id="pnName">${d.name}</h3><p class="cp-sub">${[f.sub, STATE[at]].filter(Boolean).join(', ')}</p></div><button class="hrt" data-act="cpFav" aria-pressed="${save.favBosses.includes(d.id)}" aria-label="Favorite">${HEART}</button></div><div class="cp-tabs" role="tablist" aria-label="File">${TABS.map(([id, t]) => `<button role="tab" data-file="${id}" id="cpT-${id}" aria-selected="${ui.tab === id}" aria-controls="cpPane">${t}</button>`).join('')}</div><div id="cpPane" role="tabpanel" aria-labelledby="cpT-${ui.tab}">${({ over: overview, fight: combat, loot, past }[ui.tab] || overview)(save, d, pic, ui)}</div></div></div>`;
}
