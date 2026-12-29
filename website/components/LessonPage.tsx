import Link from "next/link";
import { Deck } from "@/components/Deck";
import { allLessons, type Course, type CourseLesson, getLesson, isVisible, lessonHref, minutes } from "@/lib/content";
import { renderTutorial } from "@/lib/markdown";

export async function LessonPage({ course, lesson }: { course: Course; lesson: CourseLesson }) {
  const { summary, dir, tutorial, deck, youtubeId } = getLesson(lesson.ref);
  const mod = course.modules.find((m) => m.lessons.includes(lesson))!;
  const ready = allLessons(course).filter(isVisible);
  const index = ready.indexOf(lesson);
  const [previous, next] = [ready[index - 1], ready[index + 1]];

  return (
    <article className="lesson">
      <div className="cover">
        <header className="wrap page-head">
          <nav className="eyebrow" aria-label="Breadcrumb">
            <Link href={`/courses/${course.id}/`}>{course.title}</Link>
            <span aria-hidden="true"> / </span>
            <Link href={`/courses/${course.id}/#${mod.slug}`}>{mod.title}</Link>
          </nav>
          <h1>{lesson.title}</h1>
          <p className="lead">{summary}</p>
          <p className="facts">
            {minutes(lesson.duration_target_sec)}
            {lesson.status !== "published" && ". Draft: not on the public site yet"}
          </p>
        </header>
      </div>
      <div className="wrap">
        {youtubeId && (
          <div className="video">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
              title={`Video: ${lesson.title}`}
              loading="lazy"
              allow="encrypted-media; picture-in-picture; fullscreen"
            />
          </div>
        )}
        {deck && <Deck path={deck} title={lesson.title} />}
        {tutorial && (
          <div className="prose" dangerouslySetInnerHTML={{ __html: await renderTutorial(tutorial, dir) }} />
        )}

        <nav className="pager" aria-label="Lessons">
          {previous && (
            <Link rel="prev" href={lessonHref(course, previous)}>
              <span>Previous</span>
              {previous.title}
            </Link>
          )}
          {next && (
            <Link rel="next" href={lessonHref(course, next)}>
              <span>Next</span>
              {next.title}
            </Link>
          )}
        </nav>
      </div>
    </article>
  );
}
