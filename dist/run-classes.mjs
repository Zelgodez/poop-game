// Who each butt is: its class, how hard it is to play, its ratings, its own challenge and how far you have mastered it.
// Rules only; run-butts.mjs puts it on screen. The ratings are worked out from the real numbers, never typed in.
import { BUTTS, ROSTER, STYLES, STAGES, BASE, describe, byId } from './run-data.mjs';

/** [class, difficulty 1 to 5, line (only for those without one in run-data.mjs)] */
const WHO = {
  classic: ['All-Rounder', 1, 'No tricks. No secrets. Just a butt with a dream.'], jelly: ['Crowd Control', 2, 'Everything jiggles. Nothing is safe.'],
  stone: ['Tank', 1, 'Carved by glaciers. Moves like one.'], balloon: ['Speed', 3, 'Mostly gas. Entirely unreliable.'],
  cactus: ['Retaliation', 2, 'Go on. Sit there. See what happens.'], frost: ['Control', 2, 'Cold on the outside. Also cold on the inside.'],
  chili: ['Glass Cannon', 4, 'It burned going in. Guess what it does now.'], robot: ['Turret', 3, 'Now with 40% more cheek per cheek.'],
  gold: ['Economy', 2, 'Worth more than you. Will mention it.'], zombie: ['Survival', 2, 'Died doing what it loved: sitting.'],
  peach: ['Regeneration', 1, 'Please stop sending it messages.'], bee: ['Assassin', 4, 'The business end of the bee.'],
  royal: ['Support', 3, 'You may approach the cheeks.'], galaxy: ['Gravity', 4, 'Yes, that is its name. Get it out of your system.'],
  cow: ['Juggernaut', 3, 'Blessed be the backside of the herd.'], pumpkin: ['Crowd Control', 3, 'Hollowed out. Still full of it.'],
  donut: ['Projectile Specialist', 3, 'There is a hole in this plan.'], shark: ['Lifesteal', 3, 'You only ever see this end when it is too late.'],
  skunky: ['Poison', 2, 'Romantic. Persistent. Upwind, ideally.'], disco: ['Rhythm', 3, 'Has never once skipped a beat, or a leg day.'],
  fatass: ['Heavyweight', 2, 'Built for comfort. Unfortunately, also built for impact.'],
  lucky: ['Gambler', 3], twoply: ['Control', 2], polar: ['Gravity', 5], plunge: ['Assassin', 4], flex: ['Glass Cannon', 3], ghostly: ['Assassin', 4], corp: ['Economy', 3], octo: ['Turret', 2],
  butter: ['Speed', 4], tumble: ['Speed', 4], glitch: ['Glass Cannon', 5], diamond: ['Tank', 3],
  kernel: ['Crowd Control', 4], abduct: ['Gravity', 4], unseen: ['Assassin', 5], pit: ['Survival', 3], goldthrone: ['Support', 3], holy: ['Regeneration', 3], theseus: ['All-Rounder', 4], house: ['Gambler', 4], made: ['Gambler', 3],
};
/** What a class means, in one line. */
export const CLASSES = {
  'All-Rounder': 'Good at everything, best at nothing', 'Crowd Control': 'Happiest in the middle of a crowd', Tank: 'Hard to hurt, hard to hurry', Speed: 'Hard to catch, also for you', Retaliation: 'Lets them come to it', Control: 'Slows everything down',
  'Glass Cannon': 'Hits hard and breaks easily', Turret: 'Strongest when it stands its ground', Economy: 'Turns kills into coins', Survival: 'Refuses to stay down', Regeneration: 'Heals while it works', Assassin: 'In, out, gone', Support: 'Has others do the work',
  Gravity: 'Moves the enemies, not only itself', Juggernaut: 'Needs a run-up, then nothing stops it', 'Projectile Specialist': 'More shots than anybody', Lifesteal: 'Lives off its victims', Poison: 'Let them walk into it', Rhythm: 'Hits on the beat', Heavyweight: 'Falls on problems', Gambler: 'Leaves it to luck, and has some',
};
export const classOf = b => WHO[b.id][0], hardOf = b => WHO[b.id][1], lineOf = b => b.line || WHO[b.id][2];

// ---- Ratings ---------------------------------------------------------------------
const of = (v, steps) => 1 + steps.filter(s => v >= s).length;
/** One to five in five subjects, all from the butt's own numbers and the way it moves. */
export function ratings(b) {
  const s = { ...BASE }; for (const k in b.mods) s[k] += b.mods[k]; const m = STYLES[b.move], own = (m.beat ? .1 : 0) + (m.hop ? .1 : 0) + (m.rush ? .1 : 0) + (m.surge ? .12 : 0) + (m.trail ? .08 : 0) + (m.sit ? .2 : 0) + (m.kernels ? .15 : 0) + (m.beam ? .12 : 0) + (m.arms ? .15 : 0) + (m.warp ? .12 : 0) + (b.move === 'pump' ? .1 : 0);
  const damage = (s.might + own) / s.cd * (1 + s.crit) * (1 + (s.amount || 0) * .25) * (1 + (s.burn + s.poison + (s.boom || 0)) * .5) * (1 + (s.area - 1) * .4), pace = s.speed * (m.speed || 1) * (m.rush ? 1.12 : 1) * (m.surge ? 1.12 : 1) * (m.warp ? 1.15 : 1) * (m.fly ? 1.06 : 1);
  const guard = s.armor * .1 + s.dodge * 1.6 + (s.revive || 0) * .3 + (s.leech || 0) * .06 + Math.max(0, s.regen) * .22 + (m.shell ? .25 : 0) + (m.ghost ? .15 : 0) + (m.fade ? .15 : 0) + (b.proof ? .08 : 0) + (s.mend - 1) * .3 - (s.taken - 1) + (s.thorns || 0) * .008;
  const help = (s.magnet - 1) * .3 + (s.luck - 1) * .9 + (s.gold - 1) * .6 + (s.xp - 1) * 1.1 + s.chill * .9 + s.stun * 2 + (s.dur - 1) * .8 + (s.area - 1) * .7 + (m.call || m.game || m.beam || m.coin ? .2 : 0) + (m.fly ? .1 : 0) + (m.trail ? .08 : 0) + (b.move === 'refit' ? .2 : 0);
  return [['Health', of(s.hp, [85, 100, 120, 145])], ['Damage', of(damage, [1.12, 1.27, 1.42, 1.62])], ['Mobility', of(pace, [.8, .97, 1.08, 1.25])], ['Defense', of(guard, [.02, .14, .28, .42])], ['Utility', of(help, [.06, .18, .32, .5])]];
}
export const pros = b => describe(b.mods).filter(m => m.good), cons = b => describe(b.mods).filter(m => !m.good);

// ---- The signature challenge: [name, what to do, how many, how it is counted] ----------
const by = (r, id) => r.tally.by[id]?.k || 0, kinds = (r, ids) => ids.reduce((n, id) => n + (r.tally.kinds[id] || 0), 0), won = r => r.won ? 1 : 0;
const DARE = {
  classic: ['Nothing Fancy', 'Kill 1,500 with Poop Lob in one run', 1500, r => by(r, 'lob')], jelly: ['Aftershock', 'Kill 250 by bouncing on them in one run', 250, r => by(r, 'body')],
  stone: ['Immovable Object', 'Take 1,000 damage in one run and win it', 1000, r => r.won ? r.damageTaken : Math.min(999, r.damageTaken)], balloon: ['Full of It', 'Dash 100 times without being hit', 100, r => r.tally.dashRun],
  cactus: ['Personal Boundaries', 'Kill 300 with thorns and rolling in one run', 300, r => by(r, 'thorns') + by(r, 'body')], frost: ['Black Ice', 'Kill 1,200 with Bidet Beam in one run', 1200, r => by(r, 'bidet')],
  chili: ['Extra Hot Sauce', 'Kill 600 with fire in one run', 600, r => by(r, 'burn')], robot: ['Working From Home', 'Defeat a boss without leaving your spot', 1, r => r.tally.rooted],
  gold: ['Liquid Assets', 'Earn 5,000 coins in one run', 5000, r => r.payout()], zombie: ['Second Opinion', 'Win after reviving', 1, r => r.won && r.revivesUsed ? 1 : 0],
  peach: ['Fruit of Your Labor', 'Recover 1,500 health in one run', 1500, r => r.tally.healed], bee: ['Queen Slayer', 'Defeat 3 bosses in one run without being hit by any of them', 3, r => r.tally.flawless],
  royal: ['Tax Season', 'Reach level 70 in one run', 70, r => r.level], galaxy: ['Event Horizon', 'Kill 1,500 with Flush Vortex in one run', 1500, r => by(r, 'vortex')],
  cow: ['Cattle Drive', 'Kill 400 by running them over in one run', 400, r => by(r, 'body')], pumpkin: ['Trick or Treat', 'Kill 1,200 with your swarm in one run', 1200, r => by(r, 'swarm')],
  donut: ['Drift King', 'Roll 6 km in one run', 6000, r => r.p.walkedAll / 40], shark: ['Feeding Frenzy', 'Recover 500 health through kills in one run', 500, r => r.tally.leeched],
  skunky: ['Love Is in the Air', 'Kill 800 with poison in one run', 800, r => by(r, 'poison')], disco: ['Encore', 'Use your super 15 times in one run', 15, r => r.tally.supers],
  fatass: ['All You Can Eat', 'Eat 75 pieces of food in one run', 75, r => r.tally.food], lucky: ['Beginner\'s Luck', 'Land 2,500 critical hits in one run', 2500, r => r.tally.crits],
  twoply: ['Double Ply Jeopardy', 'Kill 1,500 with your paper in one run', 1500, r => by(r, 'wipe') + by(r, 'body')], polar: ['Attraction', 'Kill 1,200 with Polar Swap in one run', 1200, r => by(r, 'poles')],
  plunge: ['Call a Professional', 'Kill 900 with your plunger in one run', 900, r => by(r, 'drain') + by(r, 'body')], flex: ['One More Rep', 'Land a single hit for 2,500 damage', 2500, r => r.tally.big],
  ghostly: ['Nobody Saw a Thing', 'Go 3 minutes without being hit after 5:00', 180, r => r.tally.calmest], corp: ['Hostile Takeover', 'Take 8 deals in one run and win it', 8, r => r.won ? r.deals.length : Math.min(7, r.deals.length)],
  octo: ['Many Hands', 'Hold six evolved weapons at once', 6, r => r.weapons.filter(w => w.evo).length], butter: ['Smooth Exit', 'Slide 8 km in one run', 8000, r => r.p.walkedAll / 40],
  tumble: ['Dust Settled', 'Kill 600 by tumbling into them in one run', 600, r => by(r, 'body')], glitch: ['It Works on My Machine', 'Win with less than 40 health left', 1, r => r.tally.lastHp < 40 ? won(r) : 0],
  diamond: ['Under Pressure', 'Break 60 shots or hits on your facets in one run', 60, r => r.tally.shells], kernel: ['Movie Night', 'Kill 700 with explosions in one run', 700, r => by(r, 'boom') + by(r, 'corn')],
  abduct: ['Probed', 'Kill 700 with your beam in one run', 700, r => by(r, 'body') + by(r, 'laser')], unseen: ['Never Happened', 'Win while being hit fewer than 15 times', 1, r => r.won && r.tally.hits < 15 ? 1 : 0],
  pit: ['Still Hungry', 'Defeat 3,000 enemies in one run', 3000, r => r.kills], goldthrone: ['Company Payroll', 'Defeat 8 bosses in one run', 8, r => r.bossKills],
  holy: ['Laying On of Cheeks', 'Recover 2,000 health in one run', 2000, r => r.tally.healed], theseus: ['Full Restoration', 'Hold six weapons and six items at once', 12, r => r.weapons.length + r.passives.length],
  house: ['Cooking the Books', 'Earn 3,000 coins in one run', 3000, r => r.payout()], made: ['Friends in Low Places', 'Kill 1,000 with free drinks in one run', 1000, r => by(r, 'drinks')],
};
export const dareOf = b => { const [name, text, need, count] = DARE[b.id]; return { name, text, of: need, count }; };

// ---- Mastery ---------------------------------------------------------------------------
export const RANKS = [
  { id: 'rookie', name: 'Rookie', reward: 'A badge on its card', medal: 'bronze' }, { id: 'seasoned', name: 'Seasoned', reward: 'A second color', medal: 'silver' }, { id: 'veteran', name: 'Veteran', reward: 'The veteran sash, for this butt only', medal: 'gold' },
  { id: 'expert', name: 'Expert', reward: 'A trail in its own colors', medal: 'diamond' }, { id: 'master', name: 'Master', reward: 'A gold frame that moves', medal: 'trophy' }, { id: 'legend', name: 'Legendary', reward: 'The prestige color', medal: 'crown' },
];
const blank = () => ({ dare: 0, got: [], tint: 0 });
export const recordOf = (save, b) => save.ranks?.[b.id] || blank();
export const wonStages = (save, b) => STAGES.filter(x => (save.stats?.butts?.[b.id]?.stages?.[x.id]?.wins || 0) > 0 || save.mastery?.[x.id]?.butts.includes(b.id));
/** The six ranks of a butt, each with what it asks and how far along you are. Each one is judged by itself. */
export function ranks(save, b) {
  const s = save.stats?.butts?.[b.id] || {}, r = recordOf(save, b), d = dareOf(b), w = wonStages(save, b).length, all = STAGES.length, row = (i, text, have, need) => ({ ...RANKS[i], text, have: Math.min(need, Math.floor(have)), of: need, done: have >= need });
  return [row(0, 'Finish a run', s.runs || 0, 1), row(1, 'Defeat 5,000 enemies', s.kills || 0, 5000), row(2, 'Win on 3 stages', w, 3), row(3, `${d.name}. ${d.text}`, r.dare, d.of), row(4, 'Win on 10 stages', w, 10), row(5, 'Win on every stage and finish the challenge', w + (r.dare >= d.of ? 1 : 0), all + 1)];
}
export const rankOf = (save, b) => ranks(save, b).filter(r => r.done).length;
export const masteredButt = (save, b) => rankOf(save, b) === RANKS.length;
/** What the ranks pay out: the sash at Veteran, the trail at Expert. Colors and frames are read straight from the rank. */
function pay(save, b, got) { const items = []; for (const [rank, id] of [['veteran', `vet_${b.id}`], ['expert', `way_${b.id}`]]) if (got.includes(rank) && !save.outfits.includes(id)) { save.outfits.push(id); items.push(id); } return items; }
/** Brings the ranks up to date and says which are new: { ranks, items }. */
function promote(save, b) { const r = (save.ranks ||= {})[b.id] ||= blank(), done = ranks(save, b).filter(x => x.done), fresh = done.filter(x => !r.got.includes(x.id)); r.got = done.map(x => x.id); return { ranks: fresh, items: pay(save, b, r.got) }; }
/** After a run: the best go at the challenge is kept, and new ranks are handed out. */
export function drill(save, run) {
  if (run.test) return { ranks: [], items: [] }; const b = run.butt, d = dareOf(b), r = (save.ranks ||= {})[b.id] ||= blank(), n = Math.floor(Number(d.count(run)) || 0); if (n > r.dare) r.dare = n; return promote(save, b);
}
/** On loading: whatever earlier versions already proved counts at once, without a fuss. */
export const settle = save => { for (const b of BUTTS) if (save.stats?.butts?.[b.id]) promote(save, b); };
/** The colors a butt may be painted in: 0 always, 1 from Seasoned, 2 from Legendary. */
export const mayDye = (save, b, tint) => !tint || (tint > 2 ? !!save.vanity?.includes(`dye_${tint}`) : recordOf(save, b).got.includes(tint === 1 ? 'seasoned' : 'legend'));
export const tintOf = (save, b) => mayDye(save, b, recordOf(save, b).tint) ? recordOf(save, b).tint : 0;
export function loadRanks(x) {
  const out = {}; if (!x || typeof x !== 'object' || Array.isArray(x)) return out;
  for (const b of BUTTS) { const r = x[b.id]; if (!r || typeof r !== 'object') continue; const n = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0; out[b.id] = { dare: n(r.dare), got: RANKS.map(q => q.id).filter(id => Array.isArray(r.got) && r.got.includes(id)), tint: Math.min(4, n(r.tint)) }; } return out;
}

// ---- Filters ---------------------------------------------------------------------------------
export const BUTT_FILTERS = [['all', 'All'], ['owned', 'Owned'], ['buy', 'Available to Buy'], ['fav', 'Favorites'], ['home', 'Home Turf'], ['unmastered', 'Unmastered'], ['secret', 'Secret']];
export const CLASS_LIST = Object.keys(CLASSES).filter(c => ROSTER.some(b => classOf(b) === c));
export const buttOf = id => byId(BUTTS, id);
