import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

/** Reads the repository's own manifests. Everything here runs at build time only. */

const REPO = path.resolve(process.cwd(), "..");
const SHOW_DRAFTS = process.env.SHOW_DRAFTS === "1";

type Status = "planned" | "drafting" | "in_review" | "published";

export interface CourseLesson {
  ref: string;
  title: string;
  track: string;
  kind: "concept" | "build";
  duration_target_sec: number;
  status: Status;
}

export interface CourseModule {
  number: number;
  slug: string;
  title: string;
  /** A file name in packages/icons/, without .svg */
  icon?: string;
  skill: string;
  summary: string;
  deliverable: string;
  lessons: CourseLesson[];
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  persona: string;
  audience: string;
  prerequisites: string[];
  tools: string[];
  zero_cost_path?: string;
  project: { name: string; summary: string; spec_path: string };
  modules: CourseModule[];
}

export interface Lesson {
  summary: string;
  /** Absolute path of the lesson folder, for the tutorial's figures */
  dir: string;
  tutorial: string | null;
  /** Path of the deck under /content, or null */
  deck: string | null;
  youtubeId: string | null;
}

/** Courses listed here come first; new ones follow by name. */
const COURSE_ORDER = ["beginners"];
const read = (...parts: string[]) => fs.readFileSync(path.join(REPO, ...parts), "utf8");

let cache: Course[] | undefined;

export function getCourses(): Course[] {
  const rank = (id: string) => (COURSE_ORDER.indexOf(id) + 1 || 99);
  // While previewing, read again each time, so a new lesson or status shows without a restart
  if (process.env.NODE_ENV === "development") cache = undefined;
  return (cache ??= fs
    .globSync("courses/*/course.yaml", { cwd: REPO })
    .map((file) => YAML.parse(read(file)) as Course)
    .sort((a, b) => rank(a.id) - rank(b.id)));
}

export const getCourse = (id: string) => getCourses().find((course) => course.id === id);

export const allLessons = (course: Course) => course.modules.flatMap((mod) => mod.lessons);

export function isVisible(lesson: CourseLesson) {
  return lesson.status === "published" || (SHOW_DRAFTS && lesson.status !== "planned");
}

export const lessonHref = (course: Course, lesson: CourseLesson) => `/courses/${course.id}/${lesson.ref}/`;

/** Shared lessons appear in several courses; search engines get the first one. */
export function canonicalHref(lesson: CourseLesson) {
  const home = getCourses().find((course) => allLessons(course).some((l) => l.ref === lesson.ref));
  return lessonHref(home!, lesson);
}

export function lessonDir(ref: string) {
  const [track, mod, slug] = ref.split("/");
  return `modules/${track}/${mod}/lessons/${slug}`;
}

export function getLesson(ref: string): Lesson {
  const dir = lessonDir(ref);
  const manifest = YAML.parse(read(dir, "lesson.yaml"));
  const has = (file: string) => fs.existsSync(path.join(REPO, dir, file));
  const { deliverables } = manifest;
  return {
    summary: manifest.summary,
    dir: path.join(REPO, dir),
    tutorial: deliverables.tutorial && has("tutorial.md") ? read(dir, "tutorial.md") : null,
    deck: deliverables.slides && has("slides/index.html") ? `${dir}/slides/index.html` : null,
    youtubeId: manifest.youtube_id ?? null,
  };
}

export const minutes = (seconds: number) => `${Math.round(seconds / 60)} min`;

export function totalHours(course: Course) {
  const seconds = allLessons(course).reduce((sum, lesson) => sum + lesson.duration_target_sec, 0);
  return Math.round(seconds / 1800) / 2;
}
