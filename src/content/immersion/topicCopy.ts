import type { Block, Lesson } from "../schema";
import type { Exercise, LegacyTopicLesson } from "../academy2/p1/types";
import type { Question, TeachingBlock, TopicLesson } from "../academy2/teaching/schema";

export type LocalizeText = (source: string) => string;
export type TopicCopy = Readonly<Record<string, string>>;

function translateFields<T extends object, K extends keyof T>(
  original: T, fields: readonly K[], text: LocalizeText,
): T {
  const result = { ...original };
  for (const key of fields) {
    const value = original[key];
    if (typeof value === "string") Object.assign(result, { [key]: text(value) });
  }
  return result;
}

function translateAnswer(answer: readonly string[], text: LocalizeText): string[] {
  return [...new Set(answer.flatMap(value => [value, text(value)]))];
}

export function localizeExercise(exercise: Exercise, text: LocalizeText): Exercise {
  return {
    ...translateFields(exercise, ["prompt", "explanation"], text),
    answer: typeof exercise.answer === "number" ? exercise.answer : translateAnswer(exercise.answer, text),
  };
}

export function localizeCoreLesson(lesson: LegacyTopicLesson, text: LocalizeText): LegacyTopicLesson {
  const [a, b, c, d] = lesson.exercises;
  return {
    ...translateFields(lesson, ["concept", "theory", "example", "mistake"], text),
    exercises: [localizeExercise(a, text), localizeExercise(b, text), localizeExercise(c, text), localizeExercise(d, text)],
  };
}

export function localizeQuestion(question: Question, text: LocalizeText): Question {
  const common = translateFields(question, ["prompt", "explanation", "hint"], text);
  switch (common.type) {
    case "text": return { ...common, answer: translateAnswer(common.answer, text) };
    case "open": return { ...common, checkpoints: common.checkpoints.map(text) };
    case "single": case "multi": case "order":
      return { ...common, options: common.options.map(option => translateFields(option, ["label", "feedback"], text)) };
    case "match":
      return {
        ...common,
        options: common.options.map(option => translateFields(option, ["label", "feedback"], text)),
        rows: common.rows.map(row => translateFields(row, ["label"], text)),
      };
    case "fields": case "steps":
      return { ...common, fields: common.fields.map(field => translateFields(field, ["label", "hint"], text)) };
    default: return common;
  }
}

function localizeTeachingBlock(block: TeachingBlock, text: LocalizeText): TeachingBlock {
  switch (block.type) {
    case "section": case "disclosure":
      return { ...block, title: text(block.title), blocks: block.blocks.map(item => localizeTeachingBlock(item, text)) };
    case "paragraph": case "markdown": return translateFields(block, ["body"], text);
    case "math": return translateFields(block, ["caption"], text);
    case "note": return translateFields(block, ["title", "body"], text);
    case "sequence": case "example": {
      const steps = block.steps.map(step => translateFields(step, ["title", "body"], text));
      return block.type === "sequence"
        ? { ...translateFields(block, ["title", "strategy", "check"], text), steps }
        : { ...translateFields(block, ["title", "given", "goal", "method", "assumptions", "answer", "check"], text), steps };
    }
    case "table":
      return { ...block, title: text(block.title), columns: block.columns.map(text), rows: block.rows.map(row => row.map(text)) };
    case "image": return translateFields(block, ["alt", "caption"], text);
    case "code": case "interactive": return translateFields(block, ["title"], text);
    case "links": return { ...block, title: text(block.title), topics: block.topics.map(item => translateFields(item, ["title"], text)) };
    case "summary": return { ...block, points: block.points.map(text) };
    case "references": return { ...block, items: block.items.map(item => translateFields(item, ["title"], text)) };
  }
}

export function localizeStructuredLesson(lesson: TopicLesson, text: LocalizeText): TopicLesson {
  return { ...lesson, blocks: lesson.blocks.map(block => localizeTeachingBlock(block, text)), questions: lesson.questions.map(question => localizeQuestion(question, text)) };
}

function localizeLegacyBlock(block: Block, text: LocalizeText): Block {
  switch (block.type) {
    case "hook": return translateFields(block, ["text"], text);
    case "explain": return { ...translateFields(block, ["title", "callout"], text), body: block.body.map(text) };
    case "sim": return {
      ...translateFields(block, ["title", "intro", "scenario", "sample"], text),
      code: block.code && {
        ...block.code,
        checks: block.code.checks?.map(check => translateFields(check, ["label", "hint"], text)),
        webChecks: block.code.webChecks?.map(check => translateFields(check, ["label", "hint"], text)),
        requires: block.code.requires?.map(check => translateFields(check, ["message"], text)),
      },
      git: block.git && { ...block.git, goals: block.git.goals?.map(goal => translateFields(goal, ["label"], text)) },
    };
    case "quiz": return {
      ...block,
      items: block.items.map(item => ({
        ...translateFields(item, ["q", "why"], text),
        options: item.options.map(text),
        wrongHints: Object.fromEntries(Object.entries(item.wrongHints).map(([position, hint]) => [position, text(hint)])),
      })),
    };
    case "transfer": return translateFields(block, ["prompt", "why", "hint"], text);
    case "summary": return { ...block, points: block.points.map(text) };
  }
}

export function localizeOriginalLesson(lesson: Lesson, text: LocalizeText): Lesson {
  return {
    ...translateFields(lesson, ["title"], text),
    objectives: lesson.objectives.map(text),
    sources: lesson.sources.map(source => translateFields(source, ["title"], text)),
    blocks: lesson.blocks.map(block => localizeLegacyBlock(block, text)),
  };
}
