import { lazy, Suspense, useEffect, useRef } from "react";
import { Link, matchRoute, usePath } from "./router";
import { Logo, NavIcon } from "../components/ui";
import { LessonPlayer } from "../features/lesson/LessonPlayer";
import { PromptLab } from "../features/prompt-lab/PromptLab";
import { TutorPage } from "../features/prompt-lab/TutorPage";
import {
  CoursesPage, HomePage, MePage, NotFoundPage, PathsPage, ProjectsPage, TrackPage,
} from "../pages/pages";
import { CurriculumPage, CoursePage } from "../features/academy2/Curriculum";
import { KnowledgeGraphPage, LabsHomePage, LearningPathsPage, ResourcesPage } from "../features/academy2/Guides";

import { algorithmTopic, isAlgorithmCourse } from "../content/academy2/algorithms/registry";

import { dataTopic, isDataCourse } from "../content/academy2/data/registry";

import { p4Topic } from "../content/academy2/advanced/registry";
import { p4LegacyLesson } from "../content/academy2/advanced/legacy";
import { hasLegacyEdition } from "../content/immersion/legacyEdition";
import { readingScope } from "../content/immersion/readingScope";
import { useTopicEdition } from "../features/immersion/useTopicEdition";
import { hasEnglishEdition } from "../content/immersion/coverage";
import { getUniversityChapter } from "../content/university";
import { getUniversitySimulator } from "../grading/university/simulators";
import type { VocabularyDomain } from "../content/immersion/vocabulary";

const P4Lesson=lazy(()=>import("../features/academy2/advanced/Topic"));
const P4Project=lazy(()=>import("../features/academy2/advanced/Project"));
const P3Lesson=lazy(()=>import("../features/academy2/data/DataTopicPage"));
const DataProject=lazy(()=>import("../features/academy2/data/DataProject"));
const P2Lesson=lazy(()=>import("../features/academy2/algorithms/P2Lesson"));
const AlgorithmProject=lazy(()=>import("../features/academy2/algorithms/AlgorithmProject"));
const KnowledgeLessonPage = lazy(() => import("../features/academy2/P1").then(module => ({ default: module.KnowledgeLessonPage })));
const AcademyProjectPage = lazy(() => import("../features/academy2/P1").then(module => ({ default: module.AcademyProjectPage })));
const AcademyLabPage = lazy(() => import("../features/academy2/Labs").then(module => ({ default: module.AcademyLabPage })));
const CourseAssist=lazy(()=>import("../features/immersion/CourseAssist"));
const VocabularyPage=lazy(()=>import("../features/immersion/VocabularyPage"));
const StudyPage=lazy(()=>import("../features/academy2/study/StudyPage"));
const UniversityHub = lazy(() => import("../features/university/UniversityHub"));
const UniversityCoursePage = lazy(() => import("../features/university/UniversityCoursePage"));
const UniversityChapterPage = lazy(() => import("../features/university/UniversityChapterPage"));
import { projectLabs } from "../content/academy2/advanced/projects";

const SettingsPageCompat = lazy(() => import("../features/university/UniversitySettingsPage"));

const UniversitySimPage = lazy(() => import("../features/university/UniversitySimPage"));

type AppNavIcon = "home" | "courses" | "dictionary" | "lab" | "me" | "settings";

function universityCourseDomain(courseId: string): VocabularyDomain {
  if (courseId.startsWith("math")) return "mathematics";
  if (courseId.startsWith("stat")) return "statistics";
  if (courseId.startsWith("ml") || courseId.startsWith("dl")) return "ai";
  if (courseId === "cs201") return "algorithms";
  if (courseId === "cs101") return "programming";
  if (courseId === "se201") return "software";
  if (courseId === "tool102") return "systems";
  if (courseId === "tool103") return "academic";
  return "data-science";
}

const nav: readonly { to: string; label: string; icon: AppNavIcon; match: (p: string) => boolean }[] = [
  { to: "/", label: "Home", icon: "home", match: (p: string) => p === "/" },
  {
    to: "/university",
    label: "Courses",
    icon: "courses",
    match: (p: string) =>
      p.startsWith("/university") ||
      p.startsWith("/courses") ||
      p.startsWith("/lesson") ||
      p.startsWith("/topics") ||
      p.startsWith("/paths") ||
      p === "/graph",
  },
  { to: "/vocabulary", label: "Dictionary", icon: "dictionary", match: (p: string) => p.startsWith("/vocabulary") },
  { to: "/lab", label: "Labs", icon: "lab", match: (p: string) => p.startsWith("/lab") },
  { to: "/me", label: "Profile", icon: "me", match: (p: string) => p.startsWith("/me") || p.startsWith("/projects") },
  { to: "/settings", label: "Settings", icon: "settings", match: (p: string) => p.startsWith("/settings") },
];

function NavLinks({ path }: { path: string }) {
  return (
    <>
      {nav.map((n) => (
        <Link key={n.to} to={n.to} aria-label={n.label} className={`navlink${n.to === "/settings" ? " desktop-extra" : ""}`} aria-current={n.match(path) ? "page" : undefined}>
          {n.icon === "dictionary" ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <path d="M9 7h7M9 11h5" />
            </svg>
          ) : (
            <NavIcon name={n.icon} />
          )}
          <span>{n.label}</span>
        </Link>
      ))}
    </>
  );
}

export function App() {
  const path = usePath();
  const route = matchRoute(path);
  const routePath = path.split("?")[0];
  const params = new URLSearchParams(path.split("?")[1]);
  const legacy = params.get("view") === "legacy";
  const mainRef = useRef<HTMLElement>(null);
  const mappedLegacy = route.name === "knowledge-lesson" ? p4LegacyLesson(route.id) : undefined;
  const immersion = route.name === "knowledge-lesson" ? readingScope("topic", route.id)
    : route.name === "lesson" ? readingScope("legacy", route.lessonId)
    : route.name === "academy-project" && route.id === "foundation-mathematics" ? readingScope("course", route.id)
    : route.name === "academy-lab" && params.get("bench")?.startsWith("foundation-mathematics/")
      ? readingScope("course", "foundation-mathematics") : undefined;

  const universityScope =
    route.name === "university-chapter"
      ? (() => {
          const ch = getUniversityChapter(route.chapterId);
          return ch
            ? {
                "data-immersion-reading": "university-en1",
                "data-immersion-topic": ch.id,
                "data-immersion-domain": universityCourseDomain(ch.courseId),
              }
            : undefined;
        })()
      : route.name === "university-sim"
        ? (() => {
            const sim = getUniversitySimulator(route.simId);
            return sim
              ? {
                  "data-immersion-reading": "university-en1",
                  "data-immersion-topic": sim.id,
                  "data-immersion-domain": universityCourseDomain(sim.courseId),
                }
              : undefined;
          })()
        : route.name === "university-course"
          ? {
              "data-immersion-reading": "university-en1",
              "data-immersion-topic": route.courseId,
              "data-immersion-domain": universityCourseDomain(route.courseId),
            }
          : route.name === "university"
            ? {
                "data-immersion-reading": "university-en1",
                "data-immersion-topic": "university-hub",
                "data-immersion-domain": "data-science" as const,
              }
            : route.name === "vocabulary"
              ? {
                  "data-immersion-reading": "university-en1",
                  "data-immersion-topic": "dictionary",
                  "data-immersion-domain": "academic" as const,
                }
              : route.name === "home"
                ? {
                    "data-immersion-reading": "university-en1",
                    "data-immersion-topic": "home",
                    "data-immersion-domain": "data-science" as const,
                  }
                : undefined;
  const legacyScope = mappedLegacy ? readingScope("legacy", mappedLegacy) : undefined;
  const activeReadingScope = immersion ?? universityScope;
  const editorialScope = route.name === "knowledge-lesson" || route.name === "lesson" ? legacyScope ?? immersion : undefined;
  const edition = useTopicEdition(editorialScope?.["data-immersion-topic"] ?? "", editorialScope?.["data-immersion-domain"]);

  useEffect(() => {
    const query = new URLSearchParams(window.location.hash.split("?")[1]);
    if (query.has("unit") || query.has("module")) return;
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [routePath]);

  const page = (() => {
    switch (route.name) {
      case "home": return <HomePage />;
      case "paths": return legacy || params.has("track") || params.has("stage") ? <PathsPage /> : <LearningPathsPage />;
      case "courses": return legacy ? <CoursesPage /> : <CurriculumPage />;
      case "course": return <CoursePage key={route.courseId} courseId={route.courseId} />;
      case "track": return <TrackPage trackId={route.trackId} />;
      case "lesson": return <LessonPlayer lessonId={route.lessonId} edition={edition} />;
      case "knowledge-lesson": return algorithmTopic(route.id)
        ? <Suspense fallback={<p role="status">Loading the algorithms lesson…</p>}><P2Lesson key={route.id} id={route.id} edition={edition}/></Suspense>
        : dataTopic(route.id)
        ? <Suspense fallback={<p role="status">Loading the data and AI lesson…</p>}><P3Lesson key={route.id} id={route.id} edition={edition}/></Suspense>
        : p4Topic(route.id) ? <Suspense fallback={<p role="status">Loading the advanced lesson…</p>}><P4Lesson key={route.id} id={route.id} edition={edition}/></Suspense> : mappedLegacy ? <LessonPlayer key={route.id} lessonId={mappedLegacy} edition={edition}/> : <Suspense fallback={<p role="status">Loading the lesson…</p>}><KnowledgeLessonPage key={route.id} id={route.id} edition={edition} /></Suspense>;
      case "lab": return <LabsHomePage />;
      case "academy-lab": return <Suspense fallback={<p role="status">Loading the lab…</p>}><AcademyLabPage key={route.id} id={route.id} /></Suspense>;
      case "knowledge": return <KnowledgeGraphPage />;
      case "resources": return <ResourcesPage />;
      case "vocabulary": return <Suspense fallback={<p lang="en" role="status">Loading Technical Vocabulary…</p>}><VocabularyPage key={path}/></Suspense>;
      case "study": return <Suspense fallback={<p role="status">Loading the study library…</p>}><StudyPage/></Suspense>;
      case "prompt-lab": return <PromptLab />;
      case "tutor": return <TutorPage lessonId={route.lessonId} />;
      case "projects": return <ProjectsPage />;
      case "academy-project": return isAlgorithmCourse(route.id)
        ? <Suspense fallback={<p role="status">Loading the algorithms project…</p>}><AlgorithmProject key={route.id} courseId={route.id}/></Suspense>
        : isDataCourse(route.id)
        ? <Suspense fallback={<p role="status">Loading the data and AI project…</p>}><DataProject key={route.id} courseId={route.id}/></Suspense>
        : projectLabs[route.id] ? <Suspense fallback={<p role="status">Loading the project…</p>}><P4Project key={route.id} courseId={route.id}/></Suspense> : <Suspense fallback={<p role="status">Loading the project…</p>}><AcademyProjectPage key={route.id} courseId={route.id} /></Suspense>;
      case "university": return <Suspense fallback={<p role="status">Loading University DS &amp; AI track…</p>}><UniversityHub /></Suspense>;
      case "university-course": return <Suspense fallback={<p role="status">Loading university course…</p>}><UniversityCoursePage key={route.courseId} courseId={route.courseId} /></Suspense>;
      case "university-chapter": return <Suspense fallback={<p role="status">Loading deep chapter…</p>}><UniversityChapterPage key={route.chapterId} chapterId={route.chapterId} /></Suspense>;
      case "university-sim": return <Suspense fallback={<p role="status">Loading interactive simulator…</p>}><UniversitySimPage key={route.simId} simId={route.simId} /></Suspense>;
      case "me": return <MePage />;
      case "settings": return <Suspense fallback={<p role="status">Loading settings…</p>}><SettingsPageCompat /></Suspense>;
      default: return <NotFoundPage />;
    }
  })();

  return (
    <div className="app">
      <a className="skip-link" lang="en" href="#main" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>Skip to content</a>
      <nav className="sidenav" lang="en" aria-label="Main navigation">
        <Link to="/" className="brand" aria-label="Nico Academy home"><Logo /><span>Nico<small>ACADEMY</small></span></Link>
        <span className="nav-caption">Learning space</span>
        <NavLinks path={path} />
        <p className="nav-footer">Learn by doing.<br />Build on what you know.</p>
      </nav>
      <main id="main" className="main" {...activeReadingScope} data-immersion-reading={edition.revision ?? activeReadingScope?.["data-immersion-reading"]} tabIndex={-1} ref={mainRef}>
        <header className="academy-topbar" lang="en"><Link to="/" className="brand mobile-brand"><Logo /><span>Nico<small>ACADEMY</small></span></Link><span className="academy-breadcrumb">Nico Academy / Learning space</span><div className="topbar-actions"><Link to="/settings" className="topbar-settings">Settings</Link><Link to="/me" className="topbar-profile" aria-label="Open your learning profile"><NavIcon name="me" /></Link></div></header>
        {(route.name === "knowledge-lesson" && !edition.pending && !hasEnglishEdition(route.id) && !hasLegacyEdition(p4LegacyLesson(route.id) ?? "")) &&
          <p className="a2-panel" lang="en">{edition.copy ? "English edition in progress. The English sections and original material are available here." : "English edition pending. This lesson is available in its original language."}</p>}
        {edition.unavailable && <p role="status" lang="en">The English edition could not load. You can continue with the original lesson.</p>}
        {edition.pending ? <p role="status" lang="en">Loading the English edition…</p> : page}
        {activeReadingScope && <Suspense fallback={null}><CourseAssist key={routePath} /></Suspense>}
        {route.name === "lesson" && !edition.pending && !hasLegacyEdition(route.lessonId) &&
          <p className="a2-panel" lang="en">{edition.copy ? "English edition in progress. The English sections and original material are available here." : "English edition pending. This lesson is available in its original language."}</p>}
      </main>
      <nav className="bottomnav" lang="en" aria-label="Mobile navigation">
        <NavLinks path={path} />
      </nav>
    </div>
  );
}
