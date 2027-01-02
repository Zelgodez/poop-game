# poop-game

[View the latest Return Fire 3D source branch](https://github.com/Zelgodez/poop-game/tree/return-fire)

This branch preserves the original mobile game. Run `python3 -m http.server 8000 --directory dist` and open http://localhost:8000/.

# BUTT SIMULATOR: Porcelain Pilot

A self-contained browser physics comedy game. The original stretch toy remains at `/lab.html`; `/` is the campaign and sandbox.

## Run
Serve `dist/` with an HTTP static server. No build step, package install, account, or remote game service is required. Google Fonts are optional; local fallback fonts work if unavailable.

## Butt Survivors
The main game mode is a roguelike horde survival run, opened from the sandbox with "Play Butt Survivors". The sandbox is saved and frozen while you play. It replaces the twelve trials and the duel in the menu; their code is still in `pilot.js`.

- 42 butts, 33 weapons that each evolve, 33 items, 50 deals with a benefit and a drawback, 22 timed buffs, 18 timed debuffs, 14 weapon combos, 10 bathroom events, 105 enemies, 4 elite types, 80 bosses, 17 secret bosses, 17 monsters at 30:00, 11 endless upgrades, 8 overtime events, 17 stages, 191 goals, 6 difficulty settings (stink levels) and 28 permanent upgrades.
- Every butt moves its own way (`STYLES` in `run-data.mjs`, rules in `Run.travel`, animation in `pose()`).
- Starting a run opens on the stage's title card (`run-splash.mjs`): the painted stage with your butt in it, the shadow of its last boss, the name, the difficulty and the dangers. A tap or a key skips it.
- New enemies and bosses get a splash screen the moment they first appear in a run; it can be skipped, or turned off from the pause screen.
- Every butt has a super that opens at level 6 and charges with time and kills (E, the button, or B or X on a gamepad). Each stage has its own object to run into, its own secret boss, and its own music with calm, crowd, boss, secret and low-health layers that cross over on the bar.
- Boss rivalries at 9:00 on nine stages, six side jobs, a daily run (same butt, stage and twist for everyone that day), a ten-boss rush, 727 things to wear together (one from each of nine groups plus extras; `run-looks.mjs` holds what clashes and how things make room, `run-fitting.mjs` draws the big preview, its twirl and the dice), and endings that depend on what got you.
- **Commodus** is the second casino stage and keeps its own hours: eight bosses, a win at 29:00 and a monster at 40:00. A slot machine spins for the whole room every 20 seconds, and says what it did in a card under the reels: two or three alike pay out, and a miss sets off a payline, a band across the room to step out of. Two sevens, or three misses in a row, give a free roulette wheel; more can be bought with the coins of the run (F, the wheel button, or Y on a gamepad). Vinny "The Horn" drops by, plays a machine of his own, and sometimes hands you a gift. Rules in `run-commodus.mjs`, scenery in `run-temple.mjs`, enemies in `run-cast5.mjs`, bosses in `run-bodies7.mjs`. The daily run never picks it, because of its length.
- `run-powers.mjs` holds supers, objects, jobs, rivals and the rush; `run-lore.mjs` the words and lists; `run-extras.mjs` their drawings; `run-music.mjs` the tunes; `run-sounds.mjs` the effects.
- Bosses grow with the clock (2x a normal enemy at 3:00, close to 4x at 15:00, smaller on phones), make an entrance, go through four phases (at 70%, 40% and 15%) and have their own death. On cleared stages some arrive as rare variants. `run-boss.mjs` holds the rules, `run-rig.mjs` and `run-faces.mjs` move and draw them, and `run-dossier.mjs` says who does what: jokes, sounds, tricks, challenges and drops.
- Every boss owns five things to wear (secret bosses and monsters three) and a glow for the complete set. `run-drops.mjs` holds the odds and the bounty, `run-gear.mjs` the shapes, and the Crapendium shows it all: `run-crappages.mjs` (words), `run-crapscreen.mjs` (picture and buttons) and `run-bossfile.mjs` (what it knows, including how to dodge each attack, read from the attack itself).
- Bosses beaten in a run return as small, weaker versions, one at a time, about 45 seconds after the last one fell. Their health grows from 28% of the original to half between 15:00 and 30:00.
- Every butt has a Home Turf: one to four stages where it gets an advantage of its own, and every stage is home to at least two. A butt can also be Resistant or Vulnerable to a hazard. The Stages and Butts tabs show all three, `run-homes.mjs` holds the rules, and none of it is needed to win. Diamond Derriere cannot be bought: it takes Gold on ten stages, Commodus among them.
- Each stage has its own enemies, five bosses (3:00, 6:00, 9:00, 12:00 and 15:00, nobody twice on a stage) and hazards (steam, mud, grease, geysers, wind, ice, darkness, lava, water, spilled milk, falling dice). Floors work on enemies too: they slide on ice, milk and grease, wade in mud, syrup and water, and burn in lava. Some butts shrug things off (`proof` in `run-data.mjs`). After 15:00 the bosses that return are the stage's own. Three are open; surviving 5:00 opens the next, or the ones that name it in `after`.
- No emoji: every icon is drawn in code in `run-art.mjs` (short path strings; the format is described at the top). More characters are in `run-cast.mjs`; everything drawn for the Craps Table, Public Stool, the Gross-ery Store and the World Wide Wipe is in `run-cast2.mjs`; the later enemies, the monsters and their outfits are in `run-cast3.mjs`, and what each enemy throws is in `run-bolts.mjs`.
- Those four stages also have a house rule (`run-rules.mjs`): the table rolls real craps (come-out, point, seven out), the pool has an adult swim whistle and puts you in a floaty, and dead enemies at the store drop Pooponds, each good for one offer, and the World Wide Wipe loses its connection (and pixelates you).
- Move with WASD, arrows, touch drag or left stick; dash with Space, the button or A. Weapons fire themselves. Win by beating the 15:00 boss, then stop or go endless: a full build gets small upgrades that never run out, something odd happens every three minutes, and at 30:00 the stage's own monster arrives in three phases (if you are busy with a boss, it eats that boss first and you keep the reward). All of that is in `run-monsters.mjs`.
- Making a new stage: `docs/NEW_STAGE.md` has a brief to fill in, every part that is needed and where it goes. Every boss is listed in `docs/BOSSES.md`.
- The Stages page is `run-stages.mjs`: six pictures at a time, then a page for each stage with its dangers, medals, loot and bosses. What you play there (standard, daily run, boss rush, endless without a finish line, or sandbox) is picked on the setup page (`run-setup.mjs`). Nothing in the menus scrolls inside something else: wide screens show everything at once and long lists turn pages. `run-scenes.mjs` paints each stage as a small living picture with its enemies, rare visitors and your own butt in what it is wearing. `run-ambience.mjs` is the sound of each. `run-mastery.mjs` holds the words, difficulties and hazards, the five medals (bronze and silver for lasting a third and two thirds of the way, gold for the final boss, diamond for the monster, and the Porcelain Crown for every mastery objective), and what is saved about them.
- For testing, the sandbox mode has "Unlock all stages", "Take no damage", and a jump to just before the monster with a finished build. Its runs save nothing.
- **How the game should look:** `docs/DESIGN.md` has the rules, the parts and the reasons, with pictures of every screen. `docs/MENU_PROGRESS.md` says what each page can do. Every page is a small module (`run-home`, `run-setup`, `run-butts`, `run-wardrobe`, `run-stages`, `run-program` for upgrades, `run-trophies` for goals, `run-career` for statistics, `run-crapscreen`, `run-dumpscreen`, `run-manual` for the guide, `run-plan` for the build planner), `run-rooms.mjs` paints the room behind each, and `run-shell.mjs` holds the line at the top with the way back, the name and your coins. `run-practice.mjs` is the practice room and the small live previews. Nothing in there is saved.
- Statistics are kept in `run-stats.mjs`. Every hit carries a source (a weapon's id or one of `SOURCES`), and each finished run is added to a record per butt in the save. Goals are in `run-goals.mjs`; lifetime ones read that same record.
- `run-data.mjs` holds all content, `run-sim.mjs` the rules (no DOM), `run-view.mjs` the drawing, `run.mjs` the screens and input.
- Coins, unlocks and records are stored in the browser under `butt-survivors-v1`, through `platform.mjs`.

## Platforms
`platform.mjs` is the only file that knows where the game is running. In a browser it needs nothing. A store version (Steam, iPhone, Android) sets `globalThis.ButtHost` before the game loads, with `kind`, `load(key)`, `save(key, text)` and any extras; the game checks `can('name')` and calls `ask('name')`. Saves are counted, kept with a backup, and the copy saved most often wins, so cleared browser storage or a damaged file does not lose progress. The phone wrappers do not exist yet.

`options.mjs` holds the settings every version shares: sound effects and music (each with a switch and a volume), text size, screen shake, flashing, less movement, game speed, damage taken, automatic super, vibration and keys. Good and bad effects differ in shape as well as colour, nothing blinks more than three times a second, menus work with a keyboard or controller alone, and the game contacts no other company's servers. `tests/options.test.mjs` guards the last three where it can.

`desktop/` is the desktop version: a window around `dist/`, with saves as files. In that folder, `npm install`, then `npm start` to run it, `npx electron-builder --win --x64` (or `--linux`) to package it, and `node test.js` to test it (needs Playwright; give it a path to test a packaged app). Mac builds have to be made on a Mac: "Desktop builds" in the Actions tab on GitHub makes and tests both.

## Content
- (Not in the menu) Twelve selectable trials across sanitation lab, executive washroom, and orbital lavatory.
- Landing, target delivery, prop destruction, timed cleanup, noise masking, and combined objectives.
- Regular, hard, pellet, snake, diarrhea, cartoon red-streaked, corn, and rainbow stool.
- Directional exhaust and recoil; adjustable duration, power, and elasticity.
- Anchored/free-flight sandbox, locally saved mess, body materials and food modifiers.
- Grime: messy stool and falling poop dirty the body, adding drag, aim wobble and sideways pull. Four wipes per trial, unlimited in the sandbox (W key).
- Green gas clouds, impact splashes and cel-shaded cartoon body.
- Destructible props, tank bursts, slippery stains, connected snake segments, and persistent debris.
- Smooth slow-motion replay of the last eight seconds of action (`replay.mjs`; idle time is left out); incident photo export.
- (Not in the menu) Local hot-seat duel and medals; field records, keyboard/touch/mouse and gamepad bindings.
- Volume, anatomy, red-streaked stool, and camera-shake settings.

## Checks
`node tests/physics.test.mjs`
`node tests/game.test.mjs`
`node tests/run.test.mjs` (whole runs; in seven parts, `1/7` to `7/7`)
`node tests/content.test.mjs`
`node tests/returns.test.mjs` (add `1/2`, `2/2` to split it)
`node tests/bosses.test.mjs` (every boss through all four phases; add `0/2`, `1/2` to split it)
`node tests/fights.test.mjs` (every signature attack hits the careless and can be dodged; add `0/4` to `3/4`)
`node tests/drops.test.mjs`
`node tests/commodus.test.mjs`
`node tests/mastery.test.mjs`
`node tests/looks.test.mjs`
`node tests/extras.test.mjs`
`node tests/overtime.test.mjs` (add `0/4` to `3/4` to split it)

`docs/BOSSES.md` lists every boss, its attacks and what was checked.

`node tests/stats.test.mjs`
`node tests/guide.test.mjs`
`node tests/menus.test.mjs`
`node tests/crapendium.test.mjs`
`node tests/homes.test.mjs`
`node tests/secrets.test.mjs`
`node tests/platform.test.mjs`
`node tests/options.test.mjs`

The integration test runs the game logic against DOM/audio/renderer stubs. It checks all eight payload emissions, storage restoration and cleanup, anchored behavior, waiting for input, directional recoil, an actual first-trial landing trajectory, and all twelve completion predicates. Browser checks cover startup, controls, deposits, replay, and trial switching. Physical controller hardware and Steam Deck are not verified.

## Implementation and assets
Canvas 2D rendering with perspective room artwork, shaded deformable shapes, collision-based physics, and Web Audio synthesis. All game artwork and geometry are generated by the code; no third-party model packs or sound recordings are bundled. The legacy lab uses WebGL with a canvas fallback. This is a 2.5D browser game, not a native 3D engine project.

## Release boundary
This repository is the playable browser edition. It does not include Steamworks integration, an installer, Steam certification, online multiplayer, or a community level editor. A commercial Steam release requires separate packaging, store preparation, broader hardware testing, and balancing.
