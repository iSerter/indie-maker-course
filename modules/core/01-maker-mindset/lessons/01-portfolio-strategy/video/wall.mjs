#!/usr/bin/env node
/**
 * Writes the wall of products into every scene that has a wall block, so all scenes share one layout.
 * Run: node wall.mjs   (again after `pnpm video:voice`, because clips last as long as their scene)
 *
 * The wall is 7 by 6 cells of 400×225 with gaps of 24: sixteen products that were kept, ten that were
 * dropped, and one empty place for the next.
 */
import fs from "node:fs";
import path from "node:path";

const HERE = import.meta.dirname;
const { scenes } = JSON.parse(fs.readFileSync(path.join(HERE, "assets", "timing.json"), "utf8"));

/** id: [column, row, columns, rows, kind, clip length or picture] */
const TILES = {
  kut: [0, 0, 2, 2, "clip", 18.3],
  maha: [2, 1, 2, 2, "clip", 18.6],
  arcana: [4, 0, 1, 3, "clip", 15],
  startup: [4, 3, 2, 2, "clip", 18.3],
  udeha: [1, 3, 1, 2, "clip", 18.9],
  mograph: [2, 0, 1, 1, "still"],
  social: [5, 0, 1, 1, "still"],
  posts: [1, 2, 1, 1, "still"],
  epic: [0, 3, 1, 1, "icon"],
  lead: [6, 3, 1, 1, "still"],
  scout: [2, 4, 1, 1, "still"],
  niche: [0, 5, 1, 1, "still"],
  repurpose: [2, 5, 1, 1, "still"],
  listing: [3, 5, 1, 1, "icon"],
  meme: [5, 5, 1, 1, "still"],
  wplead: [6, 5, 1, 1, "still"],
  d1: [3, 0, 1, 1, "dropped"],
  d2: [6, 0, 1, 1, "dropped"],
  d3: [0, 2, 1, 1, "dropped"],
  d4: [2, 3, 1, 1, "dropped"],
  d5: [0, 4, 1, 1, "dropped"],
  d6: [3, 4, 1, 1, "dropped"],
  d7: [6, 4, 1, 1, "dropped"],
  d8: [1, 5, 1, 1, "dropped"],
  d9: [4, 5, 1, 1, "dropped"],
  big: [5, 1, 2, 2, "dropped"],
  empty: [3, 3, 1, 1, "empty"],
};

function tile(prefix, id, [col, row, cols, rows, kind, length], duration, { clips = null, offset = 0, offsets = {} } = {}) {
  const box = `left: ${col * 424}px; top: ${row * 249}px; width: ${cols * 424 - 24}px; height: ${rows * 249 - 24}px`;
  let inside = "";
  if (kind === "clip" && clips && !clips.includes(id)) inside = `<img src="assets/stills/${id}.jpg" alt="" />`;
  else if (kind === "clip") {
    for (let at = 0, n = 1, from = offsets[id] ?? offset; at < duration - 0.05; n++, from = 0) {
      const lasts = Math.min(length - from, duration - at);
      inside += `\n          <video id="${prefix}-${id}-v${n}" class="clip" src="assets/footage/${id}.mp4" muted playsinline data-start="${at.toFixed(3)}" data-duration="${lasts.toFixed(3)}" data-media-start="${from}" data-hf-media-start-basis="local" data-track-index="${n}"></video>`;
      at += lasts;
    }
  } else if (kind === "still") inside = `<img src="assets/stills/${id}.jpg" alt="" />`;
  else if (kind === "icon") inside = `<img class="app" src="assets/stills/${id}.png" alt="" />`;
  else if (kind === "dropped") {
    const big = cols > 1;
    inside = `<i class="blank"><b></b><b></b><b></b></i><svg class="off" viewBox="0 0 ${cols * 424 - 24} ${rows * 249 - 24}"><rect x="4" y="4" width="${cols * 424 - 32}" height="${rows * 249 - 32}" rx="${big ? 20 : 18}" /><path d="${big ? "M352 177l120 120m0-120l-120 120" : "M164 76l72 72m0-72l-72 72"}" /></svg>`;
  }
  return `        <div id="${prefix}-${id}" class="tile is-${kind}" style="${box}">${inside}</div>`;
}

/** Clips that only play outside the wall, with their lengths */
const LENGTHS = { quiz: 14, web: 20 };

/** Clips outside the wall: a block of <video> tags that together last as long as the scene. */
const videos = (id, clip, duration, from) => {
  const length = TILES[clip]?.[5] ?? LENGTHS[clip];
  let tags = "";
  for (let at = 0, n = 1; at < duration - 0.05; n++, from = 0) {
    const lasts = Math.min(length - from, duration - at);
    tags += `<video id="${id}-v${n}" class="clip" src="assets/footage/${clip}.mp4" muted playsinline data-start="${at.toFixed(3)}" data-duration="${lasts.toFixed(3)}" data-media-start="${from}" data-hf-media-start-basis="local" data-track-index="${n}"></video>`;
    at += lasts;
  }
  return tags;
};

for (const file of fs.readdirSync(path.join(HERE, "compositions"))) {
  const full = path.join(HERE, "compositions", file);
  const html = fs.readFileSync(full, "utf8");
  const { duration } = scenes.find((s) => s.id === path.basename(file, ".html"));
  const filled = html.replace(/<!-- clip (\S+) (\S+) (\S+) -->[\s\S]*?<!-- \/clip -->/g, (_, id, clip, from) => `<!-- clip ${id} ${clip} ${from} -->${videos(id, clip, duration, Number(from))}<!-- /clip -->`);
  if (filled !== html) fs.writeFileSync(full, filled);
  const block = html.match(/( *)<!-- wall:start (\{.*?\}) -->[\s\S]*?<!-- wall:end -->/);
  if (!block) continue;
  const options = JSON.parse(block[2]);
  const tiles = Object.entries(TILES).map(([id, spec]) => tile(options.prefix, id, spec, duration, options));
  fs.writeFileSync(full, html.replace(block[0], () => `${block[1]}<!-- wall:start ${block[2]} -->\n${tiles.join("\n")}\n${block[1]}<!-- wall:end -->`));
  console.log(`✓ ${file}`);
}
