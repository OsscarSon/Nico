import { createContext } from "react";

export type TermHighlightItem = {
  term: string;
  zh: string;
  desc: string;
};

export type TextHighlightSegment =
  | { kind: "text"; value: string }
  | { kind: "term"; value: string; item: TermHighlightItem };

function escapeRegex(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * 纯函数：按词边界把纯文本中的核心英文术语切分为可点按的高亮片段（优先匹配更长词组，不使用 innerHTML）。
 */
export function splitHighlightedTerms(
  text: string,
  terms: readonly TermHighlightItem[],
): TextHighlightSegment[] {
  if (!text || terms.length === 0) {
    return [{ kind: "text", value: text }];
  }

  const byKey = new Map<string, TermHighlightItem>();
  const patterns: string[] = [];
  const sorted = [...terms].sort((a, b) => b.term.length - a.term.length);

  for (const item of sorted) {
    const clean = item.term.replace(/`/g, "").replace(/\([^)]*\)/g, "").trim();
    if (clean.length < 3 || clean.length > 60) continue;
    const key = clean.toLowerCase();
    if (byKey.has(key)) continue;
    byKey.set(key, { ...item, term: clean });
    patterns.push(escapeRegex(clean));
  }

  if (patterns.length === 0) {
    return [{ kind: "text", value: text }];
  }

  const re = new RegExp(`\\b(${patterns.join("|")})\\b`, "gi");
  const out: TextHighlightSegment[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match.index > cursor) {
      out.push({ kind: "text", value: text.slice(cursor, match.index) });
    }
    const matched = match[0];
    const item = byKey.get(matched.toLowerCase());
    if (item) {
      out.push({ kind: "term", value: matched, item });
    } else {
      out.push({ kind: "text", value: matched });
    }
    cursor = match.index + matched.length;
  }

  if (cursor < text.length) {
    out.push({ kind: "text", value: text.slice(cursor) });
  }

  return out.length > 0 ? out : [{ kind: "text", value: text }];
}

export const TermHighlightContext = createContext<{
  enabled: boolean;
  terms: readonly TermHighlightItem[];
  onSelect: (item: TermHighlightItem) => void;
}>({
  enabled: false,
  terms: [],
  onSelect: () => undefined,
});
