---
name: write-lesson
description: Writes or rewrites a course lesson in this repo, meaning its tutorial, figures and slide deck. Use when asked to write, draft, redo or improve a lesson or a module. Don't use for lesson videos (use make-lesson-video) or for judging a finished lesson (use review-lesson).
---

# Write a lesson

The rules are in `AGENTS.md` and steps 1–3 of `docs/architecture/authoring-and-production-workflow.md`. Read both first.

## 1. Learn the standard

Read one finished lesson in full: the tutorial, the figure script and the deck. `core/01-maker-mindset/01-portfolio-strategy` is the one Ilyas approved. Then read the lesson's row in the curriculum, `courses/<persona>/project.md` and the neighbouring lessons, so the example, names and numbers carry on.

## 2. Settle four things in a few lines

- **The failure:** what goes wrong for someone who doesn't know this? Choose something first-time makers really do.
- **The one idea.** If you need "and", it is two lessons.
- **The example:** one concrete moment with the focus timer that shows the failure and then the fix.
- **The takeaway:** one plain sentence that someone could repeat to a friend.

The curriculum's idea and picture are suggestions. Replace them if you have clearer ones.

## 3. Check before you write

- Open the official page for every tool, price, fee, limit and platform rule. Keep the link and the month.
- If the lesson shows a prompt or an app, run it and keep the real result. Don't imagine what an AI tool would answer.
- Do every sum with a script.
- Every “I” is Ilyas: take the facts from `project.md`, open each product's page or store listing again, and write the date. If a fact is missing, ask.
- If something surprises you, it probably belongs in the lesson.

## 4. Write the tutorial

- `pnpm new:lesson`, then fill in the template's six headings.
- Start with the failure. No introduction, no "in this lesson".
- Short sentences and common words. Explain a term the first time it appears, with something from everyday life if it helps.
- "Your Turn" is one action on the student's own product, 15 minutes or less, with a result they can see.
- Say what made it easier for Ilyas than for the reader, and where they broke the rule themselves.
- Label invented numbers as examples. Promise nothing about income.
- Draw figures with `figures/build.mjs`, and open them to check.
- Read it once as someone who has never coded, tired, on a phone. Cut whatever they would skip.

## 5. Build the deck

Six to ten slides that tell the same story in pictures. Plan them first: for each slide, one sentence for what it shows and one for what it proves. Each slide has one large main object, and the app itself is often the best one. Don't paste tutorial paragraphs. Put what the speaker says in the notes.

## 6. Check it

1. `pnpm look <track>/<module>/<lesson>`, then open **every** picture, not only the sheets. Fix and repeat.
2. Look at the lesson page at 1280 and 390 wide.
3. Ask the `lesson-reviewer` agent for a review. Tell it only which lesson to read. Without agents, start a new session and use `review-lesson`.
4. Fix what it finds and run the affected checks again.
5. `pnpm lesson:status <lesson> in_review`, `pnpm validate`, and tick the task file.

Stop at `in_review`. Tell Ilyas what you checked, what you didn't and what is left to decide.
