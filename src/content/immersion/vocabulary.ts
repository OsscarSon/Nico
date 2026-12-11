import { z } from "zod";

export const vocabularyDomains = {
  mathematics: "Mathematics",
  statistics: "Statistics",
  programming: "Programming",
  algorithms: "Algorithms",
  systems: "Computer Systems",
  "data-science": "Data Science",
  ai: "AI & Machine Learning",
  software: "Software Engineering",
  security: "Security & Research",
  applied: "Applied Computing",
  academic: "Academic English",
} as const;

export type VocabularyDomain = keyof typeof vocabularyDomains;
const domains = Object.keys(vocabularyDomains) as VocabularyDomain[];
const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,89}$/);
const label = z.string().trim().min(1).max(160);
const prose = z.string().trim().min(1).max(1200);
export const vocabularySenseSchema = z.object({
  id,
  term: label,
  domain: z.enum(domains),
  alsoIn: z.array(z.enum(domains)).max(10).optional(),
  partOfSpeech: label.optional(),
  definitionEn: prose,
  meaningZh: label,
  aliases: z.array(label).max(12),
  abbreviation: label.optional(),
  exampleEn: prose,
  relatedSenseIds: z.array(id).max(12),
  topicIds: z.array(id).max(20),
  sources: z.array(z.object({ title: label, url: z.url({ protocol: /^https$/ }), section: label.optional() })).min(1).max(5),
  reviewStatus: z.literal("editorial-reviewed"),
  revision: z.literal(1),
});
export type VocabularySense = z.infer<typeof vocabularySenseSchema>;
export const vocabularyRevision = 4;

export async function resetVocabularyCache() {
  vocabularyRequest = undefined;
  try {
    const cache = await caches.open("nico-immersion-v" + vocabularyRevision);
    const urls = (await cache.keys()).filter(request => /\/immersion\/[a-z-]+\.v[1234]\.json$/.test(new URL(request.url).pathname));
    await Promise.all(urls.map(request => cache.delete(request)));
  } catch { /* Browsers without Cache Storage can still retry online. */ }
}

let vocabularyRequest: Promise<VocabularySense[]> | undefined;

export function loadVocabulary(): Promise<VocabularySense[]> {
  return (vocabularyRequest ??= Promise.all(
    domains.map(async domain => {
      const url = import.meta.env.BASE_URL + "immersion/" + domain + ".v" + vocabularyRevision + ".json";
      const response = await fetch(url, { credentials: "same-origin" });
      if (!response.ok) throw new Error("Vocabulary download failed");
      const senses = z.array(vocabularySenseSchema).max(1200).parse(await response.json());
      if (senses.some(sense => sense.domain !== domain)) throw new Error("Vocabulary shard domain mismatch");
      return senses;
    }),
  ).then(shards => {
    const entries = shards.flat();
    const ids = new Set(entries.map(sense => sense.id));
    if (ids.size !== entries.length || entries.some(sense => sense.relatedSenseIds.some(related => !ids.has(related)))) {
      throw new Error("Invalid vocabulary sense references");
    }
    return entries;
  }).catch((error: unknown) => {
    vocabularyRequest = undefined;
    throw error;
  }));
}
