import { useMemo, useState } from "react";
import { Link } from "../../app/router";
import { EmptyState } from "../../components/ui";
import { academicEnglishGlossary } from "../../content/university/academicGlossary";
import { getUniversityChapter, getUniversityCourse } from "../../content/university";
import { evaluate, type Response } from "../../grading/academy2/teaching/questions";
import { summarizeChapterProgress } from "../../grading/university/review";
import {
  recordUniversityAttempt,
  setUniversityReadingMode,
  useUniversityProgress,
  type UniversityReadingMode,
} from "../../progress/university";
import { QuestionCard } from "../academy2/teaching/QuestionBank";
import { BlockList } from "../academy2/teaching/TeachingBlocks";
import { RichText } from "../academy2/teaching/math";
import { ParagraphTranslateContext } from "../academy2/teaching/paragraphTranslate";
import { TermHighlightContext, type TermHighlightItem } from "../academy2/teaching/termHighlight";
import { speakEnglish } from "./speech";
import "../academy2/teaching/teaching.css";
import "./university.css";

const modes: { id: UniversityReadingMode; label: string }[] = [
  { id: "bilingual", label: "Bilingual (EN + 中文)" },
  { id: "english", label: "English Only" },
];

export default function UniversityChapterPage({ chapterId }: { chapterId: string }) {
  const chapter = getUniversityChapter(chapterId);
  const { data, warning } = useUniversityProgress();
  const [selectedTerm, setSelectedTerm] = useState<TermHighlightItem | null>(null);

  const highlightTerms = useMemo<TermHighlightItem[]>(() => {
    const base: TermHighlightItem[] = (chapter?.chineseGuide.terms ?? []).map(
      ([term, zh, desc]) => ({ term, zh, desc }),
    );
    const seen = new Set(base.map((t) => t.term.toLowerCase()));
    for (const acad of academicEnglishGlossary) {
      if (!seen.has(acad.term.toLowerCase())) {
        base.push({ term: acad.term, zh: acad.meaningZh, desc: acad.definitionEn });
      }
    }
    return base;
  }, [chapter]);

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
  const readingMode: UniversityReadingMode =
    data.readingMode === "english" ? "english" : "bilingual";
  const speechRate = data.speechRate ?? 1;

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
        <span className="uni-draft-note">草稿</span>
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
      </div>
      <p className="uni-meta" style={{ margin: 0 }}>
        Reading tip: Select any English word for offline lookup + 🔊 pronunciation, click any dotted-underlined term, or tap <strong>译</strong> beside a paragraph to reveal its Chinese translation in the margin.
      </p>

      {selectedTerm && (
        <aside className="uni-term-popover" role="region" aria-label="Selected term explanation">
          <div className="row" style={{ alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
            <div>
              <strong>{selectedTerm.term}</strong>{" "}
              <span lang="zh-Hans" style={{ color: "var(--trace)", fontWeight: 650 }}>
                {selectedTerm.zh}
              </span>
            </div>
            <div className="row" style={{ gap: "6px" }}>
              <button
                type="button"
                className="btn secondary"
                onClick={() => speakEnglish(selectedTerm.term, speechRate)}
              >
                🔊 Listen
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => setSelectedTerm(null)}
              >
                Close
              </button>
            </div>
          </div>
          <p style={{ margin: "6px 0 0" }}>{selectedTerm.desc}</p>
        </aside>
      )}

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

      {readingMode === "bilingual" && (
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
                    <td>
                      <div className="row" style={{ alignItems: "center", justifyContent: "space-between", gap: "6px", flexWrap: "nowrap" }}>
                        <strong>{en}</strong>
                        <button
                          type="button"
                          className="uni-speak-btn"
                          aria-label={`Pronounce ${en}`}
                          onClick={() => speakEnglish(en, speechRate)}
                        >
                          🔊
                        </button>
                      </div>
                    </td>
                    <td>{zh}</td>
                    <td>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <TermHighlightContext.Provider
        value={{
          enabled: true,
          terms: highlightTerms,
          onSelect: (item) => setSelectedTerm(item),
        }}
      >
        <ParagraphTranslateContext.Provider value={true}>
          <div className="teaching-engine" id="uni-textbook-body">
            <BlockList
              blocks={chapter.blocks}
              level={2}
              sectionClass="a2-panel"
              prefix={chapter.id}
              english={true}
            />
          </div>
        </ParagraphTranslateContext.Provider>
      </TermHighlightContext.Provider>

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
