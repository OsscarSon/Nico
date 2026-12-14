import type { UniversityChapter } from "../schema";

export const advancedAIChapters: UniversityChapter[] = [
  // ── 17. ML 201 Chapter 2 ───────────────────────────────────────────────────
  {
    id: "ml201-ch2",
    courseId: "ml201",
    number: 2,
    title: "决策树、集成学习（Random Forest / Boosting）、K-Means 与 PCA",
    english: "Decision Trees, Ensembles, K-Means & PCA via SVD",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "MATH 102 SVD & variance directions",
      "ML 201 Chapter 1 bias-variance intuition and cross-validation",
    ],
    learningObjectives: [
      "Compute Gini impurity and select greedy tree splits by weighted impurity reduction",
      "Contrast Bagging / Random Forests (variance reduction) with Gradient Boosting (bias reduction)",
      "Explain K-Means alternating steps and compute PCA explained variance ratio from SVD",
    ],
    chineseGuide: {
      why: "在真实的表格型数据竞赛和大学 ML 项目里，统治级方法不是深度神经网络，而是树模型集成（Random Forest、XGBoost / LightGBM）以及用于聚类和降维的 K-Means、PCA。这一章讲清树分裂怎么算纯度、Bagging 和 Boosting 到底差在哪里、以及为什么 K-Means 和 PCA 前必须先做标准化。",
      keyTakeaways: [
        "基尼不纯度 G = 1 − ∑ pₖ² 越小越纯；决策树每一步贪心选让左右子节点加权不纯度下降最多的特征切分点。",
        "Bagging（随机森林）用自助采样 + 随机挑特征子集去训练很多棵深树再平均，主要降**方差**（防过拟合）；Boosting 让每棵浅树去拟合前面模型的残差，主要降**偏差**。",
        "K-Means（基于欧氏距离）和 PCA（基于方差最大方向）都对特征尺度极其敏感，运行前必须标准化！",
      ],
      terms: [
        ["Gini Impurity", "基尼不纯度", "1 − ∑ pₖ²，衡量节点里类别混杂程度，纯节点为 0。"],
        ["Bagging vs. Boosting", "装袋法 vs. 提升法", "Bagging 并行训练独立深树求平均降方差；Boosting 串行训练浅树逐轮补残差降偏差。"],
        ["Explained Variance Ratio", "方差解释率", "第 j 个主成分奇异值平方占全部奇异值平方和的比例：σⱼ² / ∑ σᵢ²。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. How a Decision Tree Chooses a Split",
        blocks: [
          {
            type: "paragraph",
            body: "A decision tree splits feature space into axis-aligned boxes. At each node, it tests candidate thresholds $x_j \\le t$ and selects the split that maximizes the reduction in impurity between the parent node and the weighted average of the left and right children.",
          },
          {
            type: "math",
            latex: "G = 1 - \\sum_{c} p_c^2,\\qquad \\Delta G = G_{\\text{parent}} - \\left(\\frac{n_L}{n}G_L + \\frac{n_R}{n}G_R\\right)",
            caption: "In plain English: Gini impurity is 0 when every sample in a node shares one class, and peaks at 0.5 for a 50/50 binary split.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Random Forests vs. Gradient Boosting",
        blocks: [
          {
            type: "table",
            title: "Bias–Variance Comparison of Tree Ensembles",
            columns: ["Method", "How Trees Combine", "Base Tree Depth", "Primary Error Reduction", "Key Failure Mode"],
            rows: [
              ["Single Deep Tree", "Standalone", "Deep", "Low bias, high variance", "Overfits tiny training noise"],
              ["Random Forest (Bagging)", "Parallel bootstrap samples + random feature subsets (`max_features`), averaged", "Deep unpruned", "Slashes **variance**", "Cannot extrapolate outside training y range"],
              ["Gradient Boosting", "Sequential shallow trees each predicting negative gradient / residuals", "Shallow (`max_depth` 2–6)", "Slashes **bias**", "Overfits if learning rate is high & too many rounds without early stopping"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "3. K-Means & PCA via SVD",
        blocks: [
          {
            type: "paragraph",
            body: "**K-Means** alternates two steps until centroids stabilize: (1) assign each point to its nearest centroid by Euclidean distance; (2) recompute each centroid as the mean of its assigned points. Because the objective is non-convex, run multiple random restarts (`n_init`).",
          },
          {
            type: "note",
            tone: "warning",
            title: "Always center (and usually standardize) features before PCA and K-Means",
            body: "If salary is in dollars (range 50,000) and age is in years (range 50), unscaled PCA will spend 99.99% of its first principal component chasing salary's unit scale, and K-Means will ignore age completely. Centering $X_c = X - \\bar X$ is mandatory for PCA; standardizing to unit variance puts mixed units on equal footing.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: Gini Split Gain & PCA Explained Variance via SVD",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Compute Gini split reduction and PCA explained variance ratios in pure NumPy",
            runnable: "python",
            code: `import numpy as np

def gini(counts):
    tot = sum(counts)
    return 1.0 - sum((c / tot) ** 2 for c in counts) if tot else 0.0

parent = gini([5, 5])
gain = parent - (0.5 * gini([5, 0]) + 0.5 * gini([0, 5]))
print("Parent Gini:", parent, "| Perfect split gain:", gain)

# PCA via SVD on standardized synthetic 3-feature dataset
rng = np.random.default_rng(1)
z = rng.normal(size=(100, 1))
X = np.hstack([z, 0.9 * z + rng.normal(0, 0.2, (100, 1)), rng.normal(0, 1, (100, 1))])
X_std = (X - X.mean(axis=0)) / X.std(axis=0)
_, S, _ = np.linalg.svd(X_std, full_matrices=False)
var_ratio = (S ** 2) / np.sum(S ** 2)
print("PCA explained variance ratios:", var_ratio.round(4))`,
            expected: "Parent Gini: 0.5 | Perfect split gain: 0.5",
          },
        ],
      },
      {
        type: "section",
        title: "5. Summary & References",
        blocks: [
          {
            type: "summary",
            points: [
              "Decision trees pick greedy splits maximizing Gini or Entropy reduction.",
              "Random Forests average independent deep trees on random feature subsets to cut variance; Gradient Boosting fits sequential trees on residuals to cut bias.",
              "Standardize mixed-unit features before K-Means or PCA.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "ISLP · Chapter 8 (Trees) & Chapter 12 (Unsupervised)", url: "https://www.statlearning.com/" },
              { title: "StatQuest · Random Forests & Gradient Boost", url: "https://statquest.org/video-index/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "ml202-gini-calc",
        type: "number",
        level: "calculation",
        prompt: "A tree node contains 3 positive and 1 negative sample ($n = 4$). What is its Gini impurity $1 - (p_+^2 + p_-^2)$?",
        answer: 0.375,
        tolerance: 1e-4,
        allowFraction: true,
        explanation: "p₊ = 3/4 = 0.75, p₋ = 1/4 = 0.25. G = 1 − (0.5625 + 0.0625) = 1 − 0.625 = 0.375.",
        hint: "Compute 1 − ((3/4)² + (1/4)²).",
      },
      {
        id: "ml202-rf-vs-gb",
        type: "single",
        level: "analysis",
        prompt: "Why does Random Forest pick only a random subset of `m ≈ √p` features at each tree split instead of checking all `p` features?",
        options: [
          { id: "decorr", label: "To decorrelate the trees so averaging reduces ensemble variance much further" },
          { id: "svd", label: "Because trees require orthogonal projections" },
          { id: "bias", label: "To make every tree identical" },
        ],
        answer: "decorr",
        explanation: "If one strong predictor always wins the root split, all bagged trees look alike and averaging them barely lowers variance.",
        hint: "Think about what happens to variance when averaged variables are strongly correlated vs. decorrelated.",
      },
      {
        id: "ml202-prog-gini",
        type: "program",
        level: "application",
        prompt: "Write `gini_impurity(counts)` taking a list of non-negative class counts and returning $1 - \\sum_c (c / N)^2$ (or `0.0` if empty).",
        starter: `def gini_impurity(counts):
    total = sum(counts)
    if total == 0:
        return 0.0
    return 1.0 - sum((c / total) ** 2 for c in counts)`,
        functionName: "gini_impurity",
        cases: [
          { args: [[5, 5]], expected: 0.5 },
          { args: [[4, 0]], expected: 0.0 },
          { args: [[3, 1]], expected: 0.375 },
        ],
        tolerance: 1e-6,
        explanation: "Pure nodes yield 0.0; balanced binary nodes yield 0.5.",
        hint: "Sum (c / total) ** 2 across counts and subtract from 1.0.",
      },
      {
        id: "ml202-pca-scale",
        type: "boolean",
        level: "concept",
        prompt: "If one column is measured in millimeters and another in kilometers, unstandardized PCA will treat both features equally regardless of unit scale.",
        answer: false,
        explanation: "PCA maximizes raw variance, so a feature with a 1,000,000× larger numeric scale dominates the first principal component unless standardized.",
        hint: "Does multiplying a column by 1,000 change its variance?",
      },
    ],
  },

  // ── 18. DL 301 Chapter 2 ───────────────────────────────────────────────────
  {
    id: "dl301-ch2",
    courseId: "dl301",
    number: 2,
    title: "Transformer 核心：缩放点积注意力、因果掩码与现代大模型块",
    english: "Scaled Dot-Product Attention, Causal Masking & Transformer Blocks",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "MATH 102 matrix multiplication and dot products",
      "DL 301 Chapter 1 autograd, LayerNorm, and residual connections",
    ],
    learningObjectives: [
      "Compute Scaled Dot-Product Attention Softmax(QKᵀ / √d_k) V and explain the √d_k scaling",
      "Explain why autoregressive language models apply an upper-triangular −∞ causal mask",
      "Trace a complete Transformer block (Multi-Head Attention + Residual + LayerNorm + FFN)",
    ],
    chineseGuide: {
      why: "现代几乎所有大语言模型（GPT、Gemini、Claude）和多模态模型的核心结构就是 Transformer。但其实最核心的自注意力机制只用了你大一线性代数学过的矩阵乘法和 Softmax！这一章让你手算一遍 Q、K、V 注意力，并用纯 NumPy 跑通单头因果自注意力。",
      keyTakeaways: [
        "每个词元（Token）通过三个线性投影生成 Query（我想找什么）、Key（我有什么特征）和 Value（我能提供什么信息）。",
        "点积 QKᵀ 必须除以 √d_k，否则维度 d_k 越大点积方差越大，Softmax 会饱和成尖刺，导致梯度消失。",
        "语言模型生成下一个词时绝不能偷看未来的词，因此在 Softmax 之前给未来位置加上 −∞（掩码），`exp(−∞) = 0` 就把未来权重清零了。",
      ],
      terms: [
        ["Query / Key / Value", "查询 / 键 / 值向量", "Q 与 K 点积算注意力相关性权重，再用归一化权重对 V 加权求和。"],
        ["1 / √d_k Scaling", "维度缩放因子", "把点积方差稳定回 1，避免维度升高导致 Softmax 梯度消失。"],
        ["Causal Mask", "因果掩码", "将未来位置注意力分数设为 −∞，确保第 t 个词元只能看见 1..t 的历史。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Why Self-Attention Replaced Recurrence",
        blocks: [
          {
            type: "paragraph",
            body: "Recurrent networks (RNN/LSTM) read text one token at a time, creating a sequential bottleneck and forgetting distant context across dozens of steps. **Self-attention** lets every token look directly at every valid earlier token in parallel in a single matrix multiply.",
          },
          {
            type: "math",
            latex: "S = \\frac{Q K^\\top}{\\sqrt{d_k}} + M,\\qquad \\mathrm{Attn}(Q, K, V) = \\mathrm{softmax}(S)\\,V",
            caption: "In plain English: Attention(Q, K, V) = softmax(S) V, where QKᵀ scores pairwise compatibility between queries and keys; dividing by √d_k keeps variance near 1; mask M adds −∞ to forbidden future tokens.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Why Divide by √d_k & How Causal Masking Works",
        blocks: [
          {
            type: "sequence",
            kind: "derivation",
            title: "Why dot products grow in variance as √d_k",
            strategy: "Assume entries of q and k are independent with mean 0 and variance 1, then compute Var(q · k).",
            steps: [
              {
                title: "Sum d_k independent products",
                body: "$q \\cdot k = \\sum_{i=1}^{d_k} q_i k_i$. Each term has mean $0$ and variance $\\mathrm{Var}(q_i)\\mathrm{Var}(k_i) = 1$.",
              },
              {
                title: "Divide by √d_k to restore unit variance",
                body: "Since variances of independent terms add, $\\mathrm{Var}(q \\cdot k) = d_k$ (standard deviation $\\sqrt{d_k}$). Dividing by $\\sqrt{d_k}$ sets variance back to $1$, keeping softmax well away from flat saturation regions.",
              },
            ],
            check: "Without 1/√d_k when d_k = 64 or 128, softmax approaches a one-hot argmax with near-zero gradients.",
          },
          {
            type: "note",
            tone: "warning",
            title: "Apply the causal mask BEFORE softmax (with −∞, not 0)",
            body: "Zeroing probabilities after softmax breaks row-sum = 1, and setting scores to `0` before softmax still gives `exp(0) = 1`! Adding `-inf` (`-1e9` in float32) before softmax makes `exp(-inf) = 0`, guaranteeing future tokens receive strictly zero weight while remaining weights still sum to 1.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Worked Example: Hand-Tracing 2-Token Attention",
        blocks: [
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Causal attention weights for a 2-token sequence",
            goal: "Compute the attention weights and output for token 1 and token 2 with $d_k = 1$, $Q = K = \\begin{bmatrix}1\\\\0\\end{bmatrix}$, and $V = \\begin{bmatrix}10\\\\20\\end{bmatrix}$.",
            given: "Two tokens ($T=2$), causal mask blocking token 1 from seeing token 2.",
            method: "Compute $QK^\\top / \\sqrt{1}$, mask $(1, 2)$ to $-\\infty$, apply row-wise softmax, and multiply by $V$.",
            steps: [
              {
                title: "Raw score matrix QKᵀ",
                body: "Row 1 (token 1): $[1\\cdot 1, 1\\cdot 0] = [1, 0] \\xrightarrow{\\text{mask}} [1, -\\infty]$. Row 2 (token 2): $[0\\cdot 1, 0\\cdot 0] = [0, 0]$.",
              },
              {
                title: "Row-wise softmax and V weighting",
                body: "Row 1 weights: $[1.0, 0.0] \\implies \\text{output}_1 = 10$. Row 2 weights: $[e^0/(e^0+e^0), e^0/(e^0+e^0)] = [0.5, 0.5] \\implies \\text{output}_2 = 0.5(10) + 0.5(20) = 15$.",
              },
            ],
            answer: "Token 1 attends 100% to itself (output $10$); token 2 blends both tokens equally (output $15$).",
            check: "Notice token 1 never receives any information from token 2's value $20$.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: Single-Head Causal Self-Attention in NumPy",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Run a complete causal self-attention forward pass in pure NumPy",
            runnable: "python",
            code: `import numpy as np

def softmax_rows(x):
    m = np.max(x, axis=-1, keepdims=True)
    e = np.exp(x - m)
    return e / np.sum(e, axis=-1, keepdims=True)

Q = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
K = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 0.0]])
V = np.array([[10.0], [20.0], [30.0]])

d_k = Q.shape[-1]
scores = (Q @ K.T) / np.sqrt(d_k)

# Upper-triangular causal mask above the diagonal (k=1)
mask = np.triu(np.full_like(scores, -1e9), k=1)
weights = softmax_rows(scores + mask)
out = weights @ V

print("Causal attention weights:\\n", weights.round(4))
print("Outputs:\\n", out.round(4))`,
            expected: "Token 0 attends only to index 0 (weight 1.0); upper triangle is 0.0",
          },
        ],
      },
      {
        type: "section",
        title: "5. Summary & References",
        blocks: [
          {
            type: "summary",
            points: [
              "Scaled Dot-Product Attention computes Softmax(QKᵀ / √d_k + M) V.",
              "Dividing by √d_k keeps dot-product variance near 1 so softmax gradients stay healthy.",
              "A Transformer block pairs Multi-Head Attention + LayerNorm + Residual + Feed-Forward MLP.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Andrej Karpathy · Let's Build GPT from Scratch", url: "https://karpathy.ai/zero-to-hero.html" },
              { title: "Stanford CS224N · Transformers & Self-Attention", url: "https://web.stanford.edu/class/cs224n/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "dl302-scale-var",
        type: "number",
        level: "calculation",
        prompt: "If $q, k \\in \\mathbb{R}^{d_k}$ have i.i.d. entries with mean $0$ and variance $1$, and $d_k = 64$, what is the standard deviation of $q \\cdot k$ BEFORE dividing by $\\sqrt{d_k}$?",
        answer: 8,
        tolerance: 1e-6,
        explanation: "Var(q · k) = d_k = 64, so standard deviation is √64 = 8.",
        hint: "Take √d_k.",
      },
      {
        id: "dl302-mask-val",
        type: "single",
        level: "concept",
        prompt: "In causal self-attention, what value must replace future positions in the score matrix BEFORE `softmax`?",
        options: [
          { id: "m-zero", label: "0" },
          { id: "m-ninf", label: "-∞ (or a large negative number like -1e9)" },
          { id: "m-one", label: "1" },
        ],
        answer: "m-ninf",
        explanation: "Because exp(-∞) = 0, setting future logits to -∞ forces their softmax probability to 0 while keeping the row sum equal to 1.",
        hint: "What input makes exp(x) equal 0?",
      },
      {
        id: "dl302-prog-smax",
        type: "program",
        level: "application",
        prompt: "Write `softmax_max(logits)` returning the largest probability in `softmax(logits)` using numerically stable shifting (`x - max(logits)`).",
        starter: `import math

def softmax_max(logits):
    m = max(logits)
    exps = [math.exp(x - m) for x in logits]
    tot = sum(exps)
    return max(exps) / tot`,
        functionName: "softmax_max",
        cases: [
          { args: [[1000.0, 1000.0]], expected: 0.5 },
          { args: [[0.0, 0.0, 0.0, 0.0]], expected: 0.25 },
          { args: [[1.0, 2.0]], expected: 0.7310585786300049 },
        ],
        tolerance: 1e-6,
        explanation: "Subtracting max(logits) avoids overflow and preserves the exact softmax probability ratios.",
        hint: "Compute exps = [math.exp(x - m) for x in logits] and return max(exps) / sum(exps).",
      },
      {
        id: "dl302-seq-open",
        type: "open",
        level: "transfer",
        prompt: "Why does self-attention have $O(T^2)$ time and memory cost in sequence length $T$, whereas a single-layer linear recurrence is $O(T)$?",
        explanation: "Compare your explanation against the checkpoints below.",
        hint: "Look at the dimensions of QKᵀ when Q and K each have T rows.",
        checkpoints: [
          "Notes that Q and K are T × d_k matrices, so forming the full pairwise score matrix QKᵀ creates a T × T matrix.",
          "Explains that every token computes an attention weight with every other token, scaling quadratically with context length T.",
        ],
      },
    ],
  },
];
