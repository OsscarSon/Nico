import { useEffect, useMemo, useRef, useState } from "react";
import { allCatalogLessons, getLesson, nextAvailableAfter } from "../../content";
import { getTrack } from "../../content/catalog";
import { englishLegacyLesson, hasLegacyEdition } from "../../content/immersion/legacyEdition";
import { topicEditionTitle } from "../../content/immersion/topicEditions";
import { readingScope } from "../../content/immersion/readingScope";
import { localizeOriginalLesson } from "../../content/immersion/topicCopy";
import type { TopicEdition } from "../immersion/useTopicEdition";
import { legacyLabels } from "../../content/immersion/legacyLabels";
import type { Block } from "../../content/schema";
import { courseLink, lessonDependencies, primaryLocation } from "../../content/academy2/model";
import { Link } from "../../app/router";
import { artUrl } from "../../art";
import { aiEnabled } from "../../ai/config";
import { EmptyState, ProgressBar, QualityPill } from "../../components/ui";
import { completeLesson, localDay, recordStep } from "../../progress/store";
import { getProgress, updateProgress, useProgress } from "../../progress/useProgress";
import {
  ExplainBlock,
  HookBlock,
  QuizBlock,
  SimBlock,
  SummaryBlock,
  TransferBlock,
  type QuizStats,
} from "./blocks";

const stepLabel = (b: Block, copy: typeof legacyLabels[keyof typeof legacyLabels]): string => {
  switch (b.type) {
    case "hook": return copy.opening;
    case "explain": return b.title;
    case "sim": return b.title;
    case "quiz": return copy.quiz;
    case "transfer": return copy.transfer;
    case "summary": return copy.summary;
  }
};

/** 这个块是否需要学习者完成互动才能继续。 */
const needsInteraction = (b: Block) =>
  b.type === "quiz" || b.type === "transfer" || (b.type === "sim" && b.mode === "challenge");

export function LessonPlayer({ lessonId, edition }: { lessonId: string; edition?: TopicEdition }) {
  const canonicalId = lessonId === "a21" ? "a21-http-status" : lessonId === "a22" ? "a22-error-logs" : lessonId;
  const lesson = getLesson(canonicalId);
  if (!lesson)
    return (
      <EmptyState
        title="Lesson not yet available"
        action={<Link to="/paths" className="btn">Back to learning paths</Link>}
      >
        This lesson is listed in the catalogue and is still in development.
      </EmptyState>
    );
  return <Player key={lesson.id} lessonId={lesson.id} edition={edition} />;
}

function Player({ lessonId, edition }: { lessonId: string; edition?: TopicEdition }) {
  const english = hasLegacyEdition(lessonId) || Boolean(edition?.copy);
  const language = english ? "en" : "zh";
  const copy = legacyLabels[language];
  const lesson = useMemo(() => {
    const source = getLesson(lessonId)!;
    const existing = englishLegacyLesson(source);
    return edition?.copy ? localizeOriginalLesson(existing, edition.text) : existing;
  }, [lessonId, edition]);
  const progress = useProgress();
  const total = lesson.blocks.length;
  const track = getTrack(lesson.track);
  const routeHref = "/paths/" + lesson.track + (lesson.stage === "Intermediate" ? "?stage=Intermediate" : "");
  const placement = primaryLocation(lessonId);
  const prerequisites = lessonDependencies(lessonId);

  const [step, setStep] = useState(() => {
    const r = getProgress().resume;
    return r && r.lessonId === lessonId ? Math.min(r.step, total - 1) : 0;
  });
  // 已经过去的步骤视为完成，这样从续学点回来不会被卡住。
  const [done, setDone] = useState<boolean[]>(() =>
    lesson.blocks.map((b, i) => i < step || !needsInteraction(b)),
  );
  const stats = useRef<Record<number, QuizStats>>({});
  const bodyRef = useRef<HTMLDivElement>(null);

  const block = lesson.blocks[step] as Block;
  const isLast = step === total - 1;
  const completed = Boolean(progress.lessons[lessonId]);

  useEffect(() => {
    updateProgress((p) => recordStep(p, lessonId, step, localDay(new Date())));
  }, [lessonId, step]);

  useEffect(() => {
    if (!isLast || getProgress().lessons[lessonId]) return;
    const all = Object.values(stats.current);
    const firstTryCorrect = all.reduce((n, s) => n + s.firstTryCorrect, 0);
    const quizTotal = all.reduce((n, s) => n + s.total, 0);
    updateProgress((p) => completeLesson(p, lessonId, { firstTryCorrect, quizTotal }, new Date()));
  }, [isLast, lessonId]);

  useEffect(() => {
    bodyRef.current?.focus({ preventScroll: true });
  }, [step]);

  const markDone = useMemo(
    () => (i: number) => setDone((d) => (d[i] ? d : d.map((x, j) => (j === i ? true : x)))),
    [],
  );
  const setStats = (i: number) => (s: QuizStats) => {
    if (!stats.current[i]) stats.current[i] = s;
  };

  const canNext = done[step] === true;
  const summaryBlock = lesson.blocks.at(-1);
  const declaredNext = summaryBlock?.type === "summary" ? summaryBlock.next : undefined;
  const declaredReady = Boolean(declaredNext && getLesson(declaredNext));
  // 按顺序的下一课还没做时，推荐目录里之后第一个已开放的课，而不是让学习者卡住
  const fallback = declaredReady ? undefined : nextAvailableAfter(lessonId);
  const declaredTitle = declaredNext
    ? (topicEditionTitle(declaredNext) ?? allCatalogLessons().find((l) => l.id === declaredNext)?.title)
    : undefined;

  const content = (() => {
    switch (block.type) {
      case "hook":
        return (
          <>
            {lesson.art && (
              <img className="lesson-art" src={artUrl(lesson.art)} alt="" width={1600} height={900} />
            )}
            {lesson.artPending && <div className="foundation-art-pending">{copy.artPending}</div>}
            <HookBlock text={block.text} />
          </>
        );
      case "explain": return <ExplainBlock block={block} step={step} />;
      case "sim": return <SimBlock language={language} block={block} onDone={() => markDone(step)} />;
      case "quiz":
        return <QuizBlock language={language} items={block.items} onStats={setStats(step)} onDone={() => markDone(step)} />;
      case "transfer":
        return <TransferBlock language={language} block={block} onStats={setStats(step)} onDone={() => markDone(step)} />;
      case "summary": return (
        <>
          <SummaryBlock language={language} block={block} />
          {lesson.sources.length > 0 && (
            <aside className="foundation-sources">
              <h3>{copy.source}</h3>
              <ul>{lesson.sources.map(source => (
                <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a></li>
              ))}</ul>
            </aside>
          )}
        </>
      );
    }
  })();

  return (
    <div className="lesson-wrap" lang={english ? "en" : "zh-Hans"} {...(english && {
      "data-immersion-reading": edition?.revision ?? "legacy-en1",
      "data-immersion-topic": lessonId,
      "data-immersion-domain": readingScope("legacy", lessonId)?.["data-immersion-domain"] ?? "systems",
    })}>
      <div>
        <header className="lesson-head">
          <Link to={routeHref} className="backlink">
            ← {english ? track?.english ?? copy.route : track?.title ?? copy.route}
          </Link>
          {placement && <Link to={courseLink(placement.course.id, placement.module.id)} className="a2-lesson-link">{copy.outline} ↗</Link>}
          <h1>{lesson.title}</h1>
          <div className="row">
            <span className="muted">{copy.minutes(lesson.estimatedMinutes)}</span>
            {english ? <span className={`pill ${lesson.quality.state === "draft" ? "draft" : "available"}`}>
              {{ draft: "Draft · learner trial pending", pilot: "In learner trial", published: "Published" }[lesson.quality.state]}
            </span> : <QualityPill state={lesson.quality.state} />}
            {completed && <span className="pill done">{copy.completed}</span>}
            {aiEnabled() && <Link to={`/lab/tutor/${lessonId}`} className="pill available ai-shortcut">{copy.ask}</Link>}
          </div>
          {block.type === "hook" && prerequisites.length > 0 && <details className="a2-lesson-prereq"><summary>{copy.prerequisites}</summary><ul>
            {prerequisites.map(({ lesson: prior, position }) => prior
              ? <li key={prior.id}><Link to={"/lesson/" + prior.id}>{prior.title}</Link>{progress.lessons[prior.id] && (" · " + copy.completed)}</li>
              : position && <li key={position.module.id}><Link to={courseLink(position.course.id, position.module.id)}>{position.module.title}</Link></li>)}
          </ul></details>}
          <ProgressBar value={step + 1} max={total} label={copy.progress(step + 1, total)} />
        </header>
        <div className={`lesson-body lesson-${block.type}`} ref={bodyRef} tabIndex={-1} aria-live="off">
          {/* key={step}：每一步都重新挂载，避免相邻的同类互动块互相沿用状态 */}
          <div key={step}>{content}</div>
        </div>
        <nav className="stepnav" aria-label={copy.nav}>
          <button type="button" className="btn ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
            {copy.previous}
          </button>
          {isLast ? (
            declaredReady ? (
              <Link to={`/lesson/${declaredNext}`} className="btn">{copy.nextLesson}</Link>
            ) : fallback ? (
              <Link to={`/lesson/${fallback.id}`} className="btn">{english ? "Continue" : `继续：${fallback.title}`}</Link>
            ) : (
              <Link to={routeHref} className="btn">{copy.back}</Link>
            )
          ) : (
            <button
              type="button"
              className="btn"
              disabled={!canNext}
              aria-describedby={canNext ? undefined : "gate-hint"}
              onClick={() => setStep(step + 1)}
            >
              {copy.next}
            </button>
          )}
        </nav>
        {!canNext && !isLast && (
          <p id="gate-hint" className="muted" style={{ maxWidth: "68ch" }}>
            {copy.gate}
          </p>
        )}
        {isLast && !declaredReady && (
          <p className="muted" style={{ maxWidth: "68ch" }}>
            {english ? "The next lesson in this sequence is still in development." : fallback
              ? declaredTitle
                ? `按顺序的下一课「${declaredTitle}」还在制作中，你可以先学这一课。`
                : "按顺序的下一课还在制作中，你可以先学这一课。"
              : "下一课还在准备中。"}
          </p>
        )}
      </div>
      <ol className="steps" aria-label={copy.contents}>
        {lesson.blocks.map((b, i) => (
          <li
            key={i}
            className={done[i] && i < step ? "done" : ""}
            aria-current={i === step ? "step" : undefined}
          >
            <span className="dot" aria-hidden="true" />
            {stepLabel(b, copy)}
          </li>
        ))}
      </ol>
    </div>
  );
}
