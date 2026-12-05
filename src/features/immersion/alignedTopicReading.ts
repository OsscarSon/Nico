import { parseReadingOutput, type ReadingOutput } from "../../ai/immersionProtocol";
import type { TopicCopy } from "../../content/immersion/topicCopy";
import type { ReadingSelection } from "./selection";

const inlineFormula = /(?<!\\)\$([^$\r\n]+?)(?<!\\)\$/g;
function normalizePassage(text: string, token: (latex: string) => string) {
  return text.replace(inlineFormula, (_match, formula: string) => token(formula))
    .replaceAll("**", "").replace(/\s+/g, " ").trim();
}

export function translateAlignedTopic(copy: TopicCopy, selection: ReadingSelection): ReadingOutput | undefined {
  // Keep matching exact and local. A shorter selection can have a different meaning.
  const aligned = new Map<string, [source: string, english: string] | null>();
  for (const [source, english] of Object.entries(copy)) {
    if (source.includes("`") || english.includes("`")) continue;
    const key = normalizePassage(english, formula => "$" + formula + "$");
    aligned.set(key, aligned.has(key) ? null : [source, english]);
  }

  const lines = selection.text.split("\n");
  if (lines.length !== selection.blocks.length) return;
  const results: string[] = [];
  for (const line of lines) {
    const key = line.replace(/«MATH_([0-9]+)»/g, (_match, index: string) => "$" + (selection.formulas[Number(index) - 1] ?? "") + "$");
    const pair = aligned.get(key);
    if (!pair) return;
    const formulaTokens = [...line.matchAll(/«MATH_([0-9]+)»/g)];
    let formulaIndex = 0, exact = true;
    const passage = normalizePassage(pair[0], formula => {
      const token = formulaTokens[formulaIndex++];
      if (!token || selection.formulas[Number(token[1]) - 1] !== formula) exact = false;
      return token?.[0] ?? "";
    });
    if (!exact || formulaIndex !== formulaTokens.length) return;
    results.push(passage);
  }
  return parseReadingOutput({ mode: "Translate", text: results.join("\n\n") }, "Translate", selection.text);
}
