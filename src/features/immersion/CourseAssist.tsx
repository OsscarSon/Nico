import { getLesson } from "../../content";
import { hasEnglishEdition } from "../../content/immersion/coverage";
import { englishLegacyLesson, hasLegacyEdition, legacyParagraph } from "../../content/immersion/legacyEdition";
import { loadTopicEditions, topicCopyRevision } from "../../content/immersion/topicEditions";
import { translateAlignedTopic } from "./alignedTopicReading";
import type { ReadingMode, ReadingOutput } from "../../ai/immersionProtocol";
import ReadingAssist from "./ReadingAssist";
import type { ReadingSelection } from "./selection";

async function alignedReading(selection: ReadingSelection, mode: ReadingMode): Promise<ReadingOutput | undefined> {
  if (hasEnglishEdition(selection.topic)) {
    const authored = (await import("./editions")).localReading(selection, mode);
    if (authored) return authored;
  }
  if (mode === "Translate" && selection.revision === topicCopyRevision) {
    const pack = await loadTopicEditions(selection.domain);
    const copy = pack[selection.topic];
    return copy ? translateAlignedTopic(copy, selection) : undefined;
  }
  if (mode !== "Translate" || selection.formulas.length || selection.revision !== "legacy-en1" || !hasLegacyEdition(selection.topic)) return;
  const source = getLesson(selection.topic);
  if (!source) return;
  const edition = englishLegacyLesson(source);
  const plain = (value: string) => value.replaceAll("**", "").replace(/\s+/g, " ").trim();
  const displayed = selection.blocks.map(block => legacyParagraph(edition, block));
  if (displayed.some(value => value === undefined) || displayed.map(value => plain(value!)).join("\n") !== selection.text) return;
  const passages = selection.blocks.map(block => legacyParagraph(source, block));
  if (passages.some(value => value === undefined || value.includes("`"))) return;
  return { mode, text: passages.map(value => plain(value!)).join("\n\n") };
}

export default function CourseAssist() {
  return <ReadingAssist localReading={alignedReading} />;
}
