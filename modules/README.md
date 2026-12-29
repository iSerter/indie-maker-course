# Modules

All lessons live here, grouped by track. Courses in [`courses/`](../courses/README.md) pick lessons from any track and put them in order.

| Track | For |
| :-- | :-- |
| `core/` | Lessons any indie maker can use, whatever their background |
| `beginners/` | Lessons that only make sense for people who don't code |

The list of tracks is [tracks.yaml](./tracks.yaml); the tools read it from there. Module folders keep the number they have in the first course that used them, so gaps are normal.

```text
modules/<track>/<NN-module>/
├── module.yaml
└── lessons/<NN-lesson>/
    ├── lesson.yaml      Title, length, status, summary
    ├── tutorial.md
    ├── figures/         build.mjs draws the SVG files next to it
    ├── slides/index.html
    └── video/           Added later with pnpm new:video
```
