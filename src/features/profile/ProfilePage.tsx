import { Link } from "../../app/router";
import { artUrl } from "../../art";
import { getLesson } from "../../content";
import { academyTracks } from "../../content/academy";
import { routeCounts, routeView } from "../../content/route-view";
import { recommendedLesson } from "../../content/academy2/model";
import { getPersonalPath } from "../../content/academy2/paths";
import { useAcademyPath } from "../academy2/learningPreference";
import { ProgressBar } from "../../components/ui";
import { evaluateBadges } from "../../progress/badges";
import { streak } from "../../progress/store";
import { useProgress } from "../../progress/useProgress";
import { usePreferences } from "../../preferences/store";
import { badgeCopy, originalPathTitles } from "../../content/immersion/catalogue";
import { legacyEditionTitle } from "../../content/immersion/legacyEdition";
import { topicEditionTitle } from "../../content/immersion/topicEditions";
import { ProfileEditor } from "./ProfileEditor";

function lessonTitle(id: string) {
  return topicEditionTitle(id) ?? legacyEditionTitle(id) ?? getLesson(id)?.title ?? id;
}

export function ProfilePage() {
  const progress = useProgress(), preferences = usePreferences(), today = new Date(), days = streak(progress, today);
  const earned = evaluateBadges(progress, today), nextBadge = earned.find(b => b.obtainable && !b.earned);
  const { id: personalId } = useAcademyPath();
  const selectedPath = getPersonalPath(personalId);
  const next = recommendedLesson(progress, preferences.resumeHome, preferences.learningPath, personalId);
  const recent = Object.entries(progress.lessons).sort((a, b) => Date.parse(b[1].completedAt) - Date.parse(a[1].completedAt)).slice(0, 4);
  const preferred = academyTracks.find(t => t.id.toLowerCase() === preferences.learningPath);
  return <>
    <header className="page-head"><h1>My profile</h1><p>Review your progress, recent lessons, and badges.</p></header>
    <section className="identity-card" aria-label="Local learner profile">
      <img className="identity-backdrop" src={artUrl("profile-identity-background.png")} alt="" width={1600} height={900} />
      <div className="identity-person"><img className="identity-avatar" src={artUrl("nico-academy-icon-final-180.png")} alt="Nico, the default learner avatar" width={88} height={88} /><div><span className="identity-caption">NICO · LOCAL PROFILE</span><h2>{preferences.nickname || "Learner"}</h2><p>{selectedPath ? selectedPath.english : preferred ? `Path ${preferred.id} learner` : "Independent learner"} · Records stay in this browser</p></div></div>
      <div className="stats"><div className="stat"><strong>{Object.keys(progress.lessons).length}</strong><span>Lessons completed</span></div><div className="stat"><strong>{days}</strong><span>Study streak (days)</span></div><div className="stat"><strong>{earned.filter(b => b.earned).length}</strong><span>Badges earned</span></div></div>
      <details className="identity-edit"><summary>Edit profile</summary><ProfileEditor /></details>
    </section>
    <div className="dashboard-grid">
      <section className="panel"><span className="eyebrow">Keep learning</span><h2>{next ? lessonTitle(next.id) : "You’ve finished the available lessons"}</h2><p className="muted">{progress.resume && next?.id === progress.resume.lessonId ? "Pick up where you left off and finish any remaining challenge." : "Recommended from your progress and preferred path."}</p>{next ? <Link className="btn" to={`/lesson/${next.id}`}>Continue learning</Link> : <Link className="btn secondary" to="/paths">Explore paths</Link>}</section>
      <section className="panel"><span className="eyebrow">Next badge</span><h2>{(nextBadge && badgeCopy[nextBadge.id]?.[0]) ?? "You’ve earned all available badges"}</h2><p className="muted">{(nextBadge && badgeCopy[nextBadge.id]?.[1]) ?? "Review completed lessons while you wait for new badges."}</p><button className="btn secondary" onClick={() => { document.getElementById("profile-badges")?.scrollIntoView({ behavior: preferences.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); document.getElementById("profile-badges")?.focus({ preventScroll: true }); }}>View badge requirements</button></section>
      <section className="panel"><h2>Recently completed</h2>{recent.length ? <ul className="recent-lessons">{recent.map(([id, r]) => <li key={id}><div>{getLesson(id) ? <Link to={`/lesson/${id}`}>{lessonTitle(id)}</Link> : <span>{id} (retained in your backup)</span>}<small>{new Date(r.completedAt).toLocaleDateString()} · First attempts correct {r.firstTryCorrect}/{r.quizTotal}</small></div><span className="pill done">Complete</span></li>)}</ul> : <div className="profile-empty"><img src={artUrl("empty-no-progress.png")} alt="" width={160} height={120} /><p>Completed lessons will appear here.</p></div>}</section>
      <section className="panel"><h2>Progress by path</h2><div className="profile-routes">{academyTracks.map(t => { const route = routeView(t.id); if (!route?.nodes.length) return null; const c = routeCounts(route.nodes, progress); return <div key={t.id}><div className="row"><Link to={`/paths/${t.id.toLowerCase()}`}>{t.id} · {originalPathTitles[t.id] ?? t.title}</Link><span>{c.completed} / {c.available} available lessons completed</span></div>{c.available ? <ProgressBar value={c.completed} max={c.available} label={`Path ${t.id}: ${c.completed} of ${c.available} available lessons completed`} /> : <p className="muted">No lessons are available on this path yet.</p>}</div>; })}</div></section>
    </div>
    <h2 id="profile-badges" tabIndex={-1} className="section-title">Badges</h2>
    <ul className="badges" aria-label="Badges">{earned.map(b => <li key={b.id} className={`badge ${b.earned ? "earned" : ""}`}><img src={artUrl(b.art)} alt="" width={96} height={96} /><strong>{badgeCopy[b.id]?.[0] ?? b.title}</strong><span className="muted">{badgeCopy[b.id]?.[1] ?? b.how}</span><span className={`pill ${b.earned ? "done" : ""}`}>{b.earned ? "Earned" : b.obtainable ? "Not earned" : "Required lessons are unavailable"}</span><details><summary>View requirements</summary><p>{b.streakDays ? `Current streak: ${days} days. Required: ${b.streakDays} days.` : b.requires.map(id => `${lessonTitle(id)}: ${progress.lessons[id] && getLesson(id) ? "Complete" : getLesson(id) ? "Incomplete" : "Unavailable"}`).join(" · ")}</p></details></li>)}</ul>
    <h2 className="section-title">Study tools</h2><div className="row"><Link to="/lab" className="btn secondary">Open labs</Link><Link to="/lab/prompt" className="btn secondary">Prompt lab</Link><Link to="/projects" className="btn secondary">View projects</Link><Link to="/settings" className="btn ghost">Manage preferences and data</Link></div>
  </>;
}
