import { z } from "zod";
import {
  questionSchema,
  stableId,
  teachingBlock,
  type Question,
  type TeachingBlock,
} from "../academy2/teaching/schema";

const nonEmpty = z.string().trim().min(1);

export const universityCourseSchema = z.object({
  id: stableId,
  code: nonEmpty,
  tier: z.enum(["core", "practical"]),
  quarter: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
  ]),
  title: nonEmpty,
  english: nonEmpty,
  uecBridge: nonEmpty,
  summary: nonEmpty,
  weeklyHours: nonEmpty,
  chapterIds: z.array(stableId),
  linkedCourses: z.array(stableId),
  linkedLessons: z.array(stableId),
  linkedLabs: z.array(stableId),
  companions: z.array(
    z.object({
      title: nonEmpty,
      role: nonEmpty,
      url: z.url({ protocol: /^https?$/ }),
    }),
  ),
});

export type UniversityCourse = z.infer<typeof universityCourseSchema>;

export const universityChapterSchema = z
  .object({
    id: stableId,
    courseId: stableId,
    number: z.number().int().positive(),
    title: nonEmpty,
    english: nonEmpty,
    estimatedMinutes: z.number().int().positive(),
    qualityState: z.literal("draft"),
    prerequisites: z.array(nonEmpty),
    learningObjectives: z.array(nonEmpty).min(2),
    chineseGuide: z.object({
      why: nonEmpty,
      keyTakeaways: z.array(nonEmpty).min(2),
      terms: z.array(z.tuple([nonEmpty, nonEmpty, nonEmpty])).min(3),
    }),
    blocks: z.array(teachingBlock).min(4),
    questions: z.array(questionSchema).min(4),
  })
  .superRefine((chapter, ctx) => {
    const ids = chapter.questions.map((q) => q.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: "custom",
        message: `章节 ${chapter.id} 存在重复题目 ID`,
      });
    }
  });

export type UniversityChapter = z.infer<typeof universityChapterSchema>;
export type { Question, TeachingBlock };

export const portfolioProjectSchema = z.object({
  id: stableId,
  code: nonEmpty,
  title: nonEmpty,
  english: nonEmpty,
  quarter: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  summary: nonEmpty,
  courseIds: z.array(stableId).min(1),
  labId: stableId,
  deliverables: z.array(z.object({ id: stableId, label: nonEmpty })).min(3),
  rubric: z.array(nonEmpty).min(3),
});

export type PortfolioProject = z.infer<typeof portfolioProjectSchema>;
