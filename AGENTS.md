# Agent guide

Free courses on making and selling small digital products. One course per persona; the first is for beginners who don't code. Each lesson has a tutorial, a slide deck and later a video.

## Read first

1. [tasks/README.md](./tasks/README.md): the order of work and the checklist for a finished lesson. Then your own task file.
2. [Workflow guide](./docs/architecture/authoring-and-production-workflow.md): how to write tutorials, slides and videos.
3. [Beginners curriculum](./docs/curriculum/beginners-curriculum.md) and the [example project](./courses/beginners/project.md).

Skills for the main jobs are in `.agents/skills/`: `write-lesson`, `make-lesson-video` and `review-lesson`.

Copy from `templates/lesson/` (a sample lesson) and `packages/slide-deck/reference/slides/index.html` (every slide layout).

## Commands

```bash
pnpm install
pnpm validate      # manifests, links, takeaways, tokens, contrast; run before finishing any work
pnpm status        # progress per course
pnpm new:module    # scaffold; run without arguments to see the options
pnpm new:lesson
pnpm new:video     # add a video to a lesson whose tutorial and slides are approved
pnpm lesson:status # change a status everywhere it is stored
pnpm slides:dev    # preview decks
pnpm look          # photograph a deck or page and check its text
pnpm site:dev      # preview the website, drafts included
pnpm site:build    # production build, published lessons only
pnpm tokens:sync   # after editing tokens.json
pnpm icon          # add an app icon: pnpm icon rocket-launch product
```

## Where things live

- `courses/<persona>/course.yaml`: lesson order, titles and status
- `modules/<track>/<module>/lessons/<lesson>/`: the lessons. Tracks are listed only in `modules/tracks.yaml`: `core` suits every persona, the others belong to one
- `packages/`: design tokens, slide engine and figure helpers
- `website/`: static Next.js site made from the files above

## Rules

**Content**
- One idea per lesson, taught through one example from start to finish. In the beginners course that example is the focus timer.
- Assume no coding knowledge. Explain a technical word the first time it appears, or don't use it.
- “I” is Ilyas, in tutorials, slides and videos, so every “I” must be true. The facts are in [project.md](./courses/beginners/project.md); ask rather than invent. Everyone else in a story is made up, and labelled so.
- Write plainly. No hype, no filler, no "it's easy".
- Never promise or hint at income. Label invented sales, visitor and review numbers as examples, right where they appear.
- Tools, prices, store fees and platform rules change often. Check them on the official page, link it, and write the month you checked. Prefer teaching how to choose over naming a winner.
- Don't state a statistic without a source you have opened.
- Copy no real product's brand, screenshots or reviews without permission. Make up the examples, or use Ilyas's own public products listed in `project.md`.
- `core` lessons must also make sense to a later persona, so don't write "as a beginner" in them.
- Replace all sample text, including `summary`, `tags` and `prerequisites` in `lesson.yaml`.
- The takeaway sentence is identical in the tutorial, the last slide and the video.
- A video is its own film, not an animated slideshow.

**Design**
- Solid outlines are real: built, shipped, paid for. Dashed outlines are not proven yet: ideas, guesses, unchecked AI work. Colours carry only the meanings in the workflow guide.
- The audience is 18 to 40. No mascots, emoji or cartoon style. Use the app icons in `packages/icons/`.
- Slides are a fixed 1920×1080 canvas sized in `px`, never `vw`. Body text is at least 28px, labels at least 22px.
- Run `pnpm look <lesson>` and open every picture before calling a deck done.

**Files**
- Don't edit generated files: `tokens.css` (edit `tokens.json`), `figures/*.svg` (edit `figures/build.mjs`), `video/assets/cues.js` and `timing.json` (edit `narration.json`), `website/public/content/`, `website/out/`.
- Keep `status` the same in `lesson.yaml` and every `course.yaml`. `pnpm lesson:status` does it.
- Only Ilyas sets a lesson to `published`. Stop at `in_review`.
- Don't commit rendered videos, audio, secrets or API keys. Clips under 1 MB in `slides/assets/` are fine.

**Git**
- Work on `main` unless told otherwise. Commit or push only when asked.
- Other agents may be working here. Stage only the files you changed.
- Commit messages look like `feat(core): add portfolio strategy lesson`.

## When you finish

Tick off the work in the task file, run `pnpm validate`, and report what you checked, what you didn't and any decisions left for Ilyas.
