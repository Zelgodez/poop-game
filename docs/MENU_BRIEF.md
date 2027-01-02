# Menu and progression brief

The brief as it was given. What has been built, and where, is in [MENU_PROGRESS.md](MENU_PROGRESS.md). The look described here was replaced in 0.11 to 0.15; [DESIGN.md](DESIGN.md) has the rules that count now.

The new **Stage Select is a massive improvement.** Seeing what your developer actually implemented, particularly the illustrated environments, mastery medals, mode selector and detailed right-hand panel, gives me a much better idea of where the rest of the game should go.

I'd now use Stage Select as the design standard for the entire menu system.

I've reviewed all 13 screenshots. There are some genuinely excellent features already implemented that deserve considerably better presentation.

# Overall assessment

| Screen | Visual design | Functionality* | Redesign priority |
|---|---:|---:|---|
| Butts | 6.5/10 | 8/10 | 🔴 Very high |
| Outfits | 7.5/10 | 8.5/10 | 🔴 Very high |
| Stages | 9/10 | 9.5/10 | 🟢 Minor refinements |
| Upgrades | 6/10 | 8/10 | 🔴 Very high |
| Goals | 6/10 | 8/10 | 🟠 High |
| Stats | 7/10 | 9/10 | 🟠 High |
| Crapendium overview | 7.5/10 | 9/10 | 🟠 High |
| Individual boss profiles | 8.5/10 | 9.5/10 | 🟡 Moderate |
| Guide | 5.5/10 | 8.5/10 | 🔴 Very high |

*Functionality scores reflect the features visible in your screenshots, rather than hands-on testing.*

The game is developing an impressive amount of depth. The interface needs to make that depth exciting and approachable.

---

# 1. BUTTS — Character Selection

**Current: 6.5/10 → Target: 9.5/10**

This should be one of the most important screens in the game. Players should develop an attachment to their favorite butt and become excited about unlocking others.

## What I'd change immediately

The current layout has several issues.

- The selected character occupies a comparatively small portion of an enormous cyan rectangle.
- The locked characters are excessively dark.
- All characters receive essentially identical presentation.
- There is substantial unused space below the character grid.
- It's difficult to understand playstyles without individually opening every character.
- The characters' unique movement mechanics are reduced to text.

## A. Character gallery

I'd adopt a similar structure to your new Stage Select.

**Desktop**

- Left 65% — Character collection.
- Right 35% — Selected character profile and interactive preview.

Use approximately five or six characters per row, depending on resolution.

Each character should have a customized background reflecting its identity.

| Character | Animated card background |
|---|---|
| Classic | Peach-colored radial rays |
| Wobbles | Floating gelatin bubbles |
| Buns of Granite | Cracking stone and falling dust |
| Hot Air | Passing clouds |
| Prickles | Desert sand and flowers |
| Brrr-tocks | Frost spreading along the edges |
| Ring of Fire | Animated flames and embers |
| Buttron 3000 | Electronic circuitry |
| Bootylicious Bullion | Falling gold coins |
| Rump Roast | Graveyard mist |
| Actual Peach | Flower petals and leaves |
| Bumble Bum | Honeycomb patterns |
| Royal Heinie | Purple velvet and golden embroidery |
| Uranus | Orbiting stars and planets |
| Holy Cow | Rolling farmland |
| Jack-o-Rear | Flickering candlelight |
| Glazed Donut | Falling sprinkles |
| Shark Tail | Moving ocean waves |
| Le Pew | Green vapor |
| Disco Inferno | Animated dance floor |
| Fat Ass | Collapsing floor tiles |

Keep these subtle. The fully animated version should activate on selection, hover or controller focus.

## B. Character playstyle classifications

Give every character a recognizable gameplay identity.

| Character | Primary classification |
|---|---|
| Classic | All-Rounder |
| Wobbles | Crowd Control |
| Buns of Granite | Tank |
| Hot Air | Speed |
| Prickles | Retaliation |
| Brrr-tocks | Control |
| Ring of Fire | Glass Cannon |
| Buttron 3000 | Turret |
| Bootylicious Bullion | Economy |
| Rump Roast | Survival |
| Actual Peach | Regeneration |
| Bumble Bum | Assassin |
| Royal Heinie | Support |
| Uranus | Gravity |
| Holy Cow | Juggernaut |
| Jack-o-Rear | Crowd Control |
| Glazed Donut | Projectile Specialist |
| Shark Tail | Lifesteal |
| Le Pew | Poison |
| Disco Inferno | Rhythm |
| Fat Ass | Heavyweight |

These classifications should also become filters.

**Suggested filters**

- All
- Owned
- Available to Buy
- Favorites
- Home Turf
- Unmastered
- Secret
- Playstyle

Add a **Random Butt** button with an option to restrict selection to owned characters.

## C. Make the selected character preview interactive

This is where I would invest heavily.

Imagine selecting Fat Ass and watching it sit there, breathe, jiggle, occasionally reach for a snack and crack the floor underneath itself.

Below the preview, add animation controls similar to your new Crapendium boss profiles.

| Control | Action |
|---|---|
| Idle | Character-specific idle animation |
| Move | Demonstrates movement mechanics |
| Dash | Shows dash behavior |
| Attack | Demonstrates starting weapon |
| Evolution | Demonstrates fully evolved weapon |
| Super | Plays the super ability |
| Defeat | Shows defeat animation |
| Victory | Shows victory celebration |

Include the player's actual equipped cosmetics.

### Try Before You Buy

Allow players to enter a small practice environment with locked characters.

- No progression.
- No coins earned.
- Practice against stationary and moving enemies.
- Ability to toggle fully upgraded weapons.
- Instantly recharge supers.

This would make investing coins in characters much more satisfying.

## D. Character information panel

For example:

### FAT ASS
*Built for comfort. Unfortunately, also built for impact.*

**HEAVYWEIGHT · Difficulty 2/5**

| Attribute | Rating |
|---|---|
| Health | 🟩🟩🟩🟩🟩 |
| Damage | 🟩🟩🟩⬜⬜ |
| Mobility | 🟩⬜⬜⬜⬜ |
| Defense | 🟩🟩🟩🟩🟩 |
| Utility | 🟩🟩🟩🟩⬜ |

These ratings would be illustrative summaries calculated consistently across characters. Exact modifiers should remain available.

**Advantages**

- +130 maximum health
- +4 armor
- +150% pickup range

**Disadvantages**

- 45% larger hitbox
- 50% slower dash recharge
- −10% damage

**Signature ability — Bottomless Appetite**

Food permanently increases your size during the run.

**Starting weapon**

Cheek Clap → Thunder Clap

**Super**

Belly Flop

**Home Turf**

Bathroom of the Damned — Half damage from lava.

**Personal records**

- Runs played
- Victories
- Best survival
- Total kills
- Favorite weapon
- Stages completed

Make every weapon, stage and status effect clickable.

## E. Character mastery

I'd introduce permanent individual character progression.

| Mastery | Requirement | Reward |
|---|---|---|
| Rookie | Complete first run | Character badge |
| Seasoned | 5,000 kills | Alternate color |
| Veteran | Win three stages | Exclusive accessory |
| Expert | Complete a signature challenge | Unique trail |
| Master | Win ten different stages | Animated character portrait |
| Legendary | Complete all applicable stages and challenges | Prestige appearance |

Every character should have exclusive mastery challenges.

Examples:

| Character | Challenge |
|---|---|
| Fat Ass | **All You Can Eat** — Consume 75 food pickups in one run. |
| Hot Air | **Full of It** — Dash 100 times without taking contact damage. |
| Bootylicious Bullion | **Liquid Assets** — Earn 5,000 coins in one run. |
| Rump Roast | **Second Opinion** — Win after reviving. |
| Buttron 3000 | **Working From Home** — Defeat a boss without moving during the encounter. |
| Glazed Donut | **Drift King** — Travel a specified distance while sliding. |
| Shark Tail | **Feeding Frenzy** — Recover 500 health through kills. |

I'd keep mastery rewards predominantly cosmetic so that experienced players don't become excessively powerful.

---

# 2. OUTFITS — The Dressing Room

**Current: 7.5/10 → Target: 9.5/10**

This has already improved substantially since the original version. I like that your developer implemented Surprise Me, Strip Down, Undo and Save Look.

The biggest remaining problem is the collection structure.

You currently have hundreds of cosmetics, and the interface still behaves like a relatively small inventory.

## A. Replace the enormous vertical inventory

Your second Outfits screenshot demonstrates the issue particularly well.

There is one mustache sitting in an enormous empty row, followed by a message that bosses have another 37 items.

I'd completely restructure this.

### Dedicated category navigation

| Category | Icon |
|---|---|
| All | Grid |
| Hats | 🎩 |
| Eyes | 🕶️ |
| Mouth | 👨 |
| Neck | 👔 |
| Cheeks | 🍑 |
| Belts & Bottoms | 🩳 |
| Back | 🎒 |
| Trails | ✨ |
| Glows | 🌟 |
| Complete Sets | 👑 |
| Saved Looks | ⭐ |

Use the game's actual slot definitions when implementing these categories.

Each category should show its collection progress, such as **Hats 21/84**.

## B. Persistent dressing room

Adopt the Stage Select layout again.

- Left — Category selector and inventory.
- Right — Large animated character model.

That character preview remains visible regardless of how far someone scrolls.

I'd add different preview environments:

- Dressing room.
- Bathroom mirror.
- Selected stage.
- Plain background.
- Dark background.
- Light background.

This is particularly important for trails, glowing cosmetics and color combinations.

### Preview controls

- Walk
- Run
- Dash
- Attack
- Super
- Zoom
- Hide equipment
- Show original appearance

A player should be able to see whether their expensive cosmetic actually looks good during gameplay.

## C. Equipment slots around the character

Display small equipment slots surrounding the preview character.

Each slot should show:

- Currently equipped item.
- Empty slot icon.
- Remove button.
- Lock button.
- Compatible alternatives.

Selecting the hat slot automatically opens Hats.

Locking the hat prevents Surprise Me from changing it.

**This would make randomized outfits considerably more enjoyable.**

## D. Introduce cosmetic rarity

I'd recommend a restrained rarity system.

| Rarity | Color | General source |
|---|---|---|
| Common | Gray | Basic shop items |
| Uncommon | Green | Standard unlocks |
| Rare | Blue | Boss rewards |
| Epic | Purple | Difficult challenges |
| Legendary | Gold | Signature boss rewards |
| Mythic | Animated multicolor | Exceptional accomplishments |

Use subtle borders, small badges and occasional particles.

Keep rarity cosmetic-only.

## E. Show the locked inventory

I would remove these large banners:

> Bosses still have 60 of these.

Instead, provide actual locked item cards.

For example:

### Janitor's Mop
🔒 **Locked · Rare**

- Equipment slot — Back
- Source — The Night Janitor
- Collection — 2/5
- Available stages — Four

**View Boss** · **Set Bounty**

This immediately connects customization with gameplay.

Allow players to preview locked cosmetics, while preserving silhouettes for undiscovered secret rewards.

## F. Improve saved looks

Currently, you have a single card called Look 1.

I'd make saved looks much more sophisticated.

- Custom names.
- Rename.
- Duplicate.
- Favorite.
- Replace.
- Delete with Undo.
- Character-specific presets.
- Apply to another compatible butt.
- Randomize unlocked slots.
- Generate an outfit card for sharing.

Suggested preset names:

- Corporate Misconduct
- The Italian Stallion
- Public Indecency
- Casino Royale Flush
- Licensed to Wipe
- The Turd Shift

**Remove the permanently visible red X on saved outfits.** It's too easy to accidentally delete something. Put deletion in a small management menu.

## G. Complete boss sets

This should become a major collection feature.

### THE NIGHT JANITOR COLLECTION

**2/5 collected**

| Item | Status |
|---|---|
| Night Shift Cap | ✅ Owned |
| Rubber Gloves | ✅ Owned |
| Utility Belt | 🔒 |
| Mop | 🔒 |
| Cleaning Trail | 🔒 |
| Janitor Glow | Complete the collection |

Include:

- Preview Full Set.
- Equip Compatible Items.
- Track Collection.
- View Boss.
- Set Bounty.

One thing to watch is that your current Janitor screenshot identifies both the gloves and belt as belonging to the same category. If those slots are mutually exclusive, the player cannot wear the full collection simultaneously.

I'd review cosmetic compatibility across all boss sets.

---

# 3. STAGES — Final refinements

**Current: 9/10 → Target: 9.7/10**

Your developer did an excellent job implementing the previous recommendations.

The illustrated environments make the world feel considerably larger.

I wouldn't recommend another major redesign here.

## Remaining improvements

### A. Improve difficulty symbols

The orange dots are somewhat ambiguous.

I'd consider tiny toilet-paper rolls, flames or plungers with a readable difficulty label.

| Rating | Label |
|---|---|
| 1 | Comfortable |
| 2 | Mild Discomfort |
| 3 | Trouble Brewing |
| 4 | Emergency |
| 5 | Catastrophic |

### B. Make the mastery medals more visible

Currently, the unearned medal silhouettes blend into the cards.

- Increase outline contrast.
- Show requirements on hover or tap.
- Display progress toward the next medal.
- Add an earned-medal animation.
- Make the Porcelain Crown particularly special.

### C. Add a selected-character compatibility indicator

For example, selecting Hot Air on Public Beach Toilet should display:

**⚠️ Unfavorable Conditions**

Wind pushes Hot Air twice as far.

Selecting Ring of Fire on Bathroom of the Damned should display:

**🏠 Home Turf Advantage**

Immune to lava and fire bursts.

Include a quick **Change Butt** button.

### D. Show run duration directly on each card

Particularly important now that Commodus has a different run length.

- Standard stage — 15 min.
- Commodus — 29 min.
- Endless — Unlimited.
- Boss Rush — 10 bosses.

### E. Additional polish

- Miniature boss appearances in stage preview scenery.
- Rare background interactions.
- Animated stage completion stamps.
- Small notification badges for new discoveries.
- Recently played filter.
- Recommended stage based on tracked goals and bounties.

---

# 4. UPGRADES — Permanent Progression

**Current: 6/10 → Target: 9.5/10**

This screen has enormous untapped potential.

Currently, it resembles a collection of settings buttons. Permanent upgrades should be one of the most rewarding parts of the entire experience.

I'd call the section:

# The Improvement Program
*Building a better behind.*

Keep **Upgrades** as the navigation label.

## A. Organize upgrades into categories

Your existing 16 upgrades can already be organized into meaningful groups.

| Category | Existing upgrades |
|---|---|
| ⚔️ Offense | Glute Day, Sharp Elbows, Personal Space |
| 🛡️ Defense | Thicker Skin, Lined Underwear, Emotional Armor |
| ❤️ Recovery | Aloe Subscription, Spare Underwear |
| 💨 Mobility | Emergency Sprint, Quick Exit |
| ⚙️ Efficiency | Regular Schedule, Static Cling |
| 💰 Economy | Lucky Seat, Night Classes, Tip Jar |
| 🎲 Flexibility | Indecision |

I'd give each category a distinct accent color and illustration.

## B. Redesigned upgrade cards

Each card should communicate current benefits, next benefits and investment required.

For example, assuming the existing damage bonus increases additively:

### 🏋️ GLUTE DAY
*Never skip cheek day.*

**Level 1/5**

| | Damage bonus |
|---|---:|
| Current | +6% |
| Next level | +12% |
| Maximum | +30% |

**Upgrade for 108 coins**

The actual purchase button should sit inside the card or its selected detail panel.

Currently, the small yellow circles require the user to infer how many levels exist and how many have been purchased.

Keep the circles as a visual progress indicator, but provide numerical levels as well.

## C. Add a permanent statistics summary

A right-hand panel should show the player's cumulative permanent bonuses.

### Your permanent bonuses

- Damage +6%
- Maximum health +20
- Armor +2
- Attack cooldown −9%
- Movement speed +12%
- Experience +15%
- Coins +24%
- Revives +1

Illustrative values.

When hovering over an upgrade, show the projected change immediately.

## D. Quality-of-life additions

- Buy one level.
- Buy maximum affordable levels.
- Pin upgrade.
- Filter affordable.
- Hide maxed upgrades.
- Sort by cost.
- Sort by remaining levels.
- Show total investment.
- Show total percentage completed.
- Refund upgrades.

I'd strongly recommend allowing **100% refunds** for permanent upgrades, at least initially.

Experimenting with different strategies encourages players to keep playing.

## E. New permanent upgrades

I'd introduce additional utility-focused upgrades.

| Upgrade | Effect |
|---|---|
| **Second Wind** | Longer invulnerability after taking damage |
| **Courtesy Flush** | Faster super recharge |
| **Emergency Reserve** | Additional starting health recovery pickup |
| **Bulk Purchase** | Additional shop reroll |
| **Personal Trainer** | Increased knockback strength |
| **Pooper Scooper** | Greater pickup attraction speed |
| **Frequent Flyer** | Longer dash distance |
| **Iron Stomach** | Reduced negative status duration |
| **Doctor's Orders** | Increased healing effectiveness |
| **Double Coupon** | Chance to receive additional coins from eligible rewards |
| **Extended Warranty** | Increased duration of temporary buffs |
| **Bathroom Pass** | Additional opportunity to skip an unwanted level-up selection |

Avoid escalating these until players become practically immortal.

## F. Prestige progression

With a player balance of 14,830 coins in your screenshot, I'd investigate whether the existing upgrade economy will eventually become trivial.

Once players maximize their upgrades, they need long-term coin sinks.

I'd introduce optional prestige rewards:

- Golden upgrade icons.
- Animated profile frames.
- Exclusive cosmetic collections.
- Alternate menu themes.
- Character color variations.
- Rare visual effects.
- Decorative trophies.

Preserve the ability for newer players to compete through skill.

---

# 5. GOALS — Achievements and Challenges

**Current: 6/10 → Target: 9.5/10**

You already have **144 goals**, which is impressive.

However, they are presented very similarly to a checklist. This should feel like a trophy room.

I'd rename the page heading:

# The Trophy Bowl
*An impressive record of questionable accomplishments.*

Retain Goals in the navigation.

## A. Achievement dashboard

Across the top:

| Completed | Remaining | Completion | Tracked |
|---:|---:|---:|---:|
| 47 | 97 | 32.6% | 3 |

Below that, display:

- Recently completed.
- Closest to completion.
- Currently tracked.
- Suggested next challenges.

## B. Categorize achievements visually

| Category | Example |
|---|---|
| Survival | Half an Hour on the Toilet |
| Combat | Ecosystem Collapse |
| Characters | Win with different butts |
| Weapons | Splatter Artist |
| Evolutions | Final Form |
| Bosses | Defeat every scheduled boss |
| Collection | Complete boss cosmetic sets |
| Economy | Earn cumulative coins |
| Mastery | Earn Porcelain Crowns |
| Challenges | Win without taking damage |
| Exploration | Discover hidden interactions |
| Secrets | Hidden achievements |

Each category should have its own illustrated emblem and progress bar.

## C. Individual achievement cards

### 🐍 HANDLER

*Some snakes belong in the toilet.*

Defeat 500 enemies with Snake Coil.

**419/500 — 83.8% complete**

**81 remaining**

Reward — 40 coins

**Track Goal** · **View Weapon**

When selecting View Weapon, open the relevant Guide entry showing which character starts with it and how to evolve it.

### Achievement rarity

| Classification | Example |
|---|---|
| Bronze | Survive five minutes |
| Silver | Reach level 60 |
| Gold | Win without reviving |
| Diamond | Defeat an overtime monster |
| Platinum | Master every standard stage |
| Secret | Discover an unusual interaction |

## D. Track up to three goals

This is one of my highest-priority recommendations across the entire game.

A player should be able to pin three goals and monitor them during a run.

Discreetly display progress through:

- Pause menu.
- Optional compact HUD.
- Milestone notifications.
- End-of-run results.

Example:

**Splatter Artist — 450/500**

At 500:

**ACHIEVEMENT UNLOCKED**

Splatter Artist  
+40 coins at run completion

Do not interrupt combat.

## E. Distinguish cumulative and single-run goals

Your existing goals include both.

Players should immediately understand whether progress persists.

- **Career** — Accumulates across all runs.
- **Single Run** — Must be completed within one attempt.
- **Stage** — Requires a particular location.
- **Character** — Requires a particular butt.
- **Secret** — Hidden conditions.

Single-run objectives should show the player's best previous attempt when viewing them from the menu.

## F. New humorous achievements

| Achievement | Requirement |
|---|---|
| **No One Will Know** | Defeat 500 enemies with Fart Cloud |
| **The Silent Majority** | Defeat 10,000 enemies with Silent But Deadly |
| **Wipeout** | Defeat a boss using a toilet-paper weapon |
| **A Clean Getaway** | Win without taking hazard damage |
| **Paid to Poop** | Earn 10,000 cumulative coins |
| **Just One More Spin** | Witness ten Commodus slot bonuses |
| **The Slot Gods Were Good** | Receive a jackpot intervention from Vinny |
| **Occupado** | Survive 60 minutes |
| **A Healthy Relationship** | Defeat The Night Janitor 25 times |
| **Lower Management** | Defeat Helen From HR using Corporate Ass, if added |
| **Out of Office** | Defeat every Executive Washroom boss |
| **Financial Irregularities** | Defeat The Auditor without losing coins to him |
| **A Throne of Your Own** | Earn a Porcelain Crown |
| **Everybody Poops** | Win with every eligible playable character |
| **The Final Wipe** | Complete all base-game achievements |

I'd establish an achievement completion system that handles future content gracefully. Players who earn completion before an expansion should retain their original recognition.

## G. Steam integration

I'd design the achievement system to support eventual platform achievements.

- Stable achievement identifiers.
- Individual achievement artwork.
- Offline completion tracking.
- Recognition of achievements earned before integration.
- Separate handling of hidden achievements.
- Prevention of accidental duplicate payouts.

---

# 6. STATS — Player Analytics

**Current: 7/10 → Target: 9/10**

This is already one of the more impressive sections.

You have more statistical depth than I expected, including individual weapons, enemies, damage sources and performance history.

The biggest improvement would be separating everything into a comprehensive dashboard with dedicated subsections.

## A. Subnavigation

| Tab | Contents |
|---|---|
| Overview | Career highlights |
| Run History | Individual completed runs |
| Butts | Character performance |
| Stages | Stage performance |
| Weapons | Weapon effectiveness |
| Enemies | Kill and damage breakdown |
| Bosses | Encounter statistics |
| Records | Personal bests |
| Economy | Coins earned and spent |

## B. Career overview

Your existing data would allow an attractive dashboard.

### Career

| Total kills | Best survival | Time played | Total runs |
|---:|---:|---:|---:|
| 41,826 | 25:12 | 1h 48m | 45 |

Keep the personality-driven categories.

- **Most played:** Classic
- **Highest total damage weapon:** Bidet Beam
- **Favorite victim:** Gorgon-zola
- **Your bully:** One-Armed Bandit
- **Most played stage:** Commodus

I'd rename Home Stage to Most Played Stage so players don't confuse it with Home Turf.

Make every one of those interactive.

Selecting One-Armed Bandit should show where it appears, how it attacks and how much damage it has dealt.

## C. Improve the run history chart

The graph in the screenshot has a readability problem because a single 25-minute run compresses all the short runs near the bottom.

I'd introduce:

- Last 10 runs.
- Last 30 runs.
- Last 100 runs.
- All-time history.
- Daily and weekly summaries.
- Average survival trend.
- Personal best line.
- Victory markers.
- An alternative view for short runs.
- Interactive points or columns.

Allow players to distinguish between:

- Defeated.
- Victory.
- Endless continuation.
- Voluntarily abandoned.
- Sandbox or practice.

This is especially important because the screenshot shows several extremely short attempts and a best survival of 25:12. Testing and abandoned runs could distort comparisons.

## D. Individual run report

Selecting a run should open a comprehensive recap.

### RUN #45 — COMMODUS

*Illustrative example*

| Statistic | Result |
|---|---:|
| Character | Fat Ass |
| Survival | 25:12 |
| Level reached | 84 |
| Kills | 20,161 |
| Bosses defeated | 7 |
| Damage dealt | 18.4M |
| Damage received | 2,150 |
| Healing received | 1,890 |
| Coins earned | 1,245 |
| Supers activated | 19 |

Then include:

- Complete weapon loadout.
- Item loadout.
- Individual weapon damage.
- Evolutions achieved.
- Boss encounter timeline.
- Goals completed.
- Cosmetics earned.
- Cause of death.
- Screenshot or shareable results card.

Buttons:

**Run It Back** · **View Build** · **Share Results**

## E. Weapon effectiveness

Total damage alone can be misleading. A weapon acquired early will usually have more opportunities to accumulate damage.

I'd track:

| Metric | Why it matters |
|---|---|
| Total damage | Overall contribution |
| Active damage per second | Effectiveness while equipped |
| Boss damage | Single-target performance |
| Regular enemy damage | Crowd-clearing performance |
| Total kills | Finishing ability |
| Average acquisition time | When players obtain it |
| Evolution frequency | How often it reaches full strength |
| Win rate when equipped | Association with successful runs |
| Average level reached | Investment level |

Track base and evolved weapons separately, with an optional combined view.

## F. Character comparison

Allow two characters to be compared side by side.

For example:

| Metric | Fat Ass | Classic |
|---|---:|---:|
| Total kills | 20,675 | 10,420 |
| Runs played | — | — |
| Average survival | — | — |
| Damage per minute | — | — |
| Victories | — | — |
| Mastery | — | — |

Use actual recorded values and display the number of runs behind each average.

## G. Add a genuinely ridiculous statistics section

The screenshot currently calls the additional metrics Everything Else.

I'd rename it:

### Questionable Statistics

- Estimated toilet paper consumed.
- Farts released.
- Total stool projectiles fired.
- Longest uninterrupted fart.
- Distance waddled.
- Floors contaminated.
- Toilets destroyed.
- Environmental damage caused.
- Most embarrassing death.
- Shortest recorded survival.
- Enemies killed while stationary.
- Total time spent airborne.
- Number of Vinny encounters.
- Slot jackpots witnessed.
- Times killed by your own poor decisions.

The serious statistics will appeal to players optimizing their runs. These are the statistics people will screenshot and send to their friends.

---

# 7. THE CRAPENDIUM — Boss Collection

**Current: 7.5/10 → Target: 9.5/10**

This has become an enormous feature.

Your screenshot now shows **114 collections and 502 collectible items.** Considering that scope, I think the Crapendium deserves to feel like a major component of the game.

## A. Collection dashboard

At the top:

### THE CRAPENDIUM
*Know your enemies. Steal their clothes.*

| Items collected | Collections completed | Active bounty |
|---:|---:|---|
| 26/502 | 0/114 | None |

Additional display options:

- Bosses encountered.
- Bosses defeated.
- Secrets discovered.
- Monsters defeated.
- Legendary items obtained.
- Secret challenges completed.

## B. Add proper filters and searching

- All Bosses
- Discovered
- Undiscovered
- Defeated
- Undefeated
- Incomplete Collections
- Almost Complete
- Secret Bosses
- Overtime Monsters
- Active Bounty
- Favorites

Search by:

- Boss name.
- Stage.
- Cosmetic.
- Status effect.
- Attack type.

The ability to search by cosmetic would be particularly valuable.

## C. Two different viewing modes

### Stage View

Preserve your existing arrangement by stage and encounter time.

This is useful when preparing for a run.

### Collection View

Show every unique boss exactly once.

Currently, bosses such as The Night Janitor and The Health Inspector are repeated across multiple stages. That makes sense in Stage View but creates unnecessary repetition when players are completing collections.

Allow sorting by:

- Alphabetical order.
- Collection completion.
- Threat level.
- Number defeated.
- Number of deaths suffered.
- Most recently encountered.
- Remaining cosmetics.

## D. Redesign individual boss cards

A boss card should contain:

- Large animated portrait.
- Small environment-specific background.
- Boss name.
- Encounter time when appropriate.
- Collection progress.
- Defeated indicator.
- Secret challenge badge.
- Active bounty indicator.

Suggested visual states:

| Status | Visual treatment |
|---|---|
| Undiscovered | Dark silhouette with question mark |
| Encountered | Full-color portrait, muted frame |
| Defeated | Silver checkmark |
| Nearly complete | Gold progress indicator |
| Collection complete | Gold frame |
| Fully mastered | Animated special frame |
| Active bounty | Red wanted-poster ribbon |

## E. Bounty board

Your existing bounty system is a fantastic idea, but it's buried inside individual boss profiles.

Make it prominent.

### CURRENT BOUNTY

**THE NIGHT JANITOR**

- Collection 2/5
- Guaranteed unowned drop while available
- +40 bonus coins
- Four eligible stages

**Find Stage** · **Change Bounty** · **Cancel**

Allow the game to recommend bounties based on collections closest to completion.

Selecting Find Stage should open Stage Select with eligible stages highlighted.

I'd also add a small bounty reminder before starting the run if the selected stage cannot contain the targeted boss.

---

# 8. INDIVIDUAL BOSS PROFILES

**Current: 8.5/10 → Target: 9.8/10**

This is one of my favorite things your developer has implemented.

The four-phase previews, animated attacks, personality descriptions and collection rewards are excellent.

The Night Janitor's biography is exactly the type of writing I'd continue using.

> Thirty-one years on nights. Has never once found the floor the way he left it. Keeps a list, and you are on it twice.

That's genuinely funny, concise and character-specific.

## A. Turn each profile into a boss dossier

I'd organize it into four internal tabs.

| Tab | Contents |
|---|---|
| Overview | Biography, threat level, personality and locations |
| Combat | Phases, attacks, weaknesses and demonstrations |
| Collection | Cosmetic rewards and bounty |
| History | Player records and secret challenge |

Keep the boss viewer visible when switching tabs on desktop.

## B. Upgrade the animation viewer

Currently, the buttons are:

- Waits
- Walks
- Arrives
- Gets hit
- Is stunned
- Gloats
- Falls

Keep those features, but introduce a more polished animation viewer.

### Animation controls

- Play and pause.
- Replay.
- Loop.
- Animation speed at 0.25×, 0.5×, 1× and 2×.
- Zoom.
- Fullscreen.
- Stage background toggle.
- Hide interface.
- Sound toggle.

Replace the numbered phase buttons with descriptive options.

| Phase | Name |
|---|---|
| 1 | Fresh |
| 2 | The Mop Snaps |
| 3 | Dual Plungers |
| 4 | Runaway Polisher |

**I noticed a specific inconsistency in your screenshot.** The last two phases are both titled Dual Plungers, although the fourth phase involves riding a floor polisher. I'd rename that final phase Runaway Polisher.

## C. Interactive attack demonstrations

This could be a standout feature.

When selecting Watch the Attack, open a miniature arena containing:

- The actual boss.
- A demonstration player.
- Attack warning indicators.
- Highlighted danger zones.
- Suggested escape routes.
- A replay button.

The player could watch automatically or take control and practice dodging.

No progression or rewards.

## D. Improve phase information

Your current four colored cards are a good foundation.

I'd add:

- An individual phase portrait.
- A visual health-range indicator.
- Signature attack icon.
- Weak point.
- Recommended counter.
- Environmental interaction.

For example:

### PHASE 2 — THE MOP SNAPS
**70%–40% health**

- **Signature attack:** Wring It Out
- **Danger:** Dirty water and hostile sponges.
- **Warning:** The Janitor raises his damaged mop.
- **Counter:** Move behind the sweeping arm.
- **Weak point:** Loose bucket.
- **Opportunity:** Destroy the bucket to interrupt an attack.

Put the bucket information inside the phase where it's relevant.

## E. Make cosmetic rewards more satisfying

Currently, the screenshot displays multiple rewards called Not Yet.

I'd preserve actual item names for discovered bosses.

For example:

- 🔒 Utility Belt
- 🔒 Janitor's Mop
- 🔒 Soapy Footprints

Clicking one previews it on the selected butt.

The collection completion reward should have its own highlighted card, visually separate from the five standard drops.

That prevents confusion when a player sees six items alongside a 2/5 collection bar.

## F. Add boss relationship statistics

| Statistic | Example |
|---|---:|
| Times encountered | 9 |
| Times defeated | 7 |
| Times killed you | 0 |
| Fastest victory | 44.4 seconds |
| Damage dealt | 2.4M |
| Damage received | 315 |
| Longest winning streak | 7 |
| Flawless victories | 2 |
| Collections | 2/5 |

Illustrative values where the screenshots do not provide them.

Then add a humorous automatic relationship label.

- **Your Nemesis** — Frequently defeats you.
- **Personal Punching Bag** — Rarely survives your encounters.
- **Unfinished Business** — Missing one cosmetic.
- **Old Friends** — Encountered 25 times.
- **Restraining Order** — Defeated 100 times.

---

# 9. GUIDE — The User Manual

**Current: 5.5/10 → Target: 9/10**

This is the screen I think needs the greatest organizational improvement.

The information is valuable. There is simply too much of it appearing at once.

Your screenshot shows:

| Content | Entries |
|---|---:|
| Weapons and evolutions | 20 |
| Items | 26 |
| Dubious deals | 50 |
| Combos | 14 |
| Bathroom events | 10 |
| Timed buffs | 22 |
| Timed debuffs | 18 |
| **Total** | **160** |

That's effectively an in-game encyclopedia.

## A. Give it a proper landing page

# The Survival Guide
*Required bathroom reading.*

Include a search bar and illustrated section cards.

| Section | Description |
|---|---|
| 🎮 Getting Started | Learn the basics in under a minute |
| 💩 Weapons | Explore attacks and evolutions |
| 🎒 Items | Learn passive effects |
| 🧬 Evolutions | Discover upgrade recipes |
| 🤝 Combos | Find powerful synergies |
| 😈 Dubious Deals | Understand risks and rewards |
| 🚽 Bathroom Events | Learn unusual encounters |
| 💪 Buffs | Temporary advantages |
| ☠️ Debuffs | Negative effects and counters |
| 🗺️ Stage Mechanics | Hazards and special rules |
| 👑 Boss Mechanics | Phases, bounties and weaknesses |
| 🎛️ Controls | Keyboard, controller and touch |

Show the number of entries and discoveries within each section.

## B. Replace the introductory paragraphs

The current opening contains a substantial amount of continuous text.

Break it into illustrated tutorial cards.

### 1. Move to survive
Weapons fire automatically. Your job is to dodge.

### 2. Collect gems
Defeated enemies drop experience. Collect it to level up.

### 3. Build your arsenal
Carry up to six weapons and six items.

### 4. Evolve your weapons
Reach weapon level eight, obtain the matching item and collect the next eligible gift.

### 5. Unleash your super
Reach level six and fill your super meter.

### 6. Defeat the final boss
Complete the stage and decide whether to continue into overtime.

Each card should have a small looping demonstration.

## C. Individual weapon profiles

For example:

### 💩 POOP LOB

*The original projectile.*

**Type:** Projectile  
**Targeting:** Nearest enemy  
**Starting character:** Classic

Display the actual underlying values:

- Base damage.
- Cooldown.
- Projectile count.
- Attack size.
- Knockback.
- Critical chance.
- Maximum level.
- Eligible modifiers.

### Weapon evolution

**Poop Lob + High-Fiber Diet → Log Jam**

Include an animated before-and-after demonstration.

### Level progression

| Level | Improvement |
|---|---|
| 1 | Base attack |
| 2 | Actual upgrade effect |
| 3 | Actual upgrade effect |
| 4 | Actual upgrade effect |
| 5 | Actual upgrade effect |
| 6 | Actual upgrade effect |
| 7 | Actual upgrade effect |
| 8 | Evolution eligible |

These values should come directly from the gameplay configuration.

Add a **Try Weapon** button that opens the practice environment.

## D. Build planner

This is one of the most valuable additional features I'd recommend for the entire game.

Allow players to plan a theoretical build using:

- One playable butt.
- One stage.
- Six weapons.
- Six passive items.
- Applicable permanent upgrades.

The planner should automatically identify:

- Eligible evolutions.
- Missing evolution requirements.
- Compatible combinations.
- Overlapping effects.
- Character advantages.
- Stage vulnerabilities.
- Unused slots.
- Maximum-level projections.

### Example planned build

| Weapon | Required item | Evolution |
|---|---|---|
| Poop Lob | High-Fiber Diet | Log Jam |
| Fart Cloud | Can of Beans | Silent But Deadly |
| Snake Coil | Probiotic Yogurt | Ouroborhoid |
| Cheek Clap | Extra Cheeks | Thunder Clap |
| Bidet Beam | Morning Coffee | Pressure Washer |
| Corn Mines | Gold-Leaf Burger | Popcorn Apocalypse |

Let players save and name builds.

During an actual run, planned weapons and items can show a small star when offered through normal random selections. Planning should never guarantee that the desired item appears.

## E. Dubious Deals

With 50 different deals, this deserves its own polished interface.

Each deal should display:

- Unique illustration.
- Benefit.
- Drawback.
- Duration.
- Stacking rules.
- Compatible characters.
- Potentially dangerous interactions.
- Personal acceptance count.

For example, presented as an illustrative new deal:

### DEAL WITH THE DEVIL
*The paperwork is surprisingly straightforward.*

🟢 +40% damage  
🔴 Lose 1 health per second

**Risk:** Extreme

**Potential synergy:** Regeneration and lifesteal.

Use an illustrated contract with a stamp and signature line.

## F. Dedicated status-effect encyclopedia

Players should be able to determine exactly why something is happening to their character.

Each effect should contain:

- Icon.
- Animated example.
- Name.
- Description.
- Duration.
- Mechanical effect.
- How to remove it.
- Enemies that cause it.
- Characters immune to it.
- Whether it stacks.

Allow players to access the explanation directly from the pause menu during a run.

## G. Important content consistency issue

Your Guide currently says:

> Bosses transform at half health and make a last stand near the end.

However, the Night Janitor's profile now shows four combat phases at 70%, 40% and 15%.

The Guide also says every boss owns five wearable items, while several secret bosses and monsters visibly have three-item collections.

I'd have the developer audit all Guide descriptions against the actual gameplay configuration.

**The Guide, Crapendium and character selection screens should pull their mechanical information from the same underlying data.** Otherwise, every gameplay update creates opportunities for contradictory instructions.

---

# 10. Global interface improvements

These should apply consistently across every screen.

## A. Unified design language

| Element | Recommended treatment |
|---|---|
| Background | Existing deep navy |
| Standard cards | Slightly lighter navy |
| Selected navigation | Yellow |
| Selected content cards | Illuminated gold outline |
| Primary gameplay action | Lime green |
| Secondary action | Purple |
| Destructive action | Coral red |
| Positive modifiers | Lime |
| Negative modifiers | Pink-red |
| Locked content | Desaturated with clear lock icon |
| Completed content | Gold badge |
| New content | Cyan notification indicator |

Avoid using full bright yellow backgrounds for every selected content card. A distinct border would allow the artwork to retain its identity.

## B. Universal run preparation bar

Currently, almost every screen contains a giant Start in Commodus button.

I would preserve the ability to start a run from anywhere, but improve that bottom bar.

It should contain:

| Selected butt | Stage | Mode | Actions |
|---|---|---|---|
| Character portrait and name | Stage thumbnail and name | Standard | START RUN |

Clicking each section opens the relevant selection screen.

Additionally display:

- Home Turf advantage.
- Vulnerability warning.
- Active bounty.
- Tracked goals.
- Selected outfit thumbnail.

On information-heavy screens like the Guide and Stats, allow this bar to collapse into a smaller version.

## C. Navigation notifications

Small badges should indicate meaningful new information.

- Butts — Newly unlocked characters.
- Outfits — New cosmetics.
- Stages — Newly unlocked stages.
- Goals — Newly completed achievements.
- Crapendium — New discoveries.
- Guide — Newly discovered evolutions.

Avoid a permanent notification simply because the player can afford something.

## D. Mobile-first navigation

Your desktop interface is becoming substantially more sophisticated. Mobile should receive equal attention.

I'd group the eight main sections into five primary mobile navigation destinations.

| Mobile navigation | Contents |
|---|---|
| Play | Butts, Stages, mode selection |
| Wardrobe | Outfits, sets, presets |
| Progress | Upgrades, Goals |
| Collection | Crapendium, Guide |
| Profile | Stats, records, settings |

Use bottom sheets for detailed information, horizontal category selectors and large touch targets.

Every feature should work without hovering.

Also support:

- Landscape and portrait.
- Controller navigation.
- Keyboard navigation.
- Increased text size.
- Reduced motion.
- Colorblind-friendly indicators.
- Safe areas around phone cameras and navigation bars.
- Remembering scroll position when returning from detail screens.

## E. Standardize sounds and animation

Small interactions will make the entire game feel more polished.

| Interaction | Suggested feedback |
|---|---|
| Select butt | Character-specific movement and sound |
| Select outfit | Fabric pop or accessory click |
| Buy upgrade | Coin cascade and filling progress indicator |
| Complete goal | Trophy bounce and short celebration |
| Unlock character | Character-specific entrance |
| Complete collection | Golden frame reveal |
| Set bounty | Wanted-poster stamp |
| Earn mastery | Medal presentation |
| Open Crapendium | Page-turn sound |
| Start run | Quick stage-specific transition |

Keep routine actions fast. Allow larger celebrations to be skipped.

---

# 11. My recommended development order

If I were directing the next major update, this is how I'd prioritize it.

| Priority | Feature | Importance |
|---:|---|---|
| 1 | Character selection overhaul | Critical |
| 2 | Outfit inventory and equipment system | Critical |
| 3 | Guide restructuring and mechanical consistency | Critical |
| 4 | Permanent upgrade presentation | Critical |
| 5 | Universal run preparation bar | Very high |
| 6 | Character and weapon practice mode | Very high |
| 7 | Character mastery | Very high |
| 8 | Crapendium filters and bounty board | Very high |
| 9 | Trophy room and goal tracking | Very high |
| 10 | Individual run reports | High |
| 11 | Interactive build planner | High |
| 12 | Advanced performance analytics | High |
| 13 | Enhanced boss animation viewer | High |
| 14 | Prestige progression | Medium |
| 15 | Shareable character and run cards | Medium |

Mobile compatibility should be tested throughout every implementation phase.

---

# 12. The most important thing I'd communicate to your developer

> Use the redesigned Stage Select as the visual quality benchmark for the remaining game menus. Preserve the established navy, yellow, cyan and green identity, typography, humor and illustrated character style.
>
> Every major section should have a deliberate visual identity appropriate to its purpose. Character selection should feel like choosing a fighter. Outfits should feel like a dressing room. Goals should feel like a trophy room. The Crapendium should feel like a collectible encyclopedia. Upgrades should feel like a rewarding progression system.
>
> Preserve existing gameplay functionality, progression, saved data, unlocks, cosmetics, achievements and statistics. Ensure that all numerical information and mechanical descriptions are sourced from the actual game configuration wherever possible.
>
> Design for mobile and desktop concurrently. Every feature should support touch, keyboard and controller interaction. Include responsive layouts, accessible text, reduced-motion support, consistent navigation, meaningful animation and appropriate sound feedback.
>
> Treat the recommendations for additional gameplay systems separately from visual improvements so that interface work does not unintentionally change existing balance or progression.

---

**My overall opinion:** Butt Survivors is transitioning from a funny novelty concept into a surprisingly substantial game. With 21 playable characters, 17 stages, 114 boss collections, 502 collectible items, 144 goals and 160 Guide entries visible across your materials, you've already accumulated a considerable amount of content.

The next opportunity is making players appreciate how much there is to discover.

I've covered every supplied screen here, including both Crapendium views and both portions of the statistics and Guide screens. Nothing needs to be deferred to another response. These are design recommendations based on your screenshots, and I haven't modified any game files.
