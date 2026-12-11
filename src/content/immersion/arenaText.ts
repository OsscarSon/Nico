import models from "./arenaModelCopy.json";
import traces from "./arenaTraceCopy.json";

type ModelCopy = { title: string; label: string; parameterLabel?: string };
const modelCopy: Readonly<Partial<Record<string, ModelCopy>>> = models;
const traceCopy: Readonly<Record<keyof typeof traces, Readonly<Partial<Record<string, string>>>>> = traces;

export function arenaModelText(model: ModelCopy & { id: string }): ModelCopy {
  return modelCopy[model.id] ?? model;
}

export function arenaTraceText(field: keyof typeof traceCopy, original: string) {
  const terms = traceCopy[field];
  return Object.hasOwn(terms, original) ? terms[original]! : original;
}

const optionPairs: Readonly<Partial<Record<string, Readonly<Record<string, string>>>>> = {
  cost: { linear: "线性", triangular: "三角", halving: "折半" },
  sort: { insertion: "插入", selection: "选择", merge: "归并" },
  recursive: { factorial: "阶乘", fibonacci: "斐波那契", memoized: "记忆化" },
  representation: { directed: "有向", undirected: "无向" },
  tm: { increment: "加一", loop: "循环" },
};

export function englishArenaParameter(id: string, parameter: string) {
  const [mode, ...rest] = parameter.split(",");
  const alias = Object.entries(optionPairs[id] ?? {}).find(([, original]) => original === mode?.trim())?.[0];
  return alias ? [alias, ...rest].join(",") : parameter;
}

export function sourceArenaParameter(id: string, parameter: string) {
  const [mode, ...rest] = parameter.split(",");
  const aliases = optionPairs[id];
  const key = mode?.trim().toLowerCase() ?? "";
  return aliases && Object.hasOwn(aliases, key) ? [aliases[key], ...rest].join(",") : parameter;
}

const generatedValues: Readonly<Partial<Record<string, string>>> = {
  相连: "Connected", 不相连: "Disconnected", 是: "Yes", 否: "No", 接受: "Accept",
  拒绝: "Reject", 步限内未停机: "No halt within the step limit", 有效: "Valid", 无效: "Invalid",
  满足: "Satisfied", 不满足: "Unsatisfied", 无解: "No solution", 有环: "Cycle detected",
  负环影响: "Affected by a negative cycle", 不可达: "Unreachable", 无: "None",
};

export function arenaTraceAnswer(value: string | number) {
  return typeof value === "string" && Object.hasOwn(generatedValues, value) ? generatedValues[value]! : value;
}

const issueText: Readonly<Partial<Record<string, string>>> = {
  "二分要求输入非递减。": "Binary search requires the input to be in nondecreasing order.",
  "选择插入、选择或归并。": "Choose insertion, selection, or merge.",
  "最多 24 次操作。": "Enter at most 24 operations.",
  "操作参数格式不正确。": "The operation parameters do not match the required format.",
  "栈和队列只开放端点操作。": "Stacks and queues in this lab allow operations at the ends only.",
  "索引超出容器范围。": "Index is outside the container.",
  "请输入阶乘、斐波那契或记忆化。": "Enter factorial, fibonacci, or memoized.",
  "请输入线性、三角或折半。": "Enter linear, triangular, or halving.",
  "步骤太多，请缩小教学输入规模。": "The trace is too long. Use a smaller input.",
  "请输入整数。": "Enter an integer.",
  "用 A,D 输入两个顶点。": "Enter two vertices separated by a comma, for example A,D.",
  "请输入 1–22 条边。格式 A>B:3，孤立点写 X。": "Enter 1–22 edges in a format such as A>B:3. Enter an isolated vertex as X.",
  "边格式应为 A>B:3 或 A-B:3。": "Enter edges in the form A>B:3 or A-B:3.",
  "最多 12 个顶点。": "Enter at most 12 vertices.",
  "顶点未注册。": "The vertex is not in the graph.",
  "同一个遍历实验请使用全有向边或全无向边。": "Use either all directed or all undirected edges in each traversal.",
  "源与目标必须在图中。": "The source and target must both be in the graph.",
  "Dijkstra 要求非负边。请改用 Bellman–Ford。": "Dijkstra’s algorithm requires nonnegative edge weights. Use Bellman–Ford for negative weights.",
  "源、汇须为两个不同的现有顶点。": "Choose two distinct vertices in the graph as the source and sink.",
  "容量必须非负。": "Capacities must be nonnegative.",
  "左右两侧顶点必须不同。每条边从左到右。": "Use distinct vertices on the left and right. Each edge must run from left to right.",
  "请选择有向或无向。": "Choose directed or undirected.",
  "输入 1–15 个短英文小写词和一个前缀。": "Enter 1–15 short lowercase English words and a prefix.",
  "输入两个已存在顶点。": "Enter two vertices that already exist.",
  "请输入 1–12 个 q:左:右 或 u:下标:值。": "Enter 1–12 operations as q:left:right or u:index:value.",
  "操作格式为 q:左:右 或 u:索引:新值。": "Use q:left:right or u:index:new-value.",
  "文本最多 100 字符，模式为 1–30 字符。": "Use at most 100 characters for the text and 1–30 characters for the pattern.",
  "请输入 1–32 个字符。": "Enter 1–32 characters.",
  "为比较层成本，n 取 1、2、4、8 或 16。": "Choose n = 1, 2, 4, 8, or 16 to compare work across levels.",
  "活动必须满足开始严格早于结束。": "Every activity must start strictly before it ends.",
  "重量为正，价值非负。": "Weights must be positive and values nonnegative.",
  "此双指针版本需要非递减输入。": "This two-pointer algorithm requires nondecreasing input.",
  "须满足 0≤l≤r≤n。": "The range must satisfy 0 ≤ l ≤ r ≤ n.",
  "本实验使用无自环的图。": "Use a graph without self-loops in this lab.",
  "DFA 输入为 0 和 1 的串，最多 64 字符。": "Enter at most 64 characters consisting of 0s and 1s for the DFA.",
  "本模型输入为一元串，最多 24 个 1；空串表示 0。": "Enter a unary string of at most 24 ones. The empty string represents zero.",
  "选择 加一,20 或 循环,20。": "Enter increment,20 or loop,20.",
  "证书含重复或未定义的顶点。": "The certificate contains duplicate or undefined vertices.",
  "输入 1–4 个三文字子句，分号分隔。": "Enter 1–4 clauses of three literals each. Separate clauses with semicolons.",
  "文字使用 ±1 到 ±8，负号表示取反。": "Use literals ±1 through ±8, with a minus sign for negation.",
};

export function arenaIssue(original: string) {
  if (Object.hasOwn(issueText, original)) return issueText[original]!;
  return original
    .replace(/^整数范围 (-?\d+) 至 (-?\d+)。$/, "Enter an integer from $1 to $2.")
    .replace(/^请输入 (\d+) 至 (\d+) 个数，用逗号或空格分隔。$/, "Enter $1 to $2 numbers separated by commas or spaces.")
    .replace(/^最多 (\d+) 组数对。$/, "Enter at most $1 number pairs.");
}
