// The Crapendium: one page for every boss, and the list that leads to them. HTML only; run.mjs puts it on screen.
import { BOSSES, STAGES, slotsOf, lengthOf, monsterAt, AILMENTS, ENEMIES, byId } from './run-data.mjs';
import { SECRETS, RIVALS, BIOS, OUTFITS } from './run-lore.mjs';
import { MONSTERS } from './run-monsters.mjs';
import { fileOf, DARES, DARE_PAY } from './run-dossier.mjs';
import { collection, glowOf, progress, BOUNTY_PAY } from './run-drops.mjs';
import { LOOKS } from './run-looks.mjs';
import { FIGHTS } from './run-fights.mjs';
import { GUIDE } from './run-guide.mjs';
import { phaseName } from './run-boss.mjs';
export const EVERY = [...BOSSES, ...SECRETS, ...MONSTERS];
const bare = n => n.replace(/^The /, '');
export const itemName = o => o.name || `Glow of ${bare(byId(EVERY, o.boss).name)}`;
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
/** Where and when a boss turns up: [{ stage, at }]. Rivals share the third slot. */
export const homes = id => STAGES.flatMap(s => { const list = [...s.bosses], pair = RIVALS[s.id]; const at = list.indexOf(id), i = at >= 0 ? at : pair && pair[1] === id ? 2 : -1; return i >= 0 ? [{ stage: s, at: slotsOf(s)[i].at, late: s.slots ? slotsOf(s)[i].late : i }] : []; });
const THREAT = ['Unpleasant', 'Concerning', 'Severe', 'Dire', 'Catastrophic'];
const threat = d => d.monster ? 'Biblical' : SECRETS.includes(d) ? 'Classified' : THREAT[Math.max(0, ...homes(d.id).map(h => h.late))];
const MOVES = { charge: 'Charges straight at you', cooler: 'Throws things out of a cooler', ring: 'Fires in every direction', mop: 'Sweeps a wide circle', aimed: 'Takes careful aim', summon: 'Calls for help', spiral: 'Fires in a spiral', wall: 'Closes in with a wall, one gap', mines: 'Leaves traps on the floor', pull: 'Drags you closer', blink: 'Appears somewhere else', diapers: 'Throws diapers', tantrum: 'Has a tantrum', stomp: 'Jumps on you', cross: 'Fires in a cross', rain: 'Makes it rain', spills: 'Spills on purpose', chase: 'Bombards the spot you just left', cage: 'Fences you in, one way out', sweep: 'Clears the room row by row', blow: 'Blows you away', sprinkler: 'Turns while firing', family: 'Brings the family', debris: 'Drops the ceiling', beam: 'Sweeps a beam', quake: 'Shakes the ground', stream: 'Fires without a break', flood: 'Floods the room', slams: 'Slams the floor, over and over', rampage: 'Runs wild', vacuum: 'Inhales everything' };
const HABITS = { puddle: 'Leaves puddles that slow you down', clean: 'Mops up every puddle in its way, yours too', corrupt: 'Corrupts patches of floor: your weapons lag in them', swarm: 'Bursts into a swarm and cannot be hit until it is back', suck: 'Pulls in enemies, coins and shots', rally: 'Fires up everyone nearby', copies: 'Prints cheap copies of you', repo: 'Takes coins off the floor. Beat it to get them back', gust: 'Pushes you around', plates: 'Raises a guard now and then. Wait for the gap', quake: 'Sends out a shockwave with one gap', burner: 'Leaves fires on the floor', crumbs: 'Drops bits that walk off by themselves', eat: 'Swallows enemies that fall near it, and grows', dark: 'Turns the lights off', decoys: 'Splits into fakes. The real one has a shadow' };

/** Bosses found so far are shown; secret ones and monsters stay in the dark until beaten. */
export const knows = (save, d) => d.monster ? save.monsters.includes(d.id) : !SECRETS.includes(d) || save.secrets.includes(d.id);
/** How far into a fight you have seen: 1 to 4, and 5 once you have watched it fall. */
export const seenOf = (save, id) => wins(save, id) ? 5 : Math.max(1, Math.min(4, save.seen?.[id] || 1));
export const loadSeen = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([id, n]) => byId(EVERY, id) && Number.isInteger(n) && n > 1 && n < 5));
/** Everything a boss can be asked to do on its page, besides fighting. */
export const POSES = [['', 'Waits'], ['walk', 'Walks'], ['enter', 'Arrives'], ['hurt', 'Gets hit'], ['stunned', 'Is stunned'], ['taunt', 'Gloats'], ['death', 'Falls']];
const SPAN = ['100% to 70%', '70% to 40%', '40% to 15%', '15% to 0%'];
const wins = (save, id) => Math.max(save.trophies[id]?.n || 0, Object.values(save.stats.butts).reduce((n, b) => n + (b.kinds[id] || 0), 0));
const meter = (have, of) => `<div class="cr-meter" role="img" aria-label="${have} of ${of} collected"><i style="width:${of ? have / of * 100 : 0}%"></i><b>${have} / ${of}</b></div>`;

export function shelf(save, pic) {
  const all = EVERY.filter(d => collection(d.id).length), sum = all.reduce((n, d) => { const p = progress(save, d.id); return { have: n.have + p.have, of: n.of + p.of, whole: n.whole + p.whole }; }, { have: 0, of: 0, whole: 0 }), aim = save.bounty && byId(EVERY, save.bounty);
  const card = (d, when) => { const p = progress(save, d.id), known = knows(save, d); return `<button data-crap="${d.id}" class="${known ? '' : 'dark'}${save.bounty === d.id ? ' aim' : ''}" aria-label="${known ? d.name : 'Unknown'}, ${p.have} of ${p.of} collected${save.bounty === d.id ? ', bounty' : ''}"><small>${when}</small><canvas data-face="${d.id}" width="120" height="120"></canvas><span>${known ? d.name : '???'}</span><em class="${p.whole ? 'whole' : ''}">${p.whole ? pic('medal') : `${p.have}/${p.of}`}</em></button>`; };
  return `<div class="cr-head"><div><h3>The Crapendium</h3><p>Everyone who ever tried to stop you. Beat them again for the rest of what they own.</p></div>${meter(sum.have, sum.of)}<p>${sum.whole} of ${all.length} collections complete.${aim ? ` Bounty on <b>${aim.name}</b>.` : ' No bounty set. Open a page to set one.'}</p></div>`
    + STAGES.map(s => { const pair = RIVALS[s.id], list = s.bosses.flatMap((id, i) => i === 2 && pair ? [[pair[0], i], [pair[1], i]] : [[id, i]]); return `<h4>${pic(s.icon)} ${s.name}</h4><div class="cr-shelf">${list.map(([id, i]) => card(byId(BOSSES, id), clock(slotsOf(s)[i].at))).join('')}${card(SECRETS.find(d => d.stage === s.id), 'Secret')}${card(MONSTERS.find(d => d.stage === s.id), clock(monsterAt(s)))}</div>`; }).join('');
}

export function page(save, id, pic, phase = 1, act = '') {
  const d = byId(EVERY, id), f = fileOf(id), known = knows(save, d), T = save.trophies[id] || {}, n = wins(save, id), p = progress(save, id), secret = SECRETS.includes(d), slotName = o => LOOKS.find(([k]) => k === o.slot)[1], [kind, how] = (f.trick || '').split(':'), ail = d.ail && byId(AILMENTS, d.ail), dare = DARES[f.dare];
  const where = d.monster || secret ? [{ stage: byId(STAGES, d.stage), at: d.monster ? monsterAt(byId(STAGES, d.stage)) : 0 }] : homes(id), fact = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '', back = `<button data-act="shelf" class="cr-back">${pic('undo')} All bosses</button>`;
  if (!known) return `${back}<div class="cr-page"><div class="cr-stage"><canvas id="crArt" width="520" height="520" data-dark="1"></canvas></div><div><h3>${d.monster ? 'Something enormous' : 'Somebody'}</h3><p>${pic(where[0].stage.icon)} ${where[0].stage.name}${d.monster ? `, at ${clock(monsterAt(where[0].stage))}. Win at ${clock(lengthOf(where[0].stage))} and keep going.` : ''}</p><p>${d.monster ? 'Nobody has come back to describe it.' : d.hint}</p><p>It owns ${p.of} things you could wear.</p></div></div>`;
  const far = seenOf(save, id), phaseText = i => i === 1 ? 'Fresh' : phaseName(d, i), [limb, part] = FIGHTS[id].limb;
  const moves = [...new Set((d.moves || []).flat().join(',').split(','))].map(m => MOVES[m]).filter(Boolean);
  return `${back}<div class="cr-page"><div class="cr-stage" style="--c:${d.color}"><canvas id="crArt" width="520" height="520" role="img" aria-label="${d.name}"></canvas><canvas id="crLive" class="${act === 'attack' ? '' : 'off'}" role="img" aria-label="${d.name} using ${FIGHTS[id].m[phase - 1][0]}"></canvas>
      <div class="cr-phases" role="group" aria-label="Phase">${[1, 2, 3, 4].map(i => `<button data-phase="${i}" aria-pressed="${phase === i}" ${i > far ? 'disabled' : ''} aria-label="Phase ${i}, ${i > far ? 'not seen yet' : phaseText(i)}">${i > far ? pic('lock') : i}</button>`).join('')}</div>
      <button data-pose="attack" class="cr-attack" aria-pressed="${act === 'attack'}">${pic('eye')}<span>Watch the attack: <b>${FIGHTS[id].m[phase - 1][0]}</b></span></button>
      <div class="cr-poses" role="group" aria-label="Movements">${POSES.map(([k, name]) => `<button data-pose="${k}" aria-pressed="${act === k}" ${k === 'death' && far < 5 ? 'disabled' : ''}>${k === 'death' && far < 5 ? pic('lock') : ''}${name}</button>`).join('')}</div>
      <p>${act === 'death' ? GUIDE[id][4] : phase === 1 ? `"${d.quote}"` : `<b>${phaseText(phase)}</b>`}</p></div>
    <div class="cr-file"><h3>${d.name}</h3>${f.sub ? `<p class="cr-sub">${f.sub}</p>` : ''}<p>${d.bio || BIOS[id] || f.intro || ''}</p><dl>${fact('Threat level', threat(d))}${fact('Occupation', f.job)}${fact('Weakness', f.weak)}${fact('Favorite food', f.food)}${fact('Cause of digestive distress', f.cause)}${fact('Found in', where.map(h => `${pic(h.stage.icon)} ${h.stage.name}${h.at ? ` ${clock(h.at)}` : ''}`).join('<br>'))}</dl></div></div>
    <button data-act="bounty" class="cr-bounty" aria-pressed="${save.bounty === id}">${pic('eye')}<div><b>${save.bounty === id ? 'Bounty is on' : p.whole ? 'Collection complete' : 'Set a bounty'}</b><small>${p.whole ? 'Beating it still pays extra coins' : `Always drops something new, and pays ${BOUNTY_PAY} coins more. One boss at a time`}</small></div></button>
    <h4>Collection</h4>${meter(p.have, p.of)}<div class="rs-butts cr-drops">${[...collection(id), glowOf(id)].filter(Boolean).map(o => { const has = save.outfits.includes(o.id); return `<button data-drop="${o.id}" class="${has ? '' : 'locked'}" ${has ? '' : 'disabled'} aria-pressed="${save.worn.includes(o.id)}"><canvas width="160" height="160"></canvas><span>${has ? itemName(o) : o.whole ? 'Complete the set' : 'Not yet'}</span><small>${o.whole ? 'Glow' : slotName(o)}${o.legend ? ', legendary' : ''}</small></button>`; }).join('')}</div>
    <h4>The fight</h4><ol class="cr-fight">${GUIDE[id].slice(0, 4).map((text, i) => `<li class="${i < far ? '' : 'dark'}"><small>${SPAN[i]}</small>${i < far ? `<b>${phaseText(i + 1)}</b>${phaseText(i + 1).toLowerCase() === FIGHTS[id].m[i][0].toLowerCase() ? '' : `<em>${pic('hazard')} ${FIGHTS[id].m[i][0]}</em>`}<p>${text}</p>` : '<b>Not seen yet</b><p>Get it this far to find out.</p>'}</li>`).join('')}</ol>${far > 1 ? `<p class="cr-part">${pic(limb)} In its second phase the ${part.toLowerCase()} comes loose. Shoot it off to stun it and make it forget an attack.</p>` : ''}
    <div class="cr-two"><div><h4>In between</h4><ul>${[...moves, HABITS[kind]].filter(Boolean).map(m => `<li>${m}</li>`).join('')}${ail ? `<li>Can cause ${pic(ail.icon)} ${ail.name}</li>` : ''}</ul></div>
    <div><h4>Your history</h4><dl>${fact('Beaten', n ? `${n} ${n === 1 ? 'time' : 'times'}` : 'Never')}${fact('Fastest win', T.best ? `${(T.best / 10).toFixed(1)} seconds` : 'None yet')}${fact('It got you', T.deaths ? `${T.deaths} ${T.deaths === 1 ? 'time' : 'times'}` : 'Never')}${T.rare ? fact('Rare variant', 'Beaten') : ''}</dl>${dare ? `<h4>Secret challenge</h4><p>${n ? `${pic(T.dare ? 'star' : 'flag')} <b>${dare.name}.</b> ${dare.text}. ${T.dare ? 'Done.' : `Pays ${DARE_PAY} coins.`}` : 'Beat it once to find out.'}</p>` : ''}</div></div>`;
}
