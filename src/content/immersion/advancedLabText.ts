import labs from "./advancedLabCopy.json";
import metrics from "./advancedMetricCopy.json";

type EnglishLab = {
  title: string;
  objective: string;
  controls: Readonly<Record<string, string>>;
  input?: string;
};

export const englishAdvancedLabs: Readonly<Partial<Record<string, EnglishLab>>> = labs;

const metricNames: Readonly<Partial<Record<string, string>>> = metrics;
export const advancedMetricLabel = (source: string) => metricNames[source] ?? source;

const values: Readonly<Partial<Record<string, Readonly<Partial<Record<string, string>>>>>> = {
  进程状态: { 运行: "Running", 回收: "Evicted" },
  解释范围: { 标定区间内: "Within the calibration range", 外推: "Extrapolation" },
  模型渐近稳定: { 是: "Yes", 否: "No" },
  最小期望损失动作: { 复核: "Review", 忽略: "Ignore" },
  选举结果: { 多数: "Majority reached", 失败: "Majority not reached" },
  状态: { 缺页: "Page fault", 权限拒绝: "Access denied", 可访问: "Accessible" },
  允许提交: { 是: "Yes", 否: "No" },
  完成决定: { 未完成: "Pending" },
  当前位置的策略: { 左: "Left", 右: "Right" },
};

export function advancedMetricValue<T extends string | number | null>(label: string, value: T) {
  return typeof value === "string" ? values[label]?.[value] ?? value : value;
}

export function englishAdvancedMetrics(metrics: readonly (readonly [string, string | number | null])[]) {
  return metrics.map(([label, value]) => [advancedMetricLabel(label), advancedMetricValue(label, value)] as const);
}

const issueCopy: Readonly<Partial<Record<string, string>>> = {
  "表达式最多 400 个字符。": "Use at most 400 characters in the expression.",
  "表达式缺少操作数。": "The expression is missing an operand.",
  "缺少右括号。": "A closing parenthesis is missing.",
  "常量超出安全整数范围。": "The constant is outside the safe integer range.",
  "操作数之间需要运算符。": "Place an operator between the operands.",
  "运算超出安全整数范围。": "The operation produced a value outside the safe integer range.",
  "栈下溢。": "Stack underflow.",
  "表达式结束时栈必须有一个值。": "The stack must contain exactly one value when evaluation ends.",
  "使用 topic,minutes 两列。": "Use the columns topic and minutes.",
  "解释与编译结果不一致。": "The interpreter and compiler produced different results.",
  "输入 1–50 个键。": "Enter 1–50 keys.",
  "候选人可达数含自己，自己不能拒绝自己。": "The reachable-node count includes the candidate. The candidate cannot reject its own vote.",
  "故障实例数不能超过配置总数。": "The number of failed instances cannot exceed the configured total.",
  "CSV 需要 id,group,value 列。": "The CSV must have columns id, group, and value.",
  "至少输入一条 id,time,value 事件。": "Enter at least one event with id, time, and value.",
  "找不到实验或输入太长。": "The experiment was not found, or the input is too long.",
  "实验参数超出范围。": "An experiment parameter is out of range.",
  "对比实验需要只改变一个参数或一份输入，然后重新执行。": "Change exactly one parameter or the input text before running the comparison again.",
  "该指标在两次实验中必须都具有有限数值。": "The metric must have a finite numerical value in both runs.",
};

export function advancedLabIssue(original: string) {
  if (Object.hasOwn(issueCopy, original)) return issueCopy[original]!;
  return original
    .replace(/^第 (\d+) 列有未知符号。$/, "Unknown symbol in column $1.")
    .replace(/^第 (\d+) 列需要操作数。$/, "Expected an operand in column $1.")
    .replace(/^未定义的变量 ([A-Za-z_][A-Za-z0-9_]*)$/, "Undefined variable: $1.")
    .replace(/^第 (\d+) 行需要非空 ID、非负整数时间和有限数值。$/, "Row $1 needs a nonempty ID, a nonnegative integer timestamp, and a finite value.");
}
