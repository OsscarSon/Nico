import { webLabText } from "./webLabCopy";
import { useState } from "react";
import { Feedback } from "../components/ui";
import { initialUdp, sendUdp, deliverUdp, dropUdp, delayUdp, tickUdp, resendUdp, setUdpPolicy, positionStream, gradeRealtime, type UdpState, type RealtimeTask, type UdpPolicy } from "../grading/udp";
import { initialTcp, type TcpState } from "../grading/tcp";
import { applyTcpCommand } from "../grading/connection";
import { LabTasks, LabTrace, type LabProps, type LabGrade } from "./NetworkLabUI";
import { TcpWorkbench } from "./WebLabControls";
const tasks: { id: RealtimeTask; title: string }[] = [
  { id: "raw", title: "Arrival-order display: send three snapshots, drop update 2, and deliver update 3 before update 1. Observe the position move backward." },
  { id: "fresh", title: "Freshness filter: display update 3, reject an older sequence number, and deliver an expired datagram." },
  { id: "tcp", title: "TCP comparison: send the same position records. Drop data or an ACK, retransmit after timeout, and acknowledge all the bytes." },
];
export function UdpLab({ mode, onSolved }: LabProps) {
  const [udp, setUdp] = useState(initialUdp), [tcp, setTcp] = useState(() => initialTcp(positionStream(initialUdp())));
  const [positions, setPositions] = useState("10,20,30"), [error, setError] = useState("");
  const [index, setIndex] = useState(0), [view, setView] = useState<"udp" | "tcp">("udp"), [grade, setGrade] = useState<LabGrade | null>(null), [done, setDone] = useState(false);
  const frozen = done || grade?.ok === true;
  const changeUdp = (fn: (s: UdpState) => UdpState) => { setUdp(fn); setGrade(null); };
  const changeTcp = (fn: (s: TcpState) => TcpState) => { setTcp(fn); setGrade(null); };
  const reset = () => { const u = initialUdp(); setUdp(u); setTcp(initialTcp(positionStream(u))); setPositions("10,20,30"); setError(""); setGrade(null); };
  const next = () => { if (!grade?.ok) return; if (index + 1 === tasks.length) { setDone(true); onSolved?.(); } else { const n = index + 1; setIndex(n); setView(tasks[n]!.id === "tcp" ? "tcp" : "udp"); reset(); } };
  const completeRecords = tcp.received.split("|").slice(0, -1);
  return <div className="net-lab web-lab udp-lab">
    {mode === "challenge" && <p className="net-mission">Task: {tasks[index]!.title}</p>}
    {mode === "free" && <div className="net-fields"><label>Three positions (comma-separated)<input value={positions} onChange={e => setPositions(e.target.value)} maxLength={20} /></label><button className="btn secondary" onClick={() => { try { const fields = positions.split(","); if (fields.some(f => !/^\d{1,2}$/.test(f.trim()))) throw Error("每个位置须为0–99整数，用英文逗号分隔。"); const u = initialUdp(fields.map(Number)); setUdp(u); setTcp(initialTcp(positionStream(u))); setError(""); setGrade(null); } catch (e) { setError(webLabText((e as Error).message)); } }}>Set up position experiment</button></div>}
    {error && <Feedback ok={false}>{error}</Feedback>}
    <div className="row"><button className="btn secondary" disabled={frozen} aria-pressed={view === "udp"} onClick={() => setView("udp")}>View UDP</button><button className="btn secondary" disabled={frozen} aria-pressed={view === "tcp"} onClick={() => setView("tcp")}>View TCP</button></div>
    {view === "udp" ? <>
      <p>UDP datagrams: port 53000 → 5000 · Positions: {udp.positions.join(" → ")}. Sequence numbers, measurement times, and deadlines are application fields. UDP does not provide them.</p>
      <div className="net-fields"><label>Application display policy<select value={udp.policy} disabled={frozen} onChange={e => changeUdp(s => setUdpPolicy(s, e.target.value as UdpPolicy))}><option value="arrival">Display each arrival</option><option value="fresh">Display only fresh updates</option></select></label></div>
      <section className="web-screen" aria-label="UDP display"><strong aria-label="UDP displayed position">{udp.display ? `Position ${udp.display.value} · Application sequence ${udp.display.seq}` : "No position update yet"}</strong><p>Logical time t={udp.clock}. An update expires if it is at least 3 ticks old on arrival. The freshness filter acts on arrivals and leaves the last displayed position in place.</p></section>
      <div className="row"><button className="btn" disabled={frozen || udp.sent.length === 3} onClick={() => changeUdp(sendUdp)}>Send next UDP snapshot</button><button className="btn secondary" disabled={frozen} onClick={() => changeUdp(tickUdp)}>Advance UDP clock</button></div>
      <ul className="net-channel" aria-label="UDP simulation channel">{udp.channel.map(p => <li key={p.id} data-id={p.id} data-seq={p.seq}><strong>Datagram #{p.id} · Application sequence {p.seq} · Position {p.value}</strong><small>Measured at t={p.createdAt} · Deliverable at t={p.availableAt}</small><div className="row"><button className="btn secondary" aria-label={`Deliver UDP datagram ${p.id}`} disabled={frozen || p.availableAt > udp.clock} onClick={() => changeUdp(s => deliverUdp(s, p.id))}>Deliver</button><button className="btn secondary" aria-label={`Drop UDP datagram ${p.id}`} disabled={frozen} onClick={() => changeUdp(s => dropUdp(s, p.id))}>Drop</button><button className="btn secondary" aria-label={`Delay UDP datagram ${p.id}`} disabled={frozen} onClick={() => changeUdp(s => delayUdp(s, p.id))}>Delay</button></div></li>)}</ul>
      <p className="net-note" role="status">{webLabText(udp.note)}</p><p>Arrival log: {udp.arrivals.map(a => `${a.seq}:${a.reason === "displayed" ? "displayed" : a.reason === "older" ? "rejected as older" : "rejected as expired"}`).join(" → ") || "None"}</p><p>Application archive: {Object.keys(udp.archive).sort((a, b) => Number(a) - Number(b)).map(seq => `#${seq}=${udp.archive[Number(seq)]}`).join(", ") || "None"}. The archive records arrivals independently of the display policy.</p>
      {mode === "free" && udp.lost.map(p => <button key={p.id} className="btn secondary" onClick={() => changeUdp(s => resendUdp(s, p.seq))}>Resend missing update {p.seq}</button>)}
      <p className="muted">Resending is an application-level recovery mechanism. The console knows what was dropped and stands in for feedback or a timer. UDP does not notify the receiver which datagram went missing. This model omits network I/O, checksums, and congestion control. A real UDP application still needs to manage its send rate and respond to congestion.</p><LabTrace english events={udp.trace.map(webLabText)} />
    </> : <>
      <p>The same application records use this format: “{positionStream(udp)}”. The bar is an application delimiter. TCP supplies a byte stream and does not preserve write boundaries.</p><p aria-label="TCP displayed position">Last complete position from TCP: {completeRecords.length ? Number(completeRecords.at(-1)) : "None yet"}</p>
      <TcpWorkbench state={tcp} data disabled={frozen} onCommand={c => changeTcp(s => applyTcpCommand(s, c))} /><LabTrace english events={tcp.trace.map(webLabText)} />
      <p className="muted">This is the stop-and-wait model from A14, with one outstanding segment and a manual clock. Real TCP uses windows and congestion control. The number of clicks does not measure protocol speed. A protocol such as QUIC can provide reliability over UDP.</p>
    </>}
    {mode === "challenge" ? <LabTasks english index={index} total={tasks.length} grade={grade && { ...grade, message: webLabText(grade.message) }} done={done} onCheck={() => setGrade(gradeRealtime(udp, tcp, tasks[index]!.id))} onNext={next} onReset={reset} /> : <button className="btn ghost" onClick={reset}>Reset experiment</button>}
  </div>;
}
