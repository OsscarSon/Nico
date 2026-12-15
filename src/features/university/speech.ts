/**
 * 安全调用浏览器内置 Web Speech API 朗读英文单词或短语（不支持时静默返回 false）。
 */
export function speakEnglish(text: string, rate = 1): boolean {
  const clean = text.replace(/`/g, "").replace(/\s+/g, " ").trim();
  if (!clean) return false;
  if (
    typeof window === "undefined" ||
    typeof window.speechSynthesis === "undefined" ||
    typeof SpeechSynthesisUtterance === "undefined"
  ) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean.slice(0, 180));
    utterance.lang = "en-US";
    utterance.rate = Math.min(1.3, Math.max(0.6, rate));
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
