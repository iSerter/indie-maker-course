# Indie Maker Courses

Free courses on making and selling small digital products, one course per kind of maker. The first is for complete beginners who have never written code.

| Course | For | Example project | Status |
| :-- | :-- | :-- | :-- |
| [Indie Maker Course for Beginners](./courses/beginners/README.md) | People with no coding experience | [Focus Timer](./courses/beginners/project.md) | Planned, 42 lessons |

Each lesson teaches one idea in 2 to 5 minutes, in three forms:

1. **Tutorial** (`tutorial.md`): a short read with one example and one thing to do
2. **Slides** (`slides/index.html`): a deck that runs in any browser
3. **Video** (`video/`): a short narrated film made with HyperFrames

## What is where

```text
courses/          One folder per course: lesson order, syllabus, example project
modules/          The lessons. core/ suits everyone, beginners/ is for non-coders
packages/         Shared design: tokens, fonts, slide engine, figure helpers
templates/lesson/ The sample every new lesson is copied from
tooling/          Scaffolding, checks, screenshots, voice and video helpers
schemas/          What course.yaml, module.yaml and lesson.yaml must contain
website/          The public site, built from the files above
docs/             Curriculum, workflow guide and original ideas
tasks/            What to build next
```

## Getting started

You need Node.js 22 or later and pnpm 9 or later. `pnpm look` also needs Chrome and ffmpeg.

```bash
pnpm install
pnpm validate       # check everything
pnpm status         # progress per course
pnpm slides:dev     # browse the slide decks
pnpm site:dev       # preview the website, drafts included
```

To make a lesson, read the [workflow guide](./docs/architecture/authoring-and-production-workflow.md). To add a course for another kind of maker, read [courses/README.md](./courses/README.md). What comes next is in [tasks/](./tasks/README.md).

The tooling started as a copy of [ai-native-engineer-course](https://github.com/iSerter/ai-native-engineer-course).

## License

Copyright © 2026 [Ilyas Serter](https://www.iserter.com). Licensed under the [GNU General Public License v3.0](./LICENSE).

The bundled Bricolage Grotesque, Inter and JetBrains Mono fonts keep their own SIL Open Font License, included in [packages/design-tokens/fonts/](./packages/design-tokens/fonts/). The icons in [packages/icons/](./packages/icons/) are drawn from [Phosphor Icons](https://phosphoricons.com), under the [MIT licence](./packages/icons/LICENSE-Phosphor.txt). Artwork and screenshots of SAGE GRIDS games and apps, in lessons’ `slides/assets/` folders, belong to SAGE GRIDS LTD and are not covered by the GPL.
