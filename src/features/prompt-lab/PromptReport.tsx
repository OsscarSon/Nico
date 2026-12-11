import { ELEMENT_IDS, type ElementId } from "../../ai/elements";
import { type PromptReport } from "../../grading/promptScore";

const labels: Record<ElementId, readonly [name: string, asks: string, tip: string, template: string]> = {
  role: ["Role", "What perspective should the AI take?", "Specify a useful perspective or tone.", "You are a …"],
  task: ["Task", "What should the AI do?", "Name the task with a verb and an object.", "Summarize …"],
  context: ["Context", "What background does the AI need?", "Identify the audience and reproduce relevant material.", "Context: I’m … and this is for …"],
  format: ["Format", "What should the answer look like?", "Describe the required structure.", "Return a table with …"],
  constraints: ["Constraints", "What requirements must the answer meet?", "Set a length, tone, scope, or explicit exclusions.", "Use at most … words."],
  examples: ["Examples", "What should the AI use as a model?", "Provide a representative input and output when helpful.", "For example, given … return …"],
};
const levels: Record<PromptReport["level"], string> = {
  empty: "No prompt yet", "no-task": "No clear task", bare: "Task only", draft: "Draft prompt", solid: "Mostly complete", full: "All six elements",
};

/** 六要素检查结果：每一项都有“写了 / 没写”的图标和文字（不只靠颜色），写了的项给出依据。 */
export function ReportView({ report, showTips = true }: { report: PromptReport; showTips?: boolean }) {
  const next = report.nextStep ? labels[report.nextStep] : null;
  return (
    <div className="pl-report">
      <p className="pl-level" role="status">
        <strong>{report.presentCount} / 6 elements</strong>
        <span className="pill">{levels[report.level]}</span>
      </p>
      <ul className="pl-elements" aria-label="Prompt element check">
        {ELEMENT_IDS.map((id) => {
          const r = report.results.find((x) => x.id === id)!;
          const info = labels[id];
          return (
            <li key={id} className={r.present ? "on" : "off"}>
              <span className="mark" aria-hidden="true">{r.present ? "✓" : "○"}</span>
              <div>
                <strong>{info[0]}</strong>
                <span className="sr-only">{r.present ? ": present" : ": absent"}</span>
                <span className="muted"> · {info[1]}</span>
                {r.present && r.evidence && <div className="evidence">Evidence: “{r.evidence}”</div>}
                {!r.present && showTips && <div className="tip">{info[2]}</div>}
              </div>
            </li>
          );
        })}
      </ul>
      {next && report.level !== "empty" && (
        <p className="callout">
          <strong>Next, add {next[0].toLowerCase()}.</strong> Try: {next[3]}
        </p>
      )}
      <p className="muted pl-caveat">
        This rule-based check flags whether an element appears. It can miss indirect phrasing or be fooled by keywords. Use feedback or try the prompt to judge its quality. Some prompts need fewer than six elements.
      </p>
    </div>
  );
}
