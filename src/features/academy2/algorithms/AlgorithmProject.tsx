import { useState } from "react";
import { Link } from "../../../app/router";
import { courseLink, getAcademyCourse } from "../../../content/academy2/model";
import { knowledgeLink } from "../../../content/academy2/knowledgeRegistry";
import { exercise } from "../../../content/academy2/p1/types";
import { projectKey } from "../../../content/academy2/p1/navigation";
import { algorithmProjectCopy, algorithmProjectResultText } from "../../../content/immersion/projectCopy";
import { topicEditionTitle } from "../../../content/immersion/topicEditions";
import { isAlgorithmCourse } from "../../../content/academy2/algorithms/registry";
import {
  projectReading,
} from "../../../content/academy2/algorithms/projects";
import {
  benchmarkRange,
  projectExample,
  sortingProject,
  structuresProject,
  transportProject,
  type ProjectRun,
} from "../../../grading/academy2/algorithms/projects";
import {
  gradeTopic,
  practicePassed,
} from "../../../grading/academy2/p1/progress";
import {
  updateKnowledge,
  useKnowledgeProgress,
} from "../../../progress/knowledge";
import { changeStudy } from "../../../progress/study";
import { PageHeading } from "../Curriculum";
import { downloadText } from "../study/files";
import "./algorithms.css";

const stages = {
  foundation: ["First set of integers", "Second set of integers"],
  intermediate: [
    "Directed graph with nonnegative weights (A to D)",
    "Directed graph with a negative edge (A to D)",
    "Practice input",
    "Capacity or target sum",
  ],
  advanced: ["Integer array", "Point updates and queries", "Text", "Pattern"],
} as const;
const helpers = {
  foundation: "Separate integers with commas. Use at least three elements in each set and include duplicates in at least one set.",
  intermediate:
    "Enter graph edges such as A>B:4 separated by commas. For knapsack, use a format such as 2,4;3,5. For two pointers, enter a comma-separated nondecreasing list.",
  advanced:
    "For example, u:1:7 sets index 1 to 7, and q:0:3 sums [0,3). String indices count Unicode code points.",
};
const evidence = exercise(
  "自动对照全部项目数据",
  ["valid"],
  "观察到可复现的通过证据。",
);
const escapeMarkup = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function playerDocument(result: ProjectRun) {
  const frames = JSON.stringify(result.trace!.frames).replaceAll(
    "<",
    "\\u003c",
  );
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Nico · Merge sort trace</title>
<style>body{font:1.1rem system-ui;max-width:52rem;margin:2rem auto;padding:0 1rem;color:#edf6ff;background:#102035}button,input{margin:.3rem;font:inherit}pre{white-space:pre-wrap;overflow-wrap:anywhere;padding:1rem;border:1px solid #7090a0}</style>
<h1>Merge sort trace</h1><p>Input ${escapeMarkup(result.input)}</p>
<button id="previous">Previous</button><button id="next">Next</button><input id="step" aria-label="Execution step" type="range" min="0" value="0" max="${result.trace!.frames.length - 1}">
<pre id="frame" aria-live="polite"></pre>
<script type="application/json" id="data">${frames}</script>
<script>
const frames = JSON.parse(document.getElementById('data').textContent), step = document.getElementById('step');
function render(){
 const i = Number(step.value), f = frames[i];
 document.getElementById('frame').textContent = [String(i+1)+' / '+frames.length,f.event,(f.items||[]).join(', '), ...f.variables.map(([k,v])=>k+' '+v),'Cumulative key comparisons '+f.count].join('\\n');
 document.getElementById('previous').disabled=i===0;
 document.getElementById('next').disabled=i===frames.length-1;
}
step.oninput=render;
document.getElementById('previous').onclick=()=>{step.stepDown();render();};
document.getElementById('next').onclick=()=>{step.stepUp();render();};
render();
</script>`;
}

export default function AlgorithmProject({ courseId }: { courseId: string }) {
  const course = getAcademyCourse(courseId);
  const stage = course?.stage ?? "foundation";
  const [values, setValues] = useState<string[]>(() => [
    ...projectExample[stage],
  ]);
  const [task, setTask] = useState("dp"),
    [findings, setFindings] = useState(""),
    [error, setError] = useState("");
  const [output, setOutput] = useState<ProjectRun[]>([]),
    [notice, setNotice] = useState("");
  const [size, setSize] = useState(256),
    [benchmark, setBenchmark] = useState<ReturnType<typeof benchmarkRange>>([]);
  const { data } = useKnowledgeProgress();
  if (!course || !isAlgorithmCourse(courseId)) return null;
  const project = algorithmProjectCopy[courseId],
    id = projectKey(courseId);
  function clear() {
    setError("");
    setOutput([]);
    setNotice("");
  }
  function calculate() {
    const [a, b, c, d] = values;
    switch (stage) {
      case "foundation":
        return sortingProject(a!, b!);
      case "intermediate":
        return transportProject(a!, b!, task, c!, d!);
      case "advanced":
        return structuresProject(a!, b!, c!, d!);
    }
  }
  function save() {
    const now = Date.now();
    if (
      !output.length ||
      findings.trim().length < 20 ||
      (stage === "advanced" && benchmark.length !== 4)
    )
      return;
    const markdown = [
      "# " + project.title,
      "## Verification data",
      ...output.map((run) =>
        [
          "### " + algorithmProjectResultText(run.name),
          "Input: " + run.input,
          ...(run.parameter ? ["Parameter: " + run.parameter] : []),
          ...run.rows.map(([name, result]) => "- " + algorithmProjectResultText(name) + ": " + algorithmProjectResultText(result)),
        ].join("\n"),
      ),
      ...(benchmark.length
        ? [
            "## Benchmark: query and update times (milliseconds)",
            ...benchmark.map(
              (item) =>
                "- " +
                algorithmProjectResultText(item.name) +
                " · n=" +
                item.size +
                " · " +
                item.operations +
                " operations. Five trial times: " +
                item.samples.map((x) => x.toFixed(3)).join(", ") +
                " · Median: " +
                item.median.toFixed(3),
            ),
          ]
        : []),
      "## Learner analysis",
      findings.trim(),
      "## Manual review rubric",
      project.rubric,
      "Automatic export checks cover algorithm results and report completeness. A reviewer assesses the analysis.",
    ].join("\n\n");
    const persisted = changeStudy((source) => ({
      ...source,
      reports: {
        ...source.reports,
        [id]: {
          kind: "project",
          title: project.title,
          topic: courseId,
          at: now,
          markdown,
          active: true,
        },
      },
    }));
    if (persisted)
      updateKnowledge((state) =>
        [0, 1, 2].reduce(
          (current, index) =>
            gradeTopic(current, id, index as 0 | 1 | 2, evidence, "valid", now),
          state,
        ),
      );
    downloadText(project.title + ".md", markdown, "text/markdown");
    setNotice(
      persisted
        ? "Report saved to your study library. Download started."
        : "Your browser could not save the report. You can download a local copy.",
    );
  }
  return (
    <article className="a2-page p2-project">
      <div className="a2-crumbs">
        <Link to={courseLink(courseId)}>{course.english}</Link>
        <span>/</span>
        <span>Practical project</span>
      </div>
      <PageHeading
        title={project.title}
        english="ALGORITHM CAPSTONE"
        intro={project.brief}
      />
      {practicePassed(data.records[id]) && (
        <p className="pill">Verifiable project evidence submitted</p>
      )}
      <section className="a2-panel">
        <h2>Tasks and rubric</h2>
        <ol>
          {project.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p>{project.rubric}</p>
        <ul className="a2-link-list">
          {projectReading(courseId).map((topic) => (
            <li key={topic.id}>
              <Link to={knowledgeLink(topic.id)}>{topicEditionTitle(topic.id) ?? topic.title} ↗</Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="a2-panel">
        <h2>Enter algorithm inputs</h2>
        <p>{helpers[stage]}</p>
        <form
          className="p2-inputs"
          onSubmit={(event) => {
            event.preventDefault();
            clear();
            try {
              setOutput(calculate());
            } catch (issue) {
              setError(issue instanceof Error ? algorithmProjectResultText(issue.message) : "Check your input.");
            }
          }}
        >
          {stage === "intermediate" && (
            <label>
              Competition exercise
              <select
                value={task}
                onChange={(event) => {
                  clear();
                  const next = event.target.value;
                  setTask(next);
                  setValues((previous) => [
                    previous[0]!,
                    previous[1]!,
                    ...(next === "dp"
                      ? ["2,4;3,5;4,11", "5"]
                      : ["1,3,4,7,10", "11"]),
                  ]);
                }}
              >
                <option value="dp">0/1 knapsack</option>
                <option value="pointers">Two pointers</option>
              </select>
            </label>
          )}
          {stages[stage].map((label, i) => (
            <label key={label}>
              {label}
              <input
                required
                maxLength={450}
                value={values[i] ?? ""}
                onChange={(event) => {
                  clear();
                  setValues((previous) =>
                    previous.map((value, index) =>
                      index === i ? event.target.value : value,
                    ),
                  );
                }}
              />
            </label>
          ))}
          <div>
            <button className="btn" type="submit">
              Run and verify project
            </button>
          </div>
        </form>
        {error && (
          <p className="feedback bad" role="alert">
            {error}
          </p>
        )}
      </section>
      {!!output.length && (
        <section className="a2-panel p2-project-result">
          <h2>Independent verification results</h2>
          {output.map((work, index) => (
            <div key={index}>
              <h3>{algorithmProjectResultText(work.name)}</h3>
              <dl className="p2-variables">
                {work.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{algorithmProjectResultText(k)}</dt>
                    <dd>{algorithmProjectResultText(v)}</dd>
                  </div>
                ))}
              </dl>
              {stage === "foundation" && (
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() =>
                    downloadText(
                      "nico-sort-replay-" + (index + 1) + ".html",
                      playerDocument(work),
                      "text/html",
                    )
                  }
                >
                  Export trace player {index + 1}
                </button>
              )}
            </div>
          ))}
        </section>
      )}
      {stage === "advanced" && (
        <section className="a2-panel">
          <h2>Measure runtime at two input sizes</h2>
          <p>
            Warm up each structure once. Timing starts after construction. The results show five trials of mixed queries and updates. Browser load, timer precision, and allocation overhead can affect the readings.
          </p>
          <form
            className="p2-inputs"
            onSubmit={(event) => {
              event.preventDefault();
              const time = () => performance.now();
              setBenchmark([
                ...benchmarkRange(size, time),
                ...benchmarkRange(size * 2, time),
              ]);
            }}
          >
            <label>
              Elements in the first set
              <input
                type="number"
                required
                min="32"
                max="2048"
                value={size || ""}
                onChange={(event) => {
                  setSize(Number(event.target.value));
                  setBenchmark([]);
                }}
              />
            </label>
            <div>
              <button className="btn secondary" type="submit">
                Run both benchmarks
              </button>
            </div>
          </form>
          {!!benchmark.length && (
            <dl className="p2-variables" aria-label="Measured benchmark results">
              {benchmark.map((item) => (
                <div key={item.name + item.size}>
                  <dt>
                    {algorithmProjectResultText(item.name)} · n={item.size}
                  </dt>
                  <dd>Median {item.median.toFixed(3)} ms</dd>
                  <dd>Verified {item.total} queries</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )}
      <section className="a2-panel">
        <h2>Complete and export the report</h2>
        <p>
          Explain the results, operation counts, and assumptions. Identify at least one limitation. Write at least 20 characters.
        </p>
        <label>
          My analysis
          <textarea
            value={findings}
            rows={5}
            maxLength={3500}
            onChange={(event) => setFindings(event.target.value)}
          />
        </label>
        <button
          className="btn"
          type="button"
          onClick={save}
          disabled={
            !output.length ||
            findings.trim().length < 20 ||
            (stage === "advanced" && benchmark.length !== 4)
          }
        >
          Save and download the Markdown report
        </button>
        {notice && <p role="status">{notice}</p>}
      </section>
    </article>
  );
}
