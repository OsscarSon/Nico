import { useState } from "react";
import { Feedback } from "../components/ui";
import { initialMemory, memoryStep, memoryGoals, type MemoryAction } from "../grading/memory";
import { initialOs, osStep, osGoals, type Pid } from "../grading/os";
import { initialTerminal, terminalStep, terminalGoals } from "../grading/terminal";
import { foundationText, terminalText } from "./foundationCopy";
import "../styles/foundation.css";

type Props = { mode: "free" | "challenge"; onSolved?: () => void };
type Goal = { label: string; ok: boolean };
function GoalCheck({ goals, finished, onSolved }: { goals: Goal[]; finished: boolean; onSolved: () => void }) {
  const [checked, setChecked] = useState(false);
  return <div className="foundation-goals">
    <h4>Goals</h4><ul className="checklist">{goals.map(g => <li key={g.label} data-ok={checked ? g.ok : undefined}><b aria-hidden="true">{checked ? g.ok ? "✓" : "○" : "·"}</b><span>{foundationText(g.label)}{checked && <small> — {g.ok ? "Complete" : "Incomplete"}</small>}</span></li>)}</ul>
    <button className="btn" disabled={finished} onClick={() => { setChecked(true); if (goals.every(g => g.ok)) onSolved(); }}>Check goals</button>
    {checked && <Feedback ok={finished}>{finished ? "Challenge complete. Continue to the quiz." : "Some goals are incomplete. Use the checklist to decide what to do next."}</Feedback>}
  </div>;
}
export function MemorySim({ mode, onSolved }: Props) {
  const [state, setState] = useState(initialMemory);
  const [finished, setFinished] = useState(false);
  const actions: [MemoryAction, string][] = [["open", "Open document"], ["edit", "Edit draft"], ["save", "Save document"], ["read", "Read working copy"], ["restart", "Power off and restart"]];
  return <div className="foundation-sim">
    <p className="muted">Teaching model: reads check the CPU cache first, then RAM. Opening and saving access persistent storage. Power loss clears only the volatile data in this model.</p>
    <dl className="foundation-memory">{([["Cache", state.cache], ["RAM working copy", state.ram], ["Persistent storage", state.disk]] as const).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value === null ? "Empty" : foundationText(value)}</dd></div>)}</dl>
    <p className="mono">Cache hits: {state.hits}</p>
    <div className="row">{actions.map(([a, label]) => <button className="btn secondary" key={a} disabled={finished} onClick={() => setState(s => memoryStep(s, a))}>{label}</button>)}</div>
    <p className="foundation-note" role="status">{foundationText(state.note)}</p>
    {mode === "challenge" ? <GoalCheck goals={memoryGoals(state)} finished={finished} onSolved={() => { setFinished(true); onSolved?.(); }} /> : <button className="btn ghost" onClick={() => setState(initialMemory())}>Reset experiment</button>}
  </div>;
}
const processNames: Record<Pid, string> = { browser: "Browser", editor: "Editor" };
const stateNames = { ready: "Ready", running: "Running", waiting: "Waiting for I/O", stopped: "Terminated" };
export function OsSim({ mode, onSolved }: Props) {
  const [state, setState] = useState(initialOs);
  const [file, setFile] = useState<"notes" | "system">("notes");
  const [finished, setFinished] = useState(false);
  return <div className="foundation-sim">
    <p className="muted">Single-core simulation: at most one process runs at a time. A CPU tick advances only that process.</p>
    <div className="foundation-processes">{(["browser", "editor"] as Pid[]).map(id => <section className="panel" key={id} aria-label={`${processNames[id]} process`}>
      <h4>{processNames[id]}</h4><p>State: <strong>{stateNames[state.processes[id]]}</strong> · Work: {state.work[id]}</p>
      <div className="row">{([["dispatch", "Dispatch", "ready"], ["wait", "Request I/O", "running"], ["wake", "Complete I/O", "waiting"], ["stop", "Terminate", null]] as const).map(([type, label, allowed]) => <button key={type} className="btn secondary" aria-label={`${label}: ${processNames[id]}`} disabled={finished || state.processes[id] === "stopped" || (allowed !== null && state.processes[id] !== allowed)} onClick={() => setState(s => osStep(s, { type, pid: id }))}>{label}</button>)}</div>
    </section>)}</div>
    <button className="btn secondary" disabled={finished} onClick={() => setState(s => osStep(s, { type: "tick" }))}>Advance CPU</button>
    <div className="foundation-files"><label className="field">Editor write target<select value={file} disabled={finished} onChange={e => setFile(e.target.value as "notes" | "system")}><option value="notes">Study notes (writable)</option><option value="system">System configuration (read-only)</option></select></label><button className="btn secondary" disabled={finished} onClick={() => setState(s => osStep(s, { type: "write", file }))}>Write to selected file</button></div>
    <p>Notes: {foundationText(state.notes)} · System configuration: {foundationText(state.system)}</p><p className="foundation-note" role="status">{foundationText(state.note)}</p>
    {mode === "challenge" ? <GoalCheck goals={osGoals(state)} finished={finished} onSolved={() => { setFinished(true); onSolved?.(); }} /> : <button className="btn ghost" onClick={() => setState(initialOs())}>Reset experiment</button>}
  </div>;
}
export function TerminalSim({ mode, onSolved }: Props) {
  const [state, setState] = useState(initialTerminal);
  const [line, setLine] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const run = () => {
    if (finished) return;
    const next = terminalStep(state, line);
    setHistory(h => [...h, `${state.cwd} $ ${line}\n${terminalText(next.output)}`].slice(-40));
    setState(next); setLine("");
  };
  return <div className="foundation-sim">
    <p className="muted">Simulated terminal. Commands affect only virtual files in this browser. Enter help to list the supported commands.</p>
    <p>Working directory: <strong className="mono">{state.cwd}</strong></p>
    <pre className="foundation-terminal" aria-label="Terminal history">{history.join("\n\n") || terminalText(state.output)}</pre>
    <form className="foundation-command" onSubmit={e => { e.preventDefault(); run(); }}><label className="field">Enter a command<input value={line} maxLength={240} disabled={finished} onChange={e => setLine(e.target.value)} autoComplete="off" spellCheck={false} autoCapitalize="off" /></label><button className="btn" disabled={finished}>Run command</button></form>
    <p className="foundation-note" role="status">{state.error ? "Command failed: " : "Output: "}{terminalText(state.output)}</p>
    {mode === "challenge" ? <GoalCheck goals={terminalGoals(state)} finished={finished} onSolved={() => { setFinished(true); onSolved?.(); }} /> : <button className="btn ghost" onClick={() => { setState(initialTerminal()); setHistory([]); setLine(""); }}>Reset experiment</button>}
  </div>;
}
