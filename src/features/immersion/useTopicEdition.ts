import { useEffect, useState } from "react";
import { editionText, hasTopicEdition, loadTopicEditions, topicCopyRevision } from "../../content/immersion/topicEditions";
import type { VocabularyDomain } from "../../content/immersion/vocabulary";
import type { LocalizeText, TopicCopy } from "../../content/immersion/topicCopy";

const originalText = (value: string) => value;

export type TopicEdition = {
  copy: TopicCopy | undefined;
  text: LocalizeText;
  pending: boolean;
  unavailable: boolean;
  revision?: string;
};

export function useTopicEdition(id: string, domain?: VocabularyDomain): TopicEdition {
  const available = Boolean(domain && hasTopicEdition(id));
  const [loaded, setLoaded] = useState<{ id: string; copy?: TopicCopy }>();
  useEffect(() => {
    if (!domain || !available) return;
    let active = true;
    void loadTopicEditions(domain).then(editions => {
      if (active) setLoaded({ id, copy: Object.hasOwn(editions, id) ? editions[id] : undefined });
    }).catch(() => { if (active) setLoaded({ id }); });
    return () => { active = false; };
  }, [available, domain, id]);

  const current = loaded?.id === id ? loaded : undefined;
  const copy = current?.copy;
  return copy
    ? { copy, revision: topicCopyRevision, text: source => editionText(copy, source), pending: false, unavailable: false }
    : { copy, text: originalText, pending: available && !current, unavailable: available && Boolean(current) };
}
