import type { VocabularySense } from "./vocabulary";

export const equivalentSenses = {
  "ai-regression-coefficient": "stat-regression-coefficient",
  "ai-ordinary-least-squares": "stat-least-squares",
  "ai-weighted-least-squares": "stat-weighted-least-squares",
  "ai-coefficient-of-determination": "stat-coefficient-determination",
} as const;

const aliasTarget: Readonly<Record<string, string>> = equivalentSenses;
const aliasByTarget = new Map<string, string>(Object.entries(equivalentSenses).map(([alias, id]) => [id, alias]));
export const canonicalSenseId = (id: string) => aliasTarget[id] ?? id;

export function equivalentSenseIds(id: string) {
  const canonical = canonicalSenseId(id);
  const alias = aliasByTarget.get(canonical);
  return alias ? [canonical, alias] : [canonical];
}

const clarifications: Readonly<Record<string, string>> = {
  "stat-weighted-least-squares": "A fitting method that minimizes the sum of squared residuals times their observation-specific, nonnegative weights. Zero weight omits an observation from the objective. Inverse error variances are a common choice when those variances are positive.",
  "stat-coefficient-determination": "One minus the residual sum of squares divided by the total sum of squares about the observed mean, when the denominator is positive. For ordinary least squares with an intercept evaluated on its fitting data, it is the fraction of response variation explained. On other data it can be negative.",
};

export function mergeEquivalentSenses(senses: readonly VocabularySense[]) {
  const byId = new Map(senses.map(sense => [sense.id, sense]));
  const unique = <T>(values: T[]) => [...new Set(values)];
  return senses.flatMap(sense => {
    const target = aliasTarget[sense.id];
    if (target && byId.has(target)) return [];
    const alias = aliasByTarget.get(sense.id);
    const other = alias && byId.get(alias);
    if (!other) return [sense];
    const sources = new Map([...sense.sources, ...other.sources].map(source => [source.url, source]));
    return [{
      ...sense,
      definitionEn: clarifications[sense.id] ?? sense.definitionEn,
      alsoIn: unique([...(sense.alsoIn ?? []), other.domain, ...(other.alsoIn ?? [])]),
      aliases: unique([...sense.aliases, ...other.aliases]),
      relatedSenseIds: unique([...sense.relatedSenseIds, ...other.relatedSenseIds].map(canonicalSenseId)).filter(id => id !== sense.id),
      topicIds: unique([...sense.topicIds, ...other.topicIds]),
      sources: [...sources.values()],
    }];
  });
}
