import { useEffect, useRef, useState } from "react";
import {
  answerFor, cellText, challengePrograms, freeProgram, initMachine, instrText,
  RESULT_CELL, step, traceSummary, type Machine,
} from "../grading/cpu";
import { gradeNumber, REVEAL_AFTER_WRONG } from "../grading/quiz";
import { englishCpuFeedback, phaseLabels } from "./circuitCopy";
import { Feedback } from "../components/ui";

type Props = { mode: "free" | "challenge"; onSolved?: () => void };

function Registers({ m }: { m: Machine }) {
  const regs: [string, string, string][] = [
    ["PC", String(m.pc), "Address of the next instruction"],
    ["IR", m.ir ? instrText(m.ir) : "Empty", "Current instruction"],
    ["ACC", String(m.acc), "Intermediate result"],
  ];
  return (
    <div className="cpu-regs">
      {regs.map(([name, val, hint]) => (
        <div className="cpu-reg" key={name} data-reg={name}>
          <span className="cpu-reg-name">{name}</span>
          <span className="cpu-reg-val mono">{val}</span>
          <span className="cpu-reg-hint">{hint}</span>
        </div>
      ))}
    </div>
  );
}

function Memory({ m }: { m: Machine }) {
  const { fetched, read, write } = m.highlight;
  return (
    <ul className="cpu-mem" aria-label="Memory, 10 cells">
      {m.mem.map((c, i) => {
        const tags: string[] = [];
        if (!m.halted && i === m.pc) tags.push("PC");
        if (i === fetched) tags.push("Fetched");
        if (i === read) tags.push("Read");
        if (i === write) tags.push("Written");
        return (
          <li
            key={i}
            className={`cpu-cell ${c.kind} ${tags.length ? "hot" : ""} ${i === write ? "wrote" : ""}`}
            aria-label={`Cell ${i}, ${c.kind === "instr" ? "instruction" : "data"} ${cellText(c)}${tags.length ? ", " + tags.join(", ") : ""}`}
          >
            <span className="cpu-addr">{i}</span>
            <span className="cpu-content mono">{cellText(c)}</span>
            <span className="cpu-tag">{tags.join(" ")}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Stepper({ m, onStep, onReset }: { m: Machine; onStep: () => void; onReset: () => void }) {
  return (
    <div>
      <Registers m={m} />
      <Memory m={m} />
      <p className="cpu-note" aria-live="polite">{englishCpuFeedback(m.note)}</p>
      <div className="row">
        <button type="button" className="btn" onClick={onStep} disabled={m.halted}>
          Next: {phaseLabels[m.phase]}
        </button>
        <button type="button" className="btn ghost" onClick={onReset}>Reset</button>
        <span className="muted cpu-steps">Steps: {m.steps}{m.halted && !m.error ? " · Program halted" : ""}</span>
      </div>
    </div>
  );
}

function Free() {
  const [m, setM] = useState(() => initMachine(freeProgram()));
  return <Stepper m={m} onStep={() => setM(step(m))} onReset={() => setM(initMachine(freeProgram()))} />;
}

function Challenge({ onSolved }: { onSolved?: () => void }) {
  const [idx, setIdx] = useState(0);
  const prog = challengePrograms[idx];
  const [m, setM] = useState(() => initMachine((challengePrograms[0] as (typeof challengePrograms)[number]).mem));
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(0);
  const [status, setStatus] = useState<"idle" | "invalid" | "wrong" | "right">("idle");
  const [revealed, setRevealed] = useState(false);
  const fired = useRef(false);
  const allDone = idx >= challengePrograms.length;

  useEffect(() => {
    if (allDone && !fired.current) {
      fired.current = true;
      onSolved?.();
    }
  }, [allDone, onSolved]);

  if (allDone || !prog) return <Feedback ok>You worked through all three CPU programs.</Feedback>;

  const answer = answerFor(prog);
  const submit = () => {
    if (status === "right") return;
    const r = gradeNumber(answer, value);
    if (!r.valid) return setStatus("invalid");
    if (r.correct) setStatus("right");
    else {
      setStatus("wrong");
      setWrong((n) => n + 1);
    }
  };
  const next = () => {
    const n = idx + 1;
    setIdx(n);
    const p = challengePrograms[n];
    if (p) setM(initMachine(p.mem));
    setValue(""); setWrong(0); setStatus("idle"); setRevealed(false);
  };
  const done = status === "right";

  return (
    <div>
      <p className="target">Program {idx + 1} / {challengePrograms.length}: What is in cell {RESULT_CELL} after the CPU halts?</p>
      <Stepper m={m} onStep={() => setM(step(m))} onReset={() => setM(initMachine(prog.mem))} />
      <div className="numfield" style={{ marginTop: "var(--s4)" }}>
        <input
          type="text"
          inputMode="numeric"
          aria-label={`Predict the final value in cell ${RESULT_CELL} (a whole number)`}
          value={value}
          disabled={done}
          onChange={(e) => { setValue(e.target.value); if (status === "invalid") setStatus("idle"); }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <button type="button" className="btn" onClick={submit} disabled={done}>Check prediction</button>
      </div>
      {status === "invalid" && <Feedback ok={false}>Enter a whole number using digits only.</Feedback>}
      {status === "wrong" && (
        <Feedback ok={false}>
          Try again. Track the ACC and memory after each instruction. Use the step controls above to check which value changed.
        </Feedback>
      )}
      {done && (
        <Feedback ok>
          {revealed ? `The answer is ${answer}. ` : "Correct. "}
          {traceSummary(prog.mem).map(englishCpuFeedback).join(" · ")}.
        </Feedback>
      )}
      {!done && wrong >= REVEAL_AFTER_WRONG && (
        <div className="row" style={{ marginTop: "var(--s3)" }}>
          <button type="button" className="btn ghost" onClick={() => { setRevealed(true); setStatus("right"); }}>Show answer</button>
        </div>
      )}
      {done && (
        <div className="row" style={{ marginTop: "var(--s3)" }}>
          <button type="button" className="btn" onClick={next}>
            {idx + 1 < challengePrograms.length ? "Next program" : "Finish"}
          </button>
        </div>
      )}
    </div>
  );
}

export function MiniCpuSim({ mode, onSolved }: Props) {
  return mode === "free" ? <Free /> : <Challenge onSolved={onSolved} />;
}
