import { useState } from "react";
import { compareOutputs } from "../../../grading/academy2/p15/python";
import TeachingPython from "./TeachingPython";

const examples: Record<string, [string, string, string]> = {
  "fs-variance": [
    "Sample variance",
    "data = [2,4,6,8]\nmean = sum(data) / len(data)\nprint(round(sum((x - mean)**2 for x in data) / (len(data)-1), 6))",
    "from statistics import variance\ndata = [2,4,6,8]\nprint(round(variance(data), 6))",
  ],
  "fs-mean": [
    "Arithmetic mean",
    "data = [1,3,8]\nprint(sum(data) / len(data))",
    "from statistics import mean\ndata = [1,3,8]\nprint(mean(data))",
  ],
  "im-number-theory": [
    "Greatest common divisor",
    "a,b = 35,12\nwhile b:\n    a,b = b,a%b\nprint(a)",
    "from math import gcd\nprint(gcd(35,12))",
  ],
  "im-counting": [
    "Number of combinations",
    "n,k = 7,3\nf = lambda m: 1 if m == 0 else m*f(m-1)\nprint(f(n)//(f(k)*f(n-k)))",
    "from math import comb\nprint(comb(7,3))",
  ],
  "fm-dot": [
    "Vector dot product",
    "u,v = [1,2,3],[4,5,6]\nprint(sum(x*y for x,y in zip(u,v)))",
    "import operator\nprint(sum(map(operator.mul, [1,2,3], [4,5,6])))",
  ],
  "is-regression": [
    "Simple linear regression slope",
    "x,y=[0,1,2],[1,3,4]\nx0=sum(x)/len(x)\ny0=sum(y)/len(y)\nprint(sum((a-x0)*(b-y0) for a,b in zip(x,y))/sum((a-x0)**2 for a in x))",
    "from statistics import linear_regression\nprint(linear_regression([0,1,2],[1,3,4]).slope)",
  ],
};
export default function CodeComparison({ id, override }: { id: string; override?: readonly [string,string,string] }) {
  const [outputs, setOutputs] = useState<(string | null)[]>([null, null]);
  const [open, setOpen] = useState(false);
  const model = override ?? examples[id];
  if (!model) return null;
  const mark = (i: number, value: string | null) =>
    setOutputs((old) => old.map((text, j) => (i === j ? value : text)));
  const equal = outputs[0] != null && outputs[1] != null && compareOutputs(outputs[0], outputs[1]);
  return (
    <details
      className="a2-panel"
      onToggle={(event) => {
        if (event.currentTarget.open) setOpen(true);
      }}
    >
      <summary>Side-by-side code comparison · {model[0]}</summary>
      <p>Both columns start with the same input data. If you change the input, update both columns before running and comparing them.</p>
      {open && (
        <div className="a2-two-col">
          {(["From Scratch", "Real-world Library"] as const).map((title, i) => (
            <div key={title}>
              <h3>{title}</h3>
              <TeachingPython
                initial={model[i + 1]!}
                onChangeCode={() => mark(i, null)}
                onResult={(run) =>
                  mark(
                    i,
                    run.error || run.loadError || run.timedOut || run.stopped || run.truncated
                      ? null
                      : run.stdout.trim() || null,
                  )
                }
              />
            </div>
          ))}
        </div>
      )}
      <p role="status">
        {outputs.every((x) => x !== null)
          ? equal
            ? "Both programs produced matching output."
            : "The outputs differ. Check the inputs and formatting."
          : "Compare standard output after both runs succeed. When each output is a single number, the check allows for floating-point rounding."}
      </p>
    </details>
  );
}
