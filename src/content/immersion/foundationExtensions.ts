import type { Question, TeachingBlock, TopicLesson } from "../academy2/teaching/schema";

type Copy = Readonly<Record<string, string>>;
const blockCopy: Readonly<Record<string, readonly Copy[]>> = {
  "fm-sets": [{
    title: "Set operations and membership",
    "1.body": "A set is determined by its elements. A set can itself be an element of another set. Specify a universe before taking a complement. An element-by-element argument proves set equality more generally than two sample Venn diagrams.",
    "2.caption": "De Morgan's law follows by expressing the complement of a union as two separate membership conditions.",
    "3.title": "Filter a set of logs", "3.given": "The universe consists of 40 logs. Fourteen have a timeout label, 11 have a retry label, and six have both.",
    "3.goal": "Count the logs with exactly one label and the logs with neither label.", "3.method": "Subtract the shared group from each original group to obtain disjoint portions.",
    "3.step.1.title": "Split the two groups", "3.step.1.body": "Eight logs have only a timeout label, and five have only a retry label.",
    "3.step.2.title": "Take the complement", "3.step.2.body": "There are 19 logs in the union, so 21 have neither label.",
    "3.answer": "Thirteen logs have exactly one label, and 21 have neither.", "3.check": "The disjoint counts add up: 8 + 5 + 6 + 21 = 40.",
  }],
  "fm-numbers": [{
    title: "From natural numbers to complex numbers",
    "1.body": "In this course zero is a natural number. A complex number has the form $a+bi$, with $a,b\\in\\mathbb R$ and $i^2=-1$. An irrational number is a real number that cannot be expressed as a ratio of integers. Non-real complex numbers are neither rational nor irrational. The decimal expansion of an irrational number does not terminate or repeat.",
    "2.caption": "Each strict inclusion adds numbers that can solve some equations with no solution in the smaller system.",
    "3.title": "Multiply complex conjugates", "3.goal": "Explain why the product of these two non-real numbers is real.",
    "3.method": "Use the distributive law and $i^2=-1$.",
    "3.step.1.title": "Expand the product", "3.step.1.body": "The two terms linear in i cancel.",
    "3.step.2.title": "Simplify the square", "3.step.2.body": "$4-i^2=5$.",
    "3.answer": "The product is 5.", "3.check": "It also equals the squared modulus $2^2+1^2$, which is nonnegative.",
    "4.title": "Witnesses for the strict inclusions",
    "4.column.1": "Smaller number system", "4.column.2": "New element in the larger system",
    "4.cell.1.1": "Natural numbers", "4.cell.1.2": "$-1$ is an integer.",
    "4.cell.2.1": "Integers", "4.cell.2.2": "$\\frac12$ is rational.",
    "4.cell.3.1": "Rational numbers", "4.cell.3.2": "$\\sqrt2$ is real.",
    "4.cell.4.1": "Real numbers", "4.cell.4.2": "$i$ is complex.",
  }],
  "fm-algebra": [{
    title: "Factor expressions and simplify fractions",
    "1.body": "Factor out a common factor, then check for a difference of squares, a perfect square, or useful grouping. If a product is zero, at least one factor is zero. Before simplifying a fraction, write down the excluded values.",
    "2.caption": "Expand the right-hand sides to verify the identities. A sum of squares is not generally the square of a sum.",
    "3.title": "Keep the domain when simplifying", "3.goal": "Find the simplified expression and the original domain.",
    "3.method": "Use a common factor, a difference of squares, and a perfect square.",
    "3.step.1.title": "Factor both parts", "3.step.1.body": "The numerator is $2(x-2)(x+2)$ and the denominator is $(x-2)^2$.",
    "3.step.2.title": "State the restriction and cancel", "3.step.2.body": "Cancel one factor of $x-2$ only when $x\\ne2$.",
    "3.answer": "$\\frac{2(x+2)}{x-2}$ for $x\\ne2$.",
    "3.check": "Substituting $x=0$ gives −2 in both expressions.",
  }],
  "fm-equations": [{
    title: "Intervals, absolute value, and equation types",
    "1.body": "Parentheses exclude endpoints and brackets include them. Always use parentheses at infinity. The absolute value $|x-a|$ is the distance from x to a. For a linear equation, isolate the unknown. For a quadratic, factor, complete the square, or use the quadratic formula. For a rational equation, exclude zero denominators. For an absolute-value equation, split into cases by sign.",
    "2.caption": "In the distance statement, r is nonnegative. In the quadratic formula, a negative discriminant means no real roots.",
    "3.title": "Make a sign chart for a rational inequality", "3.goal": "Find all real solutions.",
    "3.method": "Split the real line at the zeros of the numerator and the denominator.",
    "3.step.1.title": "Split the intervals", "3.step.1.body": "The critical points are −1 and 3. The numerator and denominator have the same sign on the outer intervals and opposite signs on the middle interval.",
    "3.step.2.title": "Check the endpoints", "3.step.2.body": "At 3 the fraction equals zero. At −1 the denominator is zero.",
    "3.answer": "$(-1,3]$.", "3.check": "Zero is in the solution set and gives −3. Substituting 4 gives a positive result.",
    "4.title": "Check solutions after squaring", "4.goal": "Find all real solutions.",
    "4.method": "Require the right-hand side to be nonnegative, then square both sides and solve the quadratic.",
    "4.step.1.title": "State the constraint", "4.step.1.body": "$x\\ge2$. Squaring and rearranging gives $x^2-5x+4=0$.",
    "4.step.2.title": "Discard extraneous candidates", "4.step.2.body": "The quadratic roots are 1 and 4, but only 4 satisfies the constraint.",
    "4.answer": "$x=4$.", "4.check": "$\\sqrt4=2=4-2$.",
  }, {
    title: "Application: an alarm outside the tolerance",
    "1.body": "A tolerance describes the distance from the target value. With a strict greater-than inequality, the solution consists of two rays.",
    "2.title": "Find the two open rays", "2.given": "The target is 15 with a tolerance of 0.4.",
    "2.goal": "Find all readings that trigger the alarm.", "2.method": "Write $|x-15|>0.4$, then split into a left condition and a right condition.",
    "2.step.1.title": "Left side", "2.step.1.body": "$x-15<-0.4$, so x < 14.6.",
    "2.step.2.title": "Right side", "2.step.2.body": "$x-15>0.4$, so x > 15.4.",
    "2.answer": "$(-\\infty,14.6)\\cup(15.4,\\infty)$.",
    "2.check": "A reading exactly 0.4 from the target is still within tolerance.",
  }],
};

const questionCopy: Readonly<Record<string, Pick<Question, "prompt" | "explanation" | "hint">>> = {
  "exactly-one": { prompt: "Group A has 12 members and group B has nine. Four people belong to both. How many belong to exactly one group?", explanation: "There are 12 + 9 − 2 × 4 = 13.", hint: "Each member in the intersection belongs to both groups." },
  "imaginary-classification": { prompt: "The non-real complex number $3i$ is irrational.", explanation: "An irrational number must be real.", hint: "Not being rational does not imply irrationality for a non-real number." },
  "value-after-factor": { prompt: "Find $\\frac{3x^2-12}{x^2-4x+4}$ when $x=4$.", explanation: "For x ≠ 2, simplify the expression to $3(x+2)/(x-2)$.", hint: "Check that the denominator is nonzero first." },
  endpoints: { prompt: "Give the two endpoints of the closed interval $|2x-6|\\le4$ in increasing order.", explanation: "The double inequality $-4\\le2x-6\\le4$ gives $1\\le x\\le5$.", hint: "Rewrite the absolute-value inequality as a double inequality." },
  "alarm-regions": { prompt: "Which condition means ‘less than one unit away from 15’?", explanation: "A strict distance bound gives an open interval centered at 15.", hint: "Mark the center and the two points one unit away from it." },
  "solve-in-steps": { prompt: "Solve $-2(x-1)\\ge6$ in two steps. First rearrange it into $-2x\\ge c$, then give the upper bound on x.", explanation: "Expand and rearrange to get c = 4. Dividing by −2 reverses the inequality and gives x ≤ −2.", hint: "Isolate the linear term before dividing by a negative number." },
};

function applyBlock(original: TeachingBlock, copy: Copy, path: string): TeachingBlock {
  const text = (field: string, original: string) => copy[path + field] ?? original;
  const optional = (field: string, original?: string) => original === undefined ? undefined : text(field, original);
  if (original.type === "section" || original.type === "disclosure") {
    return { ...original, title: text("title", original.title), blocks: original.blocks.map((block, i) => applyBlock(block, copy, `${path}${i + 1}.`)) };
  }
  if (original.type === "paragraph") return { ...original, body: text("body", original.body) };
  if (original.type === "math") return { ...original, caption: optional("caption", original.caption) };
  if (original.type === "example") return {
    ...original, title: text("title", original.title), given: text("given", original.given),
    goal: text("goal", original.goal), method: text("method", original.method), answer: text("answer", original.answer),
    check: text("check", original.check), assumptions: optional("assumptions", original.assumptions),
    steps: original.steps.map((step, i) => ({
      ...step, title: text(`step.${i + 1}.title`, step.title), body: text(`step.${i + 1}.body`, step.body),
    })),
  };
  if (original.type === "table") return {
    ...original, title: text("title", original.title),
    columns: original.columns.map((column, i) => text(`column.${i + 1}`, column)),
    rows: original.rows.map((row, i) => row.map((cell, j) => text(`cell.${i + 1}.${j + 1}`, cell))),
  };
  return original;
}

export function hasEnglishExtensions(id: string) { return Object.hasOwn(blockCopy, id); }

export function localizeExtensionQuestion(topic: string, question: Question): Question {
  const copy = hasEnglishExtensions(topic) ? questionCopy[question.id] : undefined;
  if (!copy) return question;
  if (question.type === "single" && question.id === "alarm-regions") {
    return {
      ...question, ...copy, options: question.options.map(option => option.id === "outside"
        ? { ...option, label: "$x<14$ or $x>16$", feedback: "This includes points farther than one unit from 15." }
        : option.id === "closed" ? { ...option, feedback: "This also includes the points exactly one unit away." } : option),
    };
  }
  if (question.type === "steps" && question.id === "solve-in-steps") {
    const text = [
      ["Right-hand side c", "Expand to −2x + 2 and move the constant."],
      ["Upper bound on x", "Reverse the inequality when dividing by a negative number."],
    ] as const;
    return { ...question, ...copy, fields: question.fields.map((field, i) => ({ ...field, label: text[i]?.[0] ?? field.label, hint: text[i]?.[1] ?? field.hint })) };
  }
  return { ...question, ...copy };
}

export function localizeFoundationExtensions(lesson: TopicLesson): TopicLesson {
  const copies = blockCopy[lesson.id];
  if (!copies) return lesson;
  return {
    ...lesson,
    blocks: lesson.blocks.map((block, i) => copies[i] ? applyBlock(block, copies[i], "") : block),
    questions: lesson.questions.map(question => localizeExtensionQuestion(lesson.id, question)),
  };
}
