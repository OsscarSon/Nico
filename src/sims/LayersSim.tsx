import { useEffect, useRef, useState } from "react";
import {
  HEADER_BYTES, DATA_BYTES, demoStates, gradeLayer, layerTasks, layers,
  type LayerId,
} from "../grading/layers";
import { Feedback } from "../components/ui";

import { layerCopy, layerText, layerTitle, translatedHeader } from "./networkBasicsCopy";

type Props = { mode: "free" | "challenge"; onSolved?: () => void };

/** 一层包一层：frames 从外到内。 */
function Nested({ frames }: { frames: LayerId[] }) {
  const [outer, ...inner] = frames;
  if (!outer) return null;
  if (outer === "app")
    return (
      <div className="frame f-app">
        <strong>Application data</strong>
        <span className="mono">{DATA_BYTES} bytes</span>
      </div>
    );
  return (
    <div className={`frame f-${outer}`}>
      <div className="frame-head">
        <strong>{layerTitle[outer]} header</strong>
        <span className="mono">{HEADER_BYTES[outer as Exclude<LayerId, "app">]} bytes</span>
        <span className="frame-text">{translatedHeader[outer as Exclude<LayerId, "app">]}</span>
      </div>
      <Nested frames={inner} />
    </div>
  );
}

function Free() {
  const [i, setI] = useState(0);
  const s = demoStates[i] as (typeof demoStates)[number];
  return (
    <div>
      <p className="muted" style={{ margin: "0 0 var(--s2)" }}>
        {s.sending ? "Sender: Add headers from the top layer down." : "Receiver: Remove headers from the bottom layer up."}
      </p>
      <div className="frames" role="img" aria-label={`Encapsulated layers, outside to inside: ${s.frames.map(id => layerTitle[id]).join(", ")}. Total: ${s.bytes} bytes.`}>
        <Nested frames={s.frames} />
      </div>
      <p className="cpu-note" aria-live="polite">{layerCopy[s.caption] ?? s.caption}</p>
      <p className="mono frames-total">Current total: {s.bytes} bytes</p>
      <div className="row">
        <button type="button" className="btn ghost" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>Previous stage</button>
        <button type="button" className="btn" onClick={() => setI(Math.min(demoStates.length - 1, i + 1))} disabled={i === demoStates.length - 1}>
          Next stage
        </button>
        <button type="button" className="btn ghost" onClick={() => setI(0)}>Restart</button>
        <span className="muted">Step {i + 1} / {demoStates.length}</span>
      </div>
    </div>
  );
}

function Challenge({ onSolved }: { onSolved?: () => void }) {
  const [idx, setIdx] = useState(0);
  const [wrong, setWrong] = useState<LayerId[]>([]);
  const [done, setDone] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const fired = useRef(false);
  const task = layerTasks[idx];
  const all = idx >= layerTasks.length;

  useEffect(() => {
    if (all && !fired.current) {
      fired.current = true;
      onSolved?.();
    }
  }, [all, onSolved]);

  if (all || !task) return <Feedback ok>You assigned all five actions to their correct layers.</Feedback>;

  const choose = (id: LayerId) => {
    if (done || wrong.includes(id)) return;
    const r = gradeLayer(task, id);
    setMsg(r);
    if (r.ok) setDone(true);
    else setWrong((w) => [...w, id]);
  };
  const next = () => {
    setIdx(idx + 1); setWrong([]); setDone(false); setMsg(null);
  };

  return (
    <div>
      <p className="qmeta">Action {idx + 1} / {layerTasks.length}</p>
      <h4 style={{ margin: "0 0 var(--s3)", fontSize: "1.0625rem" }}>{layerCopy[task.text] ?? task.text}</h4>
      <div className="options" role="group" aria-label="Choose the layer">
        {layers.map((l) => (
          <button
            key={l.id}
            type="button"
            className="option"
            data-state={done && l.id === task.answer ? "right" : wrong.includes(l.id) ? "wrong" : "idle"}
            disabled={done || wrong.includes(l.id)}
            aria-label={`${layerTitle[l.id]}${wrong.includes(l.id) ? " (eliminated)" : done && l.id === task.answer ? " (correct answer)" : ""}`}
            onClick={() => choose(l.id)}
          >
            {layerTitle[l.id]}
            <span className="option-sub"> · {layerCopy[l.examples] ?? l.examples}</span>
          </button>
        ))}
      </div>
      {msg && <Feedback ok={msg.ok}>{layerText(msg.message)}</Feedback>}
      {done && (
        <div className="row" style={{ marginTop: "var(--s3)" }}>
          <button type="button" className="btn" onClick={next}>{idx + 1 < layerTasks.length ? "Next action" : "Finish"}</button>
        </div>
      )}
    </div>
  );
}

export function LayersSim({ mode, onSolved }: Props) {
  return mode === "free" ? <Free /> : <Challenge onSolved={onSolved} />;
}
