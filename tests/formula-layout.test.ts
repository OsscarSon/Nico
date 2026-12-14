import { describe, expect, it } from "vitest";
import { parseInlineFormatting, splitDisplayFormula } from "../src/features/academy2/teaching/formulaLayout";

describe("splitDisplayFormula", () => {
  it("splits top-level \\qquad and comma-preceded \\quad separated formulas", () => {
    expect(
      splitDisplayFormula("\\mathrm{IQR}=Q_3-Q_1,\\qquad L=Q_1-1.5\\,\\mathrm{IQR},\\quad U=Q_3+1.5\\,\\mathrm{IQR}"),
    ).toEqual(["\\mathrm{IQR}=Q_3-Q_1", "L=Q_1-1.5\\,\\mathrm{IQR}", "U=Q_3+1.5\\,\\mathrm{IQR}"]);
  });

  it("keeps side conditions after \\quad without a comma on the same line", () => {
    expect(
      splitDisplayFormula("z=\\frac{x-\\mu}{\\sigma},\\qquad x=\\mu+z\\sigma\\quad(\\sigma>0)"),
    ).toEqual(["z=\\frac{x-\\mu}{\\sigma}", "x=\\mu+z\\sigma\\quad(\\sigma>0)"]);
  });

  it("keeps a single formula unchanged", () => {
    expect(splitDisplayFormula("E[X]=\\sum_x x\\,p(x)")).toEqual(["E[X]=\\sum_x x\\,p(x)"]);
  });

  it("does not split inside braces or environments", () => {
    const braced = "\\text{a}\\left\\{x \\qquad y\\right\\}";
    expect(splitDisplayFormula("f{a\\qquad b}")).toEqual(["f{a\\qquad b}"]);
    expect(splitDisplayFormula("\\begin{cases}a&\\qquad b\\end{cases}")).toEqual(["\\begin{cases}a&\\qquad b\\end{cases}"]);
    expect(splitDisplayFormula(braced)).toEqual([braced]);
  });

  it("does not treat \\qquadx-like commands as separators", () => {
    expect(splitDisplayFormula("a\\qquadfoo b")).toEqual(["a\\qquadfoo b"]);
  });

  it("returns the original formula when splitting leaves one part", () => {
    expect(splitDisplayFormula("a=b,\\qquad")).toEqual(["a=b,\\qquad"]);
  });
});

describe("parseInlineFormatting", () => {
  it("parses bold and inline code segments safely", () => {
    expect(parseInlineFormatting("Separate **prediction** from `explanation`.")).toEqual([
      { kind: "text", value: "Separate " },
      { kind: "bold", value: "prediction" },
      { kind: "text", value: " from " },
      { kind: "code", value: "explanation" },
      { kind: "text", value: "." },
    ]);
  });

  it("leaves unclosed markers as literal text", () => {
    expect(parseInlineFormatting("Keep **unclosed and `tick")).toEqual([
      { kind: "text", value: "Keep **unclosed and `tick" },
    ]);
  });
});
