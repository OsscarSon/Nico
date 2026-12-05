import type { Question } from "../academy2/teaching/schema";

export function englishFoundationVariant(question: Question | null, topic: string, seed: number, verification = false) {
  if (!question) return question;
  // The generator owns the answer. The English copy uses the same seven teaching inputs.
  const n = 2 + ((seed >>> 0) % 7);
  let prompt: string;
  switch (topic) {
    case "fm-equations":
      prompt = `Solve $3x + ${n + 2} = ${4 * n + 2}$ for x.`;
      break;
    case "fm-polynomial":
      prompt = `Find the remainder when $x^3-2x+4$ is divided by $x-${n}$.`;
      break;
    case "fm-exponential":
      prompt = `Find the base-${n} logarithm of ${n ** (verification ? 4 : 3)}.`;
      break;
    case "fm-sequences":
      prompt = `An arithmetic sequence has first term ${n} and difference 3. Find its seventh term.`;
      break;
    case "fm-dot":
      prompt = `Find the dot product of $(${n},2)$ and $(3,4)$.`;
      break;
    default: return question;
  }
  return {
    ...question, prompt,
    explanation: "Correct. Explain why the calculation gives this result.",
    hint: "Write down the equation or definition and substitute the given values.",
  };
}
