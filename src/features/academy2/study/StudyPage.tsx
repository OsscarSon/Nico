import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, usePath } from "../../../app/router";
import {
  studyCatalogue,
  searchStudy,
  terminology,
  topicTitle,
} from "../../../content/academy2/teaching/library";
import { englishCourseGlossaryDefinition, englishStudyCopies, englishStudySearch } from "../../../content/immersion/englishStudySearch";
import { englishLegacyTitle, englishTopicTitle } from "../../../content/immersion/academyShellCopy";
import { editionText } from "../../../content/immersion/topicEditions";
import { changeStudy, useStudy } from "../../../progress/study";
import { dataLessons } from "../../../content/academy2/data";
import { algorithmLessons } from "../../../content/academy2/algorithms";
import { p1Lessons } from "../../../content/academy2/p1";
import { MathText, RichText } from "../teaching/math";
import { BookmarkList } from "./StudySaved";
import { CopyFormula, Favorite } from "./reading";
import { PageHeading } from "../Curriculum";
import { readingLink, chooseRecent } from "./readingState";
import "../teaching/teaching.css";
import "./study.css";

const searchKinds: Record<string, string> = {
  课程: "Course", 知识点: "Topic", 公式: "Formula", 讲解: "Explanation",
  练习: "Practice", 旧课时: "Original lesson", 术语: "Term",
};
const localizedTitle = (id: string) => englishTopicTitle(id) ?? englishLegacyTitle(id) ?? topicTitle(id);

const BackupPanel = lazy(() => import("./BackupPanel"));
const panels = [
  ["search", "Full-text search"],
  ["terms", "Course glossary"],
  ["formulas", "Formula handbook"],
  ["summaries", "Topic summaries"],
  ["saved", "Saved materials"],
  ["backup", "Full backup"],
] as const;

export default function StudyPage() {
  const tab = new URLSearchParams(usePath().split("?")[1]).get("view") ?? "search";
  const { data, warning } = useStudy();
  const [query, setQuery] = useState(""),
    [limit, setLimit] = useState(25);
  const [notice, setNotice] = useState<string | null>(null);
  const [englishEntries, setEnglishEntries] = useState<Awaited<ReturnType<typeof englishStudySearch>>>();
  const [copies, setCopies] = useState<Awaited<ReturnType<typeof englishStudyCopies>>>();
  const translatedText = (id: string, text: string) => editionText(copies?.get(id) ?? {}, text);
  const usesTopicCopy = tab === "formulas" || tab === "summaries" || tab === "terms";
  useEffect(() => {
    if (!usesTopicCopy || copies) return;
    let active = true;
    void englishStudyCopies().then(entries => { if (active) setCopies(entries); }).catch(() => undefined);
    return () => { active = false; };
  }, [usesTopicCopy, copies]);
  const wantsEnglish = tab === "search" && /[a-z]/i.test(query);
  useEffect(() => {
    if (!wantsEnglish || englishEntries) return;
    let active = true;
    void englishStudySearch().then(entries => { if (active) setEnglishEntries(entries); }).catch(() => undefined);
    return () => { active = false; };
  }, [wantsEnglish, englishEntries]);
  useEffect(() => {
    try {
      const value = sessionStorage.getItem("nico-imported");
      if (value) {
        setNotice(value);
        sessionStorage.removeItem("nico-imported");
      }
    } catch {
      /* status is independent of restored data */
    }
  }, []);
  const results = useMemo(() => {
    if (tab !== "search" || !query.trim()) return [];
    const source = searchStudy(studyCatalogue().search, query);
    if (!englishEntries?.length) return source;
    const translated = searchStudy(englishEntries, query);
    const ids = new Set(translated.map(entry => entry.id));
    return [...translated, ...source.filter(entry => !ids.has(entry.id))]
      .sort((a, b) => b.score - a.score)
      .slice(0, 40);
  }, [tab, query, englishEntries]);
  const filter = query.toLowerCase().trim();
  const shown =
    tab === "formulas"
      ? studyCatalogue().formula.filter((item) =>
          [item.title, localizedTitle(item.topic), item.latex, item.caption, item.caption && translatedText(item.topic, item.caption)].join(" ").toLowerCase().includes(filter),
        )
      : [];
  return (
    <div className="a2-page study-library" lang="en">
      <PageHeading
        title="Study library"
        english="LEARNING TOOLS"
        intro="Find a lesson, look up a formula, or return to saved material."
      />
      <nav className="a2-quick-links" aria-label="Study library sections">
        <Link to="/vocabulary" lang="en">Technical Vocabulary</Link>
        {panels.map(([id, name]) => (
          <Link
            key={id}
            to={"/study?view=" + id}
            aria-current={tab === id ? "page" : undefined}
            onClick={() => {
              setQuery("");
              setLimit(25);
            }}
          >
            {name}
          </Link>
        ))}
      </nav>
      {notice && <p role="status">{notice}</p>}
      {warning && <p role="status">{warning}</p>}
      {tab === "backup" ? (
        <Suspense fallback={<p role="status">Loading the backup tools…</p>}>
          <BackupPanel />
        </Suspense>
      ) : tab === "saved" ? (
        <>
          <BookmarkList data={data} />
          <section className="a2-panel">
            <h2>Recently studied</h2>
            <ul className="a2-link-list">
              {chooseRecent(data).map((visit) => (
                <li key={visit.id}>
                  <Link to={readingLink(visit.id, visit.anchor)}>{englishTopicTitle(visit.id) ?? visit.title}</Link>{" "}
                  <small>{new Date(visit.at).toLocaleString()}</small>
                </li>
              ))}
            </ul>
            {!Object.keys(data.visits).length && <p>Open a lesson to start a reading history.</p>}
          </section>
          <section className="a2-panel">
            <h2>Notes</h2>
            <ul className="a2-link-list">
              {Object.entries(data.notes)
                .filter(([, note]) => note.body.trim())
                .map(([id, note]) => (
                  <li key={id}>
                    <Link to={readingLink(id)}>{localizedTitle(id)}</Link>
                    <p className="study-report">{note.body}</p>
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() =>
                        changeStudy((old) => ({
                          ...old,
                          notes: { ...old.notes, [id]: { body: "", at: Date.now() } },
                        }))
                      }
                    >
                      Remove note
                    </button>
                  </li>
                ))}
            </ul>
            {!Object.values(data.notes).some((note) => note.body.trim()) && (
              <p>Notes you write in lessons appear here.</p>
            )}
          </section>
        </>
      ) : (
        <>
          <section className="a2-panel">
            <h2>
              {tab === "terms"
                ? "Bilingual course glossary"
                : tab === "formulas"
                  ? "Formula Handbook"
                  : tab === "summaries"
                    ? "Topic summaries"
                    : "Full-text search"}
            </h2>
            <label>
              {"Search "}
              {tab === "terms"
                ? "terms"
                : tab === "formulas"
                  ? "formulas"
                  : tab === "summaries"
                    ? "topics"
                    : "lessons and course content"}
              <input
                type="search"
                maxLength={130}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {tab === "search" && (
              <>
                <p role="status">
                  {query.trim()
                    ? results.length + " matches shown (up to 40)"
                    : "Search lesson text, formulas, and question prompts. Try Welch or Gram–Schmidt."}
                </p>
                <ul className="study-search">
                  {results.map((item) => (
                    <li key={item.id}>
                      <Link to={item.path}>{item.title}</Link> <small>{searchKinds[item.kind] ?? item.kind}</small>
                      <p>{item.snippet}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {tab === "terms" && (
              <dl>
                {terminology
                  .filter((item) => item.join(" ").toLowerCase().includes(filter))
                  .map(([cn, en, body, id]) => (
                    <div key={cn}>
                      <dt>
                        <strong>{en}</strong> · <span lang="zh-Hans">{cn}</span>
                      </dt>
                      <dd>
                        {englishCourseGlossaryDefinition(en) ?? translatedText(id, body)} <Link to={readingLink(id)}>Open lesson ↗</Link>
                      </dd>
                    </div>
                  ))}
              </dl>
            )}
            {tab === "formulas" && (
              <>
                <p role="status">{shown.length} formulas</p>
                <ul className="study-search">
                  {shown.slice(0, limit).map((item) => (
                    <li key={item.topic + item.anchor}>
                      <Link to={readingLink(item.topic, item.anchor)}>{localizedTitle(item.topic)}</Link>
                      <MathText latex={item.latex} display />
                      {item.caption && <p>{translatedText(item.topic, item.caption)}</p>}
                      <div className="study-tools">
                        <CopyFormula latex={item.latex} />
                        <Favorite
                          item={{
                            kind: "formula",
                            topic: item.topic,
                            title: localizedTitle(item.topic),
                            anchor: item.anchor,
                            text: item.latex,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
                {shown.length > limit && (
                  <button type="button" className="btn secondary" onClick={() => setLimit(limit + 25)}>
                    Show more formulas
                  </button>
                )}
              </>
            )}
            {tab === "summaries" && (
              <ul className="study-search">
                {[...p1Lessons,...algorithmLessons.map(item=>item.base),...dataLessons.map(item=>item.base)]
                  .filter((lesson) =>
                    [topicTitle(lesson.id), localizedTitle(lesson.id), lesson.concept, translatedText(lesson.id, lesson.concept)].join(" ").toLowerCase().includes(filter),
                  )
                  .map((lesson) => (
                    <li key={lesson.id}>
                      <Link to={readingLink(lesson.id)}>{localizedTitle(lesson.id)}</Link>
                      <p>
                        <RichText text={translatedText(lesson.id, lesson.concept)} />
                      </p>
                      <details>
                        <summary>Common mistake</summary>
                        <p>
                          <RichText text={translatedText(lesson.id, lesson.mistake)} />
                        </p>
                      </details>
                    </li>
                  ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
