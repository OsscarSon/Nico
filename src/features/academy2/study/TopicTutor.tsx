import { useState } from "react";
import { askAi } from "../../../ai/client";
import { aiEnabled } from "../../../ai/config";
import { buildTopicContext, type TutorMode } from "../../../ai/topicContext";
import { LIMITS, type AiResult } from "../../../ai/protocol";
import { AiBox } from "../../../components/AiLabel";
import { Markdown } from "../../../ai/markdown";
import type { LegacyTopicLesson } from "../../../content/academy2/p1/types";
import type { TopicLesson } from "../../../content/academy2/teaching/schema";
import { findP1Lesson } from "../../../content/academy2/p1";
import { enhanceLesson } from "../../../content/academy2/teaching/p1";
import { findKnowledge } from "../../../content/academy2/knowledgeRegistry";
import { usePreferences } from "../../../preferences/store";
import { AiError } from "../../prompt-lab/AiError";

const englishTemplates: Record<TutorMode, [label: string, prompt: string]> = {
  解释知识: ["Explain a concept", "Use a fresh example to explain the concept and state when it applies."],
  解释推导: ["Explain a derivation", "Identify the starting definition and justify each important step."],
  答题提示: ["Get a hint", "Give only the first step and a way to check it."],
};

export default function TopicTutor({
  id,
  experiment,
  lesson,
  initialOpen,
  englishTitle,
}: {
  id: string;
  lesson?: { base:LegacyTopicLesson; lesson:TopicLesson };
  initialOpen?: boolean;
  englishTitle?: string;
  experiment?: { title: string; objective: string };
}) {
  const [mode, setMode] = useState<TutorMode>("解释知识");
  const [question, setQuestion] = useState(""),
    [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AiResult>();
  const prefs = usePreferences();
  const legacy = lesson?.base ?? findP1Lesson(id),
    location = findKnowledge(id);
  if (!legacy || !location || !prefs.showAiLinks) return null;
  return (
    <details className="a2-panel study-tutor" open={initialOpen}>
      <summary>{"Lesson AI tutor"}</summary>
      {aiEnabled() ? (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (busy) return;
            setBusy(true);
            setResult(undefined);
            try {
              setResult(
                await askAi({
                  kind: "tutor",
                  lessonTitle: englishTitle ?? location.title,
                  context: buildTopicContext(legacy, lesson?.lesson ?? enhanceLesson(id), mode, experiment),
                  question: (englishTemplates[mode][1] + " " + question.trim()).slice(0, LIMITS.question),
                }),
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            {"Help mode"}
            <select value={mode} onChange={(e) => setMode(e.target.value as TutorMode)}>
              {Object.keys(englishTemplates).map((name) => (
                <option key={name} value={name}>{englishTemplates[name as TutorMode][0]}</option>
              ))}
            </select>
          </label>
          <label>
            {"Your question"}
            <textarea
              rows={3}
              maxLength={LIMITS.question - 70}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </label>
          <p>{"The tutor receives your question and public teaching context. Notes, submitted answers, and grades stay on this device."}</p>
          <button className="btn secondary" disabled={busy} type="submit">
            {busy ? "Requesting…" : "Ask the AI tutor"}
          </button>
        </form>
      ) : (
        <p>{"AI is unavailable here. Derivations, exercise feedback, and labs are still available."}</p>
      )}
      {result?.ok && result.kind === "tutor" && (
        <AiBox title={"AI-generated"} model={result.model}>
          <Markdown text={result.text} />
        </AiBox>
      )}
      {result && !result.ok && <AiError error={result} />}
    </details>
  );
}
