import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, usePath } from "../../app/router";
import { PageHeading } from "../academy2/Curriculum";
import {
  chaptersForCourse,
  diagnosticQuestions,
  filterUniversityChapters,
  getUniversityChapter,
  getUniversityCourse,
  uecRoadmap,
  universityChapters,
  universityCourses,
  universityProjects,
} from "../../content/university";
import { scoreDiagnostic } from "../../grading/university/diagnostic";
import { gradeMockExam, universityExams, weeksUntilDate, type ExamResult, type MockExam } from "../../grading/university/exam";
import { dueReviewCards, summarizeChapterProgress } from "../../grading/university/review";
import { buildZipArchive, zipFilenameForProject } from "../../grading/university/starterPack";
import { getPortfolioStarterKit } from "../../content/university/starterTemplates";
import {
  exportUniversityJson,
  importUniversityJson,
  recordExamAttempt,
  recordReviewGrade,
  saveDiagnosticResult,
  setTargetStartDate,
  toggleProjectDeliverable,
  useUniversityProgress,
} from "../../progress/university";
import { RichText } from "../academy2/teaching/math";
import "../academy2/teaching/teaching.css";
import "./university.css";

type Tab = "courses" | "roadmap" | "diagnostic" | "textbook" | "exam" | "review" | "portfolio";
type Pillar = "math" | "stat" | "cs" | "ai" | "tool";

function coursePillar(courseId: string): Pillar {
  if (courseId.startsWith("math")) return "math";
  if (courseId.startsWith("stat")) return "stat";
  if (courseId.startsWith("ml") || courseId.startsWith("dl")) return "ai";
  if (courseId.startsWith("tool")) return "tool";
  return "cs";
}

function PillarIcon({ pillar }: { pillar: Pillar }) {
  switch (pillar) {
    case "math":
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 4H6l5 6-5 6h9" />
        </svg>
      );
    case "stat":
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 15.5c2.2 0 3.2-1.8 4.4-6.2C7.8 6 8.8 4.5 10 4.5s2.2 1.5 3.1 4.8c1.2 4.4 2.2 6.2 4.4 6.2" />
          <line x1="2.5" y1="16.5" x2="17.5" y2="16.5" />
        </svg>
      );
    case "ai":
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="4.5" cy="6" r="1.8" />
          <circle cx="4.5" cy="14" r="1.8" />
          <circle cx="15.5" cy="10" r="2" />
          <path d="M6.2 6.7L13.5 9.4M6.2 13.3L13.5 10.6" />
          <circle cx="10" cy="4.5" r="1.4" />
          <path d="M11.1 5.4L14.1 8.4" />
        </svg>
      );
    case "tool":
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3.5" width="14" height="13" rx="2" />
          <line x1="3" y1="8" x2="17" y2="8" />
          <line x1="8.5" y1="8" x2="8.5" y2="16.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7.5 6L3.5 10l4 4M12.5 6l4 4-4 4" />
        </svg>
      );
  }
}

const tabs: { id: Tab; label: string }[] = [
  { id: "courses", label: "Core Courses (12+3)" },
  { id: "roadmap", label: "52-Week UEC Plan" },
  { id: "diagnostic", label: "Readiness Check" },
  { id: "textbook", label: "Deep Chapters (45)" },
  { id: "exam", label: "Mock Exams (4)" },
  { id: "review", label: "SRS Review" },
  { id: "portfolio", label: "Portfolio (5)" },
];

export default function UniversityHub() {
  const path = usePath();
  const rawTab = new URLSearchParams(path.split("?")[1]).get("tab");
  const activeTab: Tab = tabs.some((t) => t.id === rawTab) ? (rawTab as Tab) : "courses";

  const { data, warning } = useUniversityProgress();
  const [diagDraft, setDiagDraft] = useState<Record<string, string>>(
    () => data.diagnostic?.answers ?? {},
  );
  const [diagSavedMsg, setDiagSavedMsg] = useState("");
  const [backupMsg, setBackupMsg] = useState("");
  const backupInputRef = useRef<HTMLInputElement>(null);
  const [now, setNow] = useState(() => Date.now());
  const [courseFilter, setCourseFilter] = useState("all");
  const [chapterQuery, setChapterQuery] = useState("");

  const coreCourses = universityCourses.filter((c) => c.tier === "core");
  const practicalCourses = universityCourses.filter((c) => c.tier === "practical");
  const dueCards = dueReviewCards(data.reviewCards, now);
  const totalCards = Object.keys(data.reviewCards).length;

  const completedChapters = universityChapters.filter(
    (ch) => summarizeChapterProgress(data.chapterAttempts[ch.id], ch.questions.length).status === "complete",
  ).length;
  const totalExercises = universityChapters.reduce((sum, ch) => sum + ch.questions.length, 0);
  const passedExercises = universityChapters.reduce(
    (sum, ch) => sum + summarizeChapterProgress(data.chapterAttempts[ch.id], ch.questions.length).passed,
    0,
  );
  const examCount = data.examHistory?.length ?? 0;

  function onExportBackup() {
    const blob = new Blob([exportUniversityJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nico-university-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg("University backup exported.");
  }

  async function onImportBackup(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 2_000_000) {
      setBackupMsg("Backup file exceeds 2 MB limit.");
      return;
    }
    const res = importUniversityJson(await file.text());
    setBackupMsg(res.message);
  }

  const diagReport = data.diagnostic ? scoreDiagnostic(data.diagnostic.answers) : null;

  function onSubmitDiagnostic(e: FormEvent) {
    e.preventDefault();
    saveDiagnosticResult(diagDraft, Date.now());
    setDiagSavedMsg("Diagnostic saved locally. Recommended starting courses updated below.");
  }

  return (
    <div className="a2-page uni-page" lang="en">
      <div className="uni-hub-banner">
        <PageHeading
          title="University DS & AI Prep"
          english="UEC → DATA SCIENCE & AI"
          intro="Focused preparation for an English-taught Data Science & AI degree: 12 university core courses, 3 practical skill tracks (including Excel & Spreadsheet Analytics), full-depth textbook chapters, and 5 GitHub portfolio builds."
        />
        <svg className="uni-hub-motif" viewBox="0 0 360 120" fill="none" aria-hidden="true">
          <path d="M12 96C62 94 78 24 128 24s66 70 116 70 68-44 104-50" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          <path d="M12 104C68 82 108 42 178 46s106 38 170 8" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
          <circle cx="128" cy="24" r="4" fill="currentColor" opacity="0.6" />
          <circle cx="244" cy="94" r="3.5" fill="currentColor" opacity="0.5" />
          <circle cx="178" cy="46" r="3" fill="currentColor" opacity="0.45" />
          <circle cx="312" cy="54" r="3.5" fill="currentColor" opacity="0.55" />
        </svg>
      </div>
      {warning && <p role="status">{warning}</p>}

      <section className="uni-summary-strip" aria-label="University progress summary and backup">
        <div className="uni-summary-stats">
          <span>Deep chapters: <strong>{completedChapters}/{universityChapters.length}</strong></span>
          <span>Exercises passed: <strong>{passedExercises}/{totalExercises}</strong></span>
          <span>Exams taken: <strong>{examCount}</strong></span>
          <span>SRS due: <strong>{dueCards.length}</strong></span>
        </div>
        <div className="row">
          <button type="button" className="btn secondary" onClick={onExportBackup}>
            Export DS&amp;AI Backup
          </button>
          <button
            type="button"
            className="btn ghost"
            onClick={() => backupInputRef.current?.click()}
          >
            Import Backup
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={onImportBackup}
            aria-label="Import University DS and AI JSON backup"
          />
        </div>
        {backupMsg && <p role="status" style={{ flexBasis: "100%", margin: 0 }}>{backupMsg}</p>}
      </section>

      <nav className="uni-tabs" aria-label="University track sections">
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            to={tab.id === "courses" ? "/university" : `/university?tab=${tab.id}`}
            aria-current={activeTab === tab.id ? "page" : undefined}
          >
            {tab.label}
            {tab.id === "review" && dueCards.length > 0 ? ` (${dueCards.length})` : ""}
          </Link>
        ))}
      </nav>

      {activeTab === "courses" && (
        <>
          <section className="a2-panel">
            <div className="a2-section-heading">
              <div>
                <h2>Tier 1 · 12 University DS &amp; AI Core Courses</h2>
                <p>Aligned to Year 1–2 undergraduate syllabi (Calculus, Linear Algebra, Discrete Math, Probability, Inference, Regression, Python, DSA, SQL, ML, Deep Learning, Software Engineering).</p>
              </div>
              <span className="uni-badge core">CORE TRACK</span>
            </div>
            <div className="uni-grid-3">
              {coreCourses.map((course) => {
                const chs = chaptersForCourse(course.id);
                const passedCh = chs.filter(
                  (ch) =>
                    summarizeChapterProgress(data.chapterAttempts[ch.id], ch.questions.length)
                      .status === "complete",
                ).length;
                const pillar = coursePillar(course.id);
                return (
                  <Link
                    key={course.id}
                    to={`/university/course/${course.id}`}
                    className="uni-card"
                    data-pillar={pillar}
                  >
                    <div className="uni-card-top">
                      <span className="uni-code-wrap">
                        <span className="uni-pillar-icon"><PillarIcon pillar={pillar} /></span>
                        <span className="uni-code">{course.code}</span>
                      </span>
                      <span className="uni-badge core">Q{course.quarter}</span>
                    </div>
                    <h3>{course.english}</h3>
                    <small>{course.title}</small>
                    <p className="uni-meta">{course.summary}</p>
                    <small>
                      {chs.length > 0
                        ? `${passedCh}/${chs.length} deep chapters passed · ${course.weeklyHours}`
                        : `Bridge links (${course.linkedCourses.length}) · ${course.weeklyHours}`}
                    </small>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="a2-panel">
            <div className="a2-section-heading">
              <div>
                <h2>Tier 2 · 3 High-Value Practical Tracks (incl. Excel)</h2>
                <p>Daily productivity, spreadsheet analytics, Linux/CLI, and English academic writing skills used across every university semester and internship.</p>
              </div>
              <span className="uni-badge practical">PRACTICAL</span>
            </div>
            <div className="uni-grid-3">
              {practicalCourses.map((course) => {
                const pillar = coursePillar(course.id);
                return (
                  <Link
                    key={course.id}
                    to={`/university/course/${course.id}`}
                    className="uni-card"
                    data-pillar={pillar}
                  >
                    <div className="uni-card-top">
                      <span className="uni-code-wrap">
                        <span className="uni-pillar-icon"><PillarIcon pillar={pillar} /></span>
                        <span className="uni-code">{course.code}</span>
                      </span>
                      <span className="uni-badge practical">Q{course.quarter}</span>
                    </div>
                    <h3>{course.english}</h3>
                    <small>{course.title}</small>
                    <p className="uni-meta">{course.summary}</p>
                    <small>
                      {course.chapterIds.length > 0
                        ? `${course.chapterIds.length} deep ${course.chapterIds.length === 1 ? "chapter" : "chapters"}${course.linkedLessons.length ? ` + ${course.linkedLessons.length} interactive labs` : ""}`
                        : `${course.linkedCourses.length} linked courses · ${course.weeklyHours}`}
                    </small>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="a2-panel" aria-label="Supplementary interactive practice catalog">
            <div className="a2-section-heading">
              <div>
                <h2>Supplementary Interactive Practice Catalog</h2>
                <p>Original Nico foundation lessons (Excel E-route, Python B-route, Systems &amp; Network A-route) and Academy2 topic labs are consolidated here for quick drill access.</p>
              </div>
              <span className="uni-badge bridge">LEGACY &amp; DRILLS</span>
            </div>
            <div className="a2-quick-links">
              <Link to="/courses">Browse Academy2 Subject Catalog</Link>
              <Link to="/paths">Interactive Track Maps</Link>
              <Link to="/study">Study Library &amp; Flashcards</Link>
              <Link to="/vocabulary">Technical English Vocabulary</Link>
            </div>
          </section>
        </>
      )}

      {activeTab === "roadmap" && (
        <section className="a2-panel">
          <div className="a2-section-heading">
            <div>
              <h2>52-Week UEC-to-University Study Plan</h2>
              <p>Designed around a 1-year timeline while protecting your UEC (统考) exam preparation.</p>
            </div>
          </div>
          <div className="uni-summary-strip" style={{ marginBottom: "14px" }}>
            <label style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px", minHeight: "44px" }}>
              <span>Target university entry date (optional):</span>
              <input
                type="date"
                value={data.targetStartDate ?? ""}
                onChange={(e) => setTargetStartDate(e.target.value)}
                style={{ minHeight: "44px", padding: "6px 10px" }}
              />
            </label>
            {(() => {
              const weeks = weeksUntilDate(data.targetStartDate ?? "", now);
              if (weeks === null) {
                return <span className="uni-meta">Set your planned intake date to see remaining weeks.</span>;
              }
              const recQ = weeks > 39 ? "Quarter 1 (Light Bridge)" : weeks > 26 ? "Quarter 2 (UEC Exam Mode)" : weeks > 12 ? "Quarter 3 (Post-UEC Core Sprint)" : "Quarter 4 (Pre-Uni Launch)";
              return (
                <span>
                  <strong>{weeks} weeks</strong> remaining · Recommended phase: <strong>{recQ}</strong>
                </span>
              );
            })()}
          </div>
          <div className="uni-grid-2">
            {uecRoadmap.map((q) => (
              <article key={q.quarter} className="uni-card">
                <div className="uni-card-top">
                  <span className="uni-code">{q.weeks}</span>
                  <span className="uni-badge core">{q.weeklyBudget}</span>
                </div>
                <h3>{q.english}</h3>
                <small>{q.label}</small>
                <p>{q.uecAlignment}</p>
                <div className="a2-quick-links">
                  {q.courseIds.map((cid) => {
                    const c = getUniversityCourse(cid);
                    return (
                      <Link key={cid} to={`/university/course/${cid}`}>
                        {c ? c.code : cid}
                      </Link>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeTab === "diagnostic" && (
        <section className="a2-panel">
          <div className="a2-section-heading">
            <div>
              <h2>UEC → University Readiness Diagnostic (10 Questions)</h2>
              <p>Find your honest starting point across Calculus/Linear Algebra, Probability/Stats, Python, Data/Excel, and Algorithms.</p>
            </div>
          </div>
          <form onSubmit={onSubmitDiagnostic}>
            {diagnosticQuestions.map((q, idx) => (
              <div key={q.id} className="uni-diag-q">
                <fieldset>
                  <legend>
                    {idx + 1}. {q.prompt}
                  </legend>
                  <small className="uni-meta">{q.promptZh}</small>
                  {q.options.map((opt) => (
                    <label key={opt.id} className="teaching-option">
                      <input
                        type="radio"
                        name={q.id}
                        value={opt.id}
                        checked={(diagDraft[q.id] ?? "") === opt.id}
                        onChange={() =>
                          setDiagDraft((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </fieldset>
              </div>
            ))}
            <div className="row" style={{ marginTop: "16px" }}>
              <button type="submit" className="btn">
                Score &amp; Save Placement
              </button>
            </div>
            {diagSavedMsg && <p role="status">{diagSavedMsg}</p>}
          </form>

          {diagReport && (
            <div className="a2-panel" style={{ marginTop: "18px" }}>
              <h3>
                Your Diagnostic Summary: {diagReport.correctCount}/{diagReport.totalQuestions} correct
              </h3>
              <ul className="uni-pillar-list">
                {diagReport.pillars.map((p) => (
                  <li key={p.pillar}>
                    <div className="uni-card-top">
                      <strong>
                        {p.title} ({p.chinese})
                      </strong>
                      <span
                        className={`uni-badge ${
                          p.tier === "accelerate"
                            ? "practical"
                            : p.tier === "ready"
                              ? "core"
                              : "bridge"
                        }`}
                      >
                        {p.correct}/{p.total} · {p.tier}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <h4 style={{ marginTop: "14px" }}>Recommended Starting Sequence (Weakest Pillars First)</h4>
              <div className="a2-quick-links">
                {diagReport.recommendedOrder.slice(0, 6).map((cid) => {
                  const c = getUniversityCourse(cid);
                  return (
                    <Link key={cid} to={`/university/course/${cid}`}>
                      {c ? `${c.code} · ${c.english}` : cid}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === "textbook" && (
        <section className="a2-panel">
          <div className="a2-section-heading">
            <div>
              <h2>{universityChapters.length} Deep University Textbook Chapters</h2>
              <p>3 full chapters across every single one of the 15 courses with derivations, worked examples, runnable Python, and graded exercises.</p>
            </div>
          </div>
          {(() => {
            const filtered = filterUniversityChapters(universityChapters, {
              courseId: courseFilter,
              query: chapterQuery,
            });
            return (
              <>
                <div className="uni-filter-bar" role="search" aria-label="Filter deep university chapters">
                  <select
                    aria-label="Filter by course"
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                  >
                    <option value="all">All 15 courses ({universityChapters.length})</option>
                    {universityCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} · {c.english}
                      </option>
                    ))}
                  </select>
                  <input
                    type="search"
                    aria-label="Search chapters by English or Chinese keyword"
                    placeholder="Search title, term, SQL, Excel, Bayes..."
                    value={chapterQuery}
                    onChange={(e) => setChapterQuery(e.target.value)}
                  />
                  <span className="uni-badge core">
                    Showing {filtered.length}/{universityChapters.length}
                  </span>
                </div>
                {filtered.length === 0 ? (
                  <div className="uni-bridge">
                    <p>No chapters matched "{chapterQuery}".</p>
                    <button
                      type="button"
                      className="btn secondary"
                      onClick={() => {
                        setCourseFilter("all");
                        setChapterQuery("");
                      }}
                    >
                      Reset chapter filters
                    </button>
                  </div>
                ) : (
                  <div className="uni-grid-2">
                    {filtered.map((ch) => {
                      const parent = getUniversityCourse(ch.courseId);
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
                            <span className="uni-code">
                              {parent?.code} · Ch {ch.number}
                            </span>
                            <span className="uni-draft-note">草稿</span>
                          </div>
                          <h3>{ch.english}</h3>
                          <small>{ch.title}</small>
                          <small>
                            ~{ch.estimatedMinutes} min · {prog.passed}/{prog.total} exercises passed
                          </small>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </>
            );
          })()}
        </section>
      )}

      {activeTab === "exam" && (
        <MockExamPanel
          history={data.examHistory ?? []}
          onRecorded={(ts) => setNow(ts)}
        />
      )}

      {activeTab === "review" && (
        <section className="a2-panel">
          <div className="a2-section-heading">
            <div>
              <h2>Spaced Repetition &amp; Mistake Queue</h2>
              <p>Every exercise you attempt in Deep Chapters enters your local SRS schedule. Wrong answers are scheduled for review in 1 day; mastered items expand to 3+ days.</p>
            </div>
          </div>
          <p className="uni-meta">
            Recorded review cards: <strong>{totalCards}</strong> · Due now: <strong>{dueCards.length}</strong>
          </p>
          {dueCards.length === 0 ? (
            <div className="uni-bridge">
              <p>
                No review cards are currently due. Attempt exercises inside any{" "}
                <Link to="/university?tab=textbook">Deep Textbook Chapter</Link> to build your real review queue.
              </p>
            </div>
          ) : (
            <div className="uni-grid-2">
              {dueCards.map((card) => {
                const ch = getUniversityChapter(card.chapterId);
                return (
                  <article key={card.key} className="uni-card">
                    <div className="uni-card-top">
                      <span className="uni-code">{ch?.english ?? card.chapterId}</span>
                      <span className="uni-badge bridge">
                        Lapses: {card.lapses} · Reps: {card.reps}
                      </span>
                    </div>
                    <p>
                      <RichText text={card.prompt} />
                    </p>
                    <div className="row">
                      <button
                        type="button"
                        className="btn secondary"
                        onClick={() => {
                          const ts = Date.now();
                          recordReviewGrade(card.key, false, ts);
                          setNow(ts);
                        }}
                      >
                        Forgot · Review in 1d
                      </button>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => {
                          const ts = Date.now();
                          recordReviewGrade(card.key, true, ts);
                          setNow(ts);
                        }}
                      >
                        Recalled · Advance
                      </button>
                      <Link to={`/university/chapter/${card.chapterId}`}>
                        Open chapter
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === "portfolio" && (
        <section className="a2-panel">
          <div className="a2-section-heading">
            <div>
              <h2>5 GitHub Portfolio Capstone Projects</h2>
              <p>Concrete projects you can show in university applications, scholarship interviews, and Year 1–2 internships.</p>
            </div>
          </div>
          <div className="uni-grid-2">
            {universityProjects.map((proj) => {
              const checked = data.projectChecks[proj.id] ?? [];
              return (
                <article key={proj.id} className="uni-card">
                  <div className="uni-card-top">
                    <span className="uni-code">{proj.code}</span>
                    <span className="uni-badge practical">
                      Q{proj.quarter} · {checked.length}/{proj.deliverables.length} done
                    </span>
                  </div>
                  <h3>{proj.english}</h3>
                  <small>{proj.title}</small>
                  <p>{proj.summary}</p>
                  <ul className="uni-checklist">
                    {proj.deliverables.map((d) => (
                      <li key={d.id}>
                        <label>
                          <input
                            type="checkbox"
                            checked={checked.includes(d.id)}
                            onChange={() => toggleProjectDeliverable(proj.id, d.id)}
                          />
                          <span>{d.label}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                    <div className="a2-quick-links">
                    <Link to={`/lab/${proj.labId}`}>Open {proj.labId} lab</Link>
                    {proj.courseIds.map((cid) => (
                      <Link key={cid} to={`/university/course/${cid}`}>
                        {getUniversityCourse(cid)?.code ?? cid}
                      </Link>
                    ))}
                  </div>
                  <PortfolioKitControls projectId={proj.id} />
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function PortfolioKitControls({ projectId }: { projectId: string }) {
  const kit = getPortfolioStarterKit(projectId);
  const [selectedIdx, setSelectedIdx] = useState(0);
  if (!kit || kit.files.length === 0) return null;

  const activeFile = kit.files[selectedIdx] ?? kit.files[0]!;

  function onDownloadZip() {
    if (!kit) return;
    const bytes = buildZipArchive(kit.files);
    const buffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = zipFilenameForProject(kit.projectId);
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="uni-kit-box">
      <div className="row" style={{ alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
        <button type="button" className="btn secondary" onClick={onDownloadZip}>
          Download Starter Kit (.zip)
        </button>
        <small className="uni-meta">
          {kit.files.length} files · <code>{kit.quickstart}</code>
        </small>
      </div>
      <details className="uni-kit-preview">
        <summary>Preview Starter Files ({kit.files.length})</summary>
        <div className="uni-kit-files" role="tablist" aria-label="Starter kit files">
          {kit.files.map((file, idx) => (
            <button
              key={file.path}
              type="button"
              role="tab"
              aria-selected={idx === selectedIdx}
              className={`uni-kit-tab ${idx === selectedIdx ? "active" : ""}`}
              onClick={() => setSelectedIdx(idx)}
            >
              {file.path.replace(`${kit.folderName}/`, "")}
            </button>
          ))}
        </div>
        <pre tabIndex={0}>
          <code>{activeFile.content}</code>
        </pre>
      </details>
    </div>
  );
}

function MockExamPanel({
  history,
  onRecorded,
}: {
  history: { examId: string; completedAt: number; correct: number; total: number; elapsedSec: number }[];
  onRecorded: (ts: number) => void;
}) {
  const [selectedExam, setSelectedExam] = useState<MockExam>(universityExams[0]!);
  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ExamResult | null>(null);

  const totalDurationSec = selectedExam.durationMinutes * 60;

  useEffect(() => {
    if (!running || result) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, result]);

  function startExam(exam: MockExam) {
    setSelectedExam(exam);
    setAnswers({});
    setResult(null);
    setSecondsLeft(exam.durationMinutes * 60);
    setRunning(true);
  }

  function submitExam(e?: FormEvent) {
    e?.preventDefault();
    const elapsedSec = Math.max(1, totalDurationSec - secondsLeft);
    const graded = gradeMockExam(selectedExam, answers, elapsedSec);
    setResult(graded);
    setRunning(false);

    const ts = Date.now();
    recordExamAttempt(
      {
        examId: selectedExam.id,
        completedAt: ts,
        correct: graded.correct,
        total: graded.total,
        elapsedSec: graded.elapsedSec,
        answers,
      },
      graded.missed.map((q) => ({
        chapterId: q.chapterId ?? q.courseId,
        questionId: q.id,
        prompt: q.prompt,
      })),
      ts,
    );
    onRecorded(ts);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section className="a2-panel">
      <div className="a2-section-heading">
        <div>
          <h2>University Timed Mock Exams</h2>
          <p>Closed-book practice without hints. Missed questions are automatically added to your SRS Review queue.</p>
        </div>
      </div>

      {!running && (
        <div className="uni-grid-2">
          {universityExams.map((exam) => {
            const past = history.filter((h) => h.examId === exam.id);
            const latest = past.at(-1);
            return (
              <article key={exam.id} className="uni-card">
                <div className="uni-card-top">
                  <span className="uni-code">{exam.durationMinutes} MIN · {exam.questions.length} Qs</span>
                  <span className="uni-badge core">TIMED EXAM</span>
                </div>
                <h3>{exam.english}</h3>
                <small>{exam.title}</small>
                <p className="uni-meta">{exam.description}</p>
                {latest && (
                  <small>
                    Latest real score: <strong>{latest.correct}/{latest.total}</strong> ({Math.round((latest.correct / latest.total) * 100)}%) · Attempts: {past.length}
                  </small>
                )}
                <div className="row">
                  <button type="button" className="btn" onClick={() => startExam(exam)}>
                    {latest ? "Retake Timed Exam" : "Start Timed Exam"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {running && !result && (
        <form onSubmit={submitExam} style={{ marginTop: "16px" }}>
          <div className="uni-exam-bar">
            <div>
              <strong>{selectedExam.english}</strong>
              <div className="uni-meta">Closed-book mode · Hints hidden</div>
            </div>
            <div className="uni-exam-timer" aria-live="polite">
              {secondsLeft === 0 ? "00:00 (Time up — submit now)" : `${mm}:${ss}`}
            </div>
          </div>

          {selectedExam.questions.map((q, idx) => (
            <div key={q.id} className="uni-diag-q">
              <fieldset>
                <legend>
                  {idx + 1}. <RichText text={q.prompt} />
                </legend>
                {q.options.map((opt) => (
                  <label key={opt.id} className="teaching-option">
                    <input
                      type="radio"
                      name={q.id}
                      value={opt.id}
                      checked={(answers[q.id] ?? "") === opt.id}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                      }
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </fieldset>
            </div>
          ))}

          <div className="row" style={{ marginTop: "18px" }}>
            <button type="submit" className="btn">
              Submit &amp; Grade Exam
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setRunning(false)}
            >
              Cancel Exam
            </button>
          </div>
        </form>
      )}

      {result && (
        <div className="a2-panel" style={{ marginTop: "18px" }}>
          <h3>
            Score: {result.correct}/{result.total} ({result.scorePercent}%) · Time: {Math.floor(result.elapsedSec / 60)}m {result.elapsedSec % 60}s
          </h3>
          <p className="uni-meta">
            {result.unanswered > 0 && `${result.unanswered} unanswered question(s) counted as incorrect. `}
            {result.missed.length > 0
              ? `${result.missed.length} missed question(s) scheduled into your SRS Review queue.`
              : "Zero missed questions on this sitting!"}
          </p>
          <h4>Breakdown by Course</h4>
          <ul className="uni-pillar-list">
            {result.byCourse.map((row) => {
              const c = getUniversityCourse(row.courseId);
              return (
                <li key={row.courseId}>
                  <div className="uni-card-top">
                    <Link to={`/university/course/${row.courseId}`}>
                      {c ? `${c.code} · ${c.english}` : row.courseId}
                    </Link>
                    <span className={`uni-badge ${row.correct === row.total ? "practical" : "bridge"}`}>
                      {row.correct}/{row.total}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
          {result.missed.length > 0 && (
            <>
              <h4 style={{ marginTop: "14px" }}>Review Missed Explanations</h4>
              <ul>
                {result.missed.map((q) => (
                  <li key={q.id}>
                    <strong><RichText text={q.prompt} /></strong> — <RichText text={q.explanation} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}
