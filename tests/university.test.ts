import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { matchRoute } from "../src/app/router";
import { getLesson } from "../src/content";
import { getAcademyCourse } from "../src/content/academy2/model";
import { laboratories } from "../src/content/academy2/resources";
import {
  diagnosticQuestions,
  filterUniversityChapters,
  formatPracticeLessonCode,
  getUniversityChapter,
  getUniversityCourse,
  uecRoadmap,
  universityChapters,
  universityCourses,
  universityProjects,
  validateUniversityContent,
} from "../src/content/university";
import { scoreDiagnostic } from "../src/grading/university/diagnostic";
import {
  dueReviewCards,
  recordReviewAttempt,
  summarizeChapterProgress,
} from "../src/grading/university/review";
import { gradeMockExam, universityExams, weeksUntilDate } from "../src/grading/university/exam";
import {
  analyzeMatrix2x2,
  evaluateAttentionMatrix,
  evaluateBetaAndPower,
  evaluateGraphCut,
  evaluateSimpsonAndSeeds,
  fitOlsAndRidge,
  simulateCltHistogram,
  simulateGradientDescent,
  simulatorsForCourse,
  universitySimulators,
} from "../src/grading/university/simulators";
import {
  buildZipArchive,
  crc32,
  zipFilenameForProject,
} from "../src/grading/university/starterPack";
import { getPortfolioStarterKit } from "../src/content/university/starterTemplates";
import { universityProgressSchema } from "../src/progress/university";
import { indexVocabulary } from "../src/content/immersion/search";
import {
  academicEnglishGlossary,
  buildUniversityChapterLinks,
  buildUniversityGlossaryEntries,
  lookupOfflineTerm,
  mergeVocabularyEntries,
} from "../src/content/university/academicGlossary";
import { splitHighlightedTerms } from "../src/features/academy2/teaching/termHighlight";
import {
  formatGeneralWordHit,
  lookupGeneralPhraseWords,
  lookupGeneralWord,
  parseMyMemoryResponse,
  protectInlineMath,
  restoreInlineMath,
  type GeneralDictData,
} from "../src/features/immersion/generalDict";

describe("University DS & AI Track content & schema", () => {
  it("passes full Zod validation and cross-reference checks with zero errors", () => {
    expect(validateUniversityContent()).toEqual([]);
    expect(universityCourses.filter((c) => c.tier === "core")).toHaveLength(12);
    expect(universityCourses.filter((c) => c.tier === "practical")).toHaveLength(3);
    expect(universityCourses).toHaveLength(15);
    expect(universityChapters).toHaveLength(45);
    expect(universityProjects).toHaveLength(5);
    expect(uecRoadmap).toHaveLength(4);
    for (const c of universityCourses) {
      expect(c.chapterIds.length, `${c.id} missing 3 deep chapters`).toBeGreaterThanOrEqual(3);
    }
  });

  it("filters deep chapters cleanly by course ID and bilingual query", () => {
    expect(filterUniversityChapters(universityChapters, { courseId: "all", query: "" })).toHaveLength(45);
    expect(filterUniversityChapters(universityChapters, { courseId: "ds101", query: "" })).toHaveLength(3);
    expect(filterUniversityChapters(universityChapters, { courseId: "all", query: "窗口函数" }).map((c) => c.id)).toContain("ds101-ch2");
    expect(filterUniversityChapters(universityChapters, { courseId: "all", query: "xlookup" }).length).toBeGreaterThanOrEqual(1);
    expect(filterUniversityChapters(universityChapters, { courseId: "all", query: "lora" }).map((c) => c.id)).toContain("dl301-ch3");
    expect(filterUniversityChapters(universityChapters, { courseId: "all", query: "power query" }).map((c) => c.id)).toContain("tool101-ch3");
  });

  it("formats interactive practice lesson IDs into clean badges", () => {
    expect(formatPracticeLessonCode("e01-formula-basics")).toBe("E01");
    expect(formatPracticeLessonCode("b-i06")).toBe("B-I06");
    expect(formatPracticeLessonCode("c18-assistant-project")).toBe("C18");
  });

  it("keeps every new chapter marked strictly as draft and links valid Nico resources", () => {
    const labIds = new Set<string>(laboratories.map((l) => l.id));
    for (const ch of universityChapters) {
      expect(ch.qualityState).toBe("draft");
      expect(ch.blocks.length).toBeGreaterThanOrEqual(4);
      expect(ch.questions.length).toBeGreaterThanOrEqual(4);
    }
    for (const course of universityCourses) {
      for (const cid of course.linkedCourses) expect(getAcademyCourse(cid), cid).toBeDefined();
      for (const lid of course.linkedLessons) expect(getLesson(lid), lid).toBeDefined();
      for (const lab of course.linkedLabs) expect(labIds.has(lab), lab).toBe(true);
    }
    expect(getUniversityCourse("tool101")?.linkedLessons).toContain("e01-formula-basics");
    expect(getUniversityChapter("stat202-ch1")?.courseId).toBe("stat202");
  });

  it("parses university routes cleanly", () => {
    expect(matchRoute("/university")).toEqual({ name: "university" });
    expect(matchRoute("/university/course/stat202")).toEqual({
      name: "university-course",
      courseId: "stat202",
    });
    expect(matchRoute("/university/chapter/stat202-ch1")).toEqual({
      name: "university-chapter",
      chapterId: "stat202-ch1",
    });
    expect(matchRoute("/university/other/x")).toEqual({ name: "notfound" });
  });
});

describe("UEC-to-University diagnostic & SRS review pure grading", () => {
  it("scores diagnostic honestly across empty, partial, and perfect submissions", () => {
    const empty = scoreDiagnostic({});
    expect(empty.answeredCount).toBe(0);
    expect(empty.correctCount).toBe(0);
    expect(empty.pillars.every((p) => p.tier === "bridge")).toBe(true);

    const perfectAnswers = Object.fromEntries(
      diagnosticQuestions.map((q) => [q.id, q.answer]),
    );
    const perfect = scoreDiagnostic(perfectAnswers);
    expect(perfect.answeredCount).toBe(10);
    expect(perfect.correctCount).toBe(10);
    expect(perfect.pillars.every((p) => p.tier === "accelerate")).toBe(true);

    const mathOnly: Record<string, string> = {};
    for (const q of diagnosticQuestions) {
      mathOnly[q.id] = q.pillar === "math" ? q.answer : "wrong";
    }
    const mixed = scoreDiagnostic(mathOnly);
    expect(mixed.correctCount).toBe(2);
    expect(mixed.recommendedOrder.at(-1)).toBe("math103");
    expect(mixed.recommendedOrder[0]).toBe("stat101");
  });

  it("schedules SRS intervals, resets on wrong answers, and filters due cards", () => {
    const t0 = 1_700_000_000_000;
    const meta = {
      key: "stat202-ch1:s202-vif-calc",
      chapterId: "stat202-ch1",
      questionId: "s202-vif-calc",
      prompt: "Compute VIF",
    };

    const c1 = recordReviewAttempt(undefined, meta, true, t0);
    expect(c1.intervalDays).toBe(1);
    expect(c1.reps).toBe(1);

    const c2 = recordReviewAttempt(c1, meta, true, t0 + 86_400_000);
    expect(c2.intervalDays).toBe(3);
    expect(c2.reps).toBe(2);

    const c3 = recordReviewAttempt(c2, meta, false, t0 + 4 * 86_400_000);
    expect(c3.intervalDays).toBe(1);
    expect(c3.reps).toBe(0);
    expect(c3.lapses).toBe(1);
    expect(c3.lastCorrect).toBe(false);

    expect(dueReviewCards({ [meta.key]: c3 }, t0 + 4 * 86_400_000)).toHaveLength(0);
    expect(dueReviewCards({ [meta.key]: c3 }, c3.dueAt)).toHaveLength(1);
  });

  it("summarizes chapter completion strictly from actual attempts", () => {
    expect(summarizeChapterProgress(undefined, 4)).toEqual({
      attempted: 0,
      passed: 0,
      total: 4,
      status: "new",
    });
    expect(
      summarizeChapterProgress(
        { q1: { attempts: 1, correct: true }, q2: { attempts: 2, correct: false } },
        4,
      ),
    ).toEqual({
      attempted: 2,
      passed: 1,
      total: 4,
      status: "learning",
    });
    expect(
      summarizeChapterProgress(
        {
          q1: { attempts: 1, correct: true },
          q2: { attempts: 1, correct: true },
        },
        2,
      ),
    ).toEqual({
      attempted: 2,
      passed: 2,
      total: 2,
      status: "complete",
    });
  });
});

describe("University timed mock exams & v1 backup compatibility", () => {
  it("links every mock exam question to a real course and chapter and grades honestly", () => {
    expect(universityExams).toHaveLength(4);
    for (const exam of universityExams) {
      expect(exam.questions).toHaveLength(10);
      for (const q of exam.questions) {
        expect(getUniversityCourse(q.courseId), q.courseId).toBeDefined();
        if (q.chapterId) expect(getUniversityChapter(q.chapterId), q.chapterId).toBeDefined();
      }
    }

    const y1 = universityExams[0]!;
    const empty = gradeMockExam(y1, {}, 30);
    expect(empty.correct).toBe(0);
    expect(empty.unanswered).toBe(10);
    expect(empty.scorePercent).toBe(0);
    expect(empty.missed).toHaveLength(10);

    const halfAnswers: Record<string, string> = {};
    y1.questions.slice(0, 5).forEach((q) => {
      halfAnswers[q.id] = q.answer;
    });
    const half = gradeMockExam(y1, halfAnswers, 120);
    expect(half.correct).toBe(5);
    expect(half.unanswered).toBe(5);
    expect(half.scorePercent).toBe(50);
    expect(half.missed).toHaveLength(5);
    expect(half.byCourse.reduce((s, row) => s + row.total, 0)).toBe(10);

    const allRight = Object.fromEntries(y1.questions.map((q) => [q.id, q.answer]));
    const perfect = gradeMockExam(y1, allRight, 400);
    expect(perfect.correct).toBe(10);
    expect(perfect.scorePercent).toBe(100);
    expect(perfect.missed).toHaveLength(0);
  });

  it("parses legacy v1 university progress records without examHistory or targetStartDate", () => {
    const legacy = {
      version: 1,
      chapterAttempts: {},
      reviewCards: {},
      diagnostic: null,
      projectChecks: {},
      readingMode: "bilingual",
    };
    const parsed = universityProgressSchema.safeParse(legacy);
    expect(parsed.success).toBe(true);
  });

  it("computes remaining weeks until optional intake date honestly", () => {
    const base = Date.parse("2026-12-15T00:00:00Z");
    expect(weeksUntilDate("", base)).toBeNull();
    expect(weeksUntilDate("invalid", base)).toBeNull();
    expect(weeksUntilDate("2026-12-01", base)).toBe(0);
    expect(weeksUntilDate("2026-12-29", base)).toBe(2);
  });

  it("covers all 15 courses with simulators and grades the 8 interactive simulators", () => {
    expect(universitySimulators).toHaveLength(8);
    expect(matchRoute("/university/sim/sim-math101")).toEqual({
      name: "university-sim",
      simId: "sim-math101",
    });

    for (const c of universityCourses) {
      const totalSims = c.linkedLessons.length + simulatorsForCourse(c.id).length;
      expect(totalSims, `${c.id} has no step-by-step simulator`).toBeGreaterThanOrEqual(1);
    }

    expect(simulateGradientDescent(0.5, 2, 10).diverged).toBe(true);
    expect(simulateGradientDescent(0.15, 2, 10).passesChallenge).toBe(true);

    expect(analyzeMatrix2x2(2, 0, 0, 2).passesChallenge).toBe(true);
    expect(analyzeMatrix2x2(1, 0, 0, 1).passesChallenge).toBe(false);

    expect(evaluateGraphCut([0, 1, 1, 1, 0, 0]).cutEdges).toBe(9);
    expect(evaluateGraphCut([0, 1, 1, 1, 0, 0]).passesChallenge).toBe(true);
    expect(evaluateGraphCut([0, 0, 0, 0, 0, 0]).passesChallenge).toBe(false);

    expect(simulateCltHistogram("uniform", 20).passesChallenge).toBe(true);
    expect(simulateCltHistogram("exponential", 4).passesChallenge).toBe(false);

    expect(evaluateBetaAndPower(1, 1, 12, 20, 0.05, 3200).passesChallenge).toBe(true);
    expect(evaluateBetaAndPower(1, 1, 12, 20, 0.05, 200).passesChallenge).toBe(false);

    expect(fitOlsAndRidge(true, 25).passesChallenge).toBe(true);
    expect(fitOlsAndRidge(true, 0).passesChallenge).toBe(false);

    expect(evaluateAttentionMatrix(64, true, true).passesChallenge).toBe(true);
    expect(evaluateAttentionMatrix(64, false, true).passesChallenge).toBe(false);

    expect(evaluateSimpsonAndSeeds(0.85, true).passesChallenge).toBe(true);
    expect(evaluateSimpsonAndSeeds(0.2, true).paradoxActive).toBe(false);
  });

  it("builds valid zero-dependency ZIP starter kits for all 5 portfolio projects", () => {
    for (const proj of universityProjects) {
      const kit = getPortfolioStarterKit(proj.id);
      expect(kit, proj.id).toBeDefined();
      expect(kit!.files.length).toBeGreaterThanOrEqual(6);
      const paths = kit!.files.map((f) => f.path);
      expect(paths.some((p) => p.endsWith("/README.md"))).toBe(true);
      expect(paths.some((p) => p.endsWith("/requirements.txt"))).toBe(true);
      expect(paths.some((p) => p.includes("/src/"))).toBe(true);
      expect(paths.some((p) => p.includes("/tests/"))).toBe(true);

      const zip = buildZipArchive(kit!.files);
      expect(zip.slice(0, 4)).toEqual(new Uint8Array([0x50, 0x4b, 0x03, 0x04]));
      const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
      const eocdSig = view.getUint32(zip.length - 22, true);
      expect(eocdSig).toBe(0x06054b50);
      expect(view.getUint16(zip.length - 12, true)).toBe(kit!.files.length);
      expect(zipFilenameForProject(proj.id)).toBe(`nico-starter-${proj.id}.zip`);
    }
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });

  it("merges academic + 45-chapter glossary cleanly, stems inflections, highlights terms, and keeps v1 progress compatible", () => {
    expect(academicEnglishGlossary.length).toBeGreaterThanOrEqual(80);
    const extras = buildUniversityGlossaryEntries();
    expect(extras.length).toBeGreaterThanOrEqual(academicEnglishGlossary.length);
    const ids = new Set(extras.map((e) => e.id));
    expect(ids.size).toBe(extras.length);

    const merged = mergeVocabularyEntries([], extras);
    const index = indexVocabulary(merged);

    const monotonicMatches = lookupOfflineTerm(index, "monotonic");
    expect(monotonicMatches.length).toBeGreaterThan(0);

    const gradientMatches = lookupOfflineTerm(index, "gradients");
    expect(gradientMatches.length).toBeGreaterThan(0);

    const chapterLinks = buildUniversityChapterLinks(merged);
    const covEntry = merged.find((e) => e.term === "Change of Variables");
    expect(covEntry).toBeDefined();
    expect((chapterLinks.get(covEntry!.id) ?? []).length).toBeGreaterThan(0);
    expect((chapterLinks.get(gradientMatches[0]!.id) ?? []).length).toBeGreaterThan(0);

    // No raw formula symbols inside generated glossary headwords
    expect(extras.some((e) => /[√_^=\\$<>]/.test(e.term))).toBe(false);

    // Deduplicates "0/1 Knapsack" against base "0–1 knapsack problem" while preserving chapter link
    const fakeBaseKnapsack = {
      id: "alg-01-knapsack",
      term: "0–1 knapsack problem",
      domain: "algorithms" as const,
      definitionEn: "Choose items without splitting to maximize value under capacity.",
      meaningZh: "0-1 背包问题",
      aliases: ["Binary knapsack"],
      exampleEn: "DP table over capacity.",
      relatedSenseIds: [],
      topicIds: [],
      sources: [{ title: "Test", url: "https://example.com" }],
      reviewStatus: "editorial-reviewed" as const,
      revision: 1 as const,
    };
    const deduped = mergeVocabularyEntries([fakeBaseKnapsack], extras);
    expect(deduped.some((e) => e.term === "0/1 Knapsack")).toBe(false);
    const dedupLinks = buildUniversityChapterLinks(deduped);
    expect((dedupLinks.get("alg-01-knapsack") ?? []).some((r) => r.chapterId === "cs201-ch2")).toBe(true);

    const sampleText = "Convex functions mitigate overfitting.";
    const segments = splitHighlightedTerms(sampleText, [
      { term: "convex", zh: "凸的", desc: "任意两点连线位于图像上方。" },
      { term: "overfitting", zh: "过拟合", desc: "模型记住训练噪声导致泛化下降。" },
    ]);
    expect(segments.some((s) => s.kind === "term" && s.value.toLowerCase() === "convex")).toBe(true);
    expect(segments.some((s) => s.kind === "term" && s.value.toLowerCase() === "overfitting")).toBe(true);
    expect(segments.map((s) => s.value).join("")).toBe(sampleText);

    const legacyV1 = {
      version: 1,
      chapterAttempts: {},
      reviewCards: {},
      diagnostic: null,
      projectChecks: {},
      readingMode: "bilingual",
    };
    expect(universityProgressSchema.safeParse(legacyV1).success).toBe(true);
    expect(
      universityProgressSchema.safeParse({
        ...legacyV1,
        highlightTerms: false,
        speechRate: 0.9,
      }).success,
    ).toBe(true);
  });

  it("loads offline MIT ECDICT general dictionary, stems inflections, and validates MyMemory responses", () => {
    const raw = readFileSync("public/immersion/general-en-zh.v1.json", "utf8");
    const dict = JSON.parse(raw) as GeneralDictData;
    expect(dict.version).toBe(1);
    expect(Object.keys(dict.words).length).toBeGreaterThanOrEqual(20000);

    const capacity = lookupGeneralWord(dict, "capacity");
    expect(capacity).not.toBeNull();
    expect(capacity!.zh.length).toBeGreaterThan(0);
    expect(formatGeneralWordHit(capacity!, "Translate")).toContain("capacity");

    const choosing = lookupGeneralWord(dict, "choosing");
    expect(choosing).not.toBeNull();
    expect(choosing!.lemma).toBe("choose");

    expect(lookupGeneralWord(dict, "beat")?.zh.length).toBeGreaterThan(0);
    expect(lookupGeneralWord(dict, "weight")?.zh.length).toBeGreaterThan(0);
    expect(lookupGeneralWord(dict, "capacities")?.lemma).toBe("capacity");

    const phraseHits = lookupGeneralPhraseWords(
      dict,
      "For a capacity of 4, choosing one item of weight 4 can beat choosing an item of weight 3.",
    );
    expect(phraseHits.some((h) => h.word === "capacity")).toBe(true);
    expect(phraseHits.some((h) => (h.lemma ?? h.word) === "choose")).toBe(true);
    expect(phraseHits.some((h) => h.word === "weight")).toBe(true);

    expect(
      parseMyMemoryResponse(
        { responseStatus: 200, quotaFinished: false, responseData: { translatedText: "容量" } },
        "capacity",
      ),
    ).toBe("容量");
    expect(
      parseMyMemoryResponse(
        {
          responseStatus: 200,
          quotaFinished: true,
          responseData: { translatedText: "MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS" },
        },
        "capacity",
      ),
    ).toBeNull();

    const mathSample = "A model depends on $w \\in \\mathbb{R}^p$ to reduce $L(w)$ using `NumPy`.";
    const { masked, tokens } = protectInlineMath(mathSample);
    expect(masked).toContain("[[M0]]");
    expect(masked).toContain("[[M1]]");
    expect(masked).toContain("[[M2]]");
    expect(restoreInlineMath("模型依赖 [[M0]]，并用 [[ M2 ]] 最小化 [[M1]]。", tokens)).toBe(
      "模型依赖 $w \\in \\mathbb{R}^p$，并用 `NumPy` 最小化 $L(w)$。",
    );
  });
});
