#!/usr/bin/env node
/** Draws this lesson's figures. Run: node figures/build.mjs */
import { C, arrow, box, figures, text } from "../../../packages/figures/figure.mjs";

const save = figures(import.meta.dirname);

const guesses = ["Streaks", "Themes", "Easier start", "Badges", "Weekly report"];

save("one-stranger.svg", 1200, 560, "Five guesses, one stranger, one thing to build", [
  text(40, 60, "Your guesses", { size: 26, weight: 600, fill: C.draftInk }),
  guesses.map((name, i) => [
    box(40, 90 + i * 88, 320, 68, { stroke: C.draft, fill: C.draftSoft, dash: true }),
    text(200, 133 + i * 88, name, { size: 25, fill: C.draftInk, anchor: "middle" }),
  ]),
  arrow(385, 300, 480, 300, C.muted),
  text(600, 60, "One stranger", { size: 26, weight: 600, fill: C.audienceInk, anchor: "middle" }),
  `<circle cx="600" cy="300" r="105" fill="${C.audienceSoft}" stroke="${C.audience}" stroke-width="4"/>`,
  `<circle cx="600" cy="268" r="28" fill="${C.audience}"/><path d="M546 352a54 46 0 0 1 108 0Z" fill="${C.audience}"/>`,
  text(600, 446, "“How do I start it?”", { size: 25, anchor: "middle" }),
  arrow(720, 300, 815, 300, C.product),
  text(1000, 60, "What you build next", { size: 26, weight: 600, fill: C.productInk, anchor: "middle" }),
  box(840, 240, 320, 120, { stroke: C.product, fill: C.product, r: 60 }),
  text(1000, 312, "Easier start", { size: 32, weight: 600, fill: "#fff", anchor: "middle" }),
]);
console.log("✓ 1 figure");
