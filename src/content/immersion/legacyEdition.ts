import type { Block, Lesson, QuizItem } from "../schema";

const binaryQuiz: (Omit<QuizItem, "answer" | "options"> & { options?: string[] })[] = [
  {
    q: "What is binary 00001101 in decimal?",
    why: "The active place values are 8, 4, and 1, so 8 + 4 + 1 = 13.",
    wrongHints: {
      0: "11 is 00001011 (8 + 2 + 1). Read the place values as 1, 2, 4, and 8 starting at the right.",
      2: "14 is 00001110 (8 + 4 + 2). Check the rightmost bit: its value is 1 and it is on.",
      3: "15 is 00001111, with all four low bits on. In 00001101, the second bit from the right is off.",
    },
  },
  {
    q: "How many distinct values can five binary bits represent?",
    why: "Each bit doubles the number of patterns, so five bits give 2 × 2 × 2 × 2 × 2 = 32 values, from 0 to 31.",
    wrongHints: {
      0: "10 is 5 × 2. Each additional bit doubles the number of combinations already possible.",
      1: "25 is 5 × 5. There are two possible states per bit, so use the fifth power of two.",
      2: "31 is the largest value, but 0 through 31 inclusive are 32 values. Include zero in the count.",
    },
  },
  {
    q: "Why do standard digital circuits commonly use binary instead of decimal?",
    options: [
      "Binary mathematics is always faster than decimal mathematics",
      "It is usually more reliable to distinguish two voltage ranges than ten narrow ranges",
      "Computers were invented before decimal notation",
      "Binary always requires less electrical power",
    ],
    why: "Physical voltages fluctuate. With two signal ranges, designers can leave room for variation between the ranges. Distinguishing more levels is possible, but each level needs enough separation in the presence of noise.",
    wrongHints: {
      0: "The key issue is physical signal reliability. Changing numeral notation alone does not determine how fast an implementation runs.",
      2: "Decimal notation existed long before computers. The decision concerns how to represent states reliably in hardware.",
      3: "Power consumption depends on the circuit design. Two well-separated states are useful primarily because they are easier to distinguish reliably.",
    },
  },
];

const opening = "A photo, a song, and a message on your phone all use the same basic representation: sequences of bits. Use eight switches to see how such a sequence represents a number.";
const explanations = [
  {
    title: "One bit, two states",
    body: [
      "The smallest unit of digital information is a **bit**. It has two possible states. Here, off represents 0 and on represents 1.",
      "Put several bits together to get more combinations. Two switches give four patterns, and three switches give eight.",
      "A group of eight bits is a **byte**, a common unit for measuring stored data.",
    ],
  },
  {
    title: "Read the place value of each bit",
    body: [
      "In decimal notation, the rightmost digit counts ones, the next counts tens, and the next counts hundreds. Each move to the left multiplies the place value by ten.",
      "Binary follows the same rule with a multiplier of **2**. Starting at the right, the eight switches are worth 1, 2, 4, 8, 16, 32, 64, and 128.",
      "Add the place values of the switches that are on. For 00100101, the active values are 32, 4, and 1, so the decimal value is 37.",
    ],
    callout: "This lesson uses unsigned binary integers. Representations of negative integers use different rules.",
  },
] as const;
const summary = [
  "A bit has two states, 0 and 1. Eight bits make one byte.",
  "Starting from the right, binary place values are 1, 2, 4, 8, and so on. Each place to the left is worth twice as much. Add the values at positions with a 1 to get the decimal number.",
  "A sequence of n bits has 2 to the power n distinct patterns. Adding one bit doubles the number.",
];

export function legacyEditionTitle(id: string) {
  return id === "a01-binary" ? "Binary: how computers represent numbers" : undefined;
}

export function hasLegacyEdition(id: string) { return legacyEditionTitle(id) !== undefined; }

export function englishLegacyLesson(source: Lesson): Lesson {
  if (!hasLegacyEdition(source.id)) return source;
  const blocks = source.blocks.map((block, i): Block => {
    if (block.type === "hook") return { ...block, text: opening };
    if (block.type === "explain") {
      const text = explanations[i - 1];
      if (!text) throw Error("Unmapped A01 explanation");
      return { ...block, ...text, body: [...text.body] };
    }
    if (block.type === "sim") return block.mode === "challenge"
      ? { ...block, title: "Challenge: set the target number", intro: "Set the switches for each of the three targets, then select Check. Start by considering the largest available place value." }
      : { ...block, title: "Explore the switches", intro: "Toggle the leftmost and rightmost switches. How much does each change the total?" };
    if (block.type === "quiz") return { ...block, items: block.items.map((item, pos) => ({ ...item, ...binaryQuiz[pos]! })) };
    if (block.type === "transfer") return {
      ...block,
      prompt: "A sign has eight lamps, each either on or off, and can show up to 256 patterns. Two more lamps bring the total to ten. How many patterns can the sign now show?",
      hint: "Each additional lamp doubles the number of patterns. By what factor do two new lamps increase the total?",
      why: "Two extra lamps double the total twice, so 256 × 4 = 1024. Equivalently, compute 2 to the tenth power.",
    };
    return { ...block, points: summary };
  });
  return {
    ...source, blocks,
    title: legacyEditionTitle(source.id)!,
    objectives: [
      "Explain what a bit is.",
      "Convert unsigned eight-bit binary values (0–255) to decimal.",
      "Calculate how many distinct values n bits can represent.",
    ],
  };
}

export function legacyParagraph(lesson: Lesson, blockId: string) {
  if (blockId === "opening") {
    const hook = lesson.blocks[0];
    return hook?.type === "hook" ? hook.text : undefined;
  }
  const body = /^explain-(\d+)-(\d+)$/.exec(blockId);
  if (body) {
    const block = lesson.blocks[Number(body[1])];
    return block?.type === "explain" ? block.body[Number(body[2]) - 1] : undefined;
  }
  const summary = /^summary-(\d+)$/.exec(blockId);
  const last = lesson.blocks.at(-1);
  return summary && last?.type === "summary" ? last.points[Number(summary[1]) - 1] : undefined;
}
