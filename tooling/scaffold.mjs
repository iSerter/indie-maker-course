#!/usr/bin/env node
/**
 * Scaffolds a new module, lesson (without video), or video folder from templates/lesson/.
 *
 * Examples:
 *   pnpm new:module --track core --slug 01-maker-mindset --title "The Serial Indie Maker Mindset"
 *   pnpm new:lesson --track core --module 01-maker-mindset --slug 01-portfolio-strategy \
 *     --title "The Portfolio Strategy" --kind concept --duration 180
 *   pnpm new:video core/01-maker-mindset/01-portfolio-strategy
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import { syncVideoDesign } from "../packages/design-tokens/build.mjs";
import { tutorialTakeaway } from "./lib/lesson.mjs";
import { isTrack, TRACK_LIST, TRACKS } from "./lib/tracks.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const TEMPLATE_TAKEAWAY = tutorialTakeaway(fs.readFileSync(path.join(REPO_ROOT, "templates", "lesson", "tutorial.md"), "utf8"));

const TEMPLATE = YAML.parse(fs.readFileSync(path.join(REPO_ROOT, "templates", "lesson", "lesson.yaml"), "utf8"));
const VALID_KINDS = new Set(["concept", "build"]);

/** The template's own words, and what a new lesson has instead. */
const templateWords = (id, title, track, lessonNumber) => ({
  [TEMPLATE.id]: id,
  [TEMPLATE.title]: title,
  "Sample track": TRACKS[track],
  "Lesson 1": `Lesson ${lessonNumber}`,
});

function parseArgs(argv) {
  const command = argv[0];
  const opts = {};
  const positional = [];
  for (let i = 1; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        opts[key] = true;
      } else {
        opts[key] = next;
        i++;
      }
    } else {
      positional.push(token);
    }
  }
  return { command, opts, positional };
}

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

function copyTemplateDir(srcDir, destDir, replacements, excludeNames = new Set()) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    // Local HyperFrames check reports and caches belong to the template only
    if (
      entry.name === ".hyperframes" ||
      entry.name === "snapshots" ||
      excludeNames.has(entry.name)
    ) {
      continue;
    }
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyTemplateDir(srcPath, destPath, replacements);
    } else if (/\.(woff2?|png|jpe?g|webp|mp3|wav)$/.test(entry.name)) {
      fs.copyFileSync(srcPath, destPath);
    } else {
      let content = fs.readFileSync(srcPath, "utf8");
      for (const [token, value] of Object.entries(replacements)) {
        content = content.replaceAll(token, value);
      }
      fs.writeFileSync(destPath, content, "utf8");
    }
  }
}

function resolveLessonDir(target) {
  if (!target) return null;
  const direct = path.resolve(REPO_ROOT, target);
  if (fs.existsSync(path.join(direct, "lesson.yaml"))) {
    return direct;
  }
  const parts = target.split("/").filter(Boolean);
  if (parts.length === 3 && isTrack(parts[0])) {
    return path.join(REPO_ROOT, "modules", parts[0], parts[1], "lessons", parts[2]);
  }
  return null;
}

function scaffoldModule(opts) {
  const { track, slug, title } = opts;
  const summary =
    opts.summary || `Lessons on ${title}.`;

  if (!isTrack(track)) {
    fail(`--track must be one of: ${TRACK_LIST}`);
  }
  if (!slug || !/^[0-9]{2}-[a-z0-9-]+$/.test(slug)) {
    fail("--slug is required and must start with two digits (e.g. 01-maker-mindset)");
  }
  if (!title) {
    fail("--title is required");
  }

  const modDir = path.join(REPO_ROOT, "modules", track, slug);
  if (fs.existsSync(modDir)) {
    fail(`Module directory already exists: ${path.relative(REPO_ROOT, modDir)}`);
  }

  fs.mkdirSync(path.join(modDir, "lessons"), { recursive: true });

  const manifest = {
    id: `${track}/${slug}`,
    track,
    title,
    summary,
    status: "drafting",
    learning_objectives: [
      `Explain ${title} in plain words.`,
      `Apply ${title} to your own product.`,
    ],
    lessons: [],
  };

  fs.writeFileSync(
    path.join(modDir, "module.yaml"),
    YAML.stringify(manifest),
    "utf8"
  );

  console.log(`✓ Scaffolded module at ${path.relative(REPO_ROOT, modDir)}`);
}

function scaffoldLesson(opts) {
  const track = opts.track;
  const modSlug = opts.module;
  const slug = opts.slug;
  const title = opts.title;
  const kind = opts.kind || "concept";
  const duration = Number(opts.duration || 180);

  if (!isTrack(track)) {
    fail(`--track must be one of: ${TRACK_LIST}`);
  }
  if (!modSlug || !/^[a-z0-9-]+$/.test(modSlug)) {
    fail("--module is required (lowercase kebab-case)");
  }
  if (!slug || !/^[0-9]{2}-[a-z0-9-]+$/.test(slug)) {
    fail("--slug is required and must start with two digits (e.g. 01-portfolio-strategy)");
  }
  if (!title) {
    fail("--title is required");
  }
  if (!VALID_KINDS.has(kind)) {
    fail(`--kind must be one of: ${[...VALID_KINDS].join(", ")}`);
  }
  if (!Number.isInteger(duration) || duration < 120 || duration > 300) {
    fail("--duration must be an integer between 120 and 300 seconds (2-5 min)");
  }

  const modDir = path.join(REPO_ROOT, "modules", track, modSlug);
  const modManifestPath = path.join(modDir, "module.yaml");
  if (!fs.existsSync(modManifestPath)) {
    fail(`Module not found at ${path.relative(REPO_ROOT, modManifestPath)}. Run pnpm new:module first.`);
  }

  const lessonDir = path.join(modDir, "lessons", slug);
  if (fs.existsSync(lessonDir)) {
    fail(`Lesson already exists at ${path.relative(REPO_ROOT, lessonDir)}`);
  }

  const templateDir = path.join(REPO_ROOT, "templates", "lesson");
  const lessonId = `${track}/${modSlug}/${slug}`;
  const lessonNumber = Number(slug.slice(0, 2));
  const slidesDir = path.join(lessonDir, "slides");
  // The same depth for slides/ and figures/
  const packagesRel = path.relative(slidesDir, path.join(REPO_ROOT, "packages")).replaceAll(path.sep, "/");

  // Phase 1 lessons start without a video folder; add one later with `pnpm new:video`
  copyTemplateDir(
    templateDir,
    lessonDir,
    {
      ...templateWords(lessonId, title, track, lessonNumber),
      "../../../packages": packagesRel,
    },
    new Set(["video"])
  );

  // Update lesson.yaml cleanly with parsed values
  const lessonYamlPath = path.join(lessonDir, "lesson.yaml");
  const lessonManifest = YAML.parse(fs.readFileSync(lessonYamlPath, "utf8"));
  lessonManifest.id = lessonId;
  lessonManifest.title = title;
  lessonManifest.track = track;
  lessonManifest.kind = kind;
  lessonManifest.duration_target_sec = duration;
  lessonManifest.status = "drafting";
  lessonManifest.summary = `Focused ${Math.round(duration / 60)}-minute ${kind} lesson on ${title}.`;
  lessonManifest.deliverables.video = false;
  fs.writeFileSync(lessonYamlPath, YAML.stringify(lessonManifest), "utf8");

  // Register lesson slug in module.yaml
  const modManifest = YAML.parse(fs.readFileSync(modManifestPath, "utf8"));
  if (!modManifest.lessons.includes(slug)) {
    modManifest.lessons.push(slug);
    modManifest.lessons.sort();
    fs.writeFileSync(modManifestPath, YAML.stringify(modManifest), "utf8");
  }

  console.log(`✓ Scaffolded lesson at ${path.relative(REPO_ROOT, lessonDir)} (video: false)`);
}

function scaffoldVideo(opts, positional) {
  const target = opts.lesson || positional[0];
  if (!target) {
    fail("Lesson ref or path is required (e.g. pnpm new:video core/01-maker-mindset/01-portfolio-strategy)");
  }

  const lessonDir = resolveLessonDir(target);
  if (!lessonDir || !fs.existsSync(path.join(lessonDir, "lesson.yaml"))) {
    fail(`Lesson not found for "${target}". Expected a lesson ref (<track>/<module>/<slug>) or lesson directory.`);
  }

  const videoDir = path.join(lessonDir, "video");
  if (fs.existsSync(videoDir)) {
    fail(`Video directory already exists: ${path.relative(REPO_ROOT, videoDir)}`);
  }

  const lessonYamlPath = path.join(lessonDir, "lesson.yaml");
  const lessonDoc = YAML.parseDocument(fs.readFileSync(lessonYamlPath, "utf8"));
  const lesson = lessonDoc.toJS();
  const slug = path.basename(lessonDir);
  const lessonNumber = Number(slug.slice(0, 2));
  const tutorialPath = path.join(lessonDir, "tutorial.md");
  const takeaway = fs.existsSync(tutorialPath) ? tutorialTakeaway(fs.readFileSync(tutorialPath, "utf8")) : null;

  const replacements = templateWords(lesson.id, lesson.title, lesson.track, lessonNumber);
  if (takeaway) replacements[TEMPLATE_TAKEAWAY] = takeaway;

  const templateVideoDir = path.join(REPO_ROOT, "templates", "lesson", "video");
  copyTemplateDir(templateVideoDir, videoDir, replacements);

  // Current tokens and fonts, so validation passes immediately
  syncVideoDesign(videoDir);

  // Update HyperFrames project metadata
  const metaPath = path.join(videoDir, "meta.json");
  fs.writeFileSync(
    metaPath,
    JSON.stringify(
      {
        id: slug,
        name: lesson.title,
        createdAt: new Date().toISOString(),
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  // Mark deliverables.video = true in lesson.yaml without reformatting the rest of the file
  lessonDoc.setIn(["deliverables", "video"], true);
  fs.writeFileSync(lessonYamlPath, lessonDoc.toString(), "utf8");

  console.log(`✓ Scaffolded video at ${path.relative(REPO_ROOT, videoDir)} (deliverables.video: true)`);
}

const { command, opts, positional } = parseArgs(process.argv.slice(2));

if (command === "module") {
  scaffoldModule(opts);
} else if (command === "lesson") {
  scaffoldLesson(opts);
} else if (command === "video") {
  scaffoldVideo(opts, positional);
} else {
  console.log("Usage:");
  console.log(`Tracks: ${TRACK_LIST}`);
  console.log("  pnpm new:module --track <track> --slug <slug> --title \"<Title>\"");
  console.log("  pnpm new:lesson --track <track> --module <module-slug> --slug <NN-slug> --title \"<Title>\" [--kind concept|build] [--duration 180]");
  console.log("  pnpm new:video <track/module/slug | lesson-dir>");
  process.exit(1);
}
