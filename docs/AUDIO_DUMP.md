# The Audio Dump

A menu tab with a record for every stage. The music is played live by `run-music.mjs`, so tracks are arrangements, not recordings: the six tracks of a stage share its melodies.

## The tracks

| Track | Section | Collected by |
|---|---|---|
| The Sit-Down | calm | Surviving 2:00 there |
| The Rush | fight | Being alive 16 seconds after a horde arrives |
| The Big Push | boss | Beating any full boss there (small returning ones do not count) |
| The Close Call | calm, low health | Dropping below 35% health, then getting back to 45% or more. These are the same numbers the music uses (`LOW`, `HEALED`) |
| The Secret Movement | secret | Beating the secret boss |
| The Final Flush | monster | Beating the overtime monster, at whatever time that stage has it |

- Standard, Endless, Daily Run and Boss Rush count. Sandbox runs and practice never do, whatever they spawn or skip.
- A track is saved the moment it is earned. The run shows a small note, the results show the record.
- `catchUp` gives old saves what they prove. The Close Call was never recorded, so it always has to be earned.
- All six make a gold record: gold sleeve, a small celebration, and a gold disc above the jukebox. Nothing here makes anybody stronger.

## Playing

- Locked arrangements play for 10 seconds, then give way. Saving, favorites and menu music need them collected. Secret tracks stay "???" until you have met whoever they belong to.
- Section, low health and guest change at the bar line (low health comes in on a drum roll). Parts switch on their next note.
- A guest only affects the boss theme: lead instrument, key, chords, and which bar it starts on. Same boss, same habits, on every stage.
- Pressing Play works with music off in Settings. The player has its own volume (`Sound.player`, `Music.force`). `quit()` puts everything back when the tab is left. "Mute everything" silences this too.
- The soundboard has its own gain, so its volume and Stop button leave the rest alone. Bosses make noises, not words; the captions say what they mean.
