import { changeStudy } from "../../progress/study";

export function saveSense(id: string, active: boolean, personal?: { term: string; topic: string }) {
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
