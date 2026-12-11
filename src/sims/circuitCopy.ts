import type { Phase } from "../grading/cpu";
import type { GateId } from "../grading/gates";

export const gateRules: Record<GateId, string> = {
  and: "The output is 1 only when both inputs are 1.",
  or: "The output is 1 when at least one input is 1, including when both are 1.",
  not: "Invert the input: 0 becomes 1, and 1 becomes 0.",
  xor: "The output is 1 when the inputs differ and 0 when they match.",
};

export const phaseLabels: Record<Phase, string> = { fetch: "Fetch", decode: "Decode", execute: "Execute" };

// Translate machine-authored feedback at the display boundary, preserving model results.
export function englishGateFeedback(message: string) {
  const rule = /^对了，这是 (AND|OR|NOT|XOR)。/.exec(message)?.[1] as Uppercase<GateId> | undefined;
  if (rule) return `Correct. This is ${rule}. ${gateRules[rule.toLowerCase() as GateId]}`;
  return message
    .replace(/^不是 (\w+)：这个神秘门只有一个输入，而 \w+ 有两个输入。$/, "This is not $1. The mystery gate has one input. $1 has two.")
    .replace(/^不是 (\w+)：这个神秘门有两个输入，而 \w+ 只有一个输入。$/, "This is not $1. The mystery gate has two inputs. $1 has one.")
    .replace(/^还不能确定。再多试几种输入，看看有没有和 (\w+) 对不上的地方。$/, "There is not enough evidence yet. Try more inputs and look for a mismatch with $1.")
    .replace(/^不是 (\w+)：\w+ 在 (A=\d)(?:，(B=\d))? 时应该输出 (\d)，但你看到的是 (\d)。$/,
      (_, gate, a, b, expected, actual) => `This is not ${gate}. With ${a}${b ? ", " + b : ""}, ${gate} would output ${expected}. You observed ${actual}.`);
}

export function englishAdderFeedback(message: string) {
  if (message === "四种输入全部正确：这个电路能做 1 位加法。「和」用 XOR，「进位」用 AND。") {
    return "All four tests passed. This circuit adds two one-bit values. XOR produces the sum bit, and AND produces the carry bit.";
  }
  return message
    .replace(/^有 (\d+) 种输入不对。先看 (A=\d)，(B=\d)：/, "$1 input combinations failed. First look at $2, $3: ")
    .replace(/应该得到 (\d+)（进位 (\d)，和 (\d)），/, "should give $1 (carry $2, sum $3). ")
    .replace(/你的电路得到 (\d+)（进位 (\d)，和 (\d)），/, "Your circuit gave $1 (carry $2, sum $3). ")
    .replace(/「和」和「进位」这一位不对。$/, "Both the sum and carry bits differ.")
    .replace(/「和」这一位不对。$/, "The sum bit differs.")
    .replace(/「进位」这一位不对。$/, "The carry bit differs.");
}

export function englishCpuFeedback(message: string) {
  const rules: [RegExp, string][] = [
    [/^准备好了：PC 指向第 0 格。点「下一步」开始取指。$/, "Ready: PC points to cell 0. Select Next to fetch the first instruction."],
    [/^取指：PC 指向第 (\d+) 格，把那里的指令「([^」]+)」放进 IR，然后 PC 加 1，变成 (\d+)。$/, "Fetch: PC points to cell $1. Copy $2 into IR and increment PC to $3."],
    [/^译码：IR 里是「([^」]+)」，意思是把第 (\d+) 格里的数拿到 ACC。$/, "Decode: IR contains $1. Load the value from cell $2 into ACC."],
    [/^译码：IR 里是「([^」]+)」，意思是把第 (\d+) 格里的数加到 ACC 上。$/, "Decode: IR contains $1. Add the value from cell $2 to ACC."],
    [/^译码：IR 里是「([^」]+)」，意思是把 ACC 里的数放进第 (\d+) 格。$/, "Decode: IR contains $1. Store ACC in cell $2."],
    [/^译码：IR 里是「HALT」，意思是停止。$/, "Decode: IR contains HALT. Stop the CPU."],
    [/^执行：HALT，CPU 停止。$/, "Execute: HALT stops the CPU."],
    [/^执行：把 ACC 里的 (\d+) 写进第 (\d+) 格。$/, "Execute: Write the ACC value $1 to cell $2."],
    [/^执行：读第 (\d+) 格得到 (\d+)，放进 ACC。$/, "Execute: Read $2 from cell $1 and put it in ACC."],
    [/^执行：读第 (\d+) 格得到 (\d+)，ACC (\d+ \+ \d+ = \d+)。$/, "Execute: Read $2 from cell $1. ACC: $3."],
    [/^执行：读第 (\d+) 格得到 (\d+)，ACC (\d+ \+ \d+ = \d+)，超过 8 位能装的 255，只留下低 8 位，ACC 变成 (\d+)。$/, "Execute: Read $2 from cell $1. The sum $3 exceeds the eight-bit maximum of 255. Keeping the low eight bits leaves ACC at $4."],
    [/^出错：PC 是 (\d+)，超出了内存范围。$/, "Error: PC is $1, outside the addressable memory."],
    [/^出错：PC 指到第 (\d+) 格，那里放的是数据 (\d+)，不是指令。CPU 没法把数据当指令执行。$/, "Error: PC points to cell $1, which holds the data value $2. The CPU needs an instruction here."],
    [/^出错：「([^」]+)」指向的第 ([^ ]+) 格不存在。$/, "Error: $1 refers to cell $2, which does not exist."],
    [/^出错：第 (\d+) 格放的是指令，不是数据，没法拿来计算。$/, "Error: Cell $1 holds an instruction. The operation needs data."],
    [/^(.+)：第 (\d+) 格变成 (\d+)$/, "$1: Cell $2 becomes $3"],
    [/^(.+)：ACC 变成 (\d+)$/, "$1: ACC becomes $2"],
  ];
  for (const [pattern, english] of rules) if (pattern.test(message)) return message.replace(pattern, english);
  return message;
}
