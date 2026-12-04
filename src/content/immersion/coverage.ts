export const editionIds = ["fm-sets", "fm-numbers", "is-clt"] as const;
export type EditionId = typeof editionIds[number];
export function hasEnglishEdition(id: string): id is EditionId {
  return editionIds.some(value => value === id);
}

export const englishTitles = {
  "fm-sets": "Sets and membership",
  "fm-numbers": "Number systems",
  "is-clt": "Central limit theorem",
} as const satisfies Record<EditionId, string>;

export const englishPractice = {
  "fm-sets": [
    ["How many elements are in the set $\\{1,2,2,3\\}$?", "Count each distinct element once."],
    ["Group A has 15 members and group B has 12. Five belong to both. How many belong to at least one group?", "Subtract the five people counted twice from 27."],
    ["Out of 40 people, 17 belong to group A, 18 belong to group B, and seven belong to both. How many belong to neither?", "The union has 28 members. Subtract this from 40."],
    ["Twenty people belong to at least one of two groups. Eight belong only to A, and nine belong only to B. How many belong to both?", "The union consists of three disjoint parts. Subtract the two exclusive groups from 20."],
  ],
  "fm-numbers": [
    ["Is $-8$ an integer? Answer yes or no.", "The integers include negative whole numbers.", ["yes"]],
    ["Write $0.\\overline{6}$ as a fraction in lowest terms. What is its denominator?", "If $x=0.\\overline{6}$, then $9x=6$, so $x=2/3$."],
    ["Write 0.125 as a fraction in lowest terms. What is its denominator?", "$125/1000=1/8$."],
    ["Write $0.\\overline{45}$ as a fraction in lowest terms. What is its denominator?", "If $x=0.\\overline{45}$, then $99x=45$, so $x=5/11$."],
  ],
  "is-clt": [
    ["What is the center of the limiting standard normal distribution in the central limit theorem?", "Centering subtracts the population mean before scaling. The limiting distribution has mean zero."],
    ["A sample of 36 independent observations has population standard deviation 12. What is the standard error of the sample mean?", "$12/\\sqrt{36}=2$."],
    ["For 100 independent Bernoulli trials with success probability 0.5, the observed proportion is 0.60. What is its standardized value?", "The standard error is 0.05, so $(0.60-0.50)/0.05=2$."],
    ["The population standard deviation is 8 and the sample size is 64. The mean of this independent sample is 2 above the population mean. What is its standardized value?", "The standard error is 1, so a difference of 2 is two standard errors."],
  ],
} as const satisfies Record<EditionId, readonly (readonly [string, string, (readonly string[])?])[]>;
