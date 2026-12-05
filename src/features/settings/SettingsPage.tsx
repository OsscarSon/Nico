import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Link } from "../../app/router";
import { clearProgress, getProgress, importProgress, useProgress } from "../../progress/useProgress";
import { parseProgress, streak, type Progress } from "../../progress/store";
import { preferenceWarning, setPreferences, usePreferences } from "../../preferences/store";

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; text: string }[]; onChange: (v: T) => void }) {
  return <div className="segmented" role="group" aria-label={label}>{options.map(o => <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>{o.text}</button>)}</div>;
}
function Setting({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <div className="setting-row"><div className="setting-text"><strong>{title}</strong><p>{description}</p></div>{children}</div>;
}
export function SettingsPage() {
  const progress = useProgress(), preferences = usePreferences(), fileRef = useRef<HTMLInputElement>(null);
  const [confirming, setConfirming] = useState(false), [incoming, setIncoming] = useState<Progress | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const announce = (text: string, kind: "ok" | "error" = "ok") => setMessage({ kind, text });
  const exportData = () => {
    const blob = new Blob([JSON.stringify(getProgress(), null, 2)], { type: "application/json" }), a = document.createElement("a");
    const url = URL.createObjectURL(blob); a.href = url; a.download = `nico-progress-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
    announce("Learning records exported. Keep a copy somewhere safe. Profile and appearance settings are stored separately.");
  };
  const onPick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = ""; setIncoming(null); if (!file) return;
    if (file.size > 1_000_000) { announce("This file is too large for a Nico progress backup.", "error"); return; }
    try {
      const parsed = parseProgress(await file.text());
      if (!parsed || Object.values(parsed.lessons).some(r => !Number.isInteger(r.quizTotal) || !Number.isInteger(r.firstTryCorrect) || r.quizTotal < 0 || r.firstTryCorrect < 0 || r.firstTryCorrect > r.quizTotal)) { announce("Import failed. Choose a valid Nico progress backup with a supported version. Your existing records are intact.", "error"); return; }
      setIncoming(parsed); announce("The backup is valid. Confirm to merge it with your current records.");
    } catch { announce("The backup could not be read. Choose another file. Your existing records are intact.", "error"); }
  };
  const merge = () => { if (!incoming) return; const before = getProgress(); importProgress(incoming); const after = getProgress(); setIncoming(null); announce(`Import merged ${Object.keys(after.lessons).length - Object.keys(before.lessons).length} new completed lessons and ${after.activeDays.length - before.activeDays.length} new learning days. Each earliest completion was retained.`); };
  return <>
    <header className="page-head" lang="en"><span className="eyebrow">Your learning space</span><h1>Settings</h1><p>Preferences and learning records are stored in this browser. You can use Nico without an account.</p></header>
    {preferenceWarning() && <p className="settings-message error" role="status">The browser could not save your preferences. Changes apply for this visit. Your learning records are intact.</p>}
    <div className="settings-grid" lang="en">
      <section className="panel settings-list" aria-labelledby="appearance-title"><h2 id="appearance-title">Appearance</h2>
        <Setting title="Theme" description="Nico opens in Dark by default. System follows your device's appearance."><Segmented label="Theme" value={preferences.theme} onChange={theme => setPreferences({ theme })} options={[{ value: "dark", text: "Dark" }, { value: "light", text: "Light" }, { value: "system", text: "System" }]} /></Setting>
        <Setting title="Text size" description="Adjust the text size across the interface and lessons."><Segmented label="Text size" value={preferences.font} onChange={font => setPreferences({ font })} options={[{ value: "normal", text: "Standard" }, { value: "large", text: "Large" }]} /></Setting>
        <Setting title="Spacing" description="Compact reduces the space between cards and list items. Touch targets remain at least 44 pixels high."><Segmented label="Spacing" value={preferences.density} onChange={density => setPreferences({ density })} options={[{ value: "comfortable", text: "Comfortable" }, { value: "compact", text: "Compact" }]} /></Setting>
        <Setting title="Motion" description="Reduce motion disables transitions, pulses, and smooth scrolling. By default Nico follows your device."><Segmented label="Motion" value={preferences.motion} onChange={motion => setPreferences({ motion })} options={[{ value: "system", text: "Follow device" }, { value: "reduce", text: "Reduce motion" }]} /></Setting>
        <div className="appearance-preview"><span className="pill available">Appearance preview</span><p>Read about a concept, then try it yourself.</p><code>01001110 · Nico</code></div>
      </section>
      <section className="panel settings-list" aria-labelledby="learning-title"><h2 id="learning-title">Learning</h2>
        <Setting title="Landing page" description="Choose where Nico opens on a new visit without a page in the address. Existing links still lead to their original destinations."><label className="sr-only" htmlFor="landing">Landing page</label><select id="landing" value={preferences.landing} onChange={e => setPreferences({ landing: e.target.value as typeof preferences.landing })}><option value="/">Home</option><option value="/paths">Paths</option><option value="/courses">Courses</option><option value="/me">Profile</option></select></Setting>
        <Setting title="Course listings" description="Show planned lessons in the catalog and learning paths. This preference keeps those lessons marked as planned."><label className="setting-check"><input type="checkbox" checked={preferences.showPlanned} onChange={e => setPreferences({ showPlanned: e.target.checked })} />Show planned courses</label></Setting>
        <Setting title="Home recommendation" description="When enabled, Home recommends your last unfinished lesson first. Otherwise it recommends the next lesson. You can still resume a lesson by opening it directly."><label className="setting-check"><input type="checkbox" checked={preferences.resumeHome} onChange={e => setPreferences({ resumeHome: e.target.checked })} />Recommend resuming the last lesson on Home</label></Setting>
        <p className="muted">Choose your preferred path in Profile to influence the next lesson recommendation.</p>
      </section>
      <section className="panel settings-list" aria-labelledby="ai-title"><h2 id="ai-title">AI services</h2>
        <Setting title="Shortcuts" description="Choose whether to show AI shortcuts in labs and lessons. Direct links remain available."><label className="setting-check"><input type="checkbox" checked={preferences.showAiLinks} onChange={e => setPreferences({ showAiLinks: e.target.checked })} />Show AI shortcuts</label></Setting>
        <Link to="/lab" className="btn secondary">Open labs</Link>
      </section>
      <section className="panel settings-list" aria-labelledby="data-title"><h2 id="data-title">Data and privacy</h2>
        <Setting title="Learning records" description={`${Object.keys(progress.lessons).length} completed lessons · ${streak(progress, new Date())}-day streak · ${progress.activeDays.length} learning days`} />
        <Setting title="Backup and restore" description="Import adds records from a v1 progress backup and keeps each lesson's earliest completion. The file is checked on this device before you confirm."><div className="row"><button className="btn secondary" onClick={exportData}>Export</button><button className="btn secondary" onClick={() => fileRef.current?.click()}>Import</button><input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onPick} aria-label="Choose a progress backup file" /></div></Setting>
        {incoming && <div className="data-confirm"><p>This backup contains {Object.keys(incoming.lessons).length} completed lessons and {incoming.activeDays.length} learning days. Confirm to merge.</p><div className="row"><button className="btn" onClick={merge}>Confirm import and merge</button><button className="btn ghost" onClick={() => { setIncoming(null); announce("Import canceled. Your existing records are intact."); }}>Cancel import</button></div></div>}
        <Setting title="Clear learning records" description="This permanently deletes lesson progress, learning days, and the badges they earned in this browser. Export a backup first. Your profile and preferences stay on this device.">{confirming ? <div className="row"><button className="btn danger-button" onClick={() => { clearProgress(); setConfirming(false); setIncoming(null); announce("Learning records cleared. Your profile and preferences are intact."); }}>Permanently clear records</button><button className="btn ghost" onClick={() => setConfirming(false)}>Cancel</button></div> : <button className="btn ghost" onClick={() => setConfirming(true)}>Clear learning records</button>}</Setting>
        {message && <p className={`settings-message ${message.kind}`} role="status">{message.text}</p>}
      </section>
    </div>
    <p className="settings-license" lang="en"><a href="https://github.com/OsscarSon/Nico/blob/main/docs/DEPENDENCIES.md" target="_blank" rel="noopener noreferrer">Open-source dependencies and licenses ↗</a></p>
  </>;
}
