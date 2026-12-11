import { useState } from "react";
import { changeStudy, useStudy } from "../../../progress/study";
import { downloadText } from "../study/files";
import { Link } from "../../../app/router";
import { knowledgeLink } from "../../../content/academy2/knowledgeRegistry";

export function saveWorkspace(
  kind: "data" | "ml",
  title: string,
  payload: unknown,
) {
  const content = JSON.stringify(payload);
  if (content.length > 500_000)
    throw Error("This workspace exceeds the per-item backup limit. Export the data and report first.");
  const at = Date.now(),
    id = kind + "-" + crypto.randomUUID();
  const stored = changeStudy((source) => ({
    ...source,
    workspaces: {
      ...source.workspaces,
      [id]: { kind, title, at, payload: content, active: true },
    },
  }));
  if (!stored) throw Error("Browser storage is full or read-only. Download your report and data.");
}
export function saveReport(
  kind: "project" | "experiment",
  topic: string,
  title: string,
  markdown: string,
) {
  const at = Date.now(),
    id = kind === "project" ? "p3-project-" + topic : "p3-" + topic + "-" + at;
  const stored = changeStudy((source) => ({
    ...source,
    reports: {
      ...source.reports,
      [id]: {
        kind,
        topic,
        title,
        markdown: markdown.slice(0, 30_000),
        at,
        active: true,
      },
    },
  }));
  downloadText(id + ".md", markdown);
  return stored;
}
export function Workspaces({
  kind,
  save,
  restore,
  onRestore,
}: {
  kind: "data" | "ml";
  save: (label: string) => void;
  restore: (source: unknown) => void;
  onRestore?: () => void;
}) {
  const { data } = useStudy();
  const [title, setTitle] = useState(""),
    [selected, setSelected] = useState(""),
    [status, setStatus] = useState("");
  const entries = Object.entries(data.workspaces ?? {})
    .filter(([, entry]) => entry.kind === kind && entry.active)
    .sort((a, b) => b[1].at - a[1].at);
  return (
    <details className="a2-panel p3-workspaces">
      <summary>Save and restore workspace</summary>
      <label>
        Workspace name
        <input
          value={title}
          maxLength={120}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>
      <button
        className="btn secondary"
        type="button"
        disabled={!title.trim()}
        onClick={() => {
          try {
            save(title.trim());
            setStatus("Workspace saved to your learning backup.");
          } catch (e) {
            setStatus(e instanceof Error ? e.message : "Could not save the workspace.");
          }
        }}
      >
        Save workspace
      </button>
      {entries.length > 0 && (
        <>
          <label>
            Saved version
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="">Choose a version</option>
              {entries.map(([key, entry]) => (
                <option value={key} key={key}>
                  {entry.title} · {new Date(entry.at).toLocaleString()}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="btn secondary"
            disabled={!selected}
            onClick={() => {
              try {
                const entry = entries.find(([key]) => key === selected);
                if (!entry) throw Error("The saved workspace could not be found.");
                const snapshot: unknown = JSON.parse(entry[1].payload);
                restore(snapshot);
                onRestore?.();
                setStatus("Workspace restored.");
              } catch (e) {
                setStatus(e instanceof Error ? e.message : "Could not restore the workspace.");
              }
            }}
          >
            Restore workspace
          </button>
        </>
      )}
      {status && <p role="status">{status}</p>}
    </details>
  );
}
export function LabReturn({ topic }: { topic?: string }) {
  return topic ? <Link to={knowledgeLink(topic)}>← Return to lesson</Link> : null;
}
