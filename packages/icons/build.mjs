#!/usr/bin/env node
/**
 * Draws the course's icons as app icons, in the concept colours from tokens.json.
 *
 *   pnpm icon                     draws every icon in icons.json again
 *   pnpm icon rocket-launch product   adds or recolours one (browse https://phosphoricons.com, "fill" weight)
 *
 * An icon has one colour everywhere: its concept. `draft` icons are dashed, because they are only ideas.
 * Glyphs are Phosphor Icons, MIT licence, see LICENSE-Phosphor.txt. Their paths are kept in icons.json.
 */

import fs from "node:fs";
import path from "node:path";

const DIR = import.meta.dirname;
const LIST = path.join(DIR, "icons.json");
const { light } = JSON.parse(fs.readFileSync(path.join(DIR, "..", "design-tokens", "tokens.json"), "utf8")).themes;
const icons = fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST, "utf8")) : {};

const [name, concept = "product"] = process.argv.slice(2);
if (name) {
  if (!light.semantic[concept]) throw new Error(`Unknown concept "${concept}". Use one of: ${Object.keys(light.semantic).join(", ")}`);
  const res = await fetch(`https://api.iconify.design/ph/${encodeURIComponent(name)}-fill.svg`);
  const glyph = res.ok ? (await res.text()).match(/^<svg[^>]*>(.*)<\/svg>\s*$/s)?.[1] : null;
  if (!glyph) throw new Error(`No Phosphor icon called "${name}"`);
  icons[name] = { concept, glyph };
  fs.writeFileSync(LIST, `${JSON.stringify(Object.fromEntries(Object.entries(icons).sort()), null, 2)}\n`);
}

/** A 160px tile. `at` places it inside a larger drawing. */
function tile(id, glyph, { fill, line, color, dashed = false, at = "" }) {
  const face = dashed
    ? `<rect x="3" y="3" width="154" height="154" rx="37" fill="${fill}" stroke="${line}" stroke-width="4" stroke-dasharray="12 10.4" stroke-linecap="round"/>`
    : `<rect width="160" height="160" rx="38" fill="${fill}"/><rect width="160" height="160" rx="38" fill="url(#${id}-light)"/>`;
  return `<g${at}>${face}<svg x="38" y="38" width="84" height="84" viewBox="0 0 256 256" color="${color}">${glyph}</svg></g>`;
}
const shine = (id) => `<defs><linearGradient id="${id}-light" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;

for (const [id, icon] of Object.entries(icons)) {
  const c = light.semantic[icon.concept];
  const look = icon.concept === "draft" ? { fill: c.soft, line: c.base, color: c.ink, dashed: true } : { fill: c.base, color: "#fff" };
  fs.writeFileSync(path.join(DIR, `${id}.svg`), svg(160, 160, shine(id) + tile(id, icon.glyph, look)));
}

/**
 * Cover art for cobalt slides and the website: nine small bets. The ones in `shipped` are solid.
 */
function bets(file, shipped) {
  const grid = ["notebook", "music-notes", "rocket-launch", "camera", "timer", "barbell", "currency-circle-dollar", "cooking-pot", "airplane-tilt"];
  const tiles = grid.map((id, i) => {
    const at = ` transform="translate(${(i % 3) * 192} ${Math.floor(i / 3) * 192})"`;
    const real = shipped.includes(id);
    return tile("bets", icons[id].glyph, real
      ? { fill: "#fff", color: icons[id].concept === "money" ? light.semantic.money.base : light.semantic.product.base, at }
      : { fill: "#fff1", line: "#ffffff8c", color: "#ffffff8c", dashed: true, at });
  });
  fs.writeFileSync(path.join(DIR, file), svg(544, 544, shine("bets") + tiles.join("")));
}
if (["notebook", "timer", "airplane-tilt"].every((id) => icons[id])) {
  bets("cover-three-shipped.svg", ["rocket-launch", "timer", "currency-circle-dollar"]);
  bets("cover-one-shipped.svg", ["timer"]);
}
console.log(`✓ ${Object.keys(icons).length} icons`);
