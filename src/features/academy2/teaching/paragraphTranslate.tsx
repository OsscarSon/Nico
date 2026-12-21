import { createContext, useContext, useEffect, useRef, useState } from "react";
import { translateParagraphToZh } from "../../immersion/generalDict";
import { RichText } from "./math";

export const ParagraphTranslateContext = createContext(false);

type ParaResult = {
  text: string;
  source: "cached" | "online" | "offline-glossary";
};

const SOURCE_LABELS: Record<ParaResult["source"], string> = {
  online: "段落译文",
  cached: "已缓存译文",
  "offline-glossary": "离线关键词提示",
};

export function TranslatableParagraph({
  text,
  anchor,
}: {
  text: string;
  anchor: string;
}) {
  const enabled = useContext(ParagraphTranslateContext);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ParaResult | null>(null);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  if (!enabled || !/[A-Za-z]/.test(text)) {
    return (
      <p data-immersion-block={anchor} tabIndex={-1}>
        <RichText text={text} />
      </p>
    );
  }

  async function toggle() {
    if (open) {
      abortRef.current?.abort();
      abortRef.current = null;
      setBusy(false);
      setOpen(false);
      return;
    }
    setOpen(true);
    if (result) return;
    setError("");
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const translated = await translateParagraphToZh(text, controller.signal);
    if (controller.signal.aborted) return;
    abortRef.current = null;
    setBusy(false);
    if (translated) {
      setResult(translated);
    } else {
      setError("暂时无法获取本段译文，请检查网络或直接划选单词查询。");
    }
  }

  return (
    <div className={`uni-para-row${open ? " is-translated" : ""}`}>
      <div className="uni-para-en">
        <p data-immersion-block={anchor} tabIndex={-1}>
          <RichText text={text} />
        </p>
        <button
          type="button"
          className="uni-para-btn"
          aria-expanded={open}
          aria-label={open ? "收起本段中文译文" : "展开本段中文译文"}
          onClick={() => void toggle()}
        >
          {open ? "收起" : "译"}
        </button>
      </div>
      {open && (
        <aside
          className="uni-para-zh"
          lang="zh-Hans"
          aria-live="polite"
          data-immersion-exclude=""
        >
          <div className="uni-para-zh-head">
            <span className="uni-para-zh-tag">
              {busy ? "翻译中…" : result ? SOURCE_LABELS[result.source] : "提示"}
            </span>
            <button
              type="button"
              className="uni-para-zh-close"
              onClick={() => void toggle()}
            >
              收起
            </button>
          </div>
          {busy && <p className="uni-para-zh-loading">正在准备本段中文…</p>}
          {!busy && error && <p className="uni-para-zh-error">{error}</p>}
          {!busy && result && (
            <div className="uni-para-zh-body">
              {result.text.split("\n").map((line, i) => (
                <p key={i}>
                  <RichText text={line} />
                </p>
              ))}
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
