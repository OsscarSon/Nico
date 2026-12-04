export const foundationStatsIds = [
  "fs-population", "fs-variables", "fs-scales", "fs-mean", "fs-median", "fs-mode", "fs-variance",
  "fs-sd", "fs-quartiles", "fs-percentiles", "fs-outliers", "fs-counting", "fs-probability",
  "fs-conditional", "fs-bayes", "fs-correlation", "fs-charts",
] as const;
export type FoundationStatsId = typeof foundationStatsIds[number];

export const foundationStatsTitles = {
  "fs-population": "Populations and samples",
  "fs-variables": "Types of variables",
  "fs-scales": "Levels of measurement",
  "fs-mean": "The arithmetic mean",
  "fs-median": "The median",
  "fs-mode": "The mode",
  "fs-variance": "Variance",
  "fs-sd": "Standard deviation",
  "fs-quartiles": "Quartiles and the interquartile range",
  "fs-percentiles": "Percentiles",
  "fs-outliers": "Outliers",
  "fs-counting": "Permutations and combinations",
  "fs-probability": "Basic probability rules",
  "fs-conditional": "Conditional probability and independence",
  "fs-bayes": "Bayes’ rule",
  "fs-correlation": "Pearson correlation",
  "fs-charts": "Choosing statistical charts",
} as const satisfies Record<FoundationStatsId, string>;
