import type { Metadata } from "next";
import Link from "next/link";
import { Deck } from "@/components/Deck";
import { BetsDiagram } from "@/components/Mark";
import { allLessons, getCourses, isVisible, totalHours } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: `${SITE_URL}/` } };

export default function Home() {
  const courses = getCourses();
  const anyReady = courses.some((course) => allLessons(course).some(isVisible));

  return (
    <>
      <section className="wrap hero">
        <div>
          <h1>Make small products people pay for</h1>
          <p className="lead">
            Free courses for indie makers. Find an idea, build it with AI, put it online and sell it. Every lesson
            teaches one thing in two to five minutes.
          </p>
          <p className="actions">
            <a className="button" href="#courses">{courses.length === 1 ? "See the course" : "See the courses"}</a>
            <a className="text-link" href="#sample">Try a sample lesson</a>
          </p>
        </div>
        <BetsDiagram />
      </section>

      <section className="wrap section" id="courses">
        <div className="section-head">
          <h2>{courses.length === 1 ? "Start from zero" : "Pick the course that fits you"}</h2>
          <p>
            {courses.length === 1
              ? "The first course is for people who have never written code."
              : "The courses share the lessons that are the same for everyone, such as pricing and marketing."}
            {!anyReady && " The curriculum is set and the first lessons are being written."}
          </p>
        </div>
        <ul className="course-list">
          {courses.map((course) => (
            <li key={course.id}>
              <Link href={`/courses/${course.id}/`}>
                <div>
                  <h3>{course.title}</h3>
                  <p>{course.subtitle}</p>
                </div>
                <p className="course-facts">
                  {allLessons(course).length} lessons, {totalHours(course)} hours
                  <br />
                  Example project: {course.project.name}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section" id="sample">
        <div className="section-head">
          <h2>What a lesson looks like</h2>
          <p>
            Each lesson has a short read and a slide deck, with a video to follow. This sample is about showing your
            product to somebody before you add more to it.
          </p>
        </div>
        <Deck path="templates/lesson/slides/index.html" title="Sample lesson: one stranger first" />
      </section>
    </>
  );
}
