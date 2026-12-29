#!/usr/bin/env node
/**
 * Makes a lesson's music and sound effects with a local copy of Stable Audio 3 (Apple Silicon, MLX),
 * then places them on the timeline by cue. Reads video/sound.json; audio files are gitignored.
 *
 * Usage:
 *   pnpm video:music <lesson-or-video-dir> [--only <id>] [--fresh] [--place]
 *     --only   make one sound (an effect id, or "music")
 *     --fresh  make it again even if the file exists
 *     --place  make nothing: only write the sounds into index.html
 *
 * Environment: STABLE_AUDIO_DIR, the stable-audio-3 checkout (https://github.com/Stability-AI/stable-audio-3)
 * Licence notes are in docs/architecture/authoring-and-production-workflow.md.
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { resolveVideoDir } from "./lib/lesson.mjs";
import { syncIndex } from "./lib/video-sync.mjs";

const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const only = has("--only") ? args[args.indexOf("--only") + 1] : null;
const target = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--only");

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

const videoDir = target && resolveVideoDir(target);
if (!videoDir) fail("Usage: pnpm video:music <lesson-or-video-dir> [--only <id>] [--fresh] [--place]");
const soundPath = path.join(videoDir, "sound.json");
if (!fs.existsSync(soundPath)) fail(`Missing ${soundPath}`);
const sound = JSON.parse(fs.readFileSync(soundPath, "utf8"));
const audioDir = path.join(videoDir, "assets", "audio");
fs.mkdirSync(audioDir, { recursive: true });

const ffmpeg = (...rest) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...rest]);

function generate({ prompt, seconds, seed = 7, cfg }, out) {
  const home = process.env.STABLE_AUDIO_DIR;
  if (!home) fail("Set STABLE_AUDIO_DIR to your stable-audio-3 checkout");
  const cwd = path.join(home, "optimized", "mlx");
  if (!fs.existsSync(path.join(cwd, "sa3"))) fail(`No optimized/mlx/sa3 in ${home}`);
  const extra = cfg ? ["--cfg", String(cfg)] : [];
  const run = spawnSync("./sa3", ["--dit", "medium", "--decoder", "same-l", "--prompt", prompt, "--seconds", String(seconds), "--seed", String(seed), "--out", out, ...extra], { cwd, encoding: "utf8" });
  if (run.status !== 0 || !fs.existsSync(out)) fail(`Stable Audio failed:\n${run.stdout}\n${run.stderr}`);
}

/** Seconds until an effect first gets within 6 dB of its loudest moment: the part that must meet the picture. */
function hitTime(file) {
  const RATE = 8000;
  const pcm = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", file, "-ac", "1", "-ar", String(RATE), "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  const samples = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length >> 1);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  return samples.findIndex((s) => Math.abs(s) >= peak / 2) / RATE;
}

const jobs = [
  ...(sound.music ? [{ id: "music", ...sound.music }] : []),
  ...Object.entries(sound.effects || {}).map(([id, effect]) => ({ id, effect: true, ...effect })),
];
if (only && !jobs.some((job) => job.id === only)) fail(`No sound "${only}" in sound.json`);

for (const job of has("--place") ? [] : jobs) {
  if (only && job.id !== only) continue;
  const out = path.join(audioDir, job.effect ? `sfx-${job.id}.wav` : "music.wav");
  if (fs.existsSync(out) && !has("--fresh")) continue;
  const raw = `${out}.raw.wav`;
  generate(job, raw);
  if (job.effect) {
    // Start just before the hit, so a cue time is the moment it is heard
    const from = Math.max(0, hitTime(raw) - (job.attack ?? 0.03));
    const keep = job.keep ?? 1.2;
    ffmpeg("-ss", String(from), "-t", String(keep), "-i", raw, "-af", `afade=t=in:d=0.008,afade=t=out:st=${keep * 0.55}:d=${keep * 0.45},alimiter=limit=0.7`, "-ar", "48000", out);
    const peak = Number(spawnSync("ffmpeg", ["-hide_banner", "-i", out, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr.match(/max_volume: (-?[\d.]+)/)[1]);
    ffmpeg("-i", out, "-af", `volume=${-6 - peak}dB`, "-ar", "48000", raw);
  } else {
    ffmpeg("-i", raw, "-af", "loudnorm=I=-20:TP=-3:LRA=9", "-ar", "48000", `${out}.tmp.wav`);
    fs.renameSync(`${out}.tmp.wav`, raw);
  }
  fs.renameSync(raw, out);
  console.log(`✓ ${path.basename(out)}`);
}

syncIndex(videoDir);
console.log(`✓ Placed ${(sound.hits || []).length} effects`);
