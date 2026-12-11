import { useMemo, useState } from "react";
import { Link } from "../../app/router";
import { askAi } from "../../ai/client";
import { aiEnabled } from "../../ai/config";
import { aiArt } from "../../ai/art";
import { Markdown } from "../../ai/markdown";
import { LIMITS, type AiFail, type CritiqueOutput } from "../../ai/protocol";
import { ELEMENTS } from "../../ai/elements";
import { AiBox } from "../../components/AiLabel";
import { Device } from "../../components/ui";
import { artUrl } from "../../art";
import { scorePrompt } from "../../grading/promptScore";
import { presets } from "./presets";
import { ReportView } from "./PromptReport";
import "../../styles/ai.css";
import { AiError } from "./AiError";

type Pending = "critique" | "run" | null;
type RunOutputs = { weak?: string; strong?: string; model?: string };

export function PromptLab() {
  const [text, setText] = useState("");
  const [presetId, setPresetId] = useState(presets[0]!.id);
  const [pending, setPending] = useState<Pending>(null);
  const [critique, setCritique] = useState<{ data: CritiqueOutput; model: string } | null>(null);
  const [outputs, setOutputs] = useState<RunOutputs | null>(null);
  const [error, setError] = useState<AiFail | null>(null);

  const report = useMemo(() => scorePrompt(text), [text]);
  const preset = presets.find((p) => p.id === presetId)!;
  const enabled = aiEnabled();
  const tooLong = text.length > LIMITS.prompt;
  const busy = pending !== null;

  const askCritique = async () => {
    setPending("critique");
    setError(null);
    setCritique(null);
    const r = await askAi({
      kind: "critique",
      prompt: text,
      scenario: preset.scenario,
      local: report.results.map((x) => ({ element: x.id, present: x.present })),
    });
    setPending(null);
    if (r.ok && r.kind === "critique") setCritique({ data: r.data, model: r.model });
    else if (!r.ok) setError(r);
  };

  const runCompare = async () => {
    setPending("run");
    setError(null);
    setOutputs(null);
    // 两条指令依次发出，而不是同时发：对额度和限速都更温和
    const weak = await askAi({ kind: "run", prompt: preset.weak });
    if (!weak.ok) return void (setPending(null), setError(weak));
    const strong = await askAi({ kind: "run", prompt: preset.strong });
    setPending(null);
    if (!strong.ok) return void setError(strong);
    if (weak.kind === "run" && strong.kind === "run")
      setOutputs({ weak: weak.text, strong: strong.text, model: strong.model });
  };

  return (
    <>
      <Link to="/lab" className="backlink">← Learning labs</Link>
      <header className="page-head">
        <h1>Prompt Lab</h1>
        <p>Write a prompt, check six elements locally, and optionally ask AI for feedback.</p>
      </header>
      <img className="lesson-art compact" src={artUrl("lab-prompt-banner.png")} alt="" width={1600} height={533} />

      <Device title="My prompt">
        <label htmlFor="pl-text" className="pl-label">
          Your prompt
        </label>
        <textarea
          id="pl-text"
          className="pl-text"
          rows={8}
          value={text}
          maxLength={LIMITS.prompt + 200}
          placeholder="For example: You are a … Help me …"
          onChange={(e) => {
            setText(e.target.value);
            setCritique(null);
          }}
        />
        <div className="row pl-meta">
          <span className={tooLong ? "pl-count over" : "pl-count"} aria-live="polite">
            {text.length} / {LIMITS.prompt} characters
          </span>
          <button type="button" className="btn ghost" onClick={() => setText(preset.weak)}>Load brief example</button>
          <button type="button" className="btn ghost" onClick={() => setText(preset.strong)}>Load detailed example</button>
        </div>
        <div className="pl-scenario">
          <label htmlFor="pl-preset">Example scenario</label>
          <select id="pl-preset" value={presetId} onChange={(e) => { setPresetId(e.target.value); setOutputs(null); }}>
            {presets.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
          <span className="pill">Nico-authored examples</span>
        </div>
      </Device>

      <h2 className="section-title">Local check</h2>
      <section className="panel" aria-label="Local check results">
        {text.trim() === "" ? (
          <p className="muted" style={{ margin: 0 }}>Write a prompt or load an example. Your browser checks which elements appear without sending it anywhere.</p>
        ) : (
          <ReportView report={report} />
        )}
      </section>

      <h2 className="section-title">AI feedback</h2>
      {!enabled ? (
        <AiUnavailable />
      ) : (
        <section className="panel">
          <p className="muted">Feedback sends your prompt to the AI service and counts toward a daily limit. Keep passwords, real names, and addresses out of the prompt.</p>
          <div className="row">
            <button type="button" className="btn" disabled={busy || text.trim() === "" || tooLong} onClick={askCritique}>
              {pending === "critique" ? "Requesting feedback…" : "Ask AI for feedback"}
            </button>
            <button type="button" className="btn secondary" disabled={busy} onClick={runCompare}>
              {pending === "run" ? "Running both examples…" : "Compare example outputs"}
            </button>
          </div>
          {error && <AiError error={error} />}
        </section>
      )}

      {critique && (
        <AiBox title="AI feedback" model={critique.model}>
          <p>{critique.data.summary}</p>
          {critique.data.strengths.length > 0 && (
            <>
              <h3>Strengths</h3>
              <ul>{critique.data.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </>
          )}
          {critique.data.fixes.length > 0 && (
            <>
              <h3>Suggested improvements</h3>
              <ul>
                {critique.data.fixes.map((f, i) => (
                  <li key={i}><strong>{ELEMENTS[f.element].name}：</strong>{f.advice}</li>
                ))}
              </ul>
            </>
          )}
          <h3>Suggested rewrite</h3>
          <pre className="pl-rewrite">{critique.data.rewrite}</pre>
          <button type="button" className="btn secondary" onClick={() => setText(critique.data.rewrite)}>Replace my prompt with the rewrite</button>
        </AiBox>
      )}

      {outputs && (
        <>
          <h2 className="section-title">Compare two prompts for the same task</h2>
          <p className="muted">Scenario: {preset.scenario} Nico provides the prompts. AI generates the responses when you run them, and they can vary.</p>
          <div className="pl-compare">
            <div>
              <h3>Brief prompt</h3>
              <pre className="pl-prompt">{preset.weak}</pre>
              <AiBox title="AI response" model={outputs.model}><Markdown text={outputs.weak ?? ""} /></AiBox>
            </div>
            <div>
              <h3>Detailed prompt</h3>
              <pre className="pl-prompt">{preset.strong}</pre>
              <AiBox title="AI response" model={outputs.model}><Markdown text={outputs.strong ?? ""} /></AiBox>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export function AiUnavailable() {
  return (
    <section className="panel">
      {aiArt.unavailable && <img className="empty-art" src={artUrl(aiArt.unavailable)} alt="" width={400} height={300} />}
      <h3>AI service unavailable</h3>
      <p className="muted" style={{ margin: 0 }}>
        The local check still works. Feedback and comparison become available when an AI service is configured.
      </p>
    </section>
  );
}
