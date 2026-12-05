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
import { recommendedLesson, uniqueLiveCount } from "../content/academy2/model";
import { getPersonalPath } from "../content/academy2/paths";
import { ContinueTopic } from "../features/academy2/study/reading";
import { projectsP3 } from "../content/academy2/data/projects";
import { projectsP2 } from "../content/academy2/algorithms/projects";
import { projectsP1 } from "../content/academy2/p1/projects";
import { topicEditionTitle } from "../content/immersion/topicEditions";
import { legacyEditionTitle } from "../content/immersion/legacyEdition";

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
        <div className="hero-copy"><span className="academy-eyebrow">NICO ACADEMY 2.1</span>
          <h1>Build your computing skills</h1>
          <p>Start with functions and your first lines of code. Build up to data, algorithms, and artificial intelligence.</p>
          <div className="a2-hero-actions"><button className="btn" onClick={() => navigate("/paths")}>Explore learning paths ↗</button><Link to="/courses" className="a2-hero-secondary">Browse courses</Link></div>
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
            <div>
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
      <div className="a2-home-summary"><strong>10</strong> subject areas <i /> <strong>30</strong> courses <i /> <strong>{uniqueLiveCount}</strong> original interactive lessons <Link to="/lab">Open the labs ↗</Link></div>
      <AcademyDashboard />
    </div>
  );
}

export function PathsPage() {
  return <><header className="page-head"><h1>学习路线</h1><p>从入门到深入的自学路径。先选阶段和路线，再看路线里的课程。</p></header><PathsCatalog /></>;
}

export function CoursesPage() {
  return <><header className="page-head"><h1>课程目录</h1><p>搜索并筛选所有课程，已上线课程可直接进入学习。</p></header><CoursesCatalog /></>;
}

export function TrackPage({ trackId }: { trackId: string }) {
  const query = new URLSearchParams(usePath().split("?")[1]);
  const stage: Stage = query.get("stage") === "Intermediate" ? "Intermediate" : query.get("stage") === "Advanced" ? "Advanced" : "Foundation";
  const track = routeView(trackId, stage);
  if (!track) return <NotFoundPage />;
  const available = track.nodes.filter(n => n.available).length;
  return <>
    <Link to={`/paths?stage=${stage}&track=${track.id.toUpperCase()}`} className="backlink">← 所有路线</Link>
    <header className="page-head track-head">{track.art && <img className="track-emblem lg" src={artUrl(track.art)} alt="" width={88} height={88} />}<div><span className="eyebrow">{stage} · {track.id.toUpperCase()} 路线</span><h1>{track.title}</h1><p>{track.tagline}</p></div></header>
    <div className="route-overview"><p>共 {track.nodes.length} 门目录，现在可学 {available} 课。规划节点不开放；所有已上线课均可自由学习。</p><img src={artUrl("roadmap-trace-banner.png")} alt="" width={1600} height={900} /></div>
    {track.nodes.length ? <PathMap track={track} /> : <EmptyState title="这个阶段还没有课程目录" action={<Link to="/paths" className="btn">查看其他路线</Link>}>当前没有可学习课程，也不会用虚拟节点冒充上线内容。</EmptyState>}
  </>;
}

export function ProjectsPage() {
  return (
    <>
      <header className="page-head"><h1>作品</h1></header>
      <section className="a2-page"><h2>P1 数学与统计实践项目</h2><div className="a2-resource-grid">{Object.entries(projectsP1).map(([id,project])=>
        <Link className="a2-panel" key={id} to={"/projects/"+id}><strong>{project.bench.title} ↗</strong><p>{project.bench.intro}</p></Link>)}</div></section>
      <section className="a2-page"><h2>P2 算法实践项目</h2><div className="a2-resource-grid">{Object.entries(projectsP2).map(([id,project])=>
        <Link className="a2-panel" key={id} to={"/projects/"+id}><strong>{project.title} ↗</strong><p>{project.brief}</p></Link>)}</div></section>
      <section className="a2-page"><h2>P3 数据与 AI 实践项目</h2><div className="a2-resource-grid">{Object.entries(projectsP3).map(([id,project])=>
        <Link key={id} className="a2-panel" to={"/projects/"+id}><strong>{project.title} ↗</strong><p>{project.summary}</p></Link>)}</div></section>
      <EmptyState title="作品功能还在准备中" art="empty-no-projects.png" wide action={<Link to="/paths/a" className="btn">去学路线 A</Link>}>
        每条路线结尾都会有一个小项目，做完后会收集在这里。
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
