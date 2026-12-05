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
const collect = (output: Set<string>) => (text: string) => {
  if (/\p{Script=Han}/u.test(text)) output.add(text);
  return text;
};

export function editorialSources() {
  const all: Record<string, { domain: string; course: string; title: string; source: string[]; legacy?: string }> = {};
  for (const topic of knowledgeRegistry) {
    const domain = getAcademyCourse(topic.course)!.domain;
    const modern = findAlgorithmLesson(topic.id) ?? findDataLesson(topic.id) ?? findP4Lesson(topic.id);
    const p1 = findP1Lesson(topic.id);
    const legacy = p4LegacyLesson(topic.id);
    const strings = new Set<string>();
    const text = collect(strings);
    text(topic.title);
    const module = getAcademyCourse(topic.course)?.modules.find(item => item.id === topic.module);
    if (module) text(module.title);
    if (modern) {
      localizeStructuredLesson(modern.lesson, text);
      for (const task of modern.base.exercises) {
        text(task.prompt);
        text(task.explanation);
        if (typeof task.answer !== "number") task.answer.forEach(text);
      }
    } else if (p1) {
      localizeCoreLesson(p1, text);
      proofPractice[topic.id]?.forEach(text);
      localizeStructuredLesson(enhanceLesson(topic.id), text);
      (extendedQuestions[topic.id] ?? []).forEach(question => localizeQuestion(question, text));
    }
    all[topic.id] = { domain, course: topic.course, title: topic.title, source: [...strings], ...(legacy ? { legacy } : {}) };
  }
  for (const lesson of Object.values(lessons)) {
    const course = primaryLocation(lesson.id)?.course;
    const domain = course?.domain ?? trackDomains[lesson.track];
    const strings = new Set<string>();
    localizeOriginalLesson(lesson, collect(strings));
    all[lesson.id] = { domain, course: course?.id ?? `legacy-${lesson.track}`, title: lesson.title, source: [...strings] };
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
