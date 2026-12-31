# The saved run

One run can wait while you do something else. Pause has **Save and leave**, the menu has **Continue run**, and a run that
goes on starts with a count of three during which nothing moves (and one second in which nothing can hit you).

## When it is written
- On every pause, and losing the window or the screen pauses the game.
- When the page is hidden or closed (`visibilitychange`, `pagehide`).
- At level-ups and other stops if the last time was 12 seconds ago, otherwise every 30 seconds.

Test runs and practice are never saved, and leave a saved run alone.

## Where
| Piece | File |
|---|---|
| Turning a run into data and back, and refusing a bad one | `dist/run-keep.mjs` |
| Delayed effects by name, dice that remember their place | `dist/run-tasks.mjs` |
| Two copies and the store's file, under `butt-run-v1` | `loadRuns` and `storeRun` in `dist/platform.mjs` |
| Menu, countdown, paying | "Putting a run away" in `dist/run.mjs` |

## Rules
- The main save is always right about money: `save.live` holds what the latest run was paid. A run is only ever paid the difference.
- `save.live.over` means that run is finished, so an old copy of it cannot come back.
- A daily run can only go on the same day.
- What a boss was in the middle of is taken off the floor and starts over. Its health, phase and everything else stay.

## When you change the game
- Something that should happen later: `task(r, seconds, 'name', data)` with `TASKS.name`, never a function in `r.plans`. Only boss attacks may do that.
- Do not put functions on shots, enemies or objects, unless they are listed in something exported (such as `SHOT_WAYS`).
- Fixed things are saved by their id. Renaming or removing an id ends saved runs that use it, politely.
- A change that old runs cannot survive: raise `FORMAT` in `run-keep.mjs`. Players keep what the run earned.
- `node tests/keep.test.mjs` finds anything that cannot be saved (`1/4` to `4/4` for parts).

## For the phone versions
- Give `ButtHost` its usual `load` and `save`. The run uses them under its own name.
- Android's Back button: send the page an `Escape` key press. It pauses, goes back a page, or resumes, like on a computer.
- Both systems report leaving the app as `visibilitychange`. If a wrapper does not, dispatch `pagehide` when the app is put in the background.
