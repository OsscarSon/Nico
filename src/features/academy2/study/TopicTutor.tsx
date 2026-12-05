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

const templates: Record<TutorMode, string> = {
  解释知识: "用一个新例子解释概念，并说明在哪些条件下适用。",
  解释推导: "说明应从哪一定义开始，以及每一步的重要依据。",
  答题提示: "请只给第一步的提示与自检方向，保留解答机会。",
};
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
  const caption = (en: string, zh: string) => englishTitle ? en : zh;
  return (
    <details className="a2-panel study-tutor" open={initialOpen}>
      <summary>{caption("Lesson AI tutor", "课内 AI 导师")}</summary>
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
                  question: (caption(englishTemplates[mode][1], templates[mode]) + " " + question.trim()).slice(0, LIMITS.question),
                }),
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            {caption("Help mode", "帮助方式")}
            <select value={mode} onChange={(e) => setMode(e.target.value as TutorMode)}>
              {Object.keys(templates).map((name) => (
                <option key={name} value={name}>{caption(englishTemplates[name as TutorMode][0], name)}</option>
              ))}
            </select>
          </label>
          <label>
            {caption("Your question", "补充问题")}
            <textarea
              rows={3}
              maxLength={LIMITS.question - 70}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </label>
          <p>{caption("The tutor receives your question and public teaching context. Notes, submitted answers, and grades stay on this device.", "只发送你填写的问题和公开教学上下文。笔记、提交答案和成绩保留在本机。")}</p>
          <button className="btn secondary" disabled={busy} type="submit">
            {busy ? caption("Requesting…", "正在请求…") : caption("Ask the AI tutor", "向 AI 导师提问")}
          </button>
        </form>
      ) : (
        <p>{caption("AI is unavailable here. Derivations, exercise feedback, and labs are still available.", "当前环境未配置 AI。仍可查看推导、练习反馈和实验。")}</p>
      )}
      {result?.ok && result.kind === "tutor" && (
        <AiBox title={caption("AI-generated", "AI 生成")} model={result.model}>
          <Markdown text={result.text} />
        </AiBox>
      )}
      {result && !result.ok && <AiError error={result} />}
    </details>
  );
}
