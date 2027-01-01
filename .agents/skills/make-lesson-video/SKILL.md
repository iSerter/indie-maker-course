---
name: make-lesson-video
description: Makes or revises the narrated HyperFrames film for a course lesson in this repo, from storyline and script to voice, sound and render. Use when asked for a lesson's video, storyboard, narration or sound. Don't use for slides or tutorials (use write-lesson).
---

# Make a lesson video

The commands and file formats are in step 4 of `docs/architecture/authoring-and-production-workflow.md`. If the HyperFrames skills are installed, load `hyperframes` too. Start only when the lesson's tutorial and slides are approved.

Learn from the first film, [The wall](../../../modules/core/01-maker-mindset/lessons/01-portfolio-strategy/video/SPEC.md) (lesson 1.1). Read its `STORYLINES.md`, `SPEC.md`, `REVIEW.md`, `narration.json` and two of its scenes. Each film gets its own story and pictures, so copy how it is made, not what it shows.

## 1. Story, in words only

Write three storylines that are three different films. Judge each one: would a stranger keep watching after five seconds, and does the picture itself prove the idea? Let Ilyas pick, unless they asked you to go ahead. Don't start from the slides.

Real footage of Ilyas's games is in each game's own repo, `../<Game>/demo/`; its `record_demo.sh` records more. If the video file is missing, run the script.

Prefer a real case of Ilyas's to an invented one, even when it shows what went wrong. Ask for the facts and put them in `courses/beginners/project.md` first. They turned down a made-up planner app in film 1.

These films are for people who don't code, so show the app, the person or the money, not boxes with labels.

## 2. Script

Write `narration.json` for the ear: short sentences, one thought each, about 150 words a minute. Read it aloud in your head. Mark the words that pictures wait for, like `[ticket]ticket`. Then run `pnpm video:voice <lesson> --draft` for estimated timings.

## 3. Pictures

Write `SPEC.md`, then build one scene at a time.

- The first frame is already a strong picture, not an empty page.
- The main object fills at least 40% of the frame. Nothing is smaller than 40 px.
- Something changes when the voice names it. Ask for `cue("name")`, never a number of seconds.
- Scenes hand over through something on screen. Use hard cuts sparingly.
- If a scene could be a slide with fades, redesign it.

- `film.moves(tl)` has the shared entrances. A thing parked to the right of the frame comes back into view when its layer slides left, so hide it once it has gone.
- Give the first word of a scene a picture. Scenes that wait for a later cue open on an empty frame.

To see scenes before the voice is ready, copy the video folder to a scratch folder and time it there with `--draft` estimates.

Look at snapshots after each scene: the middle, and 0.2 s either side of every cut.

## 4. Voice and sound

Run `pnpm video:voice`, then plan `sound.json` and run `pnpm video:music`. Every effect needs a visible cause. Let the music almost disappear when a line needs silence.

You may not be able to hear the result. Measure pace, loudness and the transcript, and say clearly that nobody has listened to it yet.

## 5. Check, then stop

1. `pnpm video:check` has no errors, and each warning is fixed or explained.
2. View the whole film as snapshots, and once at phone size.
3. Write `REVIEW.md`: what was measured, what wasn't, and the weakest shot.
4. Show Ilyas the preview. Render only when they approve.
5. After rendering, check the MP4 itself: look at frames, transcribe it scene by scene (Whisper skips words in long files) and measure loudness. Fonts can differ from the preview.

Never commit rendered videos or audio. Remind Ilyas to back up both.
