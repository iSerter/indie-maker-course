/**
 * Drawing helpers for tutorial figures, so every lesson's SVGs share one look.
 *
 *   import { C, arrow, box, figures, text } from "../../../../../../packages/figures/figure.mjs";
 *
 *   const save = figures(import.meta.dirname);
 *   save("name.svg", 1200, 500, "What the figure shows", [box(40, 50, 220, 120), text(68, 100, "Your app")]);
 *
 * Draw 1200 wide and keep text at 19 or larger: the website shows figures at about 60%.
 * Solid outlines are real: built, shipped or paid for. `dash: true` is not proven yet, and nothing else.
 */

import fs from "node:fs";
import path from "node:path";

const { light } = JSON.parse(fs.readFileSync(new URL("../design-tokens/tokens.json", import.meta.url), "utf8")).themes;

/**
 * Light-theme colours from packages/design-tokens/tokens.json. Each concept (product, draft, audience,
 * money, risk) has three: C.product for lines, C.productInk for text, C.productSoft for fills.
 */
export const C = {
  ink: light.text.primary, text: light.text.secondary, muted: light.text.muted, line: light.border.strong, panel: light.bg.surface,
  ...Object.fromEntries(Object.entries(light.semantic).flatMap(([name, c]) => [[name, c.base], [`${name}Ink`, c.ink], [`${name}Soft`, c.soft]])),
};

const SANS = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, Menlo, monospace";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export const text = (x, y, s, { size = 24, fill = C.text, weight = 400, anchor = "start", mono = false } = {}) =>
  `<text x="${x}" y="${y}" font-family="${mono ? MONO : SANS}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" xml:space="preserve">${esc(s)}</text>`;

export const box = (x, y, w, h, { r = 20, fill = "#fff", stroke = C.line, width = 3, dash = false } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash ? ' stroke-dasharray="12 10" stroke-linecap="round"' : ""}/>`;

export const arrow = (x1, y1, x2, y2, color = C.ink) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (d) => `${(x2 - 13 * Math.cos(a - d)).toFixed(1)} ${(y2 - 13 * Math.sin(a - d)).toFixed(1)}`;
  return `<path d="M${x1} ${y1}L${x2} ${y2}M${p(0.7)}L${x2} ${y2}L${p(-0.7)}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
};

/** An app icon from packages/icons/, drawn into the figure. */
export const icon = (name, x, y, size) =>
  fs.readFileSync(new URL(`../icons/${name}.svg`, import.meta.url), "utf8").replace('width="160" height="160">', `x="${x}" y="${y}" width="${size}" height="${size}">`).replaceAll(`${name}-light`, `${name}-${x}-${y}`).trim();

/** Returns save(name, width, height, title, parts), which writes an SVG next to the build script. */
export const figures = (dir) => (name, w, h, title, parts) =>
  fs.writeFileSync(
    path.join(dir, name),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">\n<rect width="${w}" height="${h}" rx="24" fill="#fff"/>\n${parts.flat(9).join("\n")}\n</svg>\n`
  );
