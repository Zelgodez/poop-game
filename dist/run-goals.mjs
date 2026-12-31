// Goals: the one-off achievements that pay coins. `test(run, save)` looks at a finished run;
// `have(save)` counts up to `of` across all runs, which also draws the progress bar.
import { BUTTS, ROSTER, STAGES, WEAPONS } from './run-data.mjs';

const sum = (s, f) => Object.values(s.stats.butts).reduce((n, b) => n + (f(b) || 0), 0), all = (s, k) => sum(s, b => b[k]), kinds = (s, id) => sum(s, b => b.kinds[id]);
const champs = s => Object.values(s.stats.butts).filter(b => b.full).length, known = s => ROSTER.filter(b => s.stats.butts[b.id]?.full).length;
export const GOAL_GROUPS = [
  { id: 'run', name: 'One run' },
  { id: 'build', name: 'Builds' },
  { id: 'boss', name: 'Bosses and monsters' },
  { id: 'win', name: 'Winning' },
  { id: 'odd', name: 'Odd behavior' },
  { id: 'life', name: 'All your runs together' },
  { id: 'butt', name: 'Win with each butt' },
  { id: 'stage', name: 'Win on each stage' },
  { id: 'weapon', name: '500 kills with each weapon' },
];

// Names for the sets that have one goal per butt, stage and weapon.
const BUTT_NAMES = { classic: 'Plain and Proud', jelly: 'It Moves on Its Own', stone: 'Rock Bottom', balloon: 'Full of It', cactus: 'Prick', frost: 'Cold Shoulder, Lower Down', chili: 'Burns Twice', robot: 'Hard Drive', gold: 'Worth Its Weight', zombie: 'Dead Behind', peach: 'Fresh Produce', bee: 'Sting Operation', royal: 'The Real Throne', galaxy: 'Black Hole', cow: 'Moo-ving On', pumpkin: 'Crack-o-Lantern', donut: 'Hole in One', shark: 'Bites Back', skunky: 'Eau de Toilet', disco: 'Shake It', fatass: 'Heavy Lies the Butt', lucky: 'House Always Loses', twoply: 'Extra Strength', polar: 'Strangely Attractive', plunge: 'On Call', flex: 'New Personal Best', ghostly: 'Unfinished Business', corp: 'Employee of the Month', octo: 'All Hands', butter: 'Smooth Operator', tumble: 'High Noon', glitch: 'Works on My Machine', diamond: 'Unbreakable', kernel: 'Butter Side Up', abduct: 'The Truth Is Out of There', unseen: 'Did Anyone See That', pit: 'Still Hungry', goldthrone: 'Best Seat in the House', holy: 'Rear View of Heaven', theseus: 'Is It Still Me', house: 'The Math Checks Out', made: 'Friend of a Friend' };
const STAGE_NAMES = { commodus: 'The Slot Gods Were Good', lab: 'Peer Reviewed', office: 'Out of Office', locker: 'Towel Snapped', porta: 'Festival Survivor', diner: 'Compliments to the Chef', store: 'Clean Up on Aisle Two', sewer: 'It All Ends Up Here', beach: 'Sand Everywhere', pool: 'Waited Thirty Minutes', frozen: 'Frozen to the Seat', haunted: 'Boo Boo', candy: 'Taste the Rainbow', space: 'Zero G, Full Tank' };
const WEAPON_NAMES = { lob: 'Classic Delivery', cloud: 'Silent but Deadly', pellets: 'Rabbit Season', snake: 'Handler', spray: 'Splatter Artist', corn: 'You Saw It Again', clap: 'Round of Applause', rainbow: 'Taste of Everything', boulder: 'This Will Hurt', roll: 'What Goes Around', plunger: 'Suction Cup Champion', bidet: 'European Vacation', ducks: 'All in a Row', vortex: 'Down You Go', bubble: 'Bath Time', soda: 'Shaken, Not Opened', skunk: 'Bad Company', laser: 'Pew, Literally', swarm: 'Pest Friends', brush: 'Scrub In', loaded: 'Not in the Casino Rules', wipe: 'Front to Back', poles: 'Mutual Attraction', drain: 'Hair and Worse', squeeze: 'Tight Schedule', phantom: 'Nobody Heard It', paperwork: 'In Triplicate', tentacle: 'Hands to Yourself', greasetrap: 'Slippery Business', dustdevil: 'Storm in a Toilet Bowl', packet: 'Connection Refused', prism: 'Light Reading', drinks: 'Last Call' };

export const GOALS = [
  // One run
  { group: 'run', id: 'five', name: 'Warmed Up', text: 'Survive 5:00', pay: 40, test: r => r.t >= 300 },
  { group: 'run', id: 'nine', name: 'Holding It In', text: 'Survive 9:00', pay: 80, test: r => r.t >= 540 },
  { group: 'run', id: 'twenty', name: 'Cannot Be Flushed', text: 'Survive 20:00 in endless', pay: 250, test: r => r.t >= 1200 },
  { group: 'run', id: 'thirty', name: 'Half an Hour on the Toilet', text: 'Survive 30:00 in endless', pay: 400, test: r => r.t >= 1800 },
  { group: 'run', id: 'untouched', name: 'Spotless', text: 'Reach 3:00 without a scratch', pay: 100, test: r => r.cleanTime >= 180 },
  { group: 'run', id: 'kill500', name: 'Pest Control', text: '500 kills in one run', pay: 40, test: r => r.kills >= 500 },
  { group: 'run', id: 'kill3000', name: 'Mass Evacuation', text: '3,000 kills in one run', pay: 120, test: r => r.kills >= 3000 },
  { group: 'run', id: 'level30', name: 'Well Read', text: 'Reach level 30', pay: 60, test: r => r.level >= 30 },
  { group: 'run', id: 'fifteen', name: 'Regular Customer', text: 'Survive 15:00 in endless', pay: 180, test: r => r.t >= 900 },
  { group: 'run', id: 'forty', name: 'My Legs Are Numb', text: 'Survive 40:00 in endless', pay: 700, test: r => r.t >= 2400 },
  { group: 'run', id: 'untouched5', name: 'Not a Drop on the Seat', text: 'Reach 5:00 without a scratch', pay: 250, test: r => r.cleanTime >= 300 },
  { group: 'run', id: 'kill6000', name: 'Biblical Movement', text: '6,000 kills in one run', pay: 220, test: r => r.kills >= 6000 },
  { group: 'run', id: 'level60', name: 'Tenured', text: 'Reach level 60', pay: 150, test: r => r.level >= 60 },
  { group: 'run', id: 'comeback', name: 'Punching Bag', text: 'Take 1,500 damage in one run and still win it', pay: 150, test: r => r.won && r.damageTaken >= 1500 },
  { group: 'run', id: 'gentle', name: 'Light Sleeper', text: 'Win while being hit fewer than 25 times', pay: 250, test: r => r.won && r.tally.hits < 25 },
  // Builds
  { group: 'build', id: 'evolve', name: 'It Evolved', text: 'Evolve a weapon', pay: 60, test: r => r.weapons.some(w => w.evo) },
  { group: 'build', id: 'evolve4', name: 'Unnatural Selection', text: 'Evolve 4 weapons in one run', pay: 200, test: r => r.weapons.filter(w => w.evo).length >= 4 },
  { group: 'build', id: 'combo', name: 'Odd Couple', text: 'Activate a combo', pay: 40, test: r => r.combos.length >= 1 },
  { group: 'build', id: 'combo3', name: 'Mixologist', text: '3 combos at once', pay: 150, test: r => r.combos.length >= 3 },
  { group: 'build', id: 'deals', name: 'Read the Small Print', text: 'Take 5 deals in one run', pay: 80, test: r => r.deals.length >= 5 },
  { group: 'build', id: 'nodeal', name: 'No Thank You', text: 'Reach 9:00 without a deal', pay: 120, test: r => r.t >= 540 && !r.deals.length },
  { group: 'build', id: 'perks', name: 'Overqualified', text: 'Collect 30 endless upgrades in one run', pay: 200, test: r => Object.values(r.perks).reduce((a, b) => a + b, 0) >= 30 },
  { group: 'build', id: 'evolve6', name: 'Final Form', text: 'Evolve 6 weapons in one run', pay: 400, test: r => r.weapons.filter(w => w.evo).length >= 6 },
  { group: 'build', id: 'minimal', name: 'Less Is More', text: 'Win with 3 weapons or fewer', pay: 250, test: r => r.won && r.weapons.length <= 3 },
  { group: 'build', id: 'bighit', name: 'Structural Damage', text: 'Land one hit for 1,000 damage', pay: 100, test: r => r.tally.big >= 1000 },
  { group: 'build', id: 'fireman', name: 'Spicy Food', text: '300 kills with fire in one run', pay: 100, test: r => (r.tally.by.burn?.k || 0) >= 300 },
  { group: 'build', id: 'poisoner', name: 'Something in the Water', text: '300 kills with poison in one run', pay: 100, test: r => (r.tally.by.poison?.k || 0) >= 300 },
  { group: 'build', id: 'spread', name: 'Balanced Diet', text: '100 kills each with 5 different weapons in one run', pay: 150, test: r => WEAPONS.filter(w => (r.tally.by[w.id]?.k || 0) >= 100).length >= 5 },
  // Bosses and monsters
  { group: 'boss', id: 'boss', name: 'Clean Sweep', text: 'Defeat a boss', pay: 40, test: r => r.bossKills >= 1 },
  { group: 'boss', id: 'secret', name: 'You Saw Nothing', text: 'Defeat a secret boss', pay: 150, test: r => r.tally.secret },
  { group: 'boss', id: 'secrets', name: 'Nosy', text: 'Defeat 6 different secret bosses', pay: 500, test: (r, s) => new Set([...(s.secrets || []), r.tally.secret].filter(Boolean)).size >= 6 },
  { group: 'boss', id: 'rivals', name: 'Couples Therapy', text: 'Defeat a pair of rival bosses', pay: 150, test: r => r.tally.rivals >= 1 },
  { group: 'boss', id: 'rush', name: 'Meet the Family', text: 'Win a boss rush', pay: 300, test: r => r.won && r.mode === 'rush' },
  { group: 'boss', id: 'monster', name: 'The Very End', text: 'Beat the monster that arrives at 30:00', pay: 800, test: r => r.tally.monsters >= 1 },
  { group: 'boss', id: 'monsters4', name: 'Monster Collector', text: 'Beat 4 different 30:00 monsters', pay: 1500, test: (r, save) => (save?.monsters?.length || 0) >= 4 },
  { group: 'boss', id: 'boss8', name: 'Problem Solver', text: 'Defeat 8 bosses in one run', pay: 200, test: r => r.bossKills >= 8 },
  { group: 'boss', id: 'secretsall', name: 'Knows Too Much', text: 'Defeat all 16 secret bosses', pay: 1500, of: 16, have: s => s.secrets.length },
  { group: 'boss', id: 'monstersall', name: 'Nothing Bigger in Here', text: 'Defeat all 16 monsters', pay: 5000, of: 16, have: s => s.monsters.length },
  { group: 'boss', id: 'babysitter', name: 'Babysitter', text: 'Beat The Big Baby and 100 Dirty Diapers', pay: 150, of: 101, have: s => Math.min(1, kinds(s, 'baby')) + Math.min(100, kinds(s, 'dirtydiaper')) },
  // Winning
  { group: 'win', id: 'win', name: 'Dethroned', text: 'Win a run', pay: 150, test: r => r.won },
  { group: 'win', id: 'stink3', name: 'Acquired Taste', text: 'Win at stink level 3 or higher', pay: 250, test: r => r.won && r.heat >= 3 },
  { group: 'win', id: 'stink5', name: 'Olfactory Legend', text: 'Win at stink level 5', pay: 500, test: r => r.won && r.heat >= 5 },
  { group: 'win', id: 'tour', name: 'World Tour', text: 'Win on 6 different stages', pay: 400, test: (r, s) => Object.keys(s.cleared || {}).length >= 6 },
  { group: 'win', id: 'daily', name: 'Daily Movement', text: 'Survive 5:00 in a daily run', pay: 100, test: r => r.mode === 'daily' && r.t >= 300 },
  { group: 'win', id: 'wins5', name: 'On a Roll', text: 'Win 5 runs', pay: 200, of: 5, have: s => s.wins },
  { group: 'win', id: 'wins25', name: 'Double Ply', text: 'Win 25 runs', pay: 600, of: 25, have: s => s.wins },
  { group: 'win', id: 'wins100', name: 'Lifetime Supply', text: 'Win 100 runs', pay: 2000, of: 100, have: s => s.wins },
  { group: 'win', id: 'butts7', name: 'Plays the Field', text: 'Win with 7 different butts', pay: 400, of: 7, have: s => champs(s) },
  { group: 'win', id: 'buttsall', name: 'Every Butt Counts', text: 'Win with every butt', pay: 2500, of: ROSTER.length, have: s => known(s) },
  { group: 'win', id: 'tourall', name: 'Seen Every Bathroom', text: 'Win on every stage', pay: 2500, of: STAGES.length, have: s => Object.keys(s.cleared).length },
  // Odd behavior
  { group: 'odd', id: 'roach', name: 'Roach Coach', text: 'Catch a Golden Roach', pay: 60, test: r => r.goblins >= 1 },
  { group: 'odd', id: 'super', name: 'Main Character', text: 'Use your super 8 times in one run', pay: 80, test: r => r.tally.supers >= 8 },
  { group: 'odd', id: 'props', name: 'Do Not Touch', text: 'Set off 10 stage objects in one run', pay: 80, test: r => r.tally.props >= 10 },
  { group: 'odd', id: 'jobs', name: 'Odd Jobs', text: 'Finish 4 side jobs in one run', pay: 100, test: r => r.tally.jobs >= 4 },
  { group: 'odd', id: 'overtime', name: 'Paid Overtime', text: 'Get through 3 overtime events in one run', pay: 150, test: r => r.tally.overtime >= 3 },
  { group: 'odd', id: 'point', name: 'Hot Hand', text: 'Make your point 3 times in one run at the Craps Table', pay: 150, test: r => r.tally.points >= 3 },
  { group: 'odd', id: 'pooponds', name: 'Extreme Savings', text: 'Redeem 20 Pooponds in one run', pay: 120, test: r => r.tally.pooponds >= 20 },
  { group: 'odd', id: 'snacks', name: 'Floor Food', text: 'Eat 12 snacks in one run', pay: 60, test: r => r.tally.food >= 12 },
  { group: 'odd', id: 'lavafoot', name: 'The Floor Is Lava', text: 'Get burned by lava 20 times in one run and survive to 9:00', pay: 100, test: r => r.t >= 540 && r.tally.lava >= 20 },
  { group: 'odd', id: 'sick', name: 'Web Doctor', text: 'Catch 15 ailments in one run', pay: 80, test: r => r.tally.ails >= 15 },
  { group: 'odd', id: 'nodash', name: 'No Running by the Pool', text: 'Reach 9:00 without dashing', pay: 150, test: r => r.t >= 540 && !r.tally.dash },
  { group: 'odd', id: 'bodyblow', name: 'Hands Free', text: '200 kills with your bare butt in one run', pay: 120, test: r => (r.tally.by.body?.k || 0) >= 200 },
  { group: 'odd', id: 'dashkill', name: 'Excuse Me, Coming Through', text: '100 kills with your dash in one run', pay: 100, test: r => (r.tally.by.dash?.k || 0) >= 100 },
  // All your runs together
  { group: 'life', id: 'life10k', name: 'Exterminator', text: '10,000 kills', pay: 100, of: 10000, have: s => s.kills },
  { group: 'life', id: 'life50k', name: 'Ecosystem Collapse', text: '50,000 kills', pay: 400, of: 50000, have: s => s.kills },
  { group: 'life', id: 'life250k', name: 'They Had Families', text: '250,000 kills', pay: 1500, of: 250000, have: s => s.kills },
  { group: 'life', id: 'runs10', name: 'Frequent Visitor', text: 'Finish 10 runs', pay: 60, of: 10, have: s => s.runs },
  { group: 'life', id: 'runs50', name: 'See a Doctor', text: 'Finish 50 runs', pay: 250, of: 50, have: s => s.runs },
  { group: 'life', id: 'hour', name: 'Reading the Whole Shampoo Bottle', text: 'Play for 1 hour', pay: 80, of: 60, unit: 'min', have: s => all(s, 'time') / 60 },
  { group: 'life', id: 'hours10', name: 'Occupied', text: 'Play for 10 hours', pay: 600, of: 600, unit: 'min', have: s => all(s, 'time') / 60 },
  { group: 'life', id: 'bosses50', name: 'Bad With Authority', text: 'Defeat 50 bosses', pay: 200, of: 50, have: s => all(s, 'bosses') },
  { group: 'life', id: 'bosses250', name: 'Union Organizer', text: 'Defeat 250 bosses', pay: 800, of: 250, have: s => all(s, 'bosses') },
  { group: 'life', id: 'crits', name: 'Everyone Is a Critic', text: 'Land 10,000 critical hits', pay: 200, of: 10000, have: s => all(s, 'crits') },
  { group: 'life', id: 'dashes', name: 'Gas Bill', text: 'Dash 1,000 times', pay: 150, of: 1000, have: s => all(s, 'dashes') },
  { group: 'life', id: 'supers100', name: 'Drama Queen', text: 'Use your super 100 times', pay: 250, of: 100, have: s => all(s, 'supers') },
  { group: 'life', id: 'steps', name: 'Marathon Waddle', text: 'Waddle 42 km', pay: 300, of: 42, unit: 'km', have: s => all(s, 'steps') / 1000 },
  { group: 'life', id: 'snacks200', name: 'Still Good', text: 'Eat 200 snacks off the floor', pay: 200, of: 200, have: s => all(s, 'snacks') },
  { group: 'life', id: 'million', name: 'Seven-Figure Stink', text: 'Deal 1,000,000 damage', pay: 200, of: 1000000, have: s => all(s, 'dealt') },
  { group: 'life', id: 'deaths25', name: 'Down the Drain', text: 'Get wiped out 25 times', pay: 100, of: 25, have: s => all(s, 'deaths') },
  { group: 'life', id: 'dress', name: 'Overdressed', text: 'Collect 20 outfits', pay: 200, of: 20, have: s => s.outfits.length },
  { group: 'life', id: 'dress100', name: 'Walk-In Closet', text: 'Collect 100 outfits', pay: 500, of: 100, have: s => s.outfits.length },
  { group: 'life', id: 'dress300', name: 'Needs a Bigger Bathroom', text: 'Collect 300 outfits', pay: 1500, of: 300, have: s => s.outfits.length },
  { group: 'life', id: 'whole1', name: 'The Full Set', text: 'Complete one boss collection', pay: 150, of: 1, have: s => s.outfits.filter(id => id.endsWith('_aura')).length },
  { group: 'life', id: 'whole15', name: 'Curator of Crap', text: 'Complete 15 boss collections', pay: 1000, of: 15, have: s => s.outfits.filter(id => id.endsWith('_aura')).length },
  { group: 'life', id: 'dares', name: 'Triple Dog Dare', text: 'Finish 10 secret boss challenges', pay: 400, of: 10, have: s => Object.values(s.trophies || {}).filter(t => t.dare).length },
  { group: 'life', id: 'bestiary', name: 'People Person', text: 'Kill 60 different kinds of enemy', pay: 300, of: 60, have: s => new Set(Object.values(s.stats.butts).flatMap(b => Object.keys(b.kinds))).size },
  // One for every butt, stage and weapon
  { group: 'stage', id: 'hell', name: 'Burn Notice', text: 'Win in the Bathroom of the Damned', pay: 400, test: r => r.won && r.stage.id === 'hell' },
  { group: 'stage', id: 'web', name: 'Clear Your History', text: 'Win in the World Wide Wipe', pay: 350, test: r => r.won && r.stage.id === 'web' },
  { group: 'stage', id: 'bigone', name: 'What a Relief', text: 'Win at the Craps Table', pay: 300, test: r => r.won && r.stage.id === 'craps' },
  ...BUTTS.map(b => ({ group: 'butt', id: `butt-${b.id}`, name: BUTT_NAMES[b.id], text: `Win a run as ${b.name}`, pay: b.secret ? 150 : 60, icon: b.icon, secret: b.secret ? b.id : '', test: r => r.won && r.butt.id === b.id })),
  ...STAGES.filter(s => STAGE_NAMES[s.id]).map(s => ({ group: 'stage', id: `stage-${s.id}`, name: STAGE_NAMES[s.id], text: `Win in ${s.name}`, pay: 60, icon: s.icon, of: 1, have: v => v.cleared[s.id] === undefined ? 0 : 1 })),
  ...WEAPONS.map(w => ({ group: 'weapon', id: `weapon-${w.id}`, name: WEAPON_NAMES[w.id], text: `500 kills with ${w.name}`, pay: 40, icon: w.icon, of: 500, have: s => sum(s, b => b.by[w.id]?.k) })),
];
/** Runs with their own rules (daily, boss rush) do not count towards winning an ordinary run. */
const ORDINARY = g => ['win', 'hell', 'stink3', 'stink5', 'web', 'bigone', 'minimal', 'gentle', 'comeback'].includes(g.id) || g.group === 'butt';
export const reached = (g, run, save) => g.have ? g.have(save) >= g.of : !(run.mode && ORDINARY(g)) && !!g.test(run, save);
const num = n => Math.floor(n).toLocaleString('en-US');
/** Goals about a butt nobody has found yet are not on the list. */
export const listed = save => GOALS.filter(g => !g.secret || save.found?.includes(g.secret) || save.goals.includes(g.id));
/** How far along a goal is: [have, of]. */
export const standing = (g, save) => save.goals.includes(g.id) ? [1, 1] : g.have ? [Math.min(g.of, g.have(save)), g.of] : [0, 1];
export function goalsHtml(save, pic) {
  const GOALS = listed(save);
  const done = g => save.goals.includes(g.id), part = g => g.have ? Math.min(1, g.have(save) / g.of) : 0, bar = g => done(g) || !g.have ? '' : part(g) >= 1 ? '<p class="rs-news">Ready: pays out after your next run</p>' : g.of > 1 ? `<div class="rs-share"><u style="width:${part(g) * 100}%"></u></div><small>${num(Math.min(g.of, g.have(save)))} of ${num(g.of)}${g.unit ? ' ' + g.unit : ''}</small> ` : '';
  const row = g => `<li class="${done(g) ? 'done' : ''}"><i>${pic(done(g) ? 'check' : g.icon || 'todo')}</i><div><b>${g.name}</b><p>${g.text}</p>${bar(g)}<small>${pic('coin')} ${g.pay}</small></div></li>`;
  const near = GOALS.filter(g => !done(g) && part(g) >= .1).sort((a, b) => part(b) - part(a)).slice(0, 5), n = GOALS.filter(done).length;
  return `<p>${n} of ${GOALS.length} done. Each pays out once, at the end of the run.</p><div class="rs-share"><u style="width:${n / GOALS.length * 100}%"></u></div>${near.length ? `<h4>Closest</h4><ul class="rs-book">${near.map(row).join('')}</ul>` : ''}${GOAL_GROUPS.map((k, i) => { const list = GOALS.filter(g => g.group === k.id), have = list.filter(done).length; return `<details ${i ? '' : 'open'}><summary>${k.name} <small>${have} of ${list.length}</small></summary><ul class="rs-book">${[...list].sort((a, b) => done(a) - done(b)).map(row).join('')}</ul></details>`; }).join('')}`;
}
