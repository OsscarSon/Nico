import { dnsRole, dnsText } from "./networkBasicsCopy";
import { certificateCaseName, translatedWebPage, webLabText } from "./webLabCopy";
import { useState } from "react";
import { initialJourney, journeyTasks, navigateJourney, stepJourneyDns, clearJourneyAnswers, tickJourney, commandJourneyTcp, stepJourneyTls, restartJourneyTls, sendJourneyHttp, processJourneyHttp, receiveJourneyHttp, renderJourney, gradeJourney, type JourneyState } from "../grading/journey";
import { connectedTcp } from "../grading/connection";
import type { CertificateCase } from "../grading/tls";
import { LabTasks, LabTrace, type LabProps, type LabGrade } from "./NetworkLabUI";
import { TcpWorkbench, TlsWorkbench, HttpEditor, HttpExchange, initialHttpForm } from "./WebLabControls";
export function JourneyLab({ mode, onSolved }: LabProps) {
  const [index, setIndex] = useState(0), [state, setState] = useState(() => initialJourney(mode === "challenge" ? "cache" : "free"));
  const [url, setUrl] = useState(state.url), [form, setForm] = useState(() => initialHttpForm()), [certificate, setCertificate] = useState<CertificateCase>("valid");
  const [grade, setGrade] = useState<LabGrade | null>(null), [done, setDone] = useState(false);
  const frozen = done || grade?.ok === true;
  const change = (fn: (s: JourneyState) => JourneyState) => { setState(fn); setGrade(null); };
  const reset = (i = index) => { const s = initialJourney(mode === "challenge" ? journeyTasks[i]!.id : "free"); setState(s); setUrl(s.url); setForm(initialHttpForm()); setCertificate("valid"); setGrade(null); };
  const next = () => { if (!grade?.ok) return; if (index + 1 === journeyTasks.length) { setDone(true); onSolved?.(); } else { const i = index + 1; setIndex(i); reset(i); } };
  const stages = [
    ["DNS", state.resolvedIp ?? (state.phase === "dns-error" ? "Name not found" : "No address yet"), state.phase === "dns"],
    ["TCP", `${state.tcp.client} / ${state.tcp.server}`, state.phase === "connect"],
    ["TLS", state.parsed?.scheme === "http" ? "HTTP uses no TLS" : state.http.tls.phase, state.phase === "tls"],
    ["HTTP request", state.http.request ? `${state.http.request.method} ${state.http.request.path}` : "Not sent", state.phase === "http" && state.http.stage === "ready"],
    ["Server response", state.http.response ? `${state.http.response.status} ${state.http.response.reason}` : state.http.stage === "processed" ? "Generated but not received" : "Not received yet", state.phase === "http" && state.http.stage !== "ready"],
    ["Page display", state.rendered ? `${state.rendered.status} ${state.rendered.kind}` : "Not displayed yet", state.phase === "display"],
  ] as const;
  const pendingDnsStep = state.resolution?.steps[state.dnsCursor];
  return <div className="net-lab web-lab journey-lab">
    {mode === "challenge" && <p className="net-mission">Scenario: {webLabText(journeyTasks[index]!.title)}</p>}
    <div className="net-fields"><label className="net-wide">URL to visit<input value={url} disabled={frozen} onChange={e => setUrl(e.target.value)} maxLength={240} /></label><button className="btn" disabled={frozen} onClick={() => { const s = navigateJourney(state, url); setState(s); if (!s.error && s.parsed) setForm(initialHttpForm(s.parsed.target, "GET", s.parsed.hostname)); setGrade(null); }}>Start visit</button><button className="btn secondary" disabled={frozen} onClick={() => change(tickJourney)}>Advance visit clock</button></div>
    <p>Simulation time t={state.clock} · Visit #{state.attempt} · External DNS queries: {state.externalQueries} · Cache hits: {state.evidence.cacheHits}</p>
    <ol className="web-stages" aria-label="Visit protocol states">{stages.map(([label, value, current]) => <li key={label} aria-current={current ? "step" : undefined}><strong>{label}</strong><small>{value}</small></li>)}</ol>
    <details open={state.phase === "idle" || state.phase === "dns" || state.phase === "dns-error"}>
      <summary>DNS: cache, queries, and destination</summary>
      <div className="net-node" aria-label="DNS answer cache">{Object.entries(state.cache.answers).length ? Object.entries(state.cache.answers).map(([name, ip]) => <p key={name}>{name} → {ip}<br /><small>Expires at t={state.expires[name] ?? "unknown"}. {(state.expires[name] ?? -1) > state.clock ? `${state.expires[name]! - state.clock} ticks remaining` : "Expired. The next visit will refresh it."}</small></p>) : <p>The answer cache is empty.</p>}<small>Cached zone referrals: {state.cache.zones.join(", ") || "None"}</small></div>
      <div className="row"><button className="btn secondary" disabled={frozen} onClick={() => change(clearJourneyAnswers)}>Clear DNS answer cache</button><button className="btn secondary" disabled={frozen || state.phase !== "dns"} onClick={() => change(stepJourneyDns)}>Process next DNS message</button></div>
      <p>{state.phase === "dns" && pendingDnsStep ? `Pending: ${dnsRole[pendingDnsStep.from]} → ${dnsRole[pendingDnsStep.to]} · ${dnsText(pendingDnsStep.question)}` : `Current address: ${state.resolvedIp ?? "None yet"}`}</p>
      <p className="muted">Each answer has a TTL of 5 simulation ticks. A cache hit does not extend it. The zone referrals from A13 do not expire in this model. Clearing the cache leaves the current connection alone. Start a new visit to use the fresh lookup.</p>
    </details>
    <details open={state.phase === "connect"}><summary>TCP: connection states and packet channel</summary><TcpWorkbench state={state.tcp} disabled={frozen || state.phase !== "connect"} onCommand={command => change(s => commandJourneyTcp(s, command))} /></details>
    <details open={state.phase === "tls"}><summary>TLS: identity, handshake, and protected application records</summary>
      <div className="net-fields"><label>Certificate scenario for this visit<select value={certificate} disabled={frozen || !connectedTcp(state.tcp) || state.parsed?.scheme !== "https"} onChange={e => setCertificate(e.target.value as CertificateCase)}>{Object.entries(certificateCaseName).map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label><button className="btn secondary" disabled={frozen || !connectedTcp(state.tcp) || state.parsed?.scheme !== "https"} onClick={() => change(s => restartJourneyTls(s, certificate))}>Restart this visit’s TLS session</button></div>
      <TlsWorkbench state={state.http.tls} transportReady={connectedTcp(state.tcp)} disabled={frozen || state.phase !== "tls"} onStep={a => change(s => stepJourneyTls(s, a))} />
    </details>
    <details open={state.phase === "http" || state.phase === "display"}><summary>HTTP: send, process, and receive</summary>
      <p className="muted">The URL determines the path. To change it, edit the URL above and start a new visit. The URL also sets the initial Host header, which you can edit with the other headers.</p>
      <HttpEditor value={form} fixedPath={state.parsed?.target ?? form.path} disabled={frozen || state.phase !== "http"} onChange={f => { setForm(f); setGrade(null); }} />
      <HttpExchange state={state.http} disabled={frozen || state.phase !== "http"} onSend={() => change(s => sendJourneyHttp(s, form.method, form.headers, form.method === "POST" ? form.body : ""))} onProcess={() => change(processJourneyHttp)} onReceive={() => change(receiveJourneyHttp)} />
      <button className="btn" disabled={frozen || state.phase !== "http" || state.http.stage !== "received"} onClick={() => change(renderJourney)}>Display page from response</button>
    </details>
    {state.rendered && <section className={`web-screen${state.rendered.kind === "error" ? " error" : ""}`} aria-label="Page preview from response" data-status={state.rendered.status}><strong>{state.rendered.kind === "document" ? "Page content" : state.rendered.kind === "error" ? "Server error page" : "API data"} · HTTP {state.rendered.status}</strong><p>{(state.http.response?.headers["content-type"]?.startsWith("text/html") && translatedWebPage(state.rendered.text)) || state.rendered.text}</p><small>The preview comes from the response body for this visit. It translates the fictional site’s known HTML text. This model extracts text without running JavaScript or using a full browser renderer.</small></section>}
    <p className="net-note" role="status">{webLabText(state.note)}</p><LabTrace english events={state.trace.map(webLabText)} />
    <p className="muted">This is a simulation of HTTP/1.1 over TCP and TLS. It omits HTTP/3, QUIC, CDNs, and real networks. The TCP handshake uses the A14 state machine. HTTP exchanges whole messages, and packet loss controls apply to the handshake. See A14 and A15 for data retransmission. TLS does not perform cryptography. The page preview uses the simulated response body.</p>
    {mode === "challenge" ? <LabTasks english index={index} total={journeyTasks.length} grade={grade && { ...grade, message: webLabText(grade.message) }} done={done} onCheck={() => setGrade(gradeJourney(state, journeyTasks[index]!.id))} onNext={next} onReset={() => reset()} /> : <button className="btn ghost" onClick={() => reset()}>Reset experiment</button>}
  </div>;
}
