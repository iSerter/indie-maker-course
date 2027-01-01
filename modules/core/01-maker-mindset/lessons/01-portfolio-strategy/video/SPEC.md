# Film spec: The Portfolio Strategy

*The wall.* 1920×1080, 30 fps, 4:43. Script: `narration.json`. Timing: `assets/cues.js`, written by `pnpm video:voice`. Sound: `sound.json`.

**Takeaway:** Five small bets teach you more than one big one.

## Promise

After watching, a viewer who has never made a product can write down three small ideas and name a real place where the first ten people for each one are.

## Making it again

1. `node footage.mjs` cuts the clips and pictures from the product folders next to this repo. The clips are not in git.
2. `pnpm video:voice core/01-maker-mindset/01-portfolio-strategy`
3. `node wall.mjs` after every voice run, because the clips last as long as their scene.
4. `pnpm video:music core/01-maker-mindset/01-portfolio-strategy`

`wall.mjs` holds the only layout of the wall, and `film.camera()` in `assets/film.js` moves over it. Both scenes with the wall use them.

## Look

| | |
| :-- | :-- |
| Grounds | Desk `#e9edf8` for the world, cobalt for the five questions, the week of work and the close |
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
| `wall` | A fight fills the frame. The camera visits two more products, then backs away until the whole wall is in view. Ten are crossed out | Into the Udeha tile, the biggest product I kept |
| `traps` | My habits go round in a circle. Blocks push the finish flag out of sight, one small job disappears under five others, four bars never fill. Noticing them turns red to blue, and the same three pictures are put right | Pushed up |
| `udeha` | A real quiz, lesson and website. 232 lessons, twice. My AI agent, and me. Then the road towards the people stops halfway | The road and the people stay where they are |
| `missed` | The same gap. A few posts with long silences, and the people leave. A long way round to “Ah, this is for me!”. Three dashed arrows | Pushed up |
| `course` | Me, falling into three holes. A guide's path goes over them. You take it, and I come along | Cut |
| `bets` | A huge guess shrinks to a small timer. Time first, the answer later. One big bet, then the same stretch of time again with five small ones beside it. Then a product with people around it, and one without | Cut to cobalt |
| `five` | One person goes through five full-frame questions. The same five become Udeha's new roadmap, dashed, with no results on it | Cut |
| `games` | Four strips of real footage, one opens up. A week of days. Two solid, two dashed | Pushed up by the next scene |
| `you` | What vibe coding is. My week and your longer row. The wall: you don't need twenty-five | The same wall |
| `next` | Into the wall's empty place. The dashed timer draws itself in, and a stranger presses Start | The stranger's dot stays where it is |
| `turn` | A sheet with three ideas. Ten people, and where to find them. One idea has no place, so another replaces it | Cut to cobalt |
| `takeaway` | The sentence, five small apps with five answers, and one big dashed app with one | The desk rises over the blue |
| `journey` | One product becomes five, on a base of AI tools. A dashed factory plans, builds, revises and distributes; nothing turns solid until you press Approve, and each product ends at a person. Your three ideas, then one small bet | Hold |

## Honesty

| On screen | Where it comes from |
| :-- | :-- |
| More than twenty-five products in a year, about ten dropped | `courses/beginners/project.md`. Dropped ones are blank tiles; Ilyas chose not to name them |
| The products and their footage | Ilyas's own products, from their own demo videos and pages |
| New to games and 3D, AI wrote most of the code, a week of work each, with breaks, plus store time | `project.md` |
| Two games in both stores, two not released | App Store, Google Play and the games' own pages, checked 31 December 2026 |
| Three games started on 14 November 2026 | `project.md` |
| Vibe coded half of the products, a small advantage as a programmer | `project.md` |
| The product factory | A promise about the end of the course. Its outline is dashed, because it is not built yet. **No lesson teaches it yet** (see the curriculum) |
| What I got wrong with Udeha, the three traps and how I got out of them | `project.md`, in Ilyas's own words from January 2027 |
| 232 lessons in two languages | Counted in Udeha's published courses |
| The three rules for the traps | Udeha's own published articles |
| The jobs in the yak shaving pile | Invented. “An example” stays on screen |
| The roadmap | Ilyas is writing it. It shows no results, because there are none yet |
| Udeha's effect on people | Not claimed. Udeha's own rules forbid it, so no therapy method is named |
| The three ideas on the sheet | Invented. “Examples. Write your own.” stays on screen |
