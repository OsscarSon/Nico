import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { editorialSources } from "./immersion-translation-inventory";
import { readEditorialPacks } from "./immersion-editorial-audit";
import { sharedTopicText } from "../src/content/immersion/commonTopicCopy";
import { hasLegacyEdition } from "../src/content/immersion/legacyEdition";

export function writeBacklog() {
  const inventory = editorialSources();
  const packs = readEditorialPacks(inventory);
  const root = "src/content";
  const files = ["academy2", "lessons"].flatMap(directory =>
    readdirSync(root + "/" + directory, { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile() && /\.(?:ts|json)$/.test(entry.name))
      .map(entry => {
        const path = entry.parentPath + "/" + entry.name;
        const text = readFileSync(path, "utf8");
        return { path, text };
      }));
  const rows: string[][] = [];
  for (const [id, item] of Object.entries(inventory)) {
    const pack = packs.get(id);
    for (const source of item.source) {
      if ((pack && Object.hasOwn(pack.fields, source)) || sharedTopicText(source)) continue;
      const literal = JSON.stringify(source).slice(1, -1);
      const fileMatches = files.filter(file => file.text.includes(source) || file.text.includes(literal));
      rows.push([
        item.domain, hasLegacyEdition(id) ? "src/content/immersion/legacyEdition.ts" : `src/content/immersion/topic-editions/${item.domain}.json`, id, item.course,
        item.title, item.legacy ?? "", item.kinds[source]!.join(" | "),
        hasLegacyEdition(id) ? "A01 display mapped by dedicated edition; review source parity" : "check active fallback before authoring",
        fileMatches.map(file => file.path).join(" | "),
        createHash("sha256").update(source).digest("hex"), source,
      ]);
    }
  }
  const header = ["domain", "translation_file", "knowledge_or_legacy_id", "course_id", "title", "linked_legacy_id", "task_types", "fallback_note", "source_literal_matches", "source_text_sha256", "source_text"];
  const csv = [header, ...rows].map(row => row.map(cell => '"' + cell.replaceAll('"', '""') + '"').join(",")).join("\n") + "\n";
  writeFileSync("docs/academy-2-1/UNMAPPED_FIELDS.csv", csv);
  console.log(JSON.stringify({ unmappedFields: rows.length, sourceLiteralMatches: rows.filter(row => row[8]).length }));
}
