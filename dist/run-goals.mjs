// Goals: the one-off achievements that pay coins. `test(run, save)` looks at a finished run;
// `have(save)` counts up to `of` across all runs, which also draws the progress bar.
import { BUTTS, ROSTER, STAGES, WEAPONS } from './run-data.mjs';
import { mastered } from './run-mastery.mjs';
import { HAZARDS } from './run-stats.mjs';
import { lineOf } from './run-classes.mjs';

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
const STAGE_NAMES = { commodus: 'House Money', lab: 'Peer Reviewed', office: 'Casual Friday', locker: 'Towel Snapped', porta: 'Festival Survivor', diner: 'Compliments to the Chef', store: 'Clean Up on Aisle Two', sewer: 'It All Ends Up Here', beach: 'Sand Everywhere', pool: 'Waited Thirty Minutes', frozen: 'Frozen to the Seat', haunted: 'Boo Boo', candy: 'Taste the Rainbow', space: 'Zero G, Full Tank' };
const WEAPON_NAMES = { lob: 'Classic Delivery', cloud: 'No One Will Know', pellets: 'Rabbit Season', snake: 'Handler', spray: 'Splatter Artist', corn: 'You Saw It Again', clap: 'Round of Applause', rainbow: 'Taste of Everything', boulder: 'This Will Hurt', roll: 'What Goes Around', plunger: 'Suction Cup Champion', bidet: 'European Vacation', ducks: 'All in a Row', vortex: 'Down You Go', bubble: 'Bath Time', soda: 'Shaken, Not Opened', skunk: 'Bad Company', laser: 'Pew, Literally', swarm: 'Pest Friends', brush: 'Scrub In', loaded: 'Not in the Casino Rules', wipe: 'Front to Back', poles: 'Mutual Attraction', drain: 'Hair and Worse', squeeze: 'Tight Schedule', phantom: 'Nobody Heard It', paperwork: 'In Triplicate', tentacle: 'Hands to Yourself', greasetrap: 'Slippery Business', dustdevil: 'Storm in a Toilet Bowl', packet: 'Connection Refused', prism: 'Light Reading', drinks: 'Last Call' };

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
  { group: 'win', id: 'buttsall', name: 'Everybody Poops', text: 'Win with every butt that is not a secret', pay: 2500, of: ROSTER.length, have: s => known(s) },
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
  // From the big book of questionable accomplishments
  { group: 'weapon', id: 'silent', name: 'The Silent Majority', text: '10,000 kills with Silent But Deadly', pay: 1200, icon: 'skull', of: 10000, have: s => sum(s, b => b.by.cloud?.ek) },
  { group: 'boss', id: 'wipeout', name: 'Wipeout', text: 'Defeat a boss with a toilet paper weapon', pay: 120, icon: 'roll', test: r => r.tally.wipeBoss >= 1 },
  { group: 'win', id: 'getaway', name: 'A Clean Getaway', text: 'Win without a scratch from any hazard', pay: 400, test: r => r.won && !Object.keys(r.tally.hurtBy).some(id => id !== 'other' && HAZARDS[id]) },
  { group: 'life', id: 'paid', name: 'Paid to Poop', text: 'Earn 10,000 coins in runs', pay: 300, icon: 'coin', of: 10000, have: s => all(s, 'coins') },
  { group: 'odd', id: 'spins10', name: 'Just One More Spin', text: 'Watch the big machine in Commodus give away 10 bonus spins', pay: 200, icon: 'seven', of: 10, have: s => all(s, 'bonus') },
  { group: 'odd', id: 'vinnytap', name: 'The Slot Gods Were Good', text: 'Get a jackpot because Vinny tapped the machine', pay: 250, icon: 'horn', of: 1, have: s => all(s, 'gifts'), hush: true },
  { group: 'run', id: 'sixty', name: 'Occupado', text: 'Survive 60:00 in endless', pay: 1500, test: r => r.t >= 3600 },
  { group: 'boss', id: 'janitor25', name: 'A Healthy Relationship', text: 'Defeat The Night Janitor 25 times', pay: 300, icon: 'foe:janitor', of: 25, have: s => kinds(s, 'janitor') },
  { group: 'boss', id: 'lower', name: 'Lower Management', text: 'Defeat Helen From HR as Corporate Ass', pay: 150, icon: 'butt:corp', test: r => r.butt.id === 'corp' && (r.tally.kinds.hr || 0) > 0 },
  { group: 'boss', id: 'office5', name: 'Out of Office', text: 'Defeat every boss of the Executive Washroom', pay: 250, icon: 'briefcase', of: 5, have: s => STAGES.find(x => x.id === 'office').bosses.filter(id => kinds(s, id)).length },
  { group: 'boss', id: 'audit', name: 'Financial Irregularities', text: 'Defeat The Auditor before he takes a single coin', pay: 250, icon: 'foe:auditor', test: r => (r.tally.kinds.auditor || 0) > 0 && !r.tally.robbed },
  { group: 'win', id: 'crown1', name: 'A Throne of Your Own', text: 'Earn a Porcelain Crown', pay: 600, icon: 'crown', of: 1, have: s => STAGES.filter(x => mastered(s, x)).length },
  { group: 'life', id: 'finalwipe', name: 'The Final Wipe', text: 'Reach every other goal in this list', pay: 5000, icon: 'toilet', of: () => BASE.length, have: s => BASE.filter(g => s.goals.includes(g.id)).length },
];
/** What The Final Wipe asks for. Goals added by later content get `later: true`, so nobody has to earn it twice, or loses it. */
const BASE = GOALS.filter(g => g.id !== 'finalwipe' && !g.secret && !g.later); { const g = GOALS.find(q => q.id === 'finalwipe'); g.of = BASE.length; }
/** Runs with their own rules (daily, boss rush) do not count towards winning an ordinary run. */
const ORDINARY = g => ['win', 'hell', 'stink3', 'stink5', 'web', 'bigone', 'minimal', 'gentle', 'comeback', 'getaway'].includes(g.id) || g.group === 'butt';
export const reached = (g, run, save) => g.have ? g.have(save) >= g.of : !(run.mode && ORDINARY(g)) && !!g.test(run, save);
const num = n => Math.floor(n).toLocaleString('en-US');
/** Goals about a butt nobody has found yet are not on the list. */
export const listed = save => GOALS.filter(g => !g.secret || save.found?.includes(g.secret) || save.goals.includes(g.id));
/** How far along a goal is: [have, of]. */
export const standing = (g, save) => save.goals.includes(g.id) ? [1, 1] : g.have ? [Math.min(g.of, g.have(save)), g.of] : [0, 1];

// ---- The Trophy Bowl ------------------------------------------------------------------------
export const CATEGORIES = [['survival', 'Survival', 'hourglass'], ['combat', 'Combat', 'swords'], ['characters', 'Characters', 'butt:classic'], ['weapons', 'Weapons', 'poop'], ['evolutions', 'Evolutions', 'dna'], ['bosses', 'Bosses', 'foe:throne'], ['collection', 'Collection', 'hanger'], ['economy', 'Economy', 'moneybag'], ['mastery', 'Mastery', 'crown'], ['challenges', 'Challenges', 'target'], ['exploration', 'Exploration', 'map'], ['secrets', 'Secrets', 'search']];
const IN = { survival: 'five nine twenty thirty fifteen forty sixty level30 level60 runs10 runs50 hour hours10 deaths25 snacks200 steps win wins5 wins25 wins100', combat: 'kill500 kill3000 kill6000 bighit fireman poisoner bodyblow dashkill life10k life50k life250k crits million supers100 super bestiary dashes', characters: 'butts7 buttsall', weapons: 'silent spread minimal', evolutions: 'evolve evolve4 evolve6 combo combo3 perks',
  bosses: 'boss rivals rush monster monsters4 boss8 babysitter bosses50 bosses250 wipeout janitor25 lower office5 audit', collection: 'dress dress100 dress300 whole1 whole15', economy: 'paid deals pooponds point', mastery: 'crown1 tour tourall monstersall finalwipe dares', challenges: 'untouched untouched5 comeback gentle nodeal stink3 stink5 nodash getaway daily lavafoot', exploration: 'roach props jobs overtime snacks sick spins10', secrets: 'secret secrets secretsall vinnytap' };
const CAT = Object.fromEntries(Object.entries(IN).flatMap(([k, l]) => l.split(' ').map(id => [id, k])));
export const categoryOf = g => CAT[g.id] || { butt: 'characters', stage: 'mastery', weapon: 'weapons' }[g.group] || 'exploration';
export const TIERS = [['bronze', 'Bronze'], ['silver', 'Silver'], ['gold', 'Gold'], ['diamond', 'Diamond'], ['platinum', 'Platinum'], ['hidden', 'Secret']];
/** How rare: by what it pays, unless it is a secret. */
export const tierOf = g => g.secret || g.hush ? 5 : g.pay <= 60 ? 0 : g.pay <= 150 ? 1 : g.pay <= 400 ? 2 : g.pay <= 1000 ? 3 : 4;
/** Whether progress lasts: over a career, within one run, on one stage, as one butt, or nobody is telling. */
export const kindOf = g => g.secret || g.hush ? 'Secret' : g.group === 'butt' || g.id === 'lower' ? 'Character' : g.group === 'stage' || g.id === 'point' || g.id === 'pooponds' ? 'Stage' : g.have || ['secrets', 'monsters4', 'tour'].includes(g.id) ? 'Career' : 'Single Run';
const LINES = {
  five: 'Barely enough time to find a magazine.', nine: 'Everybody has a limit. This was not yours.', twenty: 'The plumber has been called.', thirty: 'Your family has started to talk.', fifteen: 'They keep your stall free.', forty: 'Feeling may return in a day or two.', sixty: 'Someone has slid a note under the door.', untouched: 'Not one splash.', untouched5: 'Nobody will believe you.',
  kill500: 'The exterminator charges by the hour.', kill3000: 'Please use the marked exits.', kill6000: 'And lo, there was a great rumbling.', level30: 'You finished the shampoo bottle.', level60: 'Now they cannot get rid of you.', comeback: 'Is that all you have got? It was not.', gentle: 'You felt the pea under forty mattresses.',
  evolve: 'It has opinions now.', evolve4: 'Nature did not ask for this.', evolve6: 'There is nothing left to become.', combo: 'They met in a public restroom.', combo3: 'Shaken, stirred and regretted.', deals: 'It was very small.', nodeal: 'You backed away slowly. Five times.', perks: 'You have been ready for this job for years.', minimal: 'A minimalist bathroom. No towels.', bighit: 'The tiles will never be the same.', fireman: 'It burned on the way in, too.', poisoner: 'Do not drink from the tap.', spread: 'Five a day.',
  boss: 'One down. They have friends.', secret: 'And you will say nothing.', secrets: 'You keep opening doors.', secretsall: 'They will have to make you a partner.', rivals: 'They were never right for each other.', rush: 'It was a long dinner.', monster: 'The credits rolled. Then it moved.', monsters4: 'You will need a bigger shelf.', monstersall: 'Everything that is left is smaller than you.', boss8: 'You were the problem.', babysitter: 'Nine an hour, and snacks.',
  win: 'The seat was yours all along.', stink3: 'It grows on you. So does mold.', stink5: 'You no longer notice. Everyone else does.', tour: 'You bought six fridge magnets.', tourall: 'Rated every one. None got five stars.', daily: 'Doctors recommend it.', wins5: 'Do not stop now, it is messy.', wins25: 'Twice as thick. Twice as proud.', wins100: 'There is a room for it.', butts7: 'You told each of them they were special.', buttsall: 'It is a book for children, and it is right.',
  roach: 'It was carrying your wallet.', super: 'It is always about you.', props: 'There was a sign.', jobs: 'None of this was in the contract.', overtime: 'Time and a half, plus a present.', point: 'Everybody at the table loves you.', pooponds: 'You saved forty cents.', snacks: 'Five second rule, times twelve.', lavafoot: 'The game is that you do NOT touch it.', sick: 'It says here that you have everything.', nodash: 'Whistle. Slow down.', bodyblow: 'Look at you go.', dashkill: 'Sorry. Sorry. Coming through.',
  life10k: 'A van, a hat and a hose.', life50k: 'The birds have stopped singing.', life250k: 'You got a card in the mail. It was unsigned.', runs10: 'They know your order.', runs50: 'This is not normal.', hour: 'Lather, rinse, repeat. Repeat.', hours10: 'Try the one downstairs.', bosses50: 'It started at school.', bosses250: 'Dental is now included.', crits: 'Two stars. Would not poop again.', dashes: 'The meter has been spinning.', supers100: 'One hundred entrances, no exits.', steps: 'Your thighs have asked for a word.', snacks200: 'You blew on it first.', million: 'Tax season will be interesting.', deaths25: 'Round and round you went.',
  dress: 'All that for a bathroom.', dress100: 'You got lost in there once.', dress300: 'The door no longer closes.', whole1: 'Everything it owned. It is cold now.', whole15: 'The museum has called. They want it stopped.', dares: 'You licked the pole. Ten times.', bestiary: 'You have met everybody. Briefly.', hell: 'Contained, but at what cost.', web: 'All of it. Now.', bigone: 'You can go back to the table.',
  silent: 'They never heard it coming. Ten thousand of them.', wipeout: 'Front to back, then the crown.', getaway: 'Not a drop of anything on you.', paid: 'Technically it was on the clock.', spins10: 'And then we go home.', vinnytap: 'He never even put his glass down.', janitor25: 'He brings his own mop now. So do you.', lower: 'This will go in your file.', office5: 'Your key card has stopped working.', audit: 'Every receipt, in order, out of nowhere.', crown1: 'It is cold, it is hard and it is yours.', finalwipe: 'Check the paper. You are done.',
};
const STAGE_LINES = { commodus: 'It was theirs a minute ago.', lab: 'Two anonymous reviewers held their noses.', office: 'Nobody wore a tie. Nobody wore anything.', locker: 'It leaves a mark.', porta: 'You still have the wristband.', diner: 'He is under the grill.', store: 'Bring everything you have got.', sewer: 'You waved at your own work.', beach: 'You will be finding it for weeks.', pool: 'You did not, and nothing happened.', frozen: 'They had to use warm water.', haunted: 'One for each cheek.', candy: 'It was mostly blue.', space: 'It has to go somewhere.' };
const WEAPON_LINES = { lob: 'The original, and still the messiest.', cloud: 'Everyone will suspect the dog.', pellets: 'They multiply.', snake: 'Some snakes belong in the toilet.', spray: 'It is on the ceiling. Do not look.', corn: 'It passed right through.', clap: 'Standing ovation. Nobody could sit.', rainbow: 'Every color has a taste. Avoid brown.', boulder: 'Breathe. Push. Apologize.', roll: 'Under or over? Both, at speed.', plunger: 'It does not let go. Neither do you.', bidet: 'You came back a different person.', ducks: 'They follow you because they respect you.', vortex: 'Clockwise, in case anybody asks.', bubble: 'Those are not from the soap.', soda: 'Somebody rolled it down the stairs.', skunk: 'You can still smell the friendship.', laser: 'Smooth. Smoking, but smooth.', swarm: 'They were here before you were.', brush: 'Nobody has replaced it since 2009.', loaded: 'The pit boss would like a word.', wipe: 'It had to be said.', poles: 'Two cheeks. One force.', drain: 'Do not look at what comes out.', squeeze: 'You can crack a walnut now.', phantom: 'But they all left the room.', paperwork: 'Initial here, here and there.', tentacle: 'All eight of them.', greasetrap: 'Wet floor sign sold separately.', dustdevil: 'It was in the forecast.', packet: 'Have you tried turning it off?', prism: 'Seven colors, one source.', drinks: 'It is five o’clock in this stall.' };
export const quipOf = g => LINES[g.id] || (g.group === 'butt' ? lineOf(BUTTS.find(b => `butt-${b.id}` === g.id)) : g.group === 'stage' ? STAGE_LINES[g.id.slice(6)] : WEAPON_LINES[g.id.slice(7)]) || '';
/** Goals of a single run that can be measured: [what counts, how much of it, unit]. Used for the best try and the live count. */
const y = k => r => r.tally[k], T = 'time', TRY = {
  five: [r => r.t, 300, T], nine: [r => r.t, 540, T], fifteen: [r => r.t, 900, T], twenty: [r => r.t, 1200, T], thirty: [r => r.t, 1800, T], forty: [r => r.t, 2400, T], sixty: [r => r.t, 3600, T], untouched: [r => r.cleanTime, 180, T], untouched5: [r => r.cleanTime, 300, T], kill500: [r => r.kills, 500], kill3000: [r => r.kills, 3000], kill6000: [r => r.kills, 6000], level30: [r => r.level, 30], level60: [r => r.level, 60],
  evolve: [evos, 1], evolve4: [evos, 4], evolve6: [evos, 6], combo: [r => r.combos.length, 1], combo3: [r => r.combos.length, 3], deals: [r => r.deals.length, 5], perks: [r => Object.values(r.perks).reduce((a, b) => a + b, 0), 30], bighit: [y('big'), 1000], fireman: [r => r.tally.by.burn?.k || 0, 300], poisoner: [r => r.tally.by.poison?.k || 0, 300], spread: [r => WEAPONS.filter(w => (r.tally.by[w.id]?.k || 0) >= 100).length, 5], boss8: [r => r.bossKills, 8], roach: [r => r.goblins, 1],
  super: [y('supers'), 8], props: [y('props'), 10], jobs: [y('jobs'), 4], overtime: [y('overtime'), 3], point: [y('points'), 3], pooponds: [y('pooponds'), 20], snacks: [y('food'), 12], sick: [y('ails'), 15], bodyblow: [r => r.tally.by.body?.k || 0, 200], dashkill: [r => r.tally.by.dash?.k || 0, 100], daily: [r => r.mode === 'daily' ? r.t : 0, 300, T],
};
function evos(r) { return r.weapons.filter(w => w.evo).length; }
/** Your best single run so far at each measurable goal. Call it when a run is banked. */
export function attempt(save, run) { for (const id in TRY) { if (save.goals.includes(id)) { delete save.tries[id]; continue; } const n = Math.floor(TRY[id][0](run) || 0); if (n > (save.tries[id] || 0)) save.tries[id] = n; } }
/** The best try before now: { have, of, unit } or null when the goal is not one to count. */
export const bestTry = (g, save) => TRY[g.id] ? { have: Math.min(TRY[g.id][1], save.tries?.[g.id] || 0), of: TRY[g.id][1], unit: TRY[g.id][2] || '' } : null;
/** How far a goal is in the middle of a run: [have, of]. `then` is the save as it would be if the run stopped now. */
export function live(g, run, then) { if (then.goals.includes(g.id)) return [1, 1]; if (g.have) return [Math.min(g.of, g.have(then)), g.of]; const t = TRY[g.id]; if (t) return [Math.min(t[1], t[0](run) || 0), t[1], t[2]]; return [reached(g, run, then) ? 1 : 0, 1]; }
/** Which page explains a goal: a link for the Guide, or nothing. */
export const pageOf = g => g.group === 'weapon' && g.id.startsWith('weapon-') ? ['weapon:' + g.id.slice(7), 'View Weapon'] : g.id === 'silent' ? ['weapon:cloud', 'View Weapon'] : g.group === 'butt' ? ['butt:' + g.id.slice(5), 'View Butt'] : g.id.startsWith('stage-') ? ['stage:' + g.id.slice(6), 'View Stage'] : ({ hell: ['stage:hell', 'View Stage'], web: ['stage:web', 'View Stage'], bigone: ['stage:craps', 'View Stage'], janitor25: ['boss:janitor', 'View Boss'], lower: ['boss:hr', 'View Boss'], audit: ['boss:auditor', 'View Boss'], babysitter: ['boss:baby', 'View Boss'], office5: ['stage:office', 'View Stage'], point: ['stage:craps', 'View Stage'], pooponds: ['stage:store', 'View Stage'], spins10: ['stage:commodus', 'View Stage'], evolve: ['tab:book', 'Open the Guide'], dress: ['tab:looks', 'Outfits'] })[g.id] || null;
/** The unfinished goals, nearest first. */
export function closest(save, n = 4) { const part = g => { const [a, b] = standing(g, save), t = bestTry(g, save); return Math.max(a / b, t ? t.have / t.of * .98 : 0); }; return listed(save).filter(g => !save.goals.includes(g.id) && !g.hush && part(g) > 0 && part(g) < 1).sort((a, b) => part(b) - part(a)).slice(0, n); }
/** Something new to try: easy ones first, one from each category, nothing already close or tracked. */
export function suggested(save, n = 4) { const skip = new Set([...save.goals, ...save.tracked, ...closest(save, 6).map(g => g.id)]), seen = new Set(); return listed(save).filter(g => !skip.has(g.id) && !g.hush && !g.secret).sort((a, b) => a.pay - b.pay).filter(g => { const c = categoryOf(g); if (seen.has(c)) return false; seen.add(c); return true; }).slice(0, n); }
