import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { evaluate, type Response } from "../src/grading/academy2/teaching/questions";
import { advancedTopicProgram } from "../src/content/academy2/advanced/programs";
import { academicPrograms } from "../src/content/academy2/advanced/academicPrograms";
import { findP4Lesson } from "../src/content/academy2/advanced";
import { qaFixedQuestions } from "../src/content/academy2/advanced/qaQuestions";
import { questionSchema } from "../src/content/academy2/teaching/schema";
import { algorithmCode } from "../src/content/academy2/algorithms/python";
import { additionalPrograms } from "../src/content/academy2/algorithms/extraPython";
import { findDataLesson } from "../src/content/academy2/data";
import { reasoningQuestions } from "../src/content/academy2/applied/reasoning";
import { landmarkMap } from "../src/grading/academy2/applied/compute";
import { emit, fold, interpret, parse, run, scan } from "../src/grading/academy2/advanced/compiler";
import { quantize, variationalLoss } from "../src/grading/academy2/advanced/learning";
import { errorBudget, windows } from "../src/grading/academy2/advanced/systems";
import { loadSQLite } from "../src/grading/academy2/data/sql";

describe("topic-specific academic exercises", () => {
  it("routes each program to its own topic, retains shared exercises elsewhere, and keeps stable seeds", () => {
    expect(Object.keys(academicPrograms)).toHaveLength(15);
    for (const [id, spec] of Object.entries(academicPrograms)) {
      const lesson = findP4Lesson(id)!;
      expect(lesson.programming?.question.functionName, id).toBe(spec.name);
      expect(lesson.lesson.questions.filter((question) => question.type === "program"), id).toEqual([
        lesson.programming?.question,
      ]);
      const planned = advancedTopicProgram(id, lesson.spec.lab, 5)!.question;
      expect(planned.id).toBe("p4-code-" + id + "-5");
      expect(questionSchema.safeParse(planned).success, id).toBe(true);
      expect(planned.cases).not.toEqual(advancedTopicProgram(id, lesson.spec.lab, 2)!.question.cases);
    }
    const inference = findP4Lesson("k-00d06e86e896")!;
    expect(inference.programming?.question.id).toBe("p4-code-bayes");
  });

  it("checks the closed structured answers against independent expressions and counterexamples", () => {
    const responses: Record<string, Response> = {
      "k-b87f9cadcc2d": [String(3 + 5 - 4), "1", "3", "4", "8"],
      "k-c5526134120f": ["3", "-5/4", String(9 / 2 + 225 / 32)],
      "k-4562c69444e2": "1,-1;6,-1",
      "k-8ce6a82e62e6": ["5/8", "2/5", "1/4"],
      "k-11b346041e54": ["1/4", "3/8", "19/40", "-1/10"],
      "k-86ebcf944c5b": ["10", "50", "10", "50"],
      "k-d56a317d0b56": ["1", "26", String((196 * Math.sqrt(26)) / 100)],
      "k-c088c8aa3893": ["5", "3", "2"],
      "k-0c6bb0c4de59": ["1", "4", "3"],
      "k-8459b73ff3f8": ["6", "-1", "9"],
      "k-e618e14a8bed": ["2", "2/3", "7"],
      "k-4c987da02542": ["0", "1/2", "1/2", "0"],
      "k-8e685b78e74b": [Math.ceil(11 / 2), Math.ceil(11 / 4), 10, 4, Math.ceil(10 / 3)].map(String),
      "k-bd9b81be9853": [15 + 20, 45 + 10, 15 / 35, 45 / 55].map(String),
      "k-f0b789efee40": [14 - 15, 18 - 24, (14 + 18 - 15 - 24) / 2, (18 - 14) - (24 - 15)].map(String),
    };
    for (const [id, answer] of Object.entries(responses)) {
      const q = questionSchema.parse(qaFixedQuestions[id]);
      expect(evaluate(q, answer).status, q.id).toBe("correct");
      const mistaken: Response = Array.isArray(answer)
        ? ["999", ...answer.slice(1)]
        : "1,-1;6,1";
      expect(evaluate(q, mistaken).status, q.id).toBe("incorrect");
    }
  });

  it("checks the data-science examples against SQLite and direct outcome enumeration", async () => {
    const engine = await loadSQLite();
    const db = new engine.Database();
    try {
      db.run("CREATE TABLE orders (id INTEGER); INSERT INTO orders VALUES (1),(2),(3);");
      db.run("CREATE TABLE paid (id INTEGER, order_id INTEGER, ok INTEGER); INSERT INTO paid VALUES (1,1,1),(2,1,1),(3,2,0);");
      const result = db.exec("SELECT count(*),count(p.id) FROM orders o LEFT JOIN paid p ON p.order_id=o.id AND p.ok=1; SELECT count(*) FROM orders o LEFT JOIN paid p ON p.order_id=o.id WHERE p.ok=1;");
      const actual = [...result[0]!.values[0]!, ...result[1]!.values[0]!].map(String);
      const join = findDataLesson("k-11a0fefaed56")!.material.questions![0]!;
      expect(evaluate(join, actual).status).toBe("correct");
      expect(evaluate(join, ["2", "2", "4"]).status).toBe("incorrect");
    } finally {
      db.close();
    }
    const predictions = [4, 8];
    const labels = [3, 7];
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
    const question = findDataLesson("ml-bias-reg")!.material.questions![0]!;
    const actual = [
      (mean(predictions) - mean(labels)) ** 2,
      mean(predictions.map((value) => (value - mean(predictions)) ** 2)),
      mean(labels.flatMap((label) => predictions.map((prediction) => (label - prediction) ** 2))),
    ].map(String);
    expect(evaluate(question, actual).status).toBe("correct");
  });

  it("verifies the applied geometry and control answers independently", () => {
    const normal = reasoningQuestions("k-0866c19cfef3")[0]!;
    const transformedTangent = [4 * 1, 2 * 2];
    const transformedNormal = [-2 / 4, 1 / 2];
    const dot = transformedTangent.reduce((sum, value, i) => sum + value * transformedNormal[i]!, 0);
    expect(evaluate(normal, [...transformedTangent, ...transformedNormal, dot].map(String)).status).toBe("correct");
    expect(evaluate(normal, ["4", "4", "-8", "2", "-24"]).status).toBe("incorrect");

    const control = reasoningQuestions("k-4a7bad0a2367")[0]!;
    const multiplier = 0.5 - 0.5 * 3;
    const states = Array.from({ length: 101 }, (_, time) => 0.2 * multiplier ** time);
    expect(evaluate(control, [multiplier, states[1], states[2], Math.abs(states[100]!)].map(String)).status).toBe("correct");
    expect(evaluate(control, ["-1", "-.2", ".2", "0"]).status).toBe("incorrect");

    for (const [displacement, first, second, origin] of [[3, 7, 2, 0], [4, 6, 3, -2], [2, 5, 3, 1]] as const) {
      // Solve the normal equations using the inverse of the 2-by-2 Gram matrix.
      const offsetPose = displacement - second;
      const offsetLandmark = first + second;
      const fit = landmarkMap(displacement, first, second, origin);
      expect(fit.pose).toBeCloseTo(origin + (2 * offsetPose + offsetLandmark) / 3);
      expect(fit.landmark).toBeCloseTo(origin + (offsetPose + 2 * offsetLandmark) / 3);
      expect(fit.residuals[0]! - fit.residuals[2]!).toBeCloseTo(0);
      expect(fit.residuals[1]! + fit.residuals[2]!).toBeCloseTo(0);
    }
  });

  it("checks closure reasoning and the compiler's evaluation order", () => {
    const substitution = questionSchema.parse(qaFixedQuestions["k-bc969e978af0"]);
    expect(evaluate(substitution, ["opt-0", "opt-1", "opt-2"]).status).toBe("correct");
    expect(evaluate(substitution, ["opt-1", "opt-0", "opt-2"]).status).toBe("incorrect");
    const bindings = new Map([["x", 4]]);
    const examples = [
      ["12-(5-2)", 9n],
      ["9-4-2", 3n],
      ["x*(2+3)", 20n],
      ["2*x-3*(x-1)", -1n],
    ] as const;
    for (const [source, expected] of examples) {
      const tree = parse(scan(source));
      expect(interpret(tree, bindings)).toBe(Number(expected));
      expect(run(emit(tree), bindings).value).toBe(Number(expected));
      expect(run(emit(fold(tree)), bindings).value).toBe(Number(expected));
    }
    const erroneousExamples = [
      ["0*z", "未定义的变量 z"],
      ["(9007199254740991+1)*0", "运算超出安全整数范围"],
      ["(9007199254740991+1)+z", "运算超出安全整数范围"],
      ["z+(9007199254740991+1)", "未定义的变量 z"],
    ] as const;
    for (const [source, error] of erroneousExamples) {
      const tree = parse(scan(source));
      expect(() => interpret(tree, bindings)).toThrow(error);
      expect(() => run(emit(tree), bindings)).toThrow(error);
      expect(() => run(emit(fold(tree)), bindings)).toThrow(error);
    }
    expect(() => parse(scan("2x"))).toThrow("操作数之间需要运算符");
  });

  it("recalculates Gaussian loss and rejects unrepresentable quantizer scales", () => {
    const loss = variationalLoss(1, Math.log(4), -1, 1);
    expect(loss.kl).toBeCloseTo(2 - Math.log(2), 12);
    expect(loss.latent).toBe(-1);
    expect(loss.total).toBeCloseTo(1.62 + 2 - Math.log(2), 12);
    expect(quantize([0, 0], 8).restored).toEqual([0, 0]);
    expect(quantize([-500, -0.7, 0, 3.4, 500], 4).maxError).toBeLessThanOrEqual(500 / 14);
    expect(() => quantize([Number.MIN_VALUE, 0], 16)).toThrow("超出浮点范围");
  });

  it("checks watermark equality, cutoff membership and duplicate ordering", () => {
    const result = windows([
      { id: "a", time: 1, value: 3 },
      { id: "b", time: 7, value: 4 },
      { id: "a", time: 3, value: 30 },
      { id: "c", time: 4, value: 8 },
      { id: "d", time: 5, value: 2 },
    ], 5, 2);
    expect(result.emitted).toEqual([[0, 3]]);
    expect(result.pending).toEqual([[5, 6]]);
    expect(result.duplicates).toEqual(["a"]);
    expect(result.late).toEqual(["c"]);
    const exercise = questionSchema.parse(qaFixedQuestions["k-3224259a7c23"]);
    expect(evaluate(exercise, ["5", "3", String(4 + 2), "1", "1"]).status).toBe("correct");
    expect(evaluate(exercise, ["5", "11", "4", "1", "0"]).status).toBe("incorrect");
  });

  it("derives SLO failure budgets from exact decimal thresholds", () => {
    const questions = reasoningQuestions("k-40a5551cd1da");
    expect(questions.map(({ id }) => id)).toEqual(["qa-slo-integer-budget", "qa-slo-error-budget"]);
    expect(evaluate(questions[0]!, [3, 1247, -1, 1246 / 1250].map(String)).status).toBe("correct");
    expect(evaluate(questions[0]!, ["4", "1246", "0", "0.9968"]).status).toBe("incorrect");
    expect(errorBudget(1000, 990, 0.99).remaining).toBe(0);
    expect(errorBudget(1000, 990, 0.99000000000005).remaining).toBe(-1);
    expect(errorBudget(1250, 1246, 0.997).budget).toBe(3);
    expect(errorBudget(1000, 1000, 1e-7).budget).toBe(999);
    expect(() => errorBudget(1000, 900, NaN)).toThrow();
    expect(() => errorBudget(1000, 999.5, 0.99)).toThrow();
  });
});

const python = ["python3", "python"].find(
  (name) => spawnSync(name, ["--version"]).status === 0,
);
it.skipIf(!python)("runs both Python implementations on fixed and eight independently seeded cases for each exercise", () => {
  const requests = Object.entries(academicPrograms).map(([id, spec]) => ({
    ...spec,
    cases: [
      ...spec.cases,
      ...[1, 4, 7, 11].flatMap((seed) =>
        advancedTopicProgram(id, "", seed)!.question.cases.slice(-2),
      ),
    ],
  }));
  const algorithms = ["online", "fpt", "random"].map((id) => {
    const spec = additionalPrograms[id]!;
    const cases = [
      ...algorithmCode(id)!.question.cases,
      ...[1, 4, 7, 11].flatMap((seed) => algorithmCode(id, seed)!.question.cases.slice(-2)),
    ];
    return { name: "solve", scratch: spec.implementation, library: spec.library, cases };
  });
  const script = `import json, math, sys
checks = 0
for task in json.load(sys.stdin):
    for implementation in ('scratch', 'library'):
        environment = {}
        exec(task[implementation], environment)
        solve = environment[task['name']]
        for case in task['cases']:
            value = solve(*case['args'])
            assert math.isclose(value, case['expected'], rel_tol=1e-10, abs_tol=1e-10), (task['name'], implementation, case, value)
            checks += 1
print(checks)`;
  const result = spawnSync(python!, ["-I", "-c", script], {
    input: JSON.stringify([...requests, ...algorithms]),
    encoding: "utf8",
    timeout: 10_000,
  });
  expect(result.stderr).toBe("");
  expect(result.status).toBe(0);
  expect(Number(result.stdout)).toBe(434);
});
