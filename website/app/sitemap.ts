import type { MetadataRoute } from "next";
import { allLessons, canonicalHref, getCourses, isVisible } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const courses = getCourses();
  const paths = new Set([
    "/",
    ...courses.map((course) => `/courses/${course.id}/`),
    ...courses.flatMap((course) => allLessons(course).filter(isVisible).map(canonicalHref)),
  ]);
  return [...paths].map((path) => ({ url: `${SITE_URL}${path}` }));
}
