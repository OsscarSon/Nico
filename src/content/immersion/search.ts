import MiniSearch from "minisearch";
import { equivalentSenses, mergeEquivalentSenses } from "./equivalentSenses";
import type { VocabularyDomain, VocabularySense } from "./vocabulary";

export function normalizeVocabulary(text: string): string {
  return text.normalize("NFKC").toLowerCase().replace(/[‐‑‒–—−-]/g, " ").replace(/\s+/g, " ").trim();
}

const han = /^\p{Script=Han}+$/u;
const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("zh", { granularity: "word" }) : undefined;

function tokens(text: string, indexing = false): string[] {
  return (normalizeVocabulary(text).match(/\p{Script=Han}+|[\p{L}\p{N}]+(?:\+\+|#)?/gu) ?? []).flatMap(word => {
    if (!han.test(word)) return [word];
    const chars = Array.from(word);
    const bigrams = chars.slice(1).map((next, i) => chars[i] + next);
    const words = segmenter ? [...segmenter.segment(word)].filter(piece => piece.isWordLike).map(piece => piece.segment) : [];
    return [...new Set(indexing ? [word, ...words, ...bigrams] : (words.length ? words : bigrams.length ? bigrams : [word]))];
  });
}

type Document = {
  id: string;
  term: string;
  aliases: string;
  chinese: string;
  definition: string;
  example: string;
};
type Ranked = { sense: VocabularySense; score: number };
type SearchScope = {
  domain?: VocabularyDomain;
  topic?: string;
  contextDomain?: VocabularyDomain;
  context?: string;
};
type VocabularyIndex = {
  engine: MiniSearch<Document>;
  byId: ReadonlyMap<string, VocabularySense>;
  byExact: ReadonlyMap<string, readonly Ranked[]>;
  ordered: readonly VocabularySense[];
};

const indices = new WeakMap<readonly VocabularySense[], VocabularyIndex>();
export function indexVocabulary(senses: readonly VocabularySense[]): VocabularyIndex {
  const cached = indices.get(senses);
  if (cached) return cached;

  const merged = mergeEquivalentSenses(senses);
  const byId = new Map(merged.map(sense => [sense.id, sense]));
  for (const [alias, canonical] of Object.entries(equivalentSenses)) {
    const sense = byId.get(canonical);
    if (sense) byId.set(alias, sense);
  }
  const byExact = new Map<string, Ranked[]>();
  const documents = merged.map(sense => {
    const aliases = [...new Set([...sense.aliases, sense.abbreviation ?? ""].map(normalizeVocabulary).filter(Boolean))];
    const term = normalizeVocabulary(sense.term);
    const chinese = normalizeVocabulary(sense.meaningZh);
    const ranks = new Map(aliases.map(alias => [alias, 110]));
    ranks.set(term, 120);
    ranks.set(chinese, 120);
    for (const [key, score] of ranks) {
      const hit = { sense, score };
      const current = byExact.get(key);
      if (current) current.push(hit);
      else byExact.set(key, [hit]);
    }
    return { id: sense.id, term, aliases: aliases.join(" "), chinese, definition: sense.definitionEn, example: sense.exampleEn };
  });
  const ordered = [...merged].sort(compareSenses);
  let engine: MiniSearch<Document> | undefined;
  const index = {
    get engine() {
      // Reading assistance uses exact matches and can skip the full-text postings.
      if (!engine) {
        engine = new MiniSearch<Document>({
          fields: ["term", "aliases", "chinese", "definition", "example"],
          tokenize: text => tokens(text, true),
          processTerm: term => term,
        });
        engine.addAll(documents);
      }
      return engine;
    },
    byId, byExact, ordered,
  };
  indices.set(senses, index);
  return index;
}

function compareSenses(a: VocabularySense, b: VocabularySense) {
  return a.term.localeCompare(b.term, "en") || a.id.localeCompare(b.id, "en");
}

function belongsTo(sense: VocabularySense, domain: VocabularyDomain) {
  return sense.domain === domain || sense.alsoIn?.includes(domain);
}

function contextualize(results: readonly Ranked[], scope: SearchScope, query: string) {
  const contextWords = new Set(tokens(scope.context ?? "").filter(word => word.length >= 4 && word !== query));
  return results.filter(({ sense }) => !scope.domain || belongsTo(sense, scope.domain)).map(({ sense, score }) => {
    if (sense.domain === scope.contextDomain) score += 4;
    else if (scope.contextDomain && sense.alsoIn?.includes(scope.contextDomain)) score += 2;
    if (scope.topic && sense.topicIds.includes(scope.topic)) score += 10;
    if (contextWords.size) {
      const cues = new Set(tokens([sense.definitionEn, sense.exampleEn, ...sense.aliases].join(" ")));
      score += Math.min(6, [...contextWords].filter(word => cues.has(word)).length * 2);
    }
    return { sense, score };
  }).sort((a, b) => b.score - a.score || compareSenses(a.sense, b.sense));
}

const spellingFields = ["term", "aliases"];
export function vocabularySuggestions(index: VocabularyIndex, query: string, scope: SearchScope = {}) {
  const term = normalizeVocabulary(query);
  if (!/^[a-z]{5,40}$/.test(term) || index.byExact.has(term)) return [];
  const matches = index.engine.search(term, { fields: spellingFields, fuzzy: 1, tokenize: value => [value] });
  // An adjacent transposition takes two Levenshtein edits. Try only that specific operation.
  for (let i = 1; i < term.length; i++) {
    if (term[i - 1] === term[i]) continue;
    const swapped = term.slice(0, i - 1) + term[i] + term[i - 1] + term.slice(i + 1);
    matches.push(...index.engine.search(swapped, { fields: spellingFields, tokenize: value => [value] }));
  }
  const ids = [...new Set(matches.map(match => String(match.id)))];
  const ranked = contextualize(ids.flatMap(id => {
    const sense = index.byId.get(id);
    return sense ? [{ sense, score: 50 }] : [];
  }), scope, term);
  return ranked.slice(0, 12);
}

export function searchVocabulary(index: VocabularyIndex, query: string, scope: SearchScope = {}) {
  const term = normalizeVocabulary(query.slice(0, 160));
  if (!term) return index.ordered.filter(sense => !scope.domain || belongsTo(sense, scope.domain)).map(sense => ({ sense, score: 1 }));

  const exact = index.byExact.get(term) ?? [];
  const matched = new Map(exact.map(hit => [hit.sense.id, hit]));
  const terms = tokens(term);
  if (terms.length) {
    const canUseFullText = term.length >= 3 && !/^[A-Z]{2,4}$/.test(query.trim());
    const found = index.engine.search(term, {
      tokenize: value => tokens(value).slice(0, 12),
      combineWith: "AND",
      fields: canUseFullText ? undefined : ["term", "aliases", "chinese"],
      prefix: word => word.length >= 2,
      boost: { term: 6, aliases: 4, chinese: 5, definition: 1, example: 0.6 },
    });
    for (const hit of found) {
      const id = String(hit.id);
      const sense = index.byId.get(id);
      if (!sense || matched.has(id)) continue;
      const starts = [sense.term, sense.meaningZh, ...sense.aliases, sense.abbreviation ?? ""].some(label => normalizeVocabulary(label).startsWith(term));
      const score = (starts ? 75 : 20) + Math.min(15, hit.score);
      matched.set(id, { sense, score });
    }
  }
  const ranked = contextualize([...matched.values()], scope, term);
  return ranked.length ? ranked : vocabularySuggestions(index, term, scope);
}

export function exactVocabulary(index: VocabularyIndex, text: string, domain?: VocabularyDomain, topic?: string, context?: string) {
  const term = normalizeVocabulary(text);
  return contextualize(index.byExact.get(term) ?? [], { contextDomain: domain, topic, context }, term).map(entry => entry.sense);
}

export function glossaryInContext(index: VocabularyIndex, text: string, scope: SearchScope) {
  // Match complete one-to-six-word spans. Prefer longer reviewed terms to avoid sending unrelated glosses.
  const words = normalizeVocabulary(text).match(/[a-z0-9]+(?:\+\+|#)?/g) ?? [];
  const matches = new Map<string, VocabularySense>();
  for (let start = 0; start < words.length && matches.size < 6; start++) {
    for (let length = Math.min(6, words.length - start); length > 0; length--) {
      const span = words.slice(start, start + length).join(" ");
      const choices = exactVocabulary(index, span, scope.contextDomain, scope.topic, scope.context ?? text);
      if (!choices.length) continue;
      const candidate = choices[0]!;
      const domainMatch = scope.contextDomain && belongsTo(candidate, scope.contextDomain) && choices.slice(1).every(other => !belongsTo(other, scope.contextDomain!));
      const topicMatch = scope.topic && candidate.topicIds.includes(scope.topic);
      if (choices.length === 1 || domainMatch || topicMatch) {
        matches.set(candidate.id, candidate);
      }
      start += length - 1;
      break;
    }
  }
  return [...matches.values()];
}
