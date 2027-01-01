#!/usr/bin/env node
/** Draws this lesson's figures. Run: node figures/build.mjs */
import { C, figures, icon, text } from "../../../../../../packages/figures/figure.mjs";

const save = figures(import.meta.dirname);

// Time, left to right. Both rows use the same scale.
const LEFT = 50;
const WIDTH = 1100;
const bets = ["note-pencil", "magic-wand", "plant", "paint-brush", "puzzle-piece"];
const step = WIDTH / bets.length;

/** An answer: an orange dot on the line. */
const answer = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="${C.audience}" stroke="#fff" stroke-width="4"/>`;
const line = (x1, x2, y, color, dash) =>
  `<path d="M${x1} ${y}H${x2}" stroke="${color}" stroke-width="7" stroke-linecap="round"${dash ? ' stroke-dasharray="4 17"' : ""}/>`;

save("five-small-bets.svg", 1200, 640, "One big bet takes all the time and gives one answer. Five small bets take the same time and give five", [
  text(LEFT, 62, "One big bet", { size: 32, weight: 600, fill: C.draftInk }),
  icon("notebook", LEFT, 92, 170),
  line(LEFT + 200, LEFT + WIDTH - 36, 177, C.draft, true),
  text(LEFT + 640, 146, "still a guess", { size: 26, fill: C.draftInk, anchor: "middle" }),
  answer(LEFT + WIDTH - 17, 177),
  text(LEFT + WIDTH, 240, "one answer", { size: 26, weight: 600, fill: C.audienceInk, anchor: "end" }),

  text(LEFT, 352, "Five small bets, in the same time", { size: 32, weight: 600, fill: C.productInk }),
  bets.map((name, i) => {
    const x = LEFT + i * step;
    return [icon(name, x, 382, 122), line(x + 142, x + step - 48, 443, C.product), answer(x + step - 17, 443)];
  }),
  text(LEFT + WIDTH, 540, "five answers", { size: 26, weight: 600, fill: C.audienceInk, anchor: "end" }),
  `<circle cx="${LEFT + 13}" cy="600" r="12" fill="${C.audience}"/>`,
  text(LEFT + 38, 609, "People used it, and you learned something", { size: 26, fill: C.audienceInk }),
]);
console.log("✓ 1 figure");
