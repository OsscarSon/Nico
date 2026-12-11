import { useEffect, useRef, useState } from "react";
import { Feedback } from "../components/ui";
import { DEMO_PASSWORDS, DEMO_SALTS, accountLabels, initialPasswordLab, chooseDemo, enrollDemo, verifyDemo, setManager, storeDemoInVault, setDemoMfa, setRecoveryPlace, presentDemoFactor, gradePassword, type PasswordLabState, type AccountId, type DemoPasswordId, type DemoSaltId, type RecoveryPlace, type PasswordTask } from "../grading/password";
import { LabTasks, LabTrace, type LabProps, type LabGrade } from "./NetworkLabUI";
import { securityLabText } from "./securityLabCopy";
import "../styles/security-labs.css";
const tasks: { id: PasswordTask; text: string }[] = [
  { id: "salt", text: "Enroll both accounts using the same public sample and different salts. Test a wrong candidate and a matching candidate on either account, then compare the derived records." },
  { id: "unique", text: "Keep the salts different. Re-enroll the accounts with different public samples representing manager-generated passwords. Enable the demo vault and save each account's current version. You can build on your previous work." },
  { id: "mfa", text: "Register demo MFA for both accounts and keep recovery material separately offline. On either account, verify its password, demonstrate that the unrecognized key is rejected, then sign in with the registered key." },
];
const authLabels = { none: "Not yet verified", rejected: "Password mismatch", "factor-needed": "Password matches. Waiting for the second factor", "signed-in": "Signed in" };
export function PasswordLab({ mode, onSolved }: LabProps) {
  const [s, setS] = useState(initialPasswordLab), [account, setAccount] = useState<AccountId>("mail"), [candidate, setCandidate] = useState<DemoPasswordId>("reused");
  const [index, setIndex] = useState(0), [grade, setGrade] = useState<LabGrade | null>(null), [done, setDone] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const checkpoint = useRef(s), operation = useRef(0);
  useEffect(() => () => { operation.current++; }, []);
  const frozen = done || grade?.ok === true, a = s.accounts[account];
  const change = (fn: (s: PasswordLabState) => PasswordLabState) => { setS(fn); setGrade(null); setError(""); };
  const calculate = async (fn: (s: PasswordLabState) => Promise<PasswordLabState>) => {
    if (busy || frozen) return; const token = ++operation.current; setBusy(true); setError(""); setGrade(null);
    try { const next = await fn(s); if (operation.current === token) setS(next); }
    catch (e) { if (operation.current === token) setError((e as Error).message); }
    finally { if (operation.current === token) setBusy(false); }
  };
  const reset = () => { operation.current++; setBusy(false); setS(mode === "challenge" ? checkpoint.current : initialPasswordLab()); setGrade(null); setError(""); };
  const next = () => { if (!grade?.ok) return; if (index === tasks.length - 1) { setDone(true); onSolved?.(); } else { checkpoint.current = s; setIndex(index + 1); setGrade(null); } };
  return <div className="net-lab security-lab password-lab" aria-label="Password safety lab">
    {mode === "challenge" && <p className="net-mission">Task: {tasks[index]!.text}</p>}
    <p className="security-warning">Public samples only. Derivation runs on your device without network requests. Keep these samples and your real passwords separate.</p>
    <fieldset className="security-controls" disabled={busy || frozen}>
      <div className="net-fields"><label>Demo account<select value={account} onChange={e => setAccount(e.target.value as AccountId)}>{Object.entries(accountLabels).map(([id, label]) => <option key={id} value={id}>{securityLabText(label)}</option>)}</select></label><label>Public sample to enroll<select value={a.draft} onChange={e => change(s => chooseDemo(s, account, e.target.value as DemoPasswordId, a.salt))}>{Object.entries(DEMO_PASSWORDS).map(([id, v]) => <option key={id} value={id}>{securityLabText(v.label)}</option>)}</select></label><label>Demo salt<select value={a.salt} onChange={e => change(s => chooseDemo(s, account, a.draft, e.target.value as DemoSaltId))}><option value="A">A · {DEMO_SALTS.A}</option><option value="B">B · {DEMO_SALTS.B}</option></select></label></div>
      <p>Public sample value: <code>{DEMO_PASSWORDS[a.draft].value}</code>. Changing the selection leaves the enrolled record as it was.</p>
      <button className="btn" onClick={() => void calculate(s => enrollDemo(s, account))}>Derive and enroll the current sample</button>
      <section className="security-record" aria-label="Derived verifier record"><h4>{securityLabText(accountLabels[account])} · Record v{a.version}</h4>{a.verifier ? <dl><dt>Algorithm / cost</dt><dd>{a.verifier.algorithm} · {a.verifier.iterations} iterations</dd><dt>Public salt</dt><dd><code>{a.verifier.salt}</code></dd><dt>Derived result (256 bits)</dt><dd><code>{a.verifier.digest}</code></dd></dl> : <p>No verifier yet. Derive and enroll the sample first.</p>}</section>
      <div className="net-fields"><label>Public login candidate<select value={candidate} onChange={e => setCandidate(e.target.value as DemoPasswordId)}>{Object.entries(DEMO_PASSWORDS).map(([id, v]) => <option key={id} value={id}>{securityLabText(v.label)}</option>)}</select></label><button className="btn secondary" onClick={() => void calculate(s => verifyDemo(s, account, candidate))}>Re-derive and verify candidate</button></div>
      <p aria-label="Demo sign-in status">{authLabels[a.auth.stage]}{a.auth.factorPassed ? " · Second factor verified" : ""}</p>
      <div className="security-checks"><label><input type="checkbox" checked={s.manager} onChange={e => change(s => setManager(s, e.target.checked))} />Enable the demo vault</label><label><input type="checkbox" checked={a.mfa} onChange={e => change(s => setDemoMfa(s, account, e.target.checked))} />Register demo MFA for this account</label></div>
      <button className="btn secondary" onClick={() => change(s => storeDemoInVault(s, account))}>Save current record to demo vault</button><p>Vault entry for this account: {a.vaultVersion === a.version && a.verifier ? `Saved v${a.version}` : "Current version has yet to be saved"}</p>
      <div className="net-fields"><label>Recovery material location<select value={a.recovery} onChange={e => change(s => setRecoveryPlace(s, account, e.target.value as RecoveryPlace))}><option value="none">No recovery location</option><option value="same-device">Same device</option><option value="offline">Separate offline location</option></select></label></div>
      <div className="row"><button className="btn secondary" onClick={() => change(s => presentDemoFactor(s, account, "stranger"))}>Present an unrecognized demo key</button><button className="btn secondary" onClick={() => change(s => presentDemoFactor(s, account, "registered"))}>Present the registered demo key</button></div>
    </fieldset>
    <p className="net-note" role="status">{busy ? "Deriving with PBKDF2…" : securityLabText(s.note)}</p>{error && <Feedback english ok={false}>{securityLabText(error)}</Feedback>}
    <p className="muted">This lab runs PBKDF2-HMAC-SHA-256 with a fixed cost of 600,000 iterations. Production systems should choose and benchmark an appropriate algorithm and cost, for example Argon2id where suitable. Fixed salts let you repeat the experiment. In production, generate a secure random salt for each record. The demo vault only holds references to public samples. The key and recovery settings represent simulated states.</p>
    <LabTrace english events={s.trace.map(securityLabText)} />
    <fieldset className="security-controls" disabled={busy}>{mode === "challenge" ? <LabTasks english englishFeedback index={index} total={tasks.length} grade={grade && { ...grade, message: securityLabText(grade.message) }} done={done} onCheck={() => setGrade(gradePassword(s, tasks[index]!.id))} onNext={next} onReset={reset} /> : <button className="btn ghost" onClick={reset}>Reset experiment</button>}</fieldset>
  </div>;
}
