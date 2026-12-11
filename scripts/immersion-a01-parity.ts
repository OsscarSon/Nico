import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { getLesson } from "../src/content";
import { englishLegacyLesson } from "../src/content/immersion/legacyEdition";
import { localizeOriginalLesson } from "../src/content/immersion/topicCopy";

export function a01AlignedFields() {
  const source = getLesson("a01-binary")!;
  const edition = englishLegacyLesson(source);
  const originals: string[] = [];
  const translations: string[] = [];
  localizeOriginalLesson(source, field => { originals.push(field); return field; });
  localizeOriginalLesson(edition, field => { translations.push(field); return field; });
  assert.equal(translations.length, originals.length);
  const pairs = new Map<string, string>();
  originals.forEach((original, index) => {
    if (!/\p{Script=Han}/u.test(original)) return;
    const english = translations[index]!;
    assert.match(english, /[A-Za-z]/);
    assert.doesNotMatch(english, /\p{Script=Han}/u);
    pairs.set(original, english);
  });
  return pairs;
}

export function writeA01Parity() {
  const rows = [["original_field", "english_field"], ...a01AlignedFields()];
  const csv = rows.map(row => row.map(cell => '"' + cell.replaceAll('"', '""') + '"').join(",")).join("\n");
  writeFileSync("docs/academy-2-1/A01_FIELD_PARITY.csv", csv + "\n");
  console.log(JSON.stringify({ dedicatedA01Fields: rows.length - 1 }));
}
