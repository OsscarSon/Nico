export type GeneralWordEntry =
  | readonly [phonetic: string, zh: string]
  | readonly [phonetic: string, zh: string, en: string];

export type GeneralDictData = {
  version: 1;
  source: string;
  words: Record<string, GeneralWordEntry>;
  forms: Record<string, string>;
};

export type GeneralWordHit = {
  query: string;
  word: string;
  lemma?: string;
  phonetic: string;
  zh: string;
  en?: string;
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "of",
  "to",
  "in",
  "is",
  "are",
  "was",
  "were",
  "be",
  "for",
  "and",
  "or",
  "on",
  "at",
  "by",
  "as",
  "it",
  "its",
  "this",
  "that",
  "with",
  "from",
  "into",
  "then",
  "than",
]);

function stemCandidates(base: string): string[] {
  const out = new Set<string>([base]);
  if (base.length > 4 && base.endsWith("ies")) out.add(base.slice(0, -3) + "y");
  if (base.length > 4 && base.endsWith("ces")) out.add(base.slice(0, -3) + "x");
  if (base.length > 4 && base.endsWith("es")) {
    out.add(base.slice(0, -2));
    out.add(base.slice(0, -1));
  }
  if (base.length > 3 && base.endsWith("s") && !base.endsWith("ss")) {
    out.add(base.slice(0, -1));
  }
  if (base.length > 4 && base.endsWith("ied")) out.add(base.slice(0, -3) + "y");
  if (base.length > 4 && base.endsWith("ed")) {
    const stem = base.slice(0, -2);
    out.add(stem);
    out.add(base.slice(0, -1));
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      out.add(stem.slice(0, -1));
    }
  }
  if (base.length > 5 && base.endsWith("ing")) {
    const stem = base.slice(0, -3);
    out.add(stem);
    out.add(stem + "e");
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      out.add(stem.slice(0, -1));
    }
  }
  if (base.length > 5 && base.endsWith("ly")) {
    out.add(base.slice(0, -2));
  }
  if (base.length > 4 && base.endsWith("er")) {
    out.add(base.slice(0, -2));
    out.add(base.slice(0, -1));
  }
  return [...out];
}

function resolveWordKey(dict: GeneralDictData, query: string, key: string): GeneralWordHit | null {
  const direct = Object.prototype.hasOwnProperty.call(dict.words, key)
    ? dict.words[key]
    : undefined;
  if (direct) {
    return {
      query,
      word: key,
      phonetic: direct[0],
      zh: direct[1],
      en: direct[2],
    };
  }
  const lemma = Object.prototype.hasOwnProperty.call(dict.forms, key)
    ? dict.forms[key]
    : undefined;
  if (lemma && Object.prototype.hasOwnProperty.call(dict.words, lemma)) {
    const entry = dict.words[lemma]!;
    return {
      query,
      word: key,
      lemma,
      phonetic: entry[0],
      zh: entry[1],
      en: entry[2],
    };
  }
  return null;
}

export function lookupGeneralWord(dict: GeneralDictData, rawText: string): GeneralWordHit | null {
  const cleaned = rawText.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "").trim();
  const base = cleaned.toLowerCase();
  if (!base || base.length > 48 || !/^[a-z][a-z'-]*$/.test(base)) return null;

  for (const candidate of stemCandidates(base)) {
    const hit = resolveWordKey(dict, cleaned, candidate);
    if (hit) {
      if (hit.word !== base && !hit.lemma) {
        return { ...hit, word: cleaned, lemma: hit.word };
      }
      return hit;
    }
  }
  return null;
}

export function lookupGeneralPhraseWords(
  dict: GeneralDictData,
  rawText: string,
  maxWords = 12,
): GeneralWordHit[] {
  const hits: GeneralWordHit[] = [];
  const seen = new Set<string>();
  for (const match of rawText.matchAll(/\b[A-Za-z][A-Za-z'-]{1,30}\b/g)) {
    const token = match[0];
    const lower = token.toLowerCase();
    if (STOP_WORDS.has(lower)) continue;
    const hit = lookupGeneralWord(dict, token);
    if (!hit) continue;
    const dedupeKey = hit.lemma ?? hit.word.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    hits.push(hit);
    if (hits.length >= maxWords) break;
  }
  return hits;
}

export function formatGeneralWordHit(hit: GeneralWordHit, mode: "Translate" | "Explain"): string {
  const head = [
    hit.word,
    hit.phonetic ? `/${hit.phonetic}/` : "",
    hit.lemma && hit.lemma !== hit.word.toLowerCase() ? `← ${hit.lemma}` : "",
  ]
    .filter(Boolean)
    .join(" ");
  if (mode === "Translate" || !hit.en) {
    return `${head}\n${hit.zh}`;
  }
  return `${head}\n${hit.zh}\n\nEnglish: ${hit.en}`;
}

export function parseMyMemoryResponse(payload: unknown, originalText: string): string | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as {
    responseStatus?: unknown;
    quotaFinished?: unknown;
    responseData?: { translatedText?: unknown };
  };
  if (record.responseStatus !== 200 || record.quotaFinished === true) return null;
  const translated = record.responseData?.translatedText;
  if (typeof translated !== "string") return null;
  const trimmed = translated.trim();
  if (
    !trimmed ||
    trimmed.startsWith("MYMEMORY WARNING") ||
    trimmed.startsWith("PLEASE SELECT")
  ) {
    return null;
  }
  if (trimmed.toLowerCase() === originalText.trim().toLowerCase()) return null;
  return trimmed;
}

let cachedDictPromise: Promise<GeneralDictData | null> | undefined;

export function loadGeneralDict(): Promise<GeneralDictData | null> {
  return (cachedDictPromise ??= (async () => {
    const url = import.meta.env.BASE_URL + "immersion/general-en-zh.v1.json";
    try {
      const response = await fetch(url, { credentials: "same-origin" });
      if (!response.ok) return null;
      const data = (await response.json()) as Partial<GeneralDictData>;
      if (!data || data.version !== 1 || !data.words || !data.forms) return null;
      try {
        const cache = await caches.open("nico-immersion-general-v1");
        void cache.add(url).catch(() => undefined);
      } catch {
        /* Cache Storage optional */
      }
      return data as GeneralDictData;
    } catch {
      cachedDictPromise = undefined;
      return null;
    }
  })());
}

export async function translateOnlineFree(
  text: string,
  signal?: AbortSignal,
): Promise<string | null> {
  const snippet = text.replace(/\s+/g, " ").trim().slice(0, 450);
  if (!snippet) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort, { once: true });
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(snippet)}&langpair=en|zh-CN`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    const json: unknown = await response.json();
    return parseMyMemoryResponse(json, snippet);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", onAbort);
  }
}

export function protectInlineMath(text: string): { masked: string; tokens: string[] } {
  const tokens: string[] = [];
  const masked = text.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+?\$|`[^`\n]+?`/g, (match) => {
    const id = tokens.length;
    tokens.push(match);
    return `[[M${id}]]`;
  });
  return { masked, tokens };
}

export function restoreInlineMath(translated: string, tokens: readonly string[]): string {
  return translated.replace(/\[\[\s*M\s*(\d+)\s*\]\]/gi, (raw, idxStr: string) => {
    const idx = Number(idxStr);
    return idx >= 0 && idx < tokens.length ? tokens[idx]! : raw;
  });
}

const PARA_CACHE_KEY = "nico-para-zh-v1";
const PARA_CACHE_MAX = 300;

function readParaCache(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PARA_CACHE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function writeParaCache(key: string, value: string): void {
  try {
    const cache = readParaCache();
    delete cache[key];
    cache[key] = value;
    const keys = Object.keys(cache);
    while (keys.length > PARA_CACHE_MAX) {
      const oldest = keys.shift();
      if (oldest) delete cache[oldest];
    }
    localStorage.setItem(PARA_CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* Storage optional */
  }
}

function chunkMaskedText(masked: string, maxLen = 400): string[] {
  const trimmed = masked.replace(/\s+/g, " ").trim();
  if (trimmed.length <= maxLen) return trimmed ? [trimmed] : [];
  const sentences = trimmed.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if (!current) {
      current = s;
    } else if (current.length + 1 + s.length <= maxLen) {
      current += " " + s;
    } else {
      chunks.push(current);
      current = s;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export async function translateParagraphToZh(
  text: string,
  signal?: AbortSignal,
): Promise<{ text: string; source: "cached" | "online" | "offline-glossary" } | null> {
  const cleanKey = text.replace(/\s+/g, " ").trim();
  if (!cleanKey) return null;

  const cached = readParaCache()[cleanKey];
  if (cached) return { text: cached, source: "cached" };

  const { masked, tokens } = protectInlineMath(cleanKey);
  const chunks = chunkMaskedText(masked, 400);
  if (chunks.length > 0) {
    const parts: string[] = [];
    let ok = true;
    for (const chunk of chunks) {
      const zh = await translateOnlineFree(chunk, signal);
      if (signal?.aborted) return null;
      if (!zh) {
        ok = false;
        break;
      }
      parts.push(zh);
    }
    if (ok && parts.length > 0) {
      const restored = restoreInlineMath(parts.join(""), tokens);
      writeParaCache(cleanKey, restored);
      return { text: restored, source: "online" };
    }
  }

  const dict = await loadGeneralDict();
  if (signal?.aborted) return null;
  if (dict) {
    const plain = masked.replace(/\[\[M\d+\]\]/g, " ");
    const hits = lookupGeneralPhraseWords(dict, plain, 8);
    if (hits.length > 0) {
      const lines = hits
        .map((h) => `• ${h.word}${h.phonetic ? ` /${h.phonetic}/` : ""}：${h.zh}`)
        .join("\n");
      return { text: lines, source: "offline-glossary" };
    }
  }
  return null;
}
