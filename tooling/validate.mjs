#!/usr/bin/env node
/**
 * Validates course, module, lesson, and template manifests against JSON schemas
 * and checks cross-references and deliverable existence.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import {
  contrastFailures,
  renderTokensCss,
  staleVideoDesign,
  TOKENS_CSS_PATH,
} from "../packages/design-tokens/build.mjs";
import { deckTakeaway, tutorialTakeaway } from "./lib/lesson.mjs";
import { isTrack, TRACK_LIST } from "./lib/tracks.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

function loadSchema(name) {
  const schemaPath = path.join(REPO_ROOT, "schemas", name);
  return ajv.compile(JSON.parse(fs.readFileSync(schemaPath, "utf8")));
}

const validateCourse = loadSchema("course.schema.json");
const validateModule = loadSchema("module.schema.json");
const validateLesson = loadSchema("lesson.schema.json");

const errors = [];
const counts = { courses: 0, modules: 0, lessons: 0, templates: 0 };

function rel(filePath) {
  return path.relative(REPO_ROOT, filePath).replaceAll(path.sep, "/");
}

function parseYamlFile(filePath) {
  try {
    return YAML.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    errors.push(`${rel(filePath)}: YAML parse error — ${err.message}`);
    return null;
  }
}

function formatAjvErrors(filePath, ajvErrors) {
  for (const err of ajvErrors || []) {
    const loc = err.instancePath || "(root)";
    errors.push(`${rel(filePath)}: ${loc} ${err.message}`);
  }
}

function findFilesNamed(dir, filename, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".hyperframes") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findFilesNamed(full, filename, results);
    } else if (entry.name === filename) {
      results.push(full);
    }
  }
  return results.sort();
}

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

function refToLessonDir(lessonRef) {
  const [track, modSlug, lessonSlug] = lessonRef.split("/");
  return path.join(REPO_ROOT, "modules", track, modSlug, "lessons", lessonSlug);
}

/** A manifest's id and track must match the folder it is in, and the track must exist. */
function checkPlace(filePath, id, track, dir) {
  const place = path.relative(path.join(REPO_ROOT, "modules"), dir).replaceAll(path.sep, "/");
  if (id !== place) errors.push(`${rel(filePath)}: id is "${id}" but the folder says "${place}"`);
  if (track !== id.split("/")[0]) errors.push(`${rel(filePath)}: track "${track}" doesn't match id "${id}"`);
  if (!isTrack(track)) errors.push(`${rel(filePath)}: unknown track "${track}"; modules/tracks.yaml has ${TRACK_LIST}`);
}

// 1. Validate template lesson
const templateLessonPath = path.join(REPO_ROOT, "templates", "lesson", "lesson.yaml");
if (fs.existsSync(templateLessonPath)) {
  counts.templates++;
  const data = parseYamlFile(templateLessonPath);
  if (data && !validateLesson(data)) {
    formatAjvErrors(templateLessonPath, validateLesson.errors);
  }
  const tplDir = path.dirname(templateLessonPath);
  for (const reqFile of [
    "tutorial.md",
    "slides/index.html",
    "video/index.html",
    "video/hyperframes.json",
    "video/SPEC.md",
    "video/assets/styles/tokens.css",
  ]) {
    if (!fs.existsSync(path.join(tplDir, reqFile))) {
      errors.push(`templates/lesson: missing required starter file ${reqFile}`);
    }
  }
} else {
  errors.push("templates/lesson/lesson.yaml is missing");
}

// 2. Validate courses/*/course.yaml
const courseFiles = findFilesNamed(path.join(REPO_ROOT, "courses"), "course.yaml");
const courseIds = new Set();
const courseLessonEntries = [];

for (const filePath of courseFiles) {
  counts.courses++;
  const course = parseYamlFile(filePath);
  if (!course) continue;

  if (!validateCourse(course)) {
    formatAjvErrors(filePath, validateCourse.errors);
    continue;
  }

  if (courseIds.has(course.id)) {
    errors.push(`${rel(filePath)}: duplicate course id "${course.id}"`);
  }
  courseIds.add(course.id);

  // Check project spec file exists
  const specAbs = path.resolve(path.dirname(filePath), course.project.spec_path);
  if (!fs.existsSync(specAbs)) {
    errors.push(`${rel(filePath)}: project.spec_path not found (${course.project.spec_path})`);
  }

  // Check module numbering and lesson uniqueness within course
  const seenLessonRefs = new Set();
  const seenModuleNumbers = new Set();

  for (const mod of course.modules) {
    if (mod.icon && !fs.existsSync(path.join(REPO_ROOT, "packages", "icons", `${mod.icon}.svg`))) {
      errors.push(`${rel(filePath)}: no icon called "${mod.icon}"; add it with \`pnpm icon ${mod.icon}\``);
    }
    if (seenModuleNumbers.has(mod.number)) {
      errors.push(`${rel(filePath)}: duplicate module number ${mod.number}`);
    }
    seenModuleNumbers.add(mod.number);

    for (const lesson of mod.lessons) {
      if (seenLessonRefs.has(lesson.ref)) {
        errors.push(`${rel(filePath)}: duplicate lesson ref "${lesson.ref}"`);
      }
      seenLessonRefs.add(lesson.ref);

      const refTrack = lesson.ref.split("/")[0];
      if (!isTrack(refTrack)) {
        errors.push(`${rel(filePath)}: lesson "${lesson.ref}" uses an unknown track; modules/tracks.yaml has ${TRACK_LIST}`);
      }
      if (refTrack !== lesson.track) {
        errors.push(
          `${rel(filePath)}: lesson "${lesson.ref}" has track "${lesson.track}" which mismatches ref prefix "${refTrack}"`
        );
      }

      courseLessonEntries.push({
        filePath,
        ref: lesson.ref,
        status: lesson.status,
      });

      if (lesson.status !== "planned") {
        const dir = refToLessonDir(lesson.ref);
        if (!fs.existsSync(path.join(dir, "lesson.yaml"))) {
          errors.push(
            `${rel(filePath)}: lesson "${lesson.ref}" has status "${lesson.status}" but ${rel(dir)}/lesson.yaml does not exist`
          );
        }
      }
    }
  }
}

// 3. Validate modules/*/*/module.yaml
const moduleFiles = findFilesNamed(path.join(REPO_ROOT, "modules"), "module.yaml");
const moduleIds = new Set();

for (const filePath of moduleFiles) {
  counts.modules++;
  const mod = parseYamlFile(filePath);
  if (!mod) continue;

  if (!validateModule(mod)) {
    formatAjvErrors(filePath, validateModule.errors);
    continue;
  }

  if (moduleIds.has(mod.id)) {
    errors.push(`${rel(filePath)}: duplicate module id "${mod.id}"`);
  }
  moduleIds.add(mod.id);
  checkPlace(filePath, mod.id, mod.track, path.dirname(filePath));

  const modDir = path.dirname(filePath);
  for (const lessonSlug of mod.lessons) {
    const lessonManifest = path.join(modDir, "lessons", lessonSlug, "lesson.yaml");
    if (!fs.existsSync(lessonManifest)) {
      errors.push(`${rel(filePath)}: listed lesson "${lessonSlug}" missing at ${rel(lessonManifest)}`);
    }
  }
}

// 4. Validate modules/**/lessons/*/lesson.yaml
const lessonFiles = findFilesNamed(path.join(REPO_ROOT, "modules"), "lesson.yaml");
const lessonIds = new Set();
const lessonStatusById = new Map();

for (const filePath of lessonFiles) {
  counts.lessons++;
  const lesson = parseYamlFile(filePath);
  if (!lesson) continue;

  if (!validateLesson(lesson)) {
    formatAjvErrors(filePath, validateLesson.errors);
    continue;
  }

  if (lessonIds.has(lesson.id)) {
    errors.push(`${rel(filePath)}: duplicate lesson id "${lesson.id}"`);
  }
  lessonIds.add(lesson.id);
  lessonStatusById.set(lesson.id, lesson.status);
  checkPlace(filePath, lesson.id, lesson.track, path.dirname(filePath).replace(`${path.sep}lessons${path.sep}`, path.sep));

  if (lesson.status !== "planned") {
    const dir = path.dirname(filePath);
    if (lesson.deliverables.tutorial && !fs.existsSync(path.join(dir, "tutorial.md"))) {
      errors.push(`${rel(filePath)}: missing tutorial.md`);
    }
    if (lesson.deliverables.slides) {
      const slidesPath = path.join(dir, "slides", "index.html");
      if (!fs.existsSync(slidesPath)) {
        errors.push(`${rel(filePath)}: missing slides/index.html`);
      } else {
        const html = fs.readFileSync(slidesPath, "utf8");
        for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
          const target = match[1];
          if (/^(https?:|data:|#)/.test(target)) continue;
          const resolved = path.resolve(path.dirname(slidesPath), target.split(/[?#]/)[0]);
          if (!fs.existsSync(resolved)) {
            errors.push(`${rel(slidesPath)}: broken relative asset link "${target}"`);
          }
        }
      }
    }
    if (lesson.deliverables.video) {
      for (const vf of ["video/index.html", "video/hyperframes.json", "video/SPEC.md"]) {
        if (!fs.existsSync(path.join(dir, vf))) {
          errors.push(`${rel(filePath)}: missing ${vf}`);
        }
      }
    }
  }
}

const SAMPLE_TAKEAWAY = tutorialTakeaway(fs.readFileSync(path.join(REPO_ROOT, "templates", "lesson", "tutorial.md"), "utf8"));

// 4a. What readers see: figures and lesson links exist, maths is plain text, and one takeaway is used everywhere
for (const filePath of lessonFiles) {
  const dir = path.dirname(filePath);
  const load = (file) => (fs.existsSync(path.join(dir, file)) ? fs.readFileSync(path.join(dir, file), "utf8") : null);
  const tutorial = load("tutorial.md");
  if (!tutorial) continue;

  const prose = tutorial.replace(/^```[\s\S]*?^```/gm, "").replace(/`[^`\n]*`/g, "");
  if (/\$\$|\$[^$\s][^$\n]*[\\^_][^$\n]*\$/.test(prose)) {
    errors.push(`${rel(dir)}/tutorial.md: LaTeX maths is not rendered on the site or slides; write it as plain text or code`);
  }
  for (const [, target] of prose.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
    if (!/^https?:/.test(target) && !fs.existsSync(path.resolve(dir, target))) {
      errors.push(`${rel(dir)}/tutorial.md: missing figure "${target}"`);
    }
  }

  for (const [, target] of prose.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g)) {
    if (/^([a-z]+:|#)/i.test(target)) continue;
    const file = target.split("#")[0];
    if (path.basename(file) !== "tutorial.md" || !fs.existsSync(path.resolve(dir, file))) {
      errors.push(`${rel(dir)}/tutorial.md: link "${target}" must be a web address or another lesson's tutorial.md`);
    }
  }

  const expected = tutorialTakeaway(tutorial);
  const { status } = parseYamlFile(filePath) || {};
  if (["in_review", "published"].includes(status)) {
    if (tutorial.includes("<!--")) errors.push(`${rel(dir)}/tutorial.md: still has comments from the template`);
    if (expected === SAMPLE_TAKEAWAY) errors.push(`${rel(dir)}/tutorial.md: still has the template's takeaway`);
  }
  if (!expected) errors.push(`${rel(dir)}/tutorial.md: no takeaway sentence under "## Key Takeaway"`);
  const deck = load("slides/index.html");
  const narration = load("video/narration.json");
  for (const [, src] of (deck || "").matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)) {
    if (!/^(https?|data):/.test(src) && !fs.existsSync(path.resolve(dir, "slides", src))) {
      errors.push(`${rel(dir)}/slides/index.html: missing picture "${src}"`);
    }
  }
  const others = [];
  if (deck) others.push(["slides/index.html", deckTakeaway(deck)]);
  if (narration) others.push(["video/narration.json", JSON.parse(narration).takeaway]);
  for (const [file, actual] of others) {
    if (expected && actual !== expected) {
      errors.push(`${rel(dir)}/${file}: takeaway is "${actual}" but the tutorial says "${expected}"`);
    }
  }
}

// 4b. Verify status parity between course.yaml and lesson.yaml
for (const entry of courseLessonEntries) {
  const actualStatus = lessonStatusById.get(entry.ref);
  if (actualStatus !== undefined && actualStatus !== entry.status) {
    errors.push(
      `${rel(entry.filePath)}: lesson "${entry.ref}" has status "${entry.status}" but lesson.yaml has "${actualStatus}" — run \`pnpm lesson:status ${entry.ref} ${actualStatus}\``
    );
  }
}

// 5. Validate design tokens: generated CSS is current (core + every video project) and text stays readable
const tokensCss = renderTokensCss();
if (fs.existsSync(TOKENS_CSS_PATH) && fs.readFileSync(TOKENS_CSS_PATH, "utf8") !== tokensCss) {
  errors.push(`${rel(TOKENS_CSS_PATH)}: out of date with tokens.json — run \`pnpm tokens:sync\``);
}

const videoDirs = [
  ...findVideoDirs(path.join(REPO_ROOT, "templates")),
  ...findVideoDirs(path.join(REPO_ROOT, "modules")),
];
for (const videoDir of videoDirs) {
  for (const file of staleVideoDesign(videoDir)) {
    errors.push(`${rel(path.join(videoDir, file))}: missing or out of date — run \`pnpm tokens:sync\``);
  }
}
for (const failure of contrastFailures()) {
  errors.push(`packages/design-tokens/tokens.json: ${failure}`);
}

if (errors.length > 0) {
  console.error(`\n✗ Validation failed with ${errors.length} error(s):\n`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `✓ Validation passed (${counts.courses} courses, ${counts.modules} modules, ${counts.lessons} lessons, ${counts.templates} template).`
);
