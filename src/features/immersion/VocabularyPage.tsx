import { useEffect, useMemo, useRef, useState } from "react";
import { Link, usePath } from "../../app/router";
import { getAcademyCourse } from "../../content/academy2/model";
import { topicEditionTitle } from "../../content/immersion/topicEditions";
import { englishTitles, hasEnglishEdition } from "../../content/immersion/coverage";
import { findKnowledge, knowledgeLink } from "../../content/academy2/knowledgeRegistry";
import {
  indexVocabulary,
  normalizeVocabulary,
  searchVocabulary,
  vocabularySuggestions,
} from "../../content/immersion/search";
import {
  loadVocabulary,
  resetVocabularyCache,
  vocabularyDomains,
  type VocabularyDomain,
  type VocabularySense,
} from "../../content/immersion/vocabulary";
import { universityCourses } from "../../content/university";
import {
  buildUniversityChapterLinks,
  buildUniversityGlossaryEntries,
  mergeVocabularyEntries,
  type UniversityChapterRef,
} from "../../content/university/academicGlossary";
import { useUniversityProgress } from "../../progress/university";
import { speakEnglish } from "../university/speech";
import "./immersion.css";

import { keepVocabularyPageOffline } from "./offline";

function SenseDetails({
  sense,
  related,
  universityLinks,
  onSense,
  speechRate,
}: {
  sense: VocabularySense;
  related: VocabularySense[];
  universityLinks: UniversityChapterRef[];
  onSense: (id: string) => void;
  speechRate: number;
}) {
  return (
    <>
      <header className="immersion-sense-head">
        <p className="immersion-domain">
          {vocabularyDomains[sense.domain]}
          {sense.partOfSpeech && " · " + sense.partOfSpeech}
        </p>
        <div className="row" style={{ alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
          <h2>{sense.term}</h2>
          <button
            type="button"
            className="btn secondary"
            style={{ minHeight: "44px", flex: "none" }}
            aria-label={`Pronounce ${sense.term}`}
            onClick={() => speakEnglish(sense.term, speechRate)}
          >
            🔊 Listen
          </button>
        </div>
        {Boolean(sense.alsoIn?.length) && (
          <p className="immersion-course-name">
            Also used in {sense.alsoIn!.map((domain) => vocabularyDomains[domain]).join(", ")}
          </p>
        )}
        <p lang="zh-Hans" className="immersion-meaning">
          {sense.meaningZh}
        </p>
        {(sense.abbreviation || sense.aliases.length > 0) && (
          <p className="immersion-aliases">
            {[...new Set([sense.abbreviation, ...sense.aliases].filter(Boolean))].map((alias) => (
              <span key={alias}>{alias}</span>
            ))}
          </p>
        )}
      </header>
      <div className="immersion-sense-definition">
        <h3>Definition</h3>
        <p>{sense.definitionEn}</p>
      </div>
      <figure className="immersion-sense-example">
        <figcaption>Example in context</figcaption>
        <blockquote>{sense.exampleEn}</blockquote>
      </figure>
      {related.length > 0 && (
        <>
          <h3>Related senses</h3>
          <ul className="immersion-related">
            {related.map((item) => (
              <li key={item.id}>
                <button type="button" className="btn ghost" onClick={() => onSense(item.id)}>
                  <strong>{item.term}</strong>
                  <span>{vocabularyDomains[item.domain]}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {universityLinks.length > 0 && (
        <>
          <h3>University DS &amp; AI chapters</h3>
          <ul className="a2-link-list">
            {universityLinks.map((ref) => (
              <li key={ref.chapterId}>
                <Link to={`/university/chapter/${ref.chapterId}`}>
                  <span>
                    {ref.courseCode} · Ch {ref.number} — {ref.english}
                  </span>
                  <small className="immersion-course-name" lang="zh-Hans">
                    {ref.title}
                  </small>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      {sense.topicIds.length > 0 && (
        <>
          <h3>Related lessons</h3>
          <ul className="a2-link-list">
            {sense.topicIds.map((id) => {
              const lesson = findKnowledge(id);
              if (!lesson) return null;
              const englishTitle = hasEnglishEdition(id) ? englishTitles[id] : topicEditionTitle(id);
              const title = englishTitle ?? lesson.title;
              const course = getAcademyCourse(lesson.course);
              return (
                <li key={id}>
                  <Link to={knowledgeLink(id)}>
                    <span lang={englishTitle ? "en" : "zh-Hans"}>{title}</span>
                    {course && <small className="immersion-course-name">{course.english}</small>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <h3>Sources</h3>
      <ul className="a2-link-list">
        {sense.sources.map(({ title, url, section }) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noreferrer">
              {title}
              {section && " · " + section} ↗
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function VocabularyPage() {
  const params = new URLSearchParams(usePath().split("?")[1]);
  const [entries, setEntries] = useState<VocabularySense[]>([]);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState(params.get("q")?.slice(0, 160) ?? "");
  const [domain, setDomain] = useState<VocabularyDomain | "">("");
  const [courseFilter, setCourseFilter] = useState("");
  const [showApplied, setShowApplied] = useState(false);
  const [selected, setSelected] = useState(params.get("sense") ?? "");
  const [mobileDetail, setMobileDetail] = useState(Boolean(params.get("sense")));
  const [limit, setLimit] = useState(24);
  const { data: uniProgress } = useUniversityProgress();
  const speechRate = uniProgress.speechRate ?? 1;
  const resultList = useRef<HTMLUListElement>(null);
  const detail = useRef<HTMLElement>(null);
  const restore = useRef({ scroll: 0, selected: "" });

  useEffect(() => {
    let active = true;
    void loadVocabulary().then(
      (value) => {
        if (!active) return;
        setEntries(mergeVocabularyEntries(value, buildUniversityGlossaryEntries()));
        keepVocabularyPageOffline();
      },
      () => {
        if (active) setError(true);
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  const chapterLinks = useMemo(() => buildUniversityChapterLinks(entries), [entries]);
  const appliedCount = useMemo(
    () => entries.filter((s) => s.domain === "applied").length,
    [entries],
  );
  const visibleEntries = useMemo(
    () =>
      entries.filter((s) => {
        if (!showApplied && domain !== "applied" && s.domain === "applied") {
          return false;
        }
        if (courseFilter) {
          const links = chapterLinks.get(s.id);
          if (!links?.some((r) => r.courseId === courseFilter)) return false;
        }
        return true;
      }),
    [entries, showApplied, domain, courseFilter, chapterLinks],
  );
  const index = useMemo(() => indexVocabulary(visibleEntries), [visibleEntries]);
  const fullIndex = useMemo(() => indexVocabulary(entries), [entries]);
  const results = useMemo(
    () => searchVocabulary(index, query, { domain: domain || undefined }),
    [index, query, domain],
  );
  const active =
    (selected ? index.byId.get(selected) ?? fullIndex.byId.get(selected) : undefined) ??
    results[0]?.sense;
  const suggestions = useMemo(() => {
    if (!query || results.some((hit) => hit.score > 66)) return [];
    return [
      ...new Set(
        vocabularySuggestions(index, query, { domain: domain || undefined }).map(
          ({ sense }) => sense.term,
        ),
      ),
    ]
      .filter((term) => normalizeVocabulary(term) !== normalizeVocabulary(query))
      .slice(0, 4);
  }, [query, results, index, domain]);

  function select(id: string) {
    const mobile = window.matchMedia("(max-width: 760px)").matches;
    if (mobile && !mobileDetail) restore.current = { scroll: window.scrollY, selected: id };
    setSelected(id);
    setMobileDetail(true);
    if (mobile) {
      requestAnimationFrame(() => {
        detail.current?.scrollIntoView({ block: "start" });
        detail.current?.focus({ preventScroll: true });
      });
    }
  }
  function back() {
    setMobileDetail(false);
    requestAnimationFrame(() => {
      resultList.current
        ?.querySelector<HTMLButtonElement>('[data-sense="' + restore.current.selected + '"]')
        ?.focus({ preventScroll: true });
      window.scrollTo({ top: restore.current.scroll });
    });
  }
  function clearSelection() {
    setSelected("");
    setMobileDetail(false);
    setLimit(24);
  }

  return (
    <article className="a2-page immersion-vocabulary" lang="en">
      <header className="page-head immersion-page-head">
        <h1>DS &amp; AI Bilingual Dictionary</h1>
        {visibleEntries.length > 0 && (
          <p className="muted">
            {visibleEntries.length.toLocaleString("en")} DS &amp; AI, academic English &amp; 45-chapter terms across {Object.keys(vocabularyDomains).length - (showApplied ? 0 : 1)} core domains — select any English phrase in chapters for instant lookup &amp; pronunciation.
          </p>
        )}
      </header>
      <div className="a2-panel immersion-filter" role="search" aria-label="Dictionary filters">
        <label>
          <span>
            Search a term, academic word, abbreviation or <span lang="zh-Hans">中文</span>
          </span>
          <input
            type="search"
            placeholder="e.g. PCA, monotonic, Jacobian, 特征值"
            value={query}
            maxLength={160}
            onChange={(event) => {
              setQuery(event.target.value);
              clearSelection();
            }}
          />
        </label>
        <label>
          Domain
          <select
            value={domain}
            onChange={(event) => {
              setDomain(event.target.value as VocabularyDomain | "");
              clearSelection();
            }}
          >
            <option value="">All core domains</option>
            {Object.entries(vocabularyDomains)
              .filter(([id]) => showApplied || domain === "applied" || id !== "applied")
              .map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
          </select>
        </label>
        <label>
          University course
          <select
            value={courseFilter}
            onChange={(event) => {
              setCourseFilter(event.target.value);
              clearSelection();
            }}
          >
            <option value="">All university courses</option>
            {universityCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {c.english}
              </option>
            ))}
          </select>
        </label>
        {(query || domain || courseFilter) && (
          <button
            className="btn ghost"
            type="button"
            onClick={() => {
              setQuery("");
              setDomain("");
              setCourseFilter("");
              clearSelection();
            }}
          >
            Clear filters
          </button>
        )}
        <label className="immersion-filter-toggle">
          <input
            type="checkbox"
            checked={showApplied}
            onChange={(event) => {
              const checked = event.target.checked;
              setShowApplied(checked);
              if (!checked && domain === "applied") setDomain("");
              clearSelection();
            }}
          />
          <span>
            Include legacy Games &amp; Robotics ({appliedCount || 375})
          </span>
        </label>
      </div>
      <p className="uni-meta" style={{ marginTop: "8px" }}>
        Tip: For general everyday English words outside CS/Math/Stats, pair this with a lightweight selection-only browser dictionary (like Saladict, keeping full-page translation OFF so you keep building English fluency).
      </p>
      {error ? (
        <p role="alert">
          The vocabulary files could not be opened.{" "}
          <button
            type="button"
            className="btn ghost"
            onClick={async () => {
              await resetVocabularyCache();
              setError(false);
              setAttempt(attempt + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : !entries.length ? (
        <p role="status">Loading Dictionary…</p>
      ) : (
        <>
          {suggestions.length > 0 && (
            <div className="immersion-suggestions">
              <span>Did you mean</span>
              {suggestions.map((term) => (
                <button
                  key={term}
                  className="btn ghost"
                  type="button"
                  onClick={() => {
                    setQuery(term);
                    clearSelection();
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          )}
          <p aria-live="polite" className="immersion-results-count">
            {results.length} {results.length === 1 ? "sense" : "senses"}
          </p>
          <div className={"immersion-dictionary-grid" + (mobileDetail ? " immersion-show-detail" : "")}>
            <section className="a2-panel immersion-results" aria-label="Vocabulary results">
              {!results.length && (
                <p>No matches. Try a shorter term, abbreviation, or another spelling.</p>
              )}
              <ul ref={resultList} className="immersion-senses">
                {results.slice(0, limit).map(({ sense }) => (
                  <li key={sense.id}>
                    <button
                      type="button"
                      data-sense={sense.id}
                      aria-current={active?.id === sense.id ? "true" : undefined}
                      onClick={() => select(sense.id)}
                    >
                      <strong>{sense.term}</strong> <span lang="zh-Hans">{sense.meaningZh}</span>
                      <small>{vocabularyDomains[sense.domain]}</small>
                    </button>
                  </li>
                ))}
              </ul>
              {results.length > limit && (
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => setLimit(limit + 24)}
                >
                  Show 24 more
                </button>
              )}
            </section>
            {active && (
              <section
                className="a2-panel immersion-sense"
                ref={detail}
                tabIndex={-1}
                aria-label="Sense details"
              >
                <button className="btn ghost immersion-back" type="button" onClick={back}>
                  Back to results
                </button>
                <SenseDetails
                  sense={active}
                  speechRate={speechRate}
                  universityLinks={chapterLinks.get(active.id) ?? []}
                  related={active.relatedSenseIds
                    .flatMap((id) => fullIndex.byId.get(id) ?? [])
                    .filter((item, idx, all) => item.id !== active.id && all.indexOf(item) === idx)}
                  onSense={select}
                />
              </section>
            )}
          </div>
        </>
      )}
    </article>
  );
}
