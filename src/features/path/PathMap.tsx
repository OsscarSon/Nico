import { useEffect, useRef } from "react";
import { Link, usePath } from "../../app/router";
import { artUrl } from "../../art";
import { legacyQualityLabels, originalCourseTitle, originalUnitTitle } from "../../content/immersion/academyShellCopy";
import { nodeState, routeCounts, type RouteView } from "../../content/route-view";
import { useProgress } from "../../progress/useProgress";
import { usePreferences } from "../../preferences/store";

/** Fluid DOM nodes: no fixed row heights, invented locks, or lit gaps for unfinished lessons. */
export function PathMap({ track }: { track: RouteView }) {
  const progress = useProgress(), preferences = usePreferences(), root = useRef<HTMLDivElement>(null);
  const unitContext = new URLSearchParams(usePath().split("?")[1]).get("unit");
  const resume = track.nodes.find(n => n.available && n.id === progress.resume?.lessonId && !progress.lessons[n.id]);
  const current = resume ?? track.nodes.find(n => n.available && !progress.lessons[n.id]);
  useEffect(() => {
    const segment = [...(root.current?.querySelectorAll<HTMLDetailsElement>("details[data-unit]") ?? [])].find(el => el.dataset.unit === unitContext);
    if (segment) { segment.open = true; segment.querySelector("summary")?.focus(); segment.scrollIntoView({ block: "start" }); }
  }, [track.id, track.stage, unitContext]);
  return <div className="pathmap" ref={root}>
    <p className="route-legend">Completed · Up next or resume · Ready to start · Planned. Draft and pilot labels describe lesson review status. Completion uses your learning record.</p>
    <div className="route-units">{track.units.map(unit => {
      const counts = routeCounts(unit.nodes, progress), visible = unit.nodes.filter(n => preferences.showPlanned || n.available);
      const title = originalUnitTitle(track.stage, unit.id);
      return <details className="route-unit" key={unit.id} data-unit={unit.id} open>
        <summary className="pm-unit">{unit.art && <img src={artUrl(unit.art)} alt="" width={120} height={68} />}<span><span className="eyebrow">{unit.id.endsWith("-planned") ? `${track.id.toUpperCase()} · PLANNED` : unit.id.toUpperCase()}</span><strong>{title}</strong><small>{counts.completed} / {counts.available} available lessons completed · {counts.planned} planned</small></span><span className="unit-toggle" aria-hidden="true">⌄</span></summary>
        <ol aria-label={`Lessons in ${title}`}>{visible.map(node => {
          const state = nodeState(node, progress, current?.id);
          const body = <><span className="route-code mono">{node.code}</span><span className="route-title"><strong>{originalCourseTitle(node.course, node.lesson?.id)}</strong>{node.lesson && <small>{node.lesson.estimatedMinutes} min · {state === "current" ? resume?.id === node.id ? "Resume here" : "Recommended next" : "Interactive lab and quiz"}</small>}</span>{node.lesson ? <span className="route-pills"><span className={`pill ${node.lesson.quality.state === "draft" ? "draft" : "available"}`}>{node.lesson.quality.state === "draft" ? "Draft · Awaiting learner review" : legacyQualityLabels[node.lesson.quality.state]}</span><span className={`pill ${state === "completed" ? "done" : "available"}`}>{state === "completed" ? "Completed" : "Ready to start"}</span></span> : <><span className="pill">Planned{node.course.status === "next" ? " · Next release / Pilot" : ""}</span><small>Not yet available</small></>}</>;
          return <li key={node.code} className="pm-lesson" data-code={node.code} data-state={state}>
            <svg className="route-wire" viewBox="0 0 32 100" preserveAspectRatio="none" aria-hidden="true"><path d="M16 0V32L23 39V61L16 68V100" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray={state === "completed" ? undefined : "4 5"} /></svg><span className="route-pad" aria-hidden="true">{state === "completed" ? "✓" : ""}</span>
            {node.available ? <Link className={`pm-card${state === "current" ? " current" : ""}`} to={`/lesson/${node.id}`} aria-current={state === "current" ? "step" : undefined}>{body}</Link> : <div className="pm-card planned">{node.plannedArt && <img className="planned-thumbnail" src={artUrl(node.plannedArt)} alt="" width={128} height={72} />}{body}</div>}
          </li>;
        })}</ol>{!visible.length && <p className="route-hidden-note">This unit only has planned lessons. To show them, enable “Show planned courses” in Settings.</p>}
      </details>;
    })}</div>
  </div>;
}
