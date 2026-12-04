import { parseReadingOutput, readingPromptRevision, type ReadingMode, type ReadingOutput } from "../../ai/immersionProtocol";
import { vocabularyRevision } from "../../content/immersion/vocabulary";
import type { ReadingSelection } from "./selection";

const storageKey = "nico-reading-assistance-v1";
const maxEntries = 36;

export async function digest(text: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

export function readingKey(mode: ReadingMode, selection: Pick<ReadingSelection, "topic" | "domain" | "blocks" | "revision" | "text" | "formulas" | "context">) {
  return digest(JSON.stringify([readingPromptRevision, vocabularyRevision, mode, selection.topic, selection.domain, selection.blocks, selection.revision, selection.text, selection.context, selection.formulas]));
}

function entries(): [string, unknown][] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw || raw.length > 230_000) return [];
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(entry => Array.isArray(entry) && typeof entry[0] === "string").slice(-maxEntries) : [];
  } catch { return []; }
}

export function cachedReading(key: string, mode: ReadingMode, selected: string) {
  return parseReadingOutput(entries().find(entry => entry[0] === key)?.[1], mode, selected);
}

export function cacheReading(key: string, output: ReadingOutput) {
  try {
    const next = entries().filter(entry => entry[0] !== key).concat([[key, output]]);
    localStorage.setItem(storageKey, JSON.stringify(next.slice(-maxEntries)));
  } catch { /* The current reading result remains usable. */ }
}

export function clearReadingCache() {
  try {
    localStorage.removeItem(storageKey);
    return true;
  } catch { return false; }
}
