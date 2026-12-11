import { hasLegacyEdition } from "../src/content/immersion/legacyEdition";
import { hasEnglishExtensions } from "../src/content/immersion/foundationExtensions";
import { editions } from "../src/features/immersion/editions";
import { hasEnglishEdition } from "../src/content/immersion/coverage";
import { englishPractice } from "../src/content/immersion/practice";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { academyCourses } from "../src/content/academy2/model";
import { laboratories } from "../src/content/academy2/resources";
import { knowledgeRegistry } from "../src/content/academy2/knowledgeRegistry";
import { knowledgeEdges } from "../src/content/academy2/knowledgeGraph";
import { lessons, getLesson } from "../src/content";
import { findP1Lesson } from "../src/content/academy2/p1";
import { enhanceLesson } from "../src/content/academy2/teaching/p1";
import { findAlgorithmLesson } from "../src/content/academy2/algorithms";
import { findDataLesson } from "../src/content/academy2/data";
import { findP4Lesson } from "../src/content/academy2/advanced";
import { editorialSources } from "./immersion-translation-inventory";
import { a01AlignedFields } from "./immersion-a01-parity";
import { readEditorialPacks } from "./immersion-editorial-audit";
import { advancedProjectCopy, algorithmProjectCopy, dataProjectCopy } from "../src/content/immersion/projectCopy";
import { legacyProject, p4LegacyLesson } from "../src/content/academy2/advanced/legacy";

const output = "docs/academy-2-1/BASELINE.json";
const hash = (value: unknown) =>
  createHash("sha256").update(Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest("hex");

export function snapshot(write: boolean) {
  const art = readdirSync("public/art", { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => entry.parentPath.slice("public/art".length) + "/" + entry.name)
    .sort()
    .map(path => [path, hash(readFileSync("public/art" + path))]);
  const topics = knowledgeRegistry.map(({ id }) => {
    const p1 = findP1Lesson(id);
    const modern = findAlgorithmLesson(id) ?? findDataLesson(id) ?? findP4Lesson(id) ??
      (p1 ? { base: p1, lesson: enhanceLesson(id) } : undefined);
    const legacy = p4LegacyLesson(id);
    const source = modern ?? (legacy ? getLesson(legacy) : undefined);
    if (!source) throw new Error("Unmapped topic " + id);
    return [id, legacy ?? null, modern?.lesson?.blocks.length ?? (legacy ? getLesson(legacy)?.blocks.length : 0), hash(source)];
  });
  const data = {
    main: "eea1b9b63e75c5d43afc90abe891a16481d9668f",
    courses: academyCourses.map(({ id, modules }) => [id, modules.map(module => module.id)]),
    topics,
    legacyLessons: Object.keys(lessons).sort().map(id => [id, hash(lessons[id])]),
    graph: hash(knowledgeEdges),
    artCount: art.length,
    art: hash(art),
  };
  const text = JSON.stringify(data, null, 2) + "\n";
  if (write) writeFileSync(output, text);
  else if (readFileSync(output, "utf8") !== text) throw new Error("Nico 2.0 curriculum, graph, grading source, or art diverged");
  console.log(JSON.stringify({ courses: data.courses.length, modules: academyCourses.reduce((n, c) => n + c.modules.length, 0), topics: topics.length, legacy: data.legacyLessons.length, art: data.artCount }));
}

export function coverage() {
  const baseline = JSON.parse(readFileSync(output, "utf8")) as {
    topics: [id: string, legacy: string | null, blocks: number, revision: string][];
    legacyLessons: [id: string, revision: string][];
  };
  const inventory = editorialSources();
  const packs = readEditorialPacks(inventory);
  const a01Fields = a01AlignedFields().size;
  const index = Object.fromEntries([...packs.entries()].map(([id, pack]) => [
    id, { title: pack.fields[inventory[id]!.title] ?? null },
  ]));
  writeFileSync("src/content/immersion/topic-edition-index.json", JSON.stringify(index, null, 2) + "\n");
  const finalReview = new Map(readFileSync("docs/academy-2-1/FINAL_TOPIC_REVIEW.csv", "utf8").trim().split("\n").slice(1).map(row => {
    const [id, , scope] = row.split(",");
    return [id, scope];
  }));
  const sources = new Map(baseline.topics.map(([id, legacy, blocks, revision]) => [id, { legacy, blocks, revision }]));
  const quote = (value: string | number) => '"' + String(value).replaceAll('"', '""') + '"';
  const header = ["topic_id", "course_id", "module_id", "legacy_lesson_id", "source_sha256", "source_blocks", "english_status", "english_revision", "english_reading_blocks", "english_core_questions", "academic_review", "pending", "authored_source_fields", "shared_source_fields", "translatable_source_fields"];
  const rows = knowledgeRegistry.map(({ id, course, module }) => {
    const source = sources.get(id);
    if (!source) throw new Error("Missing source revision for " + id);
    const edition = hasEnglishEdition(id) ? editions[id] : undefined;
    const legacyEdition = source.legacy ? hasLegacyEdition(source.legacy) : false;
    const pack = packs.get(source.legacy ?? id);
    return [
      id, course, module, source.legacy ?? "", source.revision, source.blocks,
      edition || legacyEdition || pack ? "partial" : "untranslated",
      edition?.revision ?? (legacyEdition ? "legacy-en1" : pack ? "topic-en1" : ""),
      edition?.blocks.length ?? (legacyEdition ? 4 : 0),
      hasEnglishEdition(id) ? englishPractice[id].length : legacyEdition ? 4 : 0,
      finalReview.get(id) ?? "no field-level academic review recorded",
      edition ? (hasEnglishExtensions(id) ? "specialized labs, executable code comparisons, and associated UI" : "expanded exercises, lab, project, and associated UI")
        : legacyEdition ? "43 dedicated A01 fields paired and reviewed; linked experience and independent review pending"
          : pack ? (pack.mapped + pack.shared === pack.total ? "linked experience and complete academic review" : "untranslated fields, linked experience and complete academic review") : "English reading, questions, and linked experience",
      pack?.mapped ?? (legacyEdition ? a01Fields : 0), pack?.shared ?? 0, inventory[source.legacy ?? id]?.source.length ?? 0,
    ];
  });
  writeFileSync("docs/academy-2-1/TOPIC_COVERAGE.csv", [header, ...rows].map(row => row.map(quote).join(",")).join("\n") + "\n");
  const legacyKnowledge = baseline.topics.find(([, legacy]) => legacy === "a01-binary")?.[0];
  if (!legacyKnowledge) throw new Error("A01 knowledge mapping missing");
  const legacyBlocks = ["opening", "explain-1-1", "explain-1-2", "explain-1-3", "explain-2-1", "explain-2-2", "explain-2-3", "summary-1", "summary-2", "summary-3"];
  const blockRows = ["topic_id,edition_revision,block_id,chinese_source", ...Object.entries(editions).flatMap(([id, edition]) => (
    edition.blocks.map(block => [id, edition.revision, block.id, block.source].map(quote).join(","))
  )), ...legacyBlocks.map(id => [legacyKnowledge, "legacy-en1", id, "src/content/lessons/a01-binary.ts"].map(quote).join(","))];
  writeFileSync("docs/academy-2-1/BLOCK_ALIGNMENT.csv", blockRows.join("\n") + "\n");
  const fieldRows = ["topic_or_legacy_id,domain,source_field_sha256,english_field_sha256", ...[...packs].flatMap(([id, pack]) =>
    Object.entries(pack.fields).map(([source, english]) => [id, pack.domain, hash(source), hash(english)].map(quote).join(","))
  )];
  writeFileSync("docs/academy-2-1/FIELD_ALIGNMENT.csv", fieldRows.join("\n") + "\n");
  const translatedProjects = new Set([...Object.keys(advancedProjectCopy), ...Object.keys(algorithmProjectCopy), ...Object.keys(dataProjectCopy), "foundation-statistics", "intermediate-mathematics", "intermediate-statistics"]);
  const securityLabNotes: Readonly<Record<string, string>> = {
    "a18-passwords": "English lesson overlay and simulator controls, derivation status, MFA feedback, and event log; public sample values and verifier bytes retained",
    "a19-phishing": "English lesson overlay, fictional inbox summaries, evidence, decision feedback, and event log; reserved-domain evidence remains read-only",
    "a20-least-privilege": "English lesson overlay, permissions, app results, backup and restore feedback, and event log; original note data and checks retained",
  };
  const surfaces = [
    ["type", "id", "route", "english_status", "notes"],
    ...baseline.legacyLessons.map(([id]) => ["legacy_lesson", id, "/lesson/" + id, hasLegacyEdition(id) || packs.has(id) ? "partial" : "untranslated",
      hasLegacyEdition(id) ? "Dedicated English player, switch simulator and questions; related screens and independent review pending"
        : securityLabNotes[id] ?? (packs.has(id) ? "English display-text overlay; simulator controls and other sources still need review" : "Original player, lab and assessment retained")]),
    ...laboratories.map(({ id, english }) => ["laboratory", id, "/lab/" + id, "partial", english + " English directory and workbench UI; model-generated values and prose need individual review"]),
    ...academyCourses.map(({ id }) => {
      const foundation = id === "foundation-mathematics";
      const original = legacyProject(id);
      return ["project", id, original ? "/lesson/" + original : "/projects/" + id,
        foundation ? "english-ui" : translatedProjects.has(id) || original ? "partial" : "untranslated",
        foundation ? "Brief, rubric, workbench, numeric checks, JSON labels and Markdown report in English"
          : original ? "Original lesson has a display-text overlay; simulator and runtime copy pending"
          : translatedProjects.has(id) ? "English workbench and report template; remaining model outputs need review"
          : "Brief, rubric, and report pending"];
    }),
    ["laboratory-workbenches", "foundation-mathematics", "/lab/math?bench=foundation-mathematics/functions", "partial", "Four course workbenches in English; specialized Math Lab tools and directory pending"],
    ["assessment", "p1-core-practice", "/topics/fm-sets", "partial", "132 English core questions across 33 topics with matched original answer contracts"],
    ["assessment", "extended-question-bank", "/courses", "partial", "Structured questions and selected P1–P3 variants localized; runtime feedback and remaining generators pending"],
    ["system", "navigation-shell", "/", "english-ui", "Desktop and mobile navigation, homepage shell, top bar, and loading states in English"],
    ["system", "settings", "/settings", "english-ui", "Appearance, preferences, local import, export, confirmation, and error messages in English"],
    ["system", "profile", "/me", "english-ui", "Profile editor, progress, original path titles, and badges in English"],
    ["system", "course-catalog", "/courses", "partial", "English main and legacy catalogues, module headings, and prerequisite copy"],
    ["system", "path-guides", "/paths", "partial", "English path guides, legacy maps, and knowledge graph controls"],
    ["simulator", "legacy-foundation-a", "/paths/a", "partial", "English controls and feedback for gates, adders, CPU, memory, OS, terminal, subnetting, DNS, switching, reassembly, TCP, A18 passwords, A19 phishing evidence, and A20 least privilege; other simulator families remain partial"],
    ["laboratory-workbenches", "independent-math-statistics", "/lab/math", "partial", "English controls, instructions and report labels across 29 experiments; remaining model error messages need review"],
    ["simulator", "code-editors", "/lesson/b01-variables", "partial", "Python, JavaScript, and HTML controls and common states in English; generated execution diagnostics need full review"],
    ["system", "study", "/study", "partial", "English study library, reading controls, and backup dialog; existing learner data preserved"],
    ["system", "technical-vocabulary", "/vocabulary", "english-ui", "4,519 stored records, 4,515 searchable senses; equivalent records retain bookmark compatibility"],
    ["system", "ai-tutor", "/lab/tutor", "partial", "English default responses; UI and live-service validation pending"],
    ["system", "prompt-lab", "/lab/prompt", "english-ui", "English lab shell, original rule scoring with English examples, and contextual feedback"],
  ];
  writeFileSync("docs/academy-2-1/SURFACE_COVERAGE.csv", surfaces.map(row => row.map(quote).join(",")).join("\n") + "\n");
}
