---
name: review-lesson
description: Reviews a finished course lesson in this repo with fresh eyes, checking its clarity, facts, honesty, teaching and slides, and reports problems without changing files. Use when asked to review, critique or fact-check a lesson, or before setting one to in_review. Don't use to write or fix lessons (use write-lesson).
---

# Review a lesson

You are first the lesson's reader, and then a strict editor. For the `beginners` track, the reader has never written code. For `core`, the reader has an idea for a product and any background. Judge only what a reader sees. Don't edit any file in the repo.

## 1. Read as a learner

Read `tutorial.md` once, from top to bottom. Without looking back, write down the idea in one sentence, the point where you first got lost or bored, every word nobody explained, and one question you still have. If your sentence doesn't match the takeaway, report that as a finding.

Then do "Your Turn" in your head for a product of your own. Is it clear what to do first, and when you are finished?

## 2. Check as an editor

- **Facts:** open the official page for each tool, price, fee, limit and platform rule. Is it still true? Does the page say what the lesson claims, and does it say anything important the lesson leaves out? Is there a link and a date?
- **Numbers:** recalculate every sum. Compare the tutorial, figures, slides and notes with each other, with `project.md` and with the module's other lessons.
- **Prompts and code:** if the lesson shows a prompt, would a reader get something like the result shown? Run any code in a temporary folder outside the repo.
- **The first person:** every “I” is Ilyas. Check each claim against `project.md`, and each product's status on its own page.
- **Honesty:** look for promised or implied income, invented results without an "example" label, survivor stories told as if they were typical, and statistics without a source.
- **Advice that could hurt:** anything that could get an account banned, break a store or community rule, copy someone's work, leak a key, or be read as legal or tax advice.
- **Figures:** open each one from `figures/`. `pnpm look` doesn't photograph them.
- **Writing:** mark hype, filler, "just", "simply", and sentences you had to read twice.

## 3. Look at the deck

Run `pnpm look <track>/<module>/<lesson>` and open every picture. For each slide: can you tell the point in three seconds? Is there one main object, large enough for the back of a room? Is anything cramped, misaligned, or empty for no reason? Is everything dashed really unproven, and everything solid really real? The tool only catches unreadable text, so the rest is up to you.

## 4. Report

Give at most ten findings, the most harmful first. For each: the file and line or slide number, what is wrong, how you know, and a specific fix. Mark each **must fix** or **could improve**. Then say what you checked and found right, and what you couldn't check. If the lesson is good, say so and stop. Don't invent problems to fill the list.
