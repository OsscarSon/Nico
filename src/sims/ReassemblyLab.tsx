import { useState } from "react";
import { Feedback } from "../components/ui";
import { initialReassembly, deliverChunk, resendChunk, moveChunk, assembleChunks, gradeReassembly } from "../grading/reassembly";
import { networkLabText } from "./networkLabCopy";
import { LabTasks, type LabProps, type LabGrade } from "./NetworkLabUI";
export function ReassemblyLab({ mode, onSolved }: LabProps) {
  const [state, setState] = useState(initialReassembly);
  const [text, setText] = useState("今晚七点在图书馆见面"), [size, setSize] = useState("3"), [seed, setSeed] = useState("17");
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0), [grade, setGrade] = useState<LabGrade | null>(null), [done, setDone] = useState(false);
  const frozen = done || grade?.ok === true;
  const reset = () => { setState(initialReassembly("今晚七点在图书馆见面", 3, index ? 44 : 17)); setGrade(null); setError(""); };
  const next = () => { if (!grade?.ok) return; if (index === 1) { setDone(true); onSolved?.(); } else { setIndex(1); setState(initialReassembly("今晚七点在图书馆见面", 3, 44)); setSeed("44"); setGrade(null); } };
  const change = (fn: typeof deliverChunk) => { setState(fn); setGrade(null); };
  return <div className="net-lab reassembly-lab">
    {mode === "challenge" && <p className="net-mission">{index === 0 ? "Task: Put the received chunks in sequence and recover the original message." : "Task: Drop one chunk and deliver the rest. Try to reassemble the message and observe the failure. Then resend, sort, and recover the message."}</p>}
    <div className="net-fields"><label className="net-wide">Message to send<input value={text} disabled={mode === "challenge"} onChange={e => setText(e.target.value)} maxLength={72} /></label><label>Characters per chunk<input type="number" value={size} disabled={mode === "challenge"} min={2} max={8} onChange={e => setSize(e.target.value)} /></label><label>Random seed<input type="number" value={seed} disabled={mode === "challenge"} onChange={e => setSeed(e.target.value)} /></label></div>
    {mode === "free" && <button className="btn secondary" onClick={() => { try { if (!size.trim() || !seed.trim()) throw Error("Enter a chunk size and a seed."); setState(initialReassembly(text, Number(size), Number(seed))); setError(""); } catch (e) { setError((e as Error).message); } }}>Create chunks</button>}
    {error && <Feedback ok={false}>{networkLabText(error)}</Feedback>}
    <details className="net-trace"><summary>Numbered chunks at sender ({state.chunks.length})</summary><ol>{state.chunks.map(c => <li key={c.seq}>#{c.seq}「{c.content}」</li>)}</ol></details>
    <p className="net-note">Next in channel: {state.wire[0] ? `#${state.wire[0].seq}「${state.wire[0].content}」` : "Empty"} · Queued: {state.wire.length} · Seed: {state.seed}</p>
    <div className="row"><button className="btn secondary" disabled={frozen || !state.wire.length} onClick={() => change(s => deliverChunk(s))}>Deliver next chunk</button><button className="btn secondary" disabled={frozen || !state.wire.length} onClick={() => change(s => deliverChunk(s, true))}>Drop next chunk</button></div>
    <p>Loss log: {state.lost.length ? "The following chunks can be resent" : "No chunks to resend"}</p><div className="row">{state.lost.map(c => <button className="btn secondary" key={c.seq} aria-label={`Resend chunk ${c.seq}`} disabled={frozen} onClick={() => change(s => resendChunk(s, c.seq))}>Resend #{c.seq}</button>)}</div>
    <h4>Reorder received chunks</h4><p className="muted">Chunks appear in arrival order. Use the sequence numbers to reorder them by hand.</p>
    <ol className="net-chunks" aria-label="Received chunks">{state.received.map((c, i) => <li key={c.seq} data-seq={c.seq}><span><strong>#{c.seq}</strong>「{c.content}」</span><div className="row"><button className="btn secondary" aria-label={`Move up chunk ${c.seq}`} disabled={frozen || i === 0} onClick={() => change(s => moveChunk(s, i, -1))}>Move up</button><button className="btn secondary" aria-label={`Move down chunk ${c.seq}`} disabled={frozen || i + 1 === state.received.length} onClick={() => change(s => moveChunk(s, i, 1))}>Move down</button></div></li>)}</ol>
    <button className="btn" disabled={frozen} onClick={() => change(assembleChunks)}>Try reassembly</button>
    {state.result && <Feedback ok={state.result.ok}>{networkLabText(state.result.message)}</Feedback>}
    {state.result?.text !== null && state.result?.text !== undefined && <output className="net-output" aria-label="Reassembled message">{state.result.text}</output>}
    <p className="muted">The model uses numbered application-layer message chunks. Chunk length counts Unicode code points. The resend control models a channel action. IP fragmentation and TCP byte sequencing are outside this lab.</p>
    {mode === "challenge" && <LabTasks english index={index} total={2} grade={grade} done={done} onCheck={() => setGrade(gradeReassembly(state, index === 1))} onNext={next} onReset={reset} />}
  </div>;
}
