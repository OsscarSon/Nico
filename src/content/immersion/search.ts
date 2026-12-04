import type { VocabularyDomain, VocabularySense } from "./vocabulary";

export function normalizeVocabulary(text: string): string {
  return text.normalize("NFKC").toLowerCase().replace(/[‐‑‒–—−-]/g, " ").replace(/\s+/g, " ").trim();
}

const chinese = /\p{Script=Han}/u;
const segment = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("zh", { granularity: "word" }) : undefined;
function searchTokens(text: string) {
  return text.split(" ").flatMap(token => {
    if (!chinese.test(token) || token.length < 3) return [token];
    const segmented = segment && [...segment.segment(token)].filter(item => item.isWordLike).map(item => item.segment);
    return segmented?.length ? segmented : Array.from(token.slice(1), (_, i) => token.slice(i, i + 2));
  });
}

// Permit a single transposition, insertion, deletion, or substitution on longer words.
function nearWord(a: string, b: string): boolean {
  if (a.length < 5 || b.length < 5 || !/^[a-z]+$/.test(a) || !/^[a-z]+$/.test(b) || Math.abs(a.length - b.length) > 1) return false;
  const first = [...a].findIndex((character, i) => character !== b[i]);
  if (first < 0) return b.length === a.length + 1;
  if (a.length === b.length) {
    return a.slice(first + 1) === b.slice(first + 1) ||
      a[first] === b[first + 1] && a[first + 1] === b[first] && a.slice(first + 2) === b.slice(first + 2);
  }
  return a.length > b.length ? a.slice(first + 1) === b.slice(first) : b.slice(first + 1) === a.slice(first);
}
export type IndexedSense = {
  sense: VocabularySense;
  term: string;
  aliases: string[];
  words: string[];
  zh: string;
  description: string;
};
export function indexVocabulary(senses: readonly VocabularySense[]): IndexedSense[] {
  return senses.map(sense => {
    const term = normalizeVocabulary(sense.term);
    const aliases = [...sense.aliases, sense.abbreviation ?? ""].map(normalizeVocabulary).filter(Boolean);
    return {
      sense, term, aliases, words: [term, ...aliases].flatMap(value => value.split(" ")),
      zh: normalizeVocabulary(sense.meaningZh),
      description: normalizeVocabulary(sense.definitionEn + " " + sense.exampleEn),
    };
  });
}

export function searchVocabulary(
  index: readonly IndexedSense[],
  query: string,
  options: { domain?: VocabularyDomain; topic?: string; contextDomain?: VocabularyDomain } = {},
) {
  const term = normalizeVocabulary(query.slice(0, 160));
  const tokens = searchTokens(term).filter(Boolean).slice(0, 12);
  return index.flatMap(entry => {
    const { sense } = entry;
    if (options.domain && options.domain !== sense.domain) return [];
    let score = 0;
    if (!term) score = 1;
    else if (entry.term === term || entry.zh === term) score = 120;
    else if (entry.aliases.includes(term)) score = 110;
    else if (entry.term.startsWith(term) || entry.zh.startsWith(term) || entry.aliases.some(alias => alias.startsWith(term))) score = 80;
    else if (entry.words.some(word => nearWord(term, word))) score = 55;
    else if (term.length >= 3 && tokens.every(token => [entry.term, entry.zh, ...entry.aliases, entry.description].some(field => field.includes(token)))) score = 25;
    if (!score) return [];
    if (sense.domain === options.contextDomain) score += 4;
    if (options.topic && sense.topicIds.includes(options.topic)) score += 6;
    return [{ sense, score }];
  }).sort((a, b) => b.score - a.score || a.sense.term.localeCompare(b.sense.term, "en") || a.sense.id.localeCompare(b.sense.id, "en"));
}

export function exactVocabulary(index: readonly IndexedSense[], text: string, domain?: VocabularyDomain, topic?: string) {
  const term = normalizeVocabulary(text);
  return searchVocabulary(index.filter(entry => entry.term === term || entry.aliases.includes(term)), term, { contextDomain: domain, topic }).map(entry => entry.sense);
}
