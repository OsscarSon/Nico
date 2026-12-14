import { englishLegacyTitle, englishModuleTitle, englishPrerequisiteReason, englishPrerequisiteTitle, englishTopicTitle, originalCourseTitle } from "../../content/immersion/academyShellCopy";
import { labCopy } from "../../content/immersion/labCopy";
import { phaseIntroductions } from "../../content/immersion/catalogue";
import { Favorite } from "./study/reading";
import { useEffect, useRef, useState } from "react";
import { Link, navigate, usePath } from "../../app/router";
import { artUrl } from "../../art";
import { EmptyState } from "../../components/ui";
import {
  academyCourses, courseDependencies, courseLink, domains, getAcademyCourse, getDomain, getPhase, liveLessons,
  moduleDependencies, phases, primaryLocation, topicPrerequisites, uniqueLiveCount,
  type AcademyCourse, type AcademyModule, type LegacyEntry, type Phase, type Dependency,
} from "../../content/academy2/model";
import { usePreferences } from "../../preferences/store";
import { useProgress } from "../../progress/useProgress";
import { laboratories } from "../../content/academy2/resources";
import { knowledgeAt, knowledgeLink } from "../../content/academy2/knowledgeRegistry";
import { algorithmIds, algorithmTopic, algorithmTopics, isAlgorithmCourse } from "../../content/academy2/algorithms/registry";
import { dataIds, dataTopic, dataTopics, isDataCourse, labOf } from "../../content/academy2/data/registry";
import { findP1Lesson, isP1Course, p1Courses } from "../../content/academy2/p1";
import { benchLink, projectKey } from "../../content/academy2/p1/navigation";
import { knowledgeStatus, practicePassed, progressSummary, statusLabel, type KnowledgeStatus } from "../../grading/academy2/p1/progress";
import { setSelfCheck, useKnowledgeProgress } from "../../progress/knowledge";

import { p4Course,p4Topic,p4TopicsIn } from "../../content/academy2/advanced/registry";
import { legacyProject,p4LegacyLesson } from "../../content/academy2/advanced/legacy";
import { projectLabs } from "../../content/academy2/advanced/projects";

const hasKnowledgeLessons = (id:string) => isP1Course(id) || isAlgorithmCourse(id) || isDataCourse(id) || p4TopicsIn(id).length>0;
const availableKnowledge = (id:string) => algorithmTopic(id) ?? dataTopic(id) ?? findP1Lesson(id) ?? p4Topic(id);

export function PageHeading({ title, intro, english }: { title: string; intro: string; english: string }) {
  return <header className="a2-heading">
    <p className="a2-kicker">{english}</p>
    <h1>{title}</h1>
    <p>{intro}</p>
  </header>;
}

export function DomainMark({ domain }: { domain: ReturnType<typeof getDomain> }) {
  return <span className={"a2-domain-mark " + domain.accent}><img src={artUrl(domain.art)} alt="" width={80} height={80} /></span>;
}

export function CourseCard({ course, focusModule }: { course: AcademyCourse; focusModule?: string }) {
  const domain = getDomain(course.domain);
  const count = isP1Course(course.id) ? p1Courses[course.id].length : isAlgorithmCourse(course.id) ? algorithmIds(course.id).length : isDataCourse(course.id) ? dataIds(course.id).length : p4TopicsIn(course.id).length || liveLessons(course).length;
  return <Link className={"a2-course-card " + domain.accent} to={courseLink(course.id, focusModule)} data-course={course.id}>
    <div className="a2-course-top"><DomainMark domain={domain} /><span className="a2-arrow" aria-hidden="true">↗</span></div>
    <div className="a2-course-name"><span>{domain.english}</span><h3>{course.english}</h3></div>
    <div className="a2-card-meta"><span>{course.modules.length} modules</span>
      <span className={count ? "a2-live" : "a2-planned"}>{count ? count + (hasKnowledgeLessons(course.id) ? " topics available" : " lessons available") : "View syllabus"}</span>
    </div>
  </Link>;
}

export function CurriculumPage() {
  const path = usePath();
  const params = new URLSearchParams(path.split("?")[1]);
  const current = params.get("phase");
  const selected = current === "all" || phases.some(phase => phase.id === current) ? current as Phase | "all" : "foundation";
  const [query, setQuery] = useState("");
  const [domainId, setDomain] = useState("");
  const preferences = usePreferences();
  const needle = query.trim().toLocaleLowerCase();
  const precise = needle ? primaryLocation(needle.toUpperCase()) ?? primaryLocation(needle) : undefined;
  const visible = academyCourses.filter(course => {
    if (!domainId && !needle && course.domain === "applied") return false;
    if ((selected !== "all" && course.stage !== selected) || (domainId && course.domain !== domainId)) return false;
    if (!preferences.showPlanned && !hasKnowledgeLessons(course.id) && liveLessons(course).length === 0) return false;
    const domain = getDomain(course.domain);
    return !needle || [course.title, course.english, domain.title, domain.english, ...course.modules.flatMap(module => [
      module.title, englishModuleTitle(course.id, module),
      ...module.chapters.flatMap(chapter => chapter.flatMap(title => {
        const topic = knowledgeAt(course.id, module.id, title);
        return [title, (topic && englishTopicTitle(topic.id)) ?? ""];
      })),
      ...module.entries.flatMap(entry => [entry.course.id, entry.lesson?.title ?? entry.course.title, (entry.lesson && englishLegacyTitle(entry.lesson.id)) ?? ""]),
    ])].some(text => text.toLocaleLowerCase().includes(needle));
  });
  return <div className="a2-page">
    <PageHeading title="Course catalogue" english="CURRICULUM" intro="Explore ten subject areas by stage. Open a course to see its modules, chapters, labs, and projects." />
    <section className="a2-panel" lang="en">
      <strong>Preparing for a University Data Science &amp; AI degree?</strong>{" "}
      <Link to="/university">Open the focused 12-course University Track + Excel Analytics</Link>
    </section>
    <div className="a2-bar">
      <div className="a2-tabs" aria-label="Course stages">
        <Link to="/courses?phase=all" aria-current={selected === "all" ? "page" : undefined}>All stages</Link>
        {phases.map(phase => <Link key={phase.id} to={"/courses?phase=" + phase.id} aria-current={selected === phase.id ? "page" : undefined}>{phase.english}</Link>)}
      </div>
      <div className="a2-filters">
        <input type="search" aria-label="Search courses, topics, or original lesson IDs" placeholder="Search courses or topics" value={query} onChange={event => setQuery(event.target.value)} />
        <select aria-label="Subject area" value={domainId} onChange={event => setDomain(event.target.value)}>
          <option value="">All subject areas</option>{domains.map(domain => <option key={domain.id} value={domain.id}>{domain.english}</option>)}
        </select>
      </div>
    </div>
    <div className="a2-catalog-meta"><p role="status">Showing {visible.length} of {academyCourses.length} courses · {uniqueLiveCount} original interactive lessons · {Object.values(p1Courses).flat().length} math and statistics topics · {algorithmTopics.length} algorithms topics · {dataTopics.length} data and AI topics</p>
      <Link to="/courses?view=legacy">Browse by original lesson ID ↗</Link>
    </div>
    {phases.map(phase => {
      const list = visible.filter(course => course.stage === phase.id);
      return list.length > 0 && <section key={phase.id} className="a2-phase-section">
        <div className="a2-section-heading"><div><h2>{phase.english}</h2><p>{phaseIntroductions[phase.id]}</p></div></div>
        <div className="a2-catalog-grid">{list.map(course => <CourseCard key={course.id} course={course} focusModule={precise?.course.id === course.id ? precise.module.id : undefined} />)}</div>
      </section>;
    })}
    {visible.length === 0 && <EmptyState title="No courses match your filters" action={<button className="btn" type="button" onClick={() => { setQuery(""); setDomain(""); navigate("/courses?phase=all"); }}>Clear filters</button>}>Try a lesson ID, a topic, or another stage.</EmptyState>}
  </div>;
}

const relationLabels = [
  ["required", "Required"], ["recommended", "Recommended"], ["related", "Related"],
] as const;
const selfKey = (target: Dependency) => target.id ?? (target.module ? target.course + "/" + target.module : target.course);
export function Prerequisites({ targets, label = "Prerequisites" }: { targets: Dependency[]; label?: string }) {
  const {data,warning} = useKnowledgeProgress();
  if (!targets.length) return <p className="muted">You can start here. No prerequisites are listed.</p>;
  const assessable=targets.filter(target=>target.kind!=="related");
  const checked = assessable.filter(target=>data.selfChecks[selfKey(target)]).length;
  return <div className="a2-prereq">
    <p>{label} · Self-check {checked}/{assessable.length}</p>
    {relationLabels.map(([kind,name])=>{
      const items=targets.filter(item=>item.kind===kind);
      return items.length>0&&<div key={kind} className="p1-relation" data-kind={kind}><h4>{name}</h4><ul>{items.map(target=>{
        const key=selfKey(target), title=englishPrerequisiteTitle(target);
        const href = target.id && (availableKnowledge(target.id) || p4LegacyLesson(target.id))
          ? knowledgeLink(target.id)
          : courseLink(target.course, target.module, target.topic);
        return <li key={key}>
          {kind!=="related"&&<input aria-label={"I understand " + title} type="checkbox" checked={data.selfChecks[key]===true} onChange={event=>setSelfCheck(key,event.target.checked)}/>}
          <div><Link to={href}>{title} ↗</Link><small>{englishPrerequisiteReason(target.reason)}</small></div>
        </li>;
      })}</ul></div>;
    })}
    <small>Self-checks stay on this device. Practice determines mastery. You can open any lesson.</small>
    {warning&&<small role="status">{warning}</small>}
  </div>;
}

const englishStatus = { new: "Not started", learning: "In progress", complete: "Complete", mastered: "Mastered", review: "Review needed" } as const;
export function LearningStatus({ status, english = true }: {status: KnowledgeStatus; english?: boolean}) {
  return <span className={"p1-state p1-" + status}>{(english ? englishStatus : statusLabel)[status]}</span>;
}

function EntryList({ items }: { items: LegacyEntry[] }) {
  const progress = useProgress();
  if (!items.length) return null;
  return <ul className="a2-entries">{items.map(({ course, lesson }) => {
    const name = originalCourseTitle(course, lesson?.id);
    return <li key={course.id}>
      {lesson ? <Link to={"/lesson/" + lesson.id}><span>{course.id}</span><strong>{name}</strong><small>{progress.lessons[lesson.id] ? "Complete · Review" : progress.resume?.lessonId===lesson.id ? "In progress · Continue ↗" : "Start ↗"}</small></Link>
        : <div><span>{course.id}</span><strong>{name}</strong><small>Planned</small></div>}
    </li>;
  })}</ul>;
}

function ModuleOutline({ course, module, index, targetModule, targetTopic }: { course: AcademyCourse; module: AcademyModule; index: number; targetModule: string | null; targetTopic: string | null }) {
  const detailRef = useRef<HTMLDetailsElement>(null);
  const topicRef = useRef<HTMLAnchorElement>(null);
  const preferences = usePreferences();
  const {data}=useKnowledgeProgress();
  const progress=useProgress();
  const topicsFor = (titles: string[]) => titles.flatMap(title=>{
    const found=knowledgeAt(course.id,module.id,title);
    return found&&availableKnowledge(found.id)?[found.id]:[];
  });
  const now=Date.now(), summary=progressSummary(data,topicsFor(module.chapters.flat()),now);
  const legacyIds=module.entries.flatMap(entry=>entry.lesson?[entry.lesson.id]:[]);
  const legacyDone=legacyIds.filter(id=>progress.lessons[id]).length;
  const legacyStatus=legacyDone===legacyIds.length ? "complete" : legacyDone || legacyIds.includes(progress.resume?.lessonId??"") ? "learning" : "new";
  const selected = module.id === targetModule;
  const shown = module.entries.filter(entry => preferences.showPlanned || entry.lesson);
  const related = module.related.filter(entry => preferences.showPlanned || entry.lesson);
  useEffect(() => {
    const details = detailRef.current;
    if (!selected || !details) return;
    details.open = true;
    const id = requestAnimationFrame(() => {
      const node = topicRef.current ?? details.querySelector("summary");
      node?.scrollIntoView({ block: "center" });
      node?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [selected, targetTopic]);

  return <details ref={detailRef} className="a2-module" data-module={module.id} open={index === 0 || selected}>
    <summary><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{englishModuleTitle(course.id, module)}</h3><small>{module.chapters.length} {module.chapters.length === 1 ? "chapter" : "chapters"} · {summary.total ? summary.finished + "/" + summary.total + " topics completed" : legacyIds.length ? legacyDone+"/"+legacyIds.length+" lessons completed" : "Lessons planned"}</small>{summary.total>0 ? <LearningStatus status={summary.status} /> : legacyIds.length>0&&<LearningStatus status={legacyStatus} />}</div><span aria-hidden="true" className="a2-plus">＋</span></summary>
    <div className="a2-module-body">
      {shown.length > 0 && <div><h4>Original lessons</h4><EntryList items={shown} /></div>}
      {(preferences.showPlanned||summary.total>0||module.chapters.flat().some(title=>p4LegacyLesson(knowledgeAt(course.id,module.id,title)?.id??""))) && <div><h4>Chapters and topics</h4>
        {module.chapters.map((topics, chapter) => {
          const chapterStatus=progressSummary(data,topicsFor(topics),now);
          return <section className="a2-chapter" key={topics[0]}>
          <p>Chapter {String(chapter + 1).padStart(2, "0")} {chapterStatus.total>0&&<><LearningStatus status={chapterStatus.status} /> · {chapterStatus.finished}/{chapterStatus.total} completed</>}</p>
          <ul>{topics.map(topic => {
            const active = selected && targetTopic === topic;
            const identity=knowledgeAt(course.id,module.id,topic), lesson=identity&&availableKnowledge(identity.id);
            const previous=identity&&p4LegacyLesson(identity.id);
            if (!preferences.showPlanned&&!lesson&&!previous) return null;
            return <li key={topic}>
              <Link ref={active ? topicRef : undefined} to={lesson ? knowledgeLink(lesson.id) : previous ? "/lesson/"+previous : courseLink(course.id, module.id, topic)} aria-current={active ? "location" : undefined}>{(identity && englishTopicTitle(identity.id)) ?? (previous && englishLegacyTitle(previous)) ?? topic}</Link>
              {lesson ? <LearningStatus status={knowledgeStatus(data.records[lesson.id],now)} /> : previous&&<LearningStatus status={progress.lessons[previous]?"complete":progress.resume?.lessonId===previous?"learning":"new"}/>}
              {active && <Prerequisites key={topic} targets={topicPrerequisites(course, module, topic)} label="Topic prerequisites" />}
            </li>;
          })}</ul>
        </section>})}
      </div>}
      {summary.total>0&&<Link to={isAlgorithmCourse(course.id)?"/lab/algorithms":isDataCourse(course.id)?"/lab/"+labOf(course.id):p4TopicsIn(course.id).length?"/lab":benchLink(course.id+"/"+module.id)}>Open the module lab ↗</Link>}
      <details className="a2-module-check"><summary>Module prerequisites and assessment</summary>
        <Prerequisites key={course.id + module.id} targets={moduleDependencies(course, module.id)} />
        <p className="muted">{summary.total ? "Module progress includes practice and transfer checks across its topics." : shown.some(item => item.lesson) ? "Original lessons include activities, quizzes, and transfer questions. A module-wide assessment is planned." : "Lessons and assessments will appear here as they become available."}</p>
      </details>
      {related.length > 0 && <div><h4>Review related subjects</h4><EntryList items={related} /></div>}
    </div>
  </details>;
}

export function CoursePage({ courseId }: { courseId: string }) {
  const params = new URLSearchParams(usePath().split("?")[1]);
  const { lessons, resume } = useProgress();
  const preferences = usePreferences();
  const {data}=useKnowledgeProgress();
  const course = getAcademyCourse(courseId);
  if (!course) return <div className="a2-page"><EmptyState title="Course not found" action={<Link className="btn" to="/courses">Back to catalogue</Link>}>Choose a course from the catalogue.</EmptyState></div>;
  const domain = getDomain(course.domain);
  const phase = getPhase(course.stage);
  const live = liveLessons(course);
  const done = live.filter(lesson => lessons[lesson.id]).length;
  const next = live.find(lesson => !lessons[lesson.id]) ?? live[0];
  const structured=hasKnowledgeLessons(course.id);
  const ids=isP1Course(course.id)?p1Courses[course.id].map(topic=>topic.id):isAlgorithmCourse(course.id)?algorithmIds(course.id):isDataCourse(course.id)?dataIds(course.id):p4TopicsIn(course.id);
  const summary=progressSummary(data,ids,Date.now());
  const capstone=practicePassed(data.records[projectKey(course.id)]);
  const remaining=p4Course(course.id)?course.modules.reduce((sum,module)=>sum+module.chapters.flat().filter(title=>{
    const id=knowledgeAt(course.id,module.id,title)?.id;
    return !id||(!p4Topic(id)&&!p4LegacyLesson(id));
  }).length,0):0;
  const allMappedLegacyComplete= !p4Course(course.id)||course.modules.every(module=>module.chapters.flat().every(title=>{
    const id=knowledgeAt(course.id,module.id,title)?.id, previous=id&&p4LegacyLesson(id);
    return !previous||Boolean(lessons[previous]);
  }));
  const status=(summary.status==="complete"||summary.status==="mastered")&&(!capstone||remaining>0||!allMappedLegacyComplete)?"learning":summary.status;
  const legacyStatus=done===live.length ? "complete" : done || live.some(lesson=>lesson.id===resume?.lessonId) ? "learning" : "new";
  const nextTopic=ids.find(id=>!practicePassed(data.records[id]))??ids[0];
  const shown = preferences.showPlanned || structured ? course.modules : course.modules.filter(module => [...module.entries, ...module.related].some(entry => entry.lesson));
  const lab = laboratories.find(item => item.course.endsWith("-" + course.domain));
  return <div className="a2-page">
    <div className="a2-crumbs"><Link to={"/courses?phase=" + course.stage}>Course catalogue</Link><span>/</span><span>{phase.english} · {domain.english}</span></div>
    <header className={"a2-course-banner " + domain.accent}>
      <DomainMark domain={domain} />
      <div><h1>{course.english}</h1><Favorite item={{kind:"course",topic:course.id,title:course.english}}/><p>{course.modules.length} modules · {structured ? summary.finished+" / "+summary.total+" topics completed" : live.length ? done + " / " + live.length + " lessons completed" : "Syllabus available · Lessons planned"}</p>{structured ? <><LearningStatus status={status}/><small>Mastered: {summary.counts.mastered} · Review needed: {summary.counts.review}</small></> : live.length>0&&<LearningStatus status={legacyStatus}/>}
        {remaining>0&&structured&&<p className="muted">{remaining} more topics are planned.</p>}
      </div>
      {nextTopic ? <Link className="btn" to={knowledgeLink(nextTopic)}>{summary.finished===summary.total?"Review topics":status==="new"?"Start learning":"Continue learning"} ↗</Link> : next && <Link className="btn" to={"/lesson/" + next.id}>{done === live.length ? "Review lessons" : done ? "Continue learning" : "Start learning"} ↗</Link>}
    </header>
    <div className="a2-course-layout">
      <section>
        <div className="a2-section-heading"><div><h2>Course syllabus</h2><p>Expand a module to see its chapters, lessons, and topics.</p></div></div>
        {shown.map(module => <ModuleOutline key={course.id + module.id} course={course} module={module} index={course.modules.indexOf(module)} targetModule={params.get("module")} targetTopic={params.get("topic")} />)}
        {!shown.length && <p className="a2-panel">Your settings hide planned lessons. Show them in <Link to="/settings">Settings</Link>.</p>}
      </section>
      <aside className="a2-course-aside">
        <section className="a2-panel"><p className="a2-kicker">PROJECT</p><h2>Project</h2><p>{projectLabs[course.id]?.task??course.project}</p>{(isP1Course(course.id)||isAlgorithmCourse(course.id)||isDataCourse(course.id)||projectLabs[course.id]) ? <Link to={"/projects/"+course.id}>{capstone?"Review and export again":"Start project"} ↗</Link> : legacyProject(course.id) ? <Link to={"/lesson/"+legacyProject(course.id)}>Open the original project ↗</Link> : <small className="muted">Project objective</small>}</section>
        {lab && <section className="a2-panel"><h2>Related lab</h2><p>{labCopy[lab.id]?.primary ?? lab.primary}</p><Link to={"/lab/" + lab.id}>Open {lab.english} ↗</Link></section>}
        <section className="a2-panel"><h2>Before you begin</h2><Prerequisites key={course.id} targets={courseDependencies(course)} /><Link to="/graph">View the knowledge graph ↗</Link></section>
        <section className="a2-panel"><h2>Other courses in this area</h2><ul className="a2-link-list">{phases.filter(p => p.id !== course.stage).map(p => <li key={p.id}><Link to={courseLink(p.id + "-" + course.domain)}>{p.english} · {getAcademyCourse(p.id + "-" + course.domain)?.english} ↗</Link></li>)}</ul></section>
      </aside>
    </div>
  </div>;
}
