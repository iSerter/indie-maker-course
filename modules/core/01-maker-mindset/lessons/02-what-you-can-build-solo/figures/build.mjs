#!/usr/bin/env node
/** Draws this lesson's figures. Run: node figures/build.mjs */
import { C, box, figures, icon, text } from "../../../../../../packages/figures/figure.mjs";

const save = figures(import.meta.dirname);

// Each row: icon, shape, and the gates between the finished product and a stranger (words, colour)
const rows = [
  ["app-window", "Website", []],
  ["desktop", "Computer app", [["A warning that it", "may not be safe", "risk"]]],
  ["puzzle-piece", "Chrome extension", [["One-time", "fee", "money"], ["Review: days,", "sometimes weeks", "line"]]],
  ["device-mobile", "iPhone app", [["$99", "every year", "money"], ["Review: usually", "under 2 days", "line"]]],
  ["device-mobile", "Android app", [["$25", "once", "money"], ["12 testers", "for 14 days", "audience"], ["Review: usually", "7 days or less", "line"]]],
];
const X = 390;
const END = 1130;
const GATE = 212;

save("shapes-and-gates.svg", 1200, 800, "Five ways to release one product, and what stands between each and a stranger", [
  text(50, 58, "Your finished product", { size: 24, weight: 600, fill: C.productInk }),
  text(1150, 58, "A stranger", { size: 24, weight: 600, fill: C.audienceInk, anchor: "end" }),
  rows.map(([name, shape, gates], i) => {
    const y = 86 + i * 134;
    const mid = y + 50;
    return [
      icon(name, 50, y, 100),
      text(170, mid + 9, shape, { size: 25, weight: 600, fill: C.ink }),
      `<path d="M${X} ${mid}H${END - 34}" stroke="${C.product}" stroke-width="5" stroke-linecap="round"/>`,
      `<circle cx="${END}" cy="${mid}" r="18" fill="${C.audience}"/>`,
      gates.map(([a, b, tone], g) => {
        const x = X + 20 + g * (GATE + 14);
        const [stroke, fill, ink] = tone === "line" ? [C.line, C.panel, C.ink] : [C[tone], C[`${tone}Soft`], C[`${tone}Ink`]];
        return [box(x, y + 6, GATE, 88, { r: 16, fill, stroke }), text(x + GATE / 2, mid - 5, a, { size: 22, weight: 600, fill: ink, anchor: "middle" }), text(x + GATE / 2, mid + 25, b, { size: 22, weight: 600, fill: ink, anchor: "middle" })];
      }),
      gates.length ? [] : text((X + END) / 2 - 20, mid - 20, "Send the address", { size: 24, weight: 600, fill: C.productInk, anchor: "middle" }),
    ];
  }),
  text(50, 772, "December 2026. The Android testing rule is for new personal accounts.", { size: 22, fill: C.muted }),
]);
console.log("✓ 1 figure");
