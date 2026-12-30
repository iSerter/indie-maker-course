#!/usr/bin/env node
/** Draws this lesson's figures. Run: node figures/build.mjs */
import { C, figures, icon, text } from "../../../../../../packages/figures/figure.mjs";

const save = figures(import.meta.dirname);

// Two years, left to right. Both rows use the same scale.
const LEFT = 50;
const WIDTH = 1100;
const bets = [
  ["note-pencil", "Nobody came"],
  ["magic-wand", "Wrong people"],
  ["plant", "Too slow"],
  ["paint-brush", "Used once"],
  ["puzzle-piece", "They came back"],
];
const step = WIDTH / bets.length;

/** An answer: an orange dot on the line, with words under it. */
const answer = (x, y, words, drop = 48) => [
  `<circle cx="${x}" cy="${y}" r="13" fill="${C.audience}" stroke="#fff" stroke-width="4"/>`,
  text(x, y + drop, words, { size: 23, weight: 600, fill: C.audienceInk, anchor: "end" }),
];
const line = (x1, x2, y, color, dash) =>
  `<path d="M${x1} ${y}H${x2}" stroke="${color}" stroke-width="6" stroke-linecap="round"${dash ? ' stroke-dasharray="4 16"' : ""}/>`;

save("same-two-years.svg", 1200, 760, "Two years spent on one dream app gives one answer. The same two years spent on five small products gives five", [
  text(LEFT, 62, "One dream app", { size: 30, weight: 600, fill: C.draftInk }),
  icon("notebook", LEFT, 92, 170),
  line(LEFT + 200, LEFT + WIDTH - 30, 177, C.draft, true),
  text(LEFT + 640, 146, "still a guess", { size: 24, fill: C.draftInk, anchor: "middle" }),
  answer(LEFT + WIDTH, 177, "“I’d only use the timer”"),

  text(LEFT, 372, "Five small products", { size: 30, weight: 600, fill: C.productInk }),
  bets.map(([name, words], i) => {
    const x = LEFT + i * step;
    return [icon(name, x, 402, 116), line(x + 136, x + step - 34, 460, C.product), answer(x + step - 14, 460, words, 102)];
  }),

  `<path d="M${LEFT} 640H${LEFT + WIDTH}M${LEFT} 628v24M${LEFT + WIDTH / 2} 628v24M${LEFT + WIDTH} 628v24" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/>`,
  text(LEFT, 688, "Today", { size: 23, fill: C.muted }),
  text(LEFT + WIDTH / 2, 688, "1 year", { size: 23, fill: C.muted, anchor: "middle" }),
  text(LEFT + WIDTH, 688, "2 years", { size: 23, fill: C.muted, anchor: "end" }),
  `<circle cx="${LEFT + 11}" cy="725" r="10" fill="${C.audience}"/>`,
  text(LEFT + 34, 733, "An answer from strangers. These are made-up examples", { size: 23, fill: C.audienceInk }),
]);
console.log("✓ 1 figure");
