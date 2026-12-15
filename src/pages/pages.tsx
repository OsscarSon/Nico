import { Link, navigate } from "../app/router";
import { routeView } from "../content/route-view";
import { usePreferences } from "../preferences/store";
import { usePath } from "../app/router";
import { type Stage } from "../content/academy";
import { ProfilePage } from "../features/profile/ProfilePage";
import { EmptyState } from "../components/ui";
import { artUrl } from "../art";
import { CoursesCatalog, PathsCatalog } from "../features/academy/AcademyCatalog";
import { PathMap } from "../features/path/PathMap";
import { useProgress } from "../progress/useProgress";
import { streak } from "../progress/store";
import { AcademyDashboard } from "../features/academy2/Guides";
import { useAcademyPath } from "../features/academy2/learningPreference";
import { recommendedLesson } from "../content/academy2/model";
import { getPersonalPath } from "../content/academy2/paths";
import { ContinueTopic } from "../features/academy2/study/reading";
import { projectsP1 } from "../content/academy2/p1/projects";
import { topicEditionTitle } from "../content/immersion/topicEditions";
import { legacyEditionTitle } from "../content/immersion/legacyEdition";
import { originalPathIntroductions, originalPathTitles } from "../content/immersion/catalogue";
import { englishFunctionProject } from "../content/immersion/foundationWorkbench";
import { algorithmProjectCopy, dataProjectCopy, p1ProjectText } from "../content/immersion/projectCopy";

export function HomePage() {
  const progress = useProgress();
  const completedCount = Object.keys(progress.lessons).length;
  const days = streak(progress, new Date());

  const preferences = usePreferences();
  const { id: selected } = useAcademyPath();
  const targetLesson = recommendedLesson(progress, preferences.resumeHome, preferences.learningPath, selected);
  const resume = preferences.resumeHome && progress.resume && targetLesson?.id === progress.resume.lessonId ? progress.resume : null;

  return (
    <div className="a2-page a2-home">
      <div className="home-grid"><section className="academy-hero final-hero">
        <div className="hero-artwork" aria-hidden="true" style={{ backgroundImage: `url(${artUrl("home-hero-left-final.png")})` }} />
        <div className="hero-copy"><span className="academy-eyebrow">UNIVERSITY DS &amp; AI PREP · UEC → YEAR 1–2</span>
          <h1>Build your Data Science &amp; AI foundation</h1>
          <p>12 university core courses, Excel analytics, 30 deep textbook chapters with runnable Python, 4 timed mock exams, and a 52-week UEC-friendly study plan.</p>
          <div className="a2-hero-actions"><button className="btn" onClick={() => navigate("/university")}>Open DS &amp; AI Courses</button><Link to="/university?tab=diagnostic" className="a2-hero-secondary">Take Readiness Check</Link></div>
        </div>
        <figure className="home-preview">
          <img src={artUrl("hero-home-1600x900.png")} alt="Nico’s Byte beside a circuit-board learning path" width={1600} height={900} />
        </figure>
      </section>

      <section className="panel today final-continue" aria-labelledby="today-title">
        <div className="hero-artwork" aria-hidden="true" style={{ backgroundImage: `url(${artUrl("home-continue-final.png")})` }} />
        {targetLesson ? (
          <>
            <span className="pill available" style={{ justifySelf: "start" }}>
              {resume ? "Pick up where you left off" : completedCount ? "Next lesson" : "Start here"}
            </span>
            {selected && <Link className="a2-pinned" to="/paths">My learning path · {getPersonalPath(selected)?.english}</Link>}
            <h2 id="today-title">{topicEditionTitle(targetLesson.id) ?? legacyEditionTitle(targetLesson.id) ?? targetLesson.title}</h2>
            <p className="muted" style={{ margin: 0 }}>
              About {targetLesson.estimatedMinutes} minutes · Interactive practice, a quiz, and a transfer question
            </p>
            <div className="row">
              <Link to={`/lesson/${targetLesson.id}`} className="btn">
                {resume ? "Continue this lesson" : "Start this lesson"}
              </Link>
              {preferences.resumeHome&&<ContinueTopic/>}
            </div>
          </>
        ) : (
          <>
            <h2 id="today-title">You’ve finished all available lessons</h2>
            <p className="muted" style={{ margin: 0 }}>
              Keep practicing in the labs, or browse the planned lessons in each learning path.
            </p>
            <div className="row">
              <Link to="/lab" className="btn">Open the labs</Link>
              <Link to="/paths" className="btn secondary">View learning paths</Link>
            </div>
          </>
        )}
        {(completedCount > 0 || days > 0) && (
          <div className="stats">
            <div className="stat"><strong>{completedCount}</strong><span>Lessons completed</span></div>
            <div className="stat"><strong>{days}</strong><span>Consecutive study days</span></div>
          </div>
        )}
      </section>

      </div>
      <div className="a2-home-summary"><strong>12</strong> core courses <i /> <strong>3</strong> practical tracks <i /> <strong>30</strong> deep chapters <i /> <strong>4</strong> mock exams <Link to="/university">Browse all courses</Link></div>
      <AcademyDashboard />
    </div>
  );
}

export function PathsPage() {
  return <><header className="page-head"><h1>Original learning paths</h1><p>Choose a stage and a path to browse available and planned lessons.</p></header><PathsCatalog /></>;
}

export function CoursesPage() {
  return <><header className="page-head"><h1>Original course catalogue</h1><p>Search and filter the catalogue to find lessons you can begin today.</p></header><CoursesCatalog /></>;
}

export function TrackPage({ trackId }: { trackId: string }) {
  const query = new URLSearchParams(usePath().split("?")[1]);
  const stage: Stage = query.get("stage") === "Intermediate" ? "Intermediate" : query.get("stage") === "Advanced" ? "Advanced" : "Foundation";
  const track = routeView(trackId, stage);
  if (!track) return <NotFoundPage />;
  const available = track.nodes.filter(n => n.available).length;
  return <>
    <Link to={`/paths?stage=${stage}&track=${track.id.toUpperCase()}`} className="backlink">← All paths</Link>
    <header className="page-head track-head">{track.art && <img className="track-emblem lg" src={artUrl(track.art)} alt="" width={88} height={88} />}<div><span className="eyebrow">{stage} · Path {track.id.toUpperCase()}</span><h1>{originalPathTitles[track.id.toUpperCase()] ?? track.title}</h1><p>{originalPathIntroductions[track.id.toUpperCase()] ?? track.tagline}</p></div></header>
    <div className="route-overview"><p>{track.nodes.length} catalogue entries · {available} lessons available. Start any available lesson. Planned lessons are listed for reference.</p><img src={artUrl("roadmap-trace-banner.png")} alt="" width={1600} height={900} /></div>
    {track.nodes.length ? <PathMap track={track} /> : <EmptyState title="No catalogue entries at this stage" action={<Link to="/paths" className="btn">Browse other paths</Link>}>Try another stage to find available lessons.</EmptyState>}
  </>;
}

export function ProjectsPage() {
  return (
    <>
      <header className="page-head"><h1>Projects</h1></header>
      <section className="a2-page"><h2>P1 Mathematics and statistics projects</h2><div className="a2-resource-grid">{Object.entries(projectsP1).map(([id, project]) => {
        const copy = p1ProjectText(id) ?? englishFunctionProject(project).bench;
        return <Link className="a2-panel" key={id} to={"/projects/"+id}><strong>{copy.title} ↗</strong><p>{copy.intro}</p></Link>;
      })}</div></section>
      <section className="a2-page"><h2>P2 Algorithm projects</h2><div className="a2-resource-grid">{Object.entries(algorithmProjectCopy).map(([id,project])=>
        <Link className="a2-panel" key={id} to={"/projects/"+id}><strong>{project.title} ↗</strong><p>{project.brief}</p></Link>)}</div></section>
      <section className="a2-page"><h2>P3 Data and AI projects</h2><div className="a2-resource-grid">{Object.entries(dataProjectCopy).map(([id,project])=>
        <Link key={id} className="a2-panel" to={"/projects/"+id}><strong>{project.title} ↗</strong><p>{project.summary}</p></Link>)}</div></section>
      <EmptyState title="Path projects" art="empty-no-projects.png" wide action={<Link to="/paths/a" className="btn">Explore path A</Link>}>
        Explore the paths to find their projects.
      </EmptyState>
    </>
  );
}

export function MePage() { return <ProfilePage />; }

export function NotFoundPage() {
  return (
    <EmptyState title="Page not found" art="error-404.png" wide action={<Link to="/" className="btn">Return home</Link>}>
      Check the address. If you’re looking for a planned lesson, check its availability in the course catalogue.
    </EmptyState>
  );
}
