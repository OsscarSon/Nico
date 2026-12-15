import { useSyncExternalStore } from "react";
import { z } from "zod";
import { recordReviewAttempt, type ReviewCard } from "../grading/university/review";

export const UNIVERSITY_STORAGE_KEY = "nico-university-v1";

const safeKey = z
  .string()
  .min(1)
  .max(150)
  .regex(/^[a-z0-9][a-z0-9/:-]*$/)
  .refine((id) => id !== "constructor" && id !== "prototype");

const attemptSchema = z.object({
  attempts: z.number().int().nonnegative(),
  correct: z.boolean(),
  lastAt: z.number().int().nonnegative(),
});

const reviewCardSchema = z.object({
  key: safeKey,
  chapterId: safeKey,
  questionId: safeKey,
  prompt: z.string().max(1000),
  intervalDays: z.number().int().positive(),
  ease: z.number().min(1.3).max(3.5),
  dueAt: z.number().int().nonnegative(),
  reps: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  lastCorrect: z.boolean(),
});

const examAttemptSchema = z.object({
  examId: safeKey,
  completedAt: z.number().int().nonnegative(),
  correct: z.number().int().nonnegative(),
  total: z.number().int().positive(),
  elapsedSec: z.number().int().nonnegative(),
  answers: z.record(safeKey, z.string().max(50)),
});

export type UniversityExamAttempt = z.infer<typeof examAttemptSchema>;

export const universityProgressSchema = z.object({
  version: z.literal(1),
  chapterAttempts: z.record(safeKey, z.record(safeKey, attemptSchema)),
  reviewCards: z.record(safeKey, reviewCardSchema),
  diagnostic: z
    .object({
      answers: z.record(safeKey, z.string().max(50)),
      completedAt: z.number().int().nonnegative(),
    })
    .nullable(),
  projectChecks: z.record(safeKey, z.array(safeKey)),
  readingMode: z.enum(["bilingual", "english", "chinese"]),
  examHistory: z.array(examAttemptSchema).optional(),
  targetStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  completedSims: z.record(safeKey, z.number().int().nonnegative()).optional(),
  highlightTerms: z.boolean().optional(),
  speechRate: z.number().min(0.6).max(1.3).optional(),
});

export type UniversityProgress = z.infer<typeof universityProgressSchema>;
export type UniversityReadingMode = UniversityProgress["readingMode"];

export const emptyUniversityProgress = (): UniversityProgress => ({
  version: 1,
  chapterAttempts: {},
  reviewCards: {},
  diagnostic: null,
  projectChecks: {},
  readingMode: "bilingual",
});

const initial = { data: emptyUniversityProgress(), warning: "" };

function load(): { data: UniversityProgress; warning: string } {
  try {
    const raw = localStorage.getItem(UNIVERSITY_STORAGE_KEY);
    if (!raw) return initial;
    const parsed = universityProgressSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return { data: parsed.data, warning: "" };
  } catch {
    /* 保留损坏的原数据供恢复，不直接覆盖。 */
  }
  return {
    data: emptyUniversityProgress(),
    warning: "大学专修进度读取失败，原本地数据已保留。",
  };
}

let cached: ReturnType<typeof load> | undefined;
const listeners = new Set<() => void>();

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (event: StorageEvent) => {
    if (event.key === UNIVERSITY_STORAGE_KEY || event.key === null) {
      cached = load();
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export const useUniversityProgress = () =>
  useSyncExternalStore(
    subscribe,
    () => (cached ??= load()),
    () => initial,
  );

export function updateUniversityProgress(
  fn: (current: UniversityProgress) => UniversityProgress,
): boolean {
  const previous = (cached ??= load());
  const next = fn(previous.data);
  try {
    if (previous.warning.includes("原本地数据已保留")) {
      const raw = localStorage.getItem(UNIVERSITY_STORAGE_KEY);
      if (raw) localStorage.setItem(`${UNIVERSITY_STORAGE_KEY}-backup-${Date.now()}`, raw);
    }
    localStorage.setItem(UNIVERSITY_STORAGE_KEY, JSON.stringify(next));
    cached = { data: next, warning: "" };
    return true;
  } catch {
    cached = { data: next, warning: "浏览器未能保存大学专修进度，当前页面仍可继续使用。" };
    return false;
  } finally {
    listeners.forEach((listener) => listener());
  }
}

export function recordUniversityAttempt(
  chapterId: string,
  questionId: string,
  prompt: string,
  correct: boolean,
  now = Date.now(),
): void {
  const cardKey = `${chapterId}:${questionId}`;
  updateUniversityProgress((old) => {
    const prevChapter = old.chapterAttempts[chapterId] ?? {};
    const prevQ = prevChapter[questionId];
    const nextCard: ReviewCard = recordReviewAttempt(
      old.reviewCards[cardKey],
      {
        key: cardKey,
        chapterId,
        questionId,
        prompt: prompt.slice(0, 500),
      },
      correct,
      now,
    );
    return {
      ...old,
      chapterAttempts: {
        ...old.chapterAttempts,
        [chapterId]: {
          ...prevChapter,
          [questionId]: {
            attempts: (prevQ?.attempts ?? 0) + 1,
            correct: Boolean(prevQ?.correct || correct),
            lastAt: now,
          },
        },
      },
      reviewCards: {
        ...old.reviewCards,
        [cardKey]: nextCard,
      },
    };
  });
}

export function saveDiagnosticResult(
  answers: Record<string, string>,
  now = Date.now(),
): void {
  updateUniversityProgress((old) => ({
    ...old,
    diagnostic: { answers: { ...answers }, completedAt: now },
  }));
}

export function toggleProjectDeliverable(
  projectId: string,
  deliverableId: string,
): void {
  updateUniversityProgress((old) => {
    const existing = old.projectChecks[projectId] ?? [];
    const nextList = existing.includes(deliverableId)
      ? existing.filter((id) => id !== deliverableId)
      : [...existing, deliverableId];
    return {
      ...old,
      projectChecks: {
        ...old.projectChecks,
        [projectId]: nextList,
      },
    };
  });
}

export function setUniversityReadingMode(readingMode: UniversityReadingMode): void {
  updateUniversityProgress((old) => ({ ...old, readingMode }));
}

export function setTargetStartDate(date: string): void {
  const trimmed = date.trim();
  if (!trimmed) {
    updateUniversityProgress((old) => {
      const rest = { ...old };
      delete rest.targetStartDate;
      return rest;
    });
    return;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return;
  updateUniversityProgress((old) => ({ ...old, targetStartDate: trimmed }));
}

export function recordReviewGrade(
  cardKey: string,
  correct: boolean,
  now = Date.now(),
): void {
  updateUniversityProgress((old) => {
    const existing = old.reviewCards[cardKey];
    if (!existing) return old;
    return {
      ...old,
      reviewCards: {
        ...old.reviewCards,
        [cardKey]: recordReviewAttempt(
          existing,
          {
            key: existing.key,
            chapterId: existing.chapterId,
            questionId: existing.questionId,
            prompt: existing.prompt,
          },
          correct,
          now,
        ),
      },
    };
  });
}

export function recordExamAttempt(
  attempt: UniversityExamAttempt,
  missedItems: { chapterId: string; questionId: string; prompt: string }[],
  now = Date.now(),
): void {
  updateUniversityProgress((old) => {
    const nextCards = { ...old.reviewCards };
    for (const item of missedItems) {
      const cardKey = `${item.chapterId}:${item.questionId}`;
      nextCards[cardKey] = recordReviewAttempt(
        nextCards[cardKey],
        {
          key: cardKey,
          chapterId: item.chapterId,
          questionId: item.questionId,
          prompt: item.prompt.slice(0, 500),
        },
        false,
        now,
      );
    }
    return {
      ...old,
      reviewCards: nextCards,
      examHistory: [...(old.examHistory ?? []), attempt],
    };
  });
}

export function markUniversitySimComplete(simId: string, now = Date.now()): void {
  updateUniversityProgress((old) => ({
    ...old,
    completedSims: {
      ...(old.completedSims ?? {}),
      [simId]: now,
    },
  }));
}

export function setUniversityHighlightTerms(enabled: boolean): void {
  updateUniversityProgress((old) => ({ ...old, highlightTerms: enabled }));
}

export function setUniversitySpeechRate(rate: number): void {
  const clamped = Math.min(1.3, Math.max(0.6, rate));
  updateUniversityProgress((old) => ({ ...old, speechRate: clamped }));
}

export function exportUniversityJson(): string {
  const current = (cached ??= load()).data;
  return JSON.stringify(current, null, 2);
}

export function importUniversityJson(
  raw: string,
): { ok: true; message: string } | { ok: false; message: string } {
  try {
    const parsed = universityProgressSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return {
        ok: false,
        message: "Invalid University backup format. Your existing records are intact.",
      };
    }
    const ok = updateUniversityProgress(() => parsed.data);
    return ok
      ? { ok: true, message: "University DS & AI backup imported successfully." }
      : { ok: false, message: "Could not persist imported backup to localStorage." };
  } catch {
    return {
      ok: false,
      message: "Backup file is not valid JSON. Your existing records are intact.",
    };
  }
}
