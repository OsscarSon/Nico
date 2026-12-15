import { Link } from "../../app/router";
import { EmptyState } from "../../components/ui";
import { getLesson } from "../../content";
import { getAcademyCourse } from "../../content/academy2/model";
import { laboratories } from "../../content/academy2/resources";
import { chaptersForCourse, formatPracticeLessonCode, getUniversityCourse } from "../../content/university";
import { summarizeChapterProgress } from "../../grading/university/review";
import { simulatorsForCourse } from "../../grading/university/simulators";
import { useProgress } from "../../progress/useProgress";
import { useUniversityProgress } from "../../progress/university";
import "./university.css";

export default function UniversityCoursePage({ courseId }: { courseId: string }) {
  const course = getUniversityCourse(courseId);
  const { data } = useUniversityProgress();
  const legacyProgress = useProgress();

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

  const totalChapterQuestions = chapters.reduce(
    (sum, ch) => sum + ch.questions.length,
    0,
  );
  const courseSims = simulatorsForCourse(course.id);
  const totalSimulators = linkedLessons.length + courseSims.length;

  return (
    <div className="a2-page uni-page" lang="en">
      <div className="a2-crumbs">
        <Link to="/university">Courses</Link>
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
            <span className="uni-step-badge">STEP 1 · CORE TEXTBOOK</span>
            <h2>Deep Textbook Chapters ({chapters.length})</h2>
            <p>
              Primary study sequence: bilingual intuition guide, full derivations, runnable Python verification, and {totalChapterQuestions} built-in graded exercises.
            </p>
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
                    <span className="uni-draft-note">草稿</span>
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
            Chapters for this course are scheduled in the next update.
          </p>
        )}
      </section>

      <section className="a2-panel" aria-label="Hands-on practice, labs and drills">
        <div className="a2-section-heading">
          <div>
            <span className="uni-step-badge">STEP 2 · HANDS-ON PRACTICE &amp; LABS</span>
            <h2>Simulators, Workbenches &amp; Extra Drills</h2>
            <p>
              Supplementary hands-on practice to pair with the textbook above ({totalChapterQuestions} interactive problems live inside Step 1 chapters
              {totalSimulators > 0 ? `, plus ${totalSimulators} step-by-step simulators` : ""}, {linkedLabs.length} workbench{linkedLabs.length === 1 ? "" : "es"}, and {linkedLegacyCourses.length} topic drill sets).
            </p>
          </div>
        </div>

        {totalSimulators > 0 && (
          <div style={{ marginBottom: "18px" }}>
            <h3 style={{ marginBottom: "10px", fontSize: "1rem" }}>
              Step-by-Step Simulators ({totalSimulators})
            </h3>
            <div className="uni-practice-list">
              {courseSims.map((sim) => {
                const simDone = Boolean(data.completedSims?.[sim.id]);
                return (
                  <Link
                    key={sim.id}
                    to={`/university/sim/${sim.id}`}
                    className="uni-practice-item"
                  >
                    <div className="uni-card-top">
                      <span className="uni-code">{sim.code} · 模拟</span>
                      <span className={`uni-badge ${simDone ? "practical" : "core"}`}>
                        {simDone ? "Done" : `~${sim.estimatedMinutes} min`}
                      </span>
                    </div>
                    <strong>{sim.english}</strong>
                    <small>{sim.title}</small>
                  </Link>
                );
              })}
              {linkedLessons.map((lesson) => {
                const isDone = Boolean(legacyProgress.lessons[lesson.id]);
                const cleanTitle = lesson.title.includes("·")
                  ? lesson.title.split("·").slice(1).join("·").trim()
                  : lesson.title;
                return (
                  <Link
                    key={lesson.id}
                    to={`/lesson/${lesson.id}`}
                    className="uni-practice-item"
                  >
                    <div className="uni-card-top">
                      <span className="uni-code">
                        {formatPracticeLessonCode(lesson.id)}
                      </span>
                      <span className={`uni-badge ${isDone ? "practical" : "bridge"}`}>
                        {isDone ? "Done" : `~${lesson.estimatedMinutes} min`}
                      </span>
                    </div>
                    <strong>{cleanTitle}</strong>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {(linkedLabs.length > 0 || linkedLegacyCourses.length > 0) && (
          <div>
            <h3 style={{ marginBottom: "10px", fontSize: "1rem" }}>
              Interactive Workbenches &amp; Extra Topic Drills ({linkedLabs.length + linkedLegacyCourses.length})
            </h3>
            <div className="uni-practice-list">
              {linkedLabs.map((lab) => (
                <Link
                  key={lab.id}
                  to={`/lab/${lab.id}`}
                  className="uni-practice-item"
                >
                  <div className="uni-card-top">
                    <span className="uni-code">WORKBENCH</span>
                    <span className="uni-badge core">Interactive Lab</span>
                  </div>
                  <strong>{lab.english}</strong>
                </Link>
              ))}
              {linkedLegacyCourses.map((c) => (
                <Link
                  key={c.id}
                  to={`/courses/${c.id}`}
                  className="uni-practice-item"
                >
                  <div className="uni-card-top">
                    <span className="uni-code">DRILLS</span>
                    <span className="uni-badge bridge">Topic Modules</span>
                  </div>
                  <strong>
                    {c.english} ({c.title})
                  </strong>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {course.companions.length > 0 && (
        <section className="a2-panel">
          <div className="a2-section-heading">
            <div>
              <span className="uni-step-badge">STEP 3 · UNIVERSITY REFERENCES</span>
              <h2>Recommended Companion Textbooks &amp; Lectures ({course.companions.length})</h2>
            </div>
          </div>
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
