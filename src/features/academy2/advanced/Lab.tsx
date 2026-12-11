import { useState } from "react";
import { Link } from "../../../app/router";
import { knowledgeLink } from "../../../content/academy2/knowledgeRegistry";
import {
  p4LabLink,
  type LabArea,
} from "../../../content/academy2/advanced/registry";
import {
  labs,
  runLab,
  type LabDefinition,
} from "../../../grading/academy2/advanced/labs";
import { advancedLabIssue, advancedMetricLabel, advancedMetricValue, englishAdvancedLabs, englishAdvancedMetrics } from "../../../content/immersion/advancedLabText";
import { XYChart } from "../data/Plots";
import { saveReport } from "../data/workspaces";
import {
  evaluateComparison,
  type Direction,
} from "../../../grading/academy2/advanced/labEvidence";
import "../data/data.css";
import "./advanced.css";

import type { LabRecord } from "../../../grading/academy2/advanced/projectEvidence";
const directionLabel: Record<Direction, string> = { up: "Increases", down: "Decreases", same: "Approximately unchanged" };

export function Lab({
  active,
  onResult,
  topic,
}: {
  active: string;
  onResult?: (record: LabRecord) => void;
  topic?: string;
}) {
  const definition = labs[active];
  return definition ? (
    <Experiment
      key={active}
      id={active}
      definition={definition}
      onResult={onResult}
      topic={topic}
    />
  ) : (
    <p role="status">Choose an experiment from the catalogue.</p>
  );
}

function Experiment({
  id,
  definition,
  onResult,
  topic,
}: {
  id: string;
  definition: LabDefinition;
  onResult?: (record: LabRecord) => void;
  topic?: string;
}) {
  const [inputs, setInputs] = useState(() =>
    Object.fromEntries(
      definition.controls.map((control) => [control.key, control.initial]),
    ),
  );
  const [text, setText] = useState(definition.text?.initial ?? "");
  const [record, setRecord] = useState<LabRecord>();
  const [baseline, setBaseline] = useState<LabRecord>();
  const [prediction, setPrediction] = useState<Direction>("up");
  const [metric, setMetric] = useState("");
  const [comparison, setComparison] =
    useState<ReturnType<typeof evaluateComparison>>();
  const [reportStatus, setReportStatus] = useState("");
  const [error, setError] = useState("");
  const result = record?.result;
  const copy = englishAdvancedLabs[id];
  const title = copy?.title ?? definition.title;
  const objective = copy?.objective ?? definition.objective;
  return (
    <section className="a2-panel p3-card p3-lab">
      <h2>{title}</h2>
      <p>
        <span className="pill">
          {definition.kind === "计算" ? "Browser computation" : "Teaching simulation"}
        </span>{" "}
        {objective}
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          try {
            const record = { inputs, text, result: runLab(id, inputs, text) };
            setRecord(record);
            setComparison(
              baseline && metric
                ? evaluateComparison(baseline, record, metric, prediction)
                : undefined,
            );
            setReportStatus("");
            onResult?.(record);
          } catch (error) {
            setRecord(undefined);
            setComparison(undefined);
            setError(
              error instanceof Error ? advancedLabIssue(error.message) : "This combination could not run.",
            );
          }
        }}
      >
        <div className="p3-fields">
          {definition.controls.map(({ key, label, min, max, step }) => (
            <label key={key}>
              {copy?.controls[key] ?? label} <output>{inputs[key]}</output>
              <input
                aria-label={copy?.controls[key] ?? label}
                type="range"
                min={min}
                max={max}
                step={step}
                value={inputs[key]}
                onChange={(event) => {
                  setInputs({ ...inputs, [key]: +event.target.value });
                  setRecord(undefined);
                }}
              />
            </label>
          ))}
        </div>
        {baseline && (
          <fieldset className="a2-panel">
            <legend>Predict a change</legend>
            <p>
              Baseline saved. Change a parameter or input, record a prediction, then run the experiment. Metrics are compared at full precision.
            </p>
            <div className="p3-fields">
              <label>
                Metric to predict
                <select
                  value={metric}
                  onChange={(event) => {
                    setMetric(event.target.value);
                    setComparison(undefined);
                  }}
                >
                  {baseline.result.metrics
                    .filter(([, value]) => typeof value === "number")
                    .map(([label]) => (
                      <option key={label} value={label}>{advancedMetricLabel(label)}</option>
                    ))}
                </select>
              </label>
              <label>
                Expected direction
                <select
                  value={prediction}
                  onChange={(event) => {
                    setPrediction(event.target.value as Direction);
                    setComparison(undefined);
                  }}
                >
                  {Object.entries(directionLabel).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </fieldset>
        )}
        {definition.text && (
          <label>
            {copy?.input ?? definition.text.label}
            <textarea
              maxLength={16000}
              rows={4}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setRecord(undefined);
              }}
            />
          </label>
        )}
        <button type="submit" className="btn">
          Run experiment
        </button>
      </form>
      {error && (
        <p className="feedback bad" role="alert">
          {error}
        </p>
      )}
      {result && (
        <>
          {comparison && (
            <p
              role="status"
              className={
                "feedback " + (comparison.status === "correct" ? "ok" : "bad")
              }
            >
              {comparison.status === "invalid"
                ? advancedLabIssue(comparison.message)
                : `${comparison.status === "correct" ? "Prediction matched" : "Prediction differed from the result"}. ${advancedMetricLabel(metric)} moved from ${Number(comparison.before.toPrecision(7))} to ${Number(comparison.after.toPrecision(7))} (${directionLabel[comparison.actual]}).`}
            </p>
          )}
          <dl className="p3-values" aria-live="polite">
            {result.metrics.map(([label, value]) => (
              <div key={label}>
                <dt>{advancedMetricLabel(label)}</dt>
                <dd>
                  {value === null
                    ? "Undefined"
                    : typeof value === "number"
                      ? Number(value.toPrecision(7))
                      : advancedMetricValue(label, value)}
                </dd>
              </div>
            ))}
          </dl>
          {result.points && (
            <XYChart
              title={title + " · Observed data"}
              points={result.points}
              xLabel="Input or iteration"
              yLabel="Observed value"
              line={!result.points.some((p) => p.group !== undefined)}
            />
          )}
          <details>
            <summary>View run data</summary>
            <pre tabIndex={0} className="p4-trace">
              {JSON.stringify(result.trace, null, 2)}
            </pre>
          </details>
          <div className="study-tools">
            {record &&
              result.metrics.some(([, value]) => typeof value === "number") && (
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => {
                    setBaseline(record);
                    setMetric(
                      result.metrics.find(
                        ([, value]) => typeof value === "number",
                      )![0],
                    );
                    setComparison(undefined);
                  }}
                >
                  Use this run as baseline
                </button>
              )}
            {record && (
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  const details = {
                    scenario: id,
                    inputs,
                    text,
                    result: englishAdvancedMetrics(result.metrics),
                    comparison:
                      comparison && comparison.status !== "invalid"
                        ? { metric: advancedMetricLabel(metric), prediction, ...comparison }
                        : undefined,
                  };
                  const markdown = [
                    "# " + title,
                    definition.kind === "计算" ? "Browser computation" : "Teaching simulation",
                    objective,
                    "## Inputs, results, and baseline comparison",
                    "```json",
                    JSON.stringify(details, null, 2),
                    "```",
                  ].join("\n\n");
                  const saved = saveReport(
                    "experiment",
                    topic ?? `lab:${definition.area}:${id}`,
                    title,
                    markdown,
                  );
                  setReportStatus(
                    saved
                      ? "Experiment report downloaded and saved."
                      : "Report downloaded. Browser storage is unavailable.",
                  );
                }}
              >
                Save and download report
              </button>
            )}
          </div>
          {reportStatus && <p role="status">{reportStatus}</p>}
        </>
      )}
    </section>
  );
}

export default function AdvancedLabList({
  area,
  active,
  from,
}: {
  area: LabArea;
  active?: string;
  from?: string;
}) {
  return (
    <>
      {from && <Link to={knowledgeLink(from)}>← Return to lesson</Link>}
      {active && labs[active]?.area === area && (
        <Lab active={active} topic={from} />
      )}
      <section className="a2-panel">
        <h2>Advanced experiments</h2>
        <ul className="a2-link-list">
          {Object.entries(labs)
            .filter(([, definition]) => definition.area === area)
            .map(([id, { title }]) => (
              <li key={id}>
                <Link
                  to={p4LabLink(area, id, from)}
                  aria-current={id === active ? "location" : undefined}
                >
                  {englishAdvancedLabs[id]?.title ?? title} ↗
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </>
  );
}
