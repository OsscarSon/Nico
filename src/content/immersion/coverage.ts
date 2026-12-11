import { foundationStatsIds, foundationStatsTitles } from "./foundationStatsTitles";
export type { FoundationStatsId } from "./foundationStatsTitles";

export const editionIds = [
  "fm-sets", "fm-numbers", "fm-algebra", "fm-equations", "fm-inverse", "fm-polynomial",
  "fm-exponential", "fm-sequences", "fm-trig", "fm-coordinate", "fm-vector", "fm-matrix",
  "fm-dot", "fm-logic", "fm-proof", ...foundationStatsIds, "is-clt",
] as const;
export type EditionId = typeof editionIds[number];
export function hasEnglishEdition(id: string): id is EditionId {
  return editionIds.some(value => value === id);
}

export const englishTitles = {
  ...foundationStatsTitles,
  "fm-sets": "Sets and membership",
  "fm-numbers": "Number systems",
  "fm-algebra": "Algebraic expressions",
  "fm-equations": "Equations and inequalities",
  "fm-inverse": "Functions and inverses",
  "fm-polynomial": "Polynomials",
  "fm-exponential": "Exponential and logarithmic functions",
  "fm-sequences": "Arithmetic and geometric sequences",
  "fm-trig": "Trigonometric functions",
  "fm-coordinate": "Coordinate geometry",
  "fm-vector": "Vectors",
  "fm-matrix": "Introduction to matrices",
  "fm-dot": "The dot product",
  "fm-logic": "Mathematical logic",
  "fm-proof": "Methods of proof",
  "is-clt": "Central limit theorem",
} as const satisfies Record<EditionId, string>;
