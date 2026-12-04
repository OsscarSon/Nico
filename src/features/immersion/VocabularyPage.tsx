import { useEffect, useMemo, useRef, useState } from "react";
import { Link, usePath } from "../../app/router";
import { findKnowledge, knowledgeLink } from "../../content/academy2/knowledgeRegistry";
import { indexVocabulary, searchVocabulary } from "../../content/immersion/search";
import { loadVocabulary, resetVocabularyCache, vocabularyDomains, type VocabularyDomain, type VocabularySense } from "../../content/immersion/vocabulary";
import { useStudy } from "../../progress/study";
import "./immersion.css";

import { saveSense } from "./saved";

function SenseDetails({ sense, related, onSense }: {
  sense: VocabularySense;
  related: VocabularySense[];
  onSense: (id: string) => void;
}) {
  const { data } = useStudy();
  const saved = data.vocabulary?.[sense.id]?.active ?? false;
  return (
    <>
      <h2>{sense.term} {sense.abbreviation && <small>({sense.abbreviation})</small>}</h2>
      <p className="muted">{vocabularyDomains[sense.domain]}{sense.partOfSpeech && " · " + sense.partOfSpeech}</p>
      <p>{sense.definitionEn}</p>
      <p lang="zh-Hans" className="immersion-meaning">{sense.meaningZh}</p>
      {sense.aliases.length > 0 && <p><strong>Also called</strong> {sense.aliases.join(", ")}</p>}
      <h3>Example</h3>
      <p>{sense.exampleEn}</p>
      <button className="btn secondary" type="button" aria-pressed={saved} onClick={() => saveSense(sense.id, !saved)}>
        {saved ? "Saved" : "Save"}
      </button>
      {related.length > 0 && <>
        <h3>Related senses</h3>
        <ul>{related.map(item => <li key={item.id}><button type="button" className="btn ghost" onClick={() => onSense(item.id)}>{item.term} · {vocabularyDomains[item.domain]}</button></li>)}</ul>
      </>}
      {sense.topicIds.length > 0 && <>
        <h3>Related lessons</h3>
        <ul className="a2-link-list">{sense.topicIds.map(id => {
          const lesson = findKnowledge(id);
          return lesson ? <li key={id}><Link to={knowledgeLink(id)}>{sense.term} lesson <small>{id}</small> ↗</Link></li> : null;
        })}</ul>
      </>}
      <h3>Sources</h3>
      <ul className="a2-link-list">{sense.sources.map(({ title, url, section }) => (
        <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}{section && " · " + section} ↗</a></li>
      ))}</ul>
    </>
  );
}

export default function VocabularyPage() {
  const params = new URLSearchParams(usePath().split("?")[1]);
  const [entries, setEntries] = useState<VocabularySense[]>([]);
  const [error, setError] = useState(false), [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState(params.get("q")?.slice(0, 160) ?? "");
  const [domain, setDomain] = useState<VocabularyDomain | "">("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [selected, setSelected] = useState(params.get("sense") ?? "");
  const [mobileDetail, setMobileDetail] = useState(Boolean(params.get("sense")));
  const [limit, setLimit] = useState(24);
  const { data, warning } = useStudy();
  const resultList = useRef<HTMLUListElement>(null);
  const detail = useRef<HTMLElement>(null);
  const restore = useRef({ scroll: 0, selected: "" });

  useEffect(() => {
    let active = true;
    void loadVocabulary().then(value => { if (active) setEntries(value); }, () => { if (active) setError(true); });
    return () => { active = false; };
  }, [attempt]);

  const index = useMemo(() => indexVocabulary(entries), [entries]);
  const results = useMemo(() =>
    searchVocabulary(index, query, { domain: domain || undefined })
      .filter(({ sense }) => !savedOnly || data.vocabulary?.[sense.id]?.active),
    [index, query, domain, savedOnly, data.vocabulary]);
  const active = entries.find(entry => entry.id === selected) ?? results[0]?.sense;
  const personal = Object.entries(data.vocabulary ?? {}).filter(([, value]) => value.active && value.personal);
  function select(id: string) {
    const mobile = window.matchMedia("(max-width: 760px)").matches;
    if (mobile && !mobileDetail) restore.current = { scroll: window.scrollY, selected: id };
    setSelected(id);
    setMobileDetail(true);
    if (mobile) requestAnimationFrame(() => detail.current?.focus());
  }
  function back() {
    setMobileDetail(false);
    requestAnimationFrame(() => {
      resultList.current?.querySelector<HTMLButtonElement>('[data-sense="' + restore.current.selected + '"]')?.focus({ preventScroll: true });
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
      <header className="page-head"><h1>Technical Vocabulary</h1></header>
      {warning && <p role="status">Your browser could not save the last change. Existing stored data was kept.</p>}
      <div className="a2-panel immersion-filter">
        <label><span>Search a term, abbreviation or <span lang="zh-Hans">中文</span></span>
          <input type="search" value={query} maxLength={160} onChange={event => { setQuery(event.target.value); clearSelection(); }} />
        </label>
        <label>Domain
          <select value={domain} onChange={event => { setDomain(event.target.value as VocabularyDomain | ""); clearSelection(); }}>
            <option value="">All domains</option>
            {Object.entries(vocabularyDomains).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <button className="btn secondary" type="button" aria-pressed={savedOnly} onClick={() => { setSavedOnly(!savedOnly); clearSelection(); }}>Saved only</button>
        {(query || domain || savedOnly) && <button className="btn ghost" type="button" onClick={() => {
          setQuery(""); setDomain(""); setSavedOnly(false); clearSelection();
        }}>Clear filters</button>}
      </div>
      {error ? <p role="alert">The vocabulary files could not be opened. <button type="button" className="btn ghost" onClick={async () => { await resetVocabularyCache(); setError(false); setAttempt(attempt + 1); }}>Try again</button></p> : !entries.length ? <p role="status">Loading Technical Vocabulary…</p> : (
        <>
          <p aria-live="polite">{results.length} {results.length === 1 ? "sense" : "senses"}</p>
          <div className={"immersion-dictionary-grid" + (mobileDetail ? " immersion-show-detail" : "")}>
            <section className="a2-panel immersion-results" aria-label="Vocabulary results">
              {!results.length && <p>{savedOnly ? "No saved senses match these filters." : "No matches. Try a shorter term, abbreviation, or another spelling."}</p>}
              <ul ref={resultList} className="immersion-senses">
                {results.slice(0, limit).map(({ sense }) => (
                  <li key={sense.id}>
                    <button type="button" data-sense={sense.id} aria-current={active?.id === sense.id ? "true" : undefined} onClick={() => select(sense.id)}>
                      <strong>{sense.term}</strong> <span lang="zh-Hans">{sense.meaningZh}</span>
                      <small>{vocabularyDomains[sense.domain]}</small>
                    </button>
                  </li>
                ))}
              </ul>
              {results.length > limit && <button className="btn secondary" type="button" onClick={() => setLimit(limit + 24)}>Show 24 more</button>}
            </section>
            {active && <section className="a2-panel immersion-sense" ref={detail} tabIndex={-1} aria-label="Sense details">
              <button className="btn ghost immersion-back" type="button" onClick={back}>Back to results</button>
              <SenseDetails sense={active} related={active.relatedSenseIds.flatMap(id => entries.filter(entry => entry.id === id))} onSense={select} />
            </section>}
          </div>
          {savedOnly && !domain && personal.length > 0 && <section className="a2-panel">
            <h2>Personal terms awaiting review</h2>
            <ul className="a2-link-list">{personal.filter(([, value]) => value.personal!.term.toLowerCase().includes(query.trim().toLowerCase())).map(([id, value]) => <li key={id}>
              {value.personal!.term}{" "}<button className="btn ghost" type="button" onClick={() => saveSense(id, false)}>Remove</button>
            </li>)}</ul>
          </section>}
        </>
      )}
    </article>
  );
}
