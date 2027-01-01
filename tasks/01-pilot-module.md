# Task 1: Pilot module

Take Module 1, `core/01-maker-mindset`, all the way through, so the format is settled before it is repeated 39 times.

1. `01-portfolio-strategy` (5 min)
2. `02-what-you-can-build-solo` (4 min)
3. `03-two-week-shipping-rule` (3 min)

## Work

- [x] Settle the open questions at the top of the [curriculum](../docs/curriculum/beginners-curriculum.md)
- [x] Write lesson 1: tutorial, then slides. Ilyas approved it in December 2026
- [x] Record a demo of each game (in the games' own `demo/` folders) and show short clips in lesson 1's hook
- [x] Update the template, workflow guide and skills with what lesson 1 taught us
- [x] Write lessons 2 and 3. Both are in review
- [x] Give lesson 1 to two people who don't code, and note where they get lost
- [ ] Make the video for lesson 1 (*The wall*): third version, told through Udeha; render it once Ilyas approves
  - [ ] Ilyas reviews the third version, and we improve it
  - [ ] Record the voice again. Ilyas chose the Voicebox voice `Ilyas-English-Qwen` (January 2027): in `narration.json`, set `voice` to that name and `engine` to `qwen`. Voicebox uses the 1.7B model by default. The file still names `Ilyas-Speaking-English`, because the current recordings and timing were made with it
  - [ ] Before that, settle the pace. `tooling/voiceover.mjs` slows speech above 160 words a minute by up to 12%, and it did so to 50 of the 52 lines, which may be why the voice sounds odd. Ilyas hasn't compared the test clips yet (`video/renders/voice-test/`, not in git)
  - [ ] Record one scene first and let Ilyas hear it, then the rest. Record in a copy of the video folder, so the preview keeps working
- [ ] Make the video for lesson 2 (*The race*), after his notes on the first
- [ ] Make the video for lesson 3 (*The wall that moves*)
- [ ] Ilyas decides which lessons teach the product factory that lesson 1 promises (see the [curriculum](../docs/curriculum/beginners-curriculum.md))
- [ ] Ilyas sets the lessons to `published`

## Done when

Ilyas is happy for every other lesson to look and read like these.
