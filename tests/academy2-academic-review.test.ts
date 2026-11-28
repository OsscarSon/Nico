import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { evaluate, type Response } from "../src/grading/academy2/teaching/questions";
import { advancedTopicProgram } from "../src/content/academy2/advanced/programs";
import { academicPrograms } from "../src/content/academy2/advanced/academicPrograms";
import { findP4Lesson } from "../src/content/academy2/advanced";
import { qaFixedQuestions } from "../src/content/academy2/advanced/qaQuestions";
import { questionSchema } from "../src/content/academy2/teaching/schema";

describe("topic-specific academic exercises", () => {
  it("routes each program to its own topic, retains shared exercises elsewhere, and keeps stable seeds", () => {
    expect(Object.keys(academicPrograms)).toHaveLength(13);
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
    input: JSON.stringify(requests),
    encoding: "utf8",
    timeout: 10_000,
  });
  expect(result.stderr).toBe("");
  expect(result.status).toBe(0);
  expect(Number(result.stdout)).toBe(312);
});
