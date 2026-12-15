import { useEffect, useRef, useState } from "react";
import { Link } from "../../app/router";
import { askAi } from "../../ai/client";
import { aiEnabled } from "../../ai/config";
import { parseJsonLoose } from "../../ai/guard";
import { parseReadingOutput, readingModes, type ReadingMode, type ReadingOutput } from "../../ai/immersionProtocol";
import { glossaryInContext, indexVocabulary } from "../../content/immersion/search";
import { loadVocabulary, vocabularyDomains, type VocabularySense } from "../../content/immersion/vocabulary";
import {
  buildUniversityGlossaryEntries,
  lookupOfflineTerm,
  mergeVocabularyEntries,
} from "../../content/university/academicGlossary";
import { usePreferences } from "../../preferences/store";
import { useUniversityProgress } from "../../progress/university";
import { MathText } from "../academy2/teaching/math";
import { speakEnglish } from "../university/speech";
import { cacheReading, cachedReading, clearReadingCache, readingKey } from "./cache";
import {
  formatGeneralWordHit,
  loadGeneralDict,
  lookupGeneralPhraseWords,
  lookupGeneralWord,
  translateOnlineFree,
} from "./generalDict";
import { captureSelection, type ReadingSelection } from "./selection";
import "./immersion.css";

type Result = { output: ReadingOutput; source: string; senses?: VocabularySense[] };
const actions = readingModes;
const errors: Partial<Record<string, string>> = {
  timeout: "The request timed out. Try again.",
  rate_limited: "The AI service is busy. Try again shortly.",
  quota_exhausted: "The AI service has reached its quota.",
  bad_output: "The response could not be verified. Try again or consult the source.",
  network: "The AI service could not be reached. Check your connection and try again.",
};

function ProtectedText({ text, selection }: { text: string; selection: ReadingSelection }) {
  return <>{text.split(/(«MATH_[0-9]+»)/g).map((part, index) => {
    const token = /^«MATH_([0-9]+)»$/.exec(part);
    const formula = token && selection.formulas[Number(token[1]) - 1];
    return formula ? <MathText key={index} latex={formula} /> : part;
  })}</>;
}

function senseResult(mode: "Translate" | "Explain", sense: VocabularySense, senses: VocabularySense[]): Result {
  return {
    output: { mode, text: mode === "Translate" ? sense.meaningZh : sense.meaningZh + "\n\n" + sense.definitionEn + "\n\n" + sense.exampleEn },
    source: mode === "Translate" ? "Technical Vocabulary · " + vocabularyDomains[sense.domain] : "Technical Vocabulary · Chinese gloss and English definition",
    senses,
  };
}

export default function ReadingAssist({ localReading }: { localReading: (selection: ReadingSelection, mode: ReadingMode) => ReadingOutput | undefined | Promise<ReadingOutput | undefined> }) {
  const { showAiLinks } = usePreferences();
  const { data: uniProgress } = useUniversityProgress();
  const speechRate = uniProgress.speechRate ?? 1;
  const [selection, setSelection] = useState<ReadingSelection | null>(null);
  const [action, setAction] = useState<(typeof actions)[number] | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const snapshot = useRef<ReadingSelection | null>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const drawerOpen = useRef(false);
  const dismissed = useRef<ReadingSelection | null>(null);

  useEffect(() => {
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (drawerOpen.current) return;
        const next = captureSelection(window.getSelection());
        if (!next) dismissed.current = null;
        if (next && dismissed.current?.source === next.source && dismissed.current.text === next.text) return;
        snapshot.current = next;
        setSelection(next);
      });
    }
    function reset(restore = false) {
      activeRequest.current?.abort();
      activeRequest.current = null;
      drawerOpen.current = false;
      setAction(null);
      setBusy(false);
      setResult(null);
      setMessage("");
      const source = snapshot.current?.source;
      if (restore) dismissed.current = snapshot.current;
      snapshot.current = null;
      setSelection(null);
      if (restore && source?.isConnected) source.focus({ preventScroll: true });
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && (snapshot.current || drawerOpen.current)) {
        event.preventDefault();
        reset(drawerOpen.current);
      }
      if (event.shiftKey && event.key.startsWith("Arrow")) update();
    }
    function onOutside(event: PointerEvent) {
      if (!wrapper.current?.contains(event.target as Node)) reset();
    }
    function onFocus(event: FocusEvent) {
      if (!wrapper.current?.contains(event.target as Node)) {
        if (drawerOpen.current) reset();
        else update();
      }
    }
    const scrollOptions = { capture: true, passive: true };
    document.addEventListener("selectionchange", update);
    document.addEventListener("pointerup", update);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, scrollOptions);
    update();
    return () => {
      cancelAnimationFrame(frame);
      activeRequest.current?.abort();
      document.removeEventListener("selectionchange", update);
      document.removeEventListener("pointerup", update);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, scrollOptions);
    };
  }, []);

  function close() {
    activeRequest.current?.abort();
    activeRequest.current = null;
    drawerOpen.current = false;
    setAction(null);
    setBusy(false);
    setResult(null);
    setMessage("");
    const source = snapshot.current?.source;
    dismissed.current = snapshot.current;
    snapshot.current = null;
    setSelection(null);
    if (source?.isConnected) source.focus({ preventScroll: true });
  }

  async function run(mode: (typeof actions)[number]) {
    const selected = drawerOpen.current ? snapshot.current : captureSelection(window.getSelection()) ?? snapshot.current;
    if (!selected || activeRequest.current) return;
    snapshot.current = selected;
    setSelection(selected);
    const controller = new AbortController();
    activeRequest.current = controller;
    drawerOpen.current = true;
    setAction(mode);
    setResult(null);
    setMessage("");
    setBusy(true);
    requestAnimationFrame(() => { if (!controller.signal.aborted) panel.current?.focus({ preventScroll: true }); });
    try {
      const aligned = await localReading(selected, mode);
      if (controller.signal.aborted) return;
      if (aligned) {
        setResult({ output: aligned, source: "Reviewed lesson edition" });
        return;
      }
      const baseEntries = await loadVocabulary().catch(() => []);
      if (controller.signal.aborted) return;
      const entries = mergeVocabularyEntries(baseEntries, buildUniversityGlossaryEntries());
      const index = indexVocabulary(entries);
      const senses = selected.text.length <= 160 && !selected.formulas.length
        ? lookupOfflineTerm(index, selected.text, selected.domain, selected.topic, selected.context) : [];
      if (senses.length && (mode === "Translate" || mode === "Explain")) {
        const entry = senses[0]!;
        setResult(senseResult(mode, entry, senses));
        return;
      }

      const trimmedText = selected.text.trim();
      const singleWord = !/\s/.test(trimmedText) && !selected.formulas.length && trimmedText.length <= 48;
      const generalDict = await loadGeneralDict();
      if (controller.signal.aborted) return;

      if (singleWord && generalDict && (mode === "Translate" || mode === "Explain")) {
        const hit = lookupGeneralWord(generalDict, trimmedText);
        if (hit) {
          setResult({
            output: { mode, text: formatGeneralWordHit(hit, mode) },
            source: "General English Dictionary · ECDICT (MIT · Offline)",
          });
          return;
        }
      }

      const key = await readingKey(mode, selected);
      if (controller.signal.aborted) return;
      const cached = cachedReading(key, mode, selected.text);
      if (cached) {
        setResult({ output: cached, source: "Cached translation" });
        return;
      }

      if ((mode === "Translate" || mode === "Explain") && !selected.formulas.length) {
        const online = await translateOnlineFree(selected.text, controller.signal);
        if (controller.signal.aborted) return;
        if (online) {
          const phraseHits = generalDict ? lookupGeneralPhraseWords(generalDict, selected.text, 8) : [];
          const glossLines =
            mode === "Explain" && phraseHits.length > 0
              ? "\n\nKey words:\n" + phraseHits.map(h => `• ${h.word}${h.phonetic ? ` /${h.phonetic}/` : ""}: ${h.zh}`).join("\n")
              : "";
          cacheReading(key, { mode, text: online });
          setResult({
            output: { mode, text: online + glossLines },
            source:
              mode === "Explain" && phraseHits.length > 0
                ? "Online Translation (MyMemory · Free) + Offline Glossary"
                : "Online Translation (MyMemory · Free)",
          });
          return;
        }
      }

      if (showAiLinks && aiEnabled()) {
        const output = await askAi({
          kind: "reading", mode, selected: selected.text, topic: selected.topic,
          domain: selected.domain, blocks: selected.blocks,
          glossary: glossaryInContext(index, selected.text, {
            topic: selected.topic, contextDomain: selected.domain, context: selected.context,
          }).map(sense => sense.term + " (" + vocabularyDomains[sense.domain] + "): " + sense.meaningZh).join("\n").slice(0, 600),
        }, { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (output.ok) {
          const verified = output.kind === "reading" && parseReadingOutput(parseJsonLoose(output.text), mode, selected.text);
          if (verified) {
            cacheReading(key, verified);
            setResult({ output: verified, source: "AI-assisted" });
            return;
          }
        }
      }

      const phraseHits = generalDict ? lookupGeneralPhraseWords(generalDict, selected.text, 10) : [];
      if (phraseHits.length > 0) {
        setResult({
          output: {
            mode: mode === "Translate" || mode === "Explain" ? mode : "Explain",
            text: phraseHits.map(h => `• ${h.word}${h.phonetic ? ` /${h.phonetic}/` : ""}: ${h.zh}`).join("\n"),
          },
          source: "Offline Word-by-Word Glossary · ECDICT (MIT)",
        });
        return;
      }

      setMessage(
        !showAiLinks || !aiEnabled()
          ? `No offline match for "${selected.text.slice(0, 60)}". Check internet for sentence translation or consult the Dictionary tab.`
          : errors.upstream_error ?? "Could not translate this selection right now. Try selecting a single English word.",
      );
    } catch (error) {
      if (!controller.signal.aborted) setMessage(error instanceof Error && error.message === "Personal vocabulary is full"
        ? "This device has reached the personal vocabulary limit."
        : "Reading help could not finish. You can try again.");
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        setBusy(false);
      }
    }
  }

  if (!selection) return null;
  const { rect } = selection;
  const trimmed = selection.text.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const isShortTerm = trimmed.length <= 35 && wordCount <= 3;
  const aiReady = showAiLinks && aiEnabled();
  const toolbarActions = !isShortTerm && aiReady ? actions : (["Translate", "Explain"] as const);
  const footerActions = aiReady ? actions : (["Translate", "Explain"] as const);
  const placeAbove = rect.top >= 72;
  const left = Math.min(Math.max(12, window.innerWidth - 280), Math.max(12, rect.left));
  return <div ref={wrapper} lang="en">
    {!action ? <div className="immersion-selection-tools" role="group" aria-label="Reading assistance"
      style={{
        left,
        top: placeAbove ? rect.top - 10 : rect.bottom + 10,
        transform: placeAbove ? "translateY(-100%)" : undefined,
      }}
      onMouseDown={event => event.preventDefault()}>
      <button type="button" className="btn secondary" aria-label="Pronounce selection" title="Pronounce" onClick={() => speakEnglish(selection.text, speechRate)}>🔊</button>
      {toolbarActions.map(mode => <button key={mode} type="button" className="btn secondary" onClick={() => void run(mode)}>{mode}</button>)}
    </div> : <section className="immersion-reading-result" ref={panel} tabIndex={-1} aria-label={action + " reading result"}>
      <header className="row">
        <h2>{action}</h2>
        <div className="row" style={{ gap: "6px" }}>
          <button type="button" className="btn secondary" aria-label="Pronounce selection" onClick={() => speakEnglish(selection.text, speechRate)}>🔊 Listen</button>
          <button type="button" className="btn secondary" onClick={close}>Close</button>
        </div>
      </header>

      <div className="immersion-reading-body" tabIndex={0} role="group" aria-label="Reading result content">
        {busy && <p role="status">Looking up this selection…</p>}
        {result && <div aria-live="polite">
          <p className="muted">{result.source}</p>
          <p lang={result.output.mode === "Simplify" ? "en" : "zh-Hans"} className="immersion-result-text"><ProtectedText text={result.output.text} selection={selection} /></p>
          {result.output.mode === "Break down" && <dl>{result.output.parts.map((part, index) => <div key={index}><dt>{part.role}</dt><dd><ProtectedText text={part.text} selection={selection} /> <span lang="zh-Hans">{part.meaning}</span></dd></div>)}</dl>}
          {result.senses && <ul>{result.senses.map(sense => <li key={sense.id}>
            {result.senses!.length > 1 && (result.output.mode === "Translate" || result.output.mode === "Explain") &&
              <button type="button" className="btn ghost" onClick={() => {
                const mode = result.output.mode;
                if (mode === "Translate" || mode === "Explain") setResult(senseResult(mode, sense, result.senses!));
              }}><span lang="zh-Hans">{sense.meaningZh}</span></button>}
            <Link to={"/vocabulary?sense=" + sense.id}>{sense.term} · {vocabularyDomains[sense.domain]}</Link>{" · "}<a href={sense.sources[0]?.url} rel="noreferrer" target="_blank">{sense.sources[0]?.title}</a>
          </li>)}</ul>}
        </div>}
        {message && <p role="status">{message}</p>}
        <details open={selection.text.length <= 160}>
          <summary>Selected text</summary>
          <blockquote><ProtectedText text={selection.text} selection={selection} /></blockquote>
        </details>
        {!busy && <button type="button" className="btn ghost" onClick={() => setMessage(clearReadingCache() ? "Temporary reading cache cleared." : "The cache could not be cleared.")}>Clear reading cache</button>}
      </div>
      {!busy && <footer className="row immersion-assist-actions">
        {footerActions.map(mode => <button key={mode} type="button" className="btn secondary" onClick={() => void run(mode)}>{action === mode ? "Retry " + mode.toLowerCase() : mode}</button>)}
      </footer>}
    </section>}
  </div>;
}
