import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Link } from "../../app/router";
import { universityChapters } from "../../content/university";
import { summarizeChapterProgress } from "../../grading/university/review";
import { parseProgress, streak, type Progress } from "../../progress/store";
import { clearProgress, getProgress, importProgress, useProgress } from "../../progress/useProgress";
import {
  exportUniversityJson,
  importUniversityJson,
  setUniversityHighlightTerms,
  setUniversityReadingMode,
  setUniversitySpeechRate,
  useUniversityProgress,
  type UniversityReadingMode,
} from "../../progress/university";
import { preferenceWarning, setPreferences, usePreferences } from "../../preferences/store";
import { speakEnglish } from "./speech";
import "./university.css";

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; text: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.text}
        </button>
      ))}
    </div>
  );
}

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="uni-setting-row">
      <div className="uni-setting-copy">
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
      {children && <div className="uni-setting-control">{children}</div>}
    </div>
  );
}

export default function UniversitySettingsPage() {
  const progress = useProgress();
  const preferences = usePreferences();
  const { data: uniData, warning: uniWarning } = useUniversityProgress();

  const legacyInputRef = useRef<HTMLInputElement>(null);
  const uniInputRef = useRef<HTMLInputElement>(null);

  const [confirmingClear, setConfirmingClear] = useState(false);
  const [incomingLegacy, setIncomingLegacy] = useState<Progress | null>(null);
  const [legacyMsg, setLegacyMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [uniMsg, setUniMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const speechRate = uniData.speechRate ?? 1;
  const highlightTerms = uniData.highlightTerms ?? true;

  const completedChapters = universityChapters.filter(
    (ch) =>
      summarizeChapterProgress(uniData.chapterAttempts[ch.id], ch.questions.length).status ===
      "complete",
  ).length;
  const passedExercises = universityChapters.reduce(
    (sum, ch) =>
      sum + summarizeChapterProgress(uniData.chapterAttempts[ch.id], ch.questions.length).passed,
    0,
  );
  const totalExercises = universityChapters.reduce((sum, ch) => sum + ch.questions.length, 0);

  function exportLegacy() {
    const blob = new Blob([JSON.stringify(getProgress(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = `nico-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setLegacyMsg({ kind: "ok", text: "Practice simulator records exported." });
  }

  async function onPickLegacy(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setIncomingLegacy(null);
    if (!file) return;
    if (file.size > 1_000_000) {
      setLegacyMsg({ kind: "error", text: "File exceeds 1 MB limit." });
      return;
    }
    try {
      const parsed = parseProgress(await file.text());
      if (
        !parsed ||
        Object.values(parsed.lessons).some(
          (r) =>
            !Number.isInteger(r.quizTotal) ||
            !Number.isInteger(r.firstTryCorrect) ||
            r.quizTotal < 0 ||
            r.firstTryCorrect < 0 ||
            r.firstTryCorrect > r.quizTotal,
        )
      ) {
        setLegacyMsg({ kind: "error", text: "Invalid practice backup file." });
        return;
      }
      setIncomingLegacy(parsed);
      setLegacyMsg({ kind: "ok", text: "Backup validated. Confirm below to merge." });
    } catch {
      setLegacyMsg({ kind: "error", text: "Could not read backup JSON." });
    }
  }

  function confirmMergeLegacy() {
    if (!incomingLegacy) return;
    const before = getProgress();
    importProgress(incomingLegacy);
    const after = getProgress();
    setIncomingLegacy(null);
    setLegacyMsg({
      kind: "ok",
      text: `Merged ${Object.keys(after.lessons).length - Object.keys(before.lessons).length} new lessons.`,
    });
  }

  function exportUniversity() {
    const blob = new Blob([exportUniversityJson()], { type: "application/json" });
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = `nico-university-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setUniMsg({ kind: "ok", text: "DS & AI textbook, SRS review & exam backup exported." });
  }

  async function onPickUniversity(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 2_000_000) {
      setUniMsg({ kind: "error", text: "University backup exceeds 2 MB limit." });
      return;
    }
    const res = importUniversityJson(await file.text());
    setUniMsg({ kind: res.ok ? "ok" : "error", text: res.message });
  }

  return (
    <div className="a2-page uni-page" lang="en">
      <header className="page-head">
        <span className="eyebrow">PREFERENCES · ENGLISH READING · LOCAL BACKUPS</span>
        <h1>Settings</h1>
        <p>
          Configure reading display, English terminology scaffolding, pronunciation speed, and local backups. No account is required.
        </p>
      </header>

      {(preferenceWarning() || uniWarning) && (
        <p className="settings-message error" role="status">
          {uniWarning || "The browser could not save preferences persistently. Changes apply to this session."}
        </p>
      )}

      <div className="uni-settings-grid">
        <section className="a2-panel" aria-labelledby="uni-set-appearance">
          <div className="a2-section-heading">
            <div>
              <h2 id="uni-set-appearance">Appearance &amp; Reading Comfort</h2>
              <p>Optimize dark/light contrast, font size, and card density for long textbook study.</p>
            </div>
          </div>
          <div className="uni-settings-stack">
            <SettingRow
              title="Theme"
              description="Dark is default; choose Light for bright daytime paper reading."
            >
              <Segmented
                label="Theme"
                value={preferences.theme}
                onChange={(theme) => setPreferences({ theme })}
                options={[
                  { value: "dark", text: "Dark" },
                  { value: "light", text: "Light" },
                  { value: "system", text: "System" },
                ]}
              />
            </SettingRow>
            <SettingRow
              title="Text size"
              description="Scales prose, equations, and exercise typography across all pages."
            >
              <Segmented
                label="Text size"
                value={preferences.font}
                onChange={(font) => setPreferences({ font })}
                options={[
                  { value: "normal", text: "Standard" },
                  { value: "large", text: "Large" },
                ]}
              />
            </SettingRow>
            <SettingRow
              title="Spacing"
              description="Compact reduces outer card gaps while keeping ≥44px touch targets."
            >
              <Segmented
                label="Spacing"
                value={preferences.density}
                onChange={(density) => setPreferences({ density })}
                options={[
                  { value: "comfortable", text: "Comfortable" },
                  { value: "compact", text: "Compact" },
                ]}
              />
            </SettingRow>
            <SettingRow
              title="Motion"
              description="Disable transitions and smooth scrolling if sensitive to motion."
            >
              <Segmented
                label="Motion"
                value={preferences.motion}
                onChange={(motion) => setPreferences({ motion })}
                options={[
                  { value: "system", text: "Follow device" },
                  { value: "reduce", text: "Reduce" },
                ]}
              />
            </SettingRow>
            <div className="uni-appearance-preview">
              <span className="uni-badge core">Preview</span>
              <p style={{ margin: 0 }}>
                Orthogonal projections minimize squared residual distance: <code>‖y − Xw‖₂²</code>
              </p>
            </div>
          </div>
        </section>

        <section className="a2-panel" aria-labelledby="uni-set-english">
          <div className="a2-section-heading">
            <div>
              <h2 id="uni-set-english">English Immersion &amp; Dictionary</h2>
              <p>Keep textbooks in English while adjusting low-friction lookup and spoken audio.</p>
            </div>
          </div>
          <div className="uni-settings-stack">
            <SettingRow
              title="Default chapter reading mode"
              description="Bilingual adds a Chinese intuition guide above English lessons; English Only hides Chinese guides."
            >
              <Segmented<UniversityReadingMode>
                label="Default reading mode"
                value={uniData.readingMode}
                onChange={(mode) => setUniversityReadingMode(mode)}
                options={[
                  { value: "bilingual", text: "Bilingual" },
                  { value: "english", text: "English Only" },
                  { value: "chinese", text: "中文导读" },
                ]}
              />
            </SettingRow>
            <SettingRow
              title="Highlight key English terms in prose"
              description="Adds a subtle dotted underline to academic & DS terms inside chapters so one click shows Chinese + audio."
            >
              <label className="setting-check">
                <input
                  type="checkbox"
                  checked={highlightTerms}
                  onChange={(e) => setUniversityHighlightTerms(e.target.checked)}
                />
                Enable subtle term highlights
              </label>
            </SettingRow>
            <SettingRow
              title="Pronunciation speed (🔊)"
              description="Applies to Listen buttons in the Dictionary, selection toolbar, and chapter term popovers."
            >
              <div className="row" style={{ flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                <Segmented
                  label="Pronunciation speed"
                  value={speechRate < 0.95 ? "0.85" : "1"}
                  onChange={(val) => setUniversitySpeechRate(Number(val))}
                  options={[
                    { value: "0.85", text: "0.85× Clear" },
                    { value: "1", text: "1.0× Normal" },
                  ]}
                />
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => speakEnglish("heteroscedasticity and eigenvalue", speechRate)}
                >
                  🔊 Test audio
                </button>
              </div>
            </SettingRow>
            <SettingRow
              title="Offline Bilingual Dictionary"
              description="Browse all technical DS & AI terms plus high-frequency academic English vocabulary."
            >
              <Link to="/vocabulary" className="btn secondary">
                Open Dictionary ↗
              </Link>
            </SettingRow>
          </div>
        </section>

        <section className="a2-panel" aria-labelledby="uni-set-learning">
          <div className="a2-section-heading">
            <div>
              <h2 id="uni-set-learning">Navigation &amp; Practice</h2>
              <p>Control start route, home recommendations, and optional interactive catalog views.</p>
            </div>
          </div>
          <div className="uni-settings-stack">
            <SettingRow
              title="Start page on empty URL"
              description="Destination when visiting the root app without a specific route."
            >
              <select
                aria-label="Start page on empty URL"
                value={preferences.landing}
                onChange={(e) =>
                  setPreferences({ landing: e.target.value as typeof preferences.landing })
                }
              >
                <option value="/">Home</option>
                <option value="/courses">Courses Catalog</option>
                <option value="/paths">Learning Paths</option>
                <option value="/me">Profile</option>
              </select>
            </SettingRow>
            <SettingRow
              title="Home recommendation"
              description="Recommend resuming your most recent interactive practice lesson on Home."
            >
              <label className="setting-check">
                <input
                  type="checkbox"
                  checked={preferences.resumeHome}
                  onChange={(e) => setPreferences({ resumeHome: e.target.checked })}
                />
                Resume unfinished lesson on Home
              </label>
            </SettingRow>
            <SettingRow
              title="Planned topics in catalog"
              description="Display planned topics marked in the supplementary Academy2 catalog."
            >
              <label className="setting-check">
                <input
                  type="checkbox"
                  checked={preferences.showPlanned}
                  onChange={(e) => setPreferences({ showPlanned: e.target.checked })}
                />
                Show planned topics
              </label>
            </SettingRow>
            <SettingRow
              title="AI assistant links"
              description="Show AI tutor links when an external AI endpoint is configured."
            >
              <label className="setting-check">
                <input
                  type="checkbox"
                  checked={preferences.showAiLinks}
                  onChange={(e) => setPreferences({ showAiLinks: e.target.checked })}
                />
                Show AI shortcuts
              </label>
            </SettingRow>
          </div>
        </section>

        <section className="a2-panel" aria-labelledby="uni-set-data">
          <div className="a2-section-heading">
            <div>
              <h2 id="uni-set-data">Data, Backups &amp; Export</h2>
              <p>Your progress lives locally in this browser. Export JSON backups regularly before clearing browser data.</p>
            </div>
          </div>
          <div className="uni-settings-stack">
            <SettingRow
              title="DS &amp; AI Track progress"
              description={`${completedChapters}/${universityChapters.length} deep chapters complete · ${passedExercises}/${totalExercises} exercises passed · ${(uniData.examHistory ?? []).length} exams taken`}
            >
              <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
                <button type="button" className="btn secondary" onClick={exportUniversity}>
                  Export DS &amp; AI JSON
                </button>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => uniInputRef.current?.click()}
                >
                  Import DS &amp; AI JSON
                </button>
                <input
                  ref={uniInputRef}
                  type="file"
                  accept="application/json,.json"
                  hidden
                  onChange={onPickUniversity}
                  aria-label="Choose a DS & AI backup JSON file"
                />
              </div>
            </SettingRow>
            {uniMsg && (
              <p className={`settings-message ${uniMsg.kind}`} role="status">
                {uniMsg.text}
              </p>
            )}

            <SettingRow
              title="Interactive simulator progress"
              description={`${Object.keys(progress.lessons).length} simulators completed · ${streak(progress, new Date())}-day streak · ${progress.activeDays.length} active days`}
            >
              <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
                <button type="button" className="btn secondary" onClick={exportLegacy}>
                  Export Simulators
                </button>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => legacyInputRef.current?.click()}
                >
                  Import Simulators
                </button>
                <input
                  ref={legacyInputRef}
                  type="file"
                  accept="application/json,.json"
                  hidden
                  onChange={onPickLegacy}
                  aria-label="Choose a simulator backup file"
                />
              </div>
            </SettingRow>
            {incomingLegacy && (
              <div className="data-confirm">
                <p>
                  Backup has {Object.keys(incomingLegacy.lessons).length} completed lessons and{" "}
                  {incomingLegacy.activeDays.length} active days.
                </p>
                <div className="row">
                  <button type="button" className="btn" onClick={confirmMergeLegacy}>
                    Confirm merge
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setIncomingLegacy(null)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            {legacyMsg && (
              <p className={`settings-message ${legacyMsg.kind}`} role="status">
                {legacyMsg.text}
              </p>
            )}

            <SettingRow
              title="Complete Academy2 workspace backup"
              description="Export or restore flashcards, study library notes, and lab states together."
            >
              <Link to="/study?view=backup" className="btn ghost">
                Open full backup ↗
              </Link>
            </SettingRow>

            <SettingRow
              title="Reset simulator lesson records"
              description="Clears only interactive simulator records; DS & AI track progress stays safe unless separately reset."
            >
              {confirmingClear ? (
                <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
                  <button
                    type="button"
                    className="btn danger-button"
                    onClick={() => {
                      clearProgress();
                      setConfirmingClear(false);
                      setIncomingLegacy(null);
                      setLegacyMsg({ kind: "ok", text: "Simulator records cleared." });
                    }}
                  >
                    Confirm clear
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setConfirmingClear(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setConfirmingClear(true)}
                >
                  Clear simulator records
                </button>
              )}
            </SettingRow>
          </div>
        </section>
      </div>

      <p className="uni-meta">
        <a
          href="https://github.com/OsscarSon/Nico/blob/main/docs/DEPENDENCIES.md"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open-source dependencies and licenses ↗
        </a>
      </p>
    </div>
  );
}
