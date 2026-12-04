import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { academyCourses } from "../src/content/academy2/model";
import { knowledgeRegistry } from "../src/content/academy2/knowledgeRegistry";
import { knowledgeEdges } from "../src/content/academy2/knowledgeGraph";
import { lessons, getLesson } from "../src/content";
import { findP1Lesson } from "../src/content/academy2/p1";
import { enhanceLesson } from "../src/content/academy2/teaching/p1";
import { findAlgorithmLesson } from "../src/content/academy2/algorithms";
import { findDataLesson } from "../src/content/academy2/data";
import { findP4Lesson } from "../src/content/academy2/advanced";
import { p4LegacyLesson } from "../src/content/academy2/advanced/legacy";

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
    const modern = findAlgorithmLesson(id)?.lesson ?? findDataLesson(id)?.lesson ??
      findP4Lesson(id)?.lesson ?? (findP1Lesson(id) ? enhanceLesson(id) : undefined);
    const legacy = p4LegacyLesson(id);
    const source = modern ?? (legacy ? getLesson(legacy) : undefined);
    if (!source) throw new Error("Unmapped topic " + id);
    return [id, legacy ?? null, source.blocks.length, hash(source)];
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
