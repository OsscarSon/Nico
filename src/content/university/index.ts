import { getLesson } from "../index";
import { academyCourses } from "../academy2/model";
import { laboratories } from "../academy2/resources";
import { diagnosticQuestions } from "../../grading/university/diagnostic";
import { uecRoadmap, universityCourses } from "./catalog";
import { foundationChapters } from "./chapters/foundations";
import { coreCompletionChapters } from "./chapters/coreCompletion";
import { coreCompletionPart2Chapters } from "./chapters/coreCompletionPart2";
import { advancedAIChapters } from "./chapters/advancedAI";
import { depthExpansionChapters } from "./chapters/depthExpansion";
import { ch3MathAndStatsChapters } from "./chapters/ch3MathAndStats";
import { ch3CsDataAndAIChapters } from "./chapters/ch3CsDataAndAI";
import { ch3SeAndToolsChapters } from "./chapters/ch3SeAndTools";
import { practicalAndEngineeringChapters } from "./chapters/practicalAndEngineering";
import { statisticsAndMLChapters } from "./chapters/statisticsAndML";
import { universityProjects } from "./projects";
import {
  portfolioProjectSchema,
  universityChapterSchema,
  universityCourseSchema,
  type PortfolioProject,
  type UniversityChapter,
  type UniversityCourse,
} from "./schema";

export const universityChapters: UniversityChapter[] = [
  ...foundationChapters,
  ...coreCompletionChapters,
  ...coreCompletionPart2Chapters,
  ...statisticsAndMLChapters,
  ...practicalAndEngineeringChapters,
  ...advancedAIChapters,
  ...depthExpansionChapters,
  ...ch3MathAndStatsChapters,
  ...ch3CsDataAndAIChapters,
  ...ch3SeAndToolsChapters,
];

export { diagnosticQuestions, uecRoadmap, universityCourses, universityProjects };

export const getUniversityCourse = (id: string): UniversityCourse | undefined =>
  universityCourses.find((course) => course.id === id);

export const getUniversityChapter = (id: string): UniversityChapter | undefined =>
  universityChapters.find((chapter) => chapter.id === id);

export const chaptersForCourse = (courseId: string): UniversityChapter[] =>
  universityChapters
    .filter((chapter) => chapter.courseId === courseId)
    .sort((a, b) => a.number - b.number);

export const getUniversityProject = (id: string): PortfolioProject | undefined =>
  universityProjects.find((project) => project.id === id);

/**
 * 按课程 ID 与中英文关键字筛选大学深度章节（纯函数）。
 */
export function filterUniversityChapters(
  chapters: readonly UniversityChapter[],
  filter: { courseId?: string; query?: string },
): UniversityChapter[] {
  const courseId = filter.courseId?.trim();
  const q = filter.query?.trim().toLowerCase() ?? "";
  return chapters.filter((ch) => {
    if (courseId && courseId !== "all" && ch.courseId !== courseId) {
      return false;
    }
    if (!q) return true;
    const parent = getUniversityCourse(ch.courseId);
    const haystack = [
      ch.english,
      ch.title,
      ch.courseId,
      parent?.code ?? "",
      parent?.english ?? "",
      ...ch.learningObjectives,
      ...ch.chineseGuide.terms.flat(),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

/**
 * 将旧版交互课 ID（如 `e01-formula-basics`、`b-i06`）格式化为简洁编号（如 `E01`、`B-I06`）。
 */
export function formatPracticeLessonCode(lessonId: string): string {
  const match = lessonId.match(/^([a-z]+-(?:i\d+)|[a-z]+\d+)/i);
  return (match ? match[1]! : lessonId).toUpperCase();
}

/**
 * 校验大学专修课程、章节、项目结构与所有既有 ID 交叉引用。
 */
export function validateUniversityContent(): string[] {
  const errors: string[] = [];
  const courseIds = new Set<string>();
  const chapterIds = new Set<string>();
  const legacyCourseSet = new Set(academyCourses.map((c) => c.id));
  const labSet = new Set<string>(laboratories.map((l) => l.id));

  for (const course of universityCourses) {
    const res = universityCourseSchema.safeParse(course);
    if (!res.success) {
      errors.push(`课程 ${course.id} schema 校验失败: ${res.error.message}`);
    }
    if (courseIds.has(course.id)) errors.push(`重复课程 ID: ${course.id}`);
    courseIds.add(course.id);

    for (const linkedCourse of course.linkedCourses) {
      if (!legacyCourseSet.has(linkedCourse)) {
        errors.push(`课程 ${course.id} 引用了不存在的课程 ${linkedCourse}`);
      }
    }
    for (const linkedLesson of course.linkedLessons) {
      if (!getLesson(linkedLesson)) {
        errors.push(`课程 ${course.id} 引用了不存在的交互课 ${linkedLesson}`);
      }
    }
    for (const linkedLab of course.linkedLabs) {
      if (!labSet.has(linkedLab)) {
        errors.push(`课程 ${course.id} 引用了不存在的实验室 ${linkedLab}`);
      }
    }
  }

  for (const chapter of universityChapters) {
    const res = universityChapterSchema.safeParse(chapter);
    if (!res.success) {
      errors.push(`章节 ${chapter.id} schema 校验失败: ${res.error.message}`);
    }
    if (chapterIds.has(chapter.id)) errors.push(`重复章节 ID: ${chapter.id}`);
    chapterIds.add(chapter.id);

    const parent = getUniversityCourse(chapter.courseId);
    if (!parent) {
      errors.push(`章节 ${chapter.id} 的 courseId ${chapter.courseId} 不存在`);
    } else if (!parent.chapterIds.includes(chapter.id)) {
      errors.push(`课程 ${parent.id} 的 chapterIds 缺少 ${chapter.id}`);
    }
  }

  for (const course of universityCourses) {
    for (const chId of course.chapterIds) {
      if (!chapterIds.has(chId)) {
        errors.push(`课程 ${course.id} 声明的章节 ${chId} 不存在`);
      }
    }
  }

  for (const project of universityProjects) {
    const res = portfolioProjectSchema.safeParse(project);
    if (!res.success) {
      errors.push(`项目 ${project.id} schema 校验失败: ${res.error.message}`);
    }
    if (!labSet.has(project.labId)) {
      errors.push(`项目 ${project.id} 引用了不存在的实验室 ${project.labId}`);
    }
    for (const cId of project.courseIds) {
      if (!courseIds.has(cId)) {
        errors.push(`项目 ${project.id} 引用了不存在的课程 ${cId}`);
      }
    }
  }

  return errors;
}
