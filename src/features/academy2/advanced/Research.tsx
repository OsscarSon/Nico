import { useState } from "react";
import { Link } from "../../../app/router";
import { saveReport } from "../data/workspaces";

type Entry = { label: string; url: string };
const permitted = (url: string) => {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
};
export default function Research() {
  const [title, setTitle] = useState(""),
    [question, setQuestion] = useState(""),
    [procedure, setProcedure] = useState(""),
    [findings, setFindings] = useState("");
  const [label, setLabel] = useState(""),
    [url, setUrl] = useState(""),
    [entries, setEntries] = useState<Entry[]>([]),
    [notice, setNotice] = useState("");
  const canExport =
    title.trim() &&
    question.trim() &&
    procedure.trim() &&
    findings.trim() &&
    entries.length;
  return (
    <section className="a2-panel p3-card p3-lab">
      <h2>Replication record</h2>
      <p>
        Record the original question, conditions for replication, and observations. Cite at least one source and distinguish its claims from your findings.
      </p>
      <ul className="a2-link-list">
        <li><Link to="/lab/research?advanced=research-permutation">Run a randomization test and save the results ↗</Link></li>
        <li><Link to="/projects/advanced-security">Replicate two of Dijkstra’s algorithms ↗</Link></li>
      </ul>
      <label>
        Study title
        <input
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>
      <label>
        Research question and claim to test
        <textarea
          maxLength={1500}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
      </label>
      <label>
        Data version, environment, seed, and procedure
        <textarea
          maxLength={4000}
          value={procedure}
          onChange={(e) => setProcedure(e.target.value)}
        />
      </label>
      <label>
        Observed results, discrepancies, and limitations
        <textarea
          maxLength={4000}
          value={findings}
          onChange={(e) => setFindings(e.target.value)}
        />
      </label>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (
            !label.trim() ||
            !permitted(url.trim()) ||
            entries.some((x) => x.url === url.trim())
          )
            return;
          setEntries([...entries, { label: label.trim(), url: url.trim() }]);
          setLabel("");
          setUrl("");
        }}
      >
        <label>
          Source title
          <input
            maxLength={180}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </label>
        <label>
          Source HTTPS URL
          <input
            type="url"
            maxLength={500}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </label>
        <button
          type="submit"
          className="btn secondary"
          disabled={
            !label.trim() || !permitted(url.trim()) || entries.length >= 20
          }
        >
          Add reference
        </button>
      </form>
      {entries.length > 0 && (
        <ol>
          {entries.map((c) => (
            <li key={c.url}>
              <a href={c.url} target="_blank" rel="noreferrer">
                {c.label} ↗
              </a>{" "}
              <button
                type="button"
                className="btn ghost"
                onClick={() =>
                  setEntries(entries.filter((x) => x.url !== c.url))
                }
              >
                Remove reference
              </button>
            </li>
          ))}
        </ol>
      )}
      <button
        className="btn"
        type="button"
        disabled={!canExport}
        onClick={() => {
          const output = [
            "# " + title.trim(),
            "## Question and claim",
            question.trim(),
            "## Replication conditions and procedure",
            procedure.trim(),
            "## Observations and limitations",
            findings.trim(),
            "## References",
            ...entries.map(
              (c, i) => i + 1 + ". " + c.label + " · <" + c.url + ">",
            ),
          ].join("\n\n");
          setNotice(
            saveReport("experiment", "research", title.trim(), output)
              ? "Replication record saved and downloaded."
              : "Replication record downloaded. Browser storage is unavailable.",
          );
        }}
      >
        Save and download replication record
      </button>
      {notice && <p role="status">{notice}</p>}
      <p>
        <Link to="/study?view=saved">Browse saved reports ↗</Link>
      </p>
    </section>
  );
}
