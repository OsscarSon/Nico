import { useEffect, useRef, useState } from "react";
import { askAi } from "../../ai/client";
import { aiEnabled } from "../../ai/config";
import { parseJsonLoose } from "../../ai/guard";
import { feedbackOutputSchema, feedbackRequestSchema } from "../../ai/immersionProtocol";
import { usePreferences } from "../../preferences/store";

export default function EnglishFeedback({ topic, task, answer }: { topic: string; task: string; answer: string }) {
  const { showAiLinks } = usePreferences();
  const enabled = showAiLinks && aiEnabled();
  const payload = answer.trim();
  const [feedback, setFeedback] = useState<{
    answer: string;
    technical: string;
    expression: string;
  }>();
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  async function requestFeedback() {
    const parsed = feedbackRequestSchema.safeParse({ kind: "english-feedback", topic, task, answer: payload });
    if (!enabled || !parsed.success || active.current) return;
    const request = new AbortController();
    active.current = request;
    setFeedback(undefined);
    setStatus("Requesting feedback…");
    setPending(true);
    try {
      const response = await askAi(parsed.data, { signal: request.signal });
      if (request.signal.aborted) return;
      const verified = response.ok && response.kind === "english-feedback" && feedbackOutputSchema.safeParse(parseJsonLoose(response.text));
      if (verified && verified.success) {
        setFeedback({ ...verified.data, answer: payload });
        setStatus("");
      } else {
        setStatus("Feedback is unavailable. Your draft is still here.");
      }
    } finally {
      if (active.current === request) active.current = null;
      if (!request.signal.aborted) setPending(false);
    }
  }

  return <div lang="en" className="immersion-english-feedback" data-immersion-exclude>
    <p>{enabled ? "Request feedback sends only the public question and this draft to the configured AI service." : "AI feedback is unavailable. You can still work on your explanation here."}</p>
    {enabled && payload.length > 1800 && <p>Use up to 1,800 characters when requesting feedback.</p>}
    <button className="btn secondary" type="button" onClick={() => void requestFeedback()}
      disabled={!enabled || !payload || pending || payload.length > 1800 || task.trim().length > 600}>Request feedback</button>
    {status && <p role="status">{status}</p>}
    {feedback && <div aria-live="polite">
      <p className="muted">{payload === feedback.answer ? "AI-assisted feedback · separate from mastery" : "AI-assisted feedback on your previous draft · separate from mastery"}</p>
      <h3>Technical Correctness</h3><p>{feedback.technical}</p>
      <h3>English Expression</h3><p>{feedback.expression}</p>
    </div>}
  </div>;
}
