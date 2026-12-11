import { Link } from "../../../app/router";
import { changeStudy, type Study } from "../../../progress/study";
import { bookmarkPath, readingLink } from "./readingState";
import { downloadText } from "./files";

function reportLink(kind:"experiment"|"project", topic:string) {
  if (kind === "project") return "/projects/" + topic;
  const scenario = /^lab:(math|statistics|algorithms|data|ml|systems|research):([a-z][a-z0-9-]+)$/.exec(topic);
  if (scenario) return `/lab/${scenario[1]}?advanced=${scenario[2]}`;
  if (["algorithms", "data", "ml", "research"].includes(topic)) return "/lab/" + topic;
  return readingLink(topic);
}

export function BookmarkList({ data }: { data: Study }) {
  const favorites = Object.entries(data.bookmarks)
    .filter(([, row]) => row.active)
    .sort((a, b) => b[1].at - a[1].at);
  const reports = Object.entries(data.reports)
    .filter(([, row]) => row.active)
    .sort((a, b) => b[1].at - a[1].at);
  return (
    <>
      <section className="a2-panel">
        <h2>Bookmarks</h2>
        {!favorites.length && <p>Bookmark courses, topics, worked examples, and formulas from their pages.</p>}
        <ul className="a2-link-list">
          {favorites.map(([id, item]) => (
            <li key={id}>
              <Link to={bookmarkPath(item)}>{item.title}</Link>{" "}
              <small>
                {{ course: "Course", topic: "Topic", example: "Worked example", formula: "Formula" }[item.kind]}
              </small>
              <button
                type="button"
                className="btn ghost"
                onClick={() =>
                  changeStudy((old) => ({
                    ...old,
                    bookmarks: { ...old.bookmarks, [id]: { ...item, active: false, at: Date.now() } },
                  }))
                }
              >
                Remove bookmark
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="a2-panel">
        <h2>Experiment and project reports</h2>
        {!reports.length && <p>Save outputs and analysis when you complete an experiment or verify a project.</p>}
        {reports.map(([id, item]) => (
          <details key={id}>
            <summary>
              {item.title} · {item.kind === "experiment" ? "Experiment" : "Project"} ·{" "}
              {new Date(item.at).toLocaleDateString()}
            </summary>
            <pre className="study-report">{item.markdown}</pre>
            {item.topic && (
              <Link to={reportLink(item.kind, item.topic)}>
                Open related material ↗
              </Link>
            )}
            <div className="row">
              <button
                className="btn secondary"
                onClick={() => downloadText("nico-report-" + id + ".md", item.markdown)}
              >
                Download report
              </button>
              <button
                className="btn ghost"
                onClick={() =>
                  changeStudy((old) => ({
                    ...old,
                    reports: { ...old.reports, [id]: { ...item, active: false, at: Date.now() } },
                  }))
                }
              >
                Remove report
              </button>
            </div>
          </details>
        ))}
      </section>
    </>
  );
}
