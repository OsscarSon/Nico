import type { Project } from "../academy2/p1/projects";
import type { Bench, Output } from "../academy2/p1/workbench";
import type { ReportData } from "../academy2/p1/reporting";

const workbenchCopy: Readonly<Record<string, { title: string; intro: string; fields: string[]; measures: string[] }>> = {
  algebra: {
    title: "Sets, equations, and inequalities",
    intro: "Calculate the intersection without counting repeated items twice. Then make the linear coefficient negative and observe what changes in the equation and inequality.",
    fields: ["Set A", "Set B", "Coefficient a", "Comparison value c"],
    measures: ["Intersection", "Size of the union", "ax = c", "ax ≤ c"],
  },
  functions: {
    title: "Functions, vertices, and zeros",
    intro: "Change the coefficients and compare the graphs. Set a to zero to test a linear or constant function. The graph shows x from −5 to 5.",
    fields: ["Quadratic coefficient a", "Linear coefficient b", "Constant c"],
    measures: ["Model", "Real zeros", "Vertex", "y-intercept"],
  },
  vectors: {
    title: "Vectors, trigonometry, and rotations",
    intro: "Choose a rotation angle in degrees. Compare the vector's length before and after rotation and observe the dot product.",
    fields: ["First coordinate x", "Second coordinate y", "Rotation angle (degrees)"],
    measures: ["cos θ", "sin θ", "Rotated vector", "Length before rotation", "Length after rotation", "Dot product"],
  },
  proof: {
    title: "Truth tables and finite counterexample search",
    intro: "Compare an implication with its converse. Searching a finite range can discover counterexamples. A proof about all integers still needs an argument for arbitrary integers.",
    fields: ["Enumerate from −n to n"],
    measures: ["P ⇒ Q for inputs 00, 01, 10, 11", "Integers examined", "Counterexample to ‘every even integer is divisible by four’", "Odd products of consecutive integers"],
  },
};
const workbenchValues: Readonly<Record<string, string>> = {
  "所有实数": "All real numbers", "无解": "No solution", "无": "None",
  "无（二次项为 0）": "None (the quadratic coefficient is zero)", "当前区间未找到": "None found in the tested interval",
};

function localizeOutput(output: Output, names: string[]): Output {
  return {
    ...output,
    values: output.values.map(([name, value], i) => [
      names[i] ?? name,
      typeof value === "string"
        ? workbenchValues[value] ?? value.replaceAll("真", "True").replaceAll("假", "False").replaceAll("、", ", ")
        : value,
    ]),
  };
}

export function englishFoundationWorkbench(key: string, bench: Bench): Bench {
  const [course, module] = key.split("/");
  const copy = course === "foundation-mathematics" && module ? workbenchCopy[module] : undefined;
  if (!copy) return bench;
  return {
    ...bench, title: copy.title, intro: copy.intro,
    fields: bench.fields.map((field, i) => ({ ...field, name: copy.fields[i] ?? field.name })),
    run(values) {
      try {
        return localizeOutput(bench.run(values), copy.measures);
      } catch (error) {
        const original = error instanceof Error ? error.message : "";
        const validRange = /请输入 (.+) 到 (.+) 的有效数值/.exec(original);
        const listRange = /请提供 (.+) 至 (.+) 个数值/.exec(original);
        if (validRange) throw Error(`Enter a valid number from ${validRange[1]} to ${validRange[2]}.`);
        if (listRange) throw Error(`Enter ${listRange[1]} to ${listRange[2]} numbers separated by commas or spaces.`);
        if (original.includes("需要整数")) throw Error("This input must be an integer.");
        throw Error("Check your inputs and try again.");
      }
    },
    scratch: bench.scratch.replaceAll("a 不能为零", "a must be nonzero").replaceAll("a 非零", "a is nonzero"),
    library: bench.library.replaceAll("常数放在前面", "put the constant coefficient first"),
  };
}

export const functionProjectRubric = [
  "Set the leading coefficient to 1 and roots to 1 and 3. Pass all three automated numerical checks.",
  "Save a comparison run. Explain how changing a coefficient affects the roots, vertex, or opening direction.",
  "Explain how to check the graph with an exact result, and state a limit of the displayed interval or numerical approximation.",
];
export function englishFunctionProject(project: Project): Project {
  return {
    ...project,
    bench: {
      ...englishFoundationWorkbench("foundation-mathematics/functions", project.bench),
      title: "Visualize and verify a quadratic function",
      intro: "Use the graph to explore, then design the function by factoring. Save the coefficients and what you observed in each run.",
    },
    steps: [
      "Start with y = x². Record its vertex and zeros, then change the constant and linear terms separately. Compare where each curve meets the axes.",
      "Design a quadratic with leading coefficient 1 and real zeros 1 and 3. Use the factors (x − 1)(x − 3) to determine the coefficients, then run the experiment.",
      "Find the axis of symmetry, the height of the vertex, and the function value at x = 4. Check the values independently with NumPy Polynomial. Its coefficient list starts with the constant.",
    ],
    review: "Explain how the three coefficients affect the graph and which changes leave its opening direction the same.",
    evidence(values) {
      try {
        const [axis, vertex, evaluation] = project.evidence(values);
        return [
          { ...axis, prompt: "x-coordinate of the axis of symmetry", explanation: "Average the two real zeros." },
          { ...vertex, prompt: "y-coordinate of the vertex", explanation: "Evaluate the function at the axis of symmetry." },
          { ...evaluation, prompt: "Function value at x = 4", explanation: "Check one point on the curve away from the zeros." },
        ];
      } catch {
        throw Error("First configure a quadratic with leading coefficient 1 and real zeros at 1 and 3.");
      }
    },
  };
}

export function englishProjectMarkdown(report: ReportData) {
  const bullet = ([label, value]: readonly [string, string | number]) => "- " + label + ": " + value;
  return [
    "# " + report.title,
    "## Task and inputs", ...report.settings.map(bullet),
    "## Computed results", ...report.measures.map(bullet),
    "## Numerical evidence (automatically checked)",
    ...report.measuredEvidence.map(({ prompt, answer }) => bullet([prompt, answer])),
    ...(report.comparison ? [
      "## Comparison run", "### Inputs", ...report.comparison.settings.map(bullet),
      "### Results", ...report.comparison.measures.map(bullet),
    ] : []),
    "## Interpretation (for review)", report.note || "No interpretation recorded.",
    "## Limitations (for review)", report.limits || "No limitations recorded.",
    "## Data and readings", ...(report.reference ? ["Original data: " + report.reference] : []), ...report.readings.map(bullet),
  ].join("\n\n");
}
