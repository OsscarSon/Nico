import { useState } from "react";
import { initialPhishing, messageCases, evidenceLabels, decisionLabels, inspectEvidence, verifyContact, decidePhishing, gradePhishing, type CaseId, type EvidenceKind, type Decision, type PhishingState } from "../grading/phishing";
import { LabTasks, LabTrace, type LabProps, type LabGrade } from "./NetworkLabUI";
import { securityLabText, securityDecisionLabels, securityEvidenceLabels } from "./securityLabCopy";
import "../styles/security-labs.css";
const tasks: { id: CaseId; text: string }[] = [{ id: "aid", text: "Financial aid notice. Inspect all four kinds of evidence and check the notice using the existing directory. Then record your decision." }, { id: "urgent", text: "Urgent maintenance. Use the case evidence to distinguish a legitimate notice from a scam. Urgency alone is insufficient." }, { id: "partner", text: "New reimbursement process. The message passes domain authentication and makes no threat. Check whether the new process has independent authorization before submitting any information." }];
export function PhishingLab({ mode, onSolved }: LabProps) {
  const [s, setS] = useState(initialPhishing), [index, setIndex] = useState(0), [grade, setGrade] = useState<LabGrade | null>(null), [done, setDone] = useState(false);
  const c = messageCases[s.caseId], frozen = done || (mode === "challenge" && grade?.ok === true);
  const change = (fn: (s: PhishingState) => PhishingState) => { setS(fn); setGrade(null); };
  const reset = () => { setS(initialPhishing(mode === "challenge" ? tasks[index]!.id : s.caseId)); setGrade(null); };
  const next = () => { if (!grade?.ok) return; if (index === tasks.length - 1) { setDone(true); onSolved?.(); } else { setS(initialPhishing(tasks[index + 1]!.id)); setIndex(index + 1); setGrade(null); } };
  return <div className="net-lab security-lab phishing-lab" aria-label="Phishing verification lab">
    {mode === "challenge" && <p className="net-mission">Task: {tasks[index]!.text}</p>}
    <p className="security-warning">Fictional inbox. All identities and .example addresses are for this demo. Link text is read-only.</p>
    <fieldset className="security-controls" disabled={frozen}>
      {mode === "free" && <div className="net-fields"><label>Fictional message<select value={s.caseId} onChange={e => { setS(initialPhishing(e.target.value as CaseId)); setGrade(null); }}>{Object.values(messageCases).map(c => <option key={c.id} value={c.id}>{securityLabText(c.subject)}</option>)}</select></label></div>}
      <section className="security-record" aria-label="Fictional message body"><h4>{securityLabText(c.subject)}</h4><p>{securityLabText(c.body)}</p><p>Displayed link text: <code>{c.visibleLink}</code></p></section>
      <h4>Inspect the evidence before deciding</h4><div className="row">{(Object.keys(evidenceLabels) as EvidenceKind[]).map(k => <button key={k} className="btn secondary" aria-pressed={s.inspected[k] !== undefined} onClick={() => change(s => inspectEvidence(s, k))}>Inspect {securityEvidenceLabels[k]}</button>)}</div>
      <dl className="security-evidence" aria-label="Inspected message evidence">{(Object.keys(evidenceLabels) as EvidenceKind[]).map(k => <div key={k}><dt>{securityEvidenceLabels[k]}</dt><dd>{s.inspected[k] === undefined ? "Not yet inspected" : securityLabText(s.inspected[k])}</dd></div>)}</dl>
      <h4>Choose a verification channel</h4><div className="row"><button className="btn secondary" onClick={() => change(s => verifyContact(s, "message"))}>Ask the contact listed in the email</button><button className="btn" onClick={() => change(s => verifyContact(s, "directory"))}>Verify using the existing directory</button></div>
      <p aria-label="Verification result">{s.verification ? securityLabText(s.verification.result) : "No verification yet"}</p>
      <h4>Submit your risk decision</h4><div className="row">{(Object.keys(decisionLabels) as Decision[]).map(d => <button key={d} className="btn secondary" onClick={() => change(s => decidePhishing(s, d))}>{securityDecisionLabels[d]}</button>)}</div>
      <p aria-label="Risk decision record">{s.decision ? `Submitted: ${securityDecisionLabels[s.decision.choice]}. Evidence reviewed at the time: ${Object.keys(s.decision.evidence).length}/4 categories. Verification: ${s.decision.verification?.channel === "directory" ? "Existing directory" : "No independent channel"}` : "No decision submitted"}</p>
    </fieldset>
    <p className="net-note" role="status">{securityLabText(s.note)}</p><p className="muted">The model displays preset SPF, DKIM, and DMARC results. A pass confirms something about domain authentication, while forwarding can affect the checks. Assess the request itself and use the known directory to verify it independently. The activity never transmits passwords, verification codes, money, or personal information.</p>
    <LabTrace english events={s.trace.map(securityLabText)} />
    {mode === "challenge" ? <LabTasks english englishFeedback index={index} total={tasks.length} grade={grade && { ...grade, message: securityLabText(grade.message) }} done={done} onCheck={() => setGrade(gradePhishing(s, tasks[index]!.id))} onNext={next} onReset={reset} /> : <><button className="btn secondary" onClick={() => setGrade(gradePhishing(s, s.caseId))}>Evaluate this decision</button>{grade && <p className="net-note" role="status">{securityLabText(grade.message)}</p>}<button className="btn ghost" onClick={reset}>Reset experiment</button></>}
  </div>;
}
