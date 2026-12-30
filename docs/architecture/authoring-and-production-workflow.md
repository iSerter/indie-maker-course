# How a lesson is made

From an empty folder to a published lesson. The rules for content and design are in [AGENTS.md](../../AGENTS.md); this page is the how.

## Principles

1. **Small.** A lesson teaches one idea and its video runs 2 to 5 minutes (120–300 seconds, checked by `schemas/lesson.schema.json`).
2. **Write once, use in several courses.** Lessons that suit any maker live in `modules/core/`. Lessons for one persona live in that persona's track. See [courses/README.md](../../courses/README.md).
3. **One visual language.** Slides, figures, videos and the website share the same tokens and one rule: **solid is real, dashed is not proven yet.**

### Colours and shapes

Colour carries these meanings and nothing else. Each concept also has its own small shape, so nobody has to rely on colour.

| Concept | Colour | Badge | Use it for |
| :-- | :-- | :-- | :-- |
| `product` | Cobalt | Square | What you build and ship: screens, features, a live app |
| `draft` | Magenta, dashed | Dashed circle | Ideas, guesses, AI output nobody has checked |
| `audience` | Orange | Circle | Users, followers, community, feedback |
| `money` | Green | Filled circle | Prices, payments, revenue |
| `risk` | Red | Diamond | Failure, wasted time, cost, warnings |

A draft that gets proven changes from dashed magenta to solid cobalt (or green, if somebody paid). Use that change; it is the story of the whole course.

### Tone, icons and covers

Our viewers are 18 to 40. The look is confident and modern, like a good software product. **The fun comes from the idea, the example and the movement, never from cartoons:** no mascots, no smiley faces, no emoji, no toy-like colours.

- **Icons** are app icons in `packages/icons/`, because small apps are what people make here. A solid tile is a real thing in its concept colour; a dashed one is only an idea. Add one with `pnpm icon rocket-launch product` ([Phosphor](https://phosphoricons.com), MIT licence). An icon keeps the same colour everywhere.
- In a slide, `<img class="icon" src="…/icons/timer.svg" alt="" />` inside a node or card sits in its top right corner. Use them on one slide in three at most.
- **Covers:** `data-theme="cover"` (cobalt) is for the title and takeaway slides. `cover-one-shipped.svg` is stand-in art; draw the lesson's own object when you have one.
- **Key words:** underline two or three words of a heading with `<em class="key">one stranger</em>`. Once a slide.

Each concept has four tokens: the base for strokes and fills (`--imc-product`), `-ink` for text, `-soft` for panel fills and `-border` for quiet outlines. Use `-ink` for words; the base colours are too light to read on white. To change a token, edit `packages/design-tokens/tokens.json` and run `pnpm tokens:sync`. `pnpm validate` fails if the CSS is stale or a text colour drops below 4.5:1.

Headings use Bricolage Grotesque, text uses Inter, and anything a machine reads uses JetBrains Mono.

---

## Step 1: Create the module and lesson

```bash
# Once per module
pnpm new:module --track core --slug 01-maker-mindset --title "The Serial Indie Maker Mindset"

# Once per lesson
pnpm new:lesson --track core --module 01-maker-mindset --slug 01-portfolio-strategy \
  --title "The Portfolio Strategy" --kind concept --duration 180
```

Use the slugs, titles and lengths from `course.yaml`. `--kind` is `concept` (understand something) or `build` (make something while following along). New lessons start without a video.

## Step 2: Write the tutorial (`tutorial.md`)

It should read in 2 to 5 minutes. Keep the template's six headings.

- **Why This Matters:** one thing that goes wrong, told in a few sentences, before any theory.
- **The Idea:** one idea and one picture.
- **Example:** one moment with the example project, followed from start to finish.
- **Common Mistakes:** two or three, each with what to do instead.
- **Your Turn:** one action on the student's own product. 15 minutes or less, with a result they can see.
- **Key Takeaway:** one sentence, repeated word for word on the last slide and in the video.

What makes these lessons work:

- **Do it before you write about it.** Run the prompt, open the store's fee page, look at the forum's rules. Then write what you found.
- **Let a script do every sum.**
- **Date what will change.** "As of March 2027, …" with a link, for tools, prices, fees and rules.
- **Teach how to choose,** then name an example. The tool will change; the reasons last longer.
- **Say what can still go wrong.** Most products earn little or nothing. Readers trust a course that says so.
- **Label invented numbers** as examples, next to the number.
- **Say what makes the example unusual.** If Ilyas’s experience helped, say so in the same section, and say what a reader should expect instead.
- **Admit it when Ilyas broke the rule.** Lesson 1.1 says they started three games on one day. It is more useful than a perfect record.
- **Carry one thing forward.** In Module 1 every “Your Turn” adds to the same sheet of paper.

The finished example is [lesson 1.1](../../modules/core/01-maker-mindset/lessons/01-portfolio-strategy/tutorial.md).

**Figures** are SVG files in `figures/`, drawn by `figures/build.mjs` with the helpers in `packages/figures/figure.mjs`. Edit the script and run it again; never edit the SVG. `icon("timer", x, y, size)` draws an app icon into a figure.

**Photos and screenshots** go in `slides/assets/`, so the deck and the tutorial can share them: `![What it shows](./slides/assets/name.jpg)`. Only show Ilyas’s own products, listed in `project.md`, and check that no private data is visible.

**Short clips** also go in `slides/assets/`: silent, 2 to 5 seconds, under 1 MB each, with a picture of the same name for print and for people who ask for less motion.

```html
<video src="assets/name.mp4" poster="assets/name.jpg" aria-label="What it shows" muted loop playsinline></video>
```

The deck plays them only on the slide being shown, and P pauses them. In a tutorial, link the picture as usual: if `name.mp4` sits beside `name.jpg`, the website plays it. Each game records its own full demo with `demo/record_demo.sh` in its own repo, so cut clips from those.

**Links to other lessons** point at the other tutorial, such as `../02-what-you-can-build-solo/tutorial.md`. The website turns them into page links. Everything else must be a full web address.

## Step 3: Build the slides (`slides/index.html`)

Turn the tutorial into **6 to 10 visual slides**. Pick a layout by what the slide has to do. `packages/slide-deck/reference/slides/index.html` shows them all, ready to copy:

| `data-layout` | Use it for |
| :-- | :-- |
| `title` | The opening slide: lesson name and one visual |
| `section` | A change of topic in a longer deck |
| `statement` | One claim worth a whole slide |
| `diagram` | How parts connect: `.flow` with `.node`, `.link` and an `.envelope` |
| `comparison` | The same questions asked of two approaches (`table.compare`) |
| `prompt` | What you ask an AI (`.you-ask`) and what comes back (`.ai-says`) |
| `code` | Code or an error message to read together. Rare in these courses |
| `trace` | One real thing followed through every stage |
| `visual` | A picture that fills the slide, placed by hand on the 1920×1080 canvas |
| `takeaway` | The closing sentence, with `data-theme="cover"` |

- **Give each slide one main object, and make it large.** Show the real thing: the app, the review, the receipt, the message. Three small cards in a row is the layout to avoid.
- **Show the app in a frame.** `.phone` and `.browser` hold a `.screen`. Add `.is-draft` for an app that is only imagined.
- For `visual` slides, place pieces with `.abs` and inline positions. `.desk` is the grey ground, `.paper` a real document, `.huge` the number a slide is about and `.stamp` a mark across a paper.
- Add `data-theme="cover"` to the title and takeaway slides, and `data-theme="ink"` (dark) to section breaks.
- Write sizes in `px`, never `vw`: body text at least 28px, labels at least 22px.
- Use `.step` to reveal things one at a time. A `.link` appears with the node it points at.
- In `prompt` slides, put `<mark>` around the words that matter. In `code` slides, count blank lines when you set `data-lines="4-6"`.
- Open with the strongest true thing you can show. Lesson 1.1 shows real products on slide 2, and explains nothing until slide 3.
- A picture that another lesson already has can be used from there: `../../01-portfolio-strategy/slides/assets/name.jpg`. Don’t copy it.
- Say when a slide’s facts were checked, in the notes or on the slide, if they can change.
- Add short speaker notes in `<aside class="notes">`. The video gets its own script.
- Look at every slide before calling a deck done:

  ```bash
  pnpm look core/01-maker-mindset/01-portfolio-strategy
  ```

  This photographs each slide with its steps shown, makes contact sheets in `.look/`, and fails on text that is too small, clipped, off the slide or on top of other text. It can't judge whether a slide is clear or good-looking, so open the pictures. Then use `pnpm slides:dev` to click through the steps and check the overview (`O`) and notes (`N`).
- Look at the lesson page on a phone-sized screen too, with `pnpm site:dev` running. Decks are copied when the site starts, so restart it after changing one. If port 3000 is taken, for example by another course's site, the preview uses the next port: open the address it prints.

  ```bash
  pnpm look http://localhost:3000/courses/beginners/core/01-maker-mindset/<lesson>/ --width 390
  ```

## Step 4: Make the video (`video/`)
**The video is a film, not an animated slideshow.** It keeps the lesson's one idea, worked example, colour meanings and takeaway. Everything else is open: choose the storyline, pictures, camera and sound that teach the idea best, and use the full range of motion design and HyperFrames. If a scene looks like a slide with fades, redesign it.

When a lesson's tutorial and slides are approved, scaffold its `video/` project first:

```bash
pnpm new:video core/01-maker-mindset/01-portfolio-strategy
```

This copies a small working film from `templates/lesson/video/`, puts in the lesson title and takeaway, and sets `deliverables.video: true` in `lesson.yaml`. Until this repo has a finished film, learn from the [pilot film](https://github.com/iSerter/ai-native-engineer-course/tree/main/modules/core/01-ai-native-mindset/lessons/01-probabilistic-vs-deterministic/video) of ai-native-engineer-course. Then:

1. **Write three storylines first, in words only.** They should be three different films. Pick one and keep the others in `STORYLINES.md`. Then write the script in `narration.json` and the look, motion and shots in `SPEC.md`.
2. **Build the scenes under `video/compositions/`:**
   - One scene per `<template>` file with matching host `id`, `data-composition-id`, and `window.__timelines["<id>"]`.
   - Use `fromTo` tweens (never `from`), animate inner elements (never `display`/`visibility`/`autoAlpha` on `.clip`), keep text inside the 80% title-safe box, and use the bundled fonts (`Bricolage Grotesque`, `Inter`, `JetBrains Mono`).
   - To draw a line on, use `pathLength="1000"` and tween `strokeDashoffset` from 1000 to 0. With `pathLength="1"` the line pops in at the end instead.
   - Keep all asset paths local (`assets/...`). `pnpm tokens:sync` copies the design tokens and the fonts into every video project; run it if either changes. Text measured for a mark or mask needs `font-optical-sizing: none`, as in the pilot film.
3. **Voice, timing and sound come from three files in `video/`:**
   - `narration.json` is the script. `[refund]refund` names the moment a word is spoken, and scenes ask for `cue("refund")` instead of a number. `pnpm video:voice <lesson>` makes several takes of each line with local Voicebox, keeps the one that best matches the script, and writes `assets/cues.js`, `captions.vtt` and the clips in `index.html`. Change a line, run it again, and the film retimes itself.
   - **Before the voice exists**, `pnpm video:voice <lesson> --draft` writes estimated timings, so scenes can be designed straight away. It won't overwrite a real voice.
   - `sound.json` is the music and effects plan, placed by the same cues. `STABLE_AUDIO_DIR=<checkout> pnpm video:music <lesson>` makes the sounds with local Stable Audio 3. Every effect needs a visible cause.
   - Audio files are not in git. Back up `assets/audio/` with the rendered video, because a new take never sounds the same.
   - **Licence:** Stable Audio 3 uses the [Stability AI Community License](https://stability.ai/community-license-agreement). Commercial use is free under US$1M in annual revenue but needs registration with Stability AI. You own what you generate. Read the current terms before a commercial release.
4. **Verify before rendering:**
   ```bash
   pnpm video:check modules/<track>/<module>/lessons/<lesson>/video
   pnpm video:snapshot modules/<track>/<module>/lessons/<lesson>/video --at 2,8,14
   pnpm video:preview modules/<track>/<module>/lessons/<lesson>/video
   ```
5. **Render when approved:**
   ```bash
   npx --yes hyperframes render modules/<track>/<module>/lessons/<lesson>/video --quality delivery -o out.mp4
   ```
   *(Rendered `.mp4` files are `.gitignore`d by default; distribute via releases or object storage.)*
6. **Check the rendered file, not only the preview.** Look at frames taken from the MP4 (fonts can differ from snapshots), transcribe it against `narration.json`, and measure it: −16 to −14 LUFS, true peak at or below −1 dB.

## Step 5: Set the status

```bash
pnpm lesson:status core/01-maker-mindset/01-portfolio-strategy in_review   # one lesson
pnpm lesson:status core/01-maker-mindset in_review                         # a whole module
pnpm validate
```

A lesson goes `planned` → `drafting` → `in_review` → `published`. Only Ilyas publishes. The command updates `lesson.yaml` and every `course.yaml` that lists the lesson.

`pnpm validate` checks the manifests, that ids match their folders and tracks, missing files, links in slides and tutorials, the takeaway in all its places, comments left over from the template, matching statuses, and that every video has the current design tokens.

The website shows a lesson once it is `published`. After uploading a video to YouTube, add its id to `lesson.yaml` as `youtube_id` and the lesson page shows it. See [website/README.md](../../website/README.md).
