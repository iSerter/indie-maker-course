import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoursePage } from "@/components/CoursePage";
import { LessonPage } from "@/components/LessonPage";
import { allLessons, canonicalHref, getCourse, getCourses, getLesson, isVisible } from "@/lib/content";
import { SITE_NAME, SITE_URL, SOCIAL_IMAGE } from "@/lib/site";

// One route serves the course and its lessons: a static export needs at least one
// page per route, and a course can have no published lessons yet.
type Props = { params: Promise<{ course: string; lesson?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getCourses().flatMap((course) => [
    { course: course.id, lesson: [] as string[] },
    ...allLessons(course)
      .filter(isVisible)
      .map((lesson) => ({ course: course.id, lesson: lesson.ref.split("/") })),
  ]);
}

async function resolve({ params }: Props) {
  const { course: id, lesson: parts } = await params;
  const course = getCourse(id);
  if (!course) notFound();
  if (!parts?.length) return { course, lesson: null };
  const lesson = allLessons(course).find((l) => l.ref === parts.join("/") && isVisible(l));
  if (!lesson) notFound();
  return { course, lesson };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { course, lesson } = await resolve(props);
  const title = lesson?.title ?? course.title;
  const description = lesson ? getLesson(lesson.ref).summary : course.subtitle;
  const canonical = `${SITE_URL}${lesson ? canonicalHref(lesson) : `/courses/${course.id}/`}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { type: "website", siteName: SITE_NAME, title, description, url: canonical, images: [SOCIAL_IMAGE] },
  };
}

export default async function Page(props: Props) {
  const { course, lesson } = await resolve(props);
  return lesson ? <LessonPage course={course} lesson={lesson} /> : <CoursePage course={course} />;
}
