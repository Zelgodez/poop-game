// The Guide tab: a landing page with a search box and a card for every chapter, a list for each chapter, and a page for each
// thing in it. Everything it says comes from run-facts.mjs, which reads the game's own numbers.
import { BUTTS, WEAPONS, PASSIVES, DEALS, COMBOS, EVENTS, BOOSTS, AILMENTS, STAGES, ENEMIES, GOBLIN, AI_TEXT, BOSSES, STATS, describe, byId } from './run-data.mjs';
import { RIVALS, BIOS } from './run-lore.mjs';
import { SECTIONS, BASICS, RISKS, typeLine, modifiers, sheet as numbersOf, levels, starters, dealFacts, ailFacts, stageFacts, controls, search } from './run-facts.mjs';
import { EVERY, knows } from './run-crapendium.mjs';
import { met } from './run-bossfile.mjs';
import { shut, goalText, part, partText, foundOf } from './run-arms.mjs';
import { Show } from './run-practice.mjs';
import { TICK, fit, wide, seen, layout, hold, link, bar, empty, clock, int, safe } from './run-parts.mjs';

const ONE = Object.fromEntries(SECTIONS.map(s => [s.id, s])), PLURAL = { foe: 'Enemies' };
export function manualScreen(env) {
  const ui = { sec: '', at: '', find: '', sheet: false, evo: false }, { $, pic, chips } = env; let isWide = null, show = null, stills = [], clips = [], turn = 0;
  const save = () => env.save(), sec = () => ONE[ui.sec], list = () => sec().list(save()), now = () => sec() && (list().find(e => e.id === ui.at) || (isWide ? list()[0] : null)), got = s => s.found?.(save()), mark = def => describe(def.mods || {});
  const effect = d => d.text ? [{ text: d.text, good: BOOSTS.includes(d) }] : mark(d), row = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`, set = l => `<div class="rs-chips">${chips(l)}</div>`, face = b => link(`butt:${b.id}`, `${pic(b.icon)}${b.name}`, 'tag'), faces = l => `<div class="gd-tags">${l.map(face).join('')}</div>`;
  const beat = id => got(ONE.foe).includes(id), known = d => knows(save(), d), boss = d => known(d) ? link(`boss:${d.id}`, `${pic('foe:' + d.id)}${d.name}`, 'tag') : `<span class="tag">${pic('lock')}???</span>`;

  // ---- The landing page ----------------------------------------------------------------------
  const field = () => `<label class="gd-find">${pic('search')}<input type="text" id="gdFind" placeholder="Search weapons, items, effects, enemies" aria-label="Search the guide" value="${safe(ui.find)}" autocomplete="off" spellcheck="false" maxlength="40"><button data-act="unfind" aria-label="Clear the search" ${ui.find ? '' : 'hidden'}>Clear</button></label>`;
  function results() { const l = search(ui.find, save()); return l.length ? `<p class="st-count" role="status">${l.length === 40 ? 'The first 40 matches' : l.length === 1 ? '1 match' : `${l.length} matches`}</p><div class="gd-list">${l.map(o => item(o.e, o.s, true)).join('')}</div>` : empty(pic, 'search', 'Nothing by that name', 'Try a shorter word, or what the thing does, like "poison".'); }
  const chapters = () => `<div class="gd-cards">${SECTIONS.map(s => { const n = s.list(save()).length, f = got(s); return `<button data-sec="${s.id}"><i>${pic(s.icon)}</i><b>${s.name}</b><span>${s.text}</span><small>${f ? `${f.length} of ${n} discovered` : `${n} ${n === 1 ? 'entry' : 'entries'}`}</small>${f ? bar(f.length, n) : ''}</button>`; }).join('')}</div><div class="gd-more"><button data-link="tab:crap">${pic('skull')}<span><b>The Crapendium</b>Every boss has a file of its own</span></button><button data-act="planner">${pic('frame')}<span><b>Build Planner</b>Plan the perfect mess</span></button></div>`;
  const landing = () => `<div class="st-wrap"><div class="rs-scroll gd-home"><div class="gd-hero"><div><h3>The Survival Guide</h3><p>Required bathroom reading.</p></div>${field()}</div><div id="gdBody">${ui.find.trim() ? results() : chapters()}</div></div></div>`;

  // ---- A chapter -------------------------------------------------------------------------------
  function item(e, s, away = false) {
    const f = got(s), met = !f || f.includes(e.id), foe = s.id === 'foe'; if (e.off) return `<button class="gd-item off${!away && now()?.id === e.id ? ' on' : ''}" data-entry="${s.id}:${e.id}" ${away ? '' : `aria-pressed="${now()?.id === e.id}"`} aria-label="${e.name === '???' ? 'Unknown evolution' : e.name}. Locked. ${e.text}"><i>${pic(e.icon)}</i><span><b>${e.name}</b><small>${e.text}</small>${s.id === 'weapon' ? meter(e.id) : ''}</span><em class="gd-lock">${pic('lock')}</em></button>`; return `<button class="gd-item${!away && now()?.id === e.id ? ' on' : ''}${met ? '' : ' fresh'}${foe && !met ? ' dark' : ''}" data-entry="${s.id}:${e.id}" ${away ? '' : `aria-pressed="${now()?.id === e.id}"`}>${foe ? `<canvas data-foe2="${e.id}" width="84" height="84"></canvas>` : `<i>${pic(e.icon)}</i>`}<span><b>${foe && !met ? '???' : e.name}</b><small>${foe && !met ? 'Not beaten yet' : `${away ? `${s.name}. ` : ''}${e.text}`}</small></span>${f && met ? TICK : ''}</button>`;
  }
  /** How far along a locked weapon is, when there is something to count. */
  function meter(id) { const t = partText(save(), id), [n, of] = part(save(), id); return t ? `<u class="gd-far"><s style="width:${n / of * 100}%"></s><q>${t}</q></u>` : ''; }
  const first = () => `<div class="gd-basics">${BASICS.map((b, i) => `<article><canvas data-clip="${b.id}" role="img" aria-label="${b.name}"></canvas><h4><em>${i + 1}</em>${b.name}</h4><p>${b.text}</p></article>`).join('')}</div>`;
  function chapter() {
    const s = sec(), f = got(s), n = list().length, head = `<div class="gd-head"><button data-act="chapters" class="bk"><svg class="st-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Guide</button><h3>${pic(s.icon)}${s.name}</h3><small>${s.id === 'weapon' ? `${foundOf(save())} of ${n} unlocked` : f ? `${f.length} of ${n} discovered` : ''}</small></div>`;
    if (s.id === 'start') return `<div class="st-wrap"><div class="rs-scroll">${head}${first()}<div class="gd-more"><button data-act="tryNow" class="go">${pic('duck')}<span><b>Try it</b>A room where nothing can stop you</span></button><button data-sec="keys">${pic('pad')}<span><b>Controls</b>Keyboard, controller and touch</span></button></div></div></div>`;
    if (s.id === 'keys') return `<div class="st-wrap"><div class="rs-scroll">${head}<div class="gd-keys">${controls().map(c => `<section><h4>${pic(c.icon)}${c.name}</h4><dl>${c.rows.map(r => row(...r)).join('')}</dl></section>`).join('')}</div><div class="gd-more"><button data-act="settings">${pic('gear')}<span><b>Change them</b>Every key and button can be moved in Settings</span></button></div></div></div>`;
    return layout(isWide, `${head}<div class="gd-list">${list().map(e => item(e, s)).join('')}</div>`, panel, ui.sheet && now());
  }

  // ---- One page -----------------------------------------------------------------------------------
  const head = (icon, name, sub = '') => `<div class="gd-top"><i>${pic(icon)}</i><div><h3 id="pnName">${name}</h3>${sub ? `<p>${sub}</p>` : ''}</div></div>`, live = (label, more = '') => `<div class="st-view gd-view"><canvas id="gdView" role="img" aria-label="${label}"></canvas>${more}</div>`;
  const byWeapon = id => { const b = {}; for (const q of Object.values(save().stats.butts)) { const w = q.by[id]; if (w) for (const k of ['d', 'k', 'r', 'e']) b[k] = (b[k] || 0) + (w[k] || 0); } return b; };
  const PAGES = {
    weapon(id) {
      const w = byId(WEAPONS, id), t = typeLine(id), p = byId(PASSIVES, w.with), by = starters(id).filter(b => env.visible(b)), mine = byWeapon(id), pairs = COMBOS.filter(c => c.needs.includes(id));
      if (shut(save(), id)) return { off: true, head: `<div class="gd-off">${head(w.icon, w.name, 'Locked')}</div>`, body: `<div class="gd-find1"><h4>${pic('lock')} How to unlock it</h4><p>${goalText(save(), id, met)}</p>${meter(id)}</div><p>${w.text}</p><dl class="st-facts">${row('Type', t.type)}${row('Targeting', t.aim)}</dl><p class="st-dim">Once unlocked, it can turn up in every level-up from then on. Its evolution stays a secret until then.</p>${by.length ? `<h4>Carries it anyway</h4>${faces(by)}` : ''}` };
      return { head: head(ui.evo ? w.evo.icon : w.icon, ui.evo ? w.evo.name : w.name, ui.evo ? w.evo.text : w.text), body: `${live(`${ui.evo ? w.evo.name : w.name} in use`, `<div class="gd-swap" role="group" aria-label="Before and after"><button data-act="base" aria-pressed="${!ui.evo}">${pic(w.icon)}Before</button><button data-act="evolved" aria-pressed="${ui.evo}">${pic(w.evo.icon)}After</button></div>`)}
        <dl class="st-facts">${row('Type', t.type)}${row('Targeting', t.aim)}${by.length ? row('Starting butt', by.map(b => link(`butt:${b.id}`, b.name, 'word')).join(', ')) : ''}</dl>
        <h4>${ui.evo ? 'Evolved numbers' : 'Numbers at level 1'}</h4><dl class="st-facts three">${numbersOf(w, ui.evo ? 'evo' : 1).map(r => row(...r)).join('')}</dl><p class="st-dim">Changed by ${modifiers(id).map(k => STATS[k][0]).join(', ')}.</p>
        <h4>Evolution</h4><div class="gd-eq">${link(`weapon:${id}`, `${pic(w.icon)}<b>${w.name}</b><small>Level 8</small>`, 'tag')}<em>+</em>${link(`item:${p.id}`, `${pic(p.icon)}<b>${p.name}</b>`, 'tag')}<em>=</em><span class="tag gold">${pic(w.evo.icon)}<b>${w.evo.name}</b></span></div><p class="st-dim">Then open the next gift.</p>
        <h4>Level by level</h4><ol class="gd-steps">${levels(w).map(l => `<li><b>${l.level}</b>${l.text}</li>`).join('')}</ol>
        ${pairs.length ? `<h4>Combos</h4>${pairs.map(c => link(`combo:${c.id}`, `${c.needs.map(n => pic(byId(WEAPONS, n).icon)).join('')}<span><b>${c.name}</b> ${describe(c.mods).map(m => m.text).join(', ')}</span>`)).join('')}` : ''}
        ${mine.r ? `<h4>In your hands</h4><dl class="st-facts three">${row('Runs', int(mine.r))}${row('Kills', int(mine.k || 0))}${row('Evolved', `${int(mine.e || 0)} times`)}</dl>` : ''}`, foot: `<button class="go" data-act="tryIt">Try Weapon</button>` };
    },
    evo(id) { ui.evo = true; return PAGES.weapon(id); },
    item(id) {
      const p = byId(PASSIVES, id), w = WEAPONS.filter(q => q.with === id);
      return { head: head(p.icon, p.name, 'Passive item, five levels'), body: `<h4>Each level</h4>${set(describe(p.mods))}<h4>At level 5</h4>${set(describe(p.mods, 5))}<h4>Evolves</h4>${w.map(q => link(`weapon:${q.id}`, `${pic(q.icon)}<span><b>${q.name}</b> into ${q.evo.name}</span>`)).join('')}<h4>Goes well with</h4>${faces(BUTTS.filter(b => env.visible(b) && Object.keys(p.mods).some(k => (b.mods[k] || 0) * STATS[k][2] > 0)).slice(0, 5))}` };
    },
    combo(id) { const c = byId(COMBOS, id); return { head: head(c.icon || byId(WEAPONS, c.needs[0]).icon, c.name, 'Switches on by itself'), body: `<h4>Carry both</h4>${c.needs.map(n => { const w = byId(WEAPONS, n); return link(`weapon:${n}`, `${pic(w.icon)}<span><b>${w.name}</b> ${shut(save(), n) ? `Locked. ${goalText(save(), n, met)}` : w.text}</span>`, shut(save(), n) ? 'arm-ln off' : ''); }).join('')}<h4>And you get</h4>${set(describe(c.mods))}<p class="st-dim">Any level will do, and evolving one does not break it up.</p>` }; },
    deal(id) {
      const d = byId(DEALS, id), f = dealFacts(d), n = save().deals[id] || 0, butts = f.butts.filter(b => env.visible(b)), avoid = f.avoid.filter(b => env.visible(b));
      return { head: '', body: `<div class="gd-deed"><small>Binding agreement</small><i>${pic(d.icon)}</i><h3 id="pnName">${d.name}</h3><div class="gd-terms"><section><h4>You get</h4>${f.up.map(m => `<b class="up">${m.text}</b>`).join('')}</section><section><h4>You give</h4>${f.down.map(m => `<b class="down">${m.text}</b>`).join('')}</section></div><p class="gd-sign">${n ? 'Your mark' : 'Sign here'}<u></u></p><em class="gd-stamp r${f.risk}">${RISKS[f.risk]} risk</em></div>
        <dl class="st-facts long">${row('Lasts', 'The whole run')}${row('Stacks', 'Once per run, on top of every other deal')}${row('You signed it', n ? `${int(n)} ${n === 1 ? 'time' : 'times'}` : 'Never')}</dl>
        ${butts.length ? `<h4>Suits</h4>${faces(butts)}` : ''}${f.items.length ? `<h4>Softened by</h4><div class="gd-tags">${f.items.map(p => link(`item:${p.id}`, `${pic(p.icon)}${p.name}`, 'tag')).join('')}</div>` : ''}
        ${avoid.length || f.clash.length || f.ails.length ? `<h4>Dangerous with</h4><div class="gd-tags bad">${avoid.map(face).join('')}${f.clash.map(o => link(`deal:${o.id}`, `${pic(o.icon)}${o.name}`, 'tag')).join('')}${f.ails.map(a => link(`ail:${a.id}`, `${pic(a.icon)}${a.name}`, 'tag')).join('')}</div>` : ''}` };
    },
    event(id) { const d = byId(EVENTS, id); return { head: head(d.icon, d.name, 'Bathroom event'), body: `<h4>While it lasts</h4>${set(mark(d))}<dl class="st-facts long">${row('Lasts', `${d.time} seconds`)}${row('Comes', 'Every 95 seconds, one of ten')}${row('Who it hits', 'You and everybody else')}</dl>` }; },
    boost(id) { const d = byId(BOOSTS, id); return { head: head(d.icon, d.name, d.now ? 'Works at once' : `${d.time} seconds`), body: `${d.now ? '' : live(`${d.name} at work`)}${set(effect(d))}<dl class="st-facts long">${row('Lasts', d.time ? `${d.time} seconds` : 'It is over at once')}${row('Stacks', d.time ? 'No. Another one starts the clock over' : 'Every one counts')}${row('Where from', 'Glowing pickups: tough enemies, side jobs, beaten bosses and the Golden Roach')}</dl>` }; },
    ail(id) {
      const d = byId(AILMENTS, id), f = ailFacts(d), kinds = f.foes, bosses = f.bosses;
      return { head: head(d.icon, d.name, `${d.time} seconds of regret`), body: `${live(`What ${d.name} does to you`)}<h4>What it does</h4>${set(f.effect)}<dl class="st-facts long">${row('Lasts', `${d.time} seconds`)}${row('Stacks', f.stacks)}${row('Getting rid of it', f.cure)}</dl>
        <h4>Caught from</h4>${kinds.length || bosses.length ? `<div class="gd-tags">${kinds.map(e => beat(e.id) ? link(`foe:${e.id}`, `${pic('foe:' + e.id)}${e.name}`, 'tag') : `<span class="tag">${pic('lock')}???</span>`).join('')}${bosses.map(boss).join('')}</div>` : '<p class="st-dim">Hazards and boss attacks only.</p>'}
        <h4>Immune</h4>${f.immune.some(b => env.visible(b)) ? faces(f.immune.filter(b => env.visible(b))) : '<p class="st-dim">Nobody.</p>'}${f.weak.length ? `<h4>Twice as long for</h4><div class="gd-tags bad">${f.weak.filter(o => env.visible(o.butt)).map(o => link(`butt:${o.butt.id}`, `${pic(o.butt.icon)}${o.butt.name}, ${o.stage.name}`, 'tag')).join('')}</div>` : ''}` };
    },
    map(id) { const x = byId(STAGES, id), f = stageFacts(x); return { head: head(x.icon, x.name, `Final boss at ${f.last}`), body: `<p>${x.text}</p>${mark(x).length ? `<h4>Always on</h4>${set(mark(x))}` : ''}${f.prop ? `<h4>${f.prop.name}</h4><p>${f.prop.text} Bump into it to set it off.</p>` : ''}${RIVALS[id] ? `<h4>Rivals</h4><p>${RIVALS[id].slice(0, 2).map(q => boss(byId(BOSSES, q))).join('')}</p><p class="st-dim">One of the two shows up third, and they talk about each other.</p>` : ''}<h4>Home Turf</h4>${faces(f.home.map(o => o.butt).filter(b => env.visible(b)))}${f.weak.length ? `<h4>Vulnerable</h4>${faces(f.weak.map(o => o.butt).filter(b => env.visible(b)))}` : ''}<h4>In this order</h4><div class="gd-tags">${f.bosses.map(boss).join('')}</div>`, foot: `<button class="go" data-link="stage:${id}">Open the stage</button>` }; },
    rule(id) { const r = list().find(q => q.id === id); return { head: head(r.icon, r.name), body: `<p>${r.text}</p>${id === 'phases' ? `<div class="gd-hp" role="img" aria-label="Phases change at 70, 40 and 15 percent health">${[[30, 1], [30, 2], [25, 3], [15, 4]].map(([w, n]) => `<i style="flex:${w}">${n}</i>`).join('')}</div>` : ''}`, foot: id === 'bounty' ? '<button class="go" data-link="tab:crap">Pick a boss</button>' : '' }; },
    foe(id) {
      if (!beat(id)) return { head: `<div class="gd-top"><canvas data-foe2="${id}" width="150" height="150"></canvas><div><h3 id="pnName">???</h3><p>Somebody you have not beaten yet</p></div></div>`, body: '<p>Beat one in a run and it gets a page of its own: how it moves, how tough it is, what you catch from it and where it lives.</p>' };
      const f = byId([...ENEMIES, GOBLIN], id), at = STAGES.filter(s => s.foes.includes(id)), n = Object.values(save().stats.butts).reduce((a, b) => a + (b.kinds[id] || 0), 0), hurt = Object.values(save().stats.butts).reduce((a, b) => a + (b.hurtBy[id] || 0), 0), a = f.ail && byId(AILMENTS, f.ail);
      return { head: `<div class="gd-top"><canvas data-foe2="${id}" width="150" height="150"></canvas><div><h3 id="pnName">${f.name}</h3><p>${AI_TEXT[f.ai] || 'Runs away with your coins'}</p></div></div>`, body: `${live(`${f.name} in action`)}<dl class="st-facts three">${row('Health', int(f.hp))}${row('Damage', int(f.dmg))}${row('Speed', f.speed >= 95 ? 'Fast' : f.speed <= 45 ? 'Slow' : 'Average')}${row('You beat', int(n))}${row('It dealt', int(hurt))}</dl>${a ? `<h4>Causes</h4>${link(`ail:${a.id}`, `${pic(a.icon)}<span><b>${a.name}</b> ${effect(a).map(m => m.text).join(', ')}</span>`)}` : ''}<h4>Found in</h4>${at.length ? `<div class="gd-tags">${at.map(s => link(`stage:${s.id}`, `${pic(s.icon)}${s.name}`, 'tag')).join('')}</div>` : '<p class="st-dim">Anywhere, when nobody expects it.</p>'}${BIOS[id] ? `<p>${BIOS[id]}</p>` : ''}` };
    },
    super(id) { const b = byId(BUTTS, id); return { head: head(b.sup.icon, b.sup.name, b.name), body: `${live(`${b.sup.name} in use`)}<p>${b.sup.text}</p>${faces([b])}`, foot: `<button class="go" data-act="tryIt">Try it</button>` }; },
    job(id) { const e = list().find(q => q.id === id), [kind, ...rest] = e.text.split('. '); return { head: head(e.icon, e.name, kind), body: `<p>${rest.join('. ')}.</p>` }; },
  };
  function panel() { const e = now(); if (!e) return ''; const p = PAGES[ui.sec](e.id); return `<div class="st-in gd-page">${p.head}${p.body}</div>${p.foot ? `<div class="st-go">${p.foot}</div>` : ''}`; }

  // ---- Painting ----------------------------------------------------------------------------------------
  const demo = (el, act, o = {}) => { const butt = o.butt || save().butt; return new Show(el, butt, act, { calm: env.calm(), flashes: env.flashes(), fit: o.butt ? [] : save().worn, ...o }); };
  function clipOf(el) { const k = el.dataset.clip; return demo(el, { move: 'attack', gems: 'gems', arsenal: 'arsenal', evolve: 'evolve', super: 'super', boss: 'boss' }[k], { boss: byId(BOSSES, 'janitor'), zoom: k === 'boss' ? .8 : 1 }); }
  function big() {
    const el = $('#gdView'), e = now(); if (!el || !e) return null; const key = `${ui.sec}|${e.id}|${ui.evo}`; if (show?.key === key && show.canvas === el) return show;
    show = ui.sec === 'weapon' || ui.sec === 'evo' ? demo(el, ui.evo ? 'evo' : 'attack', { weapon: e.id, level: 8 }) : ui.sec === 'super' ? demo(el, 'super', { butt: e.id }) : ui.sec === 'foe' ? demo(el, 'foe', { foe: byId([...ENEMIES, GOBLIN], e.id), stage: (STAGES.find(s => !s.slots && s.foes.includes(e.id)) || STAGES[0]).id }) : demo(el, 'feel', { def: byId(ui.sec === 'boost' ? BOOSTS : AILMENTS, e.id), bad: ui.sec === 'ail' }); show.key = key; return show;
  }
  function portraits() { for (const el of env.root().querySelectorAll('[data-foe2]')) env.foe(el, byId([...ENEMIES, GOBLIN], el.dataset.foe2), !beat(el.dataset.foe2)); }
  function after() {
    isWide = wide(env); show = null; portraits(); clips = [...env.root().querySelectorAll('[data-clip]')].map(el => ({ el, show: null })); const f = $('#gdFind'); f?.addEventListener('input', () => { ui.find = f.value; $('[data-act=unfind]').hidden = !ui.find; const box = $('#gdBody'); box.innerHTML = ui.find.trim() ? results() : chapters(); portraits(); });
    if (env.calm()) { big()?.frame(.05); for (const c of clips) { c.show = clipOf(c.el); for (let i = 0; i < 24; i++) c.show.frame(.05); } } if ($('.st-sheet')) hold(env, () => sheet(false));
  }
  function frame(at, dt) {
    if (ui.sec && isWide !== wide(env)) { ui.sheet = false; env.redraw(); return; } if (env.calm()) return; big()?.frame(dt); const box = $('.st-wrap .rs-scroll'), up = clips.filter(c => seen(c.el, box)); if (!up.length) return;
    // All of them move, as many each frame as fit in a few milliseconds. The rest go first next time, and catch up on the time they missed.
    const from = performance.now(); for (const c of up) c.late = Math.min(.1, (c.late || 0) + dt); for (let i = 0; i < up.length && (!i || performance.now() - from < 7); i++) { const c = up[turn++ % up.length]; c.show ??= clipOf(c.el); c.show.frame(c.late); c.late = 0; }
  }

  // ---- Touching things -----------------------------------------------------------------------------------
  function refresh(top) { const p = $('.st-panel') || $('.st-sheet'); if (!p) return; const y = p.querySelector('.st-in')?.scrollTop || 0; show = null; if ($('.st-panel')) { p.innerHTML = panel(); p.querySelector('.st-in').scrollTop = top ? 0 : y; portraits(); if (env.calm()) big()?.frame(.05); } else env.redraw(); }
  function sheet(on) { ui.sheet = on; const at = ui.at; env.redraw(); (on ? $('.st-sheet .go') || $('.st-grab') : env.root().querySelector(`[data-entry="${ui.sec}:${at}"]`))?.focus({ preventScroll: true }); }
  function pick(s, id) { const same = ui.sec === s; ui.sec = s; ui.at = id; ui.evo = s === 'evo'; env.fx('swish', .4); if (!same || !isWide) { if (isWide) env.redraw(); else sheet(true); if (!same) env.root().querySelector('.gd-item.on')?.scrollIntoView({ block: 'center' }); return; } env.root().querySelectorAll('.gd-item').forEach(el => { const on = el.dataset.entry === `${s}:${id}`; el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); }); refresh(true); }
  function chapterOf(id) { ui.sec = id; ui.at = ''; ui.sheet = false; ui.evo = id === 'evo'; env.redraw(); const b = $('.st-wrap .rs-scroll'); if (b) b.scrollTop = 0; (id ? $('.gd-head .bk') : $('.gd-cards button'))?.focus({ preventScroll: true }); }
  function click(d) {
    if (d.sec) { env.fx('swish', .5); chapterOf(d.sec); return true; } if (d.entry) { const [s, id] = d.entry.split(':'); pick(s, id); return true; }
    const own = { chapters() { const was = ui.sec; chapterOf(''); env.root().querySelector(`[data-sec="${was}"]`)?.focus(); }, unsheet: () => sheet(false), unfind() { ui.find = ''; env.redraw(); $('#gdFind').focus(); }, base() { ui.evo = false; if (ui.sec === 'evo') ui.sec = 'weapon'; refresh(); }, evolved() { ui.evo = true; refresh(); }, tryNow: () => env.practice({}), tryIt: () => env.practice(ui.sec === 'super' ? { butt: now().id } : { weapon: now().id, level: ui.evo ? 'evo' : 1 }), planner: () => env.go('plan:') }[d.act]; own?.(); return !!own;
  }
  return { ui, html() { isWide = wide(env); return ui.sec ? chapter() : landing(); }, after, frame, click, refresh, at: () => ui.sec ? { id: `${ui.sec}|${ui.at}` } : null,
    /** From a link: open('lob', 'weapon'). Coming back: open('weapon|lob', '', true). */
    open(id, kind, back) { if (back) [ui.sec, ui.at] = id.split('|'); else { ui.sec = kind === 'rule' ? 'rule' : kind; ui.at = id; ui.evo = kind === 'evo'; ui.sheet = !wide(env); } if (!ONE[ui.sec]) ui.sec = ''; },
    close() { if (ui.sheet && !isWide) { sheet(false); return true; } if (ui.sec) { click({ act: 'chapters' }); return true; } return false; }, visit() { ui.sheet = false; } };
}
