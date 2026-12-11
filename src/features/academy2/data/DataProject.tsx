import { useState } from "react";
import { Link } from "../../../app/router";
import { getAcademyCourse, courseLink } from "../../../content/academy2/model";
import { isDataCourse } from "../../../content/academy2/data/registry";
import { dataProjectCopy } from "../../../content/immersion/projectCopy";
import { modelFeedbackText } from "../../../content/immersion/modelFeedbackCopy";
import { airTable } from "../../../content/academy2/data/datasets";
import { projectKey } from "../../../content/academy2/p1/navigation";
import { exercise } from "../../../content/academy2/p1/types";
import {
  compareOnHoldout,
  verifyMonthly,
} from "../../../grading/academy2/data/projects";
import {
  gradeTopic,
  practicePassed,
} from "../../../grading/academy2/p1/progress";
import {
  updateKnowledge,
  useKnowledgeProgress,
} from "../../../progress/knowledge";
import { PageHeading } from "../Curriculum";
import DataStudio, { type DataEvidence } from "./DataStudio";
import MLPlayground, { type MLEvidence } from "./MLPlayground";
import Reasoning, { type AssistantEvidence } from "./Reasoning";
import { saveReport } from "./workspaces";
import "./data.css";

const evidence = exercise(
  "项目数据核验",
  ["valid"],
  "结构化输出符合项目规格。",
);
function details(value: MLEvidence["result"]) {
  if (!value) return [];
  const {
    model,
    features,
    details,
    options,
    validation,
    test,
    trainSize,
    validationSize,
    testSize,
    cv,
  } = value;
  return [
    "### Model " + model,
    modelFeedbackText(details),
    "Features: " + features.join(", ") + ", Target: " + options.target,
    "Training: " + trainSize + ", Validation: " + validationSize + ", Test: " + testSize,
    "Validation: " +
      JSON.stringify(validation, (key, v) =>
        key === "roc" || key === "residuals" ? undefined : v,
      ),
    "Test: " +
      JSON.stringify(test, (key, v) =>
        key === "roc" || key === "residuals" ? undefined : v,
      ),
    "Training folds: " + cv.join(", "),
    "Configuration: " + JSON.stringify(options),
  ];
}
export default function DataProject({ courseId }: { courseId: string }) {
  const [studio, setStudio] = useState<DataEvidence>(),
    [ml, setML] = useState<MLEvidence>(),
    [assistant, setAssistant] = useState<AssistantEvidence>();
  const [findings, setFindings] = useState(""),
    [notice, setNotice] = useState("");
  const { data } = useKnowledgeProgress();
  if (!isDataCourse(courseId)) return null;
  const course = getAcademyCourse(courseId)!,
    project = dataProjectCopy[courseId],
    key = projectKey(courseId),
    model = ml?.result,
    other = ml?.comparison;
  const ready =
    courseId === "foundation-data-science"
      ? Boolean(
          studio?.source === "air" &&
          studio.steps.length &&
          studio.charts.length >= 2 &&
          studio.pivot,
        )
      : courseId === "intermediate-data-science"
        ? Boolean(
            studio?.source === "air" &&
            studio.result &&
            studio.steps.length === 0 &&
            verifyMonthly(airTable, studio.result),
          )
        : courseId === "foundation-ai"
          ? Boolean(
              model?.validation?.kind === "classification" &&
              !model.options.leakDemo &&
              assistant?.passed === assistant?.table.length &&
              assistant?.passed,
            )
          : Boolean(
              model &&
              other &&
              model.cv.length >= 2 &&
              compareOnHoldout(model, other),
            );
  const datasetProject = course.domain === "data-science";
  function submit() {
    if (!ready || findings.trim().length < 35) return;
    const report = [
      "# " + project.title,
      "## Project tasks",
      ...project.steps.map((step) => "- " + step),
      ...(studio
        ? [
            "## Data Studio evidence",
            "Dataset: " +
              studio.source +
              " · " +
              studio.table.rows.length +
              " rows",
            "Cleaning log: " + (studio.steps.join(" | ") || "Original table"),
            "Charts: " + studio.charts.join(", "),
            ...(studio.result
              ? [
                  "### Verified query results",
                  JSON.stringify(studio.result.rows),
                  "### SQL",
                  ...(studio.queries ?? []),
                ]
              : []),
          ]
        : []),
      ...details(model),
      ...details(other),
      ...details(ml?.final),
      ...(assistant
        ? [
            "## Assistant evaluation",
            ...assistant.table.map(
              (row) =>
                "- " +
                row.query +
                " · " +
                (row.actual ?? "Abstained") +
                " · " +
                (row.passed ? "Passed" : "Failed"),
            ),
          ]
        : []),
      "## Analysis and limitations",
      findings.trim(),
      "Automatic checks cover actual outputs and experiment steps. A reviewer assesses the conclusions, interpretation, and writing.",
    ].join("\n\n");
    const saved = saveReport("project", courseId, project.title, report);
    if (saved)
      updateKnowledge((state) =>
        gradeTopic(
          gradeTopic(
            gradeTopic(state, key, 0, evidence, "valid", Date.now()),
            key,
            1,
            evidence,
            "valid",
            Date.now(),
          ),
          key,
          2,
          evidence,
          "valid",
          Date.now(),
        ),
      );
    setNotice(
      saved ? "Project evidence saved and report downloaded." : "Report downloaded. Browser storage is unavailable.",
    );
  }
  return (
    <article className="a2-page p3-project">
      <div className="a2-crumbs">
        <Link to={courseLink(courseId)}>{course.english}</Link>
        <span>/</span>
        <span>Practical project</span>
      </div>
      <PageHeading
        title={project.title}
        english="DATA & AI CAPSTONE"
        intro={project.summary}
      />
      {practicePassed(data.records[key]) && (
        <p className="pill">Verifiable project evidence submitted</p>
      )}
      <section className="a2-panel">
        <h2>Project steps</h2>
        <ol>
          {project.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      {datasetProject ? (
        <DataStudio
          scenario="dashboard"
          kind={
            courseId === "foundation-data-science" ? "dashboard" : "database"
          }
          onEvidence={setStudio}
        />
      ) : (
        <MLPlayground
          scenario={courseId === "intermediate-ai" ? "cv" : "logistic"}
          modelOnly
          onEvidence={setML}
        />
      )}
      {courseId === "foundation-ai" && (
        <>
          <Reasoning initial="retrieve" onEvidence={setAssistant} />
          <Link to="/lesson/c18-assistant-project">
            Open the original AI assistant capstone ↗
          </Link>
        </>
      )}
      <section className="a2-panel p3-card">
        <h2>Review and submit</h2>
        <p role="status">
          {ready
            ? "Your output meets the automatic checks."
            : "Complete the workbench tasks above and verify the outputs."}{" "}
          Explain your results and limitations in at least 35 characters.
        </p>
        <label>
          Research interpretation and limitations
          <textarea
            value={findings}
            onChange={(e) => setFindings(e.target.value)}
            rows={5}
            maxLength={4000}
          />
        </label>
        <div>
          <button
            className="btn"
            type="button"
            onClick={submit}
            disabled={!ready || findings.trim().length < 35}
          >
            Save and download the project report
          </button>
        </div>
        {notice && <p role="status">{notice}</p>}
      </section>
    </article>
  );
}
