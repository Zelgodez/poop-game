# How to make a new stage

What goes into one stage of Butt Survivors, in the order it is easiest to make. The first half needs no code: anybody can fill in the brief. The second half says which file each part goes in.

This list was checked by adding a throwaway stage to a copy of the game, piece by piece, until every test passed and it played in a browser.

---

# Part 1: the idea

## What one stage is made of

| Part | How many | Notes |
|---|---|---|
| Name, icon, one-line description | 1 | The line on the stage card says what is dangerous here |
| Look | 1 set | Floor pattern, 2 floor colors, line color, accent color, 3 small decorations, 3 big pieces of scenery, optional painted signs |
| Hazard | 1 or 2 | Puddles, things bursting from the floor, wind, ice or darkness |
| House rule | 0 or 1 | One thing that happens on no other stage. Optional, but it is what people remember |
| Small bonuses and penalties | 1 to 3 | For example 15% more coins, but tougher enemies |
| Enemies | 11 | In order of appearance. Aim for 7 or more that are new |
| Bosses | 5 | At 3:00, 6:00, 9:00, 12:00 and 15:00. The last must be new; aim for all 5 |
| Rivals | 0 or 1 pair | Two bosses who hate each other arrive together at 9:00 |
| Secret boss | 1 | Appears when the player does something odd |
| 30:00 monster | 1 | The enormous one, for people who keep going |
| Stage object | 1 | Something to bump into that hurts the crowd |
| Music | 1 tune, 3 parts | Calm, chorus and boss |
| Drops | 5 per boss, 3 for the secret boss, 3 for the monster | Cosmetics only, never power. The full-set glow is extra and automatic |
| Stage picture | 1 | A small moving scene for the stage screen, with a toilet in it, plus a second or two of sound |
| Tagline, difficulty and hazard lines | 1, 1 to 5, 2 | Shown beside the picture. Hazards of 40 letters at most |
| Goal | 1 | "Win on this stage", with a joke name |

**All new, that is about 7 enemies, 5 bosses, 1 secret boss, 1 monster, 28 attacks and 31 things to wear.** Borrowing regulars makes it smaller. The smallest stage the tests accept has 1 new enemy, 1 new boss, 1 secret boss and 1 monster.

The bosses are by far the most work: each one is a moving drawing, four attacks, a death scene, a page of jokes and its drops.

## You do not need to make these

They work on every stage by themselves: weapons, items, deals, level-ups, coins, gems and food, elite and golden enemies, hordes, side jobs, bathroom events, beaten bosses coming back small, endless upgrades, overtime events, the daily run, boss rush, stats, and the low-health version of the music.

## The brief

Copy this and fill it in before anybody draws or codes.

```
STAGE NAME (a bathroom pun if possible):
Where are we, in one sentence?
What is the one joke everything comes back to?
Which stage opens it (survive 5:00 there)?

LOOK
  Floor (tile, checker, metal, plank, brick, grass, felt, circuit, pool, lino, sand, snow, or new):
  Colors: floor 1 / floor 2 / lines / accent
  3 decorations:
  3 big pieces of scenery (drawn in `dist/run-scenery.mjs`, taken from the stage's picture; nothing bumps into them):
  Signs painted on the floor (optional, about 4, short):

DANGER
  Hazard:
  How does the player see it coming? How do they get out of it?
  Does it affect enemies too? (it should)
  House rule (optional). What happens, how often, and what is good about it for the player?
  Bonus:                     Penalty:

ENEMIES (11, weakest first)
  time   name            new?   how it moves         what it does to you    one-line joke
  0:00
  0:36
  1:24
  2:18
  3:18
  4:18
  5:30
  6:48
  8:18
  10:00
  11:36

BOSSES
  time   name            new?   what is it?          quote on arrival
  3:00
  6:00
  9:00   (rivals? who, and why do they hate each other?)
  12:00
  15:00  (new, and the face of the stage)
  secret (what odd thing brings it out, and what is the hint?)
  30:00  (the monster)

FOR EACH NEW BOSS
  4 attacks, one per phase, each a joke about who they are:
  What comes loose in phase 2 and can be shot off?
  How does it go? (a small scene, not just an explosion)
  5 drops (the last one is always a trail):

STAGE OBJECT: what is it, and what happens when you bump into it?
MUSIC: 3 words for the mood, and a lead instrument
GOAL NAME for winning here:
```

## What makes a good one

- **One joke, many angles.** Enemies, bosses, signs and drops should all belong to the same place.
- **Every danger is announced.** Something appears on the floor first, stays where it was announced, and leaves a way out. Never rely on color alone.
- **Hazards hurt or slow both sides**, so a clever player can use them.
- **Mix the movement.** Of the 11 enemies, have a few walkers, a fast one, something that shoots, something that charges, and one odd one.
- **Bosses differ in how they fight**, not only in how they look. They do not all need to charge.
- **Bosses differ in shape and in how they move.** Two of them should never be mistaken for each other as a black silhouette.
- **Original only.** No real brands, characters, people or songs. Silly toilet comedy, never sexual. No emoji and no ad copy.

---

# Part 2: building it

All paths are in `dist/`. Pick a short id for everything, in small letters without spaces (`library`, `overduebook`). No two enemies, bosses, secret bosses or monsters may share one.

## Checklist

| # | Part | File | If you forget it |
|---|---|---|---|
| 1 | Stage entry | `run-data.mjs`, `STAGES` | No stage |
| 2 | Enemies | `run-data.mjs`, `ENEMIES` | A test tells you |
| 3 | **Enemy drawings** | `run-cast4.mjs`, `moreFoes4` | **No test notices. The game crashes when the enemy appears** |
| 4 | Enemy bios | `run-lore.mjs`, `BIOS` | A test tells you |
| 5 | What shooters and bosses throw | `run-bolts.mjs`, `THROWS` | A test tells you |
| 6 | Bosses | `run-data.mjs`, `BOSSES` | A test tells you |
| 7 | Boss bodies and deaths | `run-bodies*.mjs` | Crash when it appears |
| 8 | Boss attacks | `run-fights.mjs` | A test tells you |
| 9 | Boss files and drops | `run-dossier.mjs`, `F` | A test tells you |
| 10 | Fight guide | `run-guide.mjs`, `GUIDE` | A test tells you |
| 11 | Boss bios | `run-lore.mjs`, `BIOS` | A test tells you |
| 12 | Rivals (optional) | `run-lore.mjs`, `RIVALS` | Nothing |
| 13 | Secret boss | `run-lore.mjs`, `SECRETS` | A test tells you |
| 14 | 30:00 monster | `run-monsters.mjs`, `MONSTERS` | A test tells you |
| 15 | Stage object | `run-lore.mjs`, `run-powers.mjs`, `run-cast2.mjs`, `run-sounds.mjs` | A test for the first, second and fourth. **No test for its drawing** |
| 16 | Music | `run-music.mjs`, `TUNES` | A test tells you |
| 17 | Hazard or house rule, if new | see step 6 below | Partly tested |
| 18 | **Goal name** | `run-goals.mjs`, `STAGE_NAMES` | **No test notices. The goal is simply not there** |
| 19 | Joke for dying to a new hazard | `run-lore.mjs`, `CAUSES` | Nobody notices: a general line is used |
| 20 | Stage screen words | `run-mastery.mjs`, `PLACES` | A test tells you |
| 21 | Stage picture and its three walkers | `run-scenes.mjs`, `ROOMS` and `LOCALS` | The game does not start |
| 22 | Stage sound | `run-ambience.mjs`, `amb-<id>` | A test tells you |
| 23 | Counts and documents | `tests/`, `README.md`, `docs/BOSSES.md` | See step 10 |

## Traps

- **Add new enemies at the end of `ENEMIES`, not the top.** Some tests use the first one as a plain punching bag.
- **Colors need six digits** (`#aa5555`, not `#a55`). The game adds transparency to the end, and short ones crash the boss pages.
- **A stage without `after` opens after the one above it in the list.** Inserting one in the middle changes how the next one opens. Give the new stage an `after`, and put it below the stage it names.
- **You cannot borrow just any enemy.** Eight older stages must each keep four enemies found nowhere else. See "Enemies you can borrow".
- **A boss may be on four stages at most.** The Night Janitor and the Lord of the Flies are already there.
- **Nobody may appear twice on a stage**, rivals included. With rivals, the 9:00 boss in the stage entry is the first of the pair.
- **A secret boss must not appear by itself.** If its trigger is only "time passed", it can turn up on top of the 30:00 monster.
- **Every attack name in the whole game is different**, and so are the names of a boss's phases.

## Step 1: the stage entry

At the end of `STAGES` in `run-data.mjs`:

```js
{ id: 'library', after: 'diner', name: 'The Overdue Library', icon: 'note',
  text: 'Spilled ink is slippery for everybody.',          // shown on the stage card
  mods: { xp: .1, foeHp: .05 },                            // +10% experience, enemies 5% tougher
  patch: 'grease',                                         // the hazard, see step 6
  pattern: 'plank', floor: ['#aa9988', '#998877'], line: '#665544', accent: '#ffdd88',
  decor: ['note', 'paper', 'candle'],                      // icons from run-art.mjs, or 'foe:id'
  signs: ['SHHH', 'FICTION', 'RETURNS'],                   // optional
  foes: [ /* 11 enemy ids, in order of appearance */ ],
  bosses: [ /* 5 boss ids: 3:00, 6:00, 9:00, 12:00, 15:00 */ ] },
```

`mods` can be any stat from `STATS` at the top of the file. Stages now use `gold`, `xp`, `luck`, `hp`, `speed`, `crit`, `knock`, `chill`, `burn`, `cd`, `spawn`, `foeHp` and `foeSpeed`, mostly between .05 and .25.

**Longer stages.** A stage can keep its own hours, the way Commodus does: `slots` (one `{ at, hp, dmg, xp, late }` for each boss, as many as you like), `times` (minutes at which each of the 11 enemies starts) and `monsterAt` (seconds). Everything that shows or uses a time reads these. Leave them out for the usual 15 minutes. `rule: 'slots'` is the slot machine itself, in `run-commodus.mjs`.

A new floor pattern is a line in `floorTile` in `run-view.mjs`. It must repeat every 256 pixels without a visible seam.

A new icon goes in `run-art.mjs`; the format is explained at the top of that file.

## Step 2: enemies

At the **end** of `ENEMIES`:

```js
{ id: 'overduebook', name: 'Overdue Book', hp: 26, dmg: 8, speed: 60, r: 15, xp: 2, ai: 'shoot', color: '#aa5555', ail: 'dizzy' },
```

**How strong?** The range and the middle value on the first 16 stages, by place in the list:

| Place | Appears | Health | Damage | Speed | Experience |
|---|---|---|---|---|---|
| 1 | 0:00 | 8 to 34, middle 14 | 7 | 84 | 1 |
| 2 | 0:36 | 8 to 30, middle 13 | 6 | 98 | 1 |
| 3 | 1:24 | 8 to 30, middle 22 | 8 | 78 | 2 |
| 4 | 2:18 | 14 to 48, middle 32 | 9 | 70 | 3 |
| 5 | 3:18 | 14 to 74, middle 37 | 12 | 74 | 3 |
| 6 | 4:18 | 14 to 80, middle 44 | 11 | 64 | 4 |
| 7 | 5:30 | 24 to 120, middle 42 | 11 | 66 | 4 |
| 8 | 6:48 | 26 to 95, middle 65 | 13 | 66 | 5 |
| 9 | 8:18 | 24 to 170, middle 83 | 14 | 64 | 5 |
| 10 | 10:00 | 58 to 170, middle 130 | 15 | 58 | 6 |
| 11 | 11:36 | 120 to 260, middle 210 | 20 | 40 | 10 |

**How it moves** (`ai`):

| Value | What it does | Value | What it does |
|---|---|---|---|
| `chase` | Walks straight at you | `split` | Splits in two |
| `weave` | Weaves from side to side | `phase` | Turns invisible and untouchable |
| `slide` | Slides past and turns around | `blink` | Teleports next to you |
| `hop` | Jumps at you | `bomb` | Blows up next to you |
| `circle` | Circles around you | `heal` | Heals the others |
| `shoot` | Shoots from a distance | `nest` | Keeps spawning flies |
| `charge` | Lines up, then charges | | |

**What it does to you** (`ail`, optional): `clogged` `soaked` `chafed` `dizzy` `slippery` `cramps` `itchy` `shrunk` `butter` `blocked` `cold` `sticky` `smelly` `swollen` `broke` `spooked` `feverish` `reversed`. What each does is in `AILMENTS`.

Then, for each new enemy:

- **A drawing** in `run-cast4.mjs`, inside `moreFoes4`: `overduebook(c, f) { … }`. It fits a circle of about 50 around the middle; `f` is its color. Look at a neighbor for the helpers. If it has writing on it, add `words: true` to its entry so the letters are never mirrored.
- **A bio** in `BIOS` in `run-lore.mjs`: one joke, more than 15 letters.
- **What it throws**, if it shoots: `overduebook: 'paper'` in `THROWS` in `run-bolts.mjs`. The red outline is added for you and must stay: red means "this hurts".
- If it flies, add it to `FLYERS`. If it does not mind lava, to `FIREPROOF`. Both are in `run-data.mjs`.

**Enemies you can borrow:** `fly` `rat` `germ` `soap` `bathbomb` `tank` `towel` `blob` `nest` `burger` `mop` `sock` `sponge` `ghost` `fries` `glove` `roomba` `mask` `dumbbell` `gator` `flipflop` `brush` `alien` `cupcake` `mudling`. The ones that belong to a newer stage are allowed too, but they are part of what makes that stage special.

## Step 3: bosses

A boss is spread over seven places. Do one boss completely before starting the next.

**1. Its entry**, at the end of `BOSSES` in `run-data.mjs`:

```js
{ id: 'librarian', name: 'The Librarian', quote: 'You are forty years late.', speed: 58, r: 60, color: '#55aa44',
  tough: 1, hit: 1,                       // health and damage compared with others: now .7 to 1.6 and .9 to 1.2
  moves: ['aimed', 'ring', 'summon'],     // ordinary moves between its own attacks
  ail: 'dizzy', last: 'Shhh...' },
```

Health and damage come from the time slot, not from the boss: 1,500 health at 3:00, 4,800 at 6:00, 12,500 at 9:00, 23,000 at 12:00 and 40,000 at 15:00. Speeds now run from 40 to 84.

Ordinary moves: `charge` `ring` `aimed` `spiral` `summon` `wall` `mines` `blink` `pull` `stomp` `rain` `cross` `sweep` `sprinkler` `blow` `spills` `cage` `chase` `mop`. If it uses `rain`, say what falls: `rain: 'note'`.

**2. Its body**, in one of the `run-bodies*.mjs` files (`5` holds the secret bosses, `6` the monsters):

```js
librarian: { draw(c, f, p) { /* the body */ }, die(c, f, p, u, me) { /* its last scene, u from 0 to 1 */ } },
```

Build it from separate parts that move, not one picture that slides around. `p` says what it is doing: winding up, attacking, walking, hurt, gloating, which phase it is in, and whether its loose part is gone. It is explained at the top of `run-body.mjs`. It should visibly change in each of the four phases. Bosses may reach 75 sideways, 82 up and 66 down.

**3. Its attacks**, in `run-fights.mjs`: one per phase, plus a line it mutters and the part that comes loose in phase 2.

```js
librarian: { say: 'No running.', limb: ['note', 'Date Stamp'], m: [
  ['Late Notice', 'throw', f => { f.fans(0, 2, .9, { n: 5, look: 'paper' }); }],
  ['Card Catalog', 'sweep', f => { f.lanes(0, [-.4, 0, .4], { look: 'paper', wide: 28 }); }],
  ['SILENCE', 'slam', f => { f.wave(0, { look: 'paper' }); f.rain(1, { n: 6, look: 'note' }); }],
  ['Final Notice', 'throw', f => { f.lane(0, { look: 'paper' }); f.fans(1.2, 3, .8, { n: 5, look: 'paper' }); f.rest(4.4, 1.5); }]] },
```

Each is `[name, body movement, the attack, pause afterwards (optional)]`. The pieces to build with:

| To make | Use |
|---|---|
| Strips on the floor | `lane` `lanes` `rows` |
| A wall with a hole in it | `tide` |
| A ring with a gap | `wave` |
| Something sweeping around the boss | `arm` `beam` |
| A wedge | `cone` |
| Things falling on marked spots | `rain` |
| Things that roll or bounce | `roll` |
| Things that circle | `orbit` |
| Shots | `fan` `fans` `spiral` |
| The boss moving | `dash` `dashes` `hop` `blink` |
| The whole room except safe spots | `flood` |
| Pulling, pushing, eating | `pull` `push` `suck` |
| Company | `adds` `fakes` |
| Leaving something on the floor | `patch` |
| Shield, darkness, talking, a chance to hit it | `guard` `dark` `say` `rest` |

They are described in `run-fight.mjs`. What an attack is made of (`look`) is listed at the top of `run-hazards.mjs`.

The test plays every attack: it must hit somebody who stands still, a careful player must be able to dodge it completely, and it must last between 1 and 16 seconds.

**4. Its file**, in `F` in `run-dossier.mjs`: the jokes in the Crapendium, how it stands and dies, its voice, its trick and its drops. The top of the file explains each field.

```js
librarian: { sub: 'Shush Hour', intro: 'She has your fines written down. All of them.', job: 'Head of returns', weak: 'A quiet compliment',
  food: 'Bookmarks', cause: 'Dry reading', p2: 'The bun comes loose', p3: 'Closing time', idle: 'sway', end: 'poof', voice: 'bell',
  bits: 'paper note', trick: 'quake', act2: 'ring', last: 'nova', dare: 'fast', face: 'square',
  drops: ['round|Reading Glasses, Judging|#aa5555|#ffffff', 'tie|Bookmark Tie|#aa5555|#ffffff|note', 'patch|OVERDUE Stamp|#aa5555|#ffffff|note',
    'belt|Card Belt|#aa5555|#ffffff|note', 'trail|Loose Pages|#aa5555|#ffffff|paper|drift'] },
```

- `trick` (what it does to the room): `puddle` `clean` `corrupt` `swarm:enemy` `suck` `rally` `copies` `repo` `gust` `plates` `quake` `burner` `crumbs:enemy` `eat` `dark` `decoys`
- `act2` (what happens at 70% health): `puddles` `ring` `copies` `decoys` `adds:enemy,enemy`
- `voice`: `engine` `metal` `glass` `buzz` `beast` `choir` `chip` `whistle` `bass` `wet` `squeak` `drum` `brass` `wind` `bell` `ghost` `theremin`. It also decides who plays the tune in its fight
- `dare` (the challenge on it): `fast` `nohit` `nodash` `super` `rich`

**5. How the fight goes**, in `run-guide.mjs`: exactly five lines. One for each phase, saying what to look for and how to get out of the way, and one for its last scene.

**6. A bio** in `BIOS` in `run-lore.mjs`, and **7. what it throws** in `THROWS` in `run-bolts.mjs`.

**Rivals** (optional), in `RIVALS` in `run-lore.mjs`: `library: ['librarian', 'other', 'opening line', 'the reply', 'what the last one standing says']`.

## Step 4: the secret boss and the monster

The **secret boss** goes at the end of `SECRETS` in `run-lore.mjs`. It is like a boss entry, plus `stage`, `hint` (a riddle, shown in the Guide), `test` (what brings it out) and `bio` (more than 40 letters). Triggers in use: breaking 3 stage objects, carrying 150 coins, 12 clean dashes, eating 12 snacks, killing 150 rats, walking very far, standing still for 12 seconds, not being hit for 75 seconds, and things that only happen on that stage.

The **monster** goes at the end of `MONSTERS` in `run-monsters.mjs`: `moves` is three lists, one for each of the first three phases, `lines` is three sentences, and `rain` and `ail` are required. Besides ordinary moves it can use `beam` `flood` `quake` `stream` `slams` `rampage` `vacuum` `debris` `family`.

Both also need, like any boss: a body, four attacks, five guide lines, and what they throw. Different from ordinary bosses:

- Their file is **one line** in `G` in `run-dossier.mjs`, with fields split by `|`.
- They have **two drops** in `EXTRA` in the same file, the second being a trail, and **one hand-drawn outfit**: an entry in `OUTFITS` in `run-lore.mjs` plus a drawing in `outfits4` in `run-cast4.mjs`.
- The tests also want a simple still drawing in `moreFoes4` in `run-cast4.mjs`, written `id(c, f) {`. The body from `run-bodies*.mjs` replaces it in the game.

## Step 5: drops

Drops are cosmetics. They never make you stronger.

- **An ordinary boss needs 5**, covering at least 3 parts of the body. The rest of the odds and rewards are automatic.
- A drop is one line: `shape|name|color|color|icon`. A trail has a sixth part, how it moves: `drift` `drip` `steps` `swarm` `orbit` `rings` `rays` `glitch`.
- All shapes are listed in `SLOT_OF` in `run-dossier.mjs`, grouped by hats, eyes, face, neck, cheek, belts and bottoms, and back. Using those costs no drawing time. A new shape is drawn in `run-gear.mjs`.
- The first drop is what everybody gets the first time, so make it the most recognizable one. The last must be a `trail`.

Drops that change play, like Pooponds at the grocery store, are a house rule. See step 6.

## Step 6: the hazard and the house rule

**Use one we have.** Only the stage entry changes:

| In the stage entry | What it does |
|---|---|
| `patch: 'mud'` or `'syrup'` | Puddles that slow everybody |
| `patch: 'grease'` or `'milk'` | Puddles that are fast and slippery |
| `patch: 'water'` | You drift, enemies slow down |
| `patch: 'lava'` | Burns everybody |
| `erupt: 'steam'`, `'sludge'`, `'fire'`, `'spark'` | Marked circles, then a burst from below |
| `erupt: 'meteor'` or `'dice'` | Marked circles, then something falls |
| `wind: true` | Gusts push you, enemies and shots |
| `slip: true` | The whole floor is ice |
| `dark: true` | You only see what is close |

**A new puddle** needs a color and a name in `PATCHES`, its effect in `GROUND` and a word in `SHRUGS`, all in `run-data.mjs`. Bubbles or waves on it are drawn in `patch` in `run-view.mjs`.

**A new burst** needs an icon in `ERUPT` in `run-view.mjs`, its ailment next to `eruptClock` in `run-sim.mjs`, a word in `SHRUGS`, and a joke in `CAUSES` in `run-lore.mjs`.

**A house rule** is a function in `RULES` in `run-rules.mjs`, switched on with `rule: 'name'`. It also needs a sound in `SCORES` in `run-sounds.mjs`, a test in `tests/extras.test.mjs`, and a counter in `newTally` in `run-powers.mjs` if a goal, a title or the secret boss depends on it. The four we have: real craps rolls, the pool whistle, the lost connection, and Pooponds. A good one happens every 20 to 80 seconds, says what is going on in a few words, and gives the player something to gain.

Give the stage at least two Home Turf butts in `HOMES` (`run-homes.mjs`): something only that butt can do there, with a `why` of one short line. `tests/homes.test.mjs` fails with fewer than two. Then consider who should be Resistant (`proof` in `BUTTS`, half damage or none) and who Vulnerable (`WEAK` in `run-homes.mjs`). The stage panel and the Butts tab list all three by themselves.

## Step 7: the stage object

One thing to bump into, for example a book cart. It appears about every 40 seconds. Use the same new id in all four places:

1. Name and description: `PROPS` in `run-lore.mjs`, under the **stage** id: `library: { id: 'bookcart', name: 'Book cart', text: 'Tips over on the crowd.' }`
2. What it does: `USE` in `run-powers.mjs`: `bookcart(r, x, y, u) { ring(r, x, y, 240, u * 2.2, { k: 200 }); }`. The test wants it to really hurt a crowd.
3. Its drawing: `objects2` in `run-cast2.mjs`: `bookcart(c) { … }`
4. Its sound: `SCORES` in `run-sounds.mjs`

## Step 8: music

One entry in `TUNES` in `run-music.mjs`. Tunes are written as text, one character for each half beat: `1` to `7` are the notes of the scale, `8` and `9` go on above it, `a` to `g` are the octave below, `-` holds and `.` is silent.

```js
library: { bpm: 112, root: 50, scale: 'dorian', lead: 'reed', comp: 'pluck', bass: 'round', chords: [1, 4, 1, 5], chordsB: [4, 1, 2, 5], groove: 'tiptoe',
  A: '1.3.5---|4.2.1---|1.3.5.6.|5---2---',      // calm
  B: '8.6.5---|6.4.3---|5.3.4.2.|1---5---',      // the answer to it
  X: '1-1.3-1.|5-4.3---|1-1.6-5.|4-3.2---' },    // bosses
```

- Each part has exactly 4 bars, and every bar is as long as the first.
- `scale`: `major` `minor` `dorian` `lydian` `mixo` `harm` `phryg`
- `lead`: `clarinet` `glass` `vibes` `brass` `twang` `organ` `reed` `steel` `chip` `box` `fuzz` `theremin`
- `comp`: `pluck` `epiano` `clav` `organ` `piano` `uke` `dub` `arp` `choir` `chug`
- `bass`: `round` `tuba` `slap` `sub` `fuzzbass`
- `groove`: `shuffle` `tiptoe` `bossa` `funk` `ska` `swing` `dub` `calypso` `waltz` `pop` `float` `metal`

The crowd version, the boss bands, the secret boss theme and the low-health version are made from this automatically. Write your own melody. Then listen to it for a few minutes, because players will.

The stage also gets a record in the Audio Dump by itself. Two lines finish it, and the game refuses to start without them: a title in `TITLES` (`run-dump.mjs`) and a sleeve in `LOOK` (`run-sleeves.mjs`): background, second color, title color, and one of the layouts in `WINDOW`. No two sleeves share the same colors and layout. The rules for collecting are the same everywhere, see `AUDIO_DUMP.md`.

## Step 9: the stage screen

- `PLACES` in `run-mastery.mjs`: `{ line: 'Health inspection pending since 1987.', hard: 3, perils: [['foe:fries', 'Slippery grease puddles'], ...] }`. The icon comes first. Medals, objectives and the cosmetics count are worked out from the rest. A butt with a `proof` against this floor gets its Home Turf by itself.
- `ROOMS` in `run-scenes.mjs`: the world is 480 by 270 and the floor starts at 184. `back(g)` is painted once and kept: put everything that stands still there. `live(c, t, o)` runs every frame: a few moving things, each in its own rhythm. `front(c, t, o)` is optional, for snow or embers in front of everybody. Use `t` and never a random number, or it flickers. Keep the main things between x 60 and 420, because cards crop the sides.
- `LOCALS` in the same file: three enemies that walk through it.
- `amb-<id>` in `run-ambience.mjs`: under 2.6 seconds, quiet.

## Step 10: finish and check

**Numbers and documents**

- `STAGE_NAMES` in `run-goals.mjs`: the joke name for winning here
- `tests/fights.test.mjs`: the total number of bosses (now 114), also in its first comment
- `tests/stats.test.mjs`: `% 16`, so the new stage is included
- `README.md`: the counts of enemies, bosses, stages and goals
- `docs/BOSSES.md`: a table for the new stage and the counts at the top

**Run every test** (none need installing anything). `fights`, `bosses`, `overtime`, `returns` and `run` can be split into parts and run side by side:

```
for t in tests/*.test.mjs; do node $t || echo "FAILED $t"; done
node tests/fights.test.mjs 0/4        # parts 0/4 to 3/4; bosses and overtime work the same way
node tests/run.test.mjs 1/4           # parts 1/4 to 4/4; returns works the same way
```

**Then play it.** The tests cannot see. `python3 -m http.server 8000 --directory dist`, open http://localhost:8000/, pick Sandbox on the Stages tab and press "Unlock all stages", and check:

- [ ] Every new enemy appears and is drawn, and none looks like another
- [ ] Every new boss: arriving, all four phases, losing its loose part, and its last scene
- [ ] The rivals at 9:00, the secret boss, and the monster ("Jump to 30:00" in Sandbox)
- [ ] The hazard can be seen in time, on this floor's colors, with several enemies on top of it
- [ ] The stage object, and whether you notice it
- [ ] The stage card and its picture (also with less movement), the Guide, and the Crapendium page of each boss
- [ ] Each new drop, worn in the wardrobe
- [ ] On a phone-sized screen, upright and sideways
- [ ] With "Less movement" on and "Flashing effects" off. Nothing may flash more than three times a second
- [ ] With sound on: the music, the object, each boss voice
- [ ] No errors in the browser console
- [ ] A whole normal run to 15:00, by a person. Whether it is fun and fair is the one thing nothing else can tell

**Release**

- Raise the `?v=` numbers of the files you changed, in `index.html` and `pilot.js`, or people keep seeing the old version
- Raise the version in `desktop/package.json` and `desktop/package-lock.json`

## A sensible order

1. Fill in the brief and agree on it.
2. The stage entry with borrowed enemies and bosses, the object, the music and the hazard. Play it: is the place itself fun?
3. The new enemies.
4. The 15:00 boss, then the others one at a time.
5. The secret boss and the monster.
6. Drops, bios, goal and the stage screen.
7. The full check above.

The tests complain until step 5 is done, because every stage must have a secret boss and a monster. That is normal while you are building; do not put it on `main` before they pass.
