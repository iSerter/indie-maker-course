# Film spec: Sample Lesson: One Stranger First

1920×1080, 30 fps. Script: `narration.json`. Timing: `assets/cues.js`, written by `pnpm video:voice`. Sound: `sound.json`.

This folder holds a 20-second sample, so you can see how scenes, cues and sound fit together. Replace the script, the scenes and every line below.

**Takeaway:** Let one stranger use it before you add anything.

## Promise

What can a viewer who has never made a product do after watching that they couldn't do before? One sentence.

## Storylines

Write three before choosing, in words only. They should be three different films, not one film in three styles. Keep the other two in `STORYLINES.md`.

## Look

| | |
| :-- | :-- |
| Grounds | Desk `#e9edf8` for the world; cobalt `#2448e0` for the close |
| Hero size | The main object covers at least 40% of the frame. It is often the app itself, in `.phone` |
| Type | Bricolage Grotesque 700 for big words, Inter for the rest. Nothing smaller than 40 px |
| Meaning | Dashed magenta = not proven yet. Solid cobalt = real. Orange = people. Green = money. Red = risk |

## Motion

- A thing appears when the voice names it. Ask for `cue("name")`, never a number of seconds.
- Use `film.ease` by role: `enter`, `move`, `camera`, `exit`, `land`.
- Scenes hand over through something on screen. At most a third are hard cuts.
- Text that has landed holds still while it is read.
- Banned: fade-and-slide-up as the default entrance, three cards in a row, bullets, glows, gradients, drifting titles.

## Shots

| Scene | Picture | Leaves through |
| :-- | :-- | :-- |
| `hook` | A timer fills up with dashed features, and a stranger can't start it | The phone stays where it is |
| `concept` | The guesses fall off. A finger taps the clock and it runs | Cut |
| `takeaway` | The sentence, and a dashed square with a solid one on top | Hold |

## Honesty

List every number, quote and result on screen, and where each was checked. Label anything invented, as `hook` does with "Example story".
