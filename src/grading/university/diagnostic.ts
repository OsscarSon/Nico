export type DiagnosticPillar = "math" | "stats" | "python" | "data_excel" | "algorithms";

export type DiagnosticQuestion = {
  id: string;
  pillar: DiagnosticPillar;
  prompt: string;
  promptZh: string;
  options: { id: string; label: string }[];
  answer: string;
  explanation: string;
};

export const pillarMeta: Record<
  DiagnosticPillar,
  { title: string; chinese: string; bridgeCourseId: string; coreCourseIds: string[] }
> = {
  math: {
    title: "Calculus & Linear Algebra",
    chinese: "微积分与线性代数",
    bridgeCourseId: "math101",
    coreCourseIds: ["math101", "math102", "math103"],
  },
  stats: {
    title: "Probability & Statistics",
    chinese: "概率与统计推断",
    bridgeCourseId: "stat101",
    coreCourseIds: ["stat101", "stat201", "stat202"],
  },
  python: {
    title: "Python & Engineering",
    chinese: "Python 与工程规范",
    bridgeCourseId: "cs101",
    coreCourseIds: ["cs101", "se201", "ml201"],
  },
  data_excel: {
    title: "Data, SQL & Excel",
    chinese: "数据分析、SQL 与 Excel",
    bridgeCourseId: "tool101",
    coreCourseIds: ["tool101", "ds101"],
  },
  algorithms: {
    title: "Algorithms & Complexity",
    chinese: "数据结构与算法",
    bridgeCourseId: "cs201",
    coreCourseIds: ["cs201"],
  },
};

export const diagnosticQuestions: DiagnosticQuestion[] = [
  {
    id: "diag-math-chain",
    pillar: "math",
    prompt: "If L(w) = (w · x − y)², what is ∂L / ∂w using the chain rule (with scalar w, x, y)?",
    promptZh: "若 L(w) = (w·x − y)²（标量），用链式法则求 ∂L/∂w：",
    options: [
      { id: "a", label: "2(wx − y)" },
      { id: "b", label: "2(wx − y)x" },
      { id: "c", label: "(wx − y)x²" },
    ],
    answer: "b",
    explanation: "Outer derivative 2(wx − y) times inner derivative ∂(wx − y)/∂w = x.",
  },
  {
    id: "diag-math-proj",
    pillar: "math",
    prompt: "When a vector y is projected orthogonally onto a subspace spanned by columns of X, the residual r = y − ŷ satisfies:",
    promptZh: "把向量 y 正交投影到 X 的列空间时，残差 r = y − ŷ 满足：",
    options: [
      { id: "a", label: "Xᵀr = 0 (orthogonal to every column of X)" },
      { id: "b", label: "Xr = 0 (r is in the nullspace of X)" },
      { id: "c", label: "rᵀr = yᵀy" },
    ],
    answer: "a",
    explanation: "Orthogonality to the column space means every column of X has zero dot product with r: Xᵀ(y − Xβ) = 0.",
  },
  {
    id: "diag-stats-cond",
    pillar: "stats",
    prompt: "A disease affects 1% of a population. A test has 90% sensitivity and 10% false-positive rate. Roughly what is P(Disease | Positive)?",
    promptZh: "某病患病率 1%，检测灵敏度 90%，假阳性率 10%。阳性时真正患病的概率大约是：",
    options: [
      { id: "a", label: "About 90%" },
      { id: "b", label: "About 8.3%" },
      { id: "c", label: "About 50%" },
    ],
    answer: "b",
    explanation: "Out of 1,000 people: 9 true positives and ~99 false positives → 9 / 108 ≈ 8.3%.",
  },
  {
    id: "diag-stats-reg",
    pillar: "stats",
    prompt: "If you add an irrelevant random noise feature to a multiple linear regression model, what happens to R² and Adjusted R²?",
    promptZh: "在多元线性回归中加入一个纯随机噪声特征，R² 和调整 R² 会怎样变化？",
    options: [
      { id: "a", label: "Both always increase" },
      { id: "b", label: "R² never decreases; Adjusted R² usually decreases" },
      { id: "c", label: "Both always decrease" },
    ],
    answer: "b",
    explanation: "OLS minimizes in-sample SSE so R² cannot fall; Adjusted R² penalizes extra predictors p.",
  },
  {
    id: "diag-py-mut",
    pillar: "python",
    prompt: "In Python, `a = [1, 2]; b = a; b.append(3)`. What is `a` afterward?",
    promptZh: "在 Python 中执行 `a = [1, 2]; b = a; b.append(3)` 后，`a` 的值是：",
    options: [
      { id: "a", label: "[1, 2]" },
      { id: "b", label: "[1, 2, 3]" },
      { id: "c", label: "TypeError" },
    ],
    answer: "b",
    explanation: "`b = a` binds another name to the same mutable list object; use `a.copy()` for a shallow copy.",
  },
  {
    id: "diag-py-leak",
    pillar: "python",
    prompt: "When training a classifier with feature standardization (StandardScaler), when should you compute the mean and standard deviation?",
    promptZh: "用标准化（StandardScaler）训练分类模型时，均值和标准差应该在什么时候计算？",
    options: [
      { id: "a", label: "On the full dataset before splitting into train and test" },
      { id: "b", label: "On the training split only, then transform validation and test" },
      { id: "c", label: "Separately on train and independently on test" },
    ],
    answer: "b",
    explanation: "Fitting scalers on test data leaks test distribution statistics into training and inflates metrics.",
  },
  {
    id: "diag-data-excel",
    pillar: "data_excel",
    prompt: "In Excel, you drag `=A2*$B$1` from C2 down to C3 and right to D2. What do C3 and D2 contain?",
    promptZh: "在 Excel 中把 C2 的 `=A2*$B$1` 向下拖到 C3、向右拖到 D2，C3 和 D2 的公式分别是：",
    options: [
      { id: "a", label: "C3: =A3*$B$1, D2: =B2*$B$1" },
      { id: "b", label: "C3: =A3*$B$2, D2: =B2*$C$1" },
      { id: "c", label: "C3: =A2*$B$1, D2: =A2*$B$1" },
    ],
    answer: "a",
    explanation: "A2 is relative (moves row/col); $B$1 is locked on both column B and row 1.",
  },
  {
    id: "diag-data-sql",
    pillar: "data_excel",
    prompt: "Which SQL clause filters groups AFTER `GROUP BY` aggregation (e.g., departments with count > 5)?",
    promptZh: "在 SQL 中，对 `GROUP BY` 分组聚合后的结果再过滤（例如人数 > 5）应该用哪个子句？",
    options: [
      { id: "a", label: "WHERE" },
      { id: "b", label: "HAVING" },
      { id: "c", label: "ORDER BY" },
    ],
    answer: "b",
    explanation: "WHERE filters raw rows before grouping; HAVING filters aggregated groups.",
  },
  {
    id: "diag-alg-bin",
    pillar: "algorithms",
    prompt: "Why does binary search on a sorted array of n = 1,048,576 items finish in ~20 steps instead of ~1,000,000?",
    promptZh: "在有序数组（n = 1,048,576）中，二分查找为什么只需约 20 步而非 100 万步？",
    options: [
      { id: "a", label: "Each comparison halves the remaining search interval (O(log₂ n))" },
      { id: "b", label: "It uses a hash table internally" },
      { id: "c", label: "It skips every odd index" },
    ],
    answer: "a",
    explanation: "Halving n each step yields at most ⌈log₂(n)⌉ + 1 comparisons: 2²⁰ = 1,048,576.",
  },
  {
    id: "diag-alg-hash",
    pillar: "algorithms",
    prompt: "You need average O(1) membership lookup (`x in S`) for 100,000 IDs in Python. Which structure fits best?",
    promptZh: "在 Python 中需要对 10 万个 ID 做平均 O(1) 的存在性查询（`x in S`），应选哪种数据结构？",
    options: [
      { id: "a", label: "list" },
      { id: "b", label: "set (hash table)" },
      { id: "c", label: "tuple" },
    ],
    answer: "b",
    explanation: "Scanning a list or tuple is O(n); a Python set uses a hash table for O(1) average lookup.",
  },
];

export type ReadinessTier = "bridge" | "ready" | "accelerate";

export type PillarScore = {
  pillar: DiagnosticPillar;
  title: string;
  chinese: string;
  answered: number;
  correct: number;
  total: number;
  tier: ReadinessTier;
};

export type DiagnosticReport = {
  answeredCount: number;
  totalQuestions: number;
  correctCount: number;
  pillars: PillarScore[];
  recommendedOrder: string[];
};

const PILLARS: DiagnosticPillar[] = ["math", "stats", "python", "data_excel", "algorithms"];

/**
 * 根据 10 道诊断题的实际作答计算各支柱分数与建议起点（只基于真实作答，未答记为 0 题）。
 */
export function scoreDiagnostic(answers: Record<string, string>): DiagnosticReport {
  let answeredCount = 0;
  let correctCount = 0;

  const pillars: PillarScore[] = PILLARS.map((pillar) => {
    const qs = diagnosticQuestions.filter((q) => q.pillar === pillar);
    let answered = 0;
    let correct = 0;
    for (const q of qs) {
      const picked = answers[q.id];
      if (picked) {
        answered++;
        answeredCount++;
        if (picked === q.answer) {
          correct++;
          correctCount++;
        }
      }
    }
    const tier: ReadinessTier =
      correct >= qs.length ? "accelerate" : correct >= 1 ? "ready" : "bridge";
    const meta = pillarMeta[pillar];
    return {
      pillar,
      title: meta.title,
      chinese: meta.chinese,
      answered,
      correct,
      total: qs.length,
      tier,
    };
  });

  // 优先补弱项（bridge -> ready -> accelerate），并保留同层顺序
  const tierRank: Record<ReadinessTier, number> = { bridge: 0, ready: 1, accelerate: 2 };
  const sortedPillars = [...pillars].sort((a, b) => tierRank[a.tier] - tierRank[b.tier]);
  const recommendedOrder: string[] = [];
  for (const p of sortedPillars) {
    for (const id of pillarMeta[p.pillar].coreCourseIds) {
      if (!recommendedOrder.includes(id)) recommendedOrder.push(id);
    }
  }

  return {
    answeredCount,
    totalQuestions: diagnosticQuestions.length,
    correctCount,
    pillars,
    recommendedOrder,
  };
}
