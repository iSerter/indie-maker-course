import type { Metadata } from "next";
import Link from "next/link";
import { Deck } from "@/components/Deck";
import { Icon } from "@/components/Icon";
import { allLessons, getCourses, isVisible, totalHours } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: `${SITE_URL}/` } };

export default function Home() {
  const courses = getCourses();
  const anyReady = courses.some((course) => allLessons(course).some(isVisible));

  return (
    <>
      <div className="cover">
        <section className="wrap hero">
          <div>
            <h1>Make small products people pay for</h1>
            <p className="lead">
              Free courses for indie makers. Find an idea, build it with AI, put it online and sell it. Every lesson
              teaches one thing in two to five minutes.
            </p>
            <p className="actions">
              <a className="button" href="#courses">
                {courses.length === 1 ? "See the course" : "See the courses"}
              </a>
              <a className="text-link" href="#sample">
                Try a sample lesson
              </a>
            </p>
          </div>
          <Icon
            name="cover-three-shipped"
            size={544}
            label="Nine app icons. Six are dashed outlines, ideas that are not proven yet. Three are solid: products that shipped, one of them paid for."
          />
        </section>
      </div>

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
                  <p className="course-facts">
                    {allLessons(course).length} lessons, {totalHours(course)} hours. Example project:{" "}
                    {course.project.name}
                  </p>
                </div>
                <span className="course-icons">
                  {course.modules.map((mod) => mod.icon && <Icon key={mod.slug} name={mod.icon} size={56} />)}
                </span>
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
