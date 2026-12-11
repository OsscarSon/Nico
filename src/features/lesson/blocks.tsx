import { EvidenceContractLab, RetrievalLab } from "../../sims/IntermediateLab";
import { AbCourseLab } from "../../sims/AbCourseLab";
import { RouteReviewLab } from "../../sims/RouteReviewLab";
import { CRouteLab } from "../../sims/CRouteLab";
import { GameCoordinateLab, GameInputLab, GameLoopLab, GameMotionLab } from "../../sims/GameBasics";
import { GameRoute } from "../../sims/game-route/GameRoute";
import { ERoute } from "../../sims/e-route/ERoute";
import { HardwareLab } from "../../sims/f-route/HardwareLab";
import { isGameRouteSim } from "../../grading/game-route/ids";
import { isESim } from "../../grading/e-route/ids";
import { isFSim } from "../../grading/f-route/ids";
import { FetchLab } from "../../sims/FetchLab";
import { GithubLab } from "../../sims/GithubLab";
import { DeploymentLab } from "../../sims/DeploymentLab";
import { UdpLab } from "../../sims/UdpLab";
import { HttpLab } from "../../sims/HttpLab";
import { JourneyLab } from "../../sims/JourneyLab";
import { PasswordLab } from "../../sims/PasswordLab";
import { PhishingLab } from "../../sims/PhishingLab";
import { PrivilegeLab } from "../../sims/PrivilegeLab";
import { ForwardingLab } from "../../sims/ForwardingLab";
import { ReassemblyLab } from "../../sims/ReassemblyLab";
import { TcpLab } from "../../sims/TcpLab";
import { MemorySim, OsSim, TerminalSim } from "../../sims/FoundationSims";
import { useState } from "react";
import { legacyLabels, type LegacyLanguage } from "../../content/immersion/legacyLabels";
import type { Block, QuizItem } from "../../content/schema";
import { Callout, Device, Feedback, RichText } from "../../components/ui";
import { BitSwitches } from "../../sims/BitSwitches";
import { LogicGateSim } from "../../sims/LogicGateSim";
import { HalfAdderSim } from "../../sims/HalfAdderSim";
import { MiniCpuSim } from "../../sims/MiniCpuSim";
import { LayersSim } from "../../sims/LayersSim";
import { SubnetSim } from "../../sims/SubnetSim";
import { DnsSim } from "../../sims/DnsSim";
import { PythonSim } from "../../sims/code/PythonSim";
import { WebSim } from "../../sims/code/WebSim";
import { JsSim } from "../../sims/code/JsSim";
import { GitSim } from "../../sims/GitSim";
import { PromptCheckSim } from "../../sims/PromptCheckSim";
import { gradeChoice, gradeNumber, REVEAL_AFTER_WRONG } from "../../grading/quiz";

export type QuizStats = { firstTryCorrect: number; total: number };

type Common = { onDone: () => void };

export function HookBlock({ text }: { text: string }) {
  return <p className="hook" data-immersion-block="opening" tabIndex={-1}>{text}</p>;
}

export function ExplainBlock({
  block, step,
}: {
  step: number;
  block: Extract<Block, { type: "explain" }>;
}) {
  return (
    <div className="explain">
      <h2>{block.title}</h2>
      {block.body.map((p, i) => (
        <p key={i} data-immersion-block={`explain-${step}-${i + 1}`} tabIndex={-1}>
          <RichText text={p} />
        </p>
      ))}
      {block.callout && <Callout>{block.callout}</Callout>}
    </div>
  );
}

/** 电路类互动是模拟；Python 是浏览器里的真解释器，不能标"模拟"。 */
const simLabel = (sim: Extract<Block, { type: "sim" }>["sim"]) =>
  sim === "python" ? "真实 Python" : sim === "js" ? "真实 JavaScript" : sim === "web" ? "实时预览" : sim === "prompt-check" ? "规则检查" : "模拟";

export function SimBlock({
  block,
  onDone,
  language = "zh",
}: { block: Extract<Block, { type: "sim" }>; language?: LegacyLanguage } & Common) {
  const copy = legacyLabels[language];
  const localizedSimulation = ["bit-switches", "udp", "http", "journey", "password", "phishing", "privilege"].includes(block.sim);
  return (
    <div>
      <p>{block.intro}</p>
      <Device title={block.title} label={language === "en" && localizedSimulation ? copy.simulator : simLabel(block.sim)}>
        {block.sim === "evidence-contract" ? <EvidenceContractLab mode={block.mode} onSolved={onDone} />
          : block.sim === "retrieval-pilot" ? <RetrievalLab mode={block.mode} onSolved={onDone} />
          : block.sim === "ab-course-lab" && block.abLab ? <AbCourseLab id={block.abLab} mode={block.mode} onSolved={onDone} />
          : block.sim === "fetch-lab" ? <FetchLab mode={block.mode} onSolved={onDone} />
          : block.sim === "github-lab" ? <GithubLab mode={block.mode} onSolved={onDone} />
          : block.sim === "deployment-lab" ? <DeploymentLab mode={block.mode} onSolved={onDone} />
          : block.sim === "route-review" ? <RouteReviewLab mode={block.mode} onSolved={onDone} />
          : block.sim === "ai-route-lab" && block.cLab ? <CRouteLab labKey={block.cLab} mode={block.mode} onSolved={onDone} />
          : isGameRouteSim(block.sim) ? <GameRoute sim={block.sim} mode={block.mode} onSolved={onDone} />
          : block.sim === "game-loop" ? <GameLoopLab mode={block.mode} onSolved={onDone} />
          : block.sim === "game-coordinates" ? <GameCoordinateLab mode={block.mode} onSolved={onDone} />
          : block.sim === "game-motion" ? <GameMotionLab mode={block.mode} onSolved={onDone} />
          : block.sim === "game-input" ? <GameInputLab mode={block.mode} onSolved={onDone} />
          : isESim(block.sim) ? <ERoute sim={block.sim} mode={block.mode} onSolved={onDone} />
          : isFSim(block.sim) ? <HardwareLab sim={block.sim} mode={block.mode} onSolved={onDone} />
          : block.sim === "udp" ? <UdpLab mode={block.mode} onSolved={onDone} />
          : block.sim === "http" ? <HttpLab mode={block.mode} onSolved={onDone} />
          : block.sim === "journey" ? <JourneyLab mode={block.mode} onSolved={onDone} />
          : block.sim === "password" ? <PasswordLab mode={block.mode} onSolved={onDone} />
          : block.sim === "phishing" ? <PhishingLab mode={block.mode} onSolved={onDone} />
          : block.sim === "privilege" ? <PrivilegeLab mode={block.mode} onSolved={onDone} />
          : block.sim === "forwarding" ? <ForwardingLab mode={block.mode} onSolved={onDone} />
          : block.sim === "reassembly" ? <ReassemblyLab mode={block.mode} onSolved={onDone} />
          : block.sim === "tcp" ? <TcpLab mode={block.mode} onSolved={onDone} />
          : block.sim === "memory" ? <MemorySim mode={block.mode} onSolved={onDone} />
          : block.sim === "os" ? <OsSim mode={block.mode} onSolved={onDone} />
          : block.sim === "terminal" ? <TerminalSim mode={block.mode} onSolved={onDone} />
          : block.sim === "python" && block.code ? (
          <PythonSim mode={block.mode} spec={block.code} onSolved={onDone} />
        ) : block.sim === "js" && block.code ? (
          <JsSim mode={block.mode} spec={block.code} onSolved={onDone} />
        ) : block.sim === "git" && block.git ? (
          <GitSim mode={block.mode} spec={block.git} onSolved={onDone} />
        ) : block.sim === "web" && block.code ? (
          <WebSim mode={block.mode} spec={block.code} onSolved={onDone} />
        ) : block.sim === "prompt-check" ? (
          <PromptCheckSim mode={block.mode} scenario={block.scenario} required={block.required} sample={block.sample} onSolved={onDone} />
        ) : block.sim === "logic-gate" ? (
          <LogicGateSim mode={block.mode} gates={block.gates} onSolved={onDone} />
        ) : block.sim === "half-adder" ? (
          <HalfAdderSim mode={block.mode} onSolved={onDone} />
        ) : block.sim === "mini-cpu" ? (
          <MiniCpuSim mode={block.mode} onSolved={onDone} />
        ) : block.sim === "layers" ? (
          <LayersSim mode={block.mode} onSolved={onDone} />
        ) : block.sim === "subnet" ? (
          <SubnetSim mode={block.mode} onSolved={onDone} />
        ) : block.sim === "dns" ? (
          <DnsSim mode={block.mode} onSolved={onDone} />
        ) : (
          <BitSwitches language={language} mode={block.mode} targets={block.targets} onSolved={onDone} />
        )}
      </Device>
      {block.mode === "free" && (
        <p className="muted">{copy.free}</p>
      )}
    </div>
  );
}

/** 一组选择题：点选项即判分；错误选项显示针对该误解的提示。 */
export function QuizBlock({
  items,
  onDone,
  onStats,
  language = "zh",
}: { items: QuizItem[]; onStats: (s: QuizStats) => void; language?: LegacyLanguage } & Common) {
  const copy = legacyLabels[language];
  const [idx, setIdx] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [finished, setFinished] = useState(false);

  const item = items[idx];
  if (!item) return null;
  const solved = right !== null;
  const canReveal = !solved && wrong.length >= REVEAL_AFTER_WRONG;

  const choose = (i: number) => {
    if (solved || wrong.includes(i)) return;
    const r = gradeChoice(item, i);
    setMessage(r.message);
    if (r.correct) {
      setRight(i);
      if (wrong.length === 0) setFirstTry((n) => n + 1);
    } else setWrong((w) => [...w, i]);
  };
  const reveal = () => {
    setRight(item.answer);
    setMessage(item.why);
  };
  const advance = () => {
    if (idx + 1 < items.length) {
      setIdx(idx + 1);
      setWrong([]);
      setRight(null);
      setMessage(null);
    } else {
      setFinished(true);
      onStats({ firstTryCorrect: firstTry, total: items.length });
      onDone();
    }
  };

  if (finished)
    return (
      <Feedback ok>
        {copy.score(firstTry, items.length)}
      </Feedback>
    );

  return (
    <div>
      <p className="qmeta">
        {copy.question(idx + 1, items.length)}
      </p>
      <h2 style={{ fontSize: "1.25rem" }}>{item.q}</h2>
      <div className="options" role="group" aria-label={copy.options}>
        {item.options.map((o, i) => {
          const state = right === i ? "right" : wrong.includes(i) ? "wrong" : "idle";
          return (
            <button
              key={i}
              type="button"
              className="option"
              data-state={state}
              disabled={solved || wrong.includes(i)}
              aria-label={`${o}${state === "wrong" ? copy.wrong : state === "right" ? copy.correct : ""}`}
              onClick={() => choose(i)}
            >
              {o}
            </button>
          );
        })}
      </div>
      {message && <Feedback ok={solved}>{message}</Feedback>}
      <div className="row" style={{ marginTop: "var(--s4)" }}>
        {canReveal && (
          <button type="button" className="btn ghost" onClick={reveal}>
            {copy.reveal}
          </button>
        )}
        {solved && (
          <button type="button" className="btn" onClick={advance}>
            {idx + 1 < items.length ? copy.nextQuestion : copy.finishQuiz}
          </button>
        )}
      </div>
    </div>
  );
}

export function TransferBlock({
  block,
  onDone,
  onStats,
  language = "zh",
}: { block: Extract<Block, { type: "transfer" }>; onStats: (s: QuizStats) => void; language?: LegacyLanguage } & Common) {
  const copy = legacyLabels[language];
  const [value, setValue] = useState("");
  const [wrongCount, setWrongCount] = useState(0);
  const [status, setStatus] = useState<"idle" | "invalid" | "wrong" | "right">("idle");
  const [revealed, setRevealed] = useState(false);

  const finish = (firstTry: boolean) => {
    onStats({ firstTryCorrect: firstTry ? 1 : 0, total: 1 });
    onDone();
  };
  const submit = () => {
    if (status === "right") return;
    const r = gradeNumber(block.answer, value);
    if (!r.valid) return setStatus("invalid");
    if (r.correct) {
      setStatus("right");
      finish(wrongCount === 0);
    } else {
      setStatus("wrong");
      setWrongCount((n) => n + 1);
    }
  };
  const reveal = () => {
    setRevealed(true);
    setStatus("right");
    finish(false);
  };
  const done = status === "right";

  return (
    <div>
      <h2>{copy.transferTitle}</h2>
      <p>{block.prompt}</p>
      <div className="numfield">
        <input
          type="text"
          inputMode="numeric"
          aria-label={copy.answerLabel}
          value={value}
          disabled={done}
          onChange={(e) => {
            setValue(e.target.value);
            if (status === "invalid") setStatus("idle");
          }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <button type="button" className="btn" onClick={submit} disabled={done}>
          {copy.checkAnswer}
        </button>
      </div>
      {status === "invalid" && <Feedback ok={false}>{copy.invalid}</Feedback>}
      {status === "wrong" && (
        <Feedback ok={false}>
          {copy.wrongAnswer} {block.hint ?? copy.retry}
        </Feedback>
      )}
      {done && (
        <Feedback ok>
          {revealed ? copy.revealed(block.answer) : copy.right}{" "}
          {block.why}
        </Feedback>
      )}
      {!done && wrongCount >= REVEAL_AFTER_WRONG && (
        <div className="row" style={{ marginTop: "var(--s3)" }}>
          <button type="button" className="btn ghost" onClick={reveal}>
            {copy.reveal}
          </button>
        </div>
      )}
    </div>
  );
}

export function SummaryBlock({
  block, language = "zh",
}: {
  block: Extract<Block, { type: "summary" }>;
  language?: LegacyLanguage;
}) {
  const copy = legacyLabels[language];
  return (
    <div>
      <h2>{copy.summaryTitle}</h2>
      <ul className="points">
        {block.points.map((p, i) => (
          <li key={i} data-immersion-block={`summary-${i + 1}`} tabIndex={-1}>
            <RichText text={p} />
          </li>
        ))}
      </ul>
    </div>
  );
}
