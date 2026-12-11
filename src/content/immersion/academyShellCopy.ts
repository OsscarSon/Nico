import type { AcademyModule, Target } from "../academy2/model";
import { getAcademyCourse } from "../academy2/model";
import { getLesson } from "..";
import type { Course, CourseStatus, Stage } from "../academy";
import type { QualityState } from "../schema";
import { englishTitles, hasEnglishEdition } from "./coverage";
import { legacyEditionTitle } from "./legacyEdition";
import { topicEditionTitle } from "./topicEditions";
import moduleTitles from "./module-titles.json";
import reasons from "./prerequisite-reasons.json";

const modules: Readonly<Record<string, string>> = moduleTitles;
const prerequisiteReasons: Readonly<Record<string, string>> = reasons;

export function englishModuleTitle(course: string, module: Pick<AcademyModule, "id" | "title">) {
  return modules[course + "/" + module.id] ?? module.title;
}

export function englishTopicTitle(id: string) {
  return hasEnglishEdition(id) ? englishTitles[id] : topicEditionTitle(id);
}

export function englishLegacyTitle(id: string) {
  return legacyEditionTitle(id) ?? topicEditionTitle(id) ?? getLesson(id)?.title;
}

export function englishPrerequisiteTitle(target: Target) {
  const course = getAcademyCourse(target.course);
  const module = course?.modules.find(item => item.id === target.module);
  return (target.id && englishTopicTitle(target.id)) || target.topic
    || (module && englishModuleTitle(target.course, module)) || course?.english || target.course;
}

export function englishPrerequisiteReason(source: string) {
  return prerequisiteReasons[source] ?? source;
}

export function originalCourseTitle(course: Course, lessonId?: string) {
  if (lessonId) return englishLegacyTitle(lessonId) ?? course.title;
  if (course.id === "C-I09") return "Cost, Limits, and Error Handling (Tokens, 429, and Retries)";
  return course.title;
}

export const originalStageCopy: Record<Stage, { subtitle: string; note: string }> = {
  Foundation: {
    subtitle: "Build the basics",
    note: "Start any available lesson. The catalogue marks planned lessons separately. A lesson’s draft or pilot label describes its review status.",
  },
  Intermediate: {
    subtitle: "Apply what you know",
    note: "Lessons in paths A and B and lessons C-I04 and C-I05 are available. Review prerequisites as needed and check each lesson’s review status.",
  },
  Advanced: {
    subtitle: "Explore advanced topics",
    note: "Featured topics outline planned interactive labs. Reading paths list areas for future resources. Both are still in planning.",
  },
};

export const originalStatusLabels: Record<CourseStatus, string> = {
  live: "Available", next: "Next release / Pilot", planned: "Planned", flagship: "Featured topic", reading: "Reading path",
};

export const legacyQualityLabels: Record<QualityState, string> = {
  draft: "Draft", pilot: "Pilot", published: "Published",
};

const originalUnitLabels: Readonly<Record<string, string>> = {
  a1: "The Language of Digital Information", a2: "Inside a Computer", a3: "How Networks Connect", a4: "Defensive Security Awareness",
  b1: "Getting Started with Python", b2: "HTML, CSS, and JavaScript", b3: "Git and Publishing", b4: "Projects",
  c1: "Understanding Large Language Models", c2: "Writing Effective Prompts", c3: "Building with AI", c4: "Responsibility and Safety",
  d1: "Moving a Character", d2: "Physics, Rules, and Feedback", d3: "Unity and Scripting Basics", d4: "Interfaces, Assets, and Projects",
  e1: "Spreadsheets and Formulas", e2: "Cleaning, Summarizing, and Charting Data", e3: "Scripts and Safe Automation", e4: "Data Workflows and Reports",
  f1: "Circuits, Signals, and Control", f2: "Measurements, Communication, and Mobile Robots",
};

export function originalUnitTitle(stage: Stage, id: string) {
  return originalUnitLabels[id] ?? (id.endsWith("-planned") ? (stage === "Foundation" ? "Future plans" : "Planned " + stage.toLowerCase() + " topics") : stage + " lessons");
}
