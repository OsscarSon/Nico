import {
  exactVocabulary,
  indexVocabulary,
  normalizeVocabulary,
} from "../immersion/search";
import type { VocabularyDomain, VocabularySense } from "../immersion/vocabulary";
import { universityChapters, universityCourses } from "./index";

type GlossarySeed = {
  slug: string;
  term: string;
  pos: string;
  zh: string;
  en: string;
  ex: string;
  aliases?: string[];
  domain?: VocabularyDomain;
};

const SOURCE = [
  {
    title: "Nico University DS & AI Prep",
    url: "https://github.com/OsscarSon/Nico",
  },
];

const SEEDS: GlossarySeed[] = [
  { slug: "consequently", term: "consequently", pos: "adv.", zh: "因此；结果是", en: "As a logical or causal result of the preceding step.", ex: "The Hessian is negative; consequently, the point cannot be a strict minimum." },
  { slug: "arbitrary", term: "arbitrary", pos: "adj.", zh: "任意的；不限取值的", en: "Chosen freely without any extra restriction within a domain.", ex: "Take an arbitrary vector x in R^n to verify the identity." },
  { slug: "tractable", term: "tractable", pos: "adj.", zh: "可求解的；计算上可行的", en: "Solvable within reasonable time and memory using practical algorithms.", ex: "Replacing the exact posterior with a Gaussian makes variational inference tractable." },
  { slug: "intractable", term: "intractable", pos: "adj.", zh: "难解的；计算不可行的", en: "Requiring exponentially large compute or closed-form integrals with no analytical solution.", ex: "Marginalizing over all latent states in a deep network is intractable." },
  { slug: "monotonic", term: "monotonic", pos: "adj.", zh: "单调的（始终不降或始终不升）", en: "Moving consistently in one direction without reversing slope.", ex: "ReLU is monotonic, so larger pre-activations never decrease output." },
  { slug: "mitigate", term: "mitigate", pos: "v.", zh: "缓解；减轻（过拟合或风险）", en: "Reduce the severity or impact of a failure mode.", ex: "Weight decay and early stopping mitigate overfitting on small datasets." },
  { slug: "leverage", term: "leverage", pos: "v./n.", zh: "利用；杠杆作用（极端样本对拟合的拉力）", en: "Make effective use of a property; in regression, influence of extreme-x points.", ex: "High-leverage outliers near x = 9 pull the OLS slope toward themselves." },
  { slug: "empirical", term: "empirical", pos: "adj.", zh: "经验的；基于真实观测数据的", en: "Measured or estimated from observed samples rather than pure theory.", ex: "Training loss tracks empirical risk computed on the training sample." },
  { slug: "asymptotic", term: "asymptotic", pos: "adj.", zh: "渐近的（样本或规模趋于无穷时）", en: "Describing behavior as n grows toward infinity.", ex: "Merge sort has asymptotic complexity O(n log n)." },
  { slug: "invariant", term: "invariant", pos: "adj./n.", zh: "不变的；循环/变换不变量", en: "A quantity or logical condition that remains unchanged across steps.", ex: "Maintenance preserves the loop invariant on every iteration." },
  { slug: "canonical", term: "canonical", pos: "adj.", zh: "规范的；标准约定的", en: "Standardized, simplest, or accepted convention.", ex: "Logit is the canonical link function for Bernoulli GLMs." },
  { slug: "heuristic", term: "heuristic", pos: "n./adj.", zh: "启发式方法；经验法则", en: "A fast practical rule that works well in common cases without worst-case optimality guarantees.", ex: "Standardizing features before SGD is a standard optimization heuristic." },
  { slug: "conversely", term: "conversely", pos: "adv.", zh: "反过来；反之亦然", en: "Stating the opposite logical direction or reverse statement.", ex: "Convexity implies global optima; conversely, non-convex nets can hit saddle points." },
  { slug: "rigorously", term: "rigorously", pos: "adv.", zh: "严格地（不跳步地证明）", en: "With formal precision and explicit assumptions rather than hand-waving.", ex: "We prove the bound rigorously using Markov's inequality." },
  { slug: "iteratively", term: "iteratively", pos: "adv.", zh: "迭代地；逐步逼近地", en: "Repeating an update step until convergence criteria are met.", ex: "Gradient descent updates parameters iteratively along -grad f." },
  { slug: "stratified", term: "stratified", pos: "adj.", zh: "分层的（保持各类别比例）", en: "Partitioned so each split keeps the original class or subgroup proportions.", ex: "Use stratified cross-validation when positive fraud cases are rare." },
  { slug: "unbiased", term: "unbiased", pos: "adj.", zh: "无偏的（期望值等于真实参数）", en: "Having expected value equal to the true unknown parameter.", ex: "Sample variance divides by n - 1 to remain an unbiased estimator." },
  { slug: "stationary", term: "stationary", pos: "adj.", zh: "平稳的；驻定的（导数为零或分布不随时间变）", en: "Not changing distribution over time, or having zero gradient.", ex: "Differencing a random walk turns it into a stationary series." },
  { slug: "deterministic", term: "deterministic", pos: "adj.", zh: "确定性的（无随机性）", en: "Always producing the identical output given identical inputs.", ex: "Fixing the random seed makes data splitting deterministic." },
  { slug: "stochastic", term: "stochastic", pos: "adj.", zh: "随机的；含抽样波动的", en: "Involving random sampling or probabilistic transitions.", ex: "Stochastic gradient descent estimates gradients from mini-batches." },
  { slug: "sparse", term: "sparse", pos: "adj.", zh: "稀疏的（绝大多数元素为零）", en: "Containing mostly zero entries with only a few nonzeros.", ex: "L1 Lasso regularization encourages sparse feature weights." },
  { slug: "convex", term: "convex", pos: "adj.", zh: "凸的（碗状无局部陷阱）", en: "Having chord segments lie on or above the function graph so any local minimum is global.", ex: "Logistic regression loss is strictly convex with L2 regularization." },
  { slug: "orthogonal", term: "orthogonal", pos: "adj.", zh: "正交的；互相垂直（点积为零）", en: "Perpendicular with zero inner product u^T v = 0.", ex: "Eigenvectors of distinct eigenvalues of a symmetric matrix are orthogonal." },
  { slug: "collinear", term: "collinear", pos: "adj.", zh: "共线的（线性相关的）", en: "Linearly dependent so one feature nearly equals a combination of others.", ex: "Highly collinear features cause X^T X to become nearly singular." },
  { slug: "confounding", term: "confounding", pos: "n./adj.", zh: "混杂（同时影响自变量与结果的第三变量）", en: "A hidden variable influencing both treatment and outcome, creating spurious correlation.", ex: "Disease severity acts as a confounding factor in Simpson's paradox." },
  { slug: "counterfactual", term: "counterfactual", pos: "n./adj.", zh: "反事实的（假设未发生干预时会怎样）", en: "The potential outcome that would have occurred under an alternative action.", ex: "Causal inference estimates the unobserved counterfactual baseline." },
  { slug: "residual", term: "residual", pos: "n.", zh: "残差（真实值减预测值）", en: "Observed target minus model prediction (y - y_hat).", ex: "Plot residual vs. fitted values to spot heteroscedasticity." },
  { slug: "marginal", term: "marginal", pos: "adj.", zh: "边缘的（对其余变量求和/积分）", en: "Obtained by summing or integrating out other joint variables.", ex: "Sum the joint PMF across columns to get the marginal distribution of X." },
  { slug: "conditional", term: "conditional", pos: "adj.", zh: "条件的（给定已知事件或特征后）", en: "Evaluated after restricting to a known event or conditioning variable.", ex: "P(A | B) measures the conditional probability given event B." },
  { slug: "posterior", term: "posterior", pos: "n./adj.", zh: "后验（看到数据并更新后的分布）", en: "Updated probability distribution after observing evidence via Bayes' rule.", ex: "With Beta(2, 8) prior and 3/5 successes, the posterior is Beta(5, 10)." },
  { slug: "prior", term: "prior", pos: "n./adj.", zh: "先验（看数据之前的初始信念）", en: "Belief distribution over parameters before seeing the current dataset.", ex: "Gaussian priors correspond algebraically to L2 ridge penalties." },
  { slug: "convergence", term: "convergence", pos: "n.", zh: "收敛（逐步趋近稳定极限或最优解）", en: "Approaching a finite limit or stationary solution as steps grow.", ex: "Choosing learning rate < 2/L guarantees convergence on quadratics." },
  { slug: "divergence", term: "divergence", pos: "n.", zh: "发散；散度（分布差异或迭代爆炸）", en: "Growing unboundedly during iteration, or measuring discrepancy between distributions.", ex: "KL divergence measures asymmetric information loss from Q to P." },
  { slug: "regularization", term: "regularization", pos: "n.", zh: "正则化（对复杂度加惩罚防过拟合）", en: "Adding a complexity penalty term to loss to improve generalization.", ex: "L2 regularization stabilizes ill-conditioned least squares." },
  { slug: "generalization", term: "generalization", pos: "n.", zh: "泛化能力（在未见新数据上的表现）", en: "Performance of a trained model on unseen test data.", ex: "Evaluation leakage ruins estimates of true generalization." },
  { slug: "overfitting", term: "overfitting", pos: "n.", zh: "过拟合（死记训练噪声导致泛化下降）", en: "Fitting random noise in training data, hurting out-of-sample accuracy.", ex: "High-degree polynomials suffer severe overfitting without regularization." },
  { slug: "latency", term: "latency", pos: "n.", zh: "延迟（单次请求响应耗时）", en: "Time elapsed from sending a request to receiving its response.", ex: "Monitor p95 latency rather than mean latency in model serving." },
  { slug: "throughput", term: "throughput", pos: "n.", zh: "吞吐量（单位时间处理的请求或样本数）", en: "Total volume of tasks or records completed per unit time.", ex: "Async I/O raises batch API throughput under network waits." },
  { slug: "idempotent", term: "idempotent", pos: "adj.", zh: "幂等的（重复执行多次结果完全一样）", en: "Producing the same final state whether executed once or multiple times.", ex: "Use idempotent UPSERT keys so ETL retries do not duplicate rows." },
  { slug: "benchmark", term: "benchmark", pos: "n./v.", zh: "基准线；基准测试", en: "A standard reference task or baseline used for objective comparison.", ex: "Compare gradient-boosted trees against a logistic regression benchmark." },
  { slug: "ablation", term: "ablation", pos: "n.", zh: "消融实验（逐一移除模块验证贡献）", en: "Systematically removing or disabling components to measure each part's impact.", ex: "An ablation study confirms residual skips drive deep ResNet gains." },
  { slug: "baseline", term: "baseline", pos: "n.", zh: "基线模型；对比参照物", en: "A simple, solid reference model built first before complex methods.", ex: "Every ML project needs a clean stratified baseline first." },
  { slug: "caveat", term: "caveat", pos: "n.", zh: "重要前提声明；局限提醒", en: "A warning or condition under which a conclusion may fail to hold.", ex: "State multicollinearity caveats before interpreting OLS weights." },
  { slug: "surrogate", term: "surrogate", pos: "n./adj.", zh: "替代函数；代理指标", en: "An easier-to-optimize approximation substituted for an intractable target.", ex: "Cross-entropy is a smooth surrogate for non-differentiable 0-1 classification loss." },
  { slug: "proportional", term: "proportional", pos: "adj.", zh: "成比例的", en: "Scaling linearly with another quantity up to a constant factor.", ex: "Required A/B sample size is proportional to 1 / MDE^2." },
  { slug: "discrepancy", term: "discrepancy", pos: "n.", zh: "差异；不一致", en: "An unexpected mismatch between two measurements or distributions.", ex: "Population Stability Index detects covariate discrepancy over time." },
  { slug: "extrapolate", term: "extrapolate", pos: "v.", zh: "外推（超出已有观测范围预测）", en: "Predicting outside the range of observed training inputs.", ex: "Linear models often fail dangerously when extrapolating far beyond training x." },
  { slug: "interpolate", term: "interpolate", pos: "v.", zh: "内插（在已知数据点之间估计）", en: "Estimating intermediate values inside the observed data hull.", ex: "Convex combinations theta*x + (1-theta)*y interpolate between x and y." },
  { slug: "partition", term: "partition", pos: "n./v.", zh: "划分；分区（不重不漏切分集合）", en: "Split a set into mutually disjoint, exhaustive subsets.", ex: "SQL window functions partition rows before assigning ROW_NUMBER()." },
  { slug: "permutation", term: "permutation", pos: "n.", zh: "排列；随机置换", en: "A reordering of elements in a finite sequence.", ex: "Permutation importance measures accuracy drop after shuffling one column." },
  { slug: "recurrence", term: "recurrence", pos: "n.", zh: "递推关系；递归方程", en: "Equation expressing T(n) in terms of smaller subproblem sizes.", ex: "Solve divide-and-conquer recurrences using the Master Theorem." },
  { slug: "contradiction", term: "contradiction", pos: "n.", zh: "反证（推导出现逻辑矛盾）", en: "Proof strategy showing that negating the claim forces an impossibility.", ex: "Prove sqrt(2) is irrational by contradiction." },
  { slug: "induction", term: "induction", pos: "n.", zh: "数学归纳法", en: "Proving base case plus inductive step from smaller sizes to n.", ex: "Use strong induction to prove every n-node tree has n - 1 edges." },
  { slug: "bijection", term: "bijection", pos: "n.", zh: "双射（一一对应）", en: "A one-to-one and onto mapping pairing two sets with equal cardinality.", ex: "Counting subsets equals counting binary strings via bijection." },
  { slug: "corollary", term: "corollary", pos: "n.", zh: "推论（从定理直接推出的结论）", en: "A statement following directly from a proven theorem.", ex: "An even count of odd-degree nodes is a corollary of the Handshaking Lemma." },
  { slug: "lemma", term: "lemma", pos: "n.", zh: "引理（辅助核心定理证明的小定理）", en: "A helper theorem proved as a stepping stone toward a main result.", ex: "The Handshaking Lemma underpins many graph parity arguments." },
  { slug: "axiom", term: "axiom", pos: "n.", zh: "公理（不需证明的基本出发点）", en: "A foundational rule taken as true without further proof.", ex: "Kolmogorov's axioms define valid probability spaces." },
  { slug: "threshold", term: "threshold", pos: "n.", zh: "阈值（分类或判决临界值）", en: "Cutoff value turning continuous scores into discrete decisions.", ex: "Tune the precision-recall decision threshold on the validation split." },
  { slug: "calibration", term: "calibration", pos: "n.", zh: "概率校准（预测 0.8 时真有 80% 为正）", en: "Alignment between predicted probabilities and empirical positive frequencies.", ex: "Accuracy ignores whether model probabilities have good calibration." },
  { slug: "imputation", term: "imputation", pos: "n.", zh: "缺失值填补", en: "Replacing missing entries with estimated values inside training folds.", ex: "Fit median imputation strictly on training folds to avoid leakage." },
  { slug: "truncation", term: "truncation", pos: "n.", zh: "截断（保留前 k 阶或设定上下界）", en: "Discarding trailing terms, small singular values, or extreme values.", ex: "Eckart-Young bounds exact error of rank-k SVD truncation." },
  { slug: "quantization", term: "quantization", pos: "n.", zh: "量化（高精度浮点压缩为低比特）", en: "Representing continuous weights or values in lower-bit integer precision.", ex: "Q-LoRA combines 4-bit quantization with low-rank adapters." },
  { slug: "bottleneck", term: "bottleneck", pos: "n.", zh: "性能瓶颈（限制整体速度的关键环节）", en: "The slowest component restricting overall pipeline speed.", ex: "Disk I/O rather than GPU compute is often the training bottleneck." },
  { slug: "granularity", term: "granularity", pos: "n.", zh: "粒度（每行数据代表的最小对象）", en: "Level of detail represented by a single row or unit in a table.", ex: "Joining order granularity with line-item granularity doubles revenue." },
  { slug: "robust", term: "robust", pos: "adj.", zh: "稳健的；抗异常值或扰动的", en: "Insensitive to outliers, noise, or mild assumption violations.", ex: "Median and IQR are robust summary statistics compared to mean and SD." },
  { slug: "salient", term: "salient", pos: "adj.", zh: "显著的；最突出的", en: "Most noticeable, important, or predictive in a context.", ex: "SHAP values highlight the most salient features driving a prediction." },
  { slug: "spurious", term: "spurious", pos: "adj.", zh: "虚假的（看似相关实则无因果）", en: "Coincidental or confounded relationship lacking true causal link.", ex: "Testing 20 null metrics produces spurious significant p-values." },
  { slug: "degradation", term: "degradation", pos: "n.", zh: "性能退化（指标下降）", en: "Loss in accuracy, latency, or convergence quality.", ex: "Residual skip connections fix deep plain network degradation." },
  { slug: "differentiable", term: "differentiable", pos: "adj.", zh: "可微的（能求导数或梯度）", en: "Admitting a well-defined derivative or gradient everywhere of interest.", ex: "Smooth loss objectives are differentiable for backpropagation." },
  { slug: "non-parametric", term: "non-parametric", pos: "adj.", zh: "非参数的（不强假设正态分布等固定形式）", en: "Making minimal distributional shape assumptions about the population.", ex: "Mann-Whitney U is a non-parametric alternative to the t-test." },
  { slug: "homoscedasticity", term: "homoscedasticity", pos: "n.", zh: "同方差性（残差波动幅度处处一致）", en: "Assumption that error variance stays constant across all feature values.", ex: "Fan-shaped residuals violate OLS homoscedasticity." },
  { slug: "heteroscedasticity", term: "heteroscedasticity", pos: "n.", zh: "异方差性（残差方差随 x 变化）", en: "Non-constant residual variance across predictor levels.", ex: "Heteroscedasticity leaves OLS unbiased but breaks standard error CIs." },
  { slug: "multicollinearity", term: "multicollinearity", pos: "n.", zh: "多重共线性（特征之间高度线性相关）", en: "Strong linear correlation among predictors inflating coefficient variance.", ex: "Compute VIF to diagnose severe multicollinearity in regression." },
  { slug: "autocorrelation", term: "autocorrelation", pos: "n.", zh: "自相关（序列不同时间步之间的相关性）", en: "Correlation between a time series and lagged versions of itself.", ex: "Check ACF and PACF plots for residual autocorrelation in ARIMA." },
  { slug: "interpretability", term: "interpretability", pos: "n.", zh: "可解释性（能说清模型为何这样预测）", en: "Degree to which a human can understand how inputs drive predictions.", ex: "Linear coefficients offer clearer interpretability than deep MLPs." },
  { slug: "reproducibility", term: "reproducibility", pos: "n.", zh: "可复现性（固定环境与种子可得相同结果）", en: "Ability for others to re-run code/data and obtain identical findings.", ex: "Pinning packages and DVC dataset hashes ensures reproducibility." },
  { slug: "converge", term: "converge", pos: "v.", zh: "收敛；趋近极限", en: "Approach a stable solution or finite value over repeated steps.", ex: "Newton's method can converge quadratically near the root." },
  { slug: "diverge", term: "diverge", pos: "v.", zh: "发散；不收敛", en: "Grow without bound or fail to settle to a limit.", ex: "Gradient descent iterations diverge when lr > 2 / L." },
  { slug: "minimize", term: "minimize", pos: "v.", zh: "最小化（求最小值）", en: "Find inputs that yield the smallest objective value.", ex: "Ridge minimizes squared error plus an L2 weight penalty." },
  { slug: "maximize", term: "maximize", pos: "v.", zh: "最大化（求最大值）", en: "Find inputs that achieve the largest objective value.", ex: "MLE chooses parameters that maximize data log-likelihood." },
  { slug: "approximate", term: "approximate", pos: "v./adj.", zh: "近似；近似的", en: "Estimate closely without requiring an exact closed form.", ex: "Central finite differences approximate analytical derivatives." },
  { slug: "variance", term: "variance", pos: "n.", zh: "方差（数据或估计的波动平方均值）", en: "Expected squared deviation from the mean; sensitivity to sample changes.", ex: "Random forests lower prediction variance by averaging trees." },
  { slug: "bias", term: "bias", pos: "n.", zh: "偏差；截距项（模型系统性误差或神经网络偏置）", en: "Systematic offset from true values, or the intercept term in a neuron.", ex: "Balancing bias and variance prevents underfitting and overfitting." },
  { slug: "gradient", term: "gradient", pos: "n.", zh: "梯度（偏导数组成的最速上升方向向量）", en: "Vector of partial derivatives pointing in steepest ascent direction.", ex: "Follow the negative gradient to decrease loss locally." },
];

function domainFromCourseId(courseId: string): VocabularyDomain {
  if (courseId.startsWith("math")) return "mathematics";
  if (courseId.startsWith("stat")) return "statistics";
  if (courseId.startsWith("ml") || courseId.startsWith("dl")) return "ai";
  if (courseId === "cs201") return "algorithms";
  if (courseId === "cs101") return "programming";
  if (courseId === "se201") return "software";
  if (courseId === "tool102") return "systems";
  if (courseId === "tool103") return "academic";
  return "data-science";
}

export const academicEnglishGlossary: VocabularySense[] = SEEDS.map((s) => ({
  id: `uni-acad-${s.slug}`,
  term: s.term,
  domain: s.domain ?? "academic",
  partOfSpeech: s.pos,
  definitionEn: s.en,
  meaningZh: s.zh,
  aliases: s.aliases ?? [],
  exampleEn: s.ex,
  relatedSenseIds: [],
  topicIds: [],
  sources: SOURCE,
  reviewStatus: "editorial-reviewed",
  revision: 1,
}));

export function canonicalGlossaryKey(text: string): string {
  return normalizeVocabulary(text.replace(/[/\-–—]+/g, " "))
    .replace(/\s+problem$/, "")
    .trim();
}

const HEADWORD_RENAMES: Readonly<Record<string, string>> = {
  "1 / √d_k Scaling": "Scaled Dot-Product Attention",
};

export function buildUniversityGlossaryEntries(): VocabularySense[] {
  const seen = new Set<string>();
  const seenCanon = new Set<string>();
  const out: VocabularySense[] = [];

  for (const sense of academicEnglishGlossary) {
    seen.add(`${normalizeVocabulary(sense.term)}|${sense.domain}`);
    seenCanon.add(canonicalGlossaryKey(sense.term));
    out.push(sense);
  }

  let idx = 0;
  for (const ch of universityChapters) {
    const domain = domainFromCourseId(ch.courseId);
    for (const [rawTerm, zh, desc] of ch.chineseGuide.terms) {
      const stripped = rawTerm.replace(/`/g, "").replace(/\([^)]*\)/g, "").trim();
      const renamed = HEADWORD_RENAMES[stripped];
      const cleanTerm = renamed ?? stripped;
      if (!cleanTerm || cleanTerm.length > 120) continue;
      if (!renamed && (/[√_^=\\$<>]/.test(cleanTerm) || /^\d+$/.test(cleanTerm))) continue;
      const key = `${normalizeVocabulary(cleanTerm)}|${domain}`;
      const canon = canonicalGlossaryKey(cleanTerm);
      if (seen.has(key) || (canon && seenCanon.has(canon))) continue;
      seen.add(key);
      if (canon) seenCanon.add(canon);
      idx += 1;
      const slug = cleanTerm
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60);
      const rawNoTick = rawTerm.replace(/`/g, "").trim();
      const aliases = rawNoTick !== cleanTerm ? [rawNoTick] : [];
      out.push({
        id: `uni-term-${idx}-${slug || "item"}`,
        term: cleanTerm,
        domain,
        definitionEn: `${rawTerm} — Key concept from ${ch.english} (${ch.title}). 中文说明：${desc}`,
        meaningZh: zh.slice(0, 155),
        aliases,
        exampleEn: `Covered in ${ch.courseId.toUpperCase()} Chapter ${ch.number}: ${ch.english}.`,
        relatedSenseIds: [],
        topicIds: [],
        sources: SOURCE,
        reviewStatus: "editorial-reviewed",
        revision: 1,
      });
    }
  }

  return out;
}

export function mergeVocabularyEntries(
  base: readonly VocabularySense[],
  extras: readonly VocabularySense[],
): VocabularySense[] {
  const seenKey = new Set(
    base.map((s) => `${normalizeVocabulary(s.term)}|${s.domain}`),
  );
  const seenCanon = new Set<string>();
  for (const s of base) {
    const c = canonicalGlossaryKey(s.term);
    if (c) seenCanon.add(c);
    for (const a of s.aliases) {
      const ca = canonicalGlossaryKey(a);
      if (ca) seenCanon.add(ca);
    }
  }
  const seenId = new Set(base.map((s) => s.id));
  const merged = [...base];
  for (const item of extras) {
    const key = `${normalizeVocabulary(item.term)}|${item.domain}`;
    const canon = canonicalGlossaryKey(item.term);
    const aliasCanons = item.aliases.map(canonicalGlossaryKey).filter(Boolean);
    if (
      seenKey.has(key) ||
      seenId.has(item.id) ||
      (canon && seenCanon.has(canon)) ||
      aliasCanons.some((ac) => seenCanon.has(ac))
    ) {
      continue;
    }
    seenKey.add(key);
    if (canon) seenCanon.add(canon);
    seenId.add(item.id);
    merged.push(item);
  }
  return merged;
}

function candidateLookupForms(rawText: string): string[] {
  const cleaned = rawText
    .replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "")
    .trim();
  const base = normalizeVocabulary(cleaned);
  if (!base) return [];
  const candidates = new Set<string>([cleaned, base]);

  if (base.length > 4 && base.endsWith("ies")) {
    candidates.add(base.slice(0, -3) + "y");
  }
  if (base.length > 4 && base.endsWith("ces")) {
    candidates.add(base.slice(0, -3) + "x");
  }
  if (base.length > 4 && base.endsWith("es")) {
    candidates.add(base.slice(0, -2));
    candidates.add(base.slice(0, -1));
  }
  if (base.length > 3 && base.endsWith("s") && !base.endsWith("ss")) {
    candidates.add(base.slice(0, -1));
  }
  if (base.length > 4 && base.endsWith("ied")) {
    candidates.add(base.slice(0, -3) + "y");
  }
  if (base.length > 4 && base.endsWith("ed")) {
    candidates.add(base.slice(0, -2));
    candidates.add(base.slice(0, -1));
  }
  if (base.length > 5 && base.endsWith("ing")) {
    candidates.add(base.slice(0, -3));
    candidates.add(base.slice(0, -3) + "e");
  }
  return [...candidates];
}

export function lookupOfflineTerm(
  index: ReturnType<typeof indexVocabulary>,
  rawText: string,
  domain?: VocabularyDomain,
  topic?: string,
  context?: string,
): VocabularySense[] {
  for (const candidate of candidateLookupForms(rawText)) {
    const hits = exactVocabulary(index, candidate, domain, topic, context);
    if (hits.length > 0) return hits;
  }
  return [];
}

export type UniversityChapterRef = {
  chapterId: string;
  courseId: string;
  courseCode: string;
  number: number;
  english: string;
  title: string;
};

export function buildUniversityChapterLinks(
  entries: readonly VocabularySense[],
): Map<string, UniversityChapterRef[]> {
  const courseCodeById = new Map(universityCourses.map((c) => [c.id, c.code]));
  const termToRefs = new Map<string, UniversityChapterRef[]>();
  const canonToRefs = new Map<string, UniversityChapterRef[]>();

  const pushRef = (map: Map<string, UniversityChapterRef[]>, key: string, ref: UniversityChapterRef) => {
    if (!key) return;
    const list = map.get(key) ?? [];
    if (!list.some((item) => item.chapterId === ref.chapterId)) {
      list.push(ref);
      map.set(key, list);
    }
  };

  const addRef = (rawKey: string, ref: UniversityChapterRef) => {
    pushRef(termToRefs, normalizeVocabulary(rawKey), ref);
    pushRef(canonToRefs, canonicalGlossaryKey(rawKey), ref);
  };

  for (const ch of universityChapters) {
    const ref: UniversityChapterRef = {
      chapterId: ch.id,
      courseId: ch.courseId,
      courseCode: courseCodeById.get(ch.courseId) ?? ch.courseId.toUpperCase(),
      number: ch.number,
      english: ch.english,
      title: ch.title,
    };
    for (const [rawTerm] of ch.chineseGuide.terms) {
      const noTick = rawTerm.replace(/`/g, "").trim();
      const clean = noTick.replace(/\([^)]*\)/g, "").trim();
      const renamed = HEADWORD_RENAMES[clean];
      addRef(noTick, ref);
      addRef(clean, ref);
      if (renamed) addRef(renamed, ref);
      for (const match of noTick.matchAll(/\(([^)]+)\)/g)) {
        const inner = match[1]?.trim() ?? "";
        if (inner && inner.length <= 40) addRef(inner, ref);
      }
    }
  }

  const out = new Map<string, UniversityChapterRef[]>();
  for (const sense of entries) {
    const keys = [
      sense.term,
      ...sense.aliases,
      ...(sense.abbreviation ? [sense.abbreviation] : []),
    ];
    const refs: UniversityChapterRef[] = [];
    const seenChapter = new Set<string>();
    for (const key of keys) {
      const hits = [
        ...(termToRefs.get(normalizeVocabulary(key)) ?? []),
        ...(canonToRefs.get(canonicalGlossaryKey(key)) ?? []),
      ];
      for (const hit of hits) {
        if (seenChapter.has(hit.chapterId)) continue;
        seenChapter.add(hit.chapterId);
        refs.push(hit);
      }
    }
    if (refs.length > 0) out.set(sense.id, refs);
  }
  return out;
}
