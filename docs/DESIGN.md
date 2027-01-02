# The look of Butt Survivors

How the game should look and behave, what was decided on the way, and why. Read this before changing or adding a screen. Drawn from version 0.15.6, January 2, 2027.

The same rules with live parts and every screen side by side are on the design sheet: https://claude.ai/artifact/1f9KsWW61DRsRkQJA9AEAw (private to its owner). Pictures of all screens are in [design/](design/).

![Home](design/home.webp)

## The idea in four lines

- The jokes stay silly, the presentation is that of a finished indie game.
- Every menu is a painted place. The stage you picked is the main menu, with your butt standing in it.
- One screen at a time, one yellow button on it, one Back button.
- A redesign changes how things are presented, never who is in them.

## Leave alone unless asked

- The butts, bosses, enemies and stage art.
- Prices, balance, names and unlock rules. Screens read them from the game's data.
- The sandbox tools, until testing is over.
- Old saves keep working.

## Always

1. **One screen, like a game.** Wide menus are laid out at 1280 by 720 and then scaled. Long lists turn pages with arrows, they do not scroll.
2. **Every menu has a room of its own**, lit, with a little life in it: dust in the light, a blinking bulb, leaves that stir.
3. **At most one yellow button per screen.** It does the main thing. Every other button is quiet teal.
4. **Yellow also means "this one".** Chosen: yellow tile with a tick. In focus: a thick ring. Never color alone.
5. **Picture first.** Show the thing large with a few facts beside it. The rest is one press deeper, behind Details.
6. **Live words and numbers.** Nothing readable is painted into a background.
7. **Our own drawn icons.** Dark outline, flat color, one patch of light (`run-art.mjs`, plain signs in `run-marks.mjs`).
8. **Every way to play works:** mouse, touch, keyboard, controller. Arrows move, Enter or A accepts, Escape or B goes back, and focus returns to where it was. Touch targets are at least 48 px.
9. **Calm on request.** Less movement, no flashes, no effects and no music are settings in every version. With less movement on, nothing idles.
10. **Buying is a choice.** Pressing something you do not own shows its price. Only the button with the price on it spends coins.

## Never

- Colored stripes down the side or along the bottom of a card, underlined tabs, outlined boxes around everything. They look generated.
- Emoji or font symbols, anywhere. Draw it.
- A panel that scrolls inside a page, or two scrollbars.
- Cut-off text. Check the longest names, and every drop-down.
- A screen that changes size with its content. Fat Ass takes the same room as everybody else.
- Tiny spaced-out capitals above headings.
- Cramped rows, above all between what an upgrade does and its refund button.
- Panels that push the page around when they open. Chart options sit beside the chart, which stays where it is.
- White stars or glints on glasses. The gray painted shine stays.
- Scenery that looks like a pickup. Full color, but a dim outline.
- Ad copy, and jokes that are only noises. Write like a person with a dry sense of humor.

## Colors

Set on `#run` in `dist/menus.css`, the soft and hot ones in `dist/run.css`.

| Name | Value | For |
|---|---|---|
| `--d0` | `#04222b` | Darkest, behind Back |
| `--deep` | `#06272f` | Page ground |
| `--d1` | `#0b3843` | Quiet buttons |
| `--d2` | `#15505c` | Rows, hover |
| `--d3` | `#1b5f6d` | Raised rows |
| `--line` | `#3e8490` | Lines and tracks |
| `--cream` | `#fdf1d8` | Names and words |
| `--soft` | `#b5d3cf` | Second line |
| `--china` | `#f6edda` | Porcelain tiles, card edge |
| `--ink` | `#1c1826` | Outlines, words on yellow |
| `--sun` | `#ffc93c` | Chosen, main button |
| `--gold` | `#ffd23f` | Focus ring, coins |
| `--hot` | `#ff8b6e` | New, danger |
| good, bad | `#b4f08a`, `#ff9dab` | What you gain, what it costs (with a small arrow) |

The five bathroom styles from Upgrades (marble, avocado, casino, midnight, rust) swap the teal ones only. Words need a contrast of at least 4.5 to 1: on the page ground cream has 14, the soft line 9.8, yellow 10.2.

Kinds of card (`TYPES` in `run-data.mjs`): weapon `#ff9a3d`, damage `#ff5c6c`, health `#6fe05a`, defense `#56a8ff`, speed `#ff8fd6`, loot `#ffd23f`, effect `#b98aff`.

## Lettering

- **Shrikhand** for names: the logo (84 px, tilted 6 degrees), a stage on its splash (100 px, 4 degrees), "Level up!" and its friends (86 px, 3 degrees), the name of a page (50 px, 2 degrees), the name of a thing (29 px on a card, 44 to 52 px on its own page).
- Its shadow: `0 .035em #0a2029, 0 .085em #c9473f, 0 .12em .12em #0006`. On porcelain it is plain ink.
- **Rubik** for everything else: menu choices 28 px bold, the main button 23 px extra bold, reading text 15 to 19 px, short labels not below 13 px. Sentences, not capitals.
- A long name gets smaller or wraps at a space. It is never cut with dots.
- The yellow brush stroke and the flying lines belong to "Level up!", "Jackpot!" and "Dubious deals". Nothing else gets them.

## Parts

- **Yellow button** (`.go`): `linear-gradient(#ffd55c, #ffc02f)`, ink text, radius 16, 64 px high (58 on phones), a 5 px lip `#c98412`. Its focus ring is white.
- **Quiet button:** see-through `--d1`, radius 14, at least 48 px high. Gold focus ring, 5 px, 3 px away.
- **Porcelain tile:** `--china`, radius 18, a 4 px ink edge and a soft shadow. Chosen: filled with `--sun`, a tick at the top right.
- **Cards in a run:** 268 by 350, a 5 px porcelain edge, radius 26, a sunburst in the color of the kind. The label says the kind in words: "New weapon", "New item: Damage", "Level 5: Defense". A star means it is in the build plan.
- **Reading sheet:** dark teal, radius 24, for long text on top of a room.

![Level up](design/level-up.webp)

## Three screen shapes

`tighten()` in `run.mjs` picks one.

| Shape | When | Layout |
|---|---|---|
| `full` | Computers, TVs, tablets on their side | 1280 by 720, scaled as one piece. Nothing scrolls. Padding 44 |
| `up` | Width under 1.05 times the height | 390 wide. Picture on top, the yellow button fixed at the bottom with room kept free behind it. Padding 16 |
| `up low` | Phones on their side, very small windows, large text | Picture left, the rest right. The page may run on below, as one piece |

| Wide | Upright |
|---|---|
| ![Butts](design/butts.webp) | ![Butts on a phone](design/ph-butts.webp) |

## What is where

Every page has the way back and its name at the top left, and coins at the top right. Rooms are in `run-rooms.mjs`.

| Page | Room | What leads |
|---|---|---|
| Home | The stage you picked | Your butt in its outfit, five choices |
| Change setup | Lab hall | Butt, stage, mode, difficulty |
| Butts | Lab with a pedestal | One large butt, the others in a row |
| Stages | Lab hall | Six pictures to a page, then a page for each stage |
| Outfits | Dressing room, mirror with bulbs | Large mirror, small clothes |
| Upgrades | Gym locker room | A wall of pictures, one explained at a time |
| Goals | Trophy cabinet | Enamel pins |
| Crapendium | Desk with an open book | A photo of a boss |
| Guide | Chalkboard | Fifteen notes, one per chapter |
| Build planner | Blueprint | Six weapons, six items |
| Stats | Record office | Numbers, then one chart |
| Audio Dump | Record shelves | One record on the easel |
| More | Corridor with lockers and a lamp | Six porcelain tiles |
| Stage splash | The stage itself, `run-splash.mjs` | The name, the shadow of the last boss, its dangers |

Pictures of each: [all screens](design/README.md).

## What changed, and why

| What | Before | Now | Why |
|---|---|---|---|
| Finding your way | Nine tabs on top and a run bar below, on every page | One home screen with five choices, one Back button | It looked like a website and showed everything at once |
| Pages | Dark blue boxes on dark blue | A painted room for every page | To feel like a finished indie game |
| Main menu | Title, tabs, panels | Your chosen stage with your butt in it | The game itself is the best thing to look at |
| Color | Navy, a green Start, purple extras | Deep teal, cream words, one yellow button | One thing to press, easy to spot |
| Lettering | Plain bold italics | Shrikhand with a red shadow, Rubik for the rest | Gives the jokes a voice |
| Scrolling | Boxes that scrolled inside scrolling pages | One screen, long lists turn pages, phones scroll as one piece | Games do not scroll on both sides |
| Size | The layout moved with its content | Laid out at 1280 by 720, then scaled | A screen should never change size |
| Cards and boxes | Colored side stripes, outlines, lines underneath | Porcelain tiles with a dark edge, or plain filled shapes | Stripes and outlines look generated |
| Icons | Emoji, then flat signs | Everything drawn in code | No emoji at all |
| Butts | A grid of small cards | One large butt on a pedestal | The picture is the main thing |
| Outfits | Small mirror, large item boxes | Large mirror, small pictures | You want to see yourself |
| Upgrades | Long lists of text | A wall of pictures, one explained at a time | Too much to read, no room near the refund |
| Stages | Cards, filters and a side panel | Six pictures to a page, then a page for each | Choose with your eyes |
| Crapendium | Cards and rows of filters | A book with a photo of each boss | Reading should be fun |
| Badges | Colored boxes | Enamel pins, a shape per kind and a metal per rarity | Things you would want to collect |
| Cards in a run | All alike | Color and label for the kind | Know what it is before you read it |
| Starting a stage | Flat color, an icon and a name | The stage itself, living, with the last boss as a shadow | It was the last bland screen |
| Warnings | Could always be skipped | The first time cannot be skipped, later ones can | You need to have seen it once |

| Before | Now |
|---|---|
| ![Butts before](design/old-butts.webp) | ![Butts now](design/butts.webp) |
| ![Upgrades before](design/old-upgrades.webp) | ![Upgrades now](design/upgrades.webp) |
| ![Stages before](design/old-stages.webp) | ![Stages now](design/stages.webp) |
| ![Splash before](design/old-splash.webp) | ![Splash now](design/splash.webp) |

By version: 0.5 living stage pictures. 0.7 every menu rebuilt with tabs. 0.9 the Audio Dump and enamel pins. 0.10 scenery on every stage, first warnings in full. 0.11 tabs gone, one home screen. 0.12 large pictures, own icons only. 0.13 no nested scrolling, boss bodies hold together. 0.14 one screen like a game. 0.15 a painted room for every page. 0.15.4 cards show their kind. 0.15.6 the stage title card.

## Characters and the world

- **Bosses** keep their parts together in every pose: shoulders behind the torso, and a tool that goes through a hand has a bit of handle on the other side, as if it is held.
- **A red ring** under a boss means an attack is coming. It belongs in fights, not in the Crapendium or while a boss just stands there.
- **What enemies throw** has one red outline everywhere, because red says "this hurts".
- **Your own shots** are drawn above the butt.
- **The basic butt** is plain. The heart, bandage, seat mark and toilet paper are clothes now.
- **The UFO** goes around the butt, not on top of it.
- **Scenery** comes from the stage's picture on the Stages page (`run-scenery.mjs`).
- **New enemies** announce themselves with a short tune, not a beep.
- **Vinny** is bald with a black mustache, a black shirt with the collar up and two or three buttons undone, a gold horn on a chain and black jeans. He cannot be hurt.

## Not done yet

- **New enemy and boss warnings** still have the older yellow tape. They could match the stage splash: the same lettering, the enemy large, one fact about it. Offered, not decided.
- **The 777 circle** on the floor of Commodus is only decoration. Giving it a purpose was offered, not decided.
- Phone wrappers, Steam achievements and removing the sandbox tools come later, when asked.

## Before a screen is finished

1. Look at it at 1280 by 720, 1920 by 1080, 390 by 844, 360 by 640 and 844 by 390.
2. Try Fat Ass, the longest names, no coins and everything locked.
3. Walk through it with only the keyboard, then go back: is the focus where it was?
4. Turn on less movement and large text.
5. Open every drop-down and turn every page. Is anything cut off, overlapping or jumping?
6. Read it out loud. Cut what nobody needs.
7. Update this file, and the sheet when a rule or a part changed.

Older notes: [MENU_BRIEF.md](MENU_BRIEF.md) and [MENU_PROGRESS.md](MENU_PROGRESS.md) describe what each page can do. Where they differ from this file in looks, this file wins.
