import { Link } from "../../app/router";
import { EmptyState } from "../../components/ui";
import { getUniversityChapter, getUniversityCourse } from "../../content/university";
import { evaluate, type Response } from "../../grading/academy2/teaching/questions";
import { summarizeChapterProgress } from "../../grading/university/review";
import { setPreferences, usePreferences } from "../../preferences/store";
import {
  recordUniversityAttempt,
  setUniversityReadingMode,
  useUniversityProgress,
  type UniversityReadingMode,
} from "../../progress/university";
import { QuestionCard } from "../academy2/teaching/QuestionBank";
import { BlockList } from "../academy2/teaching/TeachingBlocks";
import { RichText } from "../academy2/teaching/math";
import "../academy2/teaching/teaching.css";
import "./university.css";

const modes: { id: UniversityReadingMode; label: string }[] = [
  { id: "bilingual", label: "Bilingual (EN + 中文)" },
  { id: "english", label: "English Only" },
  { id: "chinese", label: "中文导读" },
];

export default function UniversityChapterPage({ chapterId }: { chapterId: string }) {
  const chapter = getUniversityChapter(chapterId);
  const { data, warning } = useUniversityProgress();
  const prefs = usePreferences();

  if (!chapter) {
    return (
      <EmptyState
        title="Chapter not found"
        action={
          <Link to="/university?tab=textbook" className="btn">
            Browse all Deep Chapters
          </Link>
        }
      >
        Return to the University DS &amp; AI track to pick an available chapter.
      </EmptyState>
    );
  }

  const course = getUniversityCourse(chapter.courseId);
  const attempts = data.chapterAttempts[chapter.id] ?? {};
  const progress = summarizeChapterProgress(attempts, chapter.questions.length);
  const readingMode = data.readingMode;

  const isLight = prefs.theme === "light";

  return (
    <div className="a2-page uni-page" lang="en">
      <div className="a2-crumbs">
        <Link to="/university">University DS &amp; AI</Link>
        <span>/</span>
        {course ? (
          <Link to={`/university/course/${course.id}`}>{course.code}</Link>
        ) : (
          <span>{chapter.courseId}</span>
        )}
        <span>/</span>
        <span>Chapter {chapter.number}</span>
      </div>

      <header className="a2-heading">
        <p className="a2-kicker">
          {course?.code ?? chapter.courseId} · CHAPTER {chapter.number} · ~{chapter.estimatedMinutes} MIN
        </p>
        <h1>{chapter.english}</h1>
        <p>{chapter.title}</p>
      </header>

      <div className="row">
        <span className="pill draft">Draft · 草稿 · 尚未经真实试学</span>
        <span className="uni-badge core">
          Exercises: {progress.passed}/{progress.total} passed ({progress.status})
        </span>
      </div>

      {warning && <p role="status">{warning}</p>}

      <div className="uni-controls" aria-label="Reading controls">
        <div className="segmented" role="group" aria-label="Language reading mode">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={readingMode === m.id}
              onClick={() => setUniversityReadingMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn secondary"
          onClick={() => setPreferences({ theme: isLight ? "dark" : "light" })}
        >
          {isLight ? "Switch to Dark mode" : "Switch to Light reading paper"}
        </button>
      </div>

      <section className="a2-panel">
        <h2>Learning Objectives &amp; Prerequisites</h2>
        <ul>
          {chapter.learningObjectives.map((obj) => (
            <li key={obj}>{obj}</li>
          ))}
        </ul>
        {chapter.prerequisites.length > 0 && (
          <p className="uni-meta">
            Prerequisites: {chapter.prerequisites.join(" · ")}
          </p>
        )}
      </section>

      {(readingMode === "bilingual" || readingMode === "chinese") && (
        <section className="uni-guide" lang="zh-Hans" aria-label="中文学习导读">
          <h2>中文学习导读（先抓直觉与核心词，再读英文讲义）</h2>
          <p><RichText text={chapter.chineseGuide.why} /></p>
          <h3>核心要点</h3>
          <ul>
            {chapter.chineseGuide.keyTakeaways.map((point) => (
              <li key={point}><RichText text={point} /></li>
            ))}
          </ul>
          <h3>中英核心术语对照</h3>
          <div className="p3-table-scroll" tabIndex={0} role="region" aria-label="Bilingual terminology table">
            <table className="uni-terms">
              <thead>
                <tr>
                  <th scope="col">English Term</th>
                  <th scope="col">中文</th>
                  <th scope="col">直觉解释</th>
                </tr>
              </thead>
              <tbody>
                {chapter.chineseGuide.terms.map(([en, zh, desc]) => (
                  <tr key={en}>
                    <td><strong>{en}</strong></td>
                    <td>{zh}</td>
                    <td>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {readingMode === "chinese" ? (
        <details className="a2-panel">
          <summary style={{ cursor: "pointer", fontWeight: 700, minHeight: "44px" }}>
            展开完整英文教材正文与可运行 Python 代码（{chapter.blocks.length} 节）
          </summary>
          <div className="teaching-engine">
            <BlockList
              blocks={chapter.blocks}
              level={2}
              sectionClass="a2-panel"
              prefix={chapter.id}
              english={true}
            />
          </div>
        </details>
      ) : (
        <div className="teaching-engine" id="uni-textbook-body">
          <BlockList
            blocks={chapter.blocks}
            level={2}
            sectionClass="a2-panel"
            prefix={chapter.id}
            english={true}
          />
        </div>
      )}

      <section className="a2-panel p1-exercises" id="uni-exercises">
        <h2>Graded University Exercises &amp; Coding Checks</h2>
        <p>
          Every submitted exercise updates your chapter progress and feeds the{" "}
          <Link to="/university?tab=review">SRS Review queue</Link>. Missed questions are automatically scheduled for next-day review.
        </p>
        {chapter.questions.map((question) => {
          const prev = attempts[question.id];
          return (
            <div key={question.id} className="teaching-bank">
              <QuestionCard
                question={question}
                english={true}
                last={prev ? prev.correct : undefined}
                onAttempt={(response: Response) => {
                  const outcome = evaluate(question, response);
                  const passed =
                    outcome.status === "correct" || outcome.status === "review";
                  recordUniversityAttempt(
                    chapter.id,
                    question.id,
                    question.prompt,
                    passed,
                    Date.now(),
                  );
                }}
              />
            </div>
          );
        })}
      </section>

      <nav className="study-nav" aria-label="Chapter navigation">
        <Link className="btn secondary" to={course ? `/university/course/${course.id}` : "/university"}>
          ← Back to {course?.code ?? "Course"}
        </Link>
        <Link className="btn" to="/university?tab=review">
          Open SRS Review Queue
        </Link>
      </nav>
    </div>
  );
}
