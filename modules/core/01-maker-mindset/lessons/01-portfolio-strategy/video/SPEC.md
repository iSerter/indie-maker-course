# Film spec: The Portfolio Strategy

*The wall.* 1920×1080, 30 fps, 4:32. Script: `narration.json`. Timing: `assets/cues.js`, written by `pnpm video:voice`. Sound: `sound.json`.

**Takeaway:** Five small bets teach you more than one big one.

## Promise

After watching, a viewer who has never made a product can break one big idea into three small ones and ask of each: would a stranger use this on its own?

## Making it again

1. `node footage.mjs` cuts the clips and pictures from the product folders next to this repo. The clips are not in git.
2. `pnpm video:voice core/01-maker-mindset/01-portfolio-strategy`
3. `node wall.mjs` after every voice run, because the clips last as long as their scene.
4. `pnpm video:music core/01-maker-mindset/01-portfolio-strategy`

`wall.mjs` holds the only layout of the wall, and `film.camera()` in `assets/film.js` moves over it. Both scenes with the wall use them.

## Look

| | |
| :-- | :-- |
| Grounds | Desk `#e9edf8` for the world, navy `#141d4d` for a year of evenings, cobalt for the week of work and the close |
| Hero size | The main object covers at least 40% of the frame |
| Type | Bricolage Grotesque 700 for big words, Inter for the rest. Nothing smaller than 40 px in the graphics |
| Meaning | Dashed magenta = not proven yet. Solid cobalt = real. Orange = people. Red = risk or loss |

## Motion

- A thing appears when the voice names it, through `cue("name")`.
- `film.ease` by role: `enter`, `move`, `camera`, `exit`, `land`.
- Text that has landed holds still while it is read.
- Banned: fade-and-slide-up as the default entrance, three cards in a row, bullets, glows, gradients, drifting titles.

## Shots

| Scene | Picture | Leaves through |
| :-- | :-- | :-- |
| `wall` | A fight fills the frame. The camera visits two more products, then backs away until the whole wall is in view. Ten are crossed out | Into the biggest crossed-out tile, which turns dashed |
| `dream` | That tile is the everything app. It fills up for 12 months, and the first stranger wants only the timer | One long dashed line with one answer at its end |
| `bets` | The same line. Below it five small apps go out, each with its own answer: nobody comes to the first, people leave the next three, and come back to the last | The last app's blue fills the frame |
| `games` | Four strips of real footage, one opens up. A week of days. Two solid, two dashed | Pushed up by the next scene |
| `rule` | My week and your longer row. The wall dims to one tile. What vibe coding is. Weeks against a year. The rule, and three games that broke it | Cut |
| `early` | The same year with the stranger in month one, and eleven months left. Example posts bring people while the app is still dashed. A “No” lands on the bet, not on the person | Cut |
| `next` | The wall again, into its empty place. The dashed timer draws itself in | The stranger's dot stays where it is |
| `turn` | A sheet with three lines. One big idea breaks into them, and a stranger visits each. One fails and is replaced | Cut to cobalt |
| `takeaway` | The sentence, five small apps with five answers, and one big dashed app with one | The desk rises over the blue |
| `journey` | A road with three stops, and the mistakes I made next to them. One product becomes five, on a base of AI tools. A dashed factory plans, builds, revises and distributes; nothing turns solid until you press Approve, and each product ends at a person. Your three ideas, then one small bet | Hold |

## Honesty

| On screen | Where it comes from |
| :-- | :-- |
| More than twenty-five products in a year, about ten dropped | `courses/beginners/project.md`. Dropped ones are blank tiles; Ilyas chose not to name them |
| The products and their footage | Ilyas's own products, from their own demo videos and pages |
| New to games and 3D, AI wrote most of the code, a week of work each, with breaks, plus store time | `project.md` |
| Two games in both stores, two not released | App Store, Google Play and the games' own pages, checked 31 December 2026 |
| Three games started on 14 November 2026 | `project.md` |
| The everything app and its stranger | Invented. "Made-up story" stays on screen, and the voice says so |
| Vibe coded half of the products, a small advantage as a programmer | `project.md` |
| The posts in `early` | Invented. “Example posts” stays on screen |
| The product factory | A promise about the end of the course. Its outline is dashed, because it is not built yet. **No lesson teaches it yet** (see the curriculum) |
| The five answers | Invented. "The answers are made-up examples" stays on screen |
