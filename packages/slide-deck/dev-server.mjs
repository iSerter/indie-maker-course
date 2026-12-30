#!/usr/bin/env node
/**
 * Small local dev server for HTML/CSS slide decks.
 * Usage: pnpm slides:dev [--port 4173]
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TRACKS } from "../../tooling/lib/tracks.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

const args = process.argv.slice(2);
const portIdx = args.indexOf("--port");
const PORT = portIdx !== -1 && args[portIdx + 1] ? Number(args[portIdx + 1]) : 4173;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
};

function findSlideDecks(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".hyperframes") {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findSlideDecks(fullPath, results);
    } else if (entry.name === "index.html" && path.basename(dir) === "slides") {
      results.push(path.relative(REPO_ROOT, fullPath).replaceAll(path.sep, "/"));
    }
  }
  return results.sort();
}

const GROUPS = [
  ...Object.entries(TRACKS).map(([track, label]) => [`modules/${track}/`, label]),
  ["", "Templates and reference"],
];

function deckTitle(rel) {
  const html = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
  return html.match(/<title>(.*?)<\/title>/s)?.[1].split(" — ")[0].trim() || rel;
}

function renderIndexPage() {
  const remaining = findSlideDecks(REPO_ROOT);
  const sections = GROUPS.map(([prefix, label]) => {
    const decks = remaining.filter((rel) => rel.startsWith(prefix));
    for (const rel of decks) remaining.splice(remaining.indexOf(rel), 1);
    if (decks.length === 0) return "";
    const items = decks
      .map(
        (rel) => `<li><a href="/${rel}">
          <span class="thumb"><iframe src="/${rel}?embed" loading="lazy" tabindex="-1" aria-hidden="true"></iframe></span>
          <strong>${deckTitle(rel)}</strong>
          <span class="path">${path.dirname(path.dirname(rel))}</span>
        </a></li>`
      )
      .join("\n");
    return `<section><h2>${label}</h2><ul>${items}</ul></section>`;
  }).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Slide decks — Indie Maker Course</title>
  <link rel="stylesheet" href="/packages/design-tokens/fonts.css" />
  <link rel="stylesheet" href="/packages/design-tokens/tokens.css" />
  <style>
    body {
      margin: 0;
      padding: 72px 32px 96px;
      background: var(--imc-bg-canvas);
      color: var(--imc-text-primary);
      font: 16px/1.5 var(--imc-font-body);
      -webkit-font-smoothing: antialiased;
    }
    main { max-width: 1120px; margin: 0 auto; }
    h1 { margin: 0; font: 700 48px/1.1 var(--imc-font-display); letter-spacing: var(--imc-tracking-heading); }
    h2 { margin: 56px 0 20px; font-size: 20px; font-weight: 600; letter-spacing: -0.012em; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 32px 28px; grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr)); }
    a { display: block; color: inherit; text-decoration: none; border-radius: 12px; }
    a:focus-visible { outline: 2px solid var(--imc-product); outline-offset: 6px; }
    .thumb { display: block; aspect-ratio: 16 / 9; margin-bottom: 14px; border-radius: 12px; overflow: hidden; box-shadow: 0 0 0 1px var(--imc-border-subtle); transition: box-shadow var(--imc-motion-fast); }
    a:hover .thumb { box-shadow: 0 0 0 2px var(--imc-product); }
    iframe { display: block; width: 100%; height: 100%; border: 0; pointer-events: none; }
    strong { display: block; font-weight: 600; line-height: 1.35; }
    .path { font: 13px/1.6 var(--imc-font-mono); color: var(--imc-text-muted); overflow-wrap: anywhere; }
  </style>
</head>
<body>
  <main>
    <h1>Slide decks</h1>
    ${sections || "<p>No slide decks yet. Create a lesson with <code>pnpm new:lesson</code>.</p>"}
  </main>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);

  if (urlPath === "/" || urlPath === "/index.html") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(renderIndexPage());
    return;
  }

  const resolved = path.resolve(REPO_ROOT, "." + urlPath);
  if (!resolved.startsWith(REPO_ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  let filePath = resolved;
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`Not found: ${urlPath}`);
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    "Cache-Control": "no-store",
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Slide deck dev server running at http://127.0.0.1:${PORT}/`);
});
