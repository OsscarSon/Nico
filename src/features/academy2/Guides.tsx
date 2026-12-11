import { englishTopicTitle } from "../../content/immersion/academyShellCopy";
import { resourceSubjects, roadmapCopy, teachingDetails, timelineCopy } from "../../content/immersion/resourceCopy";
import { labCopy } from "../../content/immersion/labCopy";
import { useKnowledgeProgress } from "../../progress/knowledge";
import { knowledgeStatus, practicePassed } from "../../grading/academy2/p1/progress";
import { p4Topic } from "../../content/academy2/advanced/registry";
import { p4LegacyLesson } from "../../content/academy2/advanced/legacy";
import { dataTopic } from "../../content/academy2/data/registry";
import { algorithmTopic } from "../../content/academy2/algorithms/registry";
import { findP1Lesson } from "../../content/academy2/p1";
import { Link, navigate, usePath } from "../../app/router";
import { artUrl } from "../../art";
import { academyCourses, courseDependencies, courseLink, getAcademyCourse, getDomain, getPhase, moduleLessons, phases, uniqueLiveCount } from "../../content/academy2/model";
import { getPersonalPath, personalPaths, studyAllocation, studyTimeline } from "../../content/academy2/paths";
import { laboratories, roadmap, teachingStandard, universityResources } from "../../content/academy2/resources";
import { dependenciesOf, knowledgeEdges } from "../../content/academy2/knowledgeGraph";
import { findKnowledge, knowledgeRegistry } from "../../content/academy2/knowledgeRegistry";
import { useProgress } from "../../progress/useProgress";
import { LearningStatus,PageHeading, Prerequisites } from "./Curriculum";
import { setAcademyPath, useAcademyPath } from "./learningPreference";
import { pathIntroductions, pathTopicNames, phaseIntroductions } from "../../content/immersion/catalogue";

export function AcademyDashboard() {
  const spotlight = [
    ["mathematics", "Mathematics", "Understand functions, vectors, and proofs", "lime"],
    ["statistics", "Statistics", "Describe data and reason about uncertainty", "mint"],
    ["algorithms", "Algorithms", "Start with search and sorting, then design algorithms", "violet"],
    ["data-science", "Data Science", "Draw reliable conclusions from raw data", "sky"],
  ] as const;
  return <>
    <section className="a2-dashboard-section a2-foundations">
      <div className="a2-section-heading"><div><h2>Start with the foundations</h2><p>Explore core ideas in mathematics, statistics, algorithms, and data.</p></div><Link to="/courses?phase=all">All 30 courses ↗</Link></div>
      <div className="a2-spotlights">{spotlight.map(([id, title, desc, tone]) =>
        <Link to={courseLink("foundation-" + id)} className={tone} key={id}>
          <span className="a2-spot-art"><img src={artUrl(getDomain(id).art)} alt="" width={140} height={100} /></span>
          <span className="a2-spot-copy"><strong>{title}</strong><small>{desc}</small></span><span aria-hidden="true">↗</span>
        </Link>
      )}</div>
    </section>
    <section className="a2-dashboard-section">
      <div className="a2-section-heading"><div><h2>Choose a stage</h2><p>Start at your current level and revisit topics from any stage.</p></div></div>
      <div className="a2-stage-grid">{phases.map(phase => <Link key={phase.id} to={"/courses?phase=" + phase.id} className="a2-panel">
        <h3>{phase.english} <span aria-hidden="true">↗</span></h3><p>{phaseIntroductions[phase.id]}</p>
      </Link>)}</div>
    </section>
    <div className="a2-quick-links">
      <Link to="/graph">Knowledge graph ↗</Link><Link to="/paths">Learning paths ↗</Link><Link to="/lab">7 laboratories ↗</Link><Link to="/resources">Open textbooks and roadmap ↗</Link><Link to="/study">Search lessons and study materials ↗</Link>
    </div>
  </>;
}

export function LearningPathsPage() {
  const path = usePath();
  const preference = useAcademyPath();
  const { lessons } = useProgress();
  const { data: knowledge } = useKnowledgeProgress();
  const id = new URLSearchParams(path.split("?")[1]).get("path") ?? preference.id;
  const selected = getPersonalPath(id) ?? personalPaths[0];
  const pinned = preference.id === selected.id;
  return <div className="a2-page">
    <PageHeading title="Learning paths" english="LEARNING PATHS" intro="Choose from six paths through the curriculum and study at your own pace." />
    <div className="a2-guide-layout">
      <nav aria-label="Choose a learning path" className="a2-guide-nav">
        {personalPaths.map(item => <Link key={item.id} to={"/paths?path=" + item.id} aria-current={item.id === selected.id ? "page" : undefined}><strong>{item.english}</strong></Link>)}
      </nav>
      <section className="a2-panel a2-guide-detail">
        <h2>{selected.english}</h2><p>{pathIntroductions[selected.id]}</p>
        <button className={"btn " + (pinned ? "secondary" : "")} type="button" aria-pressed={pinned} onClick={() => setAcademyPath(pinned ? "" : selected.id)}>{pinned ? "Unpin learning path" : "Pin learning path"}</button>
        {!preference.persistent && <p role="status">This browser couldn’t save your choice. It applies to this window only.</p>}
        <ol className="a2-guide-steps">{selected.steps.map(([name, id, module]) => {
          const course = getAcademyCourse(id)!;
          const available = moduleLessons(course, module);
          const completed = available.filter(lesson => lessons[lesson.id]).length;
          const topics = knowledgeRegistry.filter(topic => topic.course === id && topic.module === module && (findP1Lesson(topic.id)||algorithmTopic(topic.id)||dataTopic(topic.id)||p4Topic(topic.id)));
          const learned = topics.filter(topic => practicePassed(knowledge.records[topic.id])).length;
          const status = [topics.length ? `${learned}/${topics.length} topics` : "", available.length ? `${completed}/${available.length} lessons completed` : ""].filter(Boolean).join(" · ") || "View syllabus";
          return <li key={name}><Link to={courseLink(id, module)}><div><strong>{pathTopicNames[name] ?? name}</strong><small>{getPhase(course.stage).english} · {course.english}</small></div><span>{status} ↗</span></Link></li>;
        })}</ol>
      </section>
    </div>
    <section className="a2-panel a2-study" aria-labelledby="a2-study-title">
      <div><p className="a2-kicker">STUDY PLAN</p><h2 id="a2-study-title">Study plan for Data Science and AI</h2><p>Start by reviewing secondary-school mathematics, then move on to core university topics and electives.</p>
        <ul className="a2-alloc">{studyAllocation.map(([name, share]) => <li key={name}><span>{pathTopicNames[name] ?? name}</span><progress max="100" value={share} aria-label={(pathTopicNames[name] ?? name) + " suggested study time"} /><strong>{share}%</strong></li>)}</ul>
      </div>
      <dl className="a2-timeline">{studyTimeline.map(([period, text]) => <div key={period}><dt>{timelineCopy[period]?.[0] ?? period}</dt><dd>{timelineCopy[period]?.[1] ?? text}</dd></div>)}</dl>
    </section>
    <div className="a2-quick-links"><Link to="/graph">View the knowledge graph ↗</Link><Link to="/paths?view=legacy">Browse the original A–F paths ↗</Link></div>
  </div>;
}

const chain = [
  ["Foundations", ["foundation-mathematics", "foundation-programming"]],
  ["Tools", ["intermediate-mathematics", "intermediate-algorithms"]],
  ["Modeling", ["intermediate-statistics", "intermediate-ai", "advanced-data-science"]],
  ["Systems", ["advanced-ai", "advanced-systems"]],
] as const;

export function KnowledgeGraphPage() {
  const {data}=useKnowledgeProgress();
  const {lessons,resume}=useProgress();
  const params=new URLSearchParams(usePath().split("?")[1]);
  const id = params.get("course") ?? "intermediate-ai";
  const course = getAcademyCourse(id) ?? getAcademyCourse("intermediate-ai")!;
  const options=knowledgeRegistry.filter(topic=>topic.course===course.id);
  const selected=options.find(option=>option.id===params.get("topic"));
  const linkedLegacy=selected && p4LegacyLesson(selected.id);
  const nextTopics=selected ? knowledgeEdges.filter(edge=>edge.to===selected.id&&edge.kind!=="related").map(edge=>findKnowledge(edge.from)).filter(topic=>topic!==undefined) : [];
  const dependents = academyCourses.filter(item => courseDependencies(item).some(target => target.course === course.id));
  return <div className="a2-page">
    <PageHeading title="Knowledge graph" english="KNOWLEDGE GRAPH" intro="Find prerequisites for a learning goal or see what to study next. You can review prerequisites or start directly." />
    <section className="a2-panel a2-graph-overview">
      <div className="a2-section-heading"><div><h2>Data Science and AI pathway</h2><p>Choose a node to see its prerequisites and follow-on courses.</p></div></div>
      <div className="a2-graph-grid">{chain.map(([title, ids]) => <section key={title}><h3>{title}</h3>
        {ids.map(id => <Link key={id} aria-current={course.id === id ? "page" : undefined} to={"/graph?course=" + id}>{getAcademyCourse(id)?.english}</Link>)}
      </section>)}</div>
      <div className="a2-quick-links"><Link to="/paths?path=data-science">View the Data Science path ↗</Link><Link to={courseLink("advanced-ai", "mlops")}>Data Science &amp; AI capstone · Planned ↗</Link></div>
    </section>
    <div className="a2-graph-controls">
      <label>Course<select value={course.id} onChange={event => navigate("/graph?course=" + event.target.value)}>
        {phases.map(phase => <optgroup key={phase.id} label={phase.english}>{academyCourses.filter(item => item.stage === phase.id).map(item => <option key={item.id} value={item.id}>{item.english}</option>)}</optgroup>)}
      </select></label>
      <label>Topic<select value={selected?.id??""} onChange={event=>navigate("/graph?course="+course.id+(event.target.value?"&topic="+event.target.value:""))}>
        <option value="">Entire course</option>{options.map(topic=><option key={topic.id} value={topic.id}>{englishTopicTitle(topic.id) ?? topic.title}</option>)}
      </select></label>
      <Link className="btn secondary" to={courseLink(course.id)}>Open course ↗</Link>
    </div>
    <div className="a2-two-col">
      <section className="a2-panel"><h2>{(selected && (englishTopicTitle(selected.id) ?? selected.title)) ?? course.english} · Dependencies</h2>{selected&&(findP1Lesson(selected.id)||algorithmTopic(selected.id)||dataTopic(selected.id)||p4Topic(selected.id)||linkedLegacy)&&<div className="row"><LearningStatus status={linkedLegacy?(lessons[linkedLegacy]?"complete":resume?.lessonId===linkedLegacy?"learning":"new"):knowledgeStatus(data.records[selected.id],Date.now())}/><Link to={"/topics/"+selected.id}>Open lesson ↗</Link></div>}<Prerequisites key={selected?.id??course.id} targets={selected?dependenciesOf(selected.id):courseDependencies(course)} /></section>
      <section className="a2-panel"><h2>{selected?"Topics to study next":"Courses to study next"}</h2>
        <ul className="a2-link-list">{selected?nextTopics.map(topic=><li key={topic.id}><Link to={"/graph?course="+topic.course+"&topic="+topic.id}>{englishTopicTitle(topic.id) ?? topic.title} ↗</Link></li>):dependents.map(item => <li key={item.id}><Link to={"/graph?course=" + item.id}>{item.english} ↗</Link></li>)}</ul>
        {!(selected?nextTopics:dependents).length && <p className="muted">There are no listed follow-ons. You can try the project next.</p>}
      </section>
    </div>
    <p><Link to={courseLink("advanced-ai", "attention", "Attention")}>Example: five prerequisites for attention ↗</Link></p>
  </div>;
}

export function ResourcesPage() {
  return <div className="a2-page"><p lang="en"><Link className="btn secondary" to="/vocabulary">Technical Vocabulary ↗</Link></p>
    <PageHeading title="Textbooks, teaching standards, and roadmap" english="ACADEMIC RESOURCES" intro="Compare the curriculum with open courses, textbooks, and university frameworks. Lesson development continues in each subject." />
    <div className="a2-quick-links"><Link to="/study?view=terms">Bilingual course glossary ↗</Link><Link to="/study?view=formulas">Formula handbook ↗</Link><Link to="/study?view=summaries">Topic summaries ↗</Link></div>
    <section className="a2-resource-section"><h2>Open university resources</h2><div className="a2-resource-grid">{universityResources.map(([title, area, url]) => <a className="a2-panel" key={title} href={url} target="_blank" rel="noreferrer"><strong>{title} <span aria-hidden="true">↗</span></strong><p>{resourceSubjects[area] ?? area}</p></a>)}</div></section>
    <section className="a2-resource-section"><h2>Teaching standards</h2><p>In algorithms and AI, first understand and implement the ideas, then apply them with specialized libraries.</p>
      <dl className="a2-resource-grid">{teachingStandard.map(([, en, detail]) => <div className="a2-panel" key={en}><dt><strong>{en}</strong></dt><dd>{teachingDetails[en] ?? detail}</dd></div>)}</dl>
    </section>
    <section className="a2-resource-section"><h2>Development roadmap</h2>
      <ol className="a2-roadmap">{roadmap.map(([id, title, detail, status]) => <li className="a2-panel" key={id}><span>{id}</span><div><strong>{roadmapCopy[id]?.[0] ?? title}</strong><p>{roadmapCopy[id]?.[1] ?? detail}</p></div><small>{roadmapCopy[id]?.[2] ?? status}</small></li>)}</ol>
    </section>
    <p className="muted">Nico Academy · 10 subject areas · 3 stages · {uniqueLiveCount} original lessons</p>
  </div>;
}

export function LabsHomePage() {
  return <div className="a2-page">
    <PageHeading title="Learning labs" english="LABORATORIES" intro="Use interactive experiments to explore mathematics, data, algorithms, and computer systems." />
    <div className="a2-resource-grid a2-labs">{laboratories.map((item, index) => <Link to={"/lab/" + item.id} className="a2-panel" key={item.id}>
      <p className="a2-kicker">{String(index + 1).padStart(2, "0")} · {item.english}</p>
      <h2>{item.english} <span aria-hidden="true">↗</span></h2><p>{labCopy[item.id]?.intro ?? item.intro}</p>
      <small className={item.available ? "a2-live" : "a2-planned"}>{item.available ? labCopy[item.id]?.primary ?? item.primary : "Learning resources available · Tools planned"}</small>
    </Link>)}</div>
    <div className="a2-quick-links"><Link to="/lab/prompt">Prompt Lab ↗</Link><Link to="/lab/tutor" className="ai-shortcut">AI Tutor ↗</Link><Link to="/resources">Open textbooks ↗</Link></div>
  </div>;
}
