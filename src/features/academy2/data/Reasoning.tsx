import { useState } from "react";
import {
  astar,
  documents,
  evaluateAssistant,
  infer,
  minimax,
  resourceRules,
  retrieve,
  temperature,
  type Document,
} from "../../../grading/academy2/data/reasoning";
import { saveReport } from "./workspaces";
import { XYChart } from "./Plots";

const numbers = (value: string) =>
  value
    .split(/[，,\s]+/)
    .filter(Boolean)
    .map(Number);
const activities = [
  "retrieve",
  "temperature",
  "rules",
  "astar",
  "minimax",
] as const;
type Activity = (typeof activities)[number];
const titles: Record<Activity, string> = {
  retrieve: "Grounded document assistant",
  temperature: "Temperature and sampling probability",
  rules: "Rule-based inference",
  astar: "A* grid search",
  minimax: "Minimax game search",
};
export type AssistantEvidence = ReturnType<typeof evaluateAssistant>;

export default function Reasoning({
  initial = "retrieve",
  topic,
  onEvidence,
}: {
  initial?: string;
  topic?: string;
  onEvidence?: (output: AssistantEvidence) => void;
}) {
  const [activity, setActivity] = useState<Activity>(
    activities.includes(initial as Activity)
      ? (initial as Activity)
      : "retrieve",
  );
  const [query, setQuery] = useState("library opens"),
    [references, setReferences] = useState<Document[]>(documents),
    [threshold, setThreshold] = useState(0.13);
  const [logits, setLogits] = useState("3,1,0"),
    [heat, setHeat] = useState(1),
    [leaves, setLeaves] = useState("3,5,2,9");
  const [facts, setFacts] = useState(["reservation", "room-open"]);
  const [walls, setWalls] = useState("1,1;1,2;2,2;3,2"),
    [heuristic, setHeuristic] = useState(true);
  const [output, setOutput] = useState<React.ReactNode>(),
    [description, setDescription] = useState(""),
    [error, setError] = useState("");
  function clear() {
    setOutput(undefined);
    setDescription("");
    setError("");
  }
  function run() {
    clear();
    try {
      switch (activity) {
        case "retrieve": {
          const result = retrieve(query, references, threshold);
          setOutput(
            <div>
              <h3>
                {result.hit ? "Source " + result.hit.id : "Insufficient evidence to answer"}
              </h3>
              {result.hit && <blockquote>{result.hit.text}</blockquote>}
              <p>
                {result.matches
                  .map((d) => d.id + " " + d.score.toFixed(3))
                  .join(" · ")}
              </p>
            </div>,
          );
          setDescription(
            result.hit?.id + " · " + (result.hit?.text ?? "No source met the threshold"),
          );
          break;
        }
        case "temperature": {
          const probs = temperature(numbers(logits), heat);
          setOutput(
            <XYChart
              title="Softmax probabilities"
              points={probs.map((y, x) => ({ x, y }))}
              xLabel="Candidate index"
              yLabel="Probability"
              line
            />,
          );
          setDescription(probs.map((p) => p.toFixed(5)).join(", "));
          break;
        }
        case "rules": {
          const result = infer(facts, resourceRules);
          setOutput(
            <div>
              <h3>Inferred facts</h3>
              <p>{result.known.join(" · ")}</p>
              <ol>
                {result.applied.map((row) => (
                  <li key={row.rule}>
                    Rule {row.rule} derives {row.result}
                  </li>
                ))}
              </ol>
            </div>,
          );
          setDescription(result.known.join(", "));
          break;
        }
        case "astar": {
          const bad = walls
            .split(/[;；]/)
            .filter(Boolean)
            .map((row) => {
              const pair = numbers(row);
              if (pair.length !== 2) throw Error("Each obstacle needs two coordinates.");
              return [pair[0]!, pair[1]!] as const;
            });
          const result = astar(6, [0, 0], [5, 5], bad, heuristic);
          setOutput(
            <>
              <p>
                Visited {result.visited.length} cells ·{" "}
                {result.length === null
                  ? "Unreachable"
                  : "Shortest path: " + result.length + " steps"}
              </p>
              <div
                className="p3-grid-map"
                role="img"
                aria-label={
                  "Path: " +
                  result.path.map((point) => point.join(",")).join(" → ")
                }
              >
                {Array.from({ length: 36 }, (_, i) => {
                  const x = i % 6,
                    y = Math.floor(i / 6),
                    inSet = (set: readonly (readonly [number, number])[]) =>
                      set.some((p) => p[0] === x && p[1] === y);
                  const label =
                    i === 0
                      ? "S"
                      : i === 35
                        ? "G"
                        : inSet(bad)
                          ? "■"
                          : inSet(result.path)
                            ? "●"
                            : inSet(result.visited)
                              ? "·"
                              : "";
                  return (
                    <span key={i} data-route={inSet(result.path)}>
                      {label}
                    </span>
                  );
                })}
              </div>
            </>,
          );
          setDescription(
            result.path.map((point) => point.join(",")).join(" → ") || "Unreachable",
          );
          break;
        }
        case "minimax": {
          const result = minimax(numbers(leaves));
          setOutput(
            <div>
              <h3>
                Root utility {result.value} · Leaves visited {result.count}
              </h3>
              <ol>
                {result.lines.map((line, i) => (
                  <li key={i}>
                    Level {line.level} · {line.action} · {line.value}
                  </li>
                ))}
              </ol>
            </div>,
          );
          setDescription("Root utility " + result.value + ", leaves visited " + result.count);
          break;
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "The experiment could not run.");
    }
  }
  return (
    <section className="a2-panel p3-card">
      <h2>Intelligent Systems Lab</h2>
      <label>
        Experiment
        <select
          value={activity}
          onChange={(e) => {
            setActivity(e.target.value as Activity);
            clear();
          }}
        >
          {activities.map((a) => (
            <option key={a} value={a}>
              {titles[a]}
            </option>
          ))}
        </select>
      </label>
      {activity === "retrieve" && (
        <>
          <p>
            Compare word-frequency vectors with cosine similarity. The assistant quotes a matching local document and declines when no source clears the threshold.
          </p>
          <label>
            Question
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              maxLength={250}
            />
          </label>
          <label>
            Minimum similarity
            <input
              type="number"
              min="0"
              max="1"
              step=".01"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
            />
          </label>
          <details>
            <summary>Edit the three source documents</summary>
            {references.map((d, i) => (
              <label key={d.id}>
                {d.id}
                <textarea
                  rows={3}
                  value={d.text}
                  maxLength={1200}
                  onChange={(e) =>
                    setReferences((previous) =>
                      previous.map((doc, j) =>
                        i === j ? { ...doc, text: e.target.value } : doc,
                      ),
                    )
                  }
                />
              </label>
            ))}
          </details>
          <button
            className="btn secondary"
            type="button"
            onClick={() => {
              clear();
              const result = evaluateAssistant(references, threshold);
              setOutput(
                <div>
                  <h3>
                    Fixed test cases passed {result.passed}/{result.table.length}
                  </h3>
                  <ul>
                    {result.table.map((test) => (
                      <li key={test.query}>
                        {test.query} · Expected {test.expected ?? "No answer"} · Actual{" "}
                        {test.actual ?? "No answer"} ·{" "}
                        {test.passed ? "Passed" : "Needs adjustment"}
                      </li>
                    ))}
                  </ul>
                </div>,
              );
              setDescription(JSON.stringify(result.table));
              onEvidence?.(result);
            }}
          >
            Evaluate document assistant
          </button>
        </>
      )}
      {activity === "temperature" && (
        <>
          <label>
            Candidate logits
            <input
              value={logits}
              maxLength={160}
              onChange={(e) => setLogits(e.target.value)}
            />
          </label>
          <label>
            Temperature T
            <input
              type="number"
              value={heat}
              min=".01"
              max="10"
              step=".05"
              onChange={(e) => setHeat(Number(e.target.value))}
            />
          </label>
        </>
      )}
      {activity === "rules" && (
        <>
          <p>Apply declarative rules to the selected facts. Conclusions remain unknown if any required fact is missing.</p>
          <div className="p3-fields">
            {["reservation", "trained", "room-open", "project"].map((fact) => (
              <label className="p3-check" key={fact}>
                <input
                  type="checkbox"
                  checked={facts.includes(fact)}
                  onChange={(e) =>
                    setFacts((previous) =>
                      e.target.checked
                        ? [...previous, fact]
                        : previous.filter((item) => item !== fact),
                    )
                  }
                />
                {fact}
              </label>
            ))}
          </div>
          <ul>
            {resourceRules.map((rule) => (
              <li key={rule.then}>
                {rule.when.join(" ∧ ")} → {rule.then}
              </li>
            ))}
          </ul>
        </>
      )}
      {activity === "astar" && (
        <>
          <label>
            Obstacles as x,y pairs separated by semicolons
            <input
              value={walls}
              maxLength={160}
              onChange={(e) => setWalls(e.target.value)}
            />
          </label>
          <label className="p3-check">
            <input
              type="checkbox"
              checked={heuristic}
              onChange={(e) => setHeuristic(e.target.checked)}
            />
            Use Manhattan distance
          </label>
        </>
      )}
      {activity === "minimax" && (
        <label>
          Enter leaf utilities in order
          <input
            value={leaves}
            maxLength={160}
            onChange={(e) => setLeaves(e.target.value)}
          />
        </label>
      )}
      <div>
        <button className="btn" type="button" onClick={run}>
          Run experiment
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {output && <div aria-live="polite">{output}</div>}
      {description && (
        <button
          className="btn secondary"
          type="button"
          onClick={() =>
            saveReport(
              "experiment",
              topic ?? "ml",
              titles[activity],
              "# " + titles[activity] + "\n\n" + description,
            )
          }
        >
          Export experiment
        </button>
      )}
    </section>
  );
}
