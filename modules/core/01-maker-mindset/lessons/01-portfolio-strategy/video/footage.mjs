#!/usr/bin/env node
/**
 * Cuts this film's footage and pictures into assets/footage/ and assets/stills/.
 * Run: node footage.mjs
 *
 * Clips come from the games' own demos and Udeha's screen recordings, in the repos beside this one.
 * They are not in git; the stills are. Pictures come from the public product pages on sagegrids.com.
 * Files that exist are kept: delete one to make it again.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";

const HERE = import.meta.dirname;
const REPOS = process.env.PRODUCTS_DIR || path.resolve(HERE, "../../../../../../..");
const SITE = "https://sagegrids.com/img/products";
const footage = path.join(HERE, "assets", "footage");
const stills = path.join(HERE, "assets", "stills");
fs.mkdirSync(footage, { recursive: true });
fs.mkdirSync(stills, { recursive: true });
const ffmpeg = (...args) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...args]);

// [name, source, filter]. A keyframe every half second, so seeking a frame is quick
const CLIPS = [
  ["maha", "Maha-Combat/demo/maha-combat-demo.mp4", "scale=1920:-2"],
  ["kut", "Kut-Combat/demo/kut-combat-demo.mp4", "scale=1920:-2"],
  ["startup", "Startup-Combat/demo/startup-combat-demo.mp4", "scale=1920:-2"],
  ["arcana", "Arcana-Alchemist/demo/arcana-alchemist-demo.mp4", "scale=810:-2"],
  ["udeha", "udeha-videos/assets/video/demo/mobile/mobile_app_home_screen_and_practice_demo.mp4", "tpad=start_duration=6:start_mode=clone,scale=886:-2"], // waits on the home screen first
  ["quiz", "udeha-videos/assets/video/demo/mobile/taking_the_diagnostic_on_mobile.mp4", "trim=start=41:end=55,setpts=PTS-STARTPTS,scale=886:-2"],
  ["web", "udeha-videos/assets/video/demo/desktop/visiting_the_homepage_and_taking_the_diagnostic_quiz_on_desktop.mp4", "trim=start=22:end=42,setpts=PTS-STARTPTS,crop=1536:864:192:96,scale=1536:-2"], // quiz questions, not the headline, which reads as a claim about results. The crop cuts away a developer badge
];
const run = promisify(execFile);
await Promise.all(
  CLIPS.map(async ([name, source, filter]) => {
    const out = path.join(footage, `${name}.mp4`);
    if (fs.existsSync(out)) return;
    const from = path.join(REPOS, source);
    if (!fs.existsSync(from)) throw new Error(`Missing ${from}. For a game, run its demo/record_demo.sh`);
    await run("ffmpeg", ["-y", "-loglevel", "error", "-i", from, "-an", "-vf", `${filter},fps=30,format=yuv420p`, "-c:v", "libx264", "-crf", "19", "-preset", "fast", "-g", "15", "-movflags", "+faststart", out]);
  })
);

// [name, address, crop w:h:x:y]. 16:9 cuts of the app itself, with no file paths, faces or other brands
const PICTURES = [
  ["mograph", "mograph-sage/preview/desktop/Mograph-Sage_Cut_Review.png", "2000:1125:520:200"],
  ["social", "SG-Social-Sage/preview/desktop/SG-Social-Sage_12_Blueprints.png", "1500:844:340:260"],
  ["posts", "../../../sg-wp-product-posts-generator/assets/screenshots/SG-Product-Posts-Generator_Dashboard.png", "2300:1294:0:60"],
  ["lead", "SG-Lead-Manager-for-Desktop/preview/desktop/SG-Lead-Manager_Providers.png", "1300:731:0:60"],
  ["scout", "SG-Market-Scout/preview/desktop/SG-Market-Scout_Keyword_Research.png", "1800:1012:920:120"],
  ["niche", "../../../sg-wp-niche-author/assets/screenshots/01_dashboard.png", "2700:1519:0:100"],
  ["repurpose", "SG-Content-Repurpose-for-WordPress/preview/desktop/01_dashboard.png", null],
  ["wplead", "SG-Lead-Manager-for-WordPress/preview/desktop/SG-WP-Lead-Manager_Dashboard.png", "1240:698:0:30"],
  ["meme", "Mass-Meme-Generator-Desktop/preview/desktop/SG-Mass-Meme-Generator_Campaigns.png", "1500:844:0:0"],
];
for (const [name, source, crop] of PICTURES) {
  const out = path.join(stills, `${name}.jpg`);
  if (fs.existsSync(out)) continue;
  let from = path.join(REPOS, source.replace("../../../", ""));
  if (!source.startsWith("../")) {
    from = path.join(os.tmpdir(), `imc-${name}.png`);
    const res = await fetch(`${SITE}/${source}`);
    if (!res.ok) throw new Error(`${source}: ${res.status}`);
    fs.writeFileSync(from, Buffer.from(await res.arrayBuffer()));
  }
  ffmpeg("-i", from, "-vf", `crop=${crop || "min(iw\\,1800):min(iw\\,1800)*9/16:0:60"},scale=1200:675`, "-q:v", "3", out);
}
// Made by hand: epic.png and listing.png are those products' own icons
console.log(`✓ ${CLIPS.length} clips, ${PICTURES.length} stills`);
