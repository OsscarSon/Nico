import type { UniversityChapter } from "../schema";

export const depthExpansionChapters: UniversityChapter[] = [
  // ── 19. MATH 101 Chapter 2 ──────────────────────────────────────────────────
  {
    id: "math101-ch2",
    courseId: "math101",
    number: 2,
    title: "凸优化、Lagrange 乘子法与牛顿二阶优化",
    english: "Convexity, Lagrange Multipliers & Newton's Method",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "MATH 101 Chapter 1 gradients and Hessians",
    ],
    learningObjectives: [
      "Identify convex sets and functions and explain why every local minimum of a convex objective is global",
      "Set up and solve equality-constrained optimization with Lagrange multipliers ∇f = λ∇g",
      "Compare first-order Gradient Descent against second-order Newton updates",
    ],
    chineseGuide: {
      why: "机器学习几乎所有损失函数设计都在追求\"凸性\"（Convexity），SVM 和带约束回归离不开拉格朗日乘子，而理解一阶梯度下降和二阶牛顿法的区别，能帮你看懂 Adam、L-BFGS 等优化器的底层逻辑。",
      keyTakeaways: [
        "凸函数连线永远在图像上方（$f(\\theta x + (1-\\theta)y) \\le \\theta f(x) + (1-\\theta)f(y)$），只要 Hessian 半正定就是凸的，任意局部极小值自动就是全局最小值。",
        "有约束优化 $\\min f(x)\\text{ s.t. } g(x)=0$ 在极值点满足梯度的平行条件 $\\nabla f(x) = \\lambda \\nabla g(x)$（对偶视角直接通向 Ridge 正则与 SVM）。",
        "牛顿法利用二阶曲率（Hessian 逆）直接往碗底跳，收敛极快（二次收敛），但高维下求 $H^{-1}$ 代价是 $O(p^3)$，所以大模型改用一阶近似。",
      ],
      terms: [
        ["Convex Function", "凸函数", "任意两点弦线都在函数图像上方的碗状函数，没有陷阱般的假局部极小值。"],
        ["Lagrange Multiplier", "拉格朗日乘子 λ", "把等式约束 g(x)=0 合并进目标函数 L(x,λ)=f(x)−λg(x) 的关键对偶变量。"],
        ["Newton's Method", "牛顿法", "用二阶导数/Hessian 缩放步长：x_{k+1} = x_k − H⁻¹ ∇f(x_k)，在二次碗底一步直达。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Why Convexity Is the Dream Property of Optimization",
        blocks: [
          {
            type: "paragraph",
            body: "Training deep neural networks is non-convex: gradient descent can stall near saddle points or settle into different local basins depending on random initialization. By contrast, Linear Regression, Ridge, Lasso, and Logistic Regression are **convex**, meaning any stationary point where $\\nabla f(w^*) = 0$ is guaranteed to be a **global** minimum.",
          },
          {
            type: "math",
            latex: "f(\\bar x) \\le \\theta f(x) + (1-\\theta)f(y),\\qquad \\bar x = \\theta x + (1-\\theta)y,\\qquad H_f(x) \\succeq 0",
            caption: "In plain English: the chord connecting two points never dips below the curve; for smooth functions, convexity holds whenever all eigenvalues of the Hessian are ≥ 0.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Constrained Optimization via Lagrange Multipliers",
        blocks: [
          {
            type: "note",
            tone: "theorem",
            title: "Geometry of ∇f(x) = λ∇g(x)",
            body: "Suppose we minimize $f(x)$ subject to $g(x) = c$. At an optimal point $x^*$ on the constraint surface, moving tangentially along $g(x)=c$ cannot reduce $f$ any further, so $\\nabla f(x^*)$ must point strictly perpendicular to the surface—parallel to $\\nabla g(x^*)$. Thus we solve $\\nabla_x \\mathcal{L}(x, \\lambda) = 0$ for $\\mathcal{L}(x, \\lambda) = f(x) - \\lambda(g(x) - c)$.",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Minimizing x₁² + x₂² subject to x₁ + x₂ = 6",
            goal: "Find the closest point on the line $x_1 + x_2 = 6$ to the origin.",
            given: "Objective $f(x) = x_1^2 + x_2^2$, constraint $g(x) = x_1 + x_2 - 6 = 0$.",
            method: "Form $\\mathcal{L}(x_1, x_2, \\lambda) = x_1^2 + x_2^2 - \\lambda(x_1 + x_2 - 6)$ and set all three partials to zero.",
            steps: [
              {
                title: "Set partial derivatives wrt x₁, x₂ to zero",
                body: "$2x_1 - \\lambda = 0$ and $2x_2 - \\lambda = 0$, which forces $x_1 = x_2 = \\lambda/2$.",
              },
              {
                title: "Enforce the constraint",
                body: "Substitute $x_1 = x_2$ into $x_1 + x_2 = 6$ to get $2x_1 = 6 \\implies x_1 = x_2 = 3$ (and $\\lambda = 6$).",
              },
            ],
            answer: "Minimum occurs at $(3, 3)$ with objective value $3^2 + 3^2 = 18$.",
            check: "Geometrically, $(3,3)$ lies along the 45° normal vector $[1, 1]$ perpendicular to $x_1 + x_2 = 6$.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Gradient Descent vs. Newton's Method",
        blocks: [
          {
            type: "math",
            latex: "x_{k+1}^{\\mathrm{GD}} = x_k - \\eta f'(x_k),\\qquad x_{k+1}^{\\mathrm{Newton}} = x_k - \\frac{f'(x_k)}{f''(x_k)}",
            caption: "In plain English: Newton replaces the manual learning rate η with 1/f''(x_k) (or H⁻¹ in higher dimensions), adapting automatically to steep vs. flat directions.",
          },
          {
            type: "code",
            language: "python",
            title: "Compare Gradient Descent vs. Newton's Method minimizing f(x) = (x − 3)⁴ + x²",
            runnable: "python",
            code: `def f_grad(x):
    return 4 * (x - 3) ** 3 + 2 * x

def f_hess(x):
    return 12 * (x - 3) ** 2 + 2

x_gd = 0.0
for _ in range(15):
    x_gd -= 0.02 * f_grad(x_gd)

x_nt = 0.0
for k in range(6):
    x_nt -= f_grad(x_nt) / f_hess(x_nt)
    print(f"Newton step {k+1}: x={x_nt:.6f}, grad={f_grad(x_nt):.6f}")

print("GD after 15 steps:", round(x_gd, 6), "| grad:", round(f_grad(x_gd), 6))`,
            expected: "Newton converges to grad < 1e-5 in ~5 steps",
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
              "Convexity guarantees every local minimum is global and holds for smooth functions when H(x) ⪰ 0.",
              "Lagrange multipliers turn constrained minimization into stationary points of f(x) − λg(x).",
              "Newton's method converges quadratically using H⁻¹∇f, trading per-step O(p³) linear solves for far fewer steps.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Boyd & Vandenberghe · Convex Optimization (Free PDF)", url: "https://web.stanford.edu/~boyd/cvxbook/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "m101c2-conv-min",
        type: "boolean",
        level: "concept",
        prompt: "If a twice-differentiable function $f: \\mathbb{R}^p \\to \\mathbb{R}$ has a strictly positive definite Hessian $H_f(x) \\succ 0$ everywhere, it can still have two distinct local minima with different objective values.",
        answer: false,
        explanation: "Strict convexity forces at most ONE stationary point, which is the unique global minimum.",
        hint: "What does H_f(x) ≻ 0 imply about convexity?",
      },
      {
        id: "m101c2-lagrange-pt",
        type: "vector",
        level: "calculation",
        prompt: "Minimize $f(x_1, x_2) = x_1^2 + 4x_2^2$ subject to $x_1 + 2x_2 = 10$. Return `[x1, x2]`.",
        answer: [5, 2.5],
        tolerance: 1e-4,
        explanation: "∇f = [2x₁, 8x₂] = λ[1, 2] gives 2x₁ = λ and 8x₂ = 2λ = 4x₁ ⇒ x₁ = 2x₂. Plug into x₁ + 2x₂ = 10 ⇒ 2x₁ = 10 ⇒ x₁ = 5, x₂ = 2.5.",
        hint: "Set [2x₁, 8x₂] = λ[1, 2] to relate x₁ and x₂, then plug into x₁ + 2x₂ = 10.",
      },
      {
        id: "m101c2-prog-newton",
        type: "program",
        level: "application",
        prompt: "Write `newton_sqrt(params)` where `params = [a, steps]`, finding $\\sqrt{a}$ by running `steps` iterations of Newton's method on $g(x) = x^2 - a$ starting from $x_0 = a$ (or `1.0` if $a \\le 1$): $x_{k+1} = x_k - \\frac{x_k^2 - a}{2x_k}$.",
        starter: `def newton_sqrt(params):
    a, steps = params
    x = float(a) if a > 1.0 else 1.0
    for _ in range(int(steps)):
        x = x - (x * x - a) / (2.0 * x)
    return x`,
        functionName: "newton_sqrt",
        cases: [
          { args: [[9.0, 5]], expected: 3.0 },
          { args: [[2.0, 6]], expected: 1.4142135623730951 },
        ],
        tolerance: 1e-6,
        explanation: "Newton's root-finding step x − (x² − a)/(2x) = 0.5(x + a/x) converges quadratically to √a.",
        hint: "Apply x = x - (x * x - a) / (2.0 * x) inside the loop.",
      },
      {
        id: "m101c2-nt-cost",
        type: "single",
        level: "analysis",
        prompt: "Why do neural networks with $p = 10^7$ weights use Adam/SGD instead of pure Newton's method?",
        options: [
          { id: "n1", label: "Forming and inverting the p × p Hessian takes O(p²) memory and O(p³) compute per step" },
          { id: "n2", label: "Newton's method cannot compute gradients" },
          { id: "n3", label: "Adam guarantees zero training loss on non-convex problems" },
        ],
        answer: "n1",
        explanation: "For p = 10⁷, storing a dense Hessian would require ~400 terabytes of memory.",
        hint: "Consider the size of a p × p matrix when p is millions of weights.",
      },
    ],
  },

  // ── 20. MATH 102 Chapter 2 ──────────────────────────────────────────────────
  {
    id: "math102-ch2",
    courseId: "math102",
    number: 2,
    title: "特征值、谱定理、正定矩阵与马尔可夫链稳态",
    english: "Eigenvalues, Spectral Theorem, Positive Definite Matrices & Markov Chains",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "MATH 102 Chapter 1 vector spaces, matrix products, and determinants",
    ],
    learningObjectives: [
      "Compute eigenvalues and eigenvectors of 2×2 matrices using trace and determinant shortcuts",
      "State the Spectral Theorem for real symmetric matrices and check Positive Definiteness",
      "Compute long-run Markov chain stationary distributions via eigenvectors and power iteration",
    ],
    chineseGuide: {
      why: "矩阵乘一个向量通常会改变方向，只有特征向量保持方向不变、只被拉长或缩短 λ 倍。这个概念一头连着协方差矩阵和二次碗形（正定矩阵），另一头连着 Google PageRank 和强化学习的马尔可夫链稳态分布。",
      keyTakeaways: [
        "任何方阵都有两条速查性质：所有特征值之和等于对角线之和（Trace），所有特征值之积等于行列式（Det）。",
        "实对称矩阵（比如协方差矩阵 $X^\\top X$ 和 Hessian 矩阵）不仅特征值全为实数，而且不同特征向量天然正交：$S = Q\\Lambda Q^\\top$。",
        "马尔可夫转移矩阵每列（或每行）概率和为 1，最大特征值永远是 $\\lambda_1 = 1$，对应的特征向量就是系统长期演化后的稳态分布。",
      ],
      terms: [
        ["Spectral Theorem", "谱定理", "实对称矩阵必可正交对角化为 QΛQᵀ，主轴之间两两垂直。"],
        ["Positive Definite (SPD)", "正定矩阵", "满足 xᵀAx > 0（所有特征值 > 0）的对称矩阵，对应严格向上开口的碗。"],
        ["Stationary Distribution", "稳态分布 π", "满足 πP = π 的概率分布向量，反复乘以转移矩阵 P 后不再变化。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Eigenvalues, Trace & Determinant Shortcuts",
        blocks: [
          {
            type: "paragraph",
            body: "A nonzero vector $v$ is an **eigenvector** of square matrix $A$ if $Av = \\lambda v$: applying $A$ merely scales $v$ by eigenvalue $\\lambda$. Two fast sanity checks hold for every $n \\times n$ matrix:",
          },
          {
            type: "math",
            latex: "\\sum_{i=1}^n \\lambda_i = \\mathrm{tr}(A),\\qquad \\prod_{i=1}^n \\lambda_i = \\det(A)",
            caption: "In plain English: eigenvalues always sum to the diagonal trace and multiply to the determinant.",
          },
        ],
      },
      {
        type: "section",
        title: "2. The Spectral Theorem & Positive Definite Matrices",
        blocks: [
          {
            type: "note",
            tone: "theorem",
            title: "Spectral Theorem for Real Symmetric Matrices",
            body: "Whenever $S = S^\\top$ (true for every covariance matrix, correlation matrix, and smooth Hessian), all eigenvalues of $S$ are real, and eigenvectors from distinct eigenvalues are orthogonal. Thus $S = Q\\Lambda Q^\\top$ where $Q^\\top Q = I$. Moreover, $S$ is **positive definite** ($x^\\top S x > 0$ for all $x \\ne 0$) if and only if every $\\lambda_i > 0$.",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Checking eigenvalues and steady state of a 2-state Markov chain",
            goal: "Find the stationary distribution $\\pi = [\\pi_A, \\pi_B]$ for transition matrix $P = \\begin{bmatrix}0.8 & 0.2\\\\0.4 & 0.6\\end{bmatrix}$ (row $i$ gives transition probabilities from state $i$).",
            given: "Row-stochastic matrix $P$ with $\\pi P = \\pi$ and $\\pi_A + \\pi_B = 1$.",
            method: "Equate $\\pi_A (0.8) + \\pi_B (0.4) = \\pi_A$ using $\\pi_B = 1 - \\pi_A$.",
            steps: [
              {
                title: "Write balance equation",
                body: "$0.8\\pi_A + 0.4(1 - \\pi_A) = \\pi_A \\implies 0.4\\pi_A + 0.4 = \\pi_A \\implies 0.6\\pi_A = 0.4$.",
              },
              {
                title: "Solve for stationary probabilities",
                body: "$\\pi_A = 0.4 / 0.6 = 2/3 \\approx 0.6667$, so $\\pi_B = 1/3 \\approx 0.3333$.",
              },
            ],
            answer: "Long-run distribution is $\\pi = [2/3, 1/3]$ (also check trace $= 0.8 + 0.6 = 1.4 = \\lambda_1 + \\lambda_2$, giving $\\lambda_1 = 1, \\lambda_2 = 0.4$).",
            check: "$[2/3, 1/3] P = [1.6/3 + 0.4/3,\\ 0.4/3 + 0.6/3] = [2/3, 1/3]$.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Runnable Python: Symmetric Spectral Check & Markov Power Iteration",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Verify trace/det rules and watch π P^k converge to stationary state",
            runnable: "python",
            code: `import numpy as np

S = np.array([[4.0, 2.0], [2.0, 3.0]])
evals, evecs = np.linalg.eigh(S)
print("Symmetric evals:", evals.round(4))
print("Sum evals == trace?", round(evals.sum(), 6) == np.trace(S))
print("Q.T @ Q (should be I):\\n", (evecs.T @ evecs).round(10))

P = np.array([[0.8, 0.2], [0.4, 0.6]])
pi = np.array([1.0, 0.0])  # start 100% in state A
for _ in range(25):
    pi = pi @ P
print("Steady-state pi after 25 steps:", pi.round(6), "(exact: [0.666667, 0.333333])")`,
            expected: "Steady-state pi after 25 steps: [0.666667 0.333333]",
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
              "Trace equals ∑ λᵢ and determinant equals ∏ λᵢ.",
              "Symmetric matrices satisfy S = QΛQᵀ with orthogonal eigenvectors; S ≻ 0 iff all λᵢ > 0.",
              "Markov stationary distributions satisfy πP = π and emerge naturally under repeated matrix multiplication.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "MIT 18.06 · Eigenvalues & Markov Matrices", url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "m102c2-trace-det",
        type: "number",
        level: "calculation",
        prompt: "A $2 \\times 2$ matrix has trace $9$ and determinant $14$. What is its LARGER eigenvalue?",
        answer: 7,
        tolerance: 1e-6,
        explanation: "λ₁ + λ₂ = 9 and λ₁λ₂ = 14 gives eigenvalues 7 and 2; the larger is 7.",
        hint: "Solve λ₁ + λ₂ = 9 and λ₁λ₂ = 14.",
      },
      {
        id: "m102c2-spd-eval",
        type: "boolean",
        level: "concept",
        prompt: "A symmetric $3 \\times 3$ matrix with eigenvalues $4, 2, -0.1$ is positive definite.",
        answer: false,
        explanation: "Positive definite requires ALL eigenvalues strictly > 0; −0.1 creates a downward direction.",
        hint: "Check the sign of every eigenvalue.",
      },
      {
        id: "m102c2-prog-markov",
        type: "program",
        level: "application",
        prompt: "Write `markov_a(probs, cfg)` where `probs = [p_aa, p_ba]` (stay in A vs. move B→A) and `cfg = [steps]`, starting at `pi_a = 1.0` (`pi_b = 0.0`) and returning `pi_a` after `steps` iterations.",
        starter: `def markov_a(probs, cfg):
    p_aa, p_ba = probs
    steps = int(cfg[0])
    pi_a = 1.0
    for _ in range(steps):
        pi_b = 1.0 - pi_a
        pi_a = pi_a * p_aa + pi_b * p_ba
    return pi_a`,
        functionName: "markov_a",
        cases: [
          { args: [[0.8, 0.4], [30]], expected: 0.6666666666666666 },
          { args: [[0.5, 0.5], [1]], expected: 0.5 },
        ],
        tolerance: 1e-5,
        explanation: "Each step updates pi_a' = pi_a * p_aa + (1 - pi_a) * p_ba until converging to p_ba / (1 - p_aa + p_ba).",
        hint: "Compute pi_b = 1.0 - pi_a and update pi_a = pi_a * p_aa + pi_b * p_ba.",
      },
      {
        id: "m102c2-spec-orth",
        type: "single",
        level: "analysis",
        prompt: "Why are covariance matrices $X_c^\\top X_c / (n-1)$ guaranteed to have real eigenvalues and perpendicular principal axes?",
        options: [
          { id: "sym", label: "Because covariance matrices are always real symmetric (S = Sᵀ), invoking the Spectral Theorem" },
          { id: "tri", label: "Because covariance matrices are upper-triangular" },
          { id: "rank1", label: "Because every covariance matrix has rank 1" },
        ],
        answer: "sym",
        explanation: "Symmetry (XᵀX)ᵀ = XᵀX guarantees real eigenvalues and orthogonal eigenvectors via the Spectral Theorem.",
        hint: "Check the transpose of XᵀX.",
      },
    ],
  },

  // ── 21. STAT 101 Chapter 2 ──────────────────────────────────────────────────
  {
    id: "stat101-ch2",
    courseId: "stat101",
    number: 2,
    title: "联合分布、协方差陷阱（零相关≠独立）、多元正态与 MGF",
    english: "Joint Distributions, Zero Covariance ≠ Independence, MVN & MGFs",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "STAT 101 Chapter 1 expectation, variance, and conditional expectation",
    ],
    learningObjectives: [
      "Obtain marginal and conditional distributions from joint tables/densities",
      "Prove why Cov(X, Y) = 0 does not imply independence using an explicit counterexample",
      "Interpret Multivariate Normal covariance matrices and Moment Generating Functions",
    ],
    chineseGuide: {
      why: "中学统计通常一次只看一个变量，但真实数据和 AI 特征都是几十上百维同时联合出现的。大学概率期中考几乎必考：给你一个联合分布求边缘和条件分布、证明零相关不一定独立（$Y = X^2$ 反例），以及用协方差矩阵描述多元正态椭圆。",
      keyTakeaways: [
        "独立必然推出协方差为 0（$\\mathrm{Cov}(X,Y)=0$），但反过来不成立！对称反例 $X \\sim \\mathcal{N}(0,1),\\ Y = X^2$ 强相关却线性不相关。",
        "只有当 $(X, Y)$ **联合服从多元正态分布**时，零协方差才等价于统计独立。",
        "矩母函数 $M_X(t) = E[e^{tX}]$ 把独立随机变量相加的分布卷积变成简单的函数相乘：$M_{X+Y}(t) = M_X(t)M_Y(t)$。",
      ],
      terms: [
        ["Marginal Distribution", "边缘分布", "通过对另一个变量求和或积分消除后，单个变量自身的分布。"],
        ["Uncorrelated vs. Independent", "不相关 vs. 独立", "不相关只说明没有线性关系（Cov=0）；独立则意味着没有任何线性或非线性依赖。"],
        ["Moment Generating Function", "矩母函数 M_X(t)", "E[e^{tX}]，在 t=0 求 k 阶导得 E[Xᵏ]，独立求和时直接相乘。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Joint, Marginal & Conditional Distributions",
        blocks: [
          {
            type: "paragraph",
            body: "Given joint probabilities $p_{X,Y}(x, y)$, we recover the **marginal** distribution of $X$ by summing out $Y$: $p_X(x) = \\sum_y p_{X,Y}(x, y)$. The **conditional** slice given $X = x$ renormalizes that row: $p_{Y\\mid X}(y\\mid x) = p_{X,Y}(x, y) / p_X(x)$.",
          },
          {
            type: "math",
            latex: "\\mathrm{Cov}(X, Y) = E[XY] - E[X]E[Y],\\qquad \\mathrm{Var}(X + Y) = \\mathrm{Var}(X) + \\mathrm{Var}(Y) + 2\\,\\mathrm{Cov}(X, Y)",
            caption: "In plain English: variances only add simply when X and Y are uncorrelated (Cov = 0); positive covariance widens the sum's spread.",
          },
        ],
      },
      {
        type: "section",
        title: "2. The Classic Counterexample: Cov(X, Y) = 0 Yet Dependent",
        blocks: [
          {
            type: "note",
            tone: "mistake",
            title: "Correlation only detects LINEAR association",
            body: "Let $X$ take values $\\{-1, 0, 1\\}$ with equal probability $1/3$, and define $Y = X^2$. Clearly $Y$ is 100% determined by $X$ (maximally dependent!). Yet $E[X] = 0$ and $E[XY] = E[X^3] = \\frac{1}{3}((-1)+0+1) = 0$, so $\\mathrm{Cov}(X, Y) = 0$! Exception: if $(X, Y)$ is **jointly Multivariate Normal**, $\\mathrm{Cov}(X, Y) = 0$ DOES guarantee independence.",
          },
          {
            type: "math",
            latex: "X \\sim \\mathcal{N}(\\mu, \\Sigma),\\qquad M_{X+Y}(t) = M_X(t)\\,M_Y(t) \\text{ (when } X \\perp Y\\text{)}",
            caption: "In plain English: Σ encodes variances on the diagonal and pairwise linear couplings off-diagonal; for independent variables, MGFs multiply on sums.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Runnable Python: Zero Covariance on Y = X² & Bivariate Normal",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Verify zero sample correlation for Y = X² and simulate bivariate Normal covariance",
            runnable: "python",
            code: `import numpy as np

rng = np.random.default_rng(10)
x = rng.normal(0, 1, 5000)
y = x ** 2  # completely dependent on x!
print("Corr(X, X^2):", round(float(np.corrcoef(x, y)[0, 1]), 4), "(near 0 despite exact relation!)")

cov = np.array([[1.0, 0.8], [0.8, 1.0]])
samples = rng.multivariate_normal([0.0, 0.0], cov, size=4000)
print("Sample covariance of MVN:\\n", np.cov(samples, rowvar=False).round(3))`,
            expected: "Corr(X, X^2): ~0.0 despite Y = X^2",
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
              "Marginalize joint tables by summing out unwanted variables; condition by normalizing along a slice.",
              "Independence implies Cov = 0, but Cov = 0 does NOT imply independence unless variables are jointly Normal.",
              "MGFs convert sums of independent random variables into products of generating functions.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Harvard Stat 110 · Joint Distributions & MGFs", url: "https://projects.iq.harvard.edu/stat110/home" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "s101c2-var-sum",
        type: "number",
        level: "calculation",
        prompt: "If $\\mathrm{Var}(X) = 9$, $\\mathrm{Var}(Y) = 16$, and $\\mathrm{Cov}(X, Y) = -3$, what is $\\mathrm{Var}(X + Y)$?",
        answer: 19,
        tolerance: 0,
        explanation: "Var(X + Y) = 9 + 16 + 2(−3) = 25 − 6 = 19.",
        hint: "Use Var(X) + Var(Y) + 2·Cov(X, Y).",
      },
      {
        id: "s101c2-cov-indep",
        type: "boolean",
        level: "concept",
        prompt: "If two random variables satisfy $\\mathrm{Cov}(X, Y) = 0$, they are guaranteed to be statistically independent.",
        answer: false,
        explanation: "Counterexample: symmetric X around 0 with Y = X² gives Cov(X, Y) = 0 even though Y is a deterministic function of X.",
        hint: "Consider X symmetric around 0 and Y = X².",
      },
      {
        id: "s101c2-mvn-zero",
        type: "boolean",
        level: "analysis",
        prompt: "If $(X, Y)$ is **jointly Multivariate Normal** with off-diagonal covariance $\\Sigma_{12} = 0$, then $X$ and $Y$ are independent.",
        answer: true,
        explanation: "When Σ is diagonal, the bivariate Normal joint density factors into f(x)·f(y), proving independence.",
        hint: "Does the Multivariate Normal density factor when Σ₁₂ = 0?",
      },
      {
        id: "s101c2-mgf-sum",
        type: "single",
        level: "application",
        prompt: "If $X$ and $Y$ are independent with MGFs $M_X(t)$ and $M_Y(t)$, what is the MGF of $S = X + Y$?",
        options: [
          { id: "m-add", label: "M_X(t) + M_Y(t)" },
          { id: "m-mul", label: "M_X(t) · M_Y(t)" },
          { id: "m-comp", label: "M_X(M_Y(t))" },
        ],
        answer: "m-mul",
        explanation: "E[e^{t(X+Y)}] = E[e^{tX} e^{tY}] = E[e^{tX}] E[e^{tY}] by independence.",
        hint: "Use e^{t(X+Y)} = e^{tX} · e^{tY} and independence.",
      },
    ],
  },

  // ── 22. CS 201 Chapter 2 ───────────────────────────────────────────────────
  {
    id: "cs201-ch2",
    courseId: "cs201",
    number: 2,
    title: "动态规划（0/1 背包）与最短路径（BFS vs. Dijkstra）",
    english: "Dynamic Programming (0/1 Knapsack) & Shortest Paths (BFS vs. Dijkstra)",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "CS 201 Chapter 1 loop invariants and recursion",
    ],
    learningObjectives: [
      "Design dynamic programming solutions using State, Recurrence, and Base Case",
      "Contrast BFS for unweighted graphs with Dijkstra's priority queue for non-negative weights",
      "Explain why negative edge weights break Dijkstra's greedy finalization invariant",
    ],
    chineseGuide: {
      why: "动态规划（DP）和图最短路是大学算法期末考和科技公司实习笔试最拉开分差的两大核心。很多人背不住 DP 状态转移，其实只要死盯三步：1）定义 `dp[...]` 到底代表什么；2）考虑最后一个元素\"选或不选\"；3）定好初始值。",
      keyTakeaways: [
        "0/1 背包每个物品最多用一次，滚动一维数组 `dp[w]` 必须**倒序**遍历容量（从 `W` 往下到 `w_i`），避免同一件物品在同一轮被重复装多次。",
        "无权图最短路用 BFS（普通队列 `deque`，`O(V+E)`）；边权非负的加权图用 Dijkstra（最小堆 `heapq`，`O((V+E) log V)`）。",
        "Dijkstra 的贪心前提是：当前从堆里弹出的最小距离节点，以后不可能再通过别的路径变得更短——一旦出现负权边这个前提就崩了，必须改用 Bellman-Ford。",
      ],
      terms: [
        ["Optimal Substructure", "最优子结构", "全局最优解包含子问题的最优解，是动态规划和贪心法成立的基础。"],
        ["0/1 Knapsack", "0/1 背包", "每件物品只有选（1）或不选（0）两种状态，在总承重 W 内最大化总价值。"],
        ["Dijkstra's Algorithm", "迪杰斯特拉最短路", "借助最小堆每次扩展当前距起点最近节点，要求所有边权 ≥ 0。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. The Three-Part Dynamic Programming Blueprint",
        blocks: [
          {
            type: "paragraph",
            body: "Dynamic programming eliminates exponential redundant recursion whenever a problem has **overlapping subproblems** and **optimal substructure**. Write down three lines before coding: (1) exact meaning of `dp[...]`; (2) recurrence transitioning from smaller subproblems; (3) base cases.",
          },
          {
            type: "math",
            latex: "dp[i][c] = \\max\\bigl(dp[i-1][c],\\ v_i + dp[i-1][c - w_i]\\bigr)\\quad (c \\ge w_i)",
            caption: "In plain English: for item i with weight w_i and value v_i, either skip item i or take it and add v_i to the best value achievable with remaining capacity c − w_i.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Shortest Paths: BFS vs. Dijkstra vs. Bellman–Ford",
        blocks: [
          {
            type: "table",
            title: "Choosing the Right Shortest-Path Algorithm",
            columns: ["Algorithm", "Allowed Edge Weights", "Data Structure", "Time Complexity"],
            rows: [
              ["BFS", "All edges equal weight (1)", "FIFO `collections.deque`", "O(V + E)"],
              ["Dijkstra", "Non-negative weights (w ≥ 0)", "Min-heap (`heapq`)", "O((V + E) log V)"],
              ["Bellman–Ford", "Negative weights allowed (detects negative cycles)", "Edge relaxation × (V−1)", "O(V · E)"],
            ],
          },
          {
            type: "note",
            tone: "mistake",
            title: "Why Negative Edges Break Dijkstra",
            body: "Dijkstra pops node $u$ with minimum tentative distance and assumes $d[u]$ is final forever—because any alternative detour passes through some unpopped node $v$ with $d[v] \\ge d[u]$, and adding non-negative edges can never shrink $d[v]$ below $d[u]$. With a negative edge (like $-10$), a longer-looking detour can drop below $d[u]$ AFTER $u$ was already finalized!",
          },
        ],
      },
      {
        type: "section",
        title: "3. Runnable Python: 0/1 Knapsack & Dijkstra in ~25 Lines",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Run 1D-rolled 0/1 Knapsack and heapq Dijkstra shortest path",
            runnable: "python",
            code: `import heapq

def knapsack_01(weights, values, cap):
    dp = [0] * (cap + 1)
    for w, v in zip(weights, values):
        for c in range(cap, w - 1, -1):  # reverse prevents reusing the same item!
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[cap]

print("Knapsack max value (cap=5):", knapsack_01([2, 3, 4], [4, 5, 7], 5))

graph = {0: [(1, 4), (2, 1)], 2: [(1, 2), (3, 5)], 1: [(3, 1)], 3: []}
dist = {0: 0}
pq = [(0, 0)]
while pq:
    d, u = heapq.heappop(pq)
    if d > dist.get(u, float("inf")):
        continue
    for v, w in graph[u]:
        if d + w < dist.get(v, float("inf")):
            dist[v] = d + w
            heapq.heappush(pq, (dist[v], v))

print("Dijkstra shortest distances from 0:", dist)`,
            expected: "Knapsack max value (cap=5): 9 | Dijkstra to 3: 4",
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
              "Always define state, transition recurrence, and base case before coding DP.",
              "In 1D 0/1 Knapsack, loop capacity backward so each item is counted at most once.",
              "Use BFS for unweighted graphs, Dijkstra for non-negative weights, and Bellman–Ford when negative edges exist.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "MIT 6.006 · Shortest Paths & Dynamic Programming", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "cs201c2-neg-dijk",
        type: "boolean",
        level: "concept",
        prompt: "Dijkstra's algorithm is guaranteed to find the exact shortest paths in any graph that contains negative edge weights (as long as there are no negative cycles).",
        answer: false,
        explanation: "Even a single negative edge without cycles can invalidate an already-popped node's greedy distance.",
        hint: "Does Dijkstra ever revisit a node once popped at minimum distance?",
      },
      {
        id: "cs201c2-knap-dir",
        type: "single",
        level: "analysis",
        prompt: "In 1D space-optimized 0/1 Knapsack (`dp[c] = max(dp[c], dp[c - w] + v)`), why MUST the capacity loop `c` run backward from `W` down to `w`?",
        options: [
          { id: "k-rev", label: "So `dp[c - w]` still holds the previous item's row rather than allowing the current item to be picked multiple times" },
          { id: "k-fast", label: "Backward loops execute faster in Python bytecode" },
          { id: "k-sort", label: "It sorts the items by weight automatically" },
        ],
        answer: "k-rev",
        explanation: "Looping forward overwrites dp[c - w] in the current round (solving unbounded knapsack instead of 0/1).",
        hint: "Think about which row of the 2D table dp[c - w] comes from during forward vs. backward updates.",
      },
      {
        id: "cs201c2-prog-knap",
        type: "program",
        level: "application",
        prompt: "Write `knapsack_max(weights, values, cfg)` where `cfg = [capacity]`, returning the maximum 0/1 knapsack value achievable without exceeding `capacity`.",
        starter: `def knapsack_max(weights, values, cfg):
    cap = int(cfg[0])
    dp = [0] * (cap + 1)
    for w, v in zip(weights, values):
        for c in range(cap, w - 1, -1):
            if dp[c - w] + v > dp[c]:
                dp[c] = dp[c - w] + v
    return dp[cap]`,
        functionName: "knapsack_max",
        cases: [
          { args: [[2, 3, 4], [4, 5, 7], [5]], expected: 9 },
          { args: [[1, 3, 4], [15, 20, 30], [4]], expected: 35 },
        ],
        tolerance: 0,
        explanation: "Reverse capacity iteration enforces at most one copy of each item.",
        hint: "Iterate c from cap down to w inclusive.",
      },
      {
        id: "cs201c2-bfs-vs-dijk",
        type: "number",
        level: "calculation",
        prompt: "In the runnable graph above, path `0 -> 1` costs 4, while `0 -> 2 -> 1` costs `1 + 2 = 3`, and `1 -> 3` costs `1`. What is the shortest distance from `0` to `3`?",
        answer: 4,
        tolerance: 0,
        explanation: "0 → 2 (1) → 1 (1+2=3) → 3 (3+1=4) beats 0 → 1 → 3 (5).",
        hint: "Add edge weights along 0 → 2 → 1 → 3.",
      },
    ],
  },

  // ── 23. TOOL 101 Chapter 2 (Excel Dynamic Arrays & Python Handoff) ─────────
  {
    id: "tool101-ch2",
    courseId: "tool101",
    number: 2,
    title: "Excel 动态数组（FILTER/UNIQUE）、LINEST 回归与 Python 数据交接",
    english: "Excel Dynamic Arrays (FILTER/UNIQUE), LINEST & Python Handoff",
    estimatedMinutes: 40,
    qualityState: "draft",
    prerequisites: [
      "TOOL 101 Chapter 1 cell references, XLOOKUP, and Pivot tables",
    ],
    learningObjectives: [
      "Use modern Excel dynamic array functions (FILTER, UNIQUE, SORT) without manual drag-copying",
      "Compute linear regression slope/R² in spreadsheets (SLOPE, INTERCEPT, RSQ, LINEST) and cross-check with Python",
      "Export clean, machine-readable CSV workbooks (ISO dates, flat headers, no currency/comma text traps)",
    ],
    chineseGuide: {
      why: "新版 Excel（365）与 Google Sheets 最省力的升级是**动态数组**（写一条公式自动溢出整张表）和内置回归统计函数；而做大学项目时，怎么把整理好的表格干净地交接给 Python / Pandas，不因为千分位逗号、合并单元格和本地日期格式报 `ValueError`，同样是高频痛点。",
      keyTakeaways: [
        "`FILTER(区域, (条件1)*(条件2))`、`UNIQUE` 和 `SORT` 只需在左上角单元格写一次公式，结果自动动态扩展，源数据新增行也无需重拖。",
        "Excel 里的 `SLOPE(known_y, known_x)`、`INTERCEPT` 和 `RSQ` 算出的就是普通最小二乘（OLS）直线参数，与 `np.polyfit` 完全一致。",
        "交接给 Python 前务必遵守三件套：1）日期统一 `YYYY-MM-DD`；2）数值去掉货币符号和千分位逗号；3）取消所有合并单元格。",
      ],
      terms: [
        ["Spill / Dynamic Array", "动态数组溢出", "单条公式返回多行多列并自动填充相邻空白格；引用溢出区域可用 #（如 F2#）。"],
        ["LINEST / SLOPE", "电子表格线性回归", "直接在单元格内输出 OLS 斜率、截距、标准误与 R² 的统计函数。"],
        ["ISO 8601 Date", "国际标准日期格式", "固定写 YYYY-MM-DD（如 2026-12-15），避免美式 MM/DD 与英式 DD/MM 解析错乱。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Dynamic Arrays Replace Fragile Drag-and-Fill Tables",
        blocks: [
          {
            type: "paragraph",
            body: "Modern Excel (`=FILTER`, `=UNIQUE`, `=SORT`) lets one formula return an entire filtered or deduplicated table that grows automatically as new rows arrive. To combine two AND conditions inside `FILTER`, multiply boolean arrays: `=FILTER(A2:C50, (B2:B50=\"MY\")*(C2:C50>=100))`.",
          },
          {
            type: "note",
            tone: "mistake",
            title: "Why #SPILL! Happens & Why Merged Cells Break Pandas",
            body: "If any cell below/right of a dynamic array formula already contains stray spaces or notes, Excel stops with `#SPILL!`. Meanwhile, exporting merged headers or formatted strings like `\"$1,250.00\"` forces `pd.read_csv()` to treat the numeric column as plain text (`object`) until you strip symbols manually.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Spreadsheet Regression Parity & Clean Python Handoff",
        blocks: [
          {
            type: "table",
            title: "Excel Statistics & Dynamic Arrays vs. Python/Pandas",
            columns: ["Goal", "Excel Formula", "Pandas / NumPy Equivalent"],
            rows: [
              ["Distinct category list", "`=SORT(UNIQUE(A2:A100))`", "`sorted(df['cat'].dropna().unique())`"],
              ["Filter rows by conditions", "`=FILTER(A2:C100, (B2:B100=\"AI\")*(C2:C100>=80))`", "`df[(df['track']=='AI') & (df['score']>=80)]`"],
              ["Simple OLS slope & R²", "`=SLOPE(y_range, x_range)` / `=RSQ(y_range, x_range)`", "`np.polyfit(x, y, 1)` / `np.corrcoef(x, y)[0,1]**2`"],
              ["Two-sample t-test p-value", "`=T.TEST(groupA, groupB, 2, 3)` (Welch)", "`scipy.stats.ttest_ind(a, b, equal_var=False)`"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "3. Runnable Python: Verify Excel Regression Parity & Currency Cleanup",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Verify Excel SLOPE/INTERCEPT/RSQ parity and clean currency strings",
            runnable: "python",
            code: `import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0, 5.0])
y = np.array([2.1, 3.9, 6.2, 7.8, 10.1])

# Exact equivalents of =SLOPE(y, x), =INTERCEPT(y, x), and =RSQ(y, x)
slope, intercept = np.polyfit(x, y, 1)
rsq = float(np.corrcoef(x, y)[0, 1] ** 2)

raw_prices = ["$1,250.50", "800.00", " $49.50 "]
cleaned = [float(s.strip().replace("$", "").replace(",", "")) for s in raw_prices]

print("SLOPE:", round(float(slope), 4), "| INTERCEPT:", round(float(intercept), 4), "| RSQ:", round(rsq, 4))
print("Cleaned numeric sum:", sum(cleaned))`,
            expected: "SLOPE: 1.99 | INTERCEPT: 0.05 | RSQ: 0.9985",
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
              "Use `UNIQUE`, `SORT`, and `FILTER` (multiplying conditions for AND, adding for OR) to build auto-updating views.",
              "Cross-check quick Excel `SLOPE` / `RSQ` / `T.TEST` numbers directly against NumPy/SciPy.",
              "Always store raw tables with ISO dates (`YYYY-MM-DD`), clean numbers, and zero merged cells before CSV handoff.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Microsoft · Dynamic Array Formulas & Spill Behavior", url: "https://support.microsoft.com/en-us/office/dynamic-array-formulas-and-spilled-array-behavior-205c6b06-03ba-4151-89a1-87a7eb36e531" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "t101c2-filter-and",
        type: "single",
        level: "application",
        prompt: "Inside Excel's `=FILTER(A2:C50, ...)`, how do you combine TWO conditions with logical **AND** (e.g., Region = `\"MY\"` AND Score `>= 80`)?",
        options: [
          { id: "f-mul", label: "`(B2:B50=\"MY\")*(C2:C50>=80)` (multiply boolean arrays)" },
          { id: "f-add", label: "`(B2:B50=\"MY\")+(C2:C50>=80)` (add boolean arrays)" },
          { id: "f-and", label: "`AND(B2:B50=\"MY\", C2:C50>=80)` (collapses entire array to 1 scalar)" },
        ],
        answer: "f-mul",
        explanation: "Excel's `AND()` reduces the whole column to one single TRUE/FALSE, breaking FILTER; multiplying elementwise yields 1 only where both hold.",
        hint: "Multiplying 1*1=1 acts like AND per row, whereas adding acts like OR.",
      },
      {
        id: "t101c2-spill",
        type: "boolean",
        level: "concept",
        prompt: "Excel displays a `#SPILL!` error when a dynamic array formula like `=UNIQUE(A2:A20)` encounters existing text or spaces blocking its output cells.",
        answer: true,
        explanation: "Clearing all occupied cells inside the spill range resolves `#SPILL!` immediately.",
        hint: "What prevents a spilled array from expanding into neighboring cells?",
      },
      {
        id: "t101c2-prog-slope",
        type: "program",
        level: "application",
        prompt: "Write `ols_slope(xs, ys)` computing the exact Excel `=SLOPE(ys, xs)` value: $\\frac{\\sum (x_i - \\bar x)(y_i - \\bar y)}{\\sum (x_i - \\bar x)^2}$.",
        starter: `def ols_slope(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    num = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    den = sum((x - mx) ** 2 for x in xs)
    return num / den`,
        functionName: "ols_slope",
        cases: [
          { args: [[1, 2, 3], [2, 4, 6]], expected: 2.0 },
          { args: [[1, 2, 3, 4], [10, 8, 6, 4]], expected: -2.0 },
        ],
        tolerance: 1e-6,
        explanation: "Simple linear regression slope equals Cov(x,y) / Var(x).",
        hint: "Compute sample means mx, my and divide sum((x-mx)*(y-my)) by sum((x-mx)**2).",
      },
      {
        id: "t101c2-iso-open",
        type: "open",
        level: "transfer",
        prompt: "A collaborator sends an Excel export with dates written like `04/05/2026` and prices formatted as `\"$1,200\"`. Explain two risks when loading this CSV into Pandas and how to fix them at the source.",
        explanation: "Compare your audit against the checkpoints below.",
        hint: "Think about US vs. UK date ambiguity (April 5 vs. May 4) and numeric string parsing.",
        checkpoints: [
          "Identifies 04/05/2026 ambiguity (MM/DD vs. DD/MM) and recommends formatting as ISO 8601 `YYYY-MM-DD`.",
          "Notes `$` and commas turn prices into text strings rather than floats, recommending unformatted numeric cells before export.",
        ],
      },
    ],
  },

  // ── 24. SE 201 Chapter 2 ───────────────────────────────────────────────────
  {
    id: "se201-ch2",
    courseId: "se201",
    number: 2,
    title: "模型打包与部署：API 契约校验、Docker 容器化与 CI 流水线",
    english: "Serving ML Models: API Schema Contracts, Docker & CI Pipelines",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "SE 201 Chapter 1 pure functions, pytest, and Git workflows",
      "TOOL 102 HTTP status codes and environment variables",
    ],
    learningObjectives: [
      "Design defensive REST inference contracts with strict input schema validation (HTTP 422 on bad data)",
      "Order Dockerfile layers so dependency installs stay cached during rapid code iteration",
      "Automate typecheck, lint, and pytest gates in GitHub Actions CI before merging",
    ],
    chineseGuide: {
      why: "在大学 Capstone 项目或实习中，光把模型准确率写在 PPT 里远远不够，通常还要把它打包成一个谁都能通过 HTTP 请求调用、并在云端/容器里稳定运行的服务。这一章讲清接口契约校验、Dockerfile 缓存分层和自动化 CI 门禁。",
      keyTakeaways: [
        "永远不要相信前端或外部传来的 JSON！在预测前先校验类型、必需字段、长度和有限数值范围（拒绝 `NaN`/`Infinity`），不合法直接返回 HTTP 422。",
        "写 `Dockerfile` 先 `COPY requirements.txt` 再 `pip install`，最后才 `COPY src/`，这样每次改业务代码都能复用依赖层缓存，构建只要几秒。",
        "在 GitHub Actions 配置 `typecheck + lint + pytest` 自动检查，任何破坏既有测试的 PR 都禁止合并进 `main`。",
      ],
      terms: [
        ["Schema Validation", "输入契约校验", "在推理前用 Zod/Pydantic 校验字段类型、范围与缺失值，防止模型吞下 NaN 报错或给出荒谬预测。"],
        ["Docker Layer Caching", "镜像分层缓存", "按变动频率从低到高排列指令（基础镜像 → 依赖安装 → 应用代码），极大加快构建速度。"],
        ["CI Gate", "持续集成门禁", "每次 push / PR 自动触发全套静态检查和单元测试，确保主分支随时可构建部署。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Defensive Inference Contracts (Fail Fast with 422)",
        blocks: [
          {
            type: "paragraph",
            body: "When an ML model leaves Jupyter behind an API (`POST /predict`), callers eventually send missing fields, negative ages, or `NaN`/`Infinity`. Without explicit validation at the boundary, `NaN` silently propagates into predictions or crashes your server with an opaque HTTP 500.",
          },
          {
            type: "note",
            tone: "definition",
            title: "4xx Client Error vs. 5xx Server Crash",
            body: "Return **HTTP 422 (Unprocessable Entity)** with a clear field message when caller input breaks schema bounds, reserving **HTTP 500** strictly for unexpected internal bugs. Never echo internal stack traces or secret tokens in error responses.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Layered Dockerfiles & Automated CI Gates",
        blocks: [
          {
            type: "table",
            title: "Good vs. Wasteful Dockerfile Layer Order",
            columns: ["Step", "Slow (Breaks Cache Every Edit)", "Fast (Caches Dependencies)"],
            rows: [
              ["1", "`FROM python:3.12-slim`", "`FROM python:3.12-slim`"],
              ["2", "`COPY . .` (invalidates cache on any .py edit!)", "`COPY requirements.txt .`"],
              ["3", "`RUN pip install -r requirements.txt`", "`RUN pip install --no-cache-dir -r requirements.txt`"],
              ["4", "`CMD [\"uvicorn\", \"src.app:app\"]`", "`COPY src/ ./src/` → `CMD [...]`"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "3. Runnable Python: Inference Request Schema Validator",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Implement a strict inference input validator guarding against NaN and out-of-range inputs",
            runnable: "python",
            code: `import math

def predict_risk(features):
    if not isinstance(features, list) or len(features) != 2:
        return {"status": 422, "error": "Expected exactly 2 numeric features"}
    age, income = features
    if not all(isinstance(v, (int, float)) and math.isfinite(v) for v in (age, income)):
        return {"status": 422, "error": "Features must be finite numbers"}
    if not (0 <= age <= 120 and income >= 0):
        return {"status": 422, "error": "Feature value out of domain bounds"}
    score = 1.0 / (1.0 + math.exp(-(0.04 * age - 0.0002 * income)))
    return {"status": 200, "risk": round(score, 4)}

print("Valid  :", predict_risk([35, 4000]))
print("Bad NaN:", predict_risk([float("nan"), 4000]))
print("Neg age:", predict_risk([-5, 4000]))`,
            expected: "Bad NaN returns status 422; Valid returns status 200",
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
              "Validate type, finite values, and domain bounds at the API boundary before calling `.predict()`.",
              "Copy `requirements.txt` and install packages BEFORE copying source files in a `Dockerfile`.",
              "Gate merges on automated `typecheck + lint + pytest + build` CI checks.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "FastAPI Documentation · Request Body & Validation", url: "https://fastapi.tiangolo.com/tutorial/body/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "se201c2-docker-order",
        type: "single",
        level: "application",
        prompt: "In a `Dockerfile`, why should `COPY requirements.txt .` and `RUN pip install ...` come BEFORE `COPY src/ ./src/`?",
        options: [
          { id: "d-cache", label: "So changing a Python file in src/ reuses the cached dependency layer instead of re-installing all packages" },
          { id: "d-sec", label: "Docker refuses to build if src/ is copied first" },
          { id: "d-size", label: "It automatically deletes unused Python libraries" },
        ],
        answer: "d-cache",
        explanation: "Docker invalidates layer caches starting at the first changed instruction; copying dependencies first keeps pip install cached across code edits.",
        hint: "Think about which files change on every commit vs. once a month.",
      },
      {
        id: "se201c2-err-leak",
        type: "boolean",
        level: "concept",
        prompt: "When an inference API fails due to invalid caller JSON, returning the full server traceback and environment variables in the HTTP 500 body is good debugging practice for production.",
        answer: false,
        explanation: "Leaking stack traces or environment variables exposes secrets and internal architecture; return safe HTTP 422 validation messages instead.",
        hint: "Consider security and 4xx vs. 5xx status semantics.",
      },
      {
        id: "se201c2-prog-guard",
        type: "program",
        level: "application",
        prompt: "Write `count_valid(values, bounds)` where `bounds = [low, high]`, returning how many elements in `values` are finite (`math.isfinite(v)`) and lie within `[low, high]` inclusive.",
        starter: `import math

def count_valid(values, bounds):
    low, high = bounds
    return sum(1 for v in values if math.isfinite(v) and low <= v <= high)`,
        functionName: "count_valid",
        cases: [
          { args: [[-1, 0, 5, 10, 12], [0, 10]], expected: 3 },
          { args: [[1, 2, 3], [5, 10]], expected: 0 },
        ],
        tolerance: 0,
        explanation: "Input sanitization checks both finiteness and domain bounds before inference.",
        hint: "Count v where math.isfinite(v) and low <= v <= high.",
      },
      {
        id: "se201c2-ci-open",
        type: "open",
        level: "transfer",
        prompt: "Why should a team's CI pipeline run `typecheck`, `lint`, and `pytest` automatically on every Pull Request rather than relying on developers running them locally before pushing?",
        explanation: "Compare your answer against the checkpoints below.",
        hint: "Think about forgotten local runs and environment differences across laptops.",
        checkpoints: [
          "Prevents human forgetfulness and ensures every commit is checked in a clean, reproducible environment.",
          "Catches dependency drift ('works on my machine') and broken tests before merging into `main`.",
        ],
      },
    ],
  },
];
