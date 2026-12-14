import type { UniversityChapter } from "../schema";

export const statisticsAndMLChapters: UniversityChapter[] = [
  // ── 5. STAT 201 Chapter 1 ────────────────────────────────────────────────────
  {
    id: "stat201-ch1",
    courseId: "stat201",
    number: 1,
    title: "最大似然估计、Fisher 信息、检验功效与贝叶斯更新",
    english: "Maximum Likelihood, Fisher Information, Hypothesis Power & Bayesian Updating",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "STAT 101 random variables, expectation, variance, and Normal/Binomial distributions",
      "MATH 101 derivatives of log and quadratic functions",
    ],
    learningObjectives: [
      "Derive Maximum Likelihood Estimators (MLE) by maximizing the log-likelihood",
      "Interpret Fisher Information as log-likelihood curvature and standard error scale",
      "Distinguish statistical significance (p-value) from practical effect size and statistical power",
      "Perform a Beta-Binomial Bayesian posterior update and compare it to MLE",
    ],
    chineseGuide: {
      why: "中学统计只教怎么代入样本均值和标准差。大二数理统计的核心问题是：\"给定一批数据，为什么样本均值和样本比例是最合理的估计？估计有多准？为什么小样本的 p=0.04 不可信？\"这一章把频率派（MLE、检验功效）和贝叶斯派（先验 + 似然 → 后验）放在同一张桌子上讲清楚。",
      keyTakeaways: [
        "似然函数 L(θ; data) 把样本固定，反过来问哪个参数 θ 最容易产生这批数据；取对数把连乘变连加，不影响最大值位置。",
        "Fisher 信息量是负对数似然二阶导的期望：碗越尖（曲率越大），信息量越多，参数估计方差越小（Cramér-Rao 下界）。",
        "贝叶斯派的 Beta(α, β) 共轭先验就像\"在实验前先虚拟见过 α−1 次成功和 β−1 次失败\"，数据越多后验越贴近 MLE。",
      ],
      terms: [
        ["Maximum Likelihood (MLE)", "最大似然估计", "选择使已观测数据出现概率（或密度）最大的参数值 θ̂。"],
        ["Fisher Information", "费雪信息", "对数似然函数在真值处的平均弯曲程度，决定最优估计量的方差下限。"],
        ["Statistical Power", "统计功效 (1−β)", "当真实效应确实存在时，检验能够正确拒绝原假设的概率。"],
        ["Conjugate Prior", "共轭先验", "先验分布与后验分布属于同一分布族（例如 Beta + 二项分布 → Beta）。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. From Computing Formulas to Deriving Estimators",
        blocks: [
          {
            type: "paragraph",
            body: "In introductory statistics, formulas like $\\hat p = k/n$ or $\\hat\\mu = \\bar x$ are handed to you without proof. In university mathematical statistics, you derive where estimators come from and ask how close any estimator can possibly get to the truth.",
          },
          {
            type: "paragraph",
            body: "Two great frameworks answer this question. **Maximum Likelihood Estimation (MLE)** treats the unknown parameter $\\theta$ as a fixed constant and picks the value making the observed sample most probable. **Bayesian inference** treats $\\theta$ as uncertain, combining prior beliefs with the exact same likelihood function via Bayes' rule.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Log-Likelihood, Fisher Information & Cramér–Rao Bound",
        blocks: [
          {
            type: "note",
            tone: "definition",
            title: "Log-Likelihood & Fisher Information",
            body: "For i.i.d. draws $x_1, \\dots, x_n$ from density $f_\\theta$, the log-likelihood is $\\ell(\\theta) = \\sum_{i=1}^n \\log f_\\theta(x_i)$. The Fisher Information of one observation is $I_1(\\theta) = -E\\bigl[\\frac{d^2}{d\\theta^2}\\log f_\\theta(X)\\bigr]$. Steep, narrow peaks in $\\ell(\\theta)$ mean high Fisher Information and low uncertainty.",
          },
          {
            type: "math",
            latex: "\\widehat\\theta_{\\mathrm{MLE}} = \\operatorname*{argmax}_{\\theta} \\sum_{i=1}^n \\log f_\\theta(x_i),\\qquad \\mathrm{Var}(\\widehat\\theta) \\ge \\frac{1}{n\\,I_1(\\theta)}",
            caption: "In plain English: maximizing log-likelihood finds the best-supported parameter, and the Cramér–Rao bound says no unbiased estimator can beat variance 1 / (n·I₁(θ)).",
          },
          {
            type: "sequence",
            kind: "derivation",
            title: "Deriving the Normal Mean MLE and Its Fisher Information",
            strategy: "Write the Gaussian log-likelihood for known σ², set the first derivative wrt μ to zero, and take the negative second derivative.",
            steps: [
              {
                title: "Write the log-likelihood for N(μ, σ²)",
                body: "Ignoring constants independent of $\\mu$, each observation contributes $-\\frac{(x_i - \\mu)^2}{2\\sigma^2}$.",
                formula: "\\ell(\\mu) = C - \\frac{1}{2\\sigma^2}\\sum_{i=1}^n (x_i - \\mu)^2",
              },
              {
                title: "Set first derivative to zero",
                body: "Differentiate wrt $\\mu$: $\\ell'(\\mu) = \\frac{1}{\\sigma^2}\\sum_{i=1}^n (x_i - \\mu) = 0 \\implies \\hat\\mu_{\\mathrm{MLE}} = \\bar x$.",
              },
              {
                title: "Check second derivative for curvature and variance bound",
                body: "$\\ell''(\\mu) = -\\frac{n}{\\sigma^2}$, so total Fisher Information is $n I_1(\\mu) = \\frac{n}{\\sigma^2}$, giving Cramér–Rao lower bound $\\frac{\\sigma^2}{n}$—which $\\mathrm{Var}(\\bar X)$ attains exactly!",
              },
            ],
            check: "Notice that maximizing Gaussian log-likelihood is mathematically identical to minimizing squared error.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Power, Effect Size & Beta-Binomial Bayesian Updating",
        blocks: [
          {
            type: "note",
            tone: "warning",
            title: "Why a tiny p-value is not the same as an important effect",
            body: "With $n = 1{,}000{,}000$ users, even a $0.05\\%$ click-rate change can yield $p < 0.001$. Conversely, an underpowered study ($n = 20$) fails to detect real differences (low power $1 - \\beta$) and exaggerates winners when it occasionally crosses $p < 0.05$. Always report **effect size + confidence interval + power**.",
          },
          {
            type: "math",
            latex: "\\theta \\sim \\mathrm{Beta}(\\alpha, \\beta),\\quad k \\mid \\theta \\sim \\mathrm{Binomial}(n, \\theta) \\implies \\theta \\mid k \\sim \\mathrm{Beta}(\\alpha + k,\\ \\beta + n - k)",
            caption: "In plain English: prior pseudo-counts (α, β) simply add to observed successes k and failures n − k.",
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
            title: "Comparing MLE vs. Bayesian Posterior on Small vs. Large Samples",
            goal: "Compute both the MLE and the Bayesian posterior mean of click-through probability $\\theta$ when $k = 3$ clicks occur out of $n = 4$ trials, starting from a gentle Beta$(2, 8)$ prior centered at $0.20$.",
            given: "Prior $\\mathrm{Beta}(2, 8)$, observed successes $k = 3$ in $n = 4$ trials.",
            assumptions: "Trials are conditionally independent Bernoulli($\\theta$) draws with constant click probability $\\theta$.",
            method: "Compare $\\hat\\theta_{\\mathrm{MLE}} = k/n$ with posterior mean $\\frac{\\alpha + k}{\\alpha + \\beta + n}$.",
            steps: [
              {
                title: "Compute MLE",
                body: "$\\hat\\theta_{\\mathrm{MLE}} = 3 / 4 = 0.75$—extreme because $n = 4$ is tiny.",
              },
              {
                title: "Compute Beta posterior",
                body: "Posterior is $\\mathrm{Beta}(2 + 3, 8 + 1) = \\mathrm{Beta}(5, 9)$, whose mean is $5 / (5 + 9) = 5/14 \\approx 0.357$.",
              },
            ],
            answer: "MLE is $0.75$, while Bayesian posterior mean is $0.357$ (regularized toward the prior because $n = 4$ is small).",
            check: "If $n = 4000$ with $k = 3000$, posterior mean is $3002 / 4010 \\approx 0.7486$, virtually identical to MLE.",
          },
        ],
      },
      {
        type: "section",
        title: "5. Runnable Python: Log-Likelihood Curve & Beta Posterior Comparison",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Compare MLE and Beta-Binomial posterior mean as n grows",
            runnable: "python",
            code: `def compare_mle_bayes(k, n, alpha=2.0, beta=8.0):
    mle = k / n
    post_mean = (alpha + k) / (alpha + beta + n)
    return round(mle, 4), round(post_mean, 4)

for k, n in [(3, 4), (30, 40), (300, 400)]:
    mle, post = compare_mle_bayes(k, n)
    print(f"n={n:3d}, k={k:3d} -> MLE={mle}, Bayes mean={post}")`,
            expected: "n=400, k=300 -> MLE=0.75, Bayes mean=0.7366",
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
            title: "Reading p = 0.03 as 'There is a 3% chance the null hypothesis is true'",
            body: "A p-value is $P(\\text{data this extreme or more} \\mid H_0\\text{ is true})$, NOT $P(H_0 \\mid \\text{data})$. Computing $P(H_0 \\mid \\text{data})$ requires Bayes' rule and a prior probability.",
          },
          {
            type: "summary",
            points: [
              "MLE maximizes log-likelihood; for Gaussian noise it recovers least squares.",
              "Fisher Information bounds the best achievable variance of any unbiased estimator.",
              "Beta-Binomial updating shrinks noisy small-sample proportions smoothly toward prior evidence.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "OpenIntro Statistics", url: "https://www.openintro.org/book/os/" },
              { title: "StatQuest · Maximum Likelihood & Bayes", url: "https://statquest.org/video-index/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "s201-beta-mean",
        type: "number",
        level: "calculation",
        prompt: "Starting from a $\\mathrm{Beta}(3, 7)$ prior, you observe $k = 5$ successes in $n = 10$ independent trials. What is the posterior mean?",
        answer: 0.4,
        tolerance: 1e-4,
        allowFraction: true,
        explanation: "Posterior is Beta(3+5, 7+5) = Beta(8, 12). Mean = 8 / (8 + 12) = 8/20 = 0.4.",
        hint: "Add successes to α and failures (n − k) to β, then compute α' / (α' + β').",
      },
      {
        id: "s201-pval-def",
        type: "boolean",
        level: "concept",
        prompt: "A p-value of $0.02$ means there is a $2\\%$ probability that the null hypothesis $H_0$ is true.",
        answer: false,
        explanation: "A p-value assumes H₀ is true and measures how surprising the observed data is under H₀, not P(H₀ | data).",
        hint: "Which side of the conditional bar | does H₀ sit on in the definition of a p-value?",
      },
      {
        id: "s201-cramer-rao",
        type: "number",
        level: "application",
        prompt: "For i.i.d. draws from $\\mathcal{N}(\\mu, \\sigma^2)$ with $\\sigma = 6$ and $n = 36$, what is the Cramér–Rao variance lower bound for unbiased estimators of $\\mu$?",
        answer: 1,
        tolerance: 1e-6,
        allowFraction: true,
        explanation: "Lower bound is σ² / n = 36 / 36 = 1.",
        hint: "Use σ² / n.",
      },
      {
        id: "s201-power-dir",
        type: "single",
        level: "analysis",
        prompt: "Which change INCREASES statistical power ($1 - \\beta$) while keeping significance level $\\alpha = 0.05$ fixed?",
        options: [
          { id: "p-inc-n", label: "Increasing sample size n" },
          { id: "p-dec-n", label: "Decreasing sample size n" },
          { id: "p-noise", label: "Increasing measurement noise σ" },
        ],
        answer: "p-inc-n",
        explanation: "Larger n shrinks standard error σ/√n, making true effects easier to separate from null noise.",
        hint: "Power grows when the signal-to-noise ratio √n · Δ / σ grows.",
      },
    ],
  },

  // ── 6. STAT 202 Chapter 1 ────────────────────────────────────────────────────
  {
    id: "stat202-ch1",
    courseId: "stat202",
    number: 1,
    title: "多元线性回归、OLS 假设、残差诊断与多重共线性",
    english: "Multiple Linear Regression, OLS Assumptions & Residual Diagnostics",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "MATH 102 Normal Equations (XᵀX)⁻¹Xᵀy",
      "STAT 101 expectation, variance, and covariance",
    ],
    learningObjectives: [
      "Interpret multiple regression coefficients with ceteris paribus ('holding other variables fixed') precision",
      "State the Gauss-Markov assumptions and diagnose violations via residual plots",
      "Quantify multicollinearity using Variance Inflation Factors (VIF) and explain why Adjusted R² matters",
    ],
    chineseGuide: {
      why: "回归分析是 Data Science 专业大二最重要的核心课程之一（原版 Nico 竟然只写了 1 个知识点！）。在大学里，仅仅会跑 LinearRegression().fit() 远远不够，老师会重点考：回归系数的精确含义、残差图怎么看、异方差怎么处理、共线性 VIF 怎么算，以及为什么加随机垃圾列也能让 R² 虚高。",
      keyTakeaways: [
        "多元回归中 βⱼ 的意义是：在其余变量全部保持不变（ceteris paribus）时，xⱼ 每增加 1 个单位，y 的条件期望变化 βⱼ。",
        "残差图（Residual vs. Fitted）出现喇叭口说明异方差（标准误和 p 值会错），出现曲线说明漏了非线性项或交互项。",
        "共线性（VIF > 5 或 10）不影响预测精度，但会让单个系数 β̂ 的标准误爆炸、正负号剧烈摇摆，失去可解释性。",
      ],
      terms: [
        ["Ceteris Paribus", "控制其余变量不变", "多元回归系数解释的前提：只变动 xⱼ，固定模型中其他特征。"],
        ["Heteroscedasticity", "异方差", "残差方差随预测值变化（非恒定），导致普通 OLS 标准误与 p 值失真。"],
        ["Multicollinearity / VIF", "多重共线性与方差膨胀因子", "某特征能被其余特征高度线性预测，VIF = 1/(1−Rⱼ²) 越大系数越不稳定。"],
        ["Adjusted R²", "调整决定系数", "惩罚特征个数 p 的改进版 R²，加入无用噪声特征时会下降。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. The Workhorse Model of Data Science",
        blocks: [
          {
            type: "paragraph",
            body: "Almost every applied data science department dedicates an entire semester to regression analysis. Why? Because linear models force you to separate **prediction** from **explanation**, confront messy real-world confounding, and inspect residuals rather than blindly trusting a single accuracy number.",
          },
          {
            type: "math",
            latex: "y = X\\beta + \\varepsilon,\\qquad \\widehat\\beta = (X^\\top X)^{-1}X^\\top y,\\qquad \\mathrm{Cov}(\\widehat\\beta \\mid X) = \\sigma^2 (X^\\top X)^{-1}",
            caption: "In plain English: OLS minimizes sum of squared residuals; under homoscedastic independent errors with variance σ², coefficient uncertainty depends on (XᵀX)⁻¹.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Gauss–Markov Assumptions & What Breaks When They Fail",
        blocks: [
          {
            type: "table",
            title: "Core OLS assumptions and practical consequences",
            columns: ["Assumption", "Meaning", "What Breaks If Violated", "Diagnostic / Remedy"],
            rows: [
              ["Linearity (Zero conditional mean)", "E[ε | X] = 0", "Biased coefficients and systematic curve errors", "Plot Residuals vs. Fitted; add x² or interaction terms"],
              ["Independence", "Errors uncorrelated across rows", "False narrow CIs (huge Type I error on time series)", "Cluster-robust SEs or time-series models"],
              ["Homoscedasticity", "Var(εᵢ | X) = σ² constant", "β̂ stays unbiased, but standard errors & p-values are wrong", "Funnel shape in residual plot → log(y) or HC3 robust SEs"],
              ["No perfect collinearity", "X has full column rank", "(XᵀX)⁻¹ does not exist or blows up SEs", "Check VIF = 1 / (1 − Rⱼ²); drop or regularize"],
            ],
          },
          {
            type: "math",
            latex: "R^2_{\\text{adj}} = 1 - \\frac{\\mathrm{SSE}/(n-p-1)}{\\mathrm{SST}/(n-1)},\\qquad \\mathrm{VIF}_j = \\frac{1}{1 - R_j^2}",
            caption: "In plain English: Adjusted R² divides SSE by degrees of freedom n − p − 1 so useless columns pay a penalty; VIF measures how strongly feature j is predicted by the other features.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Worked Example (Statistics)",
        blocks: [
          {
            type: "example",
            kind: "statistics",
            level: "standard",
            title: "Interpreting Interaction Terms & VIF Diagnostics",
            goal: "Predict hourly wage from years of experience $x_1$, an indicator $x_2 \\in \\{0, 1\\}$ for university degree, and an interaction term $x_1 x_2$.",
            given: "Fitted model: $\\widehat{\\text{wage}} = 12 + 1.5 x_1 + 4 x_2 + 0.8 x_1 x_2$. Meanwhile, regressing a redundant feature `months_exp = 12 * x_1 + noise` on $x_1$ gives $R_j^2 = 0.96$.",
            assumptions: "Linearity and exogeneity $E[\\varepsilon \\mid x_1, x_2] = 0$ hold across the sampled job market.",
            method: "Evaluate the slope wrt $x_1$ separately for $x_2 = 0$ and $x_2 = 1$, and compute $\\mathrm{VIF}_j = 1/(1 - R_j^2)$.",
            steps: [
              {
                title: "Slope when x₂ = 0 vs. x₂ = 1",
                body: "When $x_2 = 0$, $\\widehat{\\text{wage}} = 12 + 1.5 x_1$ (slope $+1.5$/yr). When $x_2 = 1$, $\\widehat{\\text{wage}} = 16 + (1.5 + 0.8)x_1 = 16 + 2.3 x_1$ (slope $+2.3$/yr).",
              },
              {
                title: "Compute VIF for the near-duplicate feature",
                body: "$\\mathrm{VIF} = 1 / (1 - 0.96) = 1 / 0.04 = 25$, far above the common warning threshold of $10$, meaning coefficient variance is inflated 25-fold.",
              },
            ],
            answer: "Each year of experience adds $1.5$/hr without a degree and $2.3$/hr with a degree; VIF $= 25$ flags severe multicollinearity.",
            check: "Notice the interaction coefficient $+0.8$ directly measures the difference in slopes between the two groups.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: Matrix OLS, Adjusted R² & VIF Computation",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Fit matrix OLS and compute VIF per predictor in pure NumPy",
            runnable: "python",
            code: `import numpy as np

rng = np.random.default_rng(7)
n = 120
x1 = rng.normal(0, 1, n)
x2 = 0.95 * x1 + rng.normal(0, 0.25, n)  # strongly collinear with x1
y = 3.0 + 2.0 * x1 + 0.0 * x2 + rng.normal(0, 0.8, n)

X = np.column_stack([np.ones(n), x1, x2])
beta, *_ = np.linalg.lstsq(X, y, rcond=None)
resid = y - X @ beta
sse = float(resid @ resid)
sst = float(((y - y.mean()) ** 2).sum())
r2 = 1 - sse / sst
adj_r2 = 1 - (sse / (n - X.shape[1])) / (sst / (n - 1))

def vif_for(col_idx):
    others = np.delete(X, col_idx, axis=1)
    target = X[:, col_idx]
    b, *_ = np.linalg.lstsq(others, target, rcond=None)
    r2_j = 1 - np.sum((target - others @ b) ** 2) / np.sum((target - target.mean()) ** 2)
    return 1.0 / (1.0 - r2_j)

print("beta:", beta.round(3), "| R2:", round(r2, 4), "| Adj R2:", round(adj_r2, 4))
print("VIF(x1):", round(vif_for(1), 2), "| VIF(x2):", round(vif_for(2), 2))`,
            expected: "VIF(x1) and VIF(x2) > 10 due to 0.95 correlation",
          },
        ],
      },
      {
        type: "section",
        title: "5. Common Mistakes & Summary",
        blocks: [
          {
            type: "note",
            tone: "mistake",
            title: "Dropping variables purely because VIF is high when you only care about prediction",
            body: "Multicollinearity inflates individual coefficient standard errors, NOT the fitted prediction $\\hat y$ itself (unless $X^\\top X$ is nearly singular numerically). If your goal is interpretation, resolve collinearity or combine features; if your goal is prediction, Ridge regularization handles correlated features smoothly.",
          },
          {
            type: "summary",
            points: [
              "Multiple regression estimates partial slopes holding other predictors in the model constant.",
              "Residual plots catch non-linearity and heteroscedasticity that summary R² hides.",
              "Adjusted R² penalizes extra predictors; VIF = 1/(1 − Rⱼ²) quantifies multicollinearity.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "ISLP · Chapter 3: Linear Regression", url: "https://www.statlearning.com/" },
              { title: "Berkeley Data 100 · Linear Modeling", url: "https://ds100.org/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "s202-vif-calc",
        type: "number",
        level: "calculation",
        prompt: "Regressing predictor $x_3$ on all other predictors yields $R_3^2 = 0.90$. What is $\\mathrm{VIF}_3$?",
        answer: 10,
        tolerance: 1e-6,
        allowFraction: true,
        explanation: "VIF = 1 / (1 − 0.90) = 1 / 0.10 = 10.",
        hint: "Use VIF_j = 1 / (1 − R_j²).",
      },
      {
        id: "s202-hetero",
        type: "single",
        level: "analysis",
        prompt: "Your Residuals vs. Fitted plot shows residuals fanning out from narrow at low $\\hat y$ to very wide at high $\\hat y$. What is the primary consequence for OLS?",
        options: [
          { id: "h-se", label: "OLS coefficients remain unbiased, but standard errors and p-values are unreliable" },
          { id: "h-bias", label: "OLS coefficients become mathematically undefined" },
          { id: "h-r2", label: "R² becomes negative" },
        ],
        answer: "h-se",
        explanation: "Heteroscedasticity leaves OLS unbiased (assuming E[ε|X]=0) but breaks the constant-variance assumption behind standard error formulas.",
        hint: "Does Var(εᵢ | X) varying break unbiasedness of β̂, or its variance formula?",
      },
      {
        id: "s202-prog-adjr2",
        type: "program",
        level: "application",
        prompt: "Write `adjusted_r2(stats, counts)` where `stats = [sse, sst]` and `counts = [n, p]` ($p$ excludes the intercept), returning Adjusted $R^2 = 1 - \\frac{\\mathrm{SSE}/(n-p-1)}{\\mathrm{SST}/(n-1)}$.",
        starter: `def adjusted_r2(stats, counts):
    sse, sst = stats
    n, p = counts
    return 0.0`,
        functionName: "adjusted_r2",
        cases: [
          { args: [[20, 100], [21, 4]], expected: 0.75 },
          { args: [[10, 100], [101, 10]], expected: 0.8888888888888888 },
        ],
        tolerance: 1e-6,
        explanation: "Subtracting p+1 degrees of freedom penalizes adding uninformative predictors.",
        hint: "Compute 1 - (sse / (n - p - 1)) / (sst / (n - 1)).",
      },
      {
        id: "s202-inter-open",
        type: "open",
        level: "transfer",
        prompt: "Suppose a model predicts exam score as $\\hat y = 50 + 3\\,\\text{hours} + 10\\,\\text{tutor} - 1.5\\,(\\text{hours}\\times\\text{tutor})$. What does the negative interaction term $-1.5$ say in plain language?",
        explanation: "Compare your interpretation against the checkpoints below.",
        hint: "Plug in tutor = 0 and tutor = 1 separately and compare the two slopes on hours.",
        checkpoints: [
          "States that for tutor=0 each extra hour adds 3 points, whereas for tutor=1 each extra hour adds 3 − 1.5 = 1.5 points.",
          "Explains the diminishing marginal return: tutoring raises the baseline (+10 at 0 hours) while flattening the slope wrt self-study hours.",
        ],
      },
    ],
  },

  // ── 7. STAT 202 Chapter 2 ────────────────────────────────────────────────────
  {
    id: "stat202-ch2",
    courseId: "stat202",
    number: 2,
    title: "正则化（Ridge/Lasso）、逻辑回归与 A/B 测试功效",
    english: "Regularization (Ridge/Lasso), Logistic Regression & A/B Testing Power",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "STAT 202 Chapter 1 (OLS and multicollinearity)",
      "STAT 201 hypothesis testing and power",
    ],
    learningObjectives: [
      "Contrast L2 (Ridge) closed-form shrinkage with L1 (Lasso) sparsity",
      "Interpret logistic regression coefficients as log-odds and odds ratios",
      "Compute A/B test sample size and explain why repeated peeking inflates false positives",
    ],
    chineseGuide: {
      why: "在真实世界和算法岗位面试里，标准 OLS 只是起点：特征多且相关时要用 Ridge/Lasso 正则化，目标变成二分类点击/流失时要用 Logistic 回归的赔率比（Odds Ratio），产品上线做决策则离不开 A/B 测试的样本量计算和防偷窥（Peeking）纪律。",
      keyTakeaways: [
        "Ridge 在目标函数加 λ‖β‖₂²，闭式解变成 (XᵀX + λI)⁻¹Xᵀy，即使列共线性严重也永远可逆；Lasso 加 λ‖β‖₁，能把不重要的系数精确压缩到 0。",
        "正则化前必须先标准化特征（Standardize），否则单位大小会不公平地改变惩罚力度；截距项 β₀ 不参与惩罚。",
        "Logistic 回归里 e^(βⱼ) 是 xⱼ 增加 1 单位时\"赔率（Odds = p/(1−p)）\"乘上的倍数。",
        "A/B 测试一边跑一边看 p 值，只要碰到 p<0.05 就提前停掉（Peeking），会让原本 5% 的假阳性率飙升到 25% 以上。",
      ],
      terms: [
        ["Ridge / Lasso", "岭回归 (L2) / 套索回归 (L1)", "给大系数加惩罚以换取更低方差；L2 平滑缩小系数，L1 产生稀疏零系数。"],
        ["Odds Ratio", "赔率比 (e^β)", "特征变化 1 单位后，成功与失败概率比值 p/(1−p) 扩大的倍数。"],
        ["Peeking Problem", "A/B 测试偷窥问题", "未到预设样本量就反复检验并早停，严重抬高第一类错误率。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Ridge vs. Lasso Regularization",
        blocks: [
          {
            type: "paragraph",
            body: "When $p$ is large relative to $n$ or predictors are correlated, OLS overfits training noise and produces wild coefficients. Regularization trades a small controlled **bias** for a large drop in **variance** by adding a penalty on coefficient size.",
          },
          {
            type: "math",
            latex: "\\widehat\\beta_{\\text{ridge}} = (X^\\top X + \\lambda I)^{-1}X^\\top y,\\qquad \\min_\\beta \\frac{1}{2n}\\|y - X\\beta\\|_2^2 + \\lambda \\|\\beta\\|_1",
            caption: "In plain English: adding λI along the diagonal of XᵀX guarantees invertibility and shrinks coefficients toward zero; Lasso replaces squared weights with |βⱼ|, snapping weak features to exact zero.",
          },
          {
            type: "note",
            tone: "warning",
            title: "Standardize features before Ridge or Lasso (and exclude the intercept)",
            body: "Measuring distance in meters vs. kilometers scales coefficients by 1,000×, which completely changes how $\\lambda\\|\\beta\\|$ penalizes them. Always standardize predictors on the training split before fitting Ridge/Lasso, and never penalize the intercept $\\beta_0$.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Logistic Regression: Log-Odds & Odds Ratios",
        blocks: [
          {
            type: "paragraph",
            body: "When $y \\in \\{0, 1\\}$, linear regression can predict impossible probabilities below $0$ or above $1$. Logistic regression models the **log-odds** (logit) linearly and maps it through the sigmoid $\\sigma(z) = \\frac{1}{1+e^{-z}}$:",
          },
          {
            type: "math",
            latex: "\\log\\frac{p(x)}{1-p(x)} = \\beta_0 + \\beta_1 x_1 + \\dots + \\beta_p x_p \\implies \\frac{p(x_1+1)}{1-p(x_1+1)} = e^{\\beta_1}\\cdot\\frac{p(x_1)}{1-p(x_1)}",
            caption: "In plain English: increasing x₁ by 1 unit multiplies the odds p/(1−p) by exp(β₁), NOT the probability p itself.",
          },
        ],
      },
      {
        type: "section",
        title: "3. A/B Testing: Sample Size & Why Peeking Breaks Everything",
        blocks: [
          {
            type: "math",
            latex: "n_{\\text{per group}} \\approx \\frac{2\\,\\sigma^2\\,(z_{1-\\alpha/2} + z_{1-\\beta})^2}{\\Delta^2}",
            caption: "In plain English: for α=0.05 (z=1.96) and 80% power (z=0.84), (1.96+0.84)² ≈ 7.84, so you need roughly 16·σ²/Δ² users per variant.",
          },
          {
            type: "example",
            kind: "statistics",
            level: "application",
            title: "Sizing an A/B test for conversion rate",
            goal: "Estimate users needed per group to detect a $\\Delta = 0.02$ (+2 percentage point) lift from baseline $p_0 = 0.10$ at $\\alpha = 0.05$ and $80\\%$ power.",
            given: "$p_0 = 0.10$, so $\\sigma^2 \\approx p_0(1-p_0) = 0.09$; target lift $\\Delta = 0.02$; $(z_{0.975} + z_{0.80})^2 = (1.96 + 0.84)^2 = 7.84$.",
            assumptions: "Users are randomized independently 50/50 and evaluated once at the pre-planned horizon without early peeking.",
            method: "Plug into $n \\approx 2\\sigma^2(z_{1-\\alpha/2}+z_{1-\\beta})^2 / \\Delta^2$.",
            steps: [
              {
                title: "Evaluate numerator and denominator",
                body: "Numerator: $2(0.09)(7.84) = 1.4112$. Denominator: $0.02^2 = 0.0004$.",
              },
              {
                title: "Divide to get sample size per arm",
                body: "$1.4112 / 0.0004 = 3{,}528$ users per group ($7{,}056$ total).",
              },
            ],
            answer: "Roughly $3{,}528$ users per variant (about $7{,}060$ total).",
            check: "Notice halving the minimum detectable effect to $\\Delta = 0.01$ quadruples sample size to $\\sim 14{,}100$ per arm.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: Ridge Stability & Simulating the Peeking Trap",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "See how peeking 10 times under true H₀ inflates false positives above 5%",
            runnable: "python",
            code: `import numpy as np

rng = np.random.default_rng(123)
experiments = 600
checkpoints = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]
false_positives = 0

for _ in range(experiments):
    a = rng.normal(0, 1, 1000)
    b = rng.normal(0, 1, 1000)  # zero true difference!
    peaked = False
    for n in checkpoints:
        se = np.sqrt(a[:n].var(ddof=1) / n + b[:n].var(ddof=1) / n)
        z = abs(a[:n].mean() - b[:n].mean()) / se
        if z >= 1.96:
            peaked = True
            break
    if peaked:
        false_positives += 1

print("False positive rate with peeking:", round(false_positives / experiments, 3), "(nominal: 0.05)")`,
            expected: "False positive rate with peeking: ~0.18–0.22 (much larger than 0.05)",
          },
        ],
      },
      {
        type: "section",
        title: "5. Common Mistakes & Summary",
        blocks: [
          {
            type: "note",
            tone: "mistake",
            title: "Reading a logistic coefficient β₁ = 0.7 as '+0.7 probability'",
            body: "Since $\\log\\frac{p}{1-p}$ is linear, $\\beta_1 = 0.7$ multiplies the **odds** by $e^{0.7} \\approx 2.01$. Moving from $p = 0.50$ (odds 1) gives odds $2.01 \\to p \\approx 0.67$ (+0.17), whereas moving from $p = 0.90$ changes $p$ by only $+0.048$.",
          },
          {
            type: "summary",
            points: [
              "Ridge adds λI to XᵀX for smooth shrinkage; Lasso uses L1 penalties to select sparse features.",
              "Logistic regression models linear log-odds; exp(βⱼ) is the multiplicative odds ratio.",
              "Pre-register A/B test sample size and avoid unadjusted early peeking.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "ISLP · Chapter 4 (Logistic) & Chapter 6 (Ridge/Lasso)", url: "https://www.statlearning.com/" },
              { title: "Evan Miller · How Not To Run an A/B Test", url: "https://www.evanmiller.org/how-not-to-run-an-ab-test.html" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "s202c2-odds",
        type: "number",
        level: "calculation",
        prompt: "If an email campaign has baseline conversion probability $p = 0.20$ (odds $= 0.25$) and a feature multiplies the odds by $e^{\\beta} = 2$, what is the new conversion probability $p'$?",
        answer: 0.3333333333,
        tolerance: 1e-3,
        allowFraction: true,
        explanation: "New odds = 2 × 0.25 = 0.50. Probability p' = odds / (1 + odds) = 0.5 / 1.5 = 1/3 ≈ 0.3333.",
        hint: "Multiply odds = p/(1−p) by 2, then convert back using p' = odds / (1 + odds).",
      },
      {
        id: "s202c2-ridge-int",
        type: "boolean",
        level: "concept",
        prompt: "When fitting Ridge or Lasso regression, you should standardize all predictors and penalize the intercept $\\beta_0$ with the same $\\lambda$.",
        answer: false,
        explanation: "You should standardize predictors, but NEVER penalize the intercept β₀—penalizing β₀ would depend arbitrarily on shifting y.",
        hint: "Should shifting all y values by +100 change the penalty on slopes?",
      },
      {
        id: "s202c2-mde-scale",
        type: "number",
        level: "application",
        prompt: "An A/B test requires $1{,}000$ users per group to detect a lift of $\\Delta = 0.04$. Holding power, $\\alpha$, and $\\sigma$ fixed, how many users per group are needed to detect $\\Delta = 0.02$?",
        answer: 4000,
        tolerance: 0,
        explanation: "Sample size scales with 1/Δ². Halving Δ multiplies required sample size by 2² = 4 → 4,000 per group.",
        hint: "Look at Δ² in the denominator of the sample-size formula.",
      },
      {
        id: "s202c2-lasso-vs-ridge",
        type: "single",
        level: "analysis",
        prompt: "You have 500 predictors where only 8 truly matter, and you want automatic feature selection (exact zeros). Which penalty fits best?",
        options: [
          { id: "l1", label: "Lasso (L1 penalty)" },
          { id: "l2", label: "Ridge (L2 penalty)" },
          { id: "ols", label: "Unregularized OLS" },
        ],
        answer: "l1",
        explanation: "The sharp corners of the L1 diamond constraint drive weak coefficients to exact zero.",
        hint: "Which penalty produces sparse models with exact zero weights?",
      },
    ],
  },

  // ── 8. ML 201 Chapter 1 ────────────────────────────────────────────────────
  {
    id: "ml201-ch1",
    courseId: "ml201",
    number: 1,
    title: "从零手写机器学习：梯度下降、交叉熵、评估纪律与防泄漏",
    english: "ML From Scratch: Gradient Descent, Cross-Entropy & Leakage-Free Evaluation",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "MATH 101 multivariable chain rule",
      "STAT 202 binary classification odds and evaluation",
    ],
    learningObjectives: [
      "Derive the exact gradient of binary cross-entropy loss for logistic regression",
      "Implement batch gradient descent for logistic regression in pure NumPy",
      "Identify data leakage traps and select PR-AUC vs. accuracy on imbalanced datasets",
    ],
    chineseGuide: {
      why: "大二机器学习课的期中考和 Project 最爱考：手推交叉熵梯度 + 不用 sklearn 从零实现梯度下降 + 揪出代码里的数据泄漏（Data Leakage）。很多初学者调包准确率 99%，结果是因为标准化/缺失值填充用到了测试集，或者类别 99:1 不平衡全猜多数类。",
      keyTakeaways: [
        "逻辑回归配合二元交叉熵损失后，梯度公式出奇干净：∇_w L = (1/n) Xᵀ(p − y)，其中 p = σ(Xw + b)。",
        "任何从数据学统计量的预处理（StandardScaler、均值填充、SMOTE、特征选择），只能在训练集里 fit，验证/测试集只能 transform。",
        "正负样本极度不平衡（如 1% 欺诈检测）时，Accuracy 和甚至 ROC-AUC 都可能虚高，要盯紧 Precision、Recall 和 PR-AUC。",
      ],
      terms: [
        ["Binary Cross-Entropy", "二元交叉熵", "分类任务的标准对数损失：−[y log p + (1−y) log(1−p)]，对自信但答错的样本重罚。"],
        ["Data Leakage", "数据泄漏", "测试集或未来信息渗入训练/预处理阶段，导致离线分数虚高而上线失效。"],
        ["PR-AUC", "精确率-召回率曲线下面积", "在正例极少的类别不平衡场景下，比 ROC-AUC 更敏感可靠的评估指标。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Why Implement ML From Scratch?",
        blocks: [
          {
            type: "paragraph",
            body: "Calling `LogisticRegression().fit(X, y)` takes two lines, yet hides numerical overflow in `exp(-z)`, `log(0)` NaNs, learning-rate instability, and feature scaling effects. Implementing the math yourself in ~20 lines of NumPy turns those black boxes into tools you can debug.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Step-by-Step Derivation: Gradient of Binary Cross-Entropy",
        blocks: [
          {
            type: "sequence",
            kind: "derivation",
            title: "Why ∂L/∂z simplifies cleanly to p − y",
            strategy: "Combine the sigmoid derivative p(1−p) with the cross-entropy derivative −y/p + (1−y)/(1−p).",
            steps: [
              {
                title: "Write single-sample loss and prediction",
                body: "Let $z = w^\\top x + b$ and $p = \\sigma(z) = (1 + e^{-z})^{-1}$. The cross-entropy loss is $L = -y\\log p - (1-y)\\log(1-p)$.",
              },
              {
                title: "Apply the chain rule wrt z",
                body: "Differentiate $L$ wrt $p$, then multiply by $\\frac{dp}{dz} = p(1-p)$:",
                formula: "\\frac{\\partial L}{\\partial z} = \\left(-\\frac{y}{p} + \\frac{1-y}{1-p}\\right) p(1-p) = -y(1-p) + (1-y)p = p - y",
              },
              {
                title: "Average over n samples in matrix form",
                body: "Stacking $n$ rows into $X \\in \\mathbb{R}^{n \\times d}$ and $p = \\sigma(Xw + b)$, the gradients are immediate:",
                formula: "\\nabla_w J = \\frac{1}{n}X^\\top(p - y),\\qquad \\frac{\\partial J}{\\partial b} = \\frac{1}{n}\\sum_{i=1}^n (p_i - y_i)",
              },
            ],
            check: "Notice p − y matches the form of linear regression's residual (ŷ − y), even though p is non-linear!",
          },
        ],
      },
      {
        type: "section",
        title: "3. Data Leakage & Imbalanced Metrics Discipline",
        blocks: [
          {
            type: "note",
            tone: "mistake",
            title: "Three subtle leakage bugs that invalidate university projects",
            body: "1) Fitting `StandardScaler` or imputing medians on the entire dataset before `train_test_split`. 2) Oversampling (`SMOTE`) before splitting, which places near-duplicate clones across train and validation. 3) Including post-outcome columns (e.g., `refund_issued` when predicting `fraud_at_checkout`). Always split FIRST, then put every preprocessing step inside a `Pipeline`.",
          },
          {
            type: "table",
            title: "Choosing classification metrics honestly",
            columns: ["Metric", "Formula", "When It Lies", "When to Use"],
            rows: [
              ["Accuracy", "(TP + TN) / N", "99:1 class imbalance (predicting all 0 gives 99%)", "Only balanced classes with symmetric error costs"],
              ["Precision", "TP / (TP + FP)", "Model flags only 1 ultra-safe case (high precision, awful recall)", "When false alarms are expensive (spam, alerts)"],
              ["Recall", "TP / (TP + FN)", "Model flags everyone as positive (100% recall, awful precision)", "When missing positives is dangerous (disease screening)"],
              ["PR-AUC", "Area under Precision–Recall curve", "Depends on positive base rate (do not compare across datasets)", "Skewed / rare-event detection tasks"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: Pure NumPy Logistic Regression Trainer",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Numerically stable logistic regression trained with gradient descent",
            runnable: "python",
            code: `import numpy as np

def sigmoid(z):
    # Clip to prevent overflow in exp(-z)
    z = np.clip(z, -30.0, 30.0)
    return 1.0 / (1.0 + np.exp(-z))

rng = np.random.default_rng(0)
X_train = rng.normal(size=(160, 2))
y_train = (X_train[:, 0] * 1.8 - X_train[:, 1] * 1.2 + 0.3 > 0).astype(float)

# Fit scaler strictly on training split
mean = X_train.mean(axis=0)
std = X_train.std(axis=0)
X_scaled = (X_train - mean) / std

w = np.zeros(2)
b = 0.0
lr = 0.5
for step in range(200):
    p = sigmoid(X_scaled @ w + b)
    err = p - y_train
    w -= lr * (X_scaled.T @ err) / len(y_train)
    b -= lr * err.mean()

loss = -np.mean(y_train * np.log(p + 1e-12) + (1 - y_train) * np.log(1 - p + 1e-12))
acc = np.mean((p >= 0.5) == y_train)
print("Trained weights:", w.round(3), "bias:", round(b, 3))
print("Final BCE loss:", round(float(loss), 4), "| Train acc:", round(float(acc), 4))`,
            expected: "Final BCE loss < 0.15 | Train acc > 0.95",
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
              "Logistic regression with binary cross-entropy has gradient (1/n) Xᵀ(p − y).",
              "Split train/val/test BEFORE fitting any scaler, imputer, encoder, or feature selector.",
              "On imbalanced classes, inspect Precision, Recall, F1, and PR-AUC rather than accuracy alone.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Stanford CS229 · Supervised Learning Notes", url: "https://cs229.stanford.edu/" },
              { title: "scikit-learn · Common Pitfalls & Data Leakage", url: "https://scikit-learn.org/stable/common_pitfalls.html" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "ml201-bce-grad",
        type: "number",
        level: "calculation",
        prompt: "For a single sample with $x = 2$, label $y = 1$, and predicted probability $p = 0.25$, what is the gradient $\\frac{\\partial L}{\\partial w} = (p - y)x$?",
        answer: -1.5,
        tolerance: 1e-6,
        allowFraction: true,
        explanation: "(p − y)x = (0.25 − 1) × 2 = -0.75 × 2 = -1.5.",
        hint: "Evaluate (p − y) * x.",
      },
      {
        id: "ml201-leakage-true",
        type: "boolean",
        level: "concept",
        prompt: "Computing the mean and standard deviation on the entire dataset before `train_test_split` causes data leakage even if the labels `y` were never touched during scaling.",
        answer: true,
        explanation: "Test feature distributions leak into the training transformation, biasing cross-validation and test scores.",
        hint: "Does the test split ever inform the scaler parameters if you fit before splitting?",
      },
      {
        id: "ml201-prog-bce",
        type: "program",
        level: "application",
        prompt: "Write `bce_sample(probs, labels)` returning the mean binary cross-entropy $-\\frac{1}{n}\\sum [y_i \\ln p_i + (1-y_i)\\ln(1-p_i)]$. Clip `p` into `[1e-12, 1 - 1e-12]` for safety.",
        starter: `import math

def bce_sample(probs, labels):
    total = 0.0
    for p, y in zip(probs, labels):
        p = min(max(p, 1e-12), 1.0 - 1e-12)
        # accumulate -(y * log(p) + (1 - y) * log(1 - p))
    return total / len(labels)`,
        functionName: "bce_sample",
        cases: [
          { args: [[0.5, 0.5], [1, 0]], expected: 0.6931471805599453 },
          { args: [[0.9, 0.1], [1, 0]], expected: 0.10536051565782628 },
        ],
        tolerance: 1e-5,
        explanation: "At p = 0.5, binary cross-entropy equals ln(2) ≈ 0.6931; confident correct predictions push loss near 0.",
        hint: "Use math.log(p) and math.log(1.0 - p) inside the loop.",
      },
      {
        id: "ml201-imbal-open",
        type: "open",
        level: "transfer",
        prompt: "A fraud dataset has 0.5% fraud cases. A model predicts 'not fraud' for every transaction and scores 99.5% accuracy. Why is that useless, and which two metrics would expose the failure immediately?",
        explanation: "Compare your answer against the checkpoints below.",
        hint: "Check how many actual fraud cases are detected (Recall) and what PR-AUC shows.",
        checkpoints: [
          "Notes that predicting all negatives catches 0 actual fraud cases (Recall = 0, Precision undefined/0).",
          "Identifies Recall / F1 / PR-AUC (or Confusion Matrix) as exposing the failure immediately.",
        ],
      },
    ],
  },
];
