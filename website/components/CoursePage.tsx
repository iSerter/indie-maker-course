import Link from "next/link";
import { allLessons, type Course, isVisible, lessonHref, minutes, totalHours } from "@/lib/content";
import { Icon } from "@/components/Icon";
import { REPO_URL } from "@/lib/site";

export function CoursePage({ course }: { course: Course }) {
  const lessons = allLessons(course);
  const ready = lessons.filter(isVisible);

  return (
    <>
      <div className="cover">
        <header className="wrap page-head">
          <p className="eyebrow">For {course.persona.toLowerCase()}. Free</p>
          <h1>{course.title}</h1>
          <p className="lead">{course.subtitle}</p>
          <p className="facts">
            {course.modules.length} modules, {lessons.length} lessons, about {totalHours(course)} hours.{" "}
            {ready.length === 0
              ? "The curriculum is set and the first lessons are being written."
              : `${ready.length} ${ready.length === 1 ? "lesson is" : "lessons are"} ready.`}
          </p>
          {ready.length > 0 && (
            <p className="actions">
              <Link className="button" href={lessonHref(course, ready[0])}>
                Start learning
              </Link>
            </p>
          )}
        </header>
      </div>
      <div className="wrap">
        <section className="project">
          <Icon name="timer" size={144} />
          <div>
            <h2>The example: {course.project.name}</h2>
            <p>{course.project.summary}</p>
            <a className="text-link" href={`${REPO_URL}/blob/main/courses/${course.id}/project.md`}>
              See what it does
            </a>
          </div>
        </section>

        <section className="about">
          <div>
            <h2>Who it’s for</h2>
            <p>{course.audience}</p>
            <h3>Before you start</h3>
            <ul>
              {course.prerequisites.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2>What you’ll use</h2>
            <ul>
              {course.tools.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {course.zero_cost_path && <p>{course.zero_cost_path}</p>}
          </div>
        </section>

        <section className="section">
          <h2>Curriculum</h2>
          <ol className="modules">
            {course.modules.map((mod) => (
              <li key={mod.number} id={mod.slug}>
                <div className="module-intro">
                  {mod.icon && <Icon name={mod.icon} size={56} />}
                  <h3>
                    <span>{mod.number}.</span> {mod.title}
                  </h3>
                  <p>{mod.summary}</p>
                  <p>
                    <strong>You finish with:</strong> {mod.deliverable}
                  </p>
                </div>
                <ol className="lessons">
                  {mod.lessons.map((lesson) => (
                    <li key={lesson.ref}>
                      {isVisible(lesson) ? (
                        <Link href={lessonHref(course, lesson)}>{lesson.title}</Link>
                      ) : (
                        <span>{lesson.title}</span>
                      )}
                      <span className="duration">{minutes(lesson.duration_target_sec)}</span>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
