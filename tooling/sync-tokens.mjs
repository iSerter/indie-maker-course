#!/usr/bin/env node
/**
 * Generates packages/design-tokens/tokens.css from tokens.json, then copies the tokens and
 * fonts into the video template and every lesson's video, so each project renders on its own.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderTokensCss, syncVideoDesign, TOKENS_CSS_PATH } from "../packages/design-tokens/build.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const css = renderTokensCss();
fs.writeFileSync(TOKENS_CSS_PATH, css, "utf8");
console.log(`✓ Generated ${path.relative(REPO_ROOT, TOKENS_CSS_PATH)}`);

function findVideoDirs(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".hyperframes") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "video" && fs.existsSync(path.join(full, "index.html"))) {
        results.push(full);
      } else {
        findVideoDirs(full, results);
      }
    }
  }
  return results.sort();
}

const targets = [
  ...findVideoDirs(path.join(REPO_ROOT, "templates")),
  ...findVideoDirs(path.join(REPO_ROOT, "modules")),
];

for (const videoDir of targets) {
  syncVideoDesign(videoDir);
  console.log(`✓ Synced ${path.relative(REPO_ROOT, videoDir)}`);
}

console.log(`\nSynced design tokens to ${targets.length} HyperFrames video project(s).`);
