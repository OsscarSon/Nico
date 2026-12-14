export type ReviewCard = {
  key: string;
  chapterId: string;
  questionId: string;
  prompt: string;
  intervalDays: number;
  ease: number;
  dueAt: number;
  reps: number;
  lapses: number;
  lastCorrect: boolean;
};

const DAY_MS = 86_400_000;

/**
 * 轻量 SM-2 间隔重复调度：答错重置为 1 天并增加遗忘次数；答对按 1 -> 3 -> round(prev * ease) 递增。
 */
export function recordReviewAttempt(
  existing: ReviewCard | undefined,
  meta: { key: string; chapterId: string; questionId: string; prompt: string },
  correct: boolean,
  now: number,
): ReviewCard {
  const prevEase = existing?.ease ?? 2.3;
  if (!correct) {
    return {
      key: meta.key,
      chapterId: meta.chapterId,
      questionId: meta.questionId,
      prompt: meta.prompt,
      intervalDays: 1,
      ease: Math.max(1.3, Number((prevEase - 0.2).toFixed(2))),
      dueAt: now + DAY_MS,
      reps: 0,
      lapses: (existing?.lapses ?? 0) + 1,
      lastCorrect: false,
    };
  }

  const nextReps = (existing?.reps ?? 0) + 1;
  const intervalDays =
    nextReps === 1
      ? 1
      : nextReps === 2
        ? 3
        : Math.max(3, Math.round((existing?.intervalDays ?? 3) * prevEase));

  return {
    key: meta.key,
    chapterId: meta.chapterId,
    questionId: meta.questionId,
    prompt: meta.prompt,
    intervalDays,
    ease: Math.min(2.8, Number((prevEase + 0.08).toFixed(2))),
    dueAt: now + intervalDays * DAY_MS,
    reps: nextReps,
    lapses: existing?.lapses ?? 0,
    lastCorrect: true,
  };
}

/**
 * 只返回当前已到期的真实复习卡，按最久逾期优先排序。
 */
export function dueReviewCards(
  cards: Record<string, ReviewCard>,
  now: number,
): ReviewCard[] {
  return Object.values(cards)
    .filter((card) => card.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt || b.lapses - a.lapses);
}

export type ChapterProgressSummary = {
  attempted: number;
  passed: number;
  total: number;
  status: "new" | "learning" | "complete";
};

/**
 * 仅依据真实提交记录汇总章节进度，不虚构完成度。
 */
export function summarizeChapterProgress(
  attempts: Record<string, { attempts: number; correct: boolean }> | undefined,
  totalQuestions: number,
): ChapterProgressSummary {
  const values = Object.values(attempts ?? {});
  const attempted = values.filter((v) => v.attempts > 0).length;
  const passed = values.filter((v) => v.correct).length;
  const status: ChapterProgressSummary["status"] =
    totalQuestions > 0 && passed >= totalQuestions
      ? "complete"
      : attempted > 0
        ? "learning"
        : "new";
  return { attempted, passed, total: totalQuestions, status };
}
