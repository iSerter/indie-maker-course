#!/usr/bin/env node
/**
 * Prints curriculum progress, lesson reuse metrics, and estimated runtime across all courses.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const coursesDir = path.join(REPO_ROOT, "courses");
const courseDirs = fs
  .readdirSync(coursesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(coursesDir, d.name, "course.yaml")))
  .map((d) => d.name)
  .sort();

const uniqueLessons = new Map();

console.log("\nIndie Maker Courses — Curriculum Status\n");
console.log(
  "Course".padEnd(24) +
    "Modules".padEnd(10) +
    "Lessons".padEnd(10) +
    "Shared Core".padEnd(14) +
    "Built".padEnd(10) +
    "Est. Video"
);
console.log("-".repeat(80));

for (const slug of courseDirs) {
  const course = YAML.parse(
    fs.readFileSync(path.join(coursesDir, slug, "course.yaml"), "utf8")
  );

  let totalLessons = 0;
  let coreLessons = 0;
  let builtLessons = 0;
  let totalSec = 0;

  for (const mod of course.modules) {
    for (const lesson of mod.lessons) {
      totalLessons++;
      totalSec += lesson.duration_target_sec;
      if (lesson.track === "core") coreLessons++;

      const [track, modSlug, lessonSlug] = lesson.ref.split("/");
      const onDisk = fs.existsSync(
        path.join(REPO_ROOT, "modules", track, modSlug, "lessons", lessonSlug, "lesson.yaml")
      );
      if (onDisk) builtLessons++;

      if (!uniqueLessons.has(lesson.ref)) {
        uniqueLessons.set(lesson.ref, { ...lesson, onDisk });
      }
    }
  }

  const mins = Math.round(totalSec / 60);
  console.log(
    course.id.padEnd(24) +
      String(course.modules.length).padEnd(10) +
      String(totalLessons).padEnd(10) +
      `${coreLessons} (${Math.round((coreLessons / totalLessons) * 100)}%)`.padEnd(14) +
      `${builtLessons}/${totalLessons}`.padEnd(10) +
      `~${mins} min`
  );
}

const uniqueList = [...uniqueLessons.values()];
const uniqueCore = uniqueList.filter((l) => l.track === "core").length;
const uniqueBuilt = uniqueList.filter((l) => l.onDisk).length;
const uniqueMins = Math.round(
  uniqueList.reduce((acc, l) => acc + l.duration_target_sec, 0) / 60
);

console.log("-".repeat(80));
console.log(
  `Unique lessons across ${courseDirs.length} course(s): ${uniqueList.length} (${uniqueCore} shared core, ${
    uniqueList.length - uniqueCore
  } persona-specific) | Built: ${uniqueBuilt}/${uniqueList.length} | Unique video runtime: ~${uniqueMins} min\n`
);
