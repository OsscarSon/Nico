import { useState } from "react";
import { advancedProgram } from "../../../content/academy2/advanced/programs";
import { evaluate } from "../../../grading/academy2/teaching/questions";
import { QuestionCard } from "../teaching/QuestionBank";
import { Link } from "../../../app/router";
import { courseLink, getAcademyCourse } from "../../../content/academy2/model";
import { englishAdvancedMetrics } from "../../../content/immersion/advancedLabText";
import { advancedProjectCopy } from "../../../content/immersion/projectCopy";
import { projectLabs } from "../../../content/academy2/advanced/projects";
import { codeProjects } from "../../../content/academy2/advanced/codeProjects";
import { projectKey } from "../../../content/academy2/p1/navigation";
import { exercise } from "../../../content/academy2/p1/types";
import { gradeTopic } from "../../../grading/academy2/p1/progress";
import { updateKnowledge } from "../../../progress/knowledge";
import { PageHeading } from "../Curriculum";
import { saveReport } from "../data/workspaces";
import { Lab } from "./Lab";
import {
  projectValue,
  verifyProject,
  type LabRecord,
} from "../../../grading/academy2/advanced/projectEvidence";
import "./advanced.css";

export default function AdvancedProject({ courseId }: { courseId: string }) {
  const project = projectLabs[courseId],
    course = getAcademyCourse(courseId);
  const [evidence, setEvidence] = useState<LabRecord[]>([]),
    [companion, setCompanion] = useState<Record<string, LabRecord>>({}),
    [finding, setFinding] = useState(""),
    [notice, setNotice] = useState("");
  const [programPassed, setProgramPassed] = useState(false);
  if (!project || !course) return null;
  const copy = advancedProjectCopy[courseId] ?? project;
  const referenceTitle = advancedProjectCopy[courseId]?.reference ?? project.reference?.title;
  const program =
    courseId.endsWith("-programming") && course.stage !== "advanced"
      ? advancedProgram("study-log", 7)?.question
      : courseId.endsWith("-applied")
        ? advancedProgram(project.lab, 7)?.question
        : undefined;
  const codeProject = codeProjects[courseId];
  const ready =
    (!program || programPassed) &&
    verifyProject(courseId, evidence) &&
    (project.companion?.every((id) => companion[id]) ?? true);
  return (
    <div className="a2-page">
      <div className="a2-crumbs">
        <Link to={courseLink(courseId)}>{course.english}</Link>
      </div>
      <PageHeading
        english={course.english}
        title={copy.name}
        intro={copy.task}
      />
      {project.reference && (
        <p>
          <a href={project.reference.url}>{referenceTitle} ↗</a>
        </p>
      )}
      {codeProject && (
        <section className="a2-panel">
          <h2>Complete the code deliverable locally</h2>
          <p>{advancedProjectCopy[courseId]?.notebook ?? codeProject.notebook}</p>
          <pre className="p4-trace" tabIndex={0}>
            python projects/p4/verify.py --only {codeProject.task}
          </pre>
          <p>
            Submit source code, independent check results, and the scope of applicability. The rubric awards 40 points for results, 25 for reproducibility, 20 for boundary handling, and 15 for explanation. The browser lab records its own evidence. The reviewer verifies local execution separately.
          </p>
          <a
            href={
              "https://github.com/OsscarSon/Nico/blob/codex/academy-2-p4-advanced-computing/projects/p4/" +
              codeProject.path
            }
          >
            Open the code deliverable ↗
          </a>
        </section>
      )}
      <Lab
        active={project.lab}
        onResult={(record) => setEvidence((old) => [...old.slice(-1), record])}
      />
      {program && (
        <section className="a2-panel p1-exercises">
          <h2>
            {courseId.endsWith("-applied")
              ? "Implement the project’s core function"
              : "Implement the aggregation function"}
          </h2>
          <QuestionCard
            question={program}
            onAttempt={(response) =>
              setProgramPassed(evaluate(program, response).status === "correct")
            }
          />
        </section>
      )}
      {project.companion?.map((id) => (
        <Lab
          key={id}
          active={id}
          onResult={(record) =>
            setCompanion((old) => ({ ...old, [id]: record }))
          }
        />
      ))}
      <section className="a2-panel p3-card">
        <h2>Compare runs and write the report</h2>
        <p>
          Each record comes from an actual run. Change only one variable or one data batch for the second run. Automatic checks compare{" "}
          {copy.primary}. A reviewer evaluates the research interpretation.
        </p>
        <ol>
          {evidence.map((entry, i) => (
            <li key={i}>
              {copy.primary} {String(projectValue(courseId, entry))}
            </li>
          ))}
        </ol>
        <label>
          Interpretation and limitations
          <textarea
            rows={5}
            maxLength={3500}
            value={finding}
            onChange={(event) => setFinding(event.target.value)}
          />
        </label>
        <button
          className="btn"
          type="button"
          disabled={!ready || finding.trim().length < 24}
          onClick={() => {
            if (!ready) return;
            const markdown = [
              "# " + copy.name,
              copy.task,
              ...(project.reference
                ? [referenceTitle + " · " + project.reference.url]
                : []),
              "## Evidence from both runs",
              ...evidence.map(
                (r, i) =>
                  "### Run " +
                  (i + 1) +
                  "\n\n" +
                  JSON.stringify(
                    {
                      inputs: r.inputs,
                      text: r.text,
                      result: englishAdvancedMetrics(r.result.metrics),
                    },
                    null,
                    2,
                  ),
              ),
              ...Object.entries(companion).map(
                ([id, record]) =>
                  "## Companion run " +
                  id +
                  "\n\n" +
                  JSON.stringify(
                    { inputs: record.inputs, result: englishAdvancedMetrics(record.result.metrics) },
                    null,
                    2,
                  ),
              ),
              "## Interpretation and limitations",
              finding.trim(),
            ].join("\n\n");
            const saved = saveReport(
              "project",
              courseId,
              copy.name,
              markdown,
            );
            if (saved) {
              const validated = exercise(
                "两个不同配置产生可核验的计算结果。",
                ["valid"],
                "已核验",
              );
              updateKnowledge((state) =>
                ([0, 1, 2] as const).reduce(
                  (current, index) =>
                    gradeTopic(
                      current,
                      projectKey(courseId),
                      index,
                      validated,
                      "valid",
                      Date.now(),
                    ),
                  state,
                ),
              );
            }
            setNotice(
              saved
                ? "Project report saved and downloaded."
                : "Report downloaded. Browser storage is temporarily unavailable.",
            );
          }}
        >
          Save and download the report
        </button>
        {notice && <p role="status">{notice}</p>}
      </section>
    </div>
  );
}
