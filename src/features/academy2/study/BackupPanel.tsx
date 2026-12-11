import { useRef, useState } from "react";
import {
  applyBackup,
  mergeBackup,
  readBackup,
  ACADEMY_PATH_KEY,
  type Backup,
} from "../../../progress/backup";
import { getProgress, importProgress } from "../../../progress/useProgress";
import { getKnowledge } from "../../../progress/knowledge";
import { getStudy } from "../../../progress/study";
import { getPreferences } from "../../../preferences/store";
import { getPersonalPath } from "../../../content/academy2/paths";
import { downloadText } from "./files";

function current(): Backup {
  return {
    format: "nico-academy-backup",
    version: 1,
    legacy: getProgress(),
    knowledge: getKnowledge(),
    library: getStudy(),
    preferences: getPreferences(),
    professionalPath: getPersonalPath(localStorage.getItem(ACADEMY_PATH_KEY) ?? "")?.id ?? "",
  };
}
export default function BackupPanel() {
  const ref = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<ReturnType<typeof readBackup>>(null);
  const [message, setMessage] = useState("");
  const [settings, setSettings] = useState(true);
  async function select(file: File | undefined) {
    setPending(null);
    if (!file) return;
    try {
      const parsed = file.size > 4_000_000 ? null : readBackup(await file.text());
      setPending(parsed);
      setMessage(
        parsed ? "Backup verified. Confirm to restore it." : "This backup could not be verified. Choose a valid Nico JSON file.",
      );
    } catch {
      setMessage("Could not read the file.");
    }
  }
  function restore() {
    if (!pending) return;
    try {
      if ("format" in pending) {
        applyBackup(localStorage, mergeBackup(current(), pending, settings));
        try {
          sessionStorage.setItem("nico-imported", "Learning backup merged successfully.");
        } catch {
          /* persisted restore does not depend on the one-time message */
        }
        window.location.reload();
      } else {
        importProgress(pending);
        setPending(null);
        setMessage("Original lesson records merged successfully.");
      }
    } catch (issue) {
      setMessage(issue instanceof Error ? issue.message : "Could not restore the backup.");
    }
  }
  return (
    <section className="a2-panel">
      <h2>Complete learning backup</h2>
      <p>
        The backup includes original lessons, topic and practice progress, notes, bookmarks, reports, reading positions, settings, and your professional path. Transfer the file to your other device to restore it there.
      </p>
      <div className="row">
        <button
          className="btn secondary"
          onClick={() => {
            try {
              downloadText(
                "nico-academy-complete.json",
                JSON.stringify(current(), null, 2),
                "application/json",
              );
              setMessage("Complete backup exported.");
            } catch {
              setMessage("This browser could not read the complete backup.");
            }
          }}
        >
          Export complete backup
        </button>
        <button className="btn secondary" onClick={() => ref.current?.click()}>
          Choose backup file
        </button>
        <input
          ref={ref}
          aria-label="Complete backup JSON file"
          type="file"
          hidden
          accept=".json,application/json"
          onChange={(event) => {
            void select(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>
      {message && <p role="status">{message}</p>}
      {pending && (
        <div>
          {"format" in pending && (
            <label>
              <input
                type="checkbox"
                checked={settings}
                onChange={(event) => setSettings(event.target.checked)}
              />{" "}
              Also restore settings and the professional path from this file
            </label>
          )}
          <div className="row">
            <button className="btn" onClick={restore}>
              Confirm backup restore
            </button>
            <button
              className="btn ghost"
              onClick={() => {
                setPending(null);
                setMessage("Canceled.");
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
