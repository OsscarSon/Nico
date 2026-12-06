import { canonicalSenseId, equivalentSenseIds } from "../../content/immersion/equivalentSenses";
import { changeStudy, type Study } from "../../progress/study";

export function senseIsSaved(vocabulary: Study["vocabulary"], id: string) {
  return equivalentSenseIds(id).flatMap(key => vocabulary?.[key] ?? []).sort((a, b) => b.at - a.at)[0]?.active ?? false;
}

export function saveSense(id: string, active: boolean, personal?: { term: string; topic: string }) {
  if (!personal) id = canonicalSenseId(id);
  return changeStudy(study => {
    const previous = study.vocabulary?.[id];
    if (personal && !previous && Object.values(study.vocabulary ?? {}).filter(entry => entry.personal).length >= 400) {
      throw new Error("Personal vocabulary is full");
    }
    return {
      ...study,
      vocabulary: { ...study.vocabulary, [id]: { ...previous, at: Date.now(), active, ...(personal && { personal }) } },
    };
  });
}
