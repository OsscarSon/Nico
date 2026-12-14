import { Link } from "../../app/router";
import { EmptyState } from "../../components/ui";
import { getLesson } from "../../content";
import { getAcademyCourse } from "../../content/academy2/model";
import { laboratories } from "../../content/academy2/resources";
import { chaptersForCourse, getUniversityCourse } from "../../content/university";
import { summarizeChapterProgress } from "../../grading/university/review";
import { useUniversityProgress } from "../../progress/university";
import "./university.css";

export default function UniversityCoursePage({ courseId }: { courseId: string }) {
  const course = getUniversityCourse(courseId);
  const { data } = useUniversityProgress();

  if (!course) {
    return (
      <EmptyState
        title="University course not found"
        action={
          <Link to="/university" className="btn">
            Back to University DS &amp; AI Track
          </Link>
        }
      >
        Choose one of the 12 core courses or 3 practical skill tracks.
      </EmptyState>
    );
  }

  const chapters = chaptersForCourse(course.id);
  const linkedLegacyCourses = course.linkedCourses
    .map((id) => getAcademyCourse(id))
    .filter((c) => c !== undefined);
  const linkedLessons = course.linkedLessons
    .map((id) => getLesson(id))
    .filter((l) => l !== undefined);
  const linkedLabs = course.linkedLabs
    .map((id) => laboratories.find((l) => l.id === id))
    .filter((l) => l !== undefined);

  return (
    <div className="a2-page uni-page" lang="en">
      <div className="a2-crumbs">
        <Link to="/university">University DS &amp; AI</Link>
        <span>/</span>
        <span>{course.code}</span>
      </div>

      <header className="a2-heading">
        <p className="a2-kicker">
          {course.code} · {course.tier.toUpperCase()} · QUARTER {course.quarter}
        </p>
        <h1>{course.english}</h1>
        <p>{course.title}</p>
      </header>

      <section className="a2-panel">
        <h2>UEC → University Bridge</h2>
        <div className="uni-bridge">
          <p>{course.uecBridge}</p>
        </div>
        <p style={{ marginTop: "12px" }}>{course.summary}</p>
        <p className="uni-meta">Suggested study budget: {course.weeklyHours}</p>
      </section>

      <section className="a2-panel">
        <div className="a2-section-heading">
          <div>
            <h2>Deep Textbook Chapters ({chapters.length})</h2>
            <p>Full-sentence derivations, bilingual guide, Python verification, and graded exercises.</p>
          </div>
        </div>
        {chapters.length > 0 ? (
          <div className="uni-grid-2">
            {chapters.map((ch) => {
              const prog = summarizeChapterProgress(
                data.chapterAttempts[ch.id],
                ch.questions.length,
              );
              return (
                <Link
                  key={ch.id}
                  to={`/university/chapter/${ch.id}`}
                  className="uni-card"
                >
                  <div className="uni-card-top">
                    <span className="uni-code">Chapter {ch.number}</span>
                    <span className="pill draft">Draft · 草稿</span>
                  </div>
                  <h3>{ch.english}</h3>
                  <small>{ch.title}</small>
                  <small>
                    ~{ch.estimatedMinutes} min · {prog.passed}/{prog.total} passed · Status: {prog.status}
                  </small>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="uni-meta">
            Dedicated deep textbook chapters for this course are scheduled in the next content batch. Use the linked Nico courses, interactive labs, and university companions below right now.
          </p>
        )}
      </section>

      {linkedLessons.length > 0 && (
        <section className="a2-panel">
          <h2>Interactive Practice Lessons ({linkedLessons.length})</h2>
          <p className="uni-meta">Hands-on simulators and step-by-step interactive labs inside Nico:</p>
          <ul className="a2-link-list">
            {linkedLessons.map((lesson) => (
              <li key={lesson.id}>
                <Link to={`/lesson/${lesson.id}`}>
                  {lesson.id.toUpperCase()} · {lesson.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(linkedLegacyCourses.length > 0 || linkedLabs.length > 0) && (
        <section className="a2-panel">
          <h2>Connected Nico Courses &amp; Labs</h2>
          <div className="a2-quick-links">
            {linkedLegacyCourses.map((c) => (
              <Link key={c.id} to={`/courses/${c.id}`}>
                {c.english} ({c.title})
              </Link>
            ))}
            {linkedLabs.map((lab) => (
              <Link key={lab.id} to={`/lab/${lab.id}`}>
                Lab: {lab.english}
              </Link>
            ))}
          </div>
        </section>
      )}

      {course.companions.length > 0 && (
        <section className="a2-panel">
          <h2>Recommended University Companion Textbooks &amp; Lectures</h2>
          <ul className="a2-link-list">
            {course.companions.map((comp) => (
              <li key={comp.url}>
                <a href={comp.url} target="_blank" rel="noopener noreferrer">
                  {comp.title} ({comp.role}) ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
