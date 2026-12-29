# Tasks

What is left to build, in the order I suggest.

| # | Task | Size | Depends on |
| :-: | :-- | :-- | :-- |
| 1 | [Pilot module](./01-pilot-module.md) | 3 lessons and 1 video | — |
| 2 | [Beginners lessons](./02-beginners-lessons.md) | 38 lessons, 11 modules | 1 |
| 3 | [Focus timer app](./03-focus-timer-app.md) | 1 small app | Before Modules 5 and 6 |
| 4 | [Videos](./04-videos.md) | 41 videos, about 2.5 hours | 1, then lesson by lesson |
| 5 | [Website launch](./05-website-launch.md) | Hosting and first lessons | 1 |
| 6 | [A more playful look](./06-playful-look.md) | Icons, emojis, small touches | Any time; cheapest before many lessons exist |

Work on one module at a time. Its lessons share an example, so they are best written and reviewed together.

## Rules for every task

- All lessons are free. No accounts or paid tiers.
- Lesson status lives in `lesson.yaml` and `course.yaml`, not here. `pnpm status` shows the totals.
- Follow the [workflow guide](../docs/architecture/authoring-and-production-workflow.md), or start with the skills in `.agents/skills/`.

## When a lesson is done

- [ ] The tutorial teaches one idea, reads in 2 to 5 minutes and follows one example
- [ ] Someone who has never coded can follow every sentence
- [ ] “Your Turn” is one action that takes 15 minutes or less
- [ ] Tools, prices, fees and platform rules were checked on official pages, linked and dated
- [ ] No income promises; invented numbers are labelled as examples
- [ ] The deck has 6 to 10 slides with speaker notes. `pnpm look` passes and every picture has been opened
- [ ] The takeaway sentence is identical in the tutorial and on the last slide
- [ ] `summary`, `tags` and `prerequisites` in `lesson.yaml` are written by hand
- [ ] The `lesson-reviewer` agent has read it, and its “must fix” findings are fixed
- [ ] `pnpm validate` passes, and the page looks right in `pnpm site:dev`
- [ ] Ilyas has reviewed it
