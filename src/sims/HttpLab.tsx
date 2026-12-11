import { certificateCaseName, webLabText } from "./webLabCopy";
import { useState } from "react";
import { initialHttp, restartHttpTls, stepHttpTls, sendHttp, processHttp, receiveHttp, gradeHttp, type HttpSession, type HttpTask } from "../grading/http";
import type { CertificateCase } from "../grading/tls";
import { LabTasks, LabTrace, type LabProps, type LabGrade } from "./NetworkLabUI";
import { TlsWorkbench, HttpEditor, HttpExchange, initialHttpForm } from "./WebLabControls";
const tasks: { id: HttpTask; title: string }[] = [
  { id: "path", title: "Receive a 404 for GET /missing. Correct the path and receive a 200 for GET /lesson." },
  { id: "post", title: "Observe a 415 for the wrong media type. Submit JSON to create a record and receive a 201." },
  { id: "tls", title: "Reject the wrong certificate identity, establish TLS with a valid certificate, and receive the protected GET /lesson response." },
];
const sessionFor = (i: number) => i === 2 ? initialHttp("https", "www.example.com", true, "wrong-name") : initialHttp();
const formFor = (i: number) => initialHttpForm(i === 0 ? "/missing" : i === 1 ? "/api/note" : "/lesson", i === 1 ? "POST" : "GET");
export function HttpLab({ mode, onSolved }: LabProps) {
  const [index, setIndex] = useState(0), [state, setState] = useState(() => initialHttp()), [form, setForm] = useState(() => mode === "challenge" ? formFor(0) : initialHttpForm());
  const [certificate, setCertificate] = useState<CertificateCase>("valid"), [grade, setGrade] = useState<LabGrade | null>(null), [done, setDone] = useState(false);
  const frozen = done || grade?.ok === true;
  const change = (fn: (s: HttpSession) => HttpSession) => { setState(fn); setGrade(null); };
  const reset = (i = index) => { setState(mode === "challenge" ? sessionFor(i) : initialHttp()); setForm(mode === "challenge" ? formFor(i) : initialHttpForm()); setCertificate(i === 2 && mode === "challenge" ? "wrong-name" : "valid"); setGrade(null); };
  const next = () => { if (!grade?.ok) return; if (index + 1 === tasks.length) { setDone(true); onSolved?.(); } else { const i = index + 1; setIndex(i); reset(i); } };
  return <div className="net-lab web-lab http-lab">
    {mode === "challenge" && <p className="net-mission">Task: {tasks[index]!.title}</p>}
    <p className="muted">This experiment starts with a TCP connection. HTTP defines the application messages and TLS protects their exchange. In A17 you will complete DNS and TCP yourself.</p>
    <div className="net-fields"><label>Protocol<select value={state.scheme} disabled={frozen || (mode === "challenge" && index === 2)} onChange={e => change(s => restartHttpTls(s, e.target.value as "http" | "https", certificate))}><option value="http">HTTP (plaintext)</option><option value="https">HTTPS (TLS)</option></select></label>{state.scheme === "https" && <><label>Server certificate scenario<select value={certificate} disabled={frozen} onChange={e => setCertificate(e.target.value as CertificateCase)}>{Object.entries(certificateCaseName).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label><button className="btn secondary" disabled={frozen} onClick={() => change(s => restartHttpTls(s, "https", certificate))}>Restart TLS session</button></>}</div>
    {state.scheme === "https" && <TlsWorkbench state={state.tls} transportReady={state.connected} disabled={frozen} onStep={a => change(s => stepHttpTls(s, a))} />}
    <HttpEditor value={form} disabled={frozen} onChange={f => { setForm(f); setGrade(null); }} />
    <HttpExchange state={state} disabled={frozen} onSend={() => change(s => sendHttp(s, form.method, form.path, form.headers, form.method === "POST" ? form.body : ""))} onProcess={() => change(processHttp)} onReceive={() => change(receiveHttp)} />
    <p className="net-note" role="status">{webLabText(state.note)}</p><LabTrace english events={state.trace.map(webLabText)} />
    <p className="muted">The fictional HTTP/1.1 site serves /, /lesson, and /api/note. Formats are fixed. Accept shows a preference without negotiating a format. ETags are checked against If-None-Match by exact match, with no browser HTTP cache. Each new POST can create another record. TCP deduplication does not make that operation idempotent. No real requests or cryptographic operations occur.</p>
    {mode === "challenge" ? <LabTasks english index={index} total={tasks.length} grade={grade && { ...grade, message: webLabText(grade.message) }} done={done} onCheck={() => setGrade(gradeHttp(state, tasks[index]!.id))} onNext={next} onReset={() => reset()} /> : <button className="btn ghost" onClick={() => reset()}>Reset experiment</button>}
  </div>;
}
