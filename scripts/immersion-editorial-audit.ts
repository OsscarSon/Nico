import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { editorialSources } from "./immersion-translation-inventory";
import { sharedTopicText } from "../src/content/immersion/commonTopicCopy";
import { findKnowledge } from "../src/content/academy2/knowledgeRegistry";
import { normalizeVocabulary } from "../src/content/immersion/search";
import { vocabularyDomains, vocabularyRevision, vocabularySenseSchema } from "../src/content/immersion/vocabulary";
import { canonicalSenseId, mergeEquivalentSenses } from "../src/content/immersion/equivalentSenses";
import type { TopicCopy } from "../src/content/immersion/topicCopy";

const editorialPath = "src/content/immersion/topic-editions";
const protectedInline = /```[^]*?```|`[^`\r\n]+`|(?<!\\)\$\$[^]*?(?<!\\)\$\$|(?<!\\)\$[^$\r\n]+(?<!\\)\$/g;
const cellAddress = /\$[A-Z]{1,3}\$?\d+|[A-Z]{1,3}\$\d+/g;
function protectedSpans(lessonId: string, text: string) {
  if (lessonId !== "e02-cell-references") return text.match(protectedInline);
  // In this spreadsheet lesson, dollar signs inside cell addresses lock rows or columns.
  return [
    text.match(cellAddress),
    text.replace(cellAddress, cell => cell.replaceAll("$", "＄")).match(protectedInline),
  ];
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function readEditorialPacks(inventory = editorialSources()) {
  const copies = new Map<string, { domain: string; fields: TopicCopy; total: number; mapped: number; shared: number }>();
  if (!existsSync(editorialPath)) return copies;
  for (const filename of readdirSync(editorialPath).filter(name => name.endsWith(".json")).sort()) {
    const domain = filename.slice(0, -".json".length);
    const pack = JSON.parse(readFileSync(editorialPath + "/" + filename, "utf8")) as Record<string, TopicCopy>;
    for (const [id, fields] of Object.entries(pack)) {
      const lesson = inventory[id];
      if (!lesson || lesson.domain !== domain || copies.has(id)) throw Error("Invalid editorial lesson scope " + domain + "/" + id);
      const originals = new Set(lesson.source);
      let mapped = 0;
      for (const [source, translation] of Object.entries(fields)) {
        if (!originals.has(source)) throw Error("Stale or unrecognized source field in " + id + ": " + source.slice(0, 100));
        if (typeof translation !== "string" || !translation.trim() || translation === source || !/[A-Za-z]/.test(translation)) {
          throw Error("English editorial field missing in " + id + ": " + source.slice(0, 100));
        }
        if (!same(protectedSpans(id, source), protectedSpans(id, translation))) {
          throw Error("A protected code or math span changed in " + id + ": " + source.slice(0, 100));
        }
        mapped++;
      }
      if (!mapped) throw Error("Empty editorial lesson " + id);
      const shared = lesson.source.filter(source => !Object.hasOwn(fields, source) && sharedTopicText(source)).length;
      copies.set(id, { domain, fields, total: originals.size, mapped, shared });
    }
  }
  return copies;
}

export function auditEditorial(write: boolean) {
  const packs = readEditorialPacks();
  const dictionary = new Map<string, string>();
  const surface = new Map<string, string[]>();
  const domains = Object.keys(vocabularyDomains);
  const senses = domains.flatMap(domain => {
    const file = `public/immersion/${domain}.v${vocabularyRevision}.json`;
    return (JSON.parse(readFileSync(file, "utf8")) as unknown[]).map(row => {
      const entry = vocabularySenseSchema.parse(row);
      if (entry.domain !== domain || dictionary.has(entry.id)) throw Error("Invalid vocabulary scope or duplicate ID " + entry.id);
      dictionary.set(entry.id, domain);
      const key = normalizeVocabulary(entry.term) + " / " + normalizeVocabulary(entry.meaningZh);
      const sameSurface = surface.get(key) ?? [];
      sameSurface.push(entry.id);
      surface.set(key, sameSurface);
      for (const topic of entry.topicIds) if (!findKnowledge(topic)) throw Error("Unknown vocabulary topic " + topic);
      return entry;
    });
  });
  for (const entry of senses) {
    for (const id of entry.relatedSenseIds) if (!dictionary.has(id)) throw Error("Unknown related sense " + entry.id + " → " + id);
  }
  const counts = domains.map(domain => {
    const entries = senses.filter(sense => sense.domain === domain);
    const lessons = [...packs.entries()].filter(([, pack]) => pack.domain === domain);
    const topics = lessons.filter(([id]) => findKnowledge(id));
    return {
      domain, senses: entries.length,
      topicLinks: new Set(entries.flatMap(entry => entry.topicIds)).size,
      sourceURLs: new Set(entries.flatMap(entry => entry.sources.map(ref => ref.url))).size,
      topicEditions: topics.length,
      legacyEditions: lessons.length - topics.length,
      authoredFields: lessons.reduce((sum, [, pack]) => sum + pack.mapped, 0),
    };
  });
  const duplicateKeys = [...surface.entries()].filter(([, group]) => group.length > 1).map(([label, ids]) => {
    const canonical = [...new Set(ids.map(canonicalSenseId))];
    return { label, ids, ...(canonical.length === 1 ? { canonical: canonical[0] } : {}) };
  });
  const report = { senses: senses.length, searchableSenses: mergeEquivalentSenses(senses).length, totalPacks: packs.size, domains: counts, duplicateKeys };
  if (write) writeFileSync("docs/academy-2-1/EDITORIAL_INVENTORY.json", JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify(report));
}
