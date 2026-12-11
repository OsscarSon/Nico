import { useState } from "react";
import { Link, navigate, usePath } from "../../app/router";
import { artUrl } from "../../art";
import { academyTracks, coursesFor, curriculum, stages, type AcademyTrackId, type Course, type CourseStatus, type Stage } from "../../content/academy";
import { routeNode } from "../../content/route-view";
import { legacyQualityLabels, originalCourseTitle, originalStageCopy, originalStatusLabels } from "../../content/immersion/academyShellCopy";
import { originalPathIntroductions, originalPathTitles } from "../../content/immersion/catalogue";
import { originalPlanPrerequisites, originalPlanUnits, originalProjectIdea } from "../../content/immersion/legacyPlanCopy";
import { usePreferences } from "../../preferences/store";
import { useProgress } from "../../progress/useProgress";

function catalogueStageSummary(stage: Stage) {
  const entries = coursesFor(stage);
  if (stage !== "Advanced") return `${entries.filter(course => course.status === "live").length} / ${entries.length} available`;
  return `${entries.filter(course => course.status === "flagship").length} featured · ${entries.filter(course => course.status === "reading").length} reading paths`;
}

function CourseRow({ course }: { course: Course }) {
  const progress = useProgress();
  const node = routeNode(course);
  const lesson = node.lesson;
  const tag = <span className={`course-tag ${course.status}`}>{originalStatusLabels[course.status]}</span>;
  if (lesson) return (
    <li className="academy-course live-course">
      <Link to={`/lesson/${lesson.id}`}>
        <span className="course-code mono">{course.id}</span>
        <span className="course-title"><strong>{originalCourseTitle(course, lesson.id)}</strong><small>{lesson.estimatedMinutes} min · {progress.lessons[lesson.id] ? "Completed · Ready to review" : "Interactive practice and quiz"} · {legacyQualityLabels[lesson.quality.state]}</small></span>
        {tag}<span className="course-arrow" aria-hidden="true">↗</span>
      </Link>
    </li>
  );
  return (
    <li className="academy-course">
      <details>
        <summary><span className="course-code mono">{course.id}</span><span className="course-title"><strong>{originalCourseTitle(course)}</strong><small>View plan</small></span>{tag}<span className="course-arrow" aria-hidden="true">＋</span></summary>
        <div className="course-details">{node.plannedArt && <img className="planned-preview" src={artUrl(node.plannedArt)} alt={`Preview illustration for planned lesson ${course.id}`} width={1600} height={900} />}
          <p>{course.status === "reading" ? "The reading path is still in development." : "This course is planned and is not yet available."}</p>
          {course.units && <p>Planned units · {originalPlanUnits(course.id, course.units).join(" · ")}</p>}
          {course.prerequisites && <p>Suggested preparation · {originalPlanPrerequisites(course.prerequisites)}</p>}
          {course.project && <p>Project idea · {originalProjectIdea(course.project)}</p>}
          <p>Development phase P{course.phase} · {originalStatusLabels[course.status]}</p>
        </div>
      </details>
    </li>
  );
}

/** 路线页：先选阶段，再选路线，右侧看这条路线下的课程（不带搜索，搜索归「课程」页）。 */
export function PathsCatalog() {
  const params = new URLSearchParams(usePath().split("?")[1]);
  const stage = stages.find(s => s.id === params.get("stage"))?.id ?? "Foundation";
  const trackId = (academyTracks.find(t => t.id === params.get("track"))?.id ?? "A") as AcademyTrackId;
  const setStage = (value: Stage) => navigate(`/paths?stage=${value}&track=${trackId}`);
  const setTrackId = (value: AcademyTrackId) => navigate(`/paths?stage=${stage}&track=${value}`);
  const preferences = usePreferences();
  const stageCourses = coursesFor(stage);
  const visibleTracks = academyTracks.filter(t => stageCourses.some(c => c.track === t.id));
  const selected = visibleTracks.find(t => t.id === trackId) ?? visibleTracks[0]!;
  const selectedCourses = coursesFor(stage, selected.id);
  const stageInfo = originalStageCopy[stage];

  return (
    <div className="academy-catalog">
      <div className="academy-section-head" style={{ marginTop: 0 }}><div><h2 id="stages-heading">Choose a stage</h2><p>Choose a starting point and explore at your own pace.</p></div><span className="academy-eyebrow">3 PHASES</span></div>
      <div className="academy-stages" role="group" aria-labelledby="stages-heading">
        {stages.map((s, i) => <button key={s.id} className="academy-stage" aria-pressed={stage === s.id} onClick={() => setStage(s.id)}>
          <span className="academy-eyebrow">PHASE 0{i + 1}<span>{s.id}</span></span>
          <strong>{s.id}</strong><span className="muted">{originalStageCopy[s.id].subtitle}</span><span className="stage-count">{catalogueStageSummary(s.id)}</span>
        </button>)}
      </div>
      <div className="academy-section-head" id="academy-tracks"><div><h2 id="tracks-heading">Learning paths</h2><p>{stageInfo.subtitle} · More lessons are planned</p></div><span className="academy-eyebrow">{visibleTracks.length} TRACKS</span></div>
      <div className="academy-workspace">
        <div className="academy-tracklist" role="group" aria-labelledby="tracks-heading">
          {visibleTracks.map(t => {
            const entries = coursesFor(stage, t.id);
            return <button className="academy-track" key={t.id} aria-pressed={selected.id === t.id} onClick={() => setTrackId(t.id)}>
              {t.art ? <img className="track-emblem" src={artUrl(t.art)} alt="" width={64} height={64} /> : <span className="art-placeholder" aria-label={`Illustration unavailable for ${originalPathTitles[t.id]}`}>Illustration<br />unavailable</span>}
              <span className="academy-track-text"><strong>{t.id} · {originalPathTitles[t.id]}</strong><small>{stage === "Foundation" ? `${entries.filter(c => c.status === "live").length} / ${entries.length} available` : `${entries.length} courses`}</small></span>
              <span aria-hidden="true" className="muted">›</span>
            </button>;
          })}
        </div>
        <section className="panel academy-course-panel" aria-labelledby="course-panel-title">
          <header className="academy-panel-head"><div><h3 id="course-panel-title">{originalPathTitles[selected.id]}</h3><p>{originalPathIntroductions[selected.id]} · {stage}</p></div><span className="course-tag">{selectedCourses.length} courses</span></header>
          <p className="academy-notice">{stageInfo.note}</p>
          <Link className="academy-map-link" to={`/paths/${selected.id.toLowerCase()}?stage=${stage}`}>Open path {selected.id} map →</Link>
          <ul className="academy-courses">{selectedCourses.filter(c => preferences.showPlanned || routeNode(c).available).map(c => <CourseRow key={c.id} course={c} />)}</ul>
          {!selectedCourses.some(c => preferences.showPlanned || routeNode(c).available) && <div className="academy-empty"><p>This path has no available courses. Planned courses are hidden by your settings.</p><Link to="/settings" className="btn secondary">Manage planned courses</Link></div>}
        </section>
      </div>
      <p className="academy-footnote">Availability counts show the courses you can start. Future releases, featured topics, and reading paths are still in planning.</p>
    </div>
  );
}

const PAGE_SIZE = 30;

/** 课程页：一份可搜索、可筛选的课程总目录（阶段 / 路线 / 状态），不再重复路线页的卡片。 */
export function CoursesCatalog() {
  const [stage, setStage] = useState<Stage | "all">("Foundation");
  const [trackId, setTrackId] = useState<AcademyTrackId | "all">("all");
  const [status, setStatus] = useState<CourseStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);

  const pool = curriculum
    .filter(c => (stage === "all" || c.stage === stage) && (trackId === "all" || c.track === trackId))
    .sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  const preferences = usePreferences();
  const needle = query.trim().toLocaleLowerCase();
  const results = pool.filter(course => {
    if (status !== "all" && course.status !== status) return false;
    const lesson = routeNode(course).lesson;
    return (preferences.showPlanned || lesson) &&
      `${course.id} ${course.title} ${originalCourseTitle(course, lesson?.id)}`.toLocaleLowerCase().includes(needle);
  });
  const reset = () => { setQuery(""); setStatus("all"); setTrackId("all"); setShown(PAGE_SIZE); };
  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); setShown(PAGE_SIZE); };

  return (
    <div className="academy-catalog">
      <div className="academy-stage-tabs" role="group" aria-label="Filter by stage">
        {([{ id: "all", title: "All stages" }, ...stages.map(({ id }) => ({ id, title: id }))] as { id: Stage | "all"; title: string }[]).map(s =>
          <button key={s.id} type="button" className="academy-chip" aria-pressed={stage === s.id} onClick={() => change(setStage)(s.id)}>{s.title}</button>)}
      </div>
      <section className="panel academy-course-panel" aria-labelledby="course-panel-title">
        <header className="academy-panel-head"><div><h3 id="course-panel-title">All courses</h3><p>{curriculum.length} catalogue entries. Open any available course to start learning.</p></div></header>
        <div className="academy-search">
          <label className="academy-search-input"><span className="sr-only">Search course titles or IDs</span><input type="search" placeholder="Search course titles or IDs…" value={query} onChange={e => change(setQuery)(e.target.value)} /></label>
          <select aria-label="Filter by path" value={trackId} onChange={e => change(setTrackId)(e.target.value as AcademyTrackId | "all")}><option value="all">All paths</option>{academyTracks.map(t => <option key={t.id} value={t.id}>{t.id} · {originalPathTitles[t.id]}</option>)}</select>
          <select aria-label="Filter by availability" value={status} onChange={e => change(setStatus)(e.target.value as CourseStatus | "all")}><option value="all">All statuses</option>{Object.entries(originalStatusLabels).map(([id, label]) => <option value={id} key={id}>{label}</option>)}</select>
        </div>
        <p className="academy-result-count" role="status">{results.length} courses found{query && ` · “${query}”`}</p>
        {results.length ? <>
          <ul className="academy-courses">{results.slice(0, shown).map(c => <CourseRow key={c.id} course={c} />)}</ul>
          {results.length > shown && <button type="button" className="btn secondary" onClick={() => setShown(n => n + PAGE_SIZE)}>Show more ({results.length - shown} remaining)</button>}
        </> : <div className="academy-empty"><p>No courses match your filters</p><button className="btn secondary" onClick={reset}>Clear search and filters</button></div>}
      </section>
      <p className="academy-footnote">Availability counts show the courses you can start. Future releases, featured topics, and reading paths are still in planning.</p>
    </div>
  );
}
