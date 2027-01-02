# Menu progress
What the [menu brief](MENU_BRIEF.md) asked for, and where each part is. `[x]` built and looked at in a browser, `[ ]` still to do. This is about what each page can do. Tabs, the run bar, colors and layout changed in 0.11 to 0.15: [DESIGN.md](DESIGN.md) has the look.

Shared pieces: `run-shell.mjs` (tabs, badges, run bar, phone navigation), `run-parts.mjs` (the page layout, bars, links), `run-save.mjs` (new save fields), `run-ledger.mjs` (counting during a run), `run-practice.mjs` (practice room and live previews).

## 1. Butts (`run-butts.mjs`, `run-cards.mjs`, `run-show.mjs`, `run-classes.mjs`)
- [x] A. Gallery and profile side by side, five or six in a row, a moving background for each of the 42 butts, fully alive when picked, hovered or focused
- [x] B. Playstyle classes, all filters, Random Butt with owned only
- [x] C. Idle, Move, Dash, Attack, Evolution, Super, Defeat, Victory, with the outfit you wear
- [x] C. Try before you buy: practice room, still and moving enemies, weapon and evolution switch, instant super, nothing saved
- [x] D. Class, difficulty, ratings worked out from the real numbers, advantages, disadvantages, signature movement, weapon and evolution, super, Home Turf, records, everything clickable
- [x] E. Mastery: six ranks, 42 signature challenges, second and prestige colors, veteran sash, own trail, moving gold frame
- [x] Entrance when a butt is unlocked, medal when a rank is earned, a card to share

## 2. Outfits (`run-wardrobe.mjs`)
- [x] A. Categories with icons and progress, sets and looks
- [x] B. Mirror that stays in view, six backgrounds, Stand, Walk, Run, Dash, Attack, Super, Zoom, Hide outfit
- [x] C. A hook per slot: what hangs there, take off, lock for the dice, pick another
- [x] D. Rarity from Common to Mythic, looks only
- [x] E. Locked things shown with source, collection, stages, View boss, Set bounty, try on; secrets stay dark
- [x] F. Looks: names, suggestions, duplicate, favorite, replace, delete with undo, one for each butt, dice with locks
- [x] F. Outfit card for sharing
- [x] G. Boss sets: preview, wear what fits, track, view boss, bounty. Gloves, tails and noses now go with everything

## 3. Stages (`run-stages.mjs`, `run-mastery.mjs`, `run-scenes.mjs`)
- [x] A. Five flames and a word: Comfortable, Mild Discomfort, Trouble Brewing, Emergency, Catastrophic
- [x] B. Brighter outlines for medals you do not have, what each one needs, progress to the next one, a shine and a celebration when earned, a larger glowing Porcelain Crown
- [x] C. Home Turf Advantage or Unfavorable Conditions for the butt you picked, with Change Butt
- [x] D. How long a run is on every card, in every mode
- [x] E. Bosses and other visitors wandering through the picture, completion stamps, badges for new discoveries, Recently Played, Recommended from your bounty and tracked goals

## 4. Upgrades (`run-program.mjs`)
- [x] A. The Improvement Program: seven departments with their own color and picture
- [x] B. Cards with now, next and maximum, level in numbers and dots, price in the button
- [x] C. Your permanent bonuses, with a preview of what an upgrade would change
- [x] D. Buy one, buy all you can afford, pin, affordable, hide finished, sort by cost or levels left, total spent and done, full refunds
- [x] E. The twelve new upgrades
- [x] F. The Executive Suite: golden icons, moving frames, outfits, menu colors, butt colors, effects and trophies. Looks only

## 5. Goals (`run-goals.mjs`, `run-trophies.mjs`)
- [x] A. The Trophy Bowl: done, left, percentage, tracked, recent, closest, suggestions
- [x] B. Twelve categories with an emblem and a bar
- [x] C. Cards with a joke, progress, what is left, reward, Track Goal and a link to what it is about; bronze to platinum and secret
- [x] D. Three tracked goals in the pause menu, in a small list during a run (can be turned off), as messages and in the results
- [x] E. Career, Single Run, Stage, Character, Secret, with your best try
- [x] F. All fifteen new goals. The Final Wipe only asks for goals that exist today, so later ones cannot take it back
- [x] G. Fixed ids, saved offline, paid once. The connection to Steam itself comes with the Steam release

## 6. Stats (`run-career.mjs`, `run-report.mjs`, `run-after.mjs`)
- [x] A. Nine pages
- [x] B. Overview with links everywhere, Most Played Stage
- [x] C. Last 10, 30, 100, all, by day, by week, average, personal best, wins, a view for short runs, runs you gave up apart, sandbox and practice never counted, also as a table
- [x] D. A report for each of the last 30 runs, with Run It Back, View Build and Share
- [x] E. Damage per second while carried, bosses and crowds apart, when you get it, how often it evolves, wins, level; base and evolved apart or together
- [x] F. Two butts side by side, with the number of runs behind every average
- [x] G. Questionable Statistics

## 7. Crapendium (`run-crapscreen.mjs`, `run-crappages.mjs`, `run-bossfile.mjs`)
- [x] A. Title, line and all nine numbers
- [x] B. Eleven filters; search by boss, stage, clothes, effect and attack
- [x] C. Stage View and Collection View, seven ways to sort
- [x] D. Moving portrait on a picture of the stage, time, progress, defeated and challenge badges, all seven looks from silhouette to moving gold frame, wanted ribbon
- [x] E. Bounty board with recommendations, Find Stage, Change Bounty, Cancel, and a reminder on the stage and in the run bar when the boss is not there

## 8. Boss files (same files)
- [x] A. Overview, Combat, Collection, History; the picture stays in view on a computer
- [x] B. Play, pause, replay, loop, four speeds, zoom, full screen, stage on or off, hide buttons, sound; phases by name. No boss has two phases with the same name any more (the Janitor's last one is Runaway Polisher)
- [x] C. Attacks with marked danger and an arrow for the way out, replay, watch or take control
- [x] D. Each phase with its portrait, health range, signature attack, danger, warning, counter, weak point, what it leaves on the floor, and when to hit back. Worked out from the attack itself
- [x] E. Real names with a lock, try on, the reward for the whole collection on its own card
- [x] F. Every number asked for, and what you two are to each other

## 9. Guide (`run-manual.mjs`, `run-facts.mjs`, `run-plan.mjs`)
- [x] A. Landing page with search, a card per chapter and what you have found
- [x] B. Six short lessons with moving pictures
- [x] C. A page per weapon with measured numbers, every level, before and after, Try Weapon
- [x] D. Build planner: gaps, evolutions, combos, overlaps, stage and butt, projections, saved plans, a star on planned offers. It never changes what is offered
- [x] E. Deals as contracts with risk, stacking, who they suit and how often you signed
- [x] F. Every effect: length, what it does, the cure, who causes it, who shrugs it off; explained in the pause menu too
- [x] G. Bosses, Crapendium and Guide read the same data; the wrong lines are gone

## 10. Everywhere (`run-shell.mjs`, `run-cheer.mjs`, `run-share.mjs`)
- [x] A. Gold outline for what is picked, lime to play, purple second, coral to delete, cyan for new
- [x] B. Run bar with butt, outfit, stage, mode, Home Turf, warnings, bounty and tracked goals; small on reading pages
- [x] C. Badges for new things only, never for things you can afford
- [x] D. Five places on a phone, sheets from below, both ways up, keyboard, controller, text size, less movement, shapes besides color, safe edges, scroll position kept
- [x] E. Sounds and small animations for every row of the table; the big ones can be skipped
