import { useState } from "react";
import { Link } from "../../app/router";
import type { EditionId } from "../../content/immersion/coverage";
import { RichText } from "../academy2/teaching/math";
import EnglishFeedback from "./EnglishFeedback";
import { editions } from "./editions";
import "./immersion.css";

function OpenResponse({ id, task }: { id: EditionId; task: string }) {
  const [answer, setAnswer] = useState("");
  return <details>
    <summary>Practice explaining in English</summary>
    <p data-immersion-block="open-response-prompt" tabIndex={-1}>{task}</p>
    <label htmlFor={"english-draft-" + id}>Your explanation</label>
    <textarea id={"english-draft-" + id} value={answer} maxLength={1800} onChange={event => setAnswer(event.target.value)} />
    <EnglishFeedback topic={id} task={task} answer={answer} />
  </details>;
}

export default function EnglishReading({ id }: { id: EditionId }) {
  const edition = editions[id];
  return <section className="a2-panel immersion-edition" lang="en">
    <h2>{edition.title} · English reading</h2>
    <p className="muted">English reading and core practice are available. Some linked activities are still shown in Chinese while their English editions are prepared.</p>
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
  </section>;
}
