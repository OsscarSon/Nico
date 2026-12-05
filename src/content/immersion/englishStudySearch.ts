import { studyCatalogue } from "../academy2/teaching/library";
import { loadTopicEditions, topicEditionTitle } from "./topicEditions";
import { vocabularyDomains, type VocabularyDomain } from "./vocabulary";

type SearchEntry = ReturnType<typeof studyCatalogue>["search"][number];
let index: Promise<SearchEntry[]> | undefined;

export function englishStudySearch() {
  return (index ??= Promise.all(
    (Object.keys(vocabularyDomains) as VocabularyDomain[]).filter(domain => domain !== "academic").map(loadTopicEditions),
  ).then(packs => {
    const copies = new Map(packs.flatMap(pack => Object.entries(pack)));
    return studyCatalogue().search.flatMap(entry => {
      const id = entry.id.split(":")[0]!;
      const copy = copies.get(id);
      if (!copy) return [];
      // Match only source fields already present in the study index.
      const english = Object.entries(copy)
        .filter(([source]) => source.length >= 8 && entry.body.includes(source))
        .map(([, translation]) => translation);
      const title = topicEditionTitle(id) ?? entry.title;
      return english.length || title !== entry.title ? [{ ...entry, title, body: english.join(" ") }] : [];
    });
  }).catch((error: unknown) => {
    index = undefined;
    throw error;
  }));
}
