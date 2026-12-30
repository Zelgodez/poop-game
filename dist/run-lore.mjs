// Words and lists for the bigger features: secret bosses, rivalries, side jobs, stage objects,
// outfits, daily twists, biographies and endings. Rules for them live in run-powers.mjs.

// One hidden boss per stage. test(run) watches what the player has been up to; hint is shown in the Guide.
export const SECRETS = [
  { id: 'subject', stage: 'lab', name: 'Subject Number Two', quote: 'They told me I was number one.', speed: 66, r: 58, color: '#7fd45a', moves: ['cross', 'mines', 'summon', 'stomp'], ail: 'smelly', rain: 'petri', hint: 'Somebody should stop breaking the vats.', test: r => r.tally.props >= 3, bio: 'The lab grew him in a vat to test toilet paper. He was meant to be the first of thousands. He was the second.' },
  { id: 'ceo', stage: 'office', name: 'The Chief Excrement Officer', quote: 'You are being let go.', speed: 60, r: 56, color: '#3d4a63', moves: ['rain', 'aimed', 'wall', 'summon'], ail: 'broke', rain: 'money', hint: 'He can smell 150 coins in your pocket.', test: r => r.coins >= 150, bio: 'Has a golden parachute, a golden toilet and no idea what the company makes. Bills his bathroom breaks.' },
  { id: 'mascot', stage: 'locker', name: 'Dunkin the Mascot', quote: 'I cannot take this head off.', speed: 78, r: 58, color: '#e8a13c', moves: ['charge', 'stomp', 'charge', 'rain'], ail: 'dizzy', rain: 'basketball', hint: 'Loves a show-off. Dash 12 times without getting hit.', test: r => r.tally.cleanDash >= 12, bio: 'The team folded in 1998. Nobody told the person in the suit, and by now nobody dares to ask.' },
  { id: 'rocker', stage: 'porta', name: 'Rotten Johnny', quote: 'This one is called "Blocked".', speed: 64, r: 54, color: '#c04fd0', moves: ['cross', 'wall', 'stomp', 'spiral'], ail: 'dizzy', rain: 'guitar', hint: 'Three tipped toilets is an encore.', test: r => r.tally.props >= 3, bio: 'Has headlined every festival since 1977 from inside the third toilet on the left. Thinks the crowd is still out there.' },
  { id: 'meatloaf', stage: 'diner', name: 'Tuesday\'s Meatloaf', quote: 'Today is Friday.', speed: 48, r: 66, color: '#a4633f', moves: ['mines', 'pull', 'ring', 'rain'], ail: 'clogged', rain: 'foe:fries', hint: 'Eat twelve things off the floor. It notices.', test: r => r.tally.food >= 12, bio: 'It was a special. Then it was a special again. By the fourth week it had opinions.' },
  { id: 'ratking', stage: 'sewer', name: 'King Rat', quote: 'You owe me a hundred and fifty rats.', speed: 74, r: 56, color: '#8b7b8f', moves: ['summon', 'charge', 'summon', 'cross'], ail: 'spooked', hint: 'A hundred and fifty rats is a lot of cousins.', test: r => (r.tally.kinds.rat || 0) >= 150, bio: 'Rules eleven blocks of pipe from a throne of bottle caps. Knows every rat by name and will read you the list.' },
  { id: 'whale', stage: 'beach', name: 'Moby Dookie', quote: 'I have been looking for you.', speed: 56, r: 72, color: '#8a6a4f', moves: ['stomp', 'pull', 'rain', 'wall'], ail: 'soaked', rain: 'drops', hint: 'Keep walking. The sea is further than it looks.', test: r => Math.hypot(r.p.x, r.p.y) > 5000, bio: 'A captain has chased him for thirty years. Moby just wants to give the leg back.' },
  { id: 'icecream', stage: 'frozen', name: 'Mister Drippy', quote: 'Two scoops of you, please.', speed: 60, r: 56, color: '#ffc4dc', moves: ['ring', 'rain', 'charge', 'cross'], ail: 'cold', rain: 'ice', hint: 'Stand completely still for 12 seconds. Hold it.', test: r => r.tally.still >= 12, bio: 'Drove his van to the mountains because nobody there would ever melt him. Business has been slow.' },
  { id: 'larry', stage: 'haunted', name: 'Bloody Larry', quote: 'It was Mary\'s night off.', speed: 68, r: 56, color: '#b23a4e', moves: ['blink', 'cross', 'blink', 'stomp'], ail: 'spooked', hint: 'Play the organ three times. Do not look in the mirror.', test: r => r.tally.props >= 3, bio: 'Works the mirrors when Mary is busy. Gets the small towns, the gas stations and, somehow, every wedding.' },
  { id: 'tooth', stage: 'candy', name: 'The Tooth Fairy', quote: 'That will be all of them.', speed: 76, r: 54, color: '#bff0e6', moves: ['blink', 'spiral', 'charge', 'rain'], ail: 'cramps', rain: 'fangs', hint: 'She respects good care. Go 75 seconds without a scratch.', test: r => r.t - r.tally.lastHit >= 75, bio: 'Used to leave a coin. Then she read the contract again. Owns four million teeth and one enormous necklace.' },
  { id: 'hal', stage: 'space', name: 'H.A.L. Two-Ply', quote: 'I am sorry, I cannot flush that.', speed: 54, r: 60, color: '#d94a4a', moves: ['cross', 'aimed', 'pull', 'spiral'], ail: 'reversed', hint: 'Someone keeps leaving the airlock open. Go and look inside.', test: r => r.tally.airlock > 0, bio: 'Runs the only toilet for two hundred million miles. Has heard everything, and logs it.' },
  { id: 'nana', stage: 'hell', name: 'Nana Beelzebub', quote: 'You look thin. Sit.', speed: 58, r: 56, color: '#8e5fb5', moves: ['rain', 'charge', 'mines', 'ring'], ail: 'swollen', rain: 'chili', hint: 'Burn yourself on the lava six times. Somebody will fuss.', test: r => r.tally.lava >= 6, bio: 'The Lord of Burn\'s grandmother. He is terrified of her. She makes a chili that is illegal in nine circles.' },
  { id: 'house', stage: 'craps', words: true, name: 'The House', quote: 'I always win.', speed: 46, r: 72, color: '#5b2a86', moves: ['wall', 'rain', 'cross', 'summon', 'pull'], ail: 'broke', rain: 'chip', hint: 'Make your point twice. Somebody upstairs will want a word.', test: r => r.tally.points >= 2, bio: 'Has won every night since 1931. There are no clocks and no windows inside, and nobody has ever found the restroom.' },
  { id: 'warmspot', stage: 'pool', name: 'The Warm Spot', quote: 'It was like this when you got in.', speed: 62, r: 62, color: '#f2d84a', moves: ['pull', 'mines', 'blink', 'spiral'], ail: 'soaked', hint: 'Stay in the water for 40 seconds in all. It gets warmer.', test: r => r.tally.water >= 40, bio: 'Everybody has swum through it. Nobody has ever said where it came from. It is always near the shallow end, and always near you.' },
  { id: 'rotisserie', stage: 'store', name: 'The Last Rotisserie Chicken', quote: 'I have been turning since Tuesday.', speed: 66, r: 58, color: '#c9762c', moves: ['spiral', 'charge', 'ring', 'rain'], ail: 'feverish', rain: 'flame', hint: 'Real savers redeem 10 Pooponds. The hot case is watching.', test: r => r.tally.pooponds >= 10, bio: 'Four ninety-nine, every day, for thirty years. Has watched ten thousand friends go home in a plastic dome. Not today.' },
  { id: 'history', stage: 'web', name: 'The Browser History', words: true, quote: 'I remember everything.', speed: 64, r: 62, color: '#3b3358', moves: ['summon', 'blink', 'rain', 'aimed', 'wall'], ail: 'spooked', rain: 'eye', hint: 'Sit through three dropped connections. Something is still being saved.', test: r => r.tally.lag >= 3, bio: 'You cleared it. It kept a copy. It knows what you searched for at 3 a.m. on the toilet, and how you spelled it.' },
];

// The 9:00 boss on these stages brings somebody they cannot stand. [first, second, opening line, reply, last one standing]
export const RIVALS = {
  beach: ['teal', 'janitor', 'Nice floor. Shame about the tire marks.', 'I JUST MOPPED THAT!', 'Quiet boardwalk now.'],
  office: ['chef', 'inspector', 'He gave me one star!', 'The star was a mistake.', 'Case closed.'],
  sewer: ['plumber', 'sludge', 'Twenty years I chased you.', 'You smell like bleach. Rude.', 'What do I do now?'],
  store: ['queen', 'manager', 'It says free on ALL of them!', 'It says 2009 on all of them.', 'Store policy.'],
  pool: ['lifeguard', 'teal', 'No trikes on the deck!', 'Then why is it so flat, sweetheart?', 'Pool is closed.'],
  frozen: ['yeti', 'coach', 'No shorts in my house.', 'It is never too cold for shorts!', 'Walk it off.'],
  candy: ['unicorn', 'devil', 'You burned my glitter!', 'It was an improvement.', 'Mine. All of it.'],
  space: ['ufo', 'kraken', 'Specimen has too many arms.', 'You have none.', 'Signal lost.'],
  hell: ['phantom', 'unicorn', 'Boo.', 'Ew. Is that a bedsheet?', 'Finally, some space.'],
};

// Things standing around in each stage. Bump into one to set it off.
export const PROPS = {
  lab: { id: 'vat', name: 'Experimental vat', text: 'Bursts into a pool of acid that melts enemies.' },
  office: { id: 'shredder', name: 'Paper shredder', text: 'Sucks enemies in and shreds them.' },
  locker: { id: 'cannon', name: 'Dodgeball cannon', text: 'Fires dodgeballs in every direction.' },
  porta: { id: 'porta', name: 'Porta-potty', text: 'Tips over, flattens what is under it and spills.' },
  diner: { id: 'fryer', name: 'Deep fryer', text: 'Boils over in a ring of burning oil.' },
  sewer: { id: 'valve', name: 'Rusty valve', text: 'Sends a wall of sludge down the tunnel.' },
  beach: { id: 'beachball', name: 'Giant beach ball', text: 'Kick it through the crowd. Kick it again.' },
  frozen: { id: 'snowball', name: 'Loose snowball', text: 'Rolls, grows, then bursts and freezes everything.' },
  haunted: { id: 'organ', name: 'Haunted organ', text: 'Each chord is worse than the last.' },
  candy: { id: 'gumball', name: 'Gumball machine', text: 'Bursts and sprays gumballs, with a few snacks.' },
  store: { id: 'carts', name: 'Row of carts', text: 'Give it a shove and the whole train circles you.' },
  pool: { id: 'board', name: 'Diving board', text: 'Three belly flops land on the crowd.' },
  craps: { id: 'roulette', name: 'Roulette wheel', text: 'Spins, drags enemies in and flings the ball around.' },
  space: { id: 'airlock', name: 'Airlock', text: 'Opens and sucks everything out into space.' },
  web: { id: 'power', name: 'Power button', text: 'Turns everything off and on again.' },
  hell: { id: 'bell', name: 'Hell\'s bell', text: 'Rings out in circles of fire.' },
};

// Optional jobs that turn up during a run. n is the target, time the limit in seconds.
export const JOBS = [
  { id: 'guard', name: 'Protect the last roll', icon: 'roll', time: 24 },
  { id: 'ducks', name: 'Find the lost ducks', icon: 'duck', n: 5, time: 40 },
  { id: 'seat', name: 'Keep the seat warm', icon: 'toilet', n: 9, time: 34 },
  { id: 'clean', name: 'Do not get hit', icon: 'polish', n: 18, time: 18 },
  { id: 'cull', name: 'Clear the room', icon: 'skull', n: 60, time: 30 },
  { id: 'clogs', name: 'Unclog the drains', icon: 'plunger', n: 3, time: 40 },
];

// Daily run: everybody gets the same butt, stage and twist, with no permanent upgrades.
export const TWISTS = [
  { id: 'glass', name: 'Glass cheeks', mods: { might: .8, hp: -45 } }, { id: 'crowd', name: 'Free entry', mods: { spawn: .5, xp: .35 } },
  { id: 'heavy', name: 'Big lunch', mods: { hp: 80, speed: -.15 } }, { id: 'rushed', name: 'Bad oysters', mods: { cd: -.25, foeSpeed: .15 } },
  { id: 'giant', name: 'Everything is bigger', mods: { area: .5, size: .4 } }, { id: 'rich', name: 'Payday', mods: { gold: 1, foeHp: .25 } },
  { id: 'crit', name: 'Lucky pants', mods: { crit: .3, might: -.15 } }, { id: 'fire', name: 'Curry night', mods: { burn: .4, regen: -.5 } },
];

// Outfits change nothing but how good you look. slot: hat or wear. From the shop (cost), or won from a boss.
export const OUTFITS = [
  { id: 'party', name: 'Party Hat', slot: 'hat', cost: 60 }, { id: 'beanie', name: 'Propeller Beanie', slot: 'hat', cost: 90 },
  { id: 'cone', name: 'Traffic Cone', slot: 'hat', cost: 120 }, { id: 'tophat', name: 'Top Hat', slot: 'hat', cost: 200 },
  { id: 'viking', name: 'Viking Helmet', slot: 'hat', cost: 260 }, { id: 'wig', name: 'Big Hair', slot: 'hat', cost: 320 },
  { id: 'halo', name: 'Unearned Halo', slot: 'hat', cost: 400 }, { id: 'shades', name: 'Cool Shades', slot: 'eyes', cost: 80 },
  { id: 'heartmark', name: 'Little Heart', slot: 'cheek', cost: 40 }, { id: 'bandaid', name: 'Bandage', slot: 'cheek', cost: 70 },
  { id: 'seatmark', name: 'Sat Too Long', slot: 'extra', cost: 110 }, { id: 'stucktp', name: 'Stuck Toilet Paper', slot: 'extra', cost: 160 },
  { id: 'googly', name: 'Googly Eyes', slot: 'eyes', cost: 140 },
  { id: 'stache', name: 'Fine Mustache', slot: 'face', cost: 100 }, { id: 'bowtie', name: 'Bow Tie', slot: 'neck', cost: 120 },
  { id: 'undies', name: 'Tighty Whities', slot: 'pants', cost: 150 }, { id: 'tattoo', name: 'MOM Tattoo', slot: 'cheek', cost: 180 },
  { id: 'cape', name: 'Hero Cape', slot: 'back', cost: 350 },
  { id: 'tealhat', name: 'Cassidy\'s Hat', slot: 'hat', boss: 'teal' }, { id: 'janitorcap', name: 'Night Shift Cap', slot: 'hat', boss: 'janitor' },
  { id: 'clipbadge', name: 'Inspector Badge', slot: 'cheek', boss: 'inspector' }, { id: 'plungerhat', name: 'Plunger Hat', slot: 'hat', boss: 'plumber' },
  { id: 'seat', name: 'Holy Seat', slot: 'hat', boss: 'throne' }, { id: 'sweatband', name: 'Coach\'s Sweatband', slot: 'extra', boss: 'coach' },
  { id: 'wings', name: 'Fly Wings', slot: 'back', boss: 'flylord' }, { id: 'chefhat', name: 'Chef\'s Hat', slot: 'hat', boss: 'chef' },
  { id: 'slime', name: 'Fatberg Drip', slot: 'extra', boss: 'sludge' }, { id: 'tentacles', name: 'Kraken Dreadlocks', slot: 'hat', boss: 'kraken' },
  { id: 'earmuffs', name: 'Yeti Earmuffs', slot: 'hat', boss: 'yeti' }, { id: 'sheet', name: 'Phantom Mask', slot: 'eyes', boss: 'phantom' },
  { id: 'horn', name: 'Unicorn Horn', slot: 'hat', boss: 'unicorn' }, { id: 'horns', name: 'Horns of Burn', slot: 'hat', boss: 'devil' },
  { id: 'antenna', name: 'Mothership Antenna', slot: 'hat', boss: 'ufo' },
  { id: 'goggles', name: 'Lab Goggles', slot: 'eyes', boss: 'subject' }, { id: 'goldtie', name: 'Golden Tie', slot: 'neck', boss: 'ceo' },
  { id: 'mascothead', name: 'Mascot Ears', slot: 'hat', boss: 'mascot' }, { id: 'mohawk', name: 'Johnny\'s Mohawk', slot: 'hat', boss: 'rocker' },
  { id: 'forks', name: 'Meatloaf Forks', slot: 'hat', boss: 'meatloaf' }, { id: 'ratcrown', name: 'Bottle Cap Crown', slot: 'hat', boss: 'ratking' },
  { id: 'spout', name: 'Whale Spout', slot: 'hat', boss: 'whale' }, { id: 'scoop', name: 'Double Scoop', slot: 'hat', boss: 'icecream' },
  { id: 'mirror', name: 'Mirror Frame', slot: 'extra', boss: 'larry' }, { id: 'necklace', name: 'Tooth Necklace', slot: 'neck', boss: 'tooth' },
  { id: 'eye', name: 'Watchful Eye', slot: 'cheek', boss: 'hal' }, { id: 'curlers', name: 'Nana\'s Curlers', slot: 'hat', boss: 'nana' },
  { id: 'goldchain', name: 'Pit Boss Chain', slot: 'neck', boss: 'pitboss' }, { id: 'clover', name: 'Wilted Clover', slot: 'hat', boss: 'ladyluck' },
  { id: 'fuzzydice', name: 'Fuzzy Dice', slot: 'cheek', boss: 'hardeight' }, { id: 'loghat', name: 'The Little One', slot: 'hat', boss: 'bigone' },
  { id: 'visor', name: 'Dealer\'s Visor', slot: 'hat', boss: 'house' }, { id: 'whistlecord', name: 'Lifeguard Whistle', slot: 'neck', boss: 'lifeguard' },
  { id: 'swimcap', name: 'Carl\'s Swim Cap', slot: 'hat', boss: 'carl' }, { id: 'hairclog', name: 'Hair From the Filter', slot: 'hat', boss: 'filter' },
  { id: 'snorkelset', name: 'Mask and Snorkel', slot: 'eyes', boss: 'warmspot' }, { id: 'cleaver', name: 'Cleaver, Stuck', slot: 'hat', boss: 'butcher' },
  { id: 'poopcrown', name: 'Poopond Crown', slot: 'hat', boss: 'queen' }, { id: 'nametag', name: 'Name Tag', slot: 'cheek', boss: 'manager' },
  { id: 'receipt', name: 'Very Long Receipt', slot: 'extra', boss: 'checkout' }, { id: 'chickenhat', name: 'Chicken Hat', slot: 'hat', boss: 'rotisserie' },
  { id: 'spinner', name: 'Buffering Halo', slot: 'hat', boss: 'loading' }, { id: 'trollhair', name: 'Troll Hair', slot: 'hat', boss: 'troll' },
  { id: 'errorbox', name: 'Error Message', slot: 'cheek', boss: 'bluescreen' }, { id: 'mosaic', name: 'Pixelated', slot: 'extra', boss: 'deadpixel' },
  { id: 'incognito', name: 'Private Browsing', slot: 'eyes', also: 'hat', boss: 'history' },
  { id: 'bonnet', name: 'Baby Bonnet', slot: 'hat', boss: 'baby' },
  // From the monsters at 30:00.
  { id: 'germcrown', name: 'Germ Crown', slot: 'hat', boss: 'superbug' },  { id: 'powertie', name: 'Power Tie', slot: 'neck', boss: 'board' },
  { id: 'champbelt', name: 'Championship Belt', slot: 'pants', boss: 'gains' },  { id: 'stallhat', name: 'Occupied Hat', slot: 'hat', boss: 'portatitan' },
  { id: 'burgerhat', name: 'Burger Hat', slot: 'hat', boss: 'buffet' },  { id: 'saletag', name: 'Final Reduction', slot: 'cheek', boss: 'blackfriday' },
  { id: 'valvehat', name: 'Main Valve', slot: 'hat', boss: 'mainline' },  { id: 'finhat', name: 'Shark Fin', slot: 'hat', boss: 'browntide' },
  { id: 'kaijuhat', name: 'Tiny Quackzilla', slot: 'hat', boss: 'quackzilla' },  { id: 'tusks', name: 'Ice Tusks', slot: 'face', boss: 'dumpmoth' },
  { id: 'reaperhood', name: 'Grim Hood', slot: 'hat', boss: 'grimwiper' },  { id: 'gummycrown', name: 'Gummy Crown', slot: 'hat', boss: 'sugarcrash' },
  { id: 'monocle', name: 'Monocle and Mustache', slot: 'eyes', also: 'face', boss: 'highroller' },  { id: 'planetring', name: 'Rings of Uranus', slot: 'back', boss: 'uranus' },
  { id: 'raincloud', name: 'Personal Cloud', slot: 'hat', boss: 'thecloud' },  { id: 'threeflames', name: 'Three Flames', slot: 'hat', boss: 'numberthree' },
];

// Guide entries for everyone else.
export const BIOS = {
  dirtydiaper: 'Full since breakfast. Folded shut with one weak bit of tape, and the tape is giving up.',
  baby: 'Three hundred pounds, eleven months old, and overdue for a change. The babysitter lasted four minutes. Throws whatever is closest, and what is closest is never good.',
  beaker: 'Contents unknown. Label says “probably fine”. Has been boiling since Tuesday.',
  labcoat: 'The scientist left years ago. The coat finished the experiment.',
  syringe: 'Your appointment is now. It has been now for the last nine blocks.',
  culture: 'Somebody swabbed the door handle and it started a civilisation.',
  memo: 'As per its previous note, it would really appreciate it if you stopped existing.',
  stapler: 'Borrowed in 2009 and never returned. It remembers who.',
  necktie: 'Business on the front, chokehold on the back.',
  chair: 'One wheel is broken. Guess which direction it goes.',
  dodgeball: 'Rule one was dodge. There is no rule two.',
  jumprope: 'Counts out loud. Has never let anyone reach a hundred.',
  shaker: 'Forgotten in a gym bag in July. The lid is the only thing holding it back.',
  kettle: 'Never been put back on the rack. Has some feelings about that.',
  glowstick: 'Cracked at the opening act and still going on Monday morning.',
  tentling: 'Nobody pegged it down, so now it travels.',
  speaker: 'Only plays the bass. Only the bass.',
  stall: 'Somebody is still in there. They have stopped knocking.',
  pancake: 'Flipped too high, landed on the floor, got up again.',
  ketchup: 'Shake well before use. It has been shaken for eleven years.',
  meatball: 'On top of spaghetti, then off the table, then after you.',
  milkshake: 'It brings all the flies to the yard.',
  floater: 'You have flushed four times. It waved.',
  wipe: 'The packet said flushable. The packet lied.',
  shroom: 'Grows wherever it is damp and nobody is looking. So, everywhere.',
  manhole: 'Popped out one rainy night and decided the street was better.',
  bat: 'Lives above the third stall. Sleeps upside down, like the paper roll you hung.',
  waxman: 'Smells of lavender and says terrible things about your posture.',
  skully: 'Read on the toilet for so long that he forgot to get up. That was in 1911.',
  badmirror: 'Shows you what you look like from behind. Nobody is ready.',
  diaper: 'Astronauts wear them for launch. Nobody wrote a plan for afterwards.',
  raygun: 'Set to stun. The dial broke off a while ago.',
  oldsat: 'Was sent up to take pictures of Earth. Now mostly takes pictures of you.',
  moonrock: 'Brought back as a souvenir. It wants to go home, through you.',
  janitor: 'Thirty-one years on nights. Has never once found the floor the way he left it. Keeps a list, and you are on it twice.',
  inspector: 'Closed four hundred restaurants, two hospitals and his own wedding. Carries a clipboard with nothing on it but the word "No".',
  plumber: 'Lost his license after flooding a museum. Swears the pipes talk to him, and that they started it.',
  throne: 'Carved from a single block of porcelain and worshipped by a town that has since moved to showers. Has not forgiven them.',
  coach: 'Undefeated since 1986, mostly because nobody else shows up. Believes there is no injury that cannot be walked off.',
  flylord: 'Hatched on a Monday, crowned by Wednesday, retired by Friday. This is his fourth comeback.',
  chef: 'Trained in Paris, banned in Paris. Every dish comes with a waiver and a view of the exit.',
  sludge: 'Forty years of wipes that said they were flushable. Blocks nine streets and holds a grudge against all of them.',
  kraken: 'A sailor\'s goldfish, flushed in 1911. Grew. Remembers the address.',
  yeti: 'Runs a very exclusive outhouse at 6,000 meters. The only review says "cold" and stops mid-sentence.',
  phantom: 'Died of embarrassment in 1893 and has been finishing up ever since. Flushes when you are in the shower.',
  unicorn: 'Heir to the Powder Room and star of six cartoons. The glitter is real. Do not ask where it comes from.',
  devil: 'Runs the hottest kitchen under the earth. Everything is mild, he says. Everything.',
  ufo: 'Came eleven light years to study us and landed in a car park. Has eight thousand samples and no conclusions.',
  pitboss: 'Watches forty tables, two exits and you. Has not blinked since the grand opening.',
  ladyluck: 'Blew on a gambler\'s dice once. He lost a boat. Now people pay her to stand further away.',
  hardeight: 'Two fours who met on a table in Reno and refuse to be rolled separately.',
  bigone: 'Weeks in the making. High rollers whisper about it, plumbers have quit over it. The one everybody hopes for at a craps table, and nobody hopes to follow.',
  lifeguard: 'Has blown the same whistle for eleven summers and never once got wet. Nobody has asked if he can swim.',
  carl: 'Three-time county champion in displacement. The pool is refilled after every dive.',
  filter: 'Under the deep end since the pool opened. Has swallowed nine thousand band-aids, a wig and somebody\'s wedding ring.',
  butcher: 'You take a number. The number is always two. He does not explain the sausages.',
  queen: 'Left this store with four carts of cat food and eleven dollars in change. She has no cat.',
  manager: 'Has been summoned 6,000 times and has never been wrong or sorry. Lives in the little office above the freezers.',
  checkout: 'Replaced nine cashiers and learned all of their complaints. Knows that you typed in "onions".',
  loading: 'Started loading in 1997. Has been on the last percent since 2004 and will not discuss it.',
  troll: 'Lives under a comment section. Eleven accounts, no friends, and they all agree with each other.',
  bluescreen: 'Appears just before you save. Has eaten four thousand essays and one wedding speech.',
  deadpixel: 'Spent thirty years covering up things on television. Nobody has ever thanked it. Seen from far enough away, it looks like somebody you know.',
  germ: 'Harmless alone. Never alone.', fly: 'Has been to your lunch.', soap: 'Dropped once. Never picked up.', sponge: 'Remembers every dish. Leaves in two pieces.',
  spritz: 'Kills 99.9 percent of germs. You are the rest.', brush: 'Has seen things no brush should see.', glove: 'One of a pair. The other one quit.', blob: 'Nobody spilled it. It arrived.',
  roomba: 'Escaped in March. Has learned stairs.', mask: 'Enforces a rule he will not explain.', tank: 'Full since Tuesday, and proud.', bathbomb: 'Lavender, chamomile and gunpowder.',
  cupcake: 'Frosted by somebody who hates you.', mop: 'The handle is possessed. The head is just angry.', sock: 'Its partner went into the dryer. It blames everybody.', towel: 'Damp. Permanently.',
  dumbbell: 'Has skipped every leg day.', rat: 'Pays no rent and wants repairs.', mudling: 'Came home on a boot and liked it.', nest: 'A family home for four thousand.',
  burger: 'Five second rule, eleven days ago.', fries: 'They were yours. You dropped them.', gator: 'Bought as a baby, flushed as a teenager.', flipflop: 'Lost its other half in the surf.',
  crab: 'Walks sideways out of every argument.', gull: 'Ate a wedding cake. Whole.', flake: 'Unique, and will not shut up about it.', snowman: 'Do not ask why he is yellow.',
  die: 'Always lands on trouble.', chip: 'Worth five dollars and acts like a thousand.', card: 'Up somebody\'s sleeve until a minute ago.', snakeeyes: 'A pair of ones with a very long neck.',
  stickman: 'Pushes the dice back to you. Would rather push you.', boxcar: 'Double six, and off the rails.', slot: 'Took your coins with one arm. Wants the rest.',
  armband: 'Its twin floated off in July.', bandage: 'Was on somebody. Now it is on everybody.', meanduck: 'Has been squeezed too many times.', candybar: 'Everybody out of the pool. Now.',
  noodle: 'Soft, bendy and completely out of control.', snorkel: 'Never comes up. Nobody knows what he is looking for.', flamingo: 'Inflated by mouth, and it shows in the attitude.',
  expired: 'Was worth 40 cents off in 2009.', egg: 'The one you should have checked before leaving the store.', banana: 'Seventeen lawsuits and counting.', beans: 'Dented, half price and ready to blow.',
  pricegun: 'Marks everything down. Including you.', cart: 'One bad wheel, and it steers with that one.', lobster: 'Got the rubber bands off last night.', baguette: 'Baked on Monday. Load-bearing by Thursday.',
  bug: 'It is not a bug. It is a feature with legs.', spam: 'Is a prince. Needs your help. Needs it now.', cookie: 'You accepted it. You did not read it.', cursor: 'Points at people. Rude.', phish: 'Claims to be your bank. Is clearly a fish.',
  popup: 'Close it and two more turn up.', worm: 'Copied itself so often it forgot which one it is.', trojan: 'A gift. Do not look inside.', captcha: 'Wants proof that you are not a butt. You have none.',
  ghost: 'Forgot why it is haunting the place. Kept going.', gummy: 'Stuck to the seat since 2009.', alien: 'Here on a work visa.', imp: 'An intern, technically.', roach: 'Won the lottery. Trusts nobody.',
};

// ---- Endings ---------------------------------------------------------------
const pick = (list, r) => list[Math.floor((r.kills * 7 + Math.floor(r.t)) % list.length)];
const CAUSES = {
  lava: ['Sat in lava. Voluntarily.', 'The floor was lava. It was not a game.'], steam: ['Steamed like a dumpling.'], sludge: ['Geysered by something that had been waiting years.'],
  dice: ['Hit by a rolling die. The house sends its regards.', 'You crapped out.'],
  spark: ['Short-circuited. Have you tried turning yourself off and on again?'],
  fire: ['Caught fire from below. There is a cream for that.'], meteor: ['Hit by a meteor. The odds were one in a trillion.'], cans: ['Taken out by a cold drink.'], suds: ['Slipped on a clean floor. The janitor is thrilled.'],
};
const BY_AI = {
  chase: ['%s walked up to you. Slowly. You watched.', 'Outrun by %s, which does not run.'], weave: ['%s zigged. You did not zag.'], slide: ['%s slid into you. No charges were filed.'], shoot: ['Sniped by %s from across the room.'],
  charge: ['Flattened by %s, who did warn you.'], split: ['%s fell apart, and then so did you.'], hop: ['%s landed on you. It was not aiming.'], circle: ['%s ran rings around you, then stopped.'], phase: ['%s walked through a wall and then through you.'],
  blink: ['%s appeared behind you. Classic.'], bomb: ['Stood next to %s to see what would happen.'], heal: ['Beaten up by %s, a healer.'], nest: ['%s sent the kids.'],
};
/** What finished the run off, in one line. */
export function ending(r) {
  if (r.legend) return pick([`${r.legend.name} is gone. The bathroom is silent. You did that.`, `They will name a stall after you. ${r.legend.name} will not be attending.`], r);
  if (r.won && r.killer?.monster) return pick([`${r.killer.name} got the last word: "${r.killer.quote}"`, `You made it all the way to ${r.killer.name}. It did not even look down.`, `${r.killer.name} is still standing there. So close.`], r);
  if (r.won) return pick(['Nobody will use this bathroom again. You did it.', 'You left it worse than you found it. Perfect.', 'The plumbing will tell stories about you.'], r);
  if (!r.over) return 'Walked out with your head high and your pants low.';
  const k = r.killer; if (!k) return 'Cause unknown. Nobody wants to look.';
  if (typeof k === 'string') return pick(CAUSES[k] || ['Something burst. It was you.'], r);
  if (k.quote) return pick([`${k.name} got the last word: "${k.quote}"`, `${k.name} will be telling this one at parties.`, `Lost to ${k.name}. Asked for a rematch. Was laughed at.`], r);
  return pick(BY_AI[k.ai] || ['Defeated by %s. Tell no one.'], r).replace('%s', /[^s]s$/.test(k.name) ? 'some ' + k.name : /^[AEIOU]/.test(k.name) ? 'an ' + k.name : 'a ' + k.name).replace(/^./, c => c.toUpperCase());
}
const TITLES = [
  ['Living Legend of the Lavatory', r => r.tally.monsters], ['Half-Hour Hero', r => r.t >= 1800],
  ['Speedrunner, Wrong Direction', r => !r.won && r.t < 45], ['Professional Snoop', r => r.tally.secret], ['Untouchable Cheeks', r => r.won && r.tally.hits < 40],
  ['Employee of the Month', r => r.tally.jobs >= 4], ['Throne Potato', r => r.t > 150 && r.p.walkedAll < r.t * 45], ['Gas Giant', r => r.tally.dash > r.t / 3.6 && r.t > 60], ['Did Not Read the Terms', r => r.deals.length >= 5],
  ['Ate Off the Floor', r => r.tally.food >= 120], ['Drama Queen', r => r.tally.supers >= 12], ['Vandal', r => r.tally.props >= 10], ['Public Health Hazard', r => r.kills >= 8000], ['Filthy Rich', r => r.coins >= 700],
  ['High Roller', r => r.tally.points >= 3], ['Extreme Pooponder', r => r.tally.pooponds >= 15], ['Pruney', r => r.tally.water >= 90],
  ['Walking Medical Leaflet', r => r.tally.ails >= 22], ['Flushed With Success', r => r.won], ['Exterminator', r => r.kills >= 2500], ['Punching Bag', r => r.tally.hits >= 45], ['Boss Material', r => r.bossKills >= 2],
  ['Early Riser', r => r.t < 150], ['So Close, So Smelly', r => r.t > 560], ['Middle of the Bowl', () => true],
];
export const titleFor = r => TITLES.find(([, ok]) => ok(r))[0];
