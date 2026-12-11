import { describe, expect, it } from "vitest";
import { englishAlgorithmVariant, englishDataVariant } from "../src/content/immersion/seededQuestions";
import { arenaModels } from "../src/grading/academy2/algorithms";
import { algorithmVariant } from "../src/grading/academy2/algorithms/variants";
import { dataVariant } from "../src/grading/academy2/data/variant";
import { evaluate } from "../src/grading/academy2/teaching/questions";
import { getLesson } from "../src/content";
import { findP4Lesson } from "../src/content/academy2/advanced";
import { findAlgorithmLesson } from "../src/content/academy2/algorithms";
import { codeLesson, p3CodeKeys } from "../src/content/academy2/data/python";
import { p4DataPrograms } from "../src/content/academy2/data/p4Python";
import { dataProgramText } from "../src/content/immersion/dataProgramCopy";
import { localizeExercise, localizeOriginalLesson, localizeQuestion, localizeStructuredLesson } from "../src/content/immersion/topicCopy";
import { gradeExercise } from "../src/grading/academy2/p1/progress";
import { translateAlignedTopic } from "../src/features/immersion/alignedTopicReading";
import type { ReadingSelection } from "../src/features/immersion/selection";
import type { TeachingBlock } from "../src/content/academy2/teaching/schema";
import { readEditorialPacks } from "../scripts/immersion-editorial-audit";

describe("Editor-supplied lesson copy", () => {
  const edit = (text: string) => "Example English copy: " + text;

  it("uses English for both data-programming assessment sets while preserving executable inputs", () => {
    for (const key of [...p3CodeKeys, ...Object.keys(p4DataPrograms)]) {
      const original = codeLesson(key)!.question;
      const { prompt, explanation, hint, ...assessment } = localizeQuestion(original, dataProgramText);
      expect([prompt, explanation, hint].join(" "), key).not.toMatch(/\p{Script=Han}/u);
      const source = { ...original, prompt, explanation, hint };
      expect({ ...assessment, prompt, explanation, hint }).toEqual(source);
    }
  });

  it("can translate narration and feedback while preserving formulas, runnable code and grading keys", () => {
    const topic = findAlgorithmLesson("k-2ff5b3b7875e")!.lesson;
    const advanced = findP4Lesson("k-ec0de2c9e5b0")!.lesson;
    const fixtures = (blocks: TeachingBlock[]): unknown => blocks.map(block => {
      if (block.type === "section" || block.type === "disclosure") return [block.type, fixtures(block.blocks)];
      if (block.type === "math") return [block.type, block.latex];
      if (block.type === "code") return [block.type, block.code, block.expected, block.runnable];
      if (block.type === "example" || block.type === "sequence") return [block.type, block.steps.map(step => step.formula)];
      return [block.type];
    });
    for (const lesson of [topic, advanced]) {
      const localized = localizeStructuredLesson(lesson, edit);
      expect(localized.id).toBe(lesson.id);
      expect(fixtures(localized.blocks)).toEqual(fixtures(lesson.blocks));
      for (const [index, question] of localized.questions.entries()) {
        const original = lesson.questions[index]!;
        expect(question).toMatchObject({ id: original.id, type: original.type, level: original.level });
        if (original.type === "program") expect(question).toMatchObject({
          starter: original.starter, cases: original.cases, tolerance: original.tolerance, functionName: original.functionName,
        });
        if ("answer" in original && original.type !== "text") expect(question).toMatchObject({ answer: original.answer });
      }
    }
  });

  it("keeps legacy block topology, simulation inputs, answer keys, and original text aliases", () => {
    const lesson = getLesson("b03-loops")!;
    const translated = localizeOriginalLesson(lesson, edit);
    expect(translated).toMatchObject({ id: lesson.id, prerequisites: lesson.prerequisites, art: lesson.art, quality: lesson.quality });
    expect(translated.blocks.map(block => block.type)).toEqual(lesson.blocks.map(block => block.type));
    for (const [i, block] of translated.blocks.entries()) {
      const original = lesson.blocks[i]!;
      if (block.type === "sim" && original.type === "sim") {
        expect(block.sim).toBe(original.sim);
        expect(block.code?.starter).toBe(original.code?.starter);
        expect(block.code?.solution).toBe(original.code?.solution);
        expect(block.code?.checks?.map(row => [row.stdin, row.harness, row.expect])).toEqual(
          original.code?.checks?.map(row => [row.stdin, row.harness, row.expect]),
        );
      } else if (block.type === "quiz" && original.type === "quiz") {
        expect(block.items.map(row => row.answer)).toEqual(original.items.map(row => row.answer));
      }
    }
    const exercise = { prompt: "是否成立？", answer: ["是"], explanation: "条件成立。" };
    const copy = localizeExercise(exercise, source => source === "是" ? "yes" : source);
    expect(gradeExercise(copy, "yes")).toBe(true);
    expect(gradeExercise(copy, "是")).toBe(true);
    expect(gradeExercise(copy, "no")).toBe(false);
  });

  it("returns local translations only for an exact source-aligned selection", () => {
    const text = "Suppose «MATH_1» is positive.";
    const selection = { text, blocks: ["formula"], formulas: ["x"] } as ReadingSelection;
    const copy = { "假设 $x$ 为正。": "Suppose $x$ is positive." };
    expect(translateAlignedTopic(copy, selection)).toEqual({ mode: "Translate", text: "假设 «MATH_1» 为正。" });
    expect(translateAlignedTopic(copy, { ...selection, text: "«MATH_1» is positive." })).toBeUndefined();
    expect(translateAlignedTopic(copy, { ...selection, formulas: ["y"] })).toBeUndefined();
  });

  it("validates the checked-in language packs against authoritative source fields", () => {
    const packs = readEditorialPacks();
    expect(packs.size).toBeGreaterThan(0);
    expect([...packs.values()].every(pack => pack.mapped + pack.shared <= pack.total)).toBe(true);
  });
});

describe("English seeded practice", () => {
  it("uses the original algorithm inputs and every checked result for new English prompts", () => {
    let translated = 0;
    for (const model of arenaModels) for (const seed of [1, 2, 3, 17]) {
      const original = algorithmVariant(model.id, seed, seed % 2 === 0);
      if (!original) continue;
      const english = englishAlgorithmVariant(original, model.label)!;
      expect(english.prompt, original.id).not.toMatch(/\p{Script=Han}/u);
      expect(english.id).toBe(original.id);
      expect(english.level).toBe(original.level);
      expect(english.type).toBe(original.type);
      if (original.type === "number" && english.type === "number") expect([english.answer, english.tolerance]).toEqual([original.answer, original.tolerance]);
      if (original.type === "text" && english.type === "text") {
        expect(english.answer).toEqual(expect.arrayContaining(original.answer));
        for (const answer of english.answer) expect(evaluate(english, answer).status).toBe("correct");
      }
      translated++;
    }
    expect(translated).toBeGreaterThanOrEqual(80);
  });

  it("preserves the exact generated numbers and tolerance in Data Studio and ML variants", () => {
    const recipes = ["csv", "json", "missing", "outliers", "standard", "group", "sql", "join", "window", "classification", "logistic", "linear", "neural", "knn", "softmax", "cluster", "rules", "astar", "minimax"];
    for (const recipe of recipes) for (const seed of [1, 4, 17]) {
      const original = dataVariant(recipe, undefined, seed, true)!;
      const english = englishDataVariant(original)!;
      expect(english.prompt, original.id).not.toMatch(/\p{Script=Han}/u);
      expect(english.id).toBe(original.id);
      expect(evaluate(english, String(original.type === "number" ? original.answer : "")).status).toBe("correct");
      if (original.type === "number" && english.type === "number") expect([english.answer, english.tolerance]).toEqual([original.answer, original.tolerance]);
    }
  });
});
