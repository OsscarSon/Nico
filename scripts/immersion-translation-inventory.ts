import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { lessons } from "../src/content";
import { findAlgorithmLesson } from "../src/content/academy2/algorithms";
import { findDataLesson } from "../src/content/academy2/data";
import { findP4Lesson } from "../src/content/academy2/advanced";
import { p4LegacyLesson } from "../src/content/academy2/advanced/legacy";
import { knowledgeRegistry } from "../src/content/academy2/knowledgeRegistry";
import { getAcademyCourse, primaryLocation } from "../src/content/academy2/model";
import { proofPractice } from "../src/content/academy2/p1/proofPractice";
import { findP1Lesson } from "../src/content/academy2/p1";
import { enhanceLesson } from "../src/content/academy2/teaching/p1";
import { extendedQuestions } from "../src/content/academy2/teaching/p1/variants";
import { localizeCoreLesson, localizeOriginalLesson, localizeQuestion, localizeStructuredLesson } from "../src/content/immersion/topicCopy";

const trackDomains = { a: "systems", b: "programming", c: "ai", d: "applied", e: "data-science", f: "applied" };
type SourceKinds = Record<string, Set<string>>;
const collect = (output: SourceKinds, kind: string) => (text: string) => {
  if (/\p{Script=Han}/u.test(text)) (output[text] ??= new Set()).add(kind);
  return text;
};
const fields = (groups: SourceKinds) => ({
  source: Object.keys(groups),
  kinds: Object.fromEntries(Object.entries(groups).map(([source, kinds]) => [source, [...kinds]])),
});

export function editorialSources() {
  const all: Record<string, { domain: string; course: string; title: string; source: string[]; kinds: Record<string, string[]>; legacy?: string }> = {};
  for (const topic of knowledgeRegistry) {
    const course = getAcademyCourse(topic.course)!;
    const modern = findAlgorithmLesson(topic.id) ?? findDataLesson(topic.id) ?? findP4Lesson(topic.id);
    const p1 = findP1Lesson(topic.id);
    const legacy = p4LegacyLesson(topic.id);
    const groups: SourceKinds = Object.create(null);
    const text = (kind: string) => collect(groups, kind);
    text("topic-title")(topic.title);
    const module = course.modules.find(item => item.id === topic.module);
    if (module) text("module-title")(module.title);
    const structured = modern?.lesson ?? (p1 && enhanceLesson(topic.id));
    if (structured) {
      for (const block of structured.blocks) {
        localizeStructuredLesson({ ...structured, blocks: [block], questions: [] }, text("teaching:" + block.type));
      }
      for (const question of structured.questions) localizeQuestion(question, text("question:" + question.type));
    }
    const core = modern?.base ?? p1;
    if (core) {
      for (const task of core.exercises) {
        text("core-prompt")(task.prompt);
        text("core-feedback")(task.explanation);
        if (typeof task.answer !== "number") task.answer.forEach(text("core-answer-alias"));
      }
    }
    if (p1 && !modern) {
      localizeCoreLesson(p1, value => { if (!Object.hasOwn(groups, value)) text("core-reading")(value); return value; });
      proofPractice[topic.id]?.forEach(text("proof-practice"));
      (extendedQuestions[topic.id] ?? []).forEach(question => localizeQuestion(question, text("extended-question:" + question.type)));
    }
    all[topic.id] = { domain: course.domain, course: topic.course, title: topic.title, ...fields(groups), ...(legacy ? { legacy } : {}) };
  }
  for (const lesson of Object.values(lessons)) {
    const course = primaryLocation(lesson.id)?.course;
    const domain = course?.domain ?? trackDomains[lesson.track];
    const groups: SourceKinds = Object.create(null);
    localizeOriginalLesson({ ...lesson, blocks: [] }, collect(groups, "legacy-metadata"));
    for (const block of lesson.blocks) {
      localizeOriginalLesson({ ...lesson, objectives: [], sources: [], blocks: [block] }, value =>
        value === lesson.title ? value : collect(groups, "legacy:" + block.type)(value));
    }
    all[lesson.id] = { domain, course: course?.id ?? `legacy-${lesson.track}`, title: lesson.title, ...fields(groups) };
  }
  return all;
}

export function exportInventory(directory: string) {
  mkdirSync(directory, { recursive: true });
  const buckets = new Map<string, Record<string, ReturnType<typeof editorialSources>[string]>>();
  for (const [id, item] of Object.entries(editorialSources())) {
    const bucket = buckets.get(item.domain) ?? {};
    bucket[id] = item;
    buckets.set(item.domain, bucket);
  }
  for (const [domain, rows] of buckets) {
    writeFileSync(join(directory, domain + ".json"), JSON.stringify(rows, null, 2) + "\n");
    console.log(domain, Object.keys(rows).length, Object.values(rows).reduce((sum, item) => sum + item.source.length, 0));
  }
}
