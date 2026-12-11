import { useRef, useState } from "react";
import { initialPrivilege, permissionLabels, appLabels, purposeText, inspectPurpose, changeGrant, revokeApp, changeMeetingMode, selectNoteDraft, runApp, setAutoUpdate, installUpdate, setScreenLock, lockDevice, probeDevice, backupNotes, loseNotes, restoreNotes, gradePrivilege, publicNotes, type PrivilegeState, type AppId, type Permission, type PrivilegeTask } from "../grading/leastPrivilege";
import { LabTasks, LabTrace, type LabProps, type LabGrade } from "./NetworkLabUI";
import { securityLabText } from "./securityLabCopy";
import "../styles/security-labs.css";
const tasks: { id: PrivilegeTask; text: string; app: AppId }[] = [
  { id: "scanner", text: "Inspect the scanner requirements, remove excess permissions, and capture and save a receipt. The scanner still has to work with the remaining grants.", app: "scanner" },
  { id: "meeting", text: "Connect audio with minimum permissions, then switch to video. Inspect the new requirements, add only the necessary grant, and connect video. Keep the scanner’s minimum grants.", app: "meeting" },
  { id: "defense", text: "Reduce the notes app grants and verify it still works. Install the patch and check that locking the screen blocks access. Back up the current note offline, simulate a failure, restore the same version, and run the notes app again.", app: "notes" },
];
export function PrivilegeLab({ mode, onSolved }: LabProps) {
  const [s, setS] = useState(initialPrivilege), [id, setId] = useState<AppId>("scanner"), [index, setIndex] = useState(0), [grade, setGrade] = useState<LabGrade | null>(null), [done, setDone] = useState(false);
  const checkpoint = useRef(s), a = s.apps[id], frozen = done || grade?.ok === true;
  const change = (fn: (s: PrivilegeState) => PrivilegeState) => { setS(fn); setGrade(null); };
  const reset = () => { setS(mode === "challenge" ? checkpoint.current : initialPrivilege()); setGrade(null); };
  const next = () => { if (!grade?.ok) return; if (index === tasks.length - 1) { setDone(true); onSolved?.(); } else { checkpoint.current = s; setId(tasks[index + 1]!.app); setIndex(index + 1); setGrade(null); } };
  return <div className="net-lab security-lab privilege-lab" aria-label="Least privilege lab">
    {mode === "challenge" && <p className="net-mission">Task: {tasks[index]!.text}</p>}
    <p className="security-warning">The apps, files, and device are simulated in memory. The lab never requests your real camera, microphone, or file permissions or changes your operating system.</p>
    <fieldset className="security-controls" disabled={frozen}>
      <div className="net-fields"><label>Simulated app<select value={id} onChange={e => setId(e.target.value as AppId)}>{Object.entries(appLabels).map(([id, label]) => <option key={id} value={id}>{securityLabText(label)}</option>)}</select></label>{id === "meeting" && <label>Class mode<select value={s.meetingMode} onChange={e => change(s => changeMeetingMode(s, e.target.value as "audio" | "video"))}><option value="audio">Audio only</option><option value="video">Audio and video</option></select></label>}</div>
      <button className="btn secondary" onClick={() => change(s => inspectPurpose(s, id))}>Inspect app requirements</button>
      <p aria-label="Current app requirements">{a.inspectedPurpose === a.purpose ? securityLabText(purposeText(id, s.meetingMode)) : "Inspect the task requirements before granting permissions."}</p>
      <div className="security-checks" aria-label="App permissions">{(Object.keys(permissionLabels) as Permission[]).map(p => <label key={p}><input type="checkbox" checked={a.grants.includes(p)} onChange={e => change(s => changeGrant(s, id, p, e.target.checked))} />{securityLabText(permissionLabels[p])}</label>)}</div>
      <div className="row"><button className="btn ghost" onClick={() => change(s => revokeApp(s, id))}>Revoke all app permissions</button><button className="btn" onClick={() => change(s => runApp(s, id))}>Run the app</button></div>
      <section className="security-record" aria-label="Current app test result"><h4>{securityLabText(appLabels[id])} · Permission revision v{a.revision}</h4><p>{a.proof ? `${securityLabText(a.proof.output)}. ${a.proof.minimal ? "The current grants are minimal" : "The app has excess permissions"}` : "No successful run for these grants and this task"}</p></section>
      {id === "notes" && <div className="net-fields"><label>Public note to save<select value={s.noteDraft} onChange={e => change(s => selectNoteDraft(s, e.target.value))}>{publicNotes.map(text => <option key={text} value={text}>{securityLabText(text)}</option>)}</select></label></div>}
      {(mode === "free" || index === 2) && <section className="security-defense" aria-label="Combined device defenses"><h4>Verify that device protections work</h4>
        <div className="security-checks"><label><input type="checkbox" checked={s.autoUpdate} onChange={e => change(s => setAutoUpdate(s, e.target.checked))} />Keep automatic updates on</label><label><input type="checkbox" checked={s.lockEnabled} onChange={e => change(s => setScreenLock(s, e.target.checked))} />Enable screen lock</label></div>
        <div className="row"><button className="btn secondary" onClick={() => change(installUpdate)}>Install demo patch v2</button><button className="btn secondary" onClick={() => change(s => lockDevice(s, true))}>Lock the simulated device</button><button className="btn secondary" onClick={() => change(probeDevice)}>Test an unauthorized read</button><button className="btn secondary" onClick={() => change(s => lockDevice(s, false))}>Unlock as owner</button></div>
        <p aria-label="Device protection status">Installed v{s.installed} · {s.locked ? "Locked" : "Unlocked"} · {s.blockedProbe === s.lockRevision ? "The current screen lock blocked the read" : "No blocked read demonstrated under the current policy"}</p>
        <h4>Back up and restore the note</h4><p aria-label="Current note contents">Current note: {s.notes === null ? "Lost. Restore from an existing copy." : securityLabText(s.notes)}</p><p aria-label="Backup contents">Backup: {s.backup ? `${s.backup.location === "offline" ? "Separate offline location" : "Same storage area"} · ${securityLabText(s.backup.data)}` : "No backup available"}</p>
        <div className="row"><button className="btn secondary" onClick={() => change(s => backupNotes(s, "same-device"))}>Copy to the same storage area</button><button className="btn secondary" onClick={() => change(s => backupNotes(s, "offline"))}>Copy to a separate offline location</button><button className="btn secondary" onClick={() => change(loseNotes)}>Simulate note storage failure</button><button className="btn secondary" onClick={() => change(restoreNotes)}>Restore from backup</button></div>
        <p aria-label="Restore result">{s.restored === null ? "No restore performed" : s.restored === s.lossTarget && s.notes === s.lossTarget ? "Restored contents match the pre-failure version. Run the notes app again." : "Restored contents differ from the pre-failure version."}</p>
      </section>}
    </fieldset>
    <p className="net-note" role="status">{securityLabText(s.note)}</p><p className="muted">This in-memory model checks capabilities for each task. The app descriptions are trusted fixtures. For real apps, also evaluate their source, updates, and purpose. The lock test covers screen access, and failure affects only the note storage area. The offline copy preserves the selected sample text. Backups, patches, and authentication remain simulated.</p><LabTrace english events={s.trace.map(securityLabText)} />
    {mode === "challenge" ? <LabTasks english englishFeedback index={index} total={tasks.length} grade={grade && { ...grade, message: securityLabText(grade.message) }} done={done} onCheck={() => setGrade(gradePrivilege(s, tasks[index]!.id))} onNext={next} onReset={reset} /> : <button className="btn ghost" onClick={reset}>Reset experiment</button>}
  </div>;
}
