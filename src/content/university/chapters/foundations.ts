import type { UniversityChapter } from "../schema";

export const foundationChapters: UniversityChapter[] = [
  // ── 1. MATH 101 Chapter 1 ────────────────────────────────────────────────────
  {
    id: "math101-ch1",
    courseId: "math101",
    number: 1,
    title: "多元微积分、链式法则与机器学习矩阵求导",
    english: "Multivariable Calculus, Chain Rule & Matrix Calculus for ML",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "UEC differentiation of polynomials, exponentials, and logarithms",
      "Basic matrix multiplication and transpose rules",
    ],
    learningObjectives: [
      "Compute gradients, Jacobians, and Hessians of multivariable functions",
      "Apply the multivariable chain rule to computational graphs",
      "Derive the matrix gradient of squared error loss and verify gradients numerically in Python",
    ],
    chineseGuide: {
      why: "统考微积分只处理单变量 y=f(x)，但机器学习模型动辄有成千上万个参数 w=(w₁,…,wₚ)。这一章帮你把单变量导数平滑升级为梯度、Jacobian 矩阵、Hessian 矩阵与矩阵求导，并学会用数值差分验证自己的手推公式。",
      keyTakeaways: [
        "梯度 ∇f(w) 的方向永远指向函数值上升最快的方向，因此优化最小化损失时往 -∇f(w) 走。",
        "Jacobian 是向量值函数的一阶偏导矩阵；Hessian 是标量函数的二阶偏导对称矩阵，用来判断凸性与局部极小值。",
        "线性回归平方损失 L(w)=‖Xw−y‖₂² 的矩阵梯度是 2Xᵀ(Xw−y)，这个公式在大学 ML 和统计课会反复用到。",
        "手推任何梯度公式后，都可以用中心差分 (f(w+h)−f(w−h))/(2h) 在 Python 里交叉检验。",
      ],
      terms: [
        ["Gradient", "梯度", "由所有一阶偏导组成的向量，长度和输入参数向量一致。"],
        ["Jacobian Matrix", "雅可比矩阵", "多输入多输出函数的一阶偏导矩阵，行是输出维度，列是输入维度。"],
        ["Hessian Matrix", "海森矩阵", "标量函数的二阶偏导方阵；若半正定，说明函数局部呈碗状凸起。"],
        ["Finite Difference", "有限差分", "用微小步长 h 近似导数的数值方法，是检验反向传播代码是否写对的金标准。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Why Multivariable & Matrix Calculus Matters in DS & AI",
        blocks: [
          {
            type: "paragraph",
            body: "In UEC mathematics, derivatives measure how a single output changes when a single input $x$ nudges slightly. In Data Science and AI, however, a prediction model depends on a vector of parameters $w \\in \\mathbb{R}^p$—often dozens of regression weights or millions of neural network parameters.",
          },
          {
            type: "paragraph",
            body: "Training a model means adjusting all parameters together to reduce a scalar loss $L(w)$. Instead of taking one derivative at a time on scalar equations, university courses package all partial derivatives into gradients, Jacobians, and Hessians so that derivations stay compact and translate directly into vectorized NumPy or PyTorch code.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Intuition & Formal Definitions",
        blocks: [
          {
            type: "note",
            tone: "definition",
            title: "Gradient, Jacobian, and Hessian",
            body: "For a scalar function $f: \\mathbb{R}^p \\to \\mathbb{R}$, the gradient $\\nabla f(w) \\in \\mathbb{R}^p$ stacks each partial derivative $\\partial f / \\partial w_j$ into a column vector pointing in the direction of steepest ascent. For a vector-valued map $g: \\mathbb{R}^p \\to \\mathbb{R}^m$, the Jacobian $J_g \\in \\mathbb{R}^{m \\times p}$ collects $(J_g)_{ij} = \\partial g_i / \\partial w_j$. For twice-differentiable scalar $f$, the Hessian $H_f \\in \\mathbb{R}^{p \\times p}$ has entries $(H_f)_{ij} = \\partial^2 f / (\\partial w_i \\partial w_j)$.",
          },
          {
            type: "math",
            latex: "\\nabla f(w)=\\begin{bmatrix}\\frac{\\partial f}{\\partial w_1}\\\\\\vdots\\\\\\frac{\\partial f}{\\partial w_p}\\end{bmatrix},\\qquad (J_g)_{ij}=\\frac{\\partial g_i}{\\partial w_j},\\qquad (H_f)_{ij}=\\frac{\\partial^2 f}{\\partial w_i\\partial w_j}",
            caption: "In plain English: the gradient has the same shape as w, the Jacobian maps small input steps Δw to output steps Δg ≈ J Δw, and the Hessian measures curvature.",
          },
          {
            type: "note",
            tone: "theorem",
            title: "Second-Order Taylor Approximation",
            body: "Near a point $w_0$, any smooth scalar loss behaves locally like a quadratic bowl: $f(w_0 + \\delta) \\approx f(w_0) + \\nabla f(w_0)^\\top \\delta + \\frac{1}{2}\\delta^\\top H_f(w_0)\\delta$. When $\\nabla f(w_0) = 0$ and all eigenvalues of $H_f(w_0)$ are strictly positive, $w_0$ is a strict local minimum.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Step-by-Step Derivation: Gradient of Squared Error Loss",
        blocks: [
          {
            type: "sequence",
            kind: "derivation",
            title: "Deriving ∇_w ||Xw − y||₂² without index confusion",
            strategy: "Expand the squared Euclidean norm into matrix products, differentiate using product symmetry, and verify that the output shape matches w ∈ ℝᵖ.",
            steps: [
              {
                title: "Write the norm as a dot product",
                body: "Let the residual vector be $r = Xw - y$, where $X \\in \\mathbb{R}^{n \\times p}$, $w \\in \\mathbb{R}^p$, and $y \\in \\mathbb{R}^n$. The squared norm is $L(w) = r^\\top r$.",
                formula: "L(w)=(Xw-y)^\\top(Xw-y)=w^\\top X^\\top X w - 2y^\\top X w + y^\\top y",
              },
              {
                title: "Apply matrix derivative identities",
                body: "Use the two standard identities $\\nabla_w (a^\\top w) = a$ and $\\nabla_w (w^\\top A w) = (A + A^\\top)w$. Since $A = X^\\top X$ is symmetric ($A^\\top = A$), $(A + A^\\top)w = 2X^\\top X w$.",
                formula: "\\nabla_w L(w) = 2X^\\top X w - 2X^\\top y",
              },
              {
                title: "Factor out 2Xᵀ",
                body: "Group the common factor $2X^\\top$ on the left to obtain the compact gradient in terms of the residual $Xw - y$.",
                formula: "\\nabla_w L(w) = 2X^\\top(Xw-y)",
              },
            ],
            check: "Shape check: Xᵀ is (p × n) and (Xw − y) is (n × 1), so 2Xᵀ(Xw − y) is (p × 1), matching w.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Worked Examples",
        blocks: [
          {
            type: "example",
            kind: "math",
            level: "basic",
            title: "Gradient and Hessian of a 2-variable quadratic",
            goal: "Find the gradient, stationary point, and curvature of $f(w_1, w_2) = 3w_1^2 + 2w_1w_2 + w_2^2 - 8w_1 + 2$.",
            given: "Smooth quadratic function of two real variables $w_1, w_2$.",
            method: "Take first partial derivatives to build $\\nabla f$, solve $\\nabla f = 0$, then check the Hessian.",
            steps: [
              {
                title: "Compute first partial derivatives",
                body: "Differentiate with respect to $w_1$ treating $w_2$ as constant, then vice versa.",
                formula: "\\nabla f(w)=\\begin{bmatrix}6w_1+2w_2-8\\\\2w_1+2w_2\\end{bmatrix}",
              },
              {
                title: "Solve ∇f(w) = 0",
                body: "From the second row, $w_2 = -w_1$. Substitute into the first row: $6w_1 - 2w_1 = 8 \\implies w_1 = 2, w_2 = -2$.",
              },
              {
                title: "Check the Hessian",
                body: "Differentiate again: $H = \\begin{bmatrix}6 & 2\\\\2 & 2\\end{bmatrix}$. Its trace is $8 > 0$ and determinant is $6(2) - 4 = 8 > 0$, so both eigenvalues are positive.",
              },
            ],
            answer: "Stationary point is $(2, -2)$, which is a strict global minimum.",
            check: "Plug $(2,-2)$ back into $\\nabla f$: $[12-4-8, 4-4] = [0, 0]$.",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Multivariable chain rule on a composed loss",
            goal: "Given $z = w_1 x_1 + w_2 x_2$, $\\hat y = \\sigma(z) = \\frac{1}{1+e^{-z}}$, and $L = \\frac{1}{2}(\\hat y - y)^2$, find $\\partial L / \\partial w_1$.",
            given: "Inputs $(x_1, x_2) = (2, -1)$, weights $(w_1, w_2) = (0, 0)$, target $y = 1$.",
            method: "Multiply local derivatives along the chain $w_1 \\to z \\to \\hat y \\to L$, noting $\\sigma'(z) = \\sigma(z)(1-\\sigma(z))$.",
            steps: [
              {
                title: "Forward pass at (w₁, w₂) = (0, 0)",
                body: "Compute $z = 0(2) + 0(-1) = 0$, so $\\hat y = \\sigma(0) = 0.5$.",
              },
              {
                title: "Multiply derivatives backward",
                body: "Evaluate each local derivative: $\\partial L/\\partial \\hat y = \\hat y - y = -0.5$, $\\partial \\hat y/\\partial z = 0.5(1-0.5) = 0.25$, and $\\partial z/\\partial w_1 = x_1 = 2$.",
                formula: "\\frac{\\partial L}{\\partial w_1} = (\\hat y - y)\\cdot \\hat y(1-\\hat y)\\cdot x_1 = (-0.5)(0.25)(2) = -0.25",
              },
            ],
            answer: "$\\partial L / \\partial w_1 = -0.25$, so gradient descent increases $w_1$ slightly ($w_1 \\leftarrow w_1 - \\eta(-0.25)$) to push $\\hat y$ closer to $1$.",
            check: "Increasing $w_1$ increases $z$ since $x_1 = 2 > 0$, which moves $\\hat y$ toward $1$ and lowers the loss.",
          },
        ],
      },
      {
        type: "section",
        title: "5. Runnable Python: Gradient Verification with Finite Differences",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Check analytical matrix gradient 2Xᵀ(Xw − y) against central differences",
            runnable: "python",
            code: `import numpy as np

X = np.array([[1.0, 2.0], [1.0, -1.0], [2.0, 0.5]])
y = np.array([5.0, -1.0, 4.0])
w = np.array([0.8, -0.4])

def loss(weights):
    r = X @ weights - y
    return float(r @ r)

analytical_grad = 2.0 * X.T @ (X @ w - y)

eps = 1e-6
numerical_grad = np.zeros_like(w)
for j in range(len(w)):
    step = np.zeros_like(w)
    step[j] = eps
    numerical_grad[j] = (loss(w + step) - loss(w - step)) / (2 * eps)

print("Analytical:", analytical_grad.round(6))
print("Numerical :", numerical_grad.round(6))
print("Max diff  :", np.max(np.abs(analytical_grad - numerical_grad)))`,
            expected: "Max diff  : < 1e-8",
          },
        ],
      },
      {
        type: "section",
        title: "6. Common Mistakes & How to Catch Them",
        blocks: [
          {
            type: "note",
            tone: "mistake",
            title: "Forgetting matrix symmetry or transpose order",
            body: "Writing $\\nabla_w (w^\\top A w) = Aw$ instead of $(A + A^\\top)w$ drops a factor of 2 when $A$ is symmetric and gives the wrong vector entirely when $A$ is asymmetric. Always check the matrix dimensions of your answer first, then test on a tiny 3×2 array with finite differences.",
          },
        ],
      },
      {
        type: "section",
        title: "7. Summary & University Companion Resources",
        blocks: [
          {
            type: "summary",
            points: [
              "Gradients generalize scalar derivatives to directions in parameter space $\\mathbb{R}^p$.",
              "The multivariable chain rule multiplies local derivatives/Jacobians along computational paths.",
              "The squared loss gradient $\\nabla_w \\|Xw - y\\|_2^2 = 2X^\\top(Xw-y)$ immediately yields the Normal Equations when set to zero.",
              "Central finite differences catch analytical derivative and backpropagation bugs before they silently ruin training.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "MIT 18.02 · Multivariable Calculus", url: "https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/" },
              { title: "Mathematics for Machine Learning (Chapter 5: Vector Calculus)", url: "https://mml-book.github.io/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "m101-grad-quad",
        type: "vector",
        level: "calculation",
        prompt: "For $f(w_1, w_2) = 2w_1^2 + w_1 w_2 + 3w_2^2$, evaluate the gradient $\\nabla f(1, -1)$ as `[g1, g2]`.",
        answer: [3, -5],
        tolerance: 1e-6,
        explanation: "∂f/∂w₁ = 4w₁ + w₂ = 4(1) + (-1) = 3; ∂f/∂w₂ = w₁ + 6w₂ = 1 + 6(-1) = -5.",
        hint: "Compute ∂f/∂w₁ and ∂f/∂w₂ separately, then substitute w₁=1, w₂=-1.",
      },
      {
        id: "m101-chain-val",
        type: "number",
        level: "application",
        prompt: "Let $L(w) = (3w - 5)^2$. What is $L'(2)$?",
        answer: 6,
        tolerance: 1e-6,
        allowFraction: true,
        explanation: "By the chain rule, L'(w) = 2(3w - 5) · 3 = 6(3w - 5). At w = 2, L'(2) = 6(1) = 6.",
        hint: "Do not forget the inner derivative d(3w - 5)/dw = 3.",
      },
      {
        id: "m101-hessian-min",
        type: "single",
        level: "analysis",
        prompt: "At a point $w^*$ where $\\nabla f(w^*) = 0$, the Hessian is $H = \\begin{bmatrix}4 & 0\\\\0 & -2\\end{bmatrix}$. What kind of stationary point is $w^*$?",
        options: [
          { id: "opt-min", label: "Strict local minimum" },
          { id: "opt-saddle", label: "Saddle point (curves up along w₁, down along w₂)" },
          { id: "opt-max", label: "Strict local maximum" },
        ],
        answer: "opt-saddle",
        explanation: "Eigenvalues are +4 and -2 (mixed signs), so f increases along the first axis and decreases along the second.",
        hint: "Check the signs of the eigenvalues (the diagonal entries for a diagonal matrix).",
      },
      {
        id: "m101-prog-fd",
        type: "program",
        level: "application",
        prompt: "Write `central_diff(coeffs, point)` where `coeffs = [a, b]` and `point = [x]`, returning the central finite-difference approximation of the derivative of $f(t) = a t^2 + b t$ at `x` using step $h = 10^{-5}$.",
        starter: `def central_diff(coeffs, point):
    a, b = coeffs
    x = point[0]
    h = 1e-5
    # return (f(x + h) - f(x - h)) / (2 * h)
    return 0.0`,
        functionName: "central_diff",
        cases: [
          { args: [[2, 3], [4]], expected: 19 },
          { args: [[-1, 5], [2]], expected: 1 },
          { args: [[0.5, -2], [6]], expected: 4 },
        ],
        tolerance: 1e-4,
        explanation: "The exact derivative is 2ax + b; central difference matches it to O(h²).",
        hint: "Define f(t) = a * t * t + b * t and compute (f(x + h) - f(x - h)) / (2 * h).",
      },
      {
        id: "m101-open-shape",
        type: "open",
        level: "transfer",
        prompt: "Explain why gradient descent updates parameters using $-\\eta \\nabla L(w)$ instead of $+\\eta \\nabla L(w)$, and how you verify a custom gradient in code.",
        explanation: "Compare your reasoning against the checkpoints below.",
        hint: "Connect the gradient direction to steepest ascent and explain central differences.",
        checkpoints: [
          "States that ∇L(w) points in the direction of steepest ascent of L.",
          "Explains that moving in -∇L(w) locally decreases L for a sufficiently small learning rate η > 0.",
          "Describes checking analytical gradients against central finite differences (L(w+h)−L(w−h))/(2h) in code.",
        ],
      },
    ],
  },

  // ── 2. MATH 102 Chapter 1 ────────────────────────────────────────────────────
  {
    id: "math102-ch1",
    courseId: "math102",
    number: 1,
    title: "向量空间、正交投影、正规方程与 SVD 分解",
    english: "Vector Spaces, Orthogonal Projections, Normal Equations & SVD",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "UEC vectors (dot product) and basic 2×2 / 3×3 matrix operations",
    ],
    learningObjectives: [
      "Interpret Ax as a linear combination of the columns of A (Column Space)",
      "Derive the Normal Equations geometrically via orthogonal projection",
      "Explain why SVD exists for any rectangular matrix and enables low-rank approximation and PCA",
    ],
    chineseGuide: {
      why: "线性回归、主成分分析（PCA）、图像压缩和大模型低秩微调（LoRA）的本质全都在线性代数里。这一章打通\"列空间 → 正交投影 → 正规方程 → SVD 分解\"这根大学线性代数的脊梁。",
      keyTakeaways: [
        "把 Ax 看成对 A 的各列做线性组合，能帮你一眼看懂为什么回归预测 ŷ=Xβ 一定落在 X 的列空间里。",
        "最小二乘的几何本质：y 在列空间上投影的垂足就是 ŷ，残差 y−ŷ 与 X 的每一列都垂直（Xᵀ(y−Xβ)=0）。",
        "方阵才一定有特征分解，但任何 m×n 矩阵都有奇异值分解 A=UΣVᵀ，且右奇异向量 V 就是 PCA 的主方向。",
      ],
      terms: [
        ["Column Space", "列空间 C(X)", "矩阵 X 各列的所有线性组合构成的子空间，代表模型能表达的全部预测值。"],
        ["Orthogonal Projection", "正交投影", "把高维空间中的向量垂直投射到子空间上，得到距离最近的点。"],
        ["Normal Equations", "正规方程", "XᵀXβ = Xᵀy，几何上是让残差正交于特征列，微积分上是让平方损失梯度为零。"],
        ["SVD", "奇异值分解", "A = UΣVᵀ，将任意矩阵拆成旋转、按奇异值缩放、再旋转三步。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Two Ways to Read Ax: Rows vs. Columns",
        blocks: [
          {
            type: "paragraph",
            body: "In secondary school, matrix multiplication $Xw$ is usually introduced row by row as dot products. In university linear algebra, the column view is even more revealing: $Xw$ is a linear combination of the columns of $X$ weighted by $w$.",
          },
          {
            type: "paragraph",
            body: "The set of all possible outputs $Xw$ as $w$ ranges over $\\mathbb{R}^p$ is called the **column space** $\\mathcal{C}(X)$. Whenever a dataset has more rows than columns ($n > p$), the target vector $y \\in \\mathbb{R}^n$ almost never lies inside the thin subspace $\\mathcal{C}(X)$, so $Xw = y$ has no exact solution.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Orthogonal Projection & Geometric Derivation of OLS",
        blocks: [
          {
            type: "note",
            tone: "definition",
            title: "Closest Point in a Subspace",
            body: "Since $y$ lies outside $\\mathcal{C}(X)$, the best approximation $\\hat y = X\\hat\\beta$ minimizing $\\|y - \\hat y\\|_2$ is the orthogonal projection of $y$ onto $\\mathcal{C}(X)$. The residual vector $r = y - X\\hat\\beta$ must be perpendicular to every column of $X$.",
          },
          {
            type: "sequence",
            kind: "proof",
            title: "Deriving the Normal Equations from Orthogonality",
            strategy: "Express perpendicularity to every column of X as Xᵀr = 0 and solve for β̂.",
            steps: [
              {
                title: "Set dot products with every column of X to zero",
                body: "Because column $j$ of $X$ is row $j$ of $X^\\top$, $r \\perp \\mathcal{C}(X)$ is written compactly as $X^\\top r = 0$.",
                formula: "X^\\top(y - X\\hat\\beta) = 0",
              },
              {
                title: "Rearrange to the Normal Equations",
                body: "Distribute $X^\\top$ and move $X^\\top X\\hat\\beta$ to the left-hand side. When $X$ has full column rank, $X^\\top X$ is invertible.",
                formula: "X^\\top X\\hat\\beta = X^\\top y \\implies \\hat\\beta = (X^\\top X)^{-1}X^\\top y",
              },
            ],
            check: "Notice this matches setting the calculus gradient 2Xᵀ(Xw − y) = 0 from MATH 101!",
          },
          {
            type: "math",
            latex: "P = X(X^\\top X)^{-1}X^\\top,\\qquad \\hat y = Py,\\qquad P^2 = P,\\qquad P^\\top = P",
            caption: "In plain English: P is the projection matrix onto C(X). Projecting twice does nothing new (P² = P).",
          },
        ],
      },
      {
        type: "section",
        title: "3. Singular Value Decomposition (SVD) & Low-Rank Approximation",
        blocks: [
          {
            type: "paragraph",
            body: "Eigendecomposition $A = Q\\Lambda Q^{-1}$ only works for square matrices, and even some square matrices fail to diagonalize. By contrast, **every** $m \\times n$ real matrix—like a tall data table or an image—has a Singular Value Decomposition.",
          },
          {
            type: "math",
            latex: "A = U\\Sigma V^\\top = \\sum_{i=1}^{r} \\sigma_i u_i v_i^\\top,\\qquad \\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge \\sigma_r > 0",
            caption: "In plain English: U and V have orthonormal columns (rotations), and Σ holds non-negative scaling factors (singular values) ranked from strongest to weakest.",
          },
          {
            type: "note",
            tone: "application",
            title: "Why SVD Powers PCA, Pseudoinverses, and LoRA",
            body: "Keeping only the top $k$ singular triplets $\\sum_{i=1}^k \\sigma_i u_i v_i^\\top$ produces the best possible rank-$k$ approximation to $A$ in Frobenius and spectral norm (Eckart–Young theorem). For centered data $X_c$, the right singular vectors $v_1, \\dots, v_k$ are exact principal component directions, and $\\sigma_i^2/(n-1)$ are the explained variances.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Worked Example",
        blocks: [
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Projecting y onto a single feature vector",
            goal: "Project $y = [3, 4, 0]^\\top$ onto the span of $x = [1, 1, 1]^\\top$ and verify the residual is orthogonal to $x$.",
            given: "Vectors $y, x \\in \\mathbb{R}^3$.",
            method: "Use $\\hat\\beta = (x^\\top x)^{-1} x^\\top y = \\frac{x \\cdot y}{x \\cdot x}$ and compute $r = y - \\hat\\beta x$.",
            steps: [
              {
                title: "Compute the projection scalar",
                body: "$x^\\top y = 3 + 4 + 0 = 7$, and $x^\\top x = 1 + 1 + 1 = 3$, so $\\hat\\beta = 7/3$.",
              },
              {
                title: "Form projection and residual",
                body: "$\\hat y = [7/3, 7/3, 7/3]^\\top$, and $r = y - \\hat y = [2/3, 5/3, -7/3]^\\top$.",
              },
            ],
            answer: "$\\hat y = [7/3, 7/3, 7/3]^\\top$ (notice $\\hat\\beta$ is simply the mean of $y$!).",
            check: "$x^\\top r = 1(2/3) + 1(5/3) + 1(-7/3) = 0$. Exact orthogonality.",
          },
        ],
      },
      {
        type: "section",
        title: "5. Runnable Python: Projection & Rank-1 SVD Approximation",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Verify Normal Equations orthogonality and SVD reconstruction in NumPy",
            runnable: "python",
            code: `import numpy as np

X = np.array([[1.0, 0.0], [1.0, 1.0], [1.0, 2.0], [1.0, 3.0]])
y = np.array([1.2, 2.8, 5.1, 7.0])

beta = np.linalg.solve(X.T @ X, X.T @ y)
residual = y - X @ beta
print("beta:", beta.round(4))
print("X.T @ residual (should be ~0):", (X.T @ residual).round(10))

U, S, Vt = np.linalg.svd(X, full_matrices=False)
rank1 = S[0] * np.outer(U[:, 0], Vt[0, :])
print("Singular values:", S.round(4))
print("Rank-1 relative error:", round(np.linalg.norm(X - rank1) / np.linalg.norm(X), 4))`,
            expected: "X.T @ residual (should be ~0): [0. 0.]",
          },
        ],
      },
      {
        type: "section",
        title: "6. Common Mistakes & Summary",
        blocks: [
          {
            type: "note",
            tone: "mistake",
            title: "Inverting XᵀX directly when columns are nearly collinear",
            body: "Forming $(X^\\top X)^{-1}$ squares the condition number of $X$, magnifying floating-point rounding errors. Production solvers (`np.linalg.lstsq`) use QR or SVD instead of inverting $X^\\top X$ explicitly.",
          },
          {
            type: "summary",
            points: [
              "Column space C(X) captures every linear prediction Xw the model can produce.",
              "OLS finds the orthogonal projection of y onto C(X), forcing Xᵀ(y − Xβ̂) = 0.",
              "SVD decomposes any matrix into orthogonal bases and singular values, powering PCA and low-rank approximations.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "MIT 18.06 · Gilbert Strang Linear Algebra", url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/" },
              { title: "3Blue1Brown · Essence of Linear Algebra", url: "https://www.3blue1brown.com/topics/linear-algebra" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "m102-proj-vec",
        type: "vector",
        level: "calculation",
        prompt: "Project $y = [2, 6]^\\top$ onto $x = [1, 1]^\\top$. Return the projected vector $\\hat y$ as `[y1, y2]`.",
        answer: [4, 4],
        tolerance: 1e-6,
        explanation: "xᵀy / xᵀx = (2+6)/(1+1) = 4, so ŷ = 4·[1, 1] = [4, 4].",
        hint: "Compute the scalar (x · y) / (x · x) and multiply by vector x.",
      },
      {
        id: "m102-proj-idem",
        type: "boolean",
        level: "concept",
        prompt: "If $P$ is an orthogonal projection matrix onto a subspace, then $P^2 = P$.",
        answer: true,
        explanation: "A vector already inside the subspace does not move when projected a second time.",
        hint: "Think geometrically: what happens if you project a shadow onto the floor twice?",
      },
      {
        id: "m102-svd-rank",
        type: "number",
        level: "application",
        prompt: "A $5 \\times 3$ matrix has singular values $\\sigma_1 = 4$, $\\sigma_2 = 3$, $\\sigma_3 = 0$. What is its rank?",
        answer: 2,
        tolerance: 0,
        explanation: "The rank of a matrix equals the number of strictly positive singular values.",
        hint: "Count how many singular values are greater than zero.",
      },
      {
        id: "m102-cond-choice",
        type: "single",
        level: "analysis",
        prompt: "Why does `np.linalg.lstsq(X, y)` use SVD/QR rather than literally computing `np.linalg.inv(X.T @ X) @ X.T @ y`?",
        options: [
          { id: "c1", label: "Explicitly forming XᵀX squares the condition number and loses numerical accuracy on collinear columns" },
          { id: "c2", label: "SVD works only on square matrices" },
          { id: "c3", label: "Normal equations give a different minimum than least squares" },
        ],
        answer: "c1",
        explanation: "QR and SVD solve least squares directly without squaring X's condition number.",
        hint: "Compare numerical stability when two feature columns are nearly proportional.",
      },
    ],
  },

  // ── 3. STAT 101 Chapter 1 ────────────────────────────────────────────────────
  {
    id: "stat101-ch1",
    courseId: "stat101",
    number: 1,
    title: "随机变量、条件期望、全方差公式与中心极限定理",
    english: "Random Variables, Conditional Expectation, Total Variance & CLT",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "UEC counting, basic probability rules, and single-variable integration",
    ],
    learningObjectives: [
      "Compute and interpret conditional expectation E[Y | X] as a random variable",
      "Apply the Law of Total Expectation and Law of Total Variance (EVVE)",
      "Distinguish the Law of Large Numbers from the Central Limit Theorem",
    ],
    chineseGuide: {
      why: "中学概率大多只停在单个事件的 P(A|B)。大学概率论会把视角抬高到\"随机变量和它的分布律\"——尤其是条件期望 E[Y|X]（它其实就是理论最优预测器！）和全方差公式，这是统计推断与机器学习偏差-方差分解的共同根基。",
      keyTakeaways: [
        "给定 X 时，最小化均方误差 E[(Y − g(X))²] 的最优预测函数正是条件期望 g(X) = E[Y | X]。",
        "全期望公式 E[Y] = E[E[Y|X]] 把复杂求平均拆成\"先按组求平均，再对组求平均\"。",
        "全方差公式 Var(Y) = E[Var(Y|X)] + Var(E[Y|X]) 把总波动拆成组内波动和组间波动。",
        "大数定律保证样本均值收敛到总体均值；中心极限定理（CLT）给出标准化后的正态分布极限。",
      ],
      terms: [
        ["Conditional Expectation", "条件期望 E[Y | X]", "给定 X 后 Y 的期望；作为 X 的函数，它本身也是随机变量。"],
        ["Law of Total Variance", "全方差公式", "Var(Y) = E[Var(Y|X)] + Var(E[Y|X])，常被称为 Eve's Law。"],
        ["LLN", "大数定律", "独立同分布样本均值随着 n 增大趋近总体均值 μ。"],
        ["CLT", "中心极限定理", "不管原总体什么形状（只要方差有限），√n(X̄−μ)/σ 趋近标准正态分布。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Conditional Expectation as a Random Variable & Optimal Predictor",
        blocks: [
          {
            type: "paragraph",
            body: "For a specific value $x$, $E[Y \\mid X = x]$ is just a number: the average of $Y$ inside the slice where $X = x$. When we leave $X$ random, $E[Y \\mid X]$ is a **random variable** whose value depends on which slice $X$ lands in.",
          },
          {
            type: "note",
            tone: "theorem",
            title: "Why Regression Loves E[Y | X]",
            body: "Among all functions $g(X)$ that predict $Y$ from $X$, the function that minimizes the expected squared prediction error $E[(Y - g(X))^2]$ is **always** $g^*(X) = E[Y \\mid X]$. Every regression and neural network model trained with squared error is trying to approximate $E[Y \\mid X]$.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Law of Total Expectation & Law of Total Variance",
        blocks: [
          {
            type: "math",
            latex: "E[Y] = E\\bigl[E[Y \\mid X]\\bigr],\\qquad \\mathrm{Var}(Y) = E\\bigl[\\mathrm{Var}(Y \\mid X)\\bigr] + \\mathrm{Var}\\bigl(E[Y \\mid X]\\bigr)",
            caption: "In plain English: overall average equals the weighted average of group averages; overall variance equals average within-group variance plus between-group variance.",
          },
          {
            type: "paragraph",
            body: "Notice the parallel with $R^2$ in regression and ANOVA: $\\mathrm{Var}(E[Y \\mid X])$ is the variance **explained** by $X$, while $E[\\mathrm{Var}(Y \\mid X)]$ is the residual variance still unexplained even after knowing $X$.",
          },
        ],
      },
      {
        type: "section",
        title: "3. LLN vs. Central Limit Theorem (CLT)",
        blocks: [
          {
            type: "sequence",
            kind: "derivation",
            title: "Why sample mean uncertainty shrinks as 1/√n",
            strategy: "Use linearity of expectation and variance additivity for independent identically distributed (i.i.d.) draws.",
            steps: [
              {
                title: "Mean of the sample average",
                body: "Let $X_1, \\dots, X_n$ be i.i.d. with mean $\\mu$ and finite variance $\\sigma^2$. Let $\\bar X_n = \\frac{1}{n}\\sum_{i=1}^n X_i$.",
                formula: "E[\\bar X_n] = \\frac{1}{n}\\sum_{i=1}^n E[X_i] = \\mu",
              },
              {
                title: "Variance and Standard Error of X̄ₙ",
                body: "By independence, variances add and constants pull out squared: $\\mathrm{Var}(aX) = a^2\\mathrm{Var}(X)$.",
                formula: "\\mathrm{Var}(\\bar X_n) = \\frac{1}{n^2}\\sum_{i=1}^n \\sigma^2 = \\frac{\\sigma^2}{n},\\qquad \\mathrm{SE}(\\bar X_n) = \\frac{\\sigma}{\\sqrt{n}}",
              },
            ],
            check: "To cut standard error in half, you must collect 4 times as many samples.",
          },
          {
            type: "note",
            tone: "warning",
            title: "LLN tells you WHERE X̄ₙ goes; CLT tells you its SHAPE",
            body: "The Law of Large Numbers says $\\bar X_n \\to \\mu$ as $n \\to \\infty$. The Central Limit Theorem says that for large $n$, $\\frac{\\bar X_n - \\mu}{\\sigma / \\sqrt{n}} \\xrightarrow{d} \\mathcal{N}(0, 1)$, even when each individual $X_i$ is skewed (like waiting times or clicks).",
          },
        ],
      },
      {
        type: "section",
        title: "4. Worked Example (Statistics)",
        blocks: [
          {
            type: "example",
            kind: "statistics",
            level: "standard",
            title: "Two-stage mixture: server response times",
            goal: "Find the overall mean and variance of response time $Y$ across two traffic routes.",
            given: "Route $X=A$ (probability $0.6$) has mean $20\\text{ ms}$ and variance $9\\text{ ms}^2$. Route $X=B$ (probability $0.4$) has mean $50\\text{ ms}$ and variance $16\\text{ ms}^2$.",
            assumptions: "Routing probabilities are exact and independent of per-route latency fluctuations; within-route variances are finite.",
            method: "Apply the Law of Total Expectation and Law of Total Variance.",
            steps: [
              {
                title: "Compute E[Y] via Total Expectation",
                body: "$E[Y] = 0.6(20) + 0.4(50) = 12 + 20 = 32\\text{ ms}$.",
              },
              {
                title: "Compute within-group and between-group variance",
                body: "$E[\\mathrm{Var}(Y\\mid X)] = 0.6(9) + 0.4(16) = 5.4 + 6.4 = 11.8$. For the group means, $\\mathrm{Var}(E[Y\\mid X]) = 0.6(20-32)^2 + 0.4(50-32)^2 = 0.6(144) + 0.4(324) = 86.4 + 129.6 = 216$.",
              },
            ],
            answer: "Mean latency is $32\\text{ ms}$; total variance is $11.8 + 216 = 227.8\\text{ ms}^2$ (SD $\\approx 15.09\\text{ ms}$).",
            check: "Notice 216 / 227.8 ≈ 95% of the variance comes from mixing two distinct routes, not noise within each route.",
          },
        ],
      },
      {
        type: "section",
        title: "5. Runnable Python: Simulating CLT on a Skewed Exponential Distribution",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Verify how sample means of skewed Exponential(1) draws become symmetric",
            runnable: "python",
            code: `import numpy as np

rng = np.random.default_rng(42)
n_samples = 40
trials = 2000

means = rng.exponential(scale=1.0, size=(trials, n_samples)).mean(axis=1)
emp_mean = float(means.mean())
emp_se = float(means.std(ddof=1))
theory_se = 1.0 / np.sqrt(n_samples)

z = (means - 1.0) / theory_se
within_196 = float(np.mean(np.abs(z) <= 1.96))

print("Mean of means :", round(emp_mean, 4), "(theory: 1.0)")
print("Empirical SE  :", round(emp_se, 4), "vs Theory SE:", round(theory_se, 4))
print("P(|Z| <= 1.96):", round(within_196, 4), "(Normal theory: 0.95)")`,
            expected: "P(|Z| <= 1.96): ~0.95",
          },
        ],
      },
      {
        type: "section",
        title: "6. Common Mistakes & Summary",
        blocks: [
          {
            type: "note",
            tone: "mistake",
            title: "Thinking CLT makes individual data points Normal",
            body: "CLT applies to the **sum or mean** $\\bar X_n$ of many independent observations, NEVER to the raw individual observations $X_i$. Income and latency stay skewed no matter how big $n$ is.",
          },
          {
            type: "summary",
            points: [
              "E[Y | X] is the minimum-MSE predictor of Y given X.",
              "Total Variance decomposes overall spread into within-group noise plus between-group signal.",
              "Standard error of a mean scales as σ / √n; CLT justifies Normal confidence intervals for large samples.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Harvard Stat 110 · Probability", url: "https://projects.iq.harvard.edu/stat110/home" },
              { title: "OpenStax Introductory Statistics 2e", url: "https://openstax.org/details/books/introductory-statistics-2e" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "s101-tot-exp",
        type: "number",
        level: "calculation",
        prompt: "A binary switch $X$ is 0 with probability 0.7 and 1 with probability 0.3. When $X=0$, $E[Y\\mid X=0]=10$; when $X=1$, $E[Y\\mid X=1]=30$. What is $E[Y]$?",
        answer: 16,
        tolerance: 1e-6,
        allowFraction: true,
        explanation: "By the Law of Total Expectation, E[Y] = 0.7(10) + 0.3(30) = 7 + 9 = 16.",
        hint: "Weight each conditional expectation by its group probability.",
      },
      {
        id: "s101-se-scale",
        type: "number",
        level: "application",
        prompt: "A survey with $n = 100$ has standard error $0.8$. What sample size $n$ is required to cut the standard error to $0.2$ (assuming the same population $\\sigma$)?",
        answer: 1600,
        tolerance: 0,
        explanation: "Standard error is σ/√n. Reducing SE by a factor of 4 requires multiplying sample size by 4² = 16 → 1600.",
        hint: "SE scales inversely with √n, not n.",
      },
      {
        id: "s101-clt-trap",
        type: "boolean",
        level: "concept",
        prompt: "If individual house prices are strongly right-skewed and we draw $n = 10{,}000$ houses, the histogram of those $10{,}000$ individual house prices becomes Normal by the Central Limit Theorem.",
        answer: false,
        explanation: "Individual draws continue to follow the skewed population distribution; only the sampling distribution of the sample mean approaches Normal.",
        hint: "Does CLT describe individual points Xᵢ or the sample mean X̄ₙ?",
      },
      {
        id: "s101-tot-var",
        type: "number",
        level: "analysis",
        prompt: "In a hierarchical model, $E[\\mathrm{Var}(Y\\mid X)] = 12$ and $\\mathrm{Var}(E[Y\\mid X]) = 24$. What is $\\mathrm{Var}(Y)$?",
        answer: 36,
        tolerance: 0,
        explanation: "By the Law of Total Variance, Var(Y) = E[Var(Y|X)] + Var(E[Y|X]) = 12 + 24 = 36.",
        hint: "Add within-group expected variance and between-group variance.",
      },
    ],
  },

  // ── 4. CS 201 Chapter 1 ────────────────────────────────────────────────────
  {
    id: "cs201-ch1",
    courseId: "cs201",
    number: 1,
    title: "循环不变式证明、主定理与核心算法模式",
    english: "Loop Invariants, Master Theorem & Core Algorithmic Patterns",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "Basic Python loops, functions, and Big-O notation intuition",
    ],
    learningObjectives: [
      "Prove loop correctness with Initialization, Maintenance, and Termination",
      "Solve divide-and-conquer recurrences T(n) = aT(n/b) + f(n) using the Master Theorem",
      "Avoid off-by-one boundary bugs in binary search and sliding-window algorithms",
    ],
    chineseGuide: {
      why: "很多同学写二分搜索和动态规划全靠\"猜边界 + 调试碰运气\"，一到大学考试证明题和面试边界测试就挂。这一章把大学 CS 必修的\"循环不变式证明\"和\"主定理\"讲透，让你写出一次就对的代码。",
      keyTakeaways: [
        "循环不变式分三步：初始化（进入循环前成立）→ 保持（每次迭代后仍成立）→ 终止（退出时直接推出算法正确）。",
        "写二分搜索前先死定区间约定（例如闭区间 [lo, hi] 还是半开 [lo, hi)），边界永远不混。",
        "主定理比较叶子节点数量 n^(log_b a) 与当前层合并代价 f(n)，谁占主导复杂度就听谁的。",
      ],
      terms: [
        ["Loop Invariant", "循环不变式", "在每次循环开始前都恒成立的逻辑断言，用于证明循环代码正确。"],
        ["Master Theorem", "主定理", "快速求解 T(n) = aT(n/b) + Θ(nᵈ) 分治递归式时间复杂度的通用定理。"],
        ["Sliding Window", "滑动窗口", "在满足单调性条件下用 O(n) 双指针维护连续子数组的经典模式。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Why Proofs Stop Off-by-One Bugs",
        blocks: [
          {
            type: "paragraph",
            body: "Binary search looks simple until you have to decide between `lo < hi` and `lo <= hi`, or `hi = mid` vs. `hi = mid - 1`. Guessing combinations until unit tests pass fails in timed university exams and fails silently on duplicates or empty arrays.",
          },
          {
            type: "paragraph",
            body: "Computer scientists eliminate guesswork with a **loop invariant**: a precise statement about variables that holds before the loop starts, stays true after every iteration, and forces the final answer to be correct when the loop terminates.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Loop Invariant Proof of Lower-Bound Binary Search",
        blocks: [
          {
            type: "sequence",
            kind: "proof",
            title: "Proving lower_bound(arr, target) using half-open intervals [0, n)",
            strategy: "Maintain the invariant that every index < lo is strictly less than target, and every index >= hi is >= target.",
            steps: [
              {
                title: "State the invariant & Initialize (lo = 0, hi = len(arr))",
                body: "Before the loop, `[0, lo)` is empty (vacuously `< target`) and `[hi, n)` is empty (vacuously `>= target`). The invariant holds.",
              },
              {
                title: "Maintenance inside `while lo < hi`",
                body: "Pick `mid = lo + (hi - lo) // 2`. Because `lo < hi`, we have `lo <= mid < hi`. If `arr[mid] < target`, sortedness guarantees all elements up to `mid` are `< target`, so setting `lo = mid + 1` preserves the invariant and shrinks `hi - lo`. Otherwise `arr[mid] >= target`, so setting `hi = mid` preserves `[hi, n) >= target` and shrinks `hi - lo`.",
              },
              {
                title: "Termination (lo == hi)",
                body: "Since `hi - lo` strictly decreases each step, the loop terminates with `lo == hi`. Now `[0, lo)` holds all elements `< target` and `[lo, n)` holds all elements `>= target`, so `lo` is the exact first index where `arr[lo] >= target`.",
              },
            ],
            check: "Notice this works identically for empty arrays (lo = hi = 0), duplicates, and targets larger than all elements (returns n).",
          },
        ],
      },
      {
        type: "section",
        title: "3. Master Theorem for Divide-and-Conquer Recurrences",
        blocks: [
          {
            type: "math",
            latex: "T(n) = a\\,T(n/b) + \\Theta(n^d),\\qquad a \\ge 1,\\ b > 1,\\ c_{\\text{crit}} = \\log_b a",
            caption: "In plain English: a is how many subproblems you branch into, n/b is each subproblem's size, and n^d is the work per level to split and merge.",
          },
          {
            type: "table",
            title: "Three regimes of the Master Theorem",
            columns: ["Comparison", "Dominant Cost", "Time Complexity T(n)", "Classic Example"],
            rows: [
              ["d < log_b(a)", "Leaves dominate", "Θ(n^{log_b a})", "Karatsuba multiplication (a=3, b=2, d=1)"],
              ["d = log_b(a)", "Balanced across all log n levels", "Θ(n^d log n)", "Merge Sort (a=2, b=2, d=1 → Θ(n log n))"],
              ["d > log_b(a)", "Root split/merge dominates", "Θ(n^d)", "Binary Search (a=1, b=2, d=0 → Θ(log n))"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "4. Worked Example",
        blocks: [
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Solving a custom recurrence T(n) = 4T(n/2) + n",
            goal: "Determine the tight asymptotic complexity $\\Theta(\\cdot)$ of $T(n) = 4T(n/2) + n$.",
            given: "$a = 4$, $b = 2$, $f(n) = n = n^1$ so $d = 1$.",
            method: "Compare $d$ against $c_{\\text{crit}} = \\log_b a$.",
            steps: [
              {
                title: "Compute critical exponent",
                body: "$\\log_2 4 = 2$.",
              },
              {
                title: "Compare d vs. log₂4",
                body: "Since $d = 1 < 2$, the recursion tree grows faster at the leaves than the linear combine step at the root.",
              },
            ],
            answer: "$T(n) = \\Theta(n^2)$.",
            check: "At depth $k$, there are $4^k$ subproblems each doing $n/2^k$ work, summing to $n \\cdot 2^k$; at the leaves ($k = \\log_2 n$), $2^k = n$, giving $n^2$.",
          },
        ],
      },
      {
        type: "section",
        title: "5. Runnable Python: Verified Lower Bound & Sliding Window",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Invariant-proven lower_bound and O(n) sliding-window max sum",
            runnable: "python",
            code: `def lower_bound(arr, target):
    lo, hi = 0, len(arr)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo

assert lower_bound([], 5) == 0
assert lower_bound([1, 2, 2, 2, 5], 2) == 1
assert lower_bound([1, 2, 5], 9) == 3

def max_subarray_len_k(nums, k):
    window = sum(nums[:k])
    best = window
    for right in range(k, len(nums)):
        window += nums[right] - nums[right - k]
        if window > best:
            best = window
    return best

print("lower_bound assertions passed!")
print("max sum (k=3):", max_subarray_len_k([2, 1, 5, 1, 3, 2], 3))`,
            expected: "max sum (k=3): 9",
          },
        ],
      },
      {
        type: "section",
        title: "6. Common Mistakes & Summary",
        blocks: [
          {
            type: "note",
            tone: "mistake",
            title: "Applying Master Theorem when T(n) shrinks linearly (n − 1)",
            body: "Recurrences like $T(n) = T(n-1) + n$ or $T(n) = 2T(n-1) + 1$ do NOT divide $n$ by a constant $b > 1$, so the Master Theorem does not apply. Unroll the tree directly instead ($\\Theta(n^2)$ and $\\Theta(2^n)$).",
          },
          {
            type: "summary",
            points: [
              "State your loop invariant and interval convention ([lo, hi) vs. [lo, hi]) before coding.",
              "Master Theorem resolves T(n) = aT(n/b) + Θ(nᵈ) by comparing d with log_b(a).",
              "Sliding window eliminates nested O(nk) loops down to O(n) whenever window updates are incremental.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "MIT 6.006 · Introduction to Algorithms", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" },
              { title: "NeetCode Practice Roadmap", url: "https://neetcode.io/roadmap" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "cs201-master-2",
        type: "single",
        level: "calculation",
        prompt: "What is the tight asymptotic complexity of $T(n) = 2T(n/2) + n$?",
        options: [
          { id: "m-n", label: "Θ(n)" },
          { id: "m-nlogn", label: "Θ(n log n)" },
          { id: "m-n2", label: "Θ(n²)" },
        ],
        answer: "m-nlogn",
        explanation: "a=2, b=2, so log_b(a) = 1 = d. Balanced across all log₂ n levels gives Θ(n log n).",
        hint: "Compute log_b(a) and compare it to the exponent d in n^d.",
      },
      {
        id: "cs201-inv-step",
        type: "boolean",
        level: "concept",
        prompt: "In a loop invariant proof, Maintenance only needs to hold after the very last iteration of the loop.",
        answer: false,
        explanation: "Maintenance must hold inductively across EVERY iteration: if it holds before iteration k, it must hold after iteration k.",
        hint: "Think of Maintenance as the inductive step in mathematical induction.",
      },
      {
        id: "cs201-prog-lb",
        type: "program",
        level: "application",
        prompt: "Write `count_lt(nums, query)` where `query = [target]`, using binary search (not a linear scan!) to return how many elements in sorted list `nums` are strictly less than `target`.",
        starter: `def count_lt(nums, query):
    target = query[0]
    lo, hi = 0, len(nums)
    # maintain [0, lo) < target and [hi, n) >= target
    return lo`,
        functionName: "count_lt",
        cases: [
          { args: [[1, 2, 2, 4, 7], [2]], expected: 1 },
          { args: [[1, 3, 5], [10]], expected: 3 },
          { args: [[2, 4, 6], [1]], expected: 0 },
        ],
        tolerance: 0,
        explanation: "The lower_bound index equals the exact count of elements strictly smaller than target.",
        hint: "Use while lo < hi: mid = (lo + hi) // 2; if nums[mid] < target: lo = mid + 1 else: hi = mid.",
      },
      {
        id: "cs201-sw-cond",
        type: "open",
        level: "transfer",
        prompt: "Why does the variable-length two-pointer sliding window work for finding the longest subarray with sum ≤ K when all numbers are positive, yet fails when negative numbers are allowed?",
        explanation: "Compare your reasoning against the checkpoints below.",
        hint: "Focus on whether shrinking the left pointer is guaranteed to decrease the window sum.",
        checkpoints: [
          "Explains monotonicity: with positive numbers, expanding right strictly increases the sum and shrinking left strictly decreases it.",
          "Explains that with negative numbers, shrinking left can paradoxically increase the sum, breaking the pointer-advancement invariant.",
          "Notes prefix sums + hash map or monotonic deque as alternatives when negatives appear.",
        ],
      },
    ],
  },
];
