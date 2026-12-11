import { useState } from "react";
import { hosts, connectedRoutes, routerMac, initialForward, startForward, forwardStep, forwardTasks, gradeForward, type HostId } from "../grading/forwarding";
import { networkLabText } from "./networkLabCopy";
import { LabTasks, LabTrace, type LabProps, type LabGrade } from "./NetworkLabUI";
export function ForwardingLab({ mode, onSolved }: LabProps) {
  const [state, setState] = useState(initialForward);
  const [src, setSrc] = useState<HostId>("A"), [dst, setDst] = useState<HostId>("B");
  const [hop, setHop] = useState<"auto" | "direct" | "gateway">("auto");
  const [index, setIndex] = useState(0), [grade, setGrade] = useState<LabGrade | null>(null), [done, setDone] = useState(false);
  const frozen = done || grade?.ok === true;
  const task = forwardTasks[index]!;
  const reset = () => { setState(initialForward()); setGrade(null); setSrc(task.src); setDst(task.dst); setHop("auto"); };
  const next = () => { if (!grade?.ok) return; if (index + 1 === forwardTasks.length) { setDone(true); onSolved?.(); } else { const t = forwardTasks[index + 1]!; setIndex(index + 1); setState(initialForward()); setGrade(null); setSrc(t.src); setDst(t.dst); setHop("auto"); } };
  return <div className="net-lab forwarding-lab">
    {mode === "challenge" && <p className="net-mission">Task: {networkLabText(task.title)}</p>}
    <div className="net-topology" aria-label="Topology: two LANs connected by a router">
      {([1, 0, 2] as const).map(lan => lan === 0 ? <section className="net-node" key="router"><strong>Router R</strong><small>LAN 1 ↔ LAN 2</small><span>Interface R1: 192.168.1.1</span><span>Interface R2: 192.168.2.1</span></section> : <section className="net-node" key={lan}><strong>LAN {lan} · Switch S{lan}</strong>{hosts.filter(h => h.lan === lan).map(h => <div key={h.id}><b>Host {h.id}</b><span>{h.ip}/24</span><small className="mono">{h.mac}</small></div>)}<small>Gateway MAC: {routerMac(lan)}</small></section>)}
    </div>
    <div className="net-fields"><label>Sender<select aria-label="Sender" value={src} disabled={frozen || !!state.queue.length} onChange={e => { setSrc(e.target.value as HostId); setGrade(null); }}>{hosts.map(h => <option key={h.id}>{h.id}</option>)}</select></label><label>Destination<select aria-label="Destination" value={dst} disabled={frozen || !!state.queue.length} onChange={e => { setDst(e.target.value as HostId); setGrade(null); }}>{hosts.map(h => <option key={h.id}>{h.id}</option>)}</select></label><label>First-hop strategy<select aria-label="First-hop strategy" value={hop} disabled={frozen || !!state.queue.length} onChange={e => { setHop(e.target.value as typeof hop); setGrade(null); }}><option value="auto">Choose by subnet</option><option value="direct">Use the destination MAC directly</option><option value="gateway">Send to the default gateway</option></select></label></div>
    <div className="row"><button className="btn secondary" disabled={frozen || !!state.queue.length || src === dst} onClick={() => { setState(s => startForward(s, src, dst, hop)); setGrade(null); }}>Start sending</button><button className="btn" disabled={frozen || !state.queue.length} onClick={() => { setState(forwardStep); setGrade(null); }}>Forward next hop</button>{mode === "free" && <button className="btn ghost" onClick={() => { setState(initialForward()); setGrade(null); }}>Reset and clear MAC tables</button>}</div>
    <p className="net-note" role="status">{networkLabText(state.note)}</p><p>Queued frame copies: {state.queue.length} · Delivered: {state.deliveries.map(d => `${d.src} → ${d.dst}`).join(", ") || "Not yet delivered"}</p>
    <div className="net-tables">{([1, 2] as const).map(lan => <table key={lan}><caption>S{lan}  MAC learning table</caption><thead><tr><th scope="col">Source MAC</th><th scope="col">Ingress port</th></tr></thead><tbody>{Object.entries(state.tables[lan]).length ? Object.entries(state.tables[lan]).map(([mac, port]) => <tr key={mac}><td className="mono">{mac}</td><td>{port}</td></tr>) : <tr><td colSpan={2}>No learned entries</td></tr>}</tbody></table>)}</div>
    <details className="net-trace"><summary>Connected routes on the router</summary><ul>{connectedRoutes.map(r => <li key={r.lan}>{r.network}/{r.prefix} → LAN {r.lan}</li>)}</ul></details>
    <LabTrace english events={state.trace} />
    <p className="muted">This model supplies known ARP mappings. Flooded unknown-unicast frames still have a unicast destination MAC. Routing uses only the two connected /24 networks. IP addresses stay the same while MAC addresses change at each router hop. NAT, VLANs, loops, and routing protocols are outside the model.</p>
    {mode === "challenge" && <LabTasks english index={index} total={forwardTasks.length} grade={grade} done={done} onCheck={() => setGrade(gradeForward(state, task))} onNext={next} onReset={reset} />}
  </div>;
}
