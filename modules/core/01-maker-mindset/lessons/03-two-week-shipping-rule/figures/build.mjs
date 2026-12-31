#!/usr/bin/env node
/** Draws this lesson's figures. Run: node figures/build.mjs */
import { C, box, figures, text } from "../../../../../../packages/figures/figure.mjs";

const save = figures(import.meta.dirname);

const LEFT = 40;
const CELL = 104;
const GAP = 12;
const x = (day) => LEFT + ((day - 1) % 7) * (CELL + GAP);
const y = (day) => (day > 7 ? 330 : 84);
const width = (days) => days * (CELL + GAP) - GAP;
const RIGHT = LEFT + width(7);

/** A step of the plan, as wide as the days it takes. Dashed: the timer isn't built yet. */
const step = (day, days, a, b) => {
  const middle = x(day) + width(days) / 2;
  const top = y(day) + 88;
  const label = { size: 24, weight: 600, fill: C.draftInk, anchor: "middle" };
  return [
    box(x(day), top, width(days), 104, { r: 18, fill: C.draftSoft, stroke: C.draft, dash: true }),
    text(middle, top + 46, a, label),
    text(middle, top + 76, b, label),
  ];
};
/** A feature that didn't make it: tilted and falling. */
const cut = (cx, cy, tilt, words, w) =>
  `<g transform="translate(${cx} ${cy}) rotate(${tilt})">${box(-w / 2, -32, w, 64, { r: 16, fill: "#fff", stroke: C.draft, dash: true })}${text(0, 8, words, { size: 24, weight: 600, fill: C.draftInk, anchor: "middle" })}</g>`;

save("fourteen-days.svg", RIGHT + LEFT, 780, "Fourteen days with a fixed end. Extra features fall below the line", [
  text(LEFT, 52, "An example plan for the timer", { size: 28, weight: 600, fill: C.ink }),
  text(RIGHT, 52, "Day 14 doesn’t move", { size: 26, weight: 600, fill: C.productInk, anchor: "end" }),
  Array.from({ length: 14 }, (_, i) => {
    const day = i + 1;
    const last = day === 14;
    return [
      box(x(day), y(day), CELL, 76, { r: 18, fill: last ? C.product : C.panel, stroke: last ? C.product : C.line }),
      text(x(day) + CELL / 2, y(day) + 49, String(day), { size: 30, weight: 600, fill: last ? "#fff" : C.muted, anchor: "middle" }),
    ];
  }),
  step(1, 3, "Counts down", "and pauses"),
  step(4, 3, "Rings, keeps time,", "works offline"),
  step(7, 1, "Goes", "online"),
  step(8, 3, "One stranger tries it.", "Fix one thing"),
  step(11, 2, "Looks", "cared for"),
  step(13, 1, "Empty", "day"),
  step(14, 1, "Tell", "people"),
  `<path d="M${LEFT} 558H${RIGHT}" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`,
  cut(130, 622, -7, "Statistics", 160),
  cut(296, 664, 5, "Streaks", 140),
  cut(450, 618, -4, "Themes", 140),
  cut(612, 666, 7, "Accounts", 150),
  cut(764, 620, -6, "Settings", 146),
  text(LEFT, 752, "Left out on purpose, until somebody asks", { size: 25, fill: C.draftInk }),
]);
console.log("✓ 1 figure");
