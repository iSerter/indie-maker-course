#!/usr/bin/env node
/**
 * Photographs a deck or a web page, so you can look at the work before calling it done.
 *
 *   pnpm look core/01-maker-mindset/01-portfolio-strategy
 *       every slide at 1920x1080 with all steps shown, contact sheets of four, and a check for
 *       text that is too small, clipped, off the slide or covered, and pictures that don't load
 *   pnpm look http://localhost:3000/courses/... [--width 500]
 *       one page, full height
 *
 * Pictures go to .look/ (not in git). Needs Chrome or a Playwright Chromium; set CHROME_PATH if it
 * isn't found. Contact sheets need ffmpeg.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { REPO_ROOT } from "./lib/lesson.mjs";

const args = process.argv.slice(2);
const widthArg = args.includes("--width") ? Number(args[args.indexOf("--width") + 1]) : 1280;
const target = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--width");

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function findChrome() {
  const found = [process.env.CHROME_PATH];
  for (const cache of [path.join(os.homedir(), "Library/Caches/ms-playwright"), path.join(os.homedir(), ".cache/ms-playwright")]) {
    if (!fs.existsSync(cache)) continue;
    for (const build of fs.readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell")).sort().reverse()) {
      for (const dir of fs.readdirSync(path.join(cache, build)).filter((d) => d.startsWith("chrome-headless-shell"))) {
        found.push(path.join(cache, build, dir, "chrome-headless-shell"));
      }
    }
  }
  found.push("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium");
  return found.find((file) => file && fs.existsSync(file));
}

function deckFile(ref) {
  const [track, mod, slug] = ref.split("/");
  const bases = [path.resolve(ref), path.join(REPO_ROOT, ref)];
  if (slug) bases.push(path.join(REPO_ROOT, "modules", track, mod, "lessons", slug));
  for (const base of bases) {
    for (const file of [base, path.join(base, "slides/index.html"), path.join(base, "index.html")]) {
      if (file.endsWith(".html") && fs.existsSync(file)) return file;
    }
  }
  return null;
}

/** Starts a private Chrome and returns send(method, params) for one page. */
async function openPage() {
  const chrome = findChrome();
  if (!chrome) fail("No Chrome found. Set CHROME_PATH.");
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "imc-look-"));
  const child = spawn(chrome, ["--headless", "--remote-debugging-port=0", "--hide-scrollbars", "--allow-file-access-from-files", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const endpoint = await new Promise((resolve, reject) => {
    let log = "";
    child.stderr.on("data", (chunk) => {
      log += chunk;
      const url = log.match(/DevTools listening on (ws:\S+)/)?.[1];
      if (url) resolve(url);
    });
    child.on("exit", () => reject(new Error(`Chrome stopped: ${log.slice(-300)}`)));
  });
  const socket = new WebSocket(endpoint);
  await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));
  const waiting = new Map();
  let id = 0;
  let sessionId;
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    const pending = waiting.get(message.id);
    if (!pending) return;
    waiting.delete(message.id);
    if (message.error) pending.reject(new Error(message.error.message));
    else pending.resolve(message.result);
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      waiting.set(++id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  ({ sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }));
  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  };
  const size = (width, height) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  const open = async (url) => {
    const { errorText } = await send("Page.navigate", { url });
    if (errorText) fail(`${url}: ${errorText}`);
    for (let i = 0; i < 200; i++) {
      if (await run(`location.href !== "about:blank" && document.readyState === "complete"`)) break;
      await new Promise((r) => setTimeout(r, 50));
    }
    await run("document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 250)))");
  };
  const shoot = async (file) => fs.writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
  const close = async () => {
    const gone = new Promise((resolve) => child.once("exit", resolve));
    child.removeAllListeners("exit").once("exit", () => {});
    child.kill();
    await Promise.race([gone, new Promise((r) => setTimeout(r, 1500))]);
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  };
  return { run, size, open, shoot, close };
}

/** Runs inside the page. Finds text on the active slide that a viewer couldn't read. */
function auditSlide() {
  const slide = document.querySelector(".slide-frame.is-active .slide");
  const problems = [];
  const seen = [];
  const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent.trim();
    const el = node.parentElement;
    if (!text || el.closest(".notes, .slide-foot, script, style")) continue;
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || Number(style.opacity) === 0) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const label = `"${text.replace(/\s+/g, " ").slice(0, 40)}"`;
    const svg = el.ownerSVGElement;
    const size = parseFloat(style.fontSize) * (svg ? Math.hypot(el.getScreenCTM().a, el.getScreenCTM().b) : 1);
    if (size < 21.9) problems.push(`${label} is ${size.toFixed(0)}px; labels need 22, body text 28`);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1);
    if (rects.some((r) => r.left < 0 || r.top < 0 || r.right > 1920.5 || r.bottom > 1080.5)) problems.push(`${label} runs off the slide`);
    else if (rects.some((r) => r.bottom > 1000)) problems.push(`${label} runs into the footer`);
    for (let box = el; box && box !== slide; box = box.parentElement) {
      const s = getComputedStyle(box);
      if (s.overflow === "visible" && s.borderLeftWidth === "0px") continue;
      const b = box.getBoundingClientRect();
      if (rects.some((r) => r.right > b.right + 2 || r.left < b.left - 2 || r.bottom > b.bottom + 6)) {
        problems.push(`${label} is wider or taller than its box`);
        break;
      }
    }
    // Text on tilted paper may be stacked on purpose
    if (!el.closest(".paper, .stamp")) for (const r of rects) seen.push({ el, label, r });
  }
  for (let i = 0; i < seen.length; i++) {
    for (let j = i + 1; j < seen.length; j++) {
      const [a, b] = [seen[i], seen[j]];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 4 && h > Math.min(a.r.height, b.r.height) * 0.45) problems.push(`${a.label} overlaps ${b.label}`);
    }
  }
  for (const img of slide.querySelectorAll("img")) {
    const name = img.getAttribute("src").split("/").at(-1);
    if (!img.naturalWidth) problems.push(`${name} doesn't load: check its path`);
    const b = img.getBoundingClientRect();
    const [x, y] = [2, 2];
    if (b.left + x < 0 || b.top + y < 0 || b.right - x > 1920 || b.bottom - y > 1080) problems.push(`${name} runs off the slide`);
    // A label placed on top of a picture is fine; a picture on top of text is not
    const above = ({ el, r }) => {
      const stack = document.elementsFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
      return stack.includes(el) && stack.indexOf(el) < stack.indexOf(img);
    };
    const hit = seen.find(({ el, r }) => !above({ el, r }) && Math.min(r.right, b.right - x) - Math.max(r.left, b.left + x) > 2 && Math.min(r.bottom, b.bottom - y) - Math.max(r.top, b.top + y) > r.height * 0.3);
    if (hit) problems.push(`${name} covers ${hit.label}`);
  }
  for (const clip of slide.querySelectorAll("video")) {
    const name = clip.getAttribute("src")?.split("/").at(-1);
    if (!clip.poster) problems.push(`${name} has no poster, the picture shown when it doesn't play`);
    if (!clip.muted || !clip.loop || !clip.playsInline) problems.push(`${name} needs muted, loop and playsinline, or browsers won't start it`);
  }
  return [...new Set(problems)];
}

/** Clips are kept in git with the lesson, so they have to exist and stay small. */
function auditClips(deck) {
  const html = fs.readFileSync(deck, "utf8");
  const problems = [];
  for (const [, tag] of html.matchAll(/<video\b([^>]*)>/g)) {
    for (const [, attr, ref] of tag.matchAll(/\b(src|poster)="([^"]+)"/g)) {
      const file = path.join(path.dirname(deck), ref);
      if (!fs.existsSync(file)) problems.push(`${ref} doesn't exist`);
      else if (attr === "src" && fs.statSync(file).size > 1_000_000) problems.push(`${ref} is over 1 MB: make the clip shorter or smaller`);
    }
  }
  return problems;
}

if (!target) fail("Usage: pnpm look <lesson | deck.html | http://page> [--width 500]");
const isUrl = /^https?:/.test(target);
const deck = isUrl ? null : deckFile(target);
if (!isUrl && !deck) fail(`No deck found for "${target}"`);

const lessonDir = deck && path.dirname(path.dirname(deck));
const name = isUrl ? `${new URL(target).pathname.split("/").filter(Boolean).at(-1) || "home"}-${widthArg}` : path.basename(lessonDir);
const out = path.join(REPO_ROOT, ".look", name);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const page = await openPage();
let problems = 0;
try {
  if (isUrl) {
    await page.size(widthArg, 900);
    await page.open(target);
    const height = await page.run("document.documentElement.scrollHeight");
    const wide = await page.run("document.documentElement.scrollWidth");
    const status = await page.run(`performance.getEntriesByType("navigation")[0].responseStatus`);
    if (status >= 400) console.log(`✗ The page answered with error ${status}`), problems++;
    if (wide > widthArg) console.log(`✗ The page is ${wide}px wide and scrolls sideways at ${widthArg}px`), problems++;
    await page.size(widthArg, Math.min(height, 16000));
    await new Promise((r) => setTimeout(r, 400));
    const broken = await page.run(`[...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src)`);
    broken.forEach((src) => console.log(`✗ This picture doesn't load: ${src}`));
    problems += broken.length;
    await page.shoot(path.join(out, "page.png"));
    console.log(`${problems ? "✗" : "✓"} ${path.join(out, "page.png")} (${widthArg}x${height})`);
  } else {
    await page.size(1920, 1080);
    await page.open(`${pathToFileURL(deck)}?embed=1`);
    const count = await page.run(`document.querySelectorAll(".slide-frame").length`);
    if (!count) fail("The deck has no slides, or slide-deck.js didn't load");
    for (const p of auditClips(deck)) console.log(`✗ ${p}`), problems++;
    const files = [];
    for (let n = 1; n <= count; n++) {
      await page.run(`location.hash = "#slide-${n}.all"; new Promise((r) => setTimeout(r, 350))`);
      const active = await page.run(`[...document.querySelectorAll(".slide-frame")].findIndex((f) => f.classList.contains("is-active")) + 1`);
      if (active !== n) await page.open(`${pathToFileURL(deck)}?embed=1&n=${n}#slide-${n}.all`);
      const found = await page.run(`(${auditSlide})()`);
      found.forEach((p) => console.log(`✗ Slide ${n}: ${p}`));
      problems += found.length;
      const file = path.join(out, `${String(n).padStart(2, "0")}.png`);
      await page.shoot(file);
      files.push(file);
    }
    for (let i = 0; i < files.length; i += 4) {
      const group = files.slice(i, i + 4);
      const sheet = path.join(out, `sheet-${i / 4 + 1}.jpg`);
      const layout = ["0_0", "w0_0", "0_h0", "w0_h0"].slice(0, group.length).join("|");
      const filter = group.length === 1 ? "scale=960:-1" : `xstack=inputs=${group.length}:layout=${layout}:fill=gray,scale=1920:-1`;
      const { status } = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...group.flatMap((f) => ["-i", f]), "-filter_complex", filter, "-q:v", "3", sheet]);
      if (status === 0) console.log(`  ${sheet}`);
    }
    console.log(`${problems ? "✗" : "✓"} ${count} slides in ${out}${problems ? `, ${problems} problem(s) above` : ". Now look at them"}`);
  }
} finally {
  await page.close();
}
process.exitCode = problems ? 1 : 0;
