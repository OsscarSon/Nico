import index from "./topic-edition-index.json";
import type { TopicCopy } from "./topicCopy";
import { sharedTopicText } from "./commonTopicCopy";
import type { VocabularyDomain } from "./vocabulary";

export const topicCopyRevision = "topic-en1";

const topics: Readonly<Record<string, { title: string | null }>> = index;
export const topicEditionTitle = (id: string) => topics[id]?.title ?? undefined;
export const hasTopicEdition = (id: string) => Object.hasOwn(topics, id);

export type TopicEditions = Readonly<Record<string, TopicCopy>>;
const files = import.meta.glob<TopicEditions>("./topic-editions/*.json", { import: "default" });
const editions = new Map<VocabularyDomain, Promise<TopicEditions>>();

export function loadTopicEditions(domain: VocabularyDomain): Promise<TopicEditions> {
  const existing = editions.get(domain);
  if (existing) return existing;
  const load = files["./topic-editions/" + domain + ".json"];
  if (!load) return Promise.resolve({});
  const pending = load().catch((error: unknown) => {
    editions.delete(domain);
    throw error;
  });
  editions.set(domain, pending);
  return pending;
}

export function editionText(copy: TopicCopy, source: string) {
  return Object.hasOwn(copy, source) ? copy[source]! : sharedTopicText(source) ?? source;
}
