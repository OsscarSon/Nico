import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { askAi } from "../../ai/client";
import { aiEnabled } from "../../ai/config";
import { parseJsonLoose } from "../../ai/guard";
import { feedbackOutputSchema, type EnglishFeedback } from "../../ai/immersionProtocol";
import { Link } from "../../app/router";
import type { EditionId } from "../../content/immersion/coverage";
import { usePreferences } from "../../preferences/store";
import { RichText } from "../academy2/teaching/math";
import { editions, localReading } from "./editions";
import "./immersion.css";

const Assist = lazy(() => import("./ReadingAssist"));

function OpenResponse({ id, task }: { id: EditionId; task: string }) {
  const { showAiLinks } = usePreferences();
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<EnglishFeedback>();
  const [status, setStatus] = useState("");
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  return (
    <details data-immersion-exclude>
      <summary>Practice explaining in English</summary>
      <form onSubmit={async event => {
        event.preventDefault();
        if (active.current || !answer.trim() || !showAiLinks || !aiEnabled()) return;
        const request = new AbortController();
        active.current = request;
        setResult(undefined);
        setStatus("Requesting feedback…");
        try {
          const reply = await askAi({ kind: "english-feedback", topic: id, task, answer: answer.trim() }, { signal: request.signal });
          if (request.signal.aborted) return;
          const parsed = reply.ok && reply.kind === "english-feedback" && feedbackOutputSchema.safeParse(parseJsonLoose(reply.text));
          if (parsed && parsed.success) {
            setResult(parsed.data);
            setStatus("");
          } else {
            setStatus("Feedback is unavailable. Your draft is still here.");
          }
        } finally {
          if (active.current === request) active.current = null;
        }
      }}>
        <p>{task}</p>
        <label htmlFor={"english-draft-" + id}>Your explanation</label>
        <textarea id={"english-draft-" + id} value={answer} maxLength={1800} required onChange={event => setAnswer(event.target.value)} />
        {showAiLinks && aiEnabled()
          ? <p>Submitting sends this draft and its prompt to the configured AI service for feedback.</p>
          : <p>AI feedback is unavailable. You can still work on your explanation here.</p>}
        <button className="btn secondary" type="submit" disabled={!answer.trim() || !showAiLinks || !aiEnabled() || status === "Requesting feedback…"}>Request feedback</button>
        {status && <p role="status">{status}</p>}
        {result && <div aria-live="polite">
          <p className="muted">AI-assisted feedback · separate from mastery</p>
          <h3>Technical Correctness</h3><p>{result.technical}</p>
          <h3>English Expression</h3><p>{result.expression}</p>
        </div>}
      </form>
    </details>
  );
}

export default function EnglishReading({ id }: { id: EditionId }) {
  const edition = editions[id];
  return <section className="a2-panel immersion-edition" lang="en">
    <h2>{edition.title} · English reading</h2>
    <p className="muted">English reading and core practice are available. Extension activities and lab instructions remain in the source language.</p>
    <section data-immersion-reading={edition.revision} data-immersion-topic={id} data-immersion-domain={edition.domain}>
      {edition.blocks.map(block => <div key={block.id}>
        <h3>{block.title}</h3>
        <p data-immersion-block={block.id} tabIndex={-1}><RichText text={block.en} /></p>
      </div>)}
    </section>
    <p><a href={edition.source[1]} target="_blank" rel="noreferrer">{edition.source[0]} ↗</a></p>
    <details>
      <summary>Technical Vocabulary</summary>
      <ul>{edition.terms.map(([term, english, chinese]) => <li key={term}>
        <Link to={"/vocabulary?q=" + encodeURIComponent(term)}>{term}</Link> · {english} <span lang="zh-Hans">{chinese}</span>
      </li>)}</ul>
    </details>
    <OpenResponse id={id} task={edition.openQuestion} />
    <Suspense fallback={null}><Assist localReading={localReading} /></Suspense>
  </section>;
}
