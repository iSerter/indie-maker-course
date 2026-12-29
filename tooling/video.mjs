#!/usr/bin/env node
/**
 * Convenience wrapper around `npx --yes hyperframes <subcommand>`.
 * Accepts either a lesson folder (auto-resolves `<lesson>/video`) or a video folder directly.
 *
 * Examples:
 *   pnpm video:check templates/lesson/video
 *   pnpm video:snapshot templates/lesson/video --at 2,8,13
 *   pnpm video:preview templates/lesson/video
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const [subcommand, targetArg, ...rest] = process.argv.slice(2);

if (!subcommand || !targetArg) {
  console.error("Usage: node tooling/video.mjs <check|lint|preview|snapshot> <lesson-or-video-dir> [extra flags]");
  process.exit(1);
}

let videoDir = path.resolve(targetArg);
if (fs.existsSync(path.join(videoDir, "video", "index.html"))) {
  videoDir = path.join(videoDir, "video");
}

if (!fs.existsSync(path.join(videoDir, "index.html"))) {
  console.error(`✗ No HyperFrames index.html found in ${videoDir}`);
  process.exit(1);
}

const hfArgs = ["--yes", "hyperframes", subcommand, videoDir, ...rest];
if (subcommand === "check" && !rest.includes("--json")) {
  hfArgs.push("--json");
}

const result = spawnSync("npx", hfArgs, { stdio: "inherit" });
process.exit(result.status ?? 1);
