/**
 * Copies slide decks into public/content/ with the repository's own folder layout, so each
 * deck's relative links to packages/slide-deck and packages/design-tokens keep working.
 * Decks are marked noindex: the lesson page is the one search engines should show.
 */

import fs from "node:fs";
import path from "node:path";

const SITE = path.resolve(import.meta.dirname, "..");
const REPO = path.resolve(SITE, "..");
const OUT = path.join(SITE, "public", "content");
const SHOW_DRAFTS = process.env.SHOW_DRAFTS === "1";

fs.rmSync(OUT, { recursive: true, force: true });

for (const file of ["slide-deck/slide-deck.css", "slide-deck/slide-deck.js", "design-tokens/tokens.css", "design-tokens/fonts.css", "design-tokens/fonts", "icons"]) {
  fs.cpSync(path.join(REPO, "packages", file), path.join(OUT, "packages", file), { recursive: true });
}

function copyDeck(lessonDir) {
  const from = path.join(REPO, lessonDir, "slides");
  const to = path.join(OUT, lessonDir, "slides");
  fs.cpSync(from, to, { recursive: true });
  const page = path.join(to, "index.html");
  const html = fs.readFileSync(page, "utf8");
  fs.writeFileSync(page, html.replace("<head>", '<head>\n  <meta name="robots" content="noindex" />'));
}

// The lesson template doubles as the sample deck on the home page
copyDeck("templates/lesson");

let count = 0;
for (const manifest of fs.globSync("modules/*/*/lessons/*/lesson.yaml", { cwd: REPO })) {
  const dir = path.dirname(manifest);
  const status = fs.readFileSync(path.join(REPO, manifest), "utf8").match(/^status:\s*"?(\w+)/m)?.[1];
  const visible = status === "published" || (SHOW_DRAFTS && status !== "planned");
  if (!visible || !fs.existsSync(path.join(REPO, dir, "slides", "index.html"))) continue;
  copyDeck(dir);
  count++;
}
console.log(`✓ Copied ${count} lesson deck(s) and the sample deck`);
