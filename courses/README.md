# Courses

One folder per persona. A course is a list of lessons from [`modules/`](../modules/README.md), so two courses can share a lesson without copying it.

| Course | Folder | Lessons |
| :-- | :-- | :-: |
| [Indie Maker Course for Beginners](./beginners/README.md) | `beginners/` | 42 |

## Where a lesson belongs

Ask: would someone from a different background, such as a developer or a designer, get the same value from it word for word?

- **Yes:** `modules/core/`. Pricing, finding ideas and marketing are the same for everyone.
- **No:** the persona's own track, such as `modules/beginners/`. A developer doesn't need "Frontend vs. Backend Explained Simply".

If a later persona needs a different example or depth, write a new lesson in that persona's track. Don't add "if you are a developer" to a core lesson.

## Adding a course

1. Add a line to [`modules/tracks.yaml`](../modules/tracks.yaml), such as `developers: For Developers`.
2. Create `courses/developers/` with `course.yaml`, `README.md` and `project.md`. Copy the beginners' files and change them.
3. In `course.yaml`, list the `core` lessons you want to reuse, with the same `ref`, `title`, length and `status`, then add new ones under the new track.
4. Plan the new lessons in `docs/curriculum/developers-curriculum.md`.
5. Run `pnpm validate` and `pnpm status`. The website shows the course by itself.
6. Add the course to the tables here and in the main README.
