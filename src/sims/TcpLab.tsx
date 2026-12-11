import { useState } from "react";
import { Feedback } from "../components/ui";
import { initialTcp, startTcp, sendTcpData, deliverTcp, dropTcp, delayTcp, tickTcp, retryTcp, canRetry, gradeTcp, type TcpState, type TcpTask } from "../grading/tcp";
import { networkLabText, tcpPacketName as kindLabel } from "./networkLabCopy";
import { LabTasks, LabTrace, type LabProps, type LabGrade } from "./NetworkLabUI";
const tasks: { id: TcpTask; title: string }[] = [
  { id: "normal", title: "Establish a connection and send HELLO! without dropping any packets." },
  { id: "handshake-loss", title: "Drop a handshake packet, retransmit it after timeout, and finish the transfer." },
  { id: "data-loss", title: "After the handshake, drop a data segment or ACK. Retransmit after timeout and acknowledge all data." },
];
export function TcpLab({ mode, onSolved }: LabProps) {
  const [state, setState] = useState(initialTcp), [payload, setPayload] = useState("HELLO!"), [error, setError] = useState("");
  const [index, setIndex] = useState(0), [grade, setGrade] = useState<LabGrade | null>(null), [done, setDone] = useState(false);
  const frozen = done || grade?.ok === true;
  const change = (fn: (s: TcpState) => TcpState) => { setState(fn); setGrade(null); };
  const reset = () => { setState(initialTcp()); setGrade(null); setError(""); };
  const next = () => { if (!grade?.ok) return; if (index + 1 === tasks.length) { setDone(true); onSolved?.(); } else { setIndex(index + 1); reset(); } };
  return <div className="net-lab tcp-lab">
    {mode === "challenge" && <p className="net-mission">Task: {tasks[index]!.title}</p>}
    {mode === "free" && <div className="net-fields"><label>Payload (ASCII)<input value={payload} onChange={e => setPayload(e.target.value)} maxLength={24} /></label><button className="btn secondary" onClick={() => { try { setState(initialTcp(payload)); setGrade(null); setError(""); } catch (e) { setError((e as Error).message); } }}>Create a session</button></div>}
    {error && <Feedback ok={false}>{networkLabText(error)}</Feedback>}
    <p className="muted">Payload: “{state.payload}”. Each segment carries at most 3 bytes. Client ISN=100 and server ISN=500. Each ASCII character occupies one byte.</p>
    <div className="net-endpoints"><section className="net-node" aria-label="Client state"><h4>Client</h4><strong>{state.client}</strong><span>Next send sequence number: {state.clientNext}</span><span>Acknowledged: {state.acked} / {state.payload.length} bytes</span><small>Awaiting ACK: {state.clientPending ? kindLabel[state.clientPending.wire.kind] : "None"}</small></section><section className="net-node" aria-label="Server state"><h4>Server</h4><strong>{state.server}</strong><span>Expected data sequence number: {state.serverNext}</span><span>Application received: “{state.received || "None"}”</span><small>Awaiting ACK: {state.serverPending ? kindLabel[state.serverPending.wire.kind] : "None"}</small></section></div>
    <div className="row"><button className="btn secondary" disabled={frozen || state.client !== "CLOSED"} onClick={() => change(startTcp)}>Start handshake</button><button className="btn secondary" disabled={frozen || state.client !== "ESTABLISHED" || state.server !== "ESTABLISHED" || !!state.clientPending || state.acked === state.payload.length} onClick={() => change(sendTcpData)}>Send next segment</button></div>
    <h4>Interactive network channel</h4><p className="muted">Sending queues a packet. Choose which packet to deliver, drop, or delay.</p>
    <ul className="net-channel" aria-label="TCP channel">{state.channel.map(p => <li key={p.id} data-kind={p.kind} data-id={p.id}><strong>#{p.id} {p.from === "client" ? "Client → Server" : "Server → Client"} · {kindLabel[p.kind]}</strong><span className="mono">seq={p.seq}{p.ack !== undefined ? ` · ack=${p.ack}` : ""}{p.data ? ` · Payload “${p.data}”` : ""}</span><small>Available at t={p.availableAt}</small><div className="row"><button className="btn secondary" aria-label={`Deliver packet ${p.id}`} disabled={frozen || p.availableAt > state.clock} onClick={() => change(s => deliverTcp(s, p.id))}>Deliver</button><button className="btn secondary" aria-label={`Drop packet ${p.id}`} disabled={frozen} onClick={() => change(s => dropTcp(s, p.id))}>Drop</button><button className="btn secondary" aria-label={`Delay packet ${p.id}`} disabled={frozen} onClick={() => change(s => delayTcp(s, p.id))}>Delay</button></div></li>)}</ul>
    {!state.channel.length && <p className="muted">The channel is empty. Start sending, wait for a timeout, or check whether the transfer is complete.</p>}
    <p>Logical clock: <strong>t={state.clock}</strong> · Timeout: 3 clock ticks</p><div className="row"><button className="btn secondary" disabled={frozen} onClick={() => change(tickTcp)}>Advance clock</button><button className="btn secondary" disabled={frozen || !canRetry(state, "client")} onClick={() => change(s => retryTcp(s, "client"))}>Retransmit from client</button><button className="btn secondary" disabled={frozen || !canRetry(state, "server")} onClick={() => change(s => retryTcp(s, "server"))}>Retransmit from server</button></div>
    <p className="net-note" role="status">{networkLabText(state.note)}</p><p>Dropped: {state.lost.map(k => kindLabel[k]).join(", ") || "None"} · Retransmitted: {state.retransmitted.map(k => kindLabel[k]).join(", ") || "None"}</p>
    <LabTrace english events={state.trace} />
    <p className="muted">This stop-and-wait teaching model allows one unacknowledged data segment and uses a manual clock. The full TCP stack, including sliding windows, congestion control, RTT and RTO estimation, checksums, and FIN shutdown, is outside the lab.</p>
    {mode === "challenge" ? <LabTasks english index={index} total={tasks.length} grade={grade} done={done} onCheck={() => setGrade(gradeTcp(state, tasks[index]!.id))} onNext={next} onReset={reset} /> : <button className="btn ghost" onClick={() => { setState(initialTcp()); setPayload("HELLO!"); setError(""); }}>Reset lab</button>}
  </div>;
}
