import { localizeCoreLesson, localizeExercise } from "../../content/immersion/topicCopy";
import type { TopicEdition } from "../immersion/useTopicEdition";
import { changeStudy } from "../../progress/study";
import { downloadText } from "./study/files";
import type { ReportData } from "../../content/academy2/p1/reporting";
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "../../app/router";
import { EmptyState } from "../../components/ui";
import { courseLink, getAcademyCourse } from "../../content/academy2/model";
import { dependenciesOf } from "../../content/academy2/knowledgeGraph";
import { findKnowledge, knowledgeAt, knowledgeLink } from "../../content/academy2/knowledgeRegistry";
import { findP1Lesson } from "../../content/academy2/p1";
import { mathBenches } from "../../content/academy2/p1/mathBenches";
import { statBenches } from "../../content/academy2/p1/statBenches";
import { projectsP1, type Project } from "../../content/academy2/p1/projects";
import { benchLink, projectKey } from "../../content/academy2/p1/navigation";
import { proofPractice } from "../../content/academy2/p1/proofPractice";
import type { Bench, Output } from "../../content/academy2/p1/workbench";
import { gradeExercise, gradeTopic, beginTopic, knowledgeStatus, practicePassed } from "../../grading/academy2/p1/progress";
import { updateKnowledge, useKnowledgeProgress } from "../../progress/knowledge";
import { Prerequisites, PageHeading, LearningStatus } from "./Curriculum";

import { legacyBlocks } from "../../content/academy2/p1/types";
import { RichText } from "./teaching/math";
import { ReadingTools } from "./study/reading";
import { BlockList } from "./teaching/TeachingBlocks";

import { p1ProjectResultText, p1ProjectText } from "../../content/immersion/projectCopy";
import { englishFoundationWorkbench, englishFunctionProject, englishProjectMarkdown, functionProjectRubric } from "../../content/immersion/foundationWorkbench";
import { englishTitles, hasEnglishEdition } from "../../content/immersion/coverage";
import { englishPractice } from "../../content/immersion/practice";

const EnglishReading = lazy(() => import("../immersion/EnglishReading"));
const P1Teaching = lazy(() => import("./teaching/P1Teaching"));

export const benches = {...mathBenches,...statBenches};

function Plot({ plot, english }: {plot: NonNullable<Output["plot"]>; english: boolean}) {
  const element = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = element.current,ctx = canvas?.getContext("2d");
    if (!canvas||!ctx) return;
    const {width:w,height:h}=canvas, p=34;
    ctx.fillStyle="#101b30"; ctx.fillRect(0,0,w,h);
    const X=plot.points.map(item=>item[0]),Y=plot.points.map(item=>item[1]);
    const includeZero=plot.kind!=="points";
    const loX=Math.min(...X)-(plot.kind==="bars" ? .4:0);
    const hiX=Math.max(...X)+(plot.kind==="bars" ? .4:0);
    const loY=Math.min(...Y,...(includeZero?[0]:[])),hiY=Math.max(...Y,...(includeZero?[0]:[]));
    const x=(value:number)=>p+(w-2*p)*(loX===hiX?.5:(value-loX)/(hiX-loX));
    const y=(value:number)=>h-p-(h-2*p)*(loY===hiY?.5:(value-loY)/(hiY-loY));
    ctx.strokeStyle="#435775"; ctx.lineWidth=1;
    ctx.strokeRect(p,p,w-2*p,h-2*p);
    ctx.font="15px sans-serif";
    ctx.fillStyle="#d5e1f3";
    const fmt = (value:number) => Number(value.toPrecision(4)).toString();
    ctx.fillText(fmt(loX),p,h-8);
    ctx.fillText(fmt(hiX),w-p-34,h-8);
    ctx.fillText(fmt(hiY),5,p+4);
    ctx.fillText(fmt(loY),5,h-p);
    ctx.strokeStyle="#7ee9be"; ctx.fillStyle="#7ee9be"; ctx.lineWidth=3;
    if(plot.kind==="line") {
      ctx.beginPath();
      plot.points.forEach(([a,b],i)=>i?ctx.lineTo(x(a),y(b)):ctx.moveTo(x(a),y(b)));
      ctx.stroke();
    } else if(plot.kind==="points") {
      for(const [a,b] of plot.points) { ctx.beginPath();ctx.arc(x(a),y(b),3.5,0,2*Math.PI);ctx.fill(); }
    } else {
      const column=(w-2*p)/plot.points.length*.68;
      for(const [a,b] of plot.points) ctx.fillRect(Math.max(p,x(a)-column/2),y(b),Math.min(column,w-p-x(a)+column/2),h-p-y(b));
    }
  },[plot]);
  return <details className="p1-figure" open>
    <summary>{english ? (plot.kind==="points" ? "Scatter plot and data" : plot.kind==="bars" ? "Bar chart and data" : "Graph and data") : (plot.kind==="points"?"散点图":plot.kind==="bars"?"柱形图":"函数图像")+"与数值"}</summary>
    <canvas ref={element} width={660} height={300} role="img" aria-label={english ? "Plot of the experimental results. Coordinates are listed below." : "实验结果图，坐标也可用下方文本查看"} />
    <details><summary>{english ? "View coordinates" : "查看绘图坐标"}</summary>
      <p className="p1-coordinates">{plot.points.map(([x,y])=>"("+Number(x.toPrecision(5))+", "+Number(y.toPrecision(5))+")").join(" · ")}</p>
    </details>
  </details>;
}

export function Workbench({ bench, onResult, english = false }: {bench:Bench; english?: boolean; onResult?:(result:{values:string[];output:Output}|null)=>void}) {
  const caption = (en: string, zh: string) => english ? en : zh;
  const [values,setValues]=useState(()=>bench.fields.map(field=>field.initial));
  const [result,setResult]=useState<Output|null>(null),[error,setError]=useState("");
  function change(index:number,next:string) {
    setValues(current=>current.map((value,i)=>i===index?next:value));
    setResult(null);setError("");onResult?.(null);
  }
  function run(event:FormEvent) {
    event.preventDefault();
    try {
      const output=bench.run(values);
      setResult(output);setError("");onResult?.({values:[...values],output});
    } catch (issue) { setResult(null);setError(issue instanceof Error?issue.message:"无法计算此输入。");onResult?.(null); }
  }
  return <>
    <section className="a2-panel a2-workbench p1-bench">
      <div><h2>{bench.title}</h2><p data-immersion-block={english ? "workbench-introduction" : undefined} tabIndex={english ? -1 : undefined}>{bench.intro}</p></div>
      <form onSubmit={run}>
        <div className="p1-fields">{bench.fields.map((field,i)=><label key={field.name}>{field.name}
          <input value={values[i]} maxLength={560} onChange={event=>change(i,event.target.value)} required />
          {field.hint&&<small>{field.hint}</small>}
        </label>)}</div>
        <button className="btn" type="submit">{caption("Run calculation", "运行计算")}</button>
      </form>
      {error&&<p role="alert">{error}</p>}
      {result&&<div className="p1-result" aria-live="polite">
        <dl>{result.values.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {result.source&&<p><a href={result.source} target="_blank" rel="noreferrer">{caption("Original measurements", "原始测量资料")} ↗</a></p>}
        {result.plot&&<Plot plot={result.plot} english={english} />}
      </div>}
    </section>
    <section className="a2-panel p1-code">
      <h2>{caption("From scratch and with a library", "从零实现与专业库对照")}</h2><p>{caption("Trace the algorithm with the default inputs, then change the parameters. Run the library example in a Python environment with the named package installed.", "从零实现栏摘出页面算法的关键步骤，先按默认输入逐行复算，再改变参数。专业库栏的完整示例可在安装相应库的 Python 环境运行。")}</p>
      <div className="a2-two-col"><div><h3>From Scratch</h3><pre>{bench.scratch}</pre></div><div><h3>Real-world Library</h3><pre>{bench.library}</pre></div></div>
    </section>
    <section className="a2-panel"><h2>{caption("Sources and further reading", "教材与参考")}</h2><ul className="a2-link-list">{bench.sources.map(([title,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{title} ↗</a></li>)}</ul></section>
  </>;
}
const scales=["基础题","应用题","挑战题","迁移核验"] as const;
const indexes=[0,1,2,3] as const;

export function KnowledgeLessonPage({ id, edition }:{id:string; edition: TopicEdition}) {
  const location=findKnowledge(id), lesson=findP1Lesson(id);
  const {data,warning}=useKnowledgeProgress();
  const [focus,setFocus]=useState(false);
  const [answers,setAnswers]=useState(["","","",""]);
  const [feedback,setFeedback]=useState<boolean[]>([]);
  useEffect(()=>{
    if (lesson) updateKnowledge(state=>beginTopic(state,id,Date.now()));
  },[id,lesson]);
  if (!location||!lesson) return <EmptyState title="This topic is not open yet" action={<Link className="btn" to={location?courseLink(location.course,location.module,location.title):"/courses"}>回到课程大纲</Link>}>可查看相关学习路径。</EmptyState>;
  const course=getAcademyCourse(location.course)!;
  const module=course.modules.find(m=>m.id===location.module)!;
  const benchKey = location.course + "/" + location.module;
  const englishBench = location.course === "foundation-mathematics";
  const bench = englishFoundationWorkbench(benchKey, benches[benchKey]!);
  const sequence=course.modules.flatMap(m=>m.chapters.flat().flatMap(title=>knowledgeAt(course.id,m.id,title)??[]));
  const current=sequence.findIndex(entry=>entry.id===id);
  const nextTopic=sequence[current+1],previousTopic=sequence[current-1];
  const record=data.records[id];
  const completed=practicePassed(record);
  const reasoning=proofPractice[id];
  const englishId = hasEnglishEdition(id) ? id : undefined;
  const { copy, text } = edition;
  const english = Boolean(englishId || copy);
  const core = copy ? localizeCoreLesson(lesson, text) : lesson;
  const englishModule = ({
    algebra: "Algebra", functions: "Functions and sequences", vectors: "Geometry and vectors",
    proof: "Logic and proof", sampling: "Sampling and limit theorems",
    data: "Samples and descriptive statistics", distribution: "Quantiles and outliers",
    probability: "Counting and probability", visualization: "Correlation and statistical charts",
  } as Record<string, string>)[module.id];
  const topicTitle = (topic: typeof previousTopic) => topic && hasEnglishEdition(topic.id) ? englishTitles[topic.id] : topic?.title;
  const status = knowledgeStatus(record, Date.now());
  return <div className={"a2-page p1-page study-anchors"+(focus?" study-focus":"")}>
    <div className="a2-crumbs"><Link to={courseLink(course.id,location.module,location.title)}>{english ? course.english : course.title}</Link><span>/</span><span lang={english ? "en" : "zh-Hans"}>{english ? (englishModule ?? text(module.title)) : module.title}</span></div>
    <div lang={english ? "en" : "zh-Hans"}><PageHeading title={englishId ? englishTitles[englishId] : text(location.title)} english={id.toUpperCase()} intro={english ? "Concepts, worked examples, and practice" : "概念、推导、例题与练习"} /></div>
    <div className="row" lang={english ? "en" : "zh-Hans"}>
      <LearningStatus status={status} english={english} />
      <span className="pill draft">{english ? "Draft · learner trial pending" : "草稿 · 尚未经真实试学"}</span>
    </div>
    {warning&&<p role="status">{warning}</p>}
    {englishId && <Suspense fallback={<p role="status">Loading the English reading…</p>}><EnglishReading id={englishId} /></Suspense>}
    <ReadingTools id={id} title={location.title} focus={focus} onFocus={()=>setFocus(value=>!value)}/>
    {englishId
      ? <details id="reading-theory" lang="en"><summary>Original Chinese reading</summary><div className="p1-teaching" lang="zh-Hans"><BlockList blocks={legacyBlocks(lesson)} prefix="p1-source" sectionClass="a2-panel" /></div></details>
      : <div className="p1-teaching" id="reading-theory"><BlockList blocks={legacyBlocks(core).map(block => block.type === "section" ? {...block, title: text(block.title)} : block)} topic={copy ? id : undefined} english={english} prefix="p1-source" sectionClass="a2-panel"/></div>}
    <div id="reading-enhanced"><Suspense fallback={<p role="status">Loading worked examples and advanced practice…</p>}><P1Teaching id={id} edition={edition}/></Suspense></div>
    {dependenciesOf(id).length>0&&<section className="a2-panel"><h2>Prerequisites and related topics</h2><Prerequisites targets={dependenciesOf(id)} /></section>}
    {reasoning&&<section className="a2-panel p1-inside"><h2>Open reasoning exercise</h2><p>{text(reasoning[0])}</p>
      <details><summary>View reasoning checkpoints for self-review</summary><p>{text(reasoning[1])}</p></details>
    </section>}
    <details className="a2-panel p1-inside" id="reading-lab"><summary>{englishBench ? "Open this module’s lab, code, and references" : "打开本模块实验、代码与参考资料"}</summary>
      <Workbench bench={bench} english={englishBench} />
    </details>
    <div className="a2-quick-links"><Link to={benchLink(location.course+"/"+location.module,id)}>{englishBench ? "Open in the lab" : "在实验室中打开"} ↗</Link><Link to={"/projects/"+course.id}>{englishBench ? "Open the course project" : "打开本课程实践项目"} ↗</Link></div>
    <section className="a2-panel p1-exercises" id="reading-practice">
      <h2>{english ? "Practice and transfer" : "练习与迁移核验"}</h2>
      <p>{english ? "Complete the three practice questions to unlock the transfer question. Use fractions or decimals. Round approximations to at least three decimal places." : "三道分层练习答对后记录完成。再通过独立迁移题记录掌握。数字可写分数或小数（近似题保留至少三位小数）。"}</p>
      {indexes.map(index=>{
        const original = lesson.exercises[index];
        const translation = englishId && englishPractice[englishId][index];
        const exercise = translation ? {
          prompt: translation[0], explanation: translation[1],
          answer: typeof original.answer === "number" || !translation[2] ? original.answer : [...original.answer, ...translation[2]],
        } : copy ? localizeExercise(original, text) : original;
        const translated = exercise.prompt !== original.prompt;
        const attempted=index===3?record?.verification:record?.practice[index];
        const scale = english ? (["Concept", "Application", "Challenge", "Transfer"] as const)[index] : scales[index];
        return <form key={index} lang={english ? "en" : "zh-Hans"} onSubmit={event=>{
          event.preventDefault();
          if (!answers[index]!.trim()||index===3&&!completed) return;
          const submitted=answers[index]!;
          updateKnowledge(state=>gradeTopic(state,id,index,exercise,submitted,Date.now()));
          setFeedback(old=>{const next=[...old];next[index]=gradeExercise(exercise,submitted);return next;});
        }}>
          <h3>{scale} {attempted&&<small>· {attempted.lastCorrect ? (english ? "Correct" : "已答对") : (english ? "Review and retry" : "请复习后重试")}</small>}</h3><p lang={translated ? "en" : "zh-Hans"} data-immersion-block={translated ? "core-question-" + (index + 1) : undefined} tabIndex={translated ? -1 : undefined}><RichText text={exercise.prompt}/></p>
          {translated && <details lang="en"><summary>Original Chinese question</summary><div lang="zh-Hans"><RichText text={original.prompt} /></div></details>}
          <div className="row"><label className="sr-only" htmlFor={"p1-answer-"+index}>{english ? scale + " answer" : scale + "答案"}</label><input id={"p1-answer-"+index} value={answers[index]} maxLength={80}
            onChange={event=>setAnswers(old=>old.map((value,i)=>i===index?event.target.value:value))} disabled={index===3&&!completed} required />
            <button className="btn secondary" disabled={index===3&&!completed}>{english ? (index===3 ? "Check transfer" : "Check " + scale.toLowerCase()) : (index===3 ? "核验掌握" : "检查"+scale)}</button></div>
          {feedback[index]!==undefined&&<p role="status" className={"feedback "+(feedback[index]?"ok":"bad")}>{feedback[index]?<RichText text={exercise.explanation}/>:(english ? "Review the definition, units, and worked example before trying again." : "答案和计算结果不同。请回看定义、单位和例题后再试。")}</p>}
        </form>;
      })}
    </section>
    <nav className="study-nav" aria-label={english ? "Adjacent lessons" : "相邻课时"}>{previousTopic&&<Link className="btn secondary" to={knowledgeLink(previousTopic.id)}>← {english ? topicTitle(previousTopic) : previousTopic.title}</Link>}{nextTopic&&<Link className="btn secondary p1-next" to={knowledgeLink(nextTopic.id)}>{english ? "Continue to " + topicTitle(nextTopic) : "继续：" + nextTopic.title} ↗</Link>}</nav>
  </div>;
}

export function AcademyProjectPage({ courseId }: {courseId:string}) {
  const course=getAcademyCourse(courseId), source=projectsP1[courseId];
  const copy = p1ProjectText(courseId);
  const project: Project | undefined = source && (copy ? {
    ...source,
    steps: copy.steps,
    review: copy.review,
    bench: {
      ...source.bench,
      title: copy.title,
      intro: copy.intro,
      run: values => {
        const output = source.bench.run(values);
        return { ...output, values: output.values.map(([label, value]) => [
          p1ProjectResultText(label), typeof value === "string" ? p1ProjectResultText(value) : value,
        ] as const) };
      },
      fields: source.bench.fields.map((field, i) => ({
        ...field,
        name: copy.fields[i] ?? field.name,
        hint: courseId === "intermediate-statistics" && i === 4 ? "Enter 用户 (user) or 访问 (visit)." : field.hint,
      })),
    },
  } : englishFunctionProject(source));
  if (!course || !project) return <EmptyState title="Project planned" action={<Link to="/courses" className="btn">Browse courses</Link>}>See the course syllabus for the practical goals.</EmptyState>;
  return <div className="a2-page p1-page" lang="en">
    <div className="a2-crumbs"><Link to={courseLink(course.id)}>{course.english}</Link><span>/</span><span>Practical project</span></div>
    <PageHeading title={project.bench.title} english="PRACTICAL PROJECT" intro="Run the experiment, submit numerical evidence, and export your report." />
    <section className="a2-panel"><h2>Project tasks</h2><ol className="p1-task">{project.steps.map((step, i)=><li key={step} data-immersion-block={courseId === "foundation-mathematics" ? "project-task-" + (i + 1) : undefined} tabIndex={courseId === "foundation-mathematics" ? -1 : undefined}>{step}</li>)}</ol></section>
    <section className="a2-panel"><h2>Report rubric</h2>
      <ol>{(copy?.rubric ?? functionProjectRubric).map(rule=><li key={rule}>{rule}</li>)}</ol>
      <p>The three numerical results are checked automatically. Use the rubric to review your comparison, interpretation, and limitations.</p>
    </section>
    <ProjectSession project={project} id={courseId} />
  </div>;
}
function ProjectSession({project,id}: {project:Project;id:string}) {
  const copy = p1ProjectText(id);
  const markdown = englishProjectMarkdown;
  const {data,warning}=useKnowledgeProgress();
  const [result,setResult]=useState<{values:string[];output:Output}|null>(null);
  const [answers,setAnswers]=useState(["","",""]),[notes,setNotes]=useState(""),[message,setMessage]=useState("");
  const [report,setReport]=useState<ReportData|null>(null);
  const [baseline,setBaseline]=useState<{settings:ReportData["settings"];measures:Output["values"]}>();
  const [limits,setLimits]=useState(""),[saved,setSaved]=useState("");
  const settingsFor=(values:string[])=>project.bench.fields.map((field,i)=>[field.name,values[i]!] as const);
  let items:ReturnType<Project["evidence"]>|undefined,problem="";
  if (result) {
    try { items=project.evidence(result.values); }
    catch (issue) { problem=copy?.configurationError ?? (issue instanceof Error ? issue.message : "Check the experiment configuration."); }
  }
  function assess(event:FormEvent) {
    event.preventDefault();
    if (!items||!result) return;
    const questions=items;
    const response=answers.map((answer,i)=>gradeExercise(questions[i]!,answer));
    if (!response.every(Boolean)) {
      setMessage("Recheck results " + response.flatMap((ok,i)=>ok?[]:[String(i+1)]).join(", "));
      setReport(null);
      return;
    }
    updateKnowledge(state=>([0,1,2] as const).reduce((p,i)=>gradeTopic(p,projectKey(id),i,questions[i],answers[i]!,Date.now()),state));
    setMessage("The configuration and all three numerical results passed. Review the interpretation separately.");
    setReport({title:project.bench.title,settings:settingsFor(result.values),measures:result.output.values,reference:result.output.source,
      note:notes,limits,comparison:baseline,readings:project.bench.sources,measuredEvidence:questions.map((question,i)=>({prompt:copy?.prompts[i] ?? question.prompt,answer:answers[i]!}))});
  }
  function download() {
    if(report)downloadText("nico-"+id+"-report.json",JSON.stringify(report,null,2),"application/json");
  }
  return <>
    <Workbench bench={project.bench} english onResult={next=>{setResult(next);setAnswers(["","",""]);setMessage("");setSaved("");setReport(null);}} />
    {result&&<section className="a2-panel">
      <h2>Comparison run</h2>
      <p>Save these results, change the parameters, and verify the final run. Your report will include the inputs and outputs from both runs.</p>
      <button className="btn secondary" onClick={()=>{setBaseline({settings:settingsFor(result.values),measures:result.output.values});setReport(null);}}>Use this run for comparison</button>
      {baseline&&<p>{baseline.measures.length} comparison results saved.</p>}
    </section>}
    <section className="a2-panel p1-exercises">
      <h2>Verify and export</h2>
      {practicePassed(data.records[projectKey(id)])&&<span className="p1-state p1-complete">Complete</span>}
      {warning&&<p role="status">{warning}</p>}
      <p>{project.review}</p>
      {(!result||problem)&&<p role="status">{problem || "Run a case that satisfies the task to open numerical verification."}</p>}
      {items&&<form onSubmit={assess}>
        <div className="p1-fields">{items.map((item,i)=><label key={item.prompt}>{i+1}. {copy?.prompts[i] ?? item.prompt}<input maxLength={80} value={answers[i]} onChange={event=>{ const latest=event.target.value;setAnswers(old=>old.map((a,j)=>i===j?latest:a));setReport(null);}} required /></label>)}</div>
        <label className="p1-notes">Analysis notes (optional, included in the report)<textarea value={notes} onChange={event=>{setNotes(event.target.value);setReport(null);}} maxLength={3000} rows={4} /></label>
        <label className="p1-notes">Assumptions or limitations (optional)<textarea value={limits} maxLength={3000} rows={3} onChange={event=>{setLimits(event.target.value);setReport(null);}}/></label>
        <button className="btn" type="submit">Verify results</button>
      </form>}
      {message&&<p role="status">{message}</p>}
      {report&&<>
        <div className="row">
          <button className="btn secondary" type="button" onClick={download}>Export project report</button>
          <button className="btn secondary" type="button" onClick={()=>downloadText("nico-"+id+"-report.md",markdown(report))}>Download Markdown report</button>
          <button className="btn secondary" type="button" onClick={()=>{
            const at=Date.now(),key=crypto.randomUUID();
            const ok=changeStudy(old=>({...old,reports:{...old.reports,[key]:{kind:"project",title:report.title,topic:id,at,markdown:markdown(report),active:true}}}));
            setSaved(ok ? "Project report saved." : "Your browser could not save this report. You can still download it.");
          }}>Save report to Study</button>
        </div>
        <details><summary>Preview full report</summary><pre className="study-report">{markdown(report)}</pre></details>
      </>}
      {saved&&<p role="status">{saved}</p>}
    </section>
  </>;
}
