import type { UniversityChapter } from "../schema";

export const coreCompletionPart2Chapters: UniversityChapter[] = [
  // ── 25. MATH 103 Chapter 2 ──────────────────────────────────────────────────
  {
    id: "math103-ch2",
    courseId: "math103",
    number: 2,
    title: "图论基础、树结构、递推关系与强归纳法",
    english: "Graphs, Trees, Recurrence Relations & Strong Induction",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "MATH 103 Chapter 1 propositional logic, sets, and basic induction",
    ],
    learningObjectives: [
      "Apply the Handshaking Lemma and prove fundamental properties of trees (E = V - 1)",
      "Use Strong Induction to prove correctness of recursive algorithms and recurrence bounds",
      "Solve divide-and-conquer and linear recurrences appearing in CS 201 algorithm analysis",
    ],
    chineseGuide: {
      why: "进入大学数据结构与图神经网络之前，必须熟练“用数学语言描述图与递归”。树为什么恰好有 V − 1 条边、为什么强归纳法能证明任意分支深度的分治算法正确，都是 CS 102/201 必考的证明母题。",
      keyTakeaways: [
        "握手定理（Handshaking Lemma）：无向图所有顶点的度数之和永远等于边数的两倍 $\\sum \\deg(v) = 2|E|$，因此奇度顶点的个数必定是偶数。",
        "有 $V$ 个顶点的无向图，只要同时满足“连通”与“无环”，就一定是一棵树，且边数严格等于 $|E| = V - 1$。",
        "普通归纳法只假设 $n-1$ 成立；强归纳法（Strong Induction）允许同时使用 $1, 2, \\dots, n-1$ 全部更小规模的结论，专治合并排序与树递归证明。",
      ],
      terms: [
        ["Handshaking Lemma", "握手定理", "每条边给两端顶点各贡献 1 度，故度数总和必为 2|E|。"],
        ["Tree", "树", "连通且无环的无向图；任意删一条边就断连，任意加一条边就成环。"],
        ["Strong Induction", "强数学归纳法", "归纳假设允许 P(1)…P(k) 全部成立，常用于分治递归 n/2 规模的子问题。"],
        ["Recurrence Relation", "递推关系", "用更小规模项 T(n/2) 或 T(n−1) 定义当前代价 T(n) 的方程。"],
        ["Bipartite Graph", "二分图", "顶点可分为左右两组且所有边都跨组连接（等价于不含奇数长度的环）。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Degree Counting, Trees & Bipartite Graphs",
        blocks: [
          {
            type: "note",
            tone: "theorem",
            title: "Handshaking Lemma & Tree Characterization",
            body: "For any finite undirected graph $G = (V, E)$, summing vertex degrees counts each edge twice, so $\\sum_{v \\in V} \\deg(v) = 2|E|$. Consequently, the number of vertices with odd degree is always even. Furthermore, a connected acyclic graph (a **tree**) on $V \\ge 1$ vertices satisfies $|E| = |V| - 1$, and adding any new edge creates a unique cycle.",
          },
          {
            type: "math",
            latex: "\\sum_{v \\in V} \\deg(v) = 2|E|,\\qquad |E_{\\text{tree}}| = |V| - 1",
            caption: "In plain English: every edge contributes 2 total degrees, and a minimal connected network uses one fewer edge than nodes.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Proving Tree & Recurrence Bounds with Strong Induction",
        blocks: [
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Proving every connected acyclic graph has |E| = |V| − 1",
            goal: "Prove by Strong Induction on $n = |V| \\ge 1$ that every tree on $n$ vertices has $n - 1$ edges.",
            given: "Base case $n = 1$: a single isolated node has $0 = 1 - 1$ edges.",
            method: "Assume every tree with $1 \\le k < n$ vertices has $k - 1$ edges. Delete one edge $e = (u, v)$ from an $n$-vertex tree $T$.",
            steps: [
              {
                title: "Splitting the tree",
                body: "Because $T$ has no cycles, removing $e$ disconnects $T$ into exactly two connected acyclic subtrees $T_1$ and $T_2$ with $|V_1| + |V_2| = n$.",
              },
              {
                title: "Applying the strong induction hypothesis",
                body: "Since $1 \\le |V_1| < n$ and $1 \\le |V_2| < n$, both $T_1$ and $T_2$ satisfy the hypothesis: $|E_1| = |V_1| - 1$ and $|E_2| = |V_2| - 1$.",
              },
            ],
            answer: "Restoring the removed edge $e$ gives $|E| = |E_1| + |E_2| + 1 = (|V_1| - 1) + (|V_2| - 1) + 1 = n - 1$.",
            check: "Notice standard induction from n − 1 alone fails unless you pick a leaf; Strong Induction handles splitting anywhere cleanly.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Verifying Handshaking & Recurrence Scaling in Python",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Verify graph degree sum and solve T(n) = 2T(n // 2) + n",
            runnable: "python",
            code: `edges = [(0, 1), (0, 2), (1, 3), (2, 3), (3, 4)]
deg = {}
for u, v in edges:
    deg[u] = deg.get(u, 0) + 1
    deg[v] = deg.get(v, 0) + 1

odd_nodes = [node for node, d in deg.items() if d % 2 == 1]
print("Sum of degrees:", sum(deg.values()), "2*|E|:", 2 * len(edges))
print("Odd-degree count (even):", len(odd_nodes))

def mergesort_work(n):
    if n <= 1:
        return 0
    return 2 * mergesort_work(n // 2) + n

for size in [8, 16, 32, 64]:
    print(f"n={size}: T(n)={mergesort_work(size)}")`,
            expected: "Sum of degrees = 10 == 2*|E|; odd count is even; T(64) = 384 = 64 * 6",
          },
        ],
      },
      {
        type: "section",
        title: "4. Summary & References",
        blocks: [
          {
            type: "summary",
            points: [
              "Degree sums equal 2|E|, forcing an even count of odd-degree nodes in every undirected graph.",
              "Every tree on V nodes is minimally connected with exactly V − 1 edges and zero cycles.",
              "Strong Induction assumes P(1)…P(k) simultaneously, matching recursive splits into arbitrary subtree or n/2 sizes.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "MIT 6.042J · Mathematics for Computer Science (Graphs & Induction)", url: "https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "m103c2-handshake-odd",
        type: "boolean",
        level: "concept",
        prompt: "Can a simple undirected graph have vertices with degrees `[3, 3, 2, 1]`?",
        answer: false,
        explanation: "The degree sum is 3 + 3 + 2 + 1 = 9, which is odd and violates ∑deg(v) = 2|E|.",
        hint: "Sum the degrees and check if the total is even.",
      },
      {
        id: "m103c2-tree-edges",
        type: "number",
        level: "calculation",
        prompt: "A connected undirected graph has 19 vertices and no cycles. How many edges does it have?",
        answer: 18,
        tolerance: 0,
        explanation: "A connected acyclic graph is a tree, which always satisfies |E| = |V| − 1 = 19 − 1 = 18.",
        hint: "Use |E| = |V| - 1 for any tree.",
      },
      {
        id: "m103c2-prog-bipartite",
        type: "program",
        level: "application",
        prompt: "Write `edge_count_sum(deg_list)` that accepts a list of vertex degrees and returns `sum(deg_list) // 2` if `sum(deg_list)` is even, or `-1` if the degree sequence is impossible by the Handshaking Lemma.",
        starter: `def edge_count_sum(deg_list):
    total = sum(deg_list)
    if total % 2 != 0:
        return -1
    return total // 2`,
        functionName: "edge_count_sum",
        cases: [
          { args: [[2, 2, 2]], expected: 3 },
          { args: [[3, 2, 2]], expected: -1 },
        ],
        tolerance: 0,
        explanation: "An undirected graph must have an even sum of vertex degrees equal to 2|E|.",
        hint: "Check total % 2 != 0 before integer-dividing by 2.",
      },
      {
        id: "m103c2-strong-ind",
        type: "single",
        level: "analysis",
        prompt: "When proving $T(n) \\le c n \\log_2 n$ for $T(n) = 2T(\\lfloor n/2 \\rfloor) + n$, why is Strong Induction preferred over weak induction?",
        options: [
          { id: "opt-a", label: "The recursive call lands on n/2 rather than n − 1, so we need the hypothesis at smaller halves" },
          { id: "opt-b", label: "Strong Induction does not need a base case" },
          { id: "opt-c", label: "Weak induction only works for graphs" },
        ],
        answer: "opt-a",
        explanation: "Divide-and-conquer recurses to subproblems around n/2, which weak induction's single P(n − 1) premise does not cover.",
        hint: "Where does T(n/2) sit relative to n − 1?",
      },
    ],
  },

  // ── 26. STAT 201 Chapter 2 ──────────────────────────────────────────────────
  {
    id: "stat201-ch2",
    courseId: "stat201",
    number: 2,
    title: "假设检验功效（Power）、多重检验与贝叶斯共轭更新",
    english: "Hypothesis Testing, Statistical Power & Bayesian Conjugate Updates",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "STAT 201 Chapter 1 MLE, Fisher information, and sampling distributions",
    ],
    learningObjectives: [
      "Distinguish Type I (α) and Type II (β) error rates and compute sample-size scaling for Power (1 − β)",
      "Recognize p-value fallacies and apply Bonferroni / FDR corrections for multiple testing",
      "Perform closed-form Beta-Binomial Bayesian posterior updating and compare credible vs confidence intervals",
    ],
    chineseGuide: {
      why: "在科技公司跑 A/B 实验或做特征筛选时，“样本量要抽多少才测得出真实提升”、“同时看 20 个指标为什么一定会出假阳性”以及“小样本冷启动如何结合先验概率”，全靠检验功效（Power）、多重校验校正和贝叶斯共轭更新。",
      keyTakeaways: [
        "犯第一类错误概率是显著性水平 $\\alpha$（无中生有），犯第二类错误概率是 $\\beta$（真有效果却没测出来）；检验功效（Power）= $1 - \\beta$，通常要求 $\\ge 80\\%$。",
        "想把能测出的最小效应（MDE）缩小一半，所需样本量不是翻倍，而是按平方扩大为 **4 倍**：$n \\propto 1 / \\Delta^2$。",
        "Beta-Binomial 共轭：$p \\sim \\mathrm{Beta}(\\alpha, \\beta)$ 遇到 $k$ 次成功与 $n - k$ 次失败后，后验分布直接闭式更新为 $\\mathrm{Beta}(\\alpha + k,\\; \\beta + n - k)$。",
      ],
      terms: [
        ["Statistical Power (1 − β)", "检验功效", "当备择假设为真时，实验能正确拒绝原假设的概率。"],
        ["Bonferroni Correction", "邦费罗尼校正", "同时做 m 次假设检验时，将单次阈值收紧为 α / m 以控制整体误报。"],
        ["p-value", "p 值", "在原假设为真的前提下，观测到当前或更极端数据的概率——不是 H₀ 为真的概率。"],
        ["Conjugate Prior", "共轭先验", "先验分布与后验分布属于同一分布族，使贝叶斯更新无需积分即可代数求解。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Error Types, Power (1 − β) & Sample-Size Scaling",
        blocks: [
          {
            type: "table",
            title: "Hypothesis Decision Matrix & Sample-Size Rule",
            columns: ["Truth \\ Decision", "Fail to Reject H₀", "Reject H₀"],
            rows: [
              ["H₀ True (no effect)", "Correct Retention (1 − α)", "Type I Error · False Positive (α)"],
              ["H₁ True (real effect Δ)", "Type II Error · False Negative (β)", "Power · True Detection (1 − β)"],
            ],
          },
          {
            type: "math",
            latex: "n_{\\text{per group}} \\approx \\frac{2(z_{1-\\alpha/2} + z_{1-\\beta})^2 \\sigma^2}{\\Delta^2},\\qquad \\text{Power} = 1 - \\beta",
            caption: "In plain English: halving the minimum detectable lift Δ requires 4× more samples per arm.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Beta-Binomial Bayesian Updating Worked Example",
        blocks: [
          {
            type: "example",
            kind: "statistics",
            level: "standard",
            title: "Updating conversion rate belief with Beta(2, 18) prior",
            goal: "Compute the posterior distribution and posterior mean conversion rate after 14 conversions out of 100 visits.",
            given: "Prior $p \\sim \\mathrm{Beta}(\\alpha_0=2,\\; \\beta_0=18)$ (prior mean $2/20 = 10\\%$), observed $k=14$ successes in $n=100$ trials.",
            method: "Add successes $k$ to $\\alpha_0$ and failures $n - k$ to $\\beta_0$.",
            assumptions: "Independent Bernoulli trials with stationary conversion probability p across the 100 visits.",
            steps: [
              {
                title: "Conjugate posterior parameters",
                body: "Because Beta is conjugate to Binomial, $\\alpha_1 = 2 + 14 = 16$ and $\\beta_1 = 18 + (100 - 14) = 104$.",
              },
              {
                title: "Posterior mean comparison",
                body: "Posterior mean is $\\frac{\\alpha_1}{\\alpha_1 + \\beta_1} = \\frac{16}{120} \\approx 0.1333$, smoothly shrinking the noisy raw MLE $14/100 = 0.14$ toward the 10% prior.",
              },
            ],
            answer: "$p \\mid \\text{data} \\sim \\mathrm{Beta}(16, 104)$ with posterior mean $\\approx 13.33\\%$.",
            check: "Notice prior weight (α₀ + β₀ = 20) acts exactly like 20 pseudo-observations.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Simulating False Positives Under Multiple Testing in Python",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Why running 20 metrics without correction guarantees false discoveries",
            runnable: "python",
            code: `import random

random.seed(42)
m = 20
alpha = 0.05
p_no_false_alarm = (1 - alpha) ** m
print("Family-wise false positive risk across 20 null tests:", round(1 - p_no_false_alarm, 4))
print("Bonferroni threshold alpha/m:", alpha / m)

alpha0, beta0 = 2, 18
k, n = 14, 100
a_post, b_post = alpha0 + k, beta0 + (n - k)
print("Beta posterior:", (a_post, b_post), "mean:", round(a_post / (a_post + b_post), 4))`,
            expected: "Family-wise false positive rate ~0.6415; Bonferroni threshold 0.0025",
          },
        ],
      },
      {
        type: "section",
        title: "4. Summary & References",
        blocks: [
          {
            type: "summary",
            points: [
              "Always pre-compute required sample size n ∝ σ²/Δ² before launching experiments to avoid underpowered false negatives.",
              "Checking m hypotheses at α = 0.05 inflates family-wise false positives to 1 − 0.95^m unless adjusted.",
              "Beta(α, β) updates algebraically via pseudo-counts (α + k, β + n − k), providing calibrated small-sample estimates.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "OpenIntro Statistics · Inference & Power", url: "https://www.openintro.org/book/os/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "s201c2-power-scale",
        type: "single",
        level: "calculation",
        prompt: "An A/B test requires $n = 2{,}500$ users per variant to detect a lift of $\\Delta = 2\\%$ at 80% power. Approximately how many users per variant are needed to detect $\\Delta = 1\\%$?",
        options: [
          { id: "opt-a", label: "5,000 per variant" },
          { id: "opt-b", label: "10,000 per variant (4×)" },
          { id: "opt-c", label: "1,250 per variant" },
        ],
        answer: "opt-b",
        explanation: "Because n scales inversely with Δ², halving Δ increases sample size by (2/1)² = 4×, so 4 × 2,500 = 10,000.",
        hint: "Check how Δ enters the denominator of the sample-size formula.",
      },
      {
        id: "s201c2-pval-myth",
        type: "boolean",
        level: "concept",
        prompt: "Obtaining $p = 0.03$ proves there is a 97% probability that the alternative hypothesis $H_1$ is true.",
        answer: false,
        explanation: "A p-value is P(data this extreme | H₀ is true), NOT P(H₀ | data). Converting to posterior P(H₁ | data) requires Bayes' theorem and a prior.",
        hint: "Which event is conditioned on in the definition of a p-value?",
      },
      {
        id: "s201c2-prog-beta",
        type: "program",
        level: "application",
        prompt: "Write `beta_posterior_mean(params)` where `params = [alpha0, beta0, successes, trials]`, returning the Beta-Binomial posterior mean `float`.",
        starter: `def beta_posterior_mean(params):
    a0, b0, k, n = params
    a1 = a0 + k
    b1 = b0 + (n - k)
    return a1 / (a1 + b1)`,
        functionName: "beta_posterior_mean",
        cases: [
          { args: [[2, 18, 14, 100]], expected: 0.13333333333333333 },
          { args: [[1, 1, 3, 4]], expected: 0.6666666666666666 },
        ],
        tolerance: 1e-6,
        explanation: "The Beta posterior mean after k successes in n trials is (α₀ + k) / (α₀ + β₀ + n).",
        hint: "Sum posterior α₁ = α₀ + k and total pseudo-observations α₀ + β₀ + n.",
      },
      {
        id: "s201c2-bonf",
        type: "number",
        level: "calculation",
        prompt: "Using Bonferroni correction for 10 simultaneous hypothesis tests at family-wise $\\alpha = 0.05$, what per-test p-value threshold must each test beat?",
        answer: 0.005,
        tolerance: 1e-6,
        explanation: "Bonferroni divides the overall α by the number of tests: 0.05 / 10 = 0.005.",
        hint: "Compute α / m.",
      },
    ],
  },

  // ── 27. CS 101 Chapter 2 ────────────────────────────────────────────────────
  {
    id: "cs101-ch2",
    courseId: "cs101",
    number: 2,
    title: "面向对象设计、递归与生成器、异常防御编程",
    english: "OOP Design, Recursion, Generators & Defensive Error Handling",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "CS 101 Chapter 1 scopes, mutable defaults, functions, and unit testing",
    ],
    learningObjectives: [
      "Encapsulate domain invariants cleanly using Python classes and dataclasses",
      "Trace recursive call stacks and eliminate redundant recomputation using memoization",
      "Stream large datasets in O(1) memory with Python generators (`yield`) and handle invalid inputs explicitly",
    ],
    chineseGuide: {
      why: "大学 AI/数据代码库动辄成千上万行，不再是一堆孤立的函数。PyTorch 的 `nn.Module` 与 `Dataset` 全是面向对象的类，大数据集读取全靠惰性生成器（`yield`），而显式异常检查能让你第一时间定位维度错配或脏数据。",
      keyTakeaways: [
        "类把“状态”与“不变量检查”绑定在一起（例如学习率必须 > 0），避免到处散落无约束的字典。",
        "普通递归每步分叉会导致指数级重复计算 $O(2^n)$，加上记忆化缓存（Memoization / `@lru_cache`）立刻降为 $O(n)$。",
        "生成器函数用 `yield` 每次只吐出一条样本，哪怕读取 100 万行 CSV 也几乎只占 $O(1)$ 内存。",
      ],
      terms: [
        ["Encapsulation", "封装", "把数据和合法性校验放进同一个类里，防止外部随意改成非法状态。"],
        ["Memoization", "记忆化缓存", "缓存已算过的子问题返回值，避免递归重复计算。"],
        ["Generator (`yield`)", "惰性生成器", "按需逐条产出一个元素并暂停状态，无需一次性把整份列表塞进内存。"],
        ["Fail Fast", "快速失败", "遇到负数方差或空输入立刻抛出 ValueError，而不是悄悄返回错误数值污染后续流程。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Classes, Invariants & Clean Abstractions",
        blocks: [
          {
            type: "paragraph",
            body: "When an experiment tracker or neural layer holds state across steps, bundling fields and invariants into a class guarantees every method sees valid state. Validate constraints in `__init__` so invalid configs raise `ValueError` immediately rather than silently corrupting training.",
          },
          {
            type: "note",
            tone: "mistake",
            title: "Never swallow exceptions silently",
            body: "Writing bare `except: pass` hides bugs such as `KeyError` or division by zero, turning obvious crashes into subtle wrong metrics downstream. Catch only specific recoverable exceptions (`FileNotFoundError`, `ValueError`), or raise informative errors immediately.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Recursion Trees, Call-Stack Limits & Lazy Generators",
        blocks: [
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Streaming normalized batches without loading everything into RAM",
            goal: "Replace an eager `[x / scale for x in huge_data]` list with an $O(1)$-memory generator.",
            given: "A stream of numbers `records` and positive divisor `scale`.",
            method: "Validate `scale > 0`, then iterate and `yield value / scale` lazily.",
            steps: [
              {
                title: "Guard invariants upfront",
                body: "Check `if scale <= 0: raise ValueError(...)`. Note: in a generator function, upfront checks run on the first `next()` call unless split into a wrapper function.",
              },
              {
                title: "Yield lazily on demand",
                body: "Each `next()` resumes directly after `yield`, keeping only one active float in memory regardless of stream size.",
              },
            ],
            answer: "Switching `[...]` to `yield` drops auxiliary RAM usage from $O(N)$ to $O(1)$.",
            check: "Remember generators exhaust after a single pass; convert to `tuple` or re-instantiate when multiple passes are needed.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Memoized Recursion & Stateful Class in Python",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Stateful RunningMean tracker and memoized stair-climbing DP",
            runnable: "python",
            code: `class RunningMean:
    def __init__(self):
        self.count = 0
        self.total = 0.0

    def update(self, x):
        if x is None:
            raise ValueError("Sample cannot be None")
        self.count += 1
        self.total += float(x)

    def value(self):
        return self.total / self.count if self.count else 0.0

tracker = RunningMean()
for v in [10, 14, 12]:
    tracker.update(v)
print("Running mean:", tracker.value())

memo = {}
def climb_ways(n):
    if n <= 1:
        return 1
    if n not in memo:
        memo[n] = climb_ways(n - 1) + climb_ways(n - 2)
    return memo[n]

print("Ways for n=10:", climb_ways(10))`,
            expected: "Running mean: 12.0; Ways for n=10: 89",
          },
        ],
      },
      {
        type: "section",
        title: "4. Summary & References",
        blocks: [
          {
            type: "summary",
            points: [
              "Enforce object invariants in `__init__` and fail fast with explicit exception types rather than silent fallbacks.",
              "Memoization turns exponential naive recursion into linear-time overlapping subproblem reuse.",
              "Generators (`yield`) decouple data producers from consumers and keep peak memory O(1).",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Python Official Docs · Classes & Generators", url: "https://docs.python.org/3/tutorial/classes.html" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "cs101c2-gen-ram",
        type: "boolean",
        level: "concept",
        prompt: "A generator expression `(x * x for x in range(10_000_000))` allocates a 10-million-element list in memory immediately upon creation.",
        answer: false,
        explanation: "Generator expressions yield one item lazily per iteration and occupy constant O(1) memory.",
        hint: "Compare `[...]` list comprehension vs `(...)` generator expression.",
      },
      {
        id: "cs101c2-bare-except",
        type: "single",
        level: "analysis",
        prompt: "Why is `except Exception: return 0` discouraged inside numeric feature engineering pipelines?",
        options: [
          { id: "opt-a", label: "It silently masks missing keys or type bugs as plausible numeric zeros" },
          { id: "opt-b", label: "Python does not allow `return` inside an `except` block" },
          { id: "opt-c", label: "Catching exceptions slows CPU clock speed permanently" },
        ],
        answer: "opt-a",
        explanation: "Returning a quiet default hides schema errors and silently poisons downstream ML features.",
        hint: "What happens if an upstream column is renamed and `KeyError` turns into 0?",
      },
      {
        id: "cs101c2-prog-fib",
        type: "program",
        level: "application",
        prompt: "Write a memoized or iterative `tribonacci(params)` where `params = [n]`, `T(0) = 0, T(1) = 1, T(2) = 1`, and `T(n) = T(n-1) + T(n-2) + T(n-3)` for `n >= 3`.",
        starter: `def tribonacci(params):
    n = int(params[0])
    memo = {0: 0, 1: 1, 2: 1}
    for i in range(3, n + 1):
        memo[i] = memo[i - 1] + memo[i - 2] + memo[i - 3]
    return memo[n]`,
        functionName: "tribonacci",
        cases: [
          { args: [[4]], expected: 4 },
          { args: [[25]], expected: 1389537 },
        ],
        tolerance: 0,
        explanation: "Storing previous states reduces tribonacci from exponential O(3ⁿ) calls to O(n).",
        hint: "Keep a dictionary or three rolling variables instead of uncached 3-way recursion.",
      },
      {
        id: "cs101c2-exhaust",
        type: "single",
        level: "concept",
        prompt: "If `g = (x for x in [1, 2, 3])`, what does `[list(g), list(g)]` return?",
        options: [
          { id: "opt-a", label: "`[[1, 2, 3], [1, 2, 3]]`" },
          { id: "opt-b", label: "`[[1, 2, 3], []]`" },
          { id: "opt-c", label: "`[[], []]`" },
        ],
        answer: "opt-b",
        explanation: "A Python generator is single-pass; once exhausted by the first `list(g)`, subsequent iterations yield nothing.",
        hint: "Generators maintain an internal cursor that advances until StopIteration.",
      },
    ],
  },

  // ── 28. DS 101 Chapter 2 ────────────────────────────────────────────────────
  {
    id: "ds101-ch2",
    courseId: "ds101",
    number: 2,
    title: "SQL 多表 JOIN 陷阱、CTE、窗口函数与 Pandas 合并校验",
    english: "SQL JOINs, CTEs, Window Functions & Tidy Data Merging",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "DS 101 Chapter 1 tidy data rules, aggregation grain, and missingness patterns",
    ],
    learningObjectives: [
      "Prevent unintentional row multiplication (JOIN fan-out) in SQL joins and Pandas merges",
      "Refactor nested subqueries into readable Common Table Expressions (CTEs)",
      "Compute ranks, rolling windows, and cohort shares using SQL Window Functions (`OVER`)",
    ],
    chineseGuide: {
      why: "现实数据不会乖乖躺在一张表里：用户表、订单表、点击日志表需要关联分析。90% 的数据分析事故来自 **JOIN Fan-Out（多对多连表导致行数与金额翻倍）**——而熟练窗口函数（`OVER (PARTITION BY ...)`）则是 SQL 面试必考点。",
      keyTakeaways: [
        "`GROUP BY` 会把同一个分组的多行合并成一行；窗口函数 `OVER (PARTITION BY user_id ORDER BY dt)` 可以在保留每一行明细的同时算出累计值或排名。",
        "关联两张表前先明确粒度（一对一、多对一、多对多）：若右侧表键不唯一，行数会暴涨并把金额算重，在 Pandas 里用 `validate=\"many_to_one\"` 强制拦截。",
        "用 `WITH` 开头的公用表表达式（CTE）代替三层嵌套子查询，既方便团队评审，也容易逐段验证中间表行数。",
      ],
      terms: [
        ["JOIN Fan-Out", "连接膨胀（行数倍增）", "由于连表键在右表不唯一，导致左表每行匹配多行而被重复计数。"],
        ["CTE (`WITH`)", "公用表表达式", "给临时结果集命名，让复杂 SQL 像清晰的代码步骤一样自上而下阅读。"],
        ["Window Function", "窗口函数 (`OVER`)", "在不折叠行的前提下，按分区计算排名 `ROW_NUMBER()`、累计和或环比滞后 `LAG()`。"],
        ["Merge Validation", "合并基数校验", "在 `pd.merge` 中声明期望一对一/多对一关系，键重复时立即报错止损。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. JOIN Cardinality & Preventing Row Fan-Out",
        blocks: [
          {
            type: "paragraph",
            body: "Before joining `orders` (`order_id`, `customer_id`, `amount`) with another table, verify key uniqueness. Joining an order table with a multi-item `order_items` table or duplicate customer rows replicates `amount` once per matching right-hand row, silently inflating revenue sums.",
          },
          {
            type: "table",
            title: "SQL JOIN Types & Safe Usage",
            columns: ["Construct", "Behavior", "Primary Trap"],
            rows: [
              ["INNER JOIN", "Keeps only matching keys in both tables", "Silently drops unmatched orders (survivorship bias)"],
              ["LEFT JOIN", "Keeps all left rows; NULL on unmatched right", "Duplicates left row if right key is not unique"],
              ["CTE (`WITH step AS (...)`)", "Defines named step before final query", "Always check row counts across each CTE boundary"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "2. Window Functions (`OVER`) vs `GROUP BY`",
        blocks: [
          {
            type: "code",
            language: "sql",
            title: "Computing per-customer order rank and running spend without collapsing rows",
            code: `WITH clean_orders AS (
  SELECT order_id, customer_id, order_date, amount
  FROM orders
  WHERE status = 'paid'
)
SELECT
  order_id,
  customer_id,
  amount,
  ROW_NUMBER() OVER (
    PARTITION BY customer_id
    ORDER BY order_date, order_id
  ) AS order_seq,
  SUM(amount) OVER (
    PARTITION BY customer_id
    ORDER BY order_date, order_id
  ) AS running_spend
FROM clean_orders;`,
          },
          {
            type: "note",
            tone: "warning",
            title: "Filter Order Matters: WHERE vs Window",
            body: "SQL evaluates `WHERE` **before** window functions (`OVER`). To filter on a window result such as `order_seq = 1` (first order per customer), wrap the window query in a CTE and put `WHERE order_seq = 1` in the outer `SELECT`.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Simulating Fan-Out vs Aggregated Safe Join in Python",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Demonstrate duplicate-key revenue inflation and pre-join aggregation fix",
            runnable: "python",
            code: `orders = [("o1", "c1", 100), ("o2", "c2", 50)]
promo_rows = [("c1", "vip"), ("c1", "spring")]

naive_sum = sum(amt for _, cid, amt in orders for p_cid, _ in promo_rows if cid == p_cid)
print("Naive join revenue for c1 (inflated!):", naive_sum)

unique_customers = {cid for cid, _ in promo_rows}
safe_sum = sum(amt for _, cid, amt in orders if cid in unique_customers)
print("Deduplicated revenue:", safe_sum)`,
            expected: "Naive join inflates o1 from 100 to 200; deduplicated sum is 100",
          },
        ],
      },
      {
        type: "section",
        title: "4. Summary & References",
        blocks: [
          {
            type: "summary",
            points: [
              "Always check join key uniqueness (e.g. `GROUP BY key HAVING COUNT(*) > 1`) before joining financial or metric tables.",
              "Window functions preserve row grain while calculating ranks, cumulative totals, and moving averages.",
              "Place post-window filters like `order_seq = 1` outside a CTE because SQL evaluates `WHERE` before `OVER`.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "SQLite Docs · Window Functions", url: "https://www.sqlite.org/windowfunctions.html" },
              { title: "Berkeley Data 100 · SQL & Granularity", url: "https://ds100.org/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "ds101c2-fanout",
        type: "single",
        level: "analysis",
        prompt: "`orders` has 1 row (`c1`, `$100`). `tags` has 3 rows for `c1` (`vip`, `new`, `app`). What is `SUM(amount)` after `orders LEFT JOIN tags ON orders.cid = tags.cid`?",
        options: [
          { id: "opt-a", label: "`$100`" },
          { id: "opt-b", label: "`$300` (fan-out tripled the row before summing)" },
          { id: "opt-c", label: "`$0`" },
        ],
        answer: "opt-b",
        explanation: "The 1-to-3 join duplicates the `$100` order row three times unless `tags` is deduplicated/aggregated to customer grain first.",
        hint: "How many rows match `c1` in `tags`?",
      },
      {
        id: "ds101c2-over-where",
        type: "boolean",
        level: "concept",
        prompt: "In standard SQL, `SELECT id FROM orders WHERE ROW_NUMBER() OVER (ORDER BY amount DESC) = 1` is valid without a CTE or subquery.",
        answer: false,
        explanation: "SQL prohibits window functions inside `WHERE` because `WHERE` runs before window evaluation; compute the rank in a CTE first.",
        hint: "Does `WHERE` run before or after `OVER`?",
      },
      {
        id: "ds101c2-prog-m2o",
        type: "program",
        level: "application",
        prompt: "Write `count_duplicate_keys(keys)` taking a list of numeric row IDs and returning how many extra duplicate key occurrences exist (non-zero means unsafe for a `many_to_one` merge right table).",
        starter: `def count_duplicate_keys(keys):
    return len(keys) - len(set(keys))`,
        functionName: "count_duplicate_keys",
        cases: [
          { args: [[101, 102, 103]], expected: 0 },
          { args: [[101, 102, 101]], expected: 1 },
        ],
        tolerance: 0,
        explanation: "Verifying right-table key uniqueness protects `LEFT JOIN` and `merge` pipelines from fan-out.",
        hint: "Track visited keys in a `set()` and return `True` on repeat.",
      },
      {
        id: "ds101c2-inner-drop",
        type: "single",
        level: "concept",
        prompt: "When analyzing customer signup-to-purchase conversion rate, why is `customers INNER JOIN orders` wrong?",
        options: [
          { id: "opt-a", label: "It drops customers with zero orders from the denominator, artificially reporting 100% conversion" },
          { id: "opt-b", label: "`INNER JOIN` sorts dates backward" },
          { id: "opt-c", label: "`INNER JOIN` replaces NULL with zero automatically" },
        ],
        answer: "opt-a",
        explanation: "Zero-order customers must stay in the denominator using `LEFT JOIN`.",
        hint: "Which customers disappear when no matching order exists?",
      },
    ],
  },

  // ── 29. TOOL 102 Chapter 2 ──────────────────────────────────────────────────
  {
    id: "tool102-ch2",
    courseId: "tool102",
    number: 2,
    title: "Linux 管道流、虚拟环境隔离、SSH 远程训练与密钥安全",
    english: "Shell Pipelines, Virtual Environments, SSH & API Secret Hygiene",
    estimatedMinutes: 40,
    qualityState: "draft",
    prerequisites: [
      "TOOL 102 Chapter 1 binary representation, HTTP basics, and password hashing",
    ],
    learningObjectives: [
      "Chain Linux CLI tools with stdin/stdout pipes (`grep`, `sort`, `uniq`, `wc`) to inspect logs and CSVs quickly",
      "Isolate Python project dependencies reproducibly using `venv` and pinned `requirements.txt` / lockfiles",
      "Manage API keys via environment variables and `.gitignore`, never committing secrets to Git history",
    ],
    chineseGuide: {
      why: "大学实验室连学校 GPU 服务器、筛选几百万行日志、以及防止项目依赖冲突把电脑系统环境弄崩，全都依赖 Linux 管道命令、虚拟环境和 `.env` 密钥隔离。误把 API Key 传上公开 GitHub 是新手最常犯的安全事故。",
      keyTakeaways: [
        "Unix 哲学核心是文本流管道（`|`）：用 `grep ERROR app.log | sort | uniq -c` 一行就能统计报错分布，无需写专门脚本。",
        "每个项目建独立虚拟环境（`python -m venv .venv`），并用 `pip freeze` / `pyproject.toml` 锁定版本，保证换一台机器也能跑通。",
        "API 密钥永远放 `.env`（且把 `.env` 写进 `.gitignore`）并用 `os.environ.get(...)` 读取；一旦密钥提交进 Git 历史，删文件也没用，必须立刻吊销旧密钥！",
      ],
      terms: [
        ["Pipeline (`|`)", "管道符", "把前一个命令的标准输出（stdout）直接喂给下一个命令的标准输入（stdin）。"],
        ["Virtual Env (`.venv`)", "虚拟环境", "项目专属的隔离 Python 依赖目录，防止课程 A 的 NumPy 1.x 与课程 B 的 2.x 打架。"],
        ["SSH Key Auth", "SSH 公私钥认证", "用本地私钥与远程服务器公钥加密握手登录 GPU 节点，无需每次输密码。"],
        ["Secret Rotation", "密钥吊销与轮换", "当密钥曾暴露在 Git 历史或日志中时，唯一安全解法是作废旧 Key 并生成新 Key。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Unix Pipelines (`stdin` → `stdout` → `stderr`)",
        blocks: [
          {
            type: "code",
            language: "text",
            title: "Common Linux CLI commands for inspecting datasets and training logs",
            code: `# Count CSV rows excluding header, inspect top 5 lines
head -n 5 data/train.csv
tail -n +2 data/train.csv | wc -l

# Aggregate top error messages from a training log
grep "ERROR" logs/train.log | cut -d':' -f2- | sort | uniq -c | sort -nr

# Redirect output safely without losing stderr diagnostics
python -m src.train > run.out 2> run.err`,
          },
        ],
      },
      {
        type: "section",
        title: "2. Virtual Environments & SSH Remote GPU Workflow",
        blocks: [
          {
            type: "paragraph",
            body: "Global `pip install` upgrades break older university assignments silently. Create one isolated `.venv` per repository (`python -m venv .venv`), activate it before installing packages, and record exact dependencies. When working on a remote Linux GPU node over `ssh user@gpu-node`, attach a persistent terminal multiplexer (`tmux`) before starting long training jobs so network drops never kill training.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Environment Variables & API Secret Hygiene in Python",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Masking and validating API keys safely without exposing raw tokens",
            runnable: "python",
            code: `def validate_env_config(env):
    key = env.get("OPENAI_API_KEY", "").strip()
    if not key:
        raise RuntimeError("Missing OPENAI_API_KEY in environment (.env)")
    masked = key[:4] + "..." + key[-2:] if len(key) > 6 else "***"
    return masked

print("Loaded config key:", validate_env_config({"OPENAI_API_KEY": "sk-demo-98421a"}))`,
            expected: "Loaded config key: sk-d...1a (never logs the full raw key)",
          },
          {
            type: "note",
            tone: "warning",
            title: "Committed Secret Recovery Rule",
            body: "Deleting a `.env` file in a later commit does **not** remove the secret from earlier Git commits. Always revoke/rotate any leaked API token immediately.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Summary & References",
        blocks: [
          {
            type: "summary",
            points: [
              "Chain small CLI filters with `|` (`grep`, `sort`, `uniq -c`) to profile files and logs in seconds.",
              "Use `.venv` + pinned lockfiles per project to eliminate 'works on my laptop' dependency drift.",
              "Store credentials outside Git in `.env` (gitignored), mask tokens in logs, and rotate immediately if leaked.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "MIT · The Missing Semester (Shell Tools & Security)", url: "https://missing.csail.mit.edu/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "t102c2-git-leak",
        type: "single",
        level: "analysis",
        prompt: "A student accidentally commits an API key in commit `a1b2c3`, pushes to a public repo, and then deletes the file in commit `d4e5f6`. Is the key safe now?",
        options: [
          { id: "opt-a", label: "Yes, because the latest HEAD commit no longer has the file" },
          { id: "opt-b", label: "No — commit `a1b2c3` remains readable in Git history; the key must be revoked/rotated immediately" },
          { id: "opt-c", label: "Yes, if `.gitignore` is added afterward" },
        ],
        answer: "opt-b",
        explanation: "Public Git commit history and clones keep previous revisions; adding `.gitignore` later does not erase past commits.",
        hint: "Does deleting a file in commit #2 erase commit #1?",
      },
      {
        id: "t102c2-venv",
        type: "boolean",
        level: "concept",
        prompt: "Using one isolated `.venv` per project allows Project A to pin `numpy==1.26` while Project B uses `numpy==2.1` on the same machine.",
        answer: true,
        explanation: "Each virtual environment maintains an independent `site-packages` directory.",
        hint: "Where are packages installed when `.venv` is activated?",
      },
      {
        id: "t102c2-prog-mask",
        type: "program",
        level: "application",
        prompt: "Write `count_strong_secrets(lengths)` taking a list of candidate secret lengths and returning how many satisfy minimum entropy length `>= 16` characters.",
        starter: `def count_strong_secrets(lengths):
    return sum(1 for n in lengths if n >= 16)`,
        functionName: "count_strong_secrets",
        cases: [
          { args: [[8, 16, 32]], expected: 2 },
          { args: [[4, 10, 12]], expected: 0 },
        ],
        tolerance: 0,
        explanation: "Redacting middle characters preserves debugging identification without exposing usable credentials.",
        hint: "Slice `token[:2]` and `token[-2:]` only when length is at least 6.",
      },
      {
        id: "t102c2-pipe-uniq",
        type: "single",
        level: "concept",
        prompt: "Why do Linux users run `sort file.txt | uniq -c` instead of running `uniq -c file.txt` alone?",
        options: [
          { id: "opt-a", label: "`uniq` only collapses adjacent identical lines, so unsorted duplicates remain unmerged" },
          { id: "opt-b", label: "`uniq` requires admin sudo privileges without `sort`" },
          { id: "opt-c", label: "`sort` deletes blank lines permanently" },
        ],
        answer: "opt-a",
        explanation: "`uniq` operates in O(1) memory by comparing consecutive lines, requiring pre-sorted input to count global frequencies.",
        hint: "How does `uniq` scan a stream?",
      },
    ],
  },

  // ── 30. TOOL 103 Chapter 2 ──────────────────────────────────────────────────
  {
    id: "tool103-ch2",
    courseId: "tool103",
    number: 2,
    title: "英文 AI 论文三遍精读法、LaTeX 公式排版与可复现实验日志",
    english: "Reading ML Papers, LaTeX Equations & Reproducible Experiment Logs",
    estimatedMinutes: 40,
    qualityState: "draft",
    prerequisites: [
      "TOOL 103 Chapter 1 core technical English vocabulary and experimental validity",
    ],
    learningObjectives: [
      "Apply Keshav's 3-Pass method to read English Computer Science & AI papers efficiently",
      "Typeset clean mathematical derivations, matrices, and aligned equations in LaTeX for university homework",
      "Log random seeds, hyperparameters, and validation splits systematically to catch cherry-picked baselines",
    ],
    chineseGuide: {
      why: "大一大二很快会遇到“读全英文论文/技术文档、用 LaTeX 交高数/统计作业、以及做消融实验（Ablation Study）”三件事。掌握三遍读法不会卡死在第一节背景，结构化记录则能一眼看出哪篇报告是在故意挑好看数据（Cherry-picking）。",
      keyTakeaways: [
        "论文三遍精读法：第一遍 10 分钟扫标题、摘要、大小标题和结论，决定要不要继续读；第二遍细读图表与核心思想（跳过冗长证明）；第三遍从头推导细节与复现漏洞。",
        "看到论文表格声称“超越所有基线”，先查三件事：消融实验（Ablation）、超参调优是否只偏向新模型、多组随机种子（mean ± std）方差有多大。",
        "用 `\\begin{aligned}` 与 `\\mathbf{}` 规范排布推导公式，既美观又能直接兼容 Markdown/Overleaf/Jupyter。",
      ],
      terms: [
        ["Three-Pass Reading", "三遍论文读法", "先筛选架构（1st）、再读图表核心（2nd）、最后硬啃证明与复现（3rd）。"],
        ["Ablation Study", "消融实验", "逐一去掉模型某个新模块看效果掉多少，用来证明每个组件确实有贡献。"],
        ["Cherry-Picking", "挑拣结果", "只展示 5 次随机种子里运气最好的 1 次结果，而非全部均值±标准差。"],
        ["Seed & Config Log", "种子与配置日志", "把代码版本、随机种子、学习率和验证集得分绑在一起存档，确保实验可复现。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Keshav's Three-Pass Paper Reading Method",
        blocks: [
          {
            type: "table",
            title: "Three-Pass Reading Workflow",
            columns: ["Pass", "Time Budget", "What to Read & Goal"],
            rows: [
              ["Pass 1 · Bird's-Eye", "5–10 min", "Title, Abstract, Section headings, Figures, Conclusions → Answer 5 Cs (Category, Context, Correctness, Contributions, Clarity)"],
              ["Pass 2 · Core Grasp", "30–60 min", "Read figures/captions carefully, mark key equations and unread references, skip dense proofs for now"],
              ["Pass 3 · Virtual Re-implement", "2–4 hrs", "Re-derive proofs/loss functions from scratch and inspect edge-case assumptions & failure modes"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "2. Clean University LaTeX Homework Conventions",
        blocks: [
          {
            type: "code",
            language: "text",
            title: "Typesetting aligned ridge regression derivation in LaTeX",
            code: `\\begin{aligned}
J(\\mathbf{w}) &= \\frac{1}{n}\\lVert \\mathbf{X}\\mathbf{w} - \\mathbf{y} \\rVert_2^2 + \\lambda \\lVert \\mathbf{w} \\rVert_2^2 \\\\
\\nabla_{\\mathbf{w}} J(\\mathbf{w}) &= \\frac{2}{n}\\mathbf{X}^{\\top}(\\mathbf{X}\\mathbf{w} - \\mathbf{y}) + 2\\lambda \\mathbf{w} = \\mathbf{0}
\\end{aligned}`,
          },
        ],
      },
      {
        type: "section",
        title: "3. Experiment Log Aggregation & Multi-Seed Honesty in Python",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Compute honest mean and std across random seeds instead of cherry-picking max",
            runnable: "python",
            code: `import math

runs = [
    {"model": "baseline_mlp", "seed": 1, "val_acc": 0.842},
    {"model": "baseline_mlp", "seed": 2, "val_acc": 0.838},
    {"model": "baseline_mlp", "seed": 3, "val_acc": 0.846},
    {"model": "new_model", "seed": 1, "val_acc": 0.871},
    {"model": "new_model", "seed": 2, "val_acc": 0.819},
    {"model": "new_model", "seed": 3, "val_acc": 0.845},
]

for name in ["baseline_mlp", "new_model"]:
    vals = [r["val_acc"] for r in runs if r["model"] == name]
    mean = sum(vals) / len(vals)
    std = math.sqrt(sum((v - mean) ** 2 for v in vals) / len(vals))
    print(f"{name}: mean={mean:.4f} +- {std:.4f}, best={max(vals):.4f}")`,
            expected: "new_model ties baseline mean (~0.845) with higher variance, exposing cherry-picking of best=0.871",
          },
        ],
      },
      {
        type: "section",
        title: "4. Summary & References",
        blocks: [
          {
            type: "summary",
            points: [
              "Read papers in three passes so unfamiliar jargon never traps you on page 1.",
              "Demand ablations and multi-seed mean ± std comparisons rather than single best-seed tables.",
              "Use aligned LaTeX equations (`\\begin{aligned}`) and bold vectors/matrices (`\\mathbf{}`) for clean university reports.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "S. Keshav · How to Read a Paper", url: "https://web.stanford.edu/class/ee384m/Handouts/HowtoReadPaper.pdf" },
              { title: "Overleaf · Aligning Equations in LaTeX", url: "https://www.overleaf.com/learn/latex/Aligning_equations_with_amsmath" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "t103c2-ablation",
        type: "single",
        level: "concept",
        prompt: "What is the primary purpose of an **Ablation Study** in an ML research paper?",
        options: [
          { id: "opt-a", label: "To remove or swap individual proposed components one by one to verify which pieces actually drive the improvement" },
          { id: "opt-b", label: "To delete the test split before evaluation" },
          { id: "opt-c", label: "To increase batch size until GPU memory fills" },
        ],
        answer: "opt-a",
        explanation: "Ablations isolate the causal contribution of each architectural or training change.",
        hint: "What does 'ablate' (remove one part) reveal?",
      },
      {
        id: "t103c2-cherry",
        type: "boolean",
        level: "analysis",
        prompt: "Reporting only the single highest accuracy across 10 random seeds (`max` instead of `mean ± std`) is an honest way to compare model architectures.",
        answer: false,
        explanation: "Reporting only the luckiest seed reflects noise variance (cherry-picking) rather than expected performance.",
        hint: "What happens if an unstable model happens to roll one lucky seed?",
      },
      {
        id: "t103c2-prog-seed",
        type: "program",
        level: "application",
        prompt: "Write `seed_spread(scores)` taking a non-empty list of floats across random seeds and returning the stability spread `max(scores) - min(scores)`.",
        starter: `def seed_spread(scores):
    return float(max(scores) - min(scores))`,
        functionName: "seed_spread",
        cases: [
          { args: [[0.8, 0.9, 0.85]], expected: 0.1 },
          { args: [[0.5, 0.5]], expected: 0.0 },
        ],
        tolerance: 1e-6,
        explanation: "Tracking both average score and spread immediately surfaces unstable high-variance runs.",
        hint: "Compute `sum(scores)/len(scores)` and `max(scores) - min(scores)`.",
      },
      {
        id: "t103c2-latex-align",
        type: "single",
        level: "concept",
        prompt: "Inside LaTeX's `aligned` environment, which symbol marks the vertical alignment column (usually placed right before `=`)?",
        options: [
          { id: "opt-a", label: "`&`" },
          { id: "opt-b", label: "`$`" },
          { id: "opt-c", label: "`//`" },
        ],
        answer: "opt-a",
        explanation: "Use `&=` on each line and `\\\\` to break lines inside `\\begin{aligned}...\\end{aligned}`.",
        hint: "LaTeX uses `\\\\` for new lines and a single character tab separator before `=`.",
      },
    ],
  },
];
