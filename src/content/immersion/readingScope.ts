import { getLesson } from "..";
import { findKnowledge } from "../academy2/knowledgeRegistry";
import { getAcademyCourse, primaryLocation } from "../academy2/model";
import type { VocabularyDomain } from "./vocabulary";

const legacyDomains: Readonly<Record<string, VocabularyDomain>> = {
  a: "systems", b: "programming", c: "ai", d: "applied", e: "data-science", f: "applied", m: "mathematics",
};

export function readingScope(kind: "topic" | "legacy" | "course", id: string) {
  const lookup = kind === "legacy" && id === "a21" ? "a21-http-status"
    : kind === "legacy" && id === "a22" ? "a22-error-logs" : id;
  const topic = kind === "topic" ? findKnowledge(lookup) : undefined;
  const legacy = kind === "legacy" ? getLesson(lookup) : undefined;
  const domain = topic ? getAcademyCourse(topic.course)?.domain
    : legacy ? primaryLocation(lookup)?.course.domain ?? legacyDomains[legacy.track]
    : kind === "course" ? getAcademyCourse(lookup)?.domain : undefined;
  return domain ? {
    "data-immersion-reading": "nico-2.0-source",
    "data-immersion-topic": lookup,
    "data-immersion-domain": domain,
  } : undefined;
}
