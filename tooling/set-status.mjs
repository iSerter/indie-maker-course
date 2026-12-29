#!/usr/bin/env node
/**
 * Updates a lesson's (or module's) status everywhere in sync:
 *   - modules/<track>/<module>/lessons/<slug>/lesson.yaml
 *   - modules/<track>/<module>/module.yaml (when given a module ref)
 *   - every matching lesson entry across courses/<course>/course.yaml
 *
 * Uses YAML AST node ranges to patch only the exact status scalar value,
 * guaranteeing zero unintended reformatting or line-wrapping diffs.
 *
 * Usage:
 *   pnpm lesson:status <track/module/lesson | track/module> <planned|drafting|in_review|published> [--dry-run]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import { isTrack, TRACK_LIST } from "./lib/tracks.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const VALID_STATUSES = new Set(["planned", "drafting", "in_review", "published"]);

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

function rel(filePath) {
  return path.relative(REPO_ROOT, filePath).replaceAll(path.sep, "/");
}

function parseArgs(argv) {
  const positional = [];
  let dryRun = false;
  for (const arg of argv) {
    if (arg === "--dry-run") dryRun = true;
    else if (arg === "-h" || arg === "--help") {
      console.log(
        "Usage: pnpm lesson:status <track/module/lesson | track/module> <planned|drafting|in_review|published> [--dry-run]"
      );
      process.exit(0);
    } else if (!arg.startsWith("--")) {
      positional.push(arg);
    }
  }
  return { ref: positional[0], status: positional[1], dryRun };
}

/** Apply non-overlapping [start, end, replacement] edits from back to front. */
function applyEdits(source, edits) {
  const sorted = [...edits].sort((a, b) => b[0] - a[0]);
  let out = source;
  for (const [start, end, replacement] of sorted) {
    out = out.slice(0, start) + replacement + out.slice(end);
  }
  return out;
}

function collectStatusEdit(mapNode, newStatus, edits) {
  const statusNode = mapNode?.get?.("status", true);
  if (!statusNode || !Array.isArray(statusNode.range)) return false;
  if (statusNode.value === newStatus) return false;
  const [start, valueEnd] = statusNode.range;
  const quote =
    statusNode.type === "QUOTE_DOUBLE"
      ? '"'
      : statusNode.type === "QUOTE_SINGLE"
        ? "'"
        : "";
  edits.push([start, valueEnd, `${quote}${newStatus}${quote}`]);
  return true;
}

const { ref, status, dryRun } = parseArgs(process.argv.slice(2));

if (!ref || !status) {
  fail(
    "Usage: pnpm lesson:status <track/module/lesson | track/module> <planned|drafting|in_review|published> [--dry-run]"
  );
}

if (!VALID_STATUSES.has(status)) {
  fail(`Invalid status "${status}". Expected one of: ${[...VALID_STATUSES].join(", ")}`);
}

const parts = ref.split("/").filter(Boolean);
if ((parts.length !== 2 && parts.length !== 3) || !isTrack(parts[0])) {
  fail(
    `Invalid ref "${ref}". Expected <track>/<module> or <track>/<module>/<lesson> with track in: ${TRACK_LIST}`
  );
}

const [track, modSlug, lessonSlug] = parts;
const targetLessonRefs = [];
const touched = [];

if (parts.length === 2) {
  const modYamlPath = path.join(REPO_ROOT, "modules", track, modSlug, "module.yaml");
  if (!fs.existsSync(modYamlPath)) {
    fail(`Module manifest not found: ${rel(modYamlPath)}`);
  }
  const raw = fs.readFileSync(modYamlPath, "utf8");
  const modDoc = YAML.parseDocument(raw);
  const modData = modDoc.toJS();
  if (!Array.isArray(modData.lessons) || modData.lessons.length === 0) {
    fail(`Module ${ref} has no lessons listed in ${rel(modYamlPath)}`);
  }
  const edits = [];
  if (collectStatusEdit(modDoc.contents, status, edits)) {
    if (!dryRun) fs.writeFileSync(modYamlPath, applyEdits(raw, edits), "utf8");
    touched.push(rel(modYamlPath));
  }
  for (const slug of modData.lessons) {
    targetLessonRefs.push(`${track}/${modSlug}/${slug}`);
  }
} else {
  targetLessonRefs.push(`${track}/${modSlug}/${lessonSlug}`);
}

const targetSet = new Set(targetLessonRefs);

// 1. Update lesson.yaml for each target lesson
for (const lessonRef of targetLessonRefs) {
  const [t, m, l] = lessonRef.split("/");
  const lessonYamlPath = path.join(REPO_ROOT, "modules", t, m, "lessons", l, "lesson.yaml");
  if (!fs.existsSync(lessonYamlPath)) {
    if (status !== "planned") {
      fail(`Cannot set "${lessonRef}" to "${status}": missing ${rel(lessonYamlPath)}`);
    }
    continue;
  }
  const raw = fs.readFileSync(lessonYamlPath, "utf8");
  const doc = YAML.parseDocument(raw);
  const edits = [];
  if (collectStatusEdit(doc.contents, status, edits)) {
    if (!dryRun) fs.writeFileSync(lessonYamlPath, applyEdits(raw, edits), "utf8");
    touched.push(rel(lessonYamlPath));
  }
}

// 2. Update every matching entry in courses/*/course.yaml
const coursesDir = path.join(REPO_ROOT, "courses");
const courseDirs = fs
  .readdirSync(coursesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(coursesDir, d.name, "course.yaml")))
  .map((d) => d.name)
  .sort();

let courseMatches = 0;
for (const slug of courseDirs) {
  const courseYamlPath = path.join(coursesDir, slug, "course.yaml");
  const raw = fs.readFileSync(courseYamlPath, "utf8");
  const doc = YAML.parseDocument(raw);
  const modulesNode = doc.get("modules");
  const edits = [];

  if (modulesNode && Array.isArray(modulesNode.items)) {
    for (const modNode of modulesNode.items) {
      const lessonsNode = modNode.get("lessons");
      if (!lessonsNode || !Array.isArray(lessonsNode.items)) continue;
      for (const lessonNode of lessonsNode.items) {
        const entryRef = lessonNode.get("ref");
        if (targetSet.has(entryRef)) {
          courseMatches++;
          collectStatusEdit(lessonNode, status, edits);
        }
      }
    }
  }

  if (edits.length > 0) {
    if (!dryRun) fs.writeFileSync(courseYamlPath, applyEdits(raw, edits), "utf8");
    touched.push(rel(courseYamlPath));
  }
}

if (courseMatches === 0) {
  console.warn(`⚠ Warning: no course.yaml entries matched ${targetLessonRefs.join(", ")}`);
}

const prefix = dryRun ? "[dry-run] Would update" : "✓ Updated";
if (touched.length === 0) {
  console.log(`✓ ${ref} is already "${status}" everywhere (${targetLessonRefs.length} lesson(s) checked).`);
} else {
  console.log(`${prefix} ${targetLessonRefs.length} lesson(s) to "${status}" across ${touched.length} file(s):`);
  for (const file of touched) {
    console.log(`  - ${file}`);
  }
}
