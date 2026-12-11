import { aiArt } from "../../ai/art";
import type { AiErrorCode, AiFail } from "../../ai/protocol";
import { Feedback } from "../../components/ui";
import { artUrl } from "../../art";

const explanation: Record<AiErrorCode, string> = {
  disabled: "AI service unavailable. Local checks still work.",
  not_configured: "The AI service has not been configured.",
  origin_forbidden: "This site is not authorized to use the AI service.",
  bad_request: "The AI service rejected this request. Try a shorter prompt.",
  rate_limited: "Too many requests. Wait before trying again.",
  quota_exhausted: "You've used today's AI quota. Try again tomorrow.",
  upstream_error: "The AI service returned an error. Try again later.",
  timeout: "The AI service did not respond in time. You can retry.",
  bad_output: "The response could not be used. You can retry.",
  network: "The AI service could not be reached. Check your connection and try again.",
};

export function AiError({ error }: { error: AiFail }) {
  return (
    <>
      {error.code === "quota_exhausted" && aiArt.quota && (
        <img className="empty-art" src={artUrl(aiArt.quota)} alt="" width={400} height={300} />
      )}
      <Feedback ok={false}>
        {explanation[error.code]}
        {error.retryAfterSec ? ` Try again in about ${error.retryAfterSec} seconds.` : ""}
      </Feedback>
    </>
  );
}
