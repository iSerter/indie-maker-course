/** Small helpers shared by the lesson tools. */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** Accepts a lesson ref (core/01-x/01-y), a lesson folder or a video folder. Null when there is no video. */
export function resolveVideoDir(target) {
  const [track, mod, slug] = target.split("/");
  const candidates = [path.resolve(target), path.resolve(REPO_ROOT, target)];
  if (slug) candidates.push(path.join(REPO_ROOT, "modules", track, mod, "lessons", slug));
  for (const dir of candidates) {
    for (const videoDir of [path.join(dir, "video"), dir]) {
      if (["index.html", "narration.json"].some((file) => fs.existsSync(path.join(videoDir, file)))) return videoDir;
    }
  }
  return null;
}

const tidy = (html) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** The bold sentence under "## Key Takeaway". */
export function tutorialTakeaway(markdown) {
  const section = markdown.split(/^##\s+Key Takeaway\b/m)[1];
  const quote = section?.match(/^>\s*(.+)$/m)?.[1];
  return quote ? quote.replace(/\*\*/g, "").trim() : null;
}

/** The headline of the deck's takeaway slide. */
export function deckTakeaway(html) {
  const slide = html.split(/<section\b/).findLast((part) => /^[^>]*data-layout="takeaway"/.test(part));
  const heading = slide?.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1];
  return heading ? tidy(heading) : null;
}
