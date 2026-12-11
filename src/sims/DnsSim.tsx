import { useEffect, useRef, useState } from "react";
import { dnsNames, dnsScenario, emptyCache, resolve, scenarioAnswers, type Cache, type DnsStep, type Resolution } from "../grading/dns";
import { Feedback } from "../components/ui";

import { dnsRole, dnsText } from "./networkBasicsCopy";

type Props = { mode: "free" | "challenge"; onSolved?: () => void };

function StepCard({ s, n }: { s: DnsStep; n: number }) {
  return (
    <li className={`dns-step ${s.kind}`}>
      <span className="dns-route"><span className="dns-n">{n}</span>{dnsRole[s.from]} → {dnsRole[s.to]}</span>
      <span className="dns-q">Query: {dnsText(s.question)}</span>
      {s.reply && <span className="dns-a">Reply: {dnsText(s.reply)}</span>}
    </li>
  );
}

function CacheView({ cache }: { cache: Cache }) {
  const answers = Object.entries(cache.answers);
  return (
    <div className="dns-cache">
      <strong>Resolver cache: </strong>
      {answers.length === 0 && cache.zones.length === 0 ? (
        <span className="muted">Empty</span>
      ) : (
        <ul>
          {answers.map(([n, ip]) => <li key={n} className="mono">{n} → {ip}</li>)}
          {cache.zones.map((z) => <li key={z} className="mono">Cached referral for {z.includes(".") ? z : "." + z}</li>)}
        </ul>
      )}
    </div>
  );
}

const askedList = (steps: DnsStep[]): string =>
  steps.filter((s) => s.asksServer).map((s) => dnsRole[s.to]).join(" → ");

function Free() {
  const [cache, setCache] = useState<Cache>(emptyCache());
  const [run, setRun] = useState<{ name: string; res: Resolution; shown: number } | null>(null);

  const start = (name: string) => {
    const res = resolve(name, cache);
    setRun({ name, res, shown: 1 });
  };
  const finished = run ? run.shown >= run.res.steps.length : false;
  const reveal = () => {
    if (!run) return;
    const shown = run.shown + 1;
    setRun({ ...run, shown });
    if (shown >= run.res.steps.length) setCache(run.res.cache); // 查询结束才写入缓存
  };

  return (
    <div>
      <div className="gate-picker" role="group" aria-label="Choose a name to look up">
        {dnsNames.map((n) => (
          <button key={n} type="button" className="btn secondary" onClick={() => start(n)} disabled={run !== null && !finished}>
            Look up {n}
          </button>
        ))}
      </div>
      {run && (
        <>
          <ol className="dns-steps" aria-label={`Lookup steps for ${run.name}`}>
            {run.res.steps.slice(0, run.shown).map((s, i) => <StepCard key={i} s={s} n={i + 1} />)}
          </ol>
          {!finished ? (
            <button type="button" className="btn" onClick={reveal}>Next response</button>
          ) : (
            <Feedback ok>
              Lookup complete. Address for {run.name}: {run.res.ip ?? "not found"}. Servers queried: {run.res.serversAsked}
              {run.res.serversAsked ? ` (${askedList(run.res.steps)})` : " (cache only)"}.
            </Feedback>
          )}
        </>
      )}
      {!run && <p className="muted">Choose a name above to start a lookup. The cache is empty.</p>}
      <CacheView cache={cache} />
      <div className="row" style={{ marginTop: "var(--s3)" }}>
        <button type="button" className="btn ghost" onClick={() => { setCache(emptyCache()); setRun(null); }}>Clear cache</button>
        <span className="muted dns-note">Real DNS cache entries expire according to their TTL. Here they stay until you select Clear cache.</span>
      </div>
    </div>
  );
}

function Challenge({ onSolved }: { onSolved?: () => void }) {
  const answers = scenarioAnswers();
  const [idx, setIdx] = useState(0);
  const [cache, setCache] = useState<Cache>(emptyCache());
  const [wrong, setWrong] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const fired = useRef(false);
  const all = idx >= dnsScenario.length;

  useEffect(() => {
    if (all && !fired.current) {
      fired.current = true;
      onSolved?.();
    }
  }, [all, onSolved]);

  if (all) return <Feedback ok>All four predictions were correct. You saw how the resolver cache avoids queries.</Feedback>;

  const name = dnsScenario[idx] as string;
  const res = resolve(name, cache);
  const choose = (n: number) => {
    if (done || wrong.includes(n)) return;
    if (n === answers[idx]) setDone(true);
    else setWrong((w) => [...w, n]);
  };
  const next = () => { setCache(res.cache); setIdx(idx + 1); setWrong([]); setDone(false); };

  return (
    <div>
      <p className="qmeta">Lookup {idx + 1} / {dnsScenario.length}. The cache persists across lookups.</p>
      <p className="target">Resolve <span className="mono">{name}</span>. How many servers will the resolver query?</p>
      <p className="muted" style={{ margin: "0 0 var(--s2)" }}>Count each root, TLD, and authoritative server queried. Checking the resolver cache does not count.</p>
      <CacheView cache={cache} />
      <div className="gate-picker" role="group" aria-label="Number of servers queried">
        {[0, 1, 2, 3].map((n) => (
          <button
            key={n}
            type="button"
            className={`btn ${wrong.includes(n) ? "ghost" : "secondary"}`}
            disabled={done || wrong.includes(n)}
            aria-label={`${n} server${n === 1 ? "" : "s"}${wrong.includes(n) ? " (eliminated)" : ""}`}
            onClick={() => choose(n)}
          >
            {n}
          </button>
        ))}
      </div>
      {wrong.length > 0 && !done && (
        <Feedback ok={false}>The count is not {wrong.at(-1)}. Check whether the cache already holds an answer for this name or a referral for its zone.</Feedback>
      )}
      {done && (
        <>
          <Feedback ok>
            Correct. Servers queried: {res.serversAsked}. {res.serversAsked ? `Query order: ${askedList(res.steps)}.` : "The cached answer requires no external queries."}
          </Feedback>
          <ol className="dns-steps" aria-label="All lookup steps">
            {res.steps.map((s, i) => <StepCard key={i} s={s} n={i + 1} />)}
          </ol>
          <div className="row"><button type="button" className="btn" onClick={next}>{idx + 1 < dnsScenario.length ? "Next lookup" : "Finish"}</button></div>
        </>
      )}
    </div>
  );
}

export function DnsSim({ mode, onSolved }: Props) {
  return mode === "free" ? <Free /> : <Challenge onSolved={onSolved} />;
}
