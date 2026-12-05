import { z } from "zod";

export const readingModes = ["Translate", "Simplify", "Explain", "Break down"] as const;
export type ReadingMode = typeof readingModes[number];
export const readingPromptRevision = "reading-1";
export const maxSelection = 4000;
const key = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9-]{0,89}$/);

export const readingRequestSchema = z.object({
  kind: z.literal("reading"),
  mode: z.enum(readingModes),
  selected: z.string().trim().min(1).max(maxSelection),
  topic: key,
  domain: z.string().min(1).max(60),
  blocks: z.array(key).min(1).max(20),
  glossary: z.string().max(600),
});

export const feedbackRequestSchema = z.object({
  kind: z.literal("english-feedback"),
  topic: key,
  task: z.string().trim().min(1).max(600),
  answer: z.string().trim().min(1).max(1800),
});

const paragraph = z.string().trim().min(1).max(3600);
export const readingOutputSchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("Translate"), text: paragraph }),
  z.object({ mode: z.literal("Simplify"), text: paragraph }),
  z.object({ mode: z.literal("Explain"), text: paragraph }),
  z.object({
    mode: z.literal("Break down"),
    text: paragraph,
    parts: z.array(z.object({
      role: z.enum(["Main clause", "Subject", "Predicate", "Subordinate clause", "Condition", "Cause", "Result", "Quantifier", "Qualifier", "Target"]),
      text: z.string().trim().min(1).max(500),
      meaning: z.string().trim().min(1).max(300),
    })).min(1).max(12),
  }),
]);
export const feedbackOutputSchema = z.object({
  technical: z.string().trim().min(1).max(1000),
  expression: z.string().trim().min(1).max(1000),
});

export type ReadingOutput = z.infer<typeof readingOutputSchema>;
export type EnglishFeedback = z.infer<typeof feedbackOutputSchema>;

const tokens = (text: string) => text.match(/«MATH_[0-9]+»/g) ?? [];
export function parseReadingOutput(candidate: unknown, mode: ReadingMode, source: string): ReadingOutput | undefined {
  const parsed = readingOutputSchema.safeParse(candidate);
  if (!parsed.success || parsed.data.mode !== mode) return;
  const expected = tokens(source).join("|");
  if (tokens(parsed.data.text).join("|") !== expected || /[«»]/.test(parsed.data.text.replace(/«MATH_[0-9]+»/g, ""))) return;
  if (parsed.data.mode === "Break down" && parsed.data.parts.some(part => !source.includes(part.text) || tokens(part.meaning).length)) return;
  return parsed.data;
}
