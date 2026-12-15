export type UniversitySimulatorId =
  | "sim-math101"
  | "sim-math102"
  | "sim-math103"
  | "sim-stat101"
  | "sim-stat201"
  | "sim-stat202"
  | "sim-dl301"
  | "sim-tool103";

export interface UniversitySimulatorSpec {
  id: UniversitySimulatorId;
  courseId: string;
  code: string;
  title: string;
  english: string;
  estimatedMinutes: number;
  intuition: string;
  summary: string;
  challengePrompt: string;
  takeaways: string[];
}

export const universitySimulators: UniversitySimulatorSpec[] = [
  {
    id: "sim-math101",
    courseId: "math101",
    code: "SIM 01",
    title: "梯度下降步长与发散临界实验",
    english: "Gradient Descent & Step-Size Divergence",
    estimatedMinutes: 8,
    intuition:
      "On a quadratic bowl f(x) = 3(x - 1)^2 + 1 with curvature L = 6, the gradient step x_{t+1} = x_t - lr * 6(x_t - 1) multiplies the distance to x* = 1 by (1 - 6 * lr) every iteration. When lr crosses 2 / L = 0.333, the multiplier exceeds 1 in magnitude and iterates explode instead of converging.",
    summary:
      "Adjust learning rate, initial position, and iteration count to observe monotonic convergence, damped oscillation, and step-size divergence.",
    challengePrompt:
      "Find a stable learning rate and step count so that the trajectory does not diverge and ends with |grad| < 0.05.",
    takeaways: [
      "The maximum stable step size for L-smooth convex objectives is strictly below 2 / L.",
      "For 1 / L < lr < 2 / L, iterates overshoot the minimum and zig-zag with shrinking amplitude.",
      "Smaller learning rates remain stable but require more steps to reach the same gradient tolerance.",
    ],
  },
  {
    id: "sim-math102",
    courseId: "math102",
    code: "SIM 02",
    title: "2×2 矩阵变换、特征值与条件数沙盘",
    english: "2×2 Matrix Transformation, Eigenvalues & Condition Number",
    estimatedMinutes: 10,
    intuition:
      "A 2×2 matrix maps the unit square to a parallelogram whose signed area equals det(M). Symmetric positive-definite (SPD) matrices stretch space along orthogonal eigenvectors with positive eigenvalues, and the condition number lambda_1 / lambda_2 measures how elongated the ellipse becomes.",
    summary:
      "Edit the four entries of a 2×2 matrix to inspect transformed basis vectors, determinant area, eigenvalues, SPD status, and condition number.",
    challengePrompt:
      "Construct a symmetric positive-definite (SPD) 2×2 matrix with det(M) >= 4 and condition number <= 3.",
    takeaways: [
      "Symmetry (b = c) guarantees real eigenvalues and orthogonal eigenvectors.",
      "Positive definiteness requires both eigenvalues to be strictly positive so quadratic forms stay bowl-shaped.",
      "High condition numbers stretch loss contours into narrow valleys that slow gradient descent.",
    ],
  },
  {
    id: "sim-math103",
    courseId: "math103",
    code: "SIM 03",
    title: "图二染色最大割与握手定理交互器",
    english: "Graph 2-Coloring Max-Cut & Handshaking Explorer",
    estimatedMinutes: 8,
    intuition:
      "In any undirected graph, the sum of all vertex degrees equals twice the number of edges (Handshaking Lemma), forcing an even count of odd-degree vertices. Partitioning vertices into two colors turns every bichromatic edge into a cut edge; bipartite K_{3,3} achieves a full cut of all 9 edges.",
    summary:
      "Toggle node colors on a 6-node, 9-edge K_{3,3} network to inspect vertex degrees and maximize cut edges.",
    challengePrompt:
      "Assign 0/1 colors to the 6 nodes so that at least 6 of the 9 edges cross between the two color groups.",
    takeaways: [
      "Every edge contributes +1 to each endpoint's degree, so sum(deg) = 2|E| always holds.",
      "A bipartite graph admits a 2-coloring where 100% of edges are cut edges.",
      "Max-Cut on general graphs is NP-hard, yet simple local color flips quickly improve cut size.",
    ],
  },
  {
    id: "sim-stat101",
    courseId: "stat101",
    code: "SIM 04",
    title: "中心极限定理与标准误收敛模拟",
    english: "Central Limit Theorem & Standard Error Convergence",
    estimatedMinutes: 8,
    intuition:
      "Even when individual observations come from a skewed Exponential(1) or flat Uniform(0,1) distribution, the sample mean averages out extremes. Across 240 repeated trials, the sampling histogram becomes bell-shaped and its standard error shrinks at rate sigma / sqrt(n).",
    summary:
      "Switch between Uniform and Exponential populations and vary sample size n across 240 deterministic trials.",
    challengePrompt:
      "Choose a population and sample size n <= 25 such that the theoretical standard error reaches <= 0.20.",
    takeaways: [
      "The Central Limit Theorem governs the distribution of sample averages, not individual raw points.",
      "Doubling precision (halving standard error) requires quadrupling the sample size n.",
      "Skewed populations need larger n than symmetric ones before the bell curve looks clean.",
    ],
  },
  {
    id: "sim-stat201",
    courseId: "stat201",
    code: "SIM 05",
    title: "Beta-Binomial 贝叶斯更新与检验功效",
    english: "Beta-Binomial Posterior & Statistical Power Explorer",
    estimatedMinutes: 10,
    intuition:
      "Conjugate Beta(alpha_0, beta_0) priors update to Beta(alpha_0 + k, beta_0 + n - k) simply by adding observed successes and failures. Meanwhile, frequentist A/B test power rises with sample size per arm and effect size MDE.",
    summary:
      "Tune prior pseudo-counts, observed conversions, minimum detectable effect (MDE), and per-arm sample size.",
    challengePrompt:
      "Configure a strict experiment with MDE <= 0.05 and per-arm N <= 3500 that still achieves statistical power >= 0.80.",
    takeaways: [
      "Prior alpha_0 and beta_0 act like pseudo-observations whose influence fades as data n grows.",
      "Power is the probability of detecting a true effect of size MDE without a false negative.",
      "Small MDE targets (such as 2-5 percentage points) demand thousands of samples per arm.",
    ],
  },
  {
    id: "sim-stat202",
    courseId: "stat202",
    code: "SIM 06",
    title: "高杠杆离群点与 Ridge 岭回归收缩",
    english: "OLS Leverage Outliers & Ridge Shrinkage Lab",
    estimatedMinutes: 9,
    intuition:
      "Ordinary Least Squares minimizes squared residuals, so a single extreme-x observation exerts quadratic pull (high leverage) on the fitted slope. Ridge regression adds lambda * slope^2 to the objective, trading a small bias to stabilize the slope against high-leverage noise.",
    summary:
      "Toggle a high-leverage outlier at x = 9 and sweep the L2 penalty lambda to compare OLS vs. Ridge slopes against the true slope 2.0.",
    challengePrompt:
      "Enable the high-leverage outlier and tune lambda so the Ridge slope stays within 0.35 of the true slope 2.0.",
    takeaways: [
      "Points far from the x-mean carry disproportionate leverage in unregularized OLS.",
      "L2 regularization shrinks slope magnitude smoothly via sxy / (sxx + lambda).",
      "Cross-validation is used in practice to pick lambda between under-shrinkage and over-shrinkage.",
    ],
  },
  {
    id: "sim-dl301",
    courseId: "dl301",
    code: "SIM 07",
    title: "Transformer 注意力 √d_k 缩放与因果掩码",
    english: "Attention √d_k Scaling & Causal Masking Heatmap",
    estimatedMinutes: 9,
    intuition:
      "As head dimension d_k grows, raw dot products scale like sqrt(d_k) in standard deviation, pushing softmax into near one-hot saturation with tiny gradients. Dividing by sqrt(d_k) keeps entropy healthy, while causal masking (-inf on j > i) prevents tokens from peeking at the future.",
    summary:
      "Vary embedding dimension d_k, toggle 1 / sqrt(d_k) scaling, and enable causal masking on a 4×4 attention matrix.",
    challengePrompt:
      "Enable both 1 / sqrt(d_k) scaling and causal masking so average row entropy stays >= 0.60.",
    takeaways: [
      "Unscaled dot products saturate softmax at large d_k, causing vanishing attention gradients.",
      "Causal masking zeroes out upper-triangular weights (j > i) for autoregressive decoding.",
      "Row entropy summarizes whether attention is spread meaningfully or collapsed onto a single token.",
    ],
  },
  {
    id: "sim-tool103",
    courseId: "tool103",
    code: "SIM 08",
    title: "辛普森悖论与混杂变量分层审计",
    english: "Simpson's Paradox & Stratified Confounding Audit",
    estimatedMinutes: 9,
    intuition:
      "When Treatment B handles a much heavier share of severe patients than Treatment A, pooled recovery rates reverse the true subgroup advantage. Stratifying by severity (mild vs. severe) exposes the confounding variable and restores the right decision.",
    summary:
      "Shift Treatment B's severe-case share and toggle stratified auditing to trigger and resolve Simpson's Paradox.",
    challengePrompt:
      "Increase Treatment B's severe share until pooled rates reverse (Paradox Active), then enable Stratified Audit to expose the true subgroup winner.",
    takeaways: [
      "A treatment can outperform in every single subgroup yet look worse in aggregate.",
      "Confounding occurs when case mix (severity) correlates with both treatment assignment and outcome.",
      "Always audit subgroup denominators before trusting an aggregate conversion or recovery metric.",
    ],
  },
];

export function getUniversitySimulator(
  id: string,
): UniversitySimulatorSpec | undefined {
  return universitySimulators.find((sim) => sim.id === id);
}

export function simulatorsForCourse(
  courseId: string,
): UniversitySimulatorSpec[] {
  return universitySimulators.filter((sim) => sim.courseId === courseId);
}

/* -------------------------------------------------------------------------- */
/* SIM 01: Gradient Descent                                                   */
/* -------------------------------------------------------------------------- */

export interface GradientStepPoint {
  step: number;
  x: number;
  fx: number;
  grad: number;
}

export interface GradientDescentResult {
  lr: number;
  x0: number;
  steps: number;
  trajectory: GradientStepPoint[];
  finalX: number;
  finalFx: number;
  finalGrad: number;
  diverged: boolean;
  passesChallenge: boolean;
}

function objectiveF(x: number): number {
  return 3 * (x - 1) * (x - 1) + 1;
}

function objectiveGrad(x: number): number {
  return 6 * (x - 1);
}

export function simulateGradientDescent(
  lr: number,
  x0: number,
  steps = 10,
): GradientDescentResult {
  const clampedSteps = Math.max(1, Math.min(25, Math.round(steps)));
  const trajectory: GradientStepPoint[] = [];
  let x = x0;

  trajectory.push({
    step: 0,
    x,
    fx: objectiveF(x),
    grad: objectiveGrad(x),
  });

  for (let s = 1; s <= clampedSteps; s++) {
    const g = objectiveGrad(x);
    x = x - lr * g;
    trajectory.push({
      step: s,
      x,
      fx: objectiveF(x),
      grad: objectiveGrad(x),
    });
  }

  const last = trajectory[trajectory.length - 1]!;
  const diverged = !Number.isFinite(last.x) || Math.abs(last.x) > 100;
  const passesChallenge = !diverged && Math.abs(last.grad) < 0.05;

  return {
    lr,
    x0,
    steps: clampedSteps,
    trajectory,
    finalX: last.x,
    finalFx: last.fx,
    finalGrad: last.grad,
    diverged,
    passesChallenge,
  };
}

/* -------------------------------------------------------------------------- */
/* SIM 02: 2x2 Matrix Analysis                                                */
/* -------------------------------------------------------------------------- */

export interface Matrix2x2Analysis {
  a: number;
  b: number;
  c: number;
  d: number;
  det: number;
  trace: number;
  symmetric: boolean;
  discriminant: number;
  realEigenvalues: [number, number] | null;
  spd: boolean;
  conditionNumber: number;
  passesChallenge: boolean;
}

export function analyzeMatrix2x2(
  a: number,
  b: number,
  c: number,
  d: number,
): Matrix2x2Analysis {
  const det = a * d - b * c;
  const trace = a + d;
  const symmetric = Math.abs(b - c) < 1e-9;
  const discriminant = trace * trace - 4 * det;

  let realEigenvalues: [number, number] | null = null;
  if (discriminant >= -1e-12) {
    const sqrtDisc = Math.sqrt(Math.max(0, discriminant));
    const l1 = (trace + sqrtDisc) / 2;
    const l2 = (trace - sqrtDisc) / 2;
    realEigenvalues = l1 >= l2 ? [l1, l2] : [l2, l1];
  }

  const spd =
    symmetric &&
    realEigenvalues !== null &&
    realEigenvalues[0] > 0 &&
    realEigenvalues[1] > 0;

  let conditionNumber: number;
  if (symmetric && realEigenvalues !== null) {
    const abs1 = Math.abs(realEigenvalues[0]);
    const abs2 = Math.abs(realEigenvalues[1]);
    const maxAbs = Math.max(abs1, abs2);
    const minAbs = Math.min(abs1, abs2);
    conditionNumber = minAbs > 1e-9 ? maxAbs / minAbs : Infinity;
  } else {
    // Singular values via eigenvalues of M^T M
    const g11 = a * a + c * c;
    const g12 = a * b + c * d;
    const g22 = b * b + d * d;
    const gTrace = g11 + g22;
    const gDet = g11 * g22 - g12 * g12;
    const gDisc = Math.sqrt(Math.max(0, gTrace * gTrace - 4 * gDet));
    const s1 = Math.sqrt(Math.max(0, (gTrace + gDisc) / 2));
    const s2 = Math.sqrt(Math.max(0, (gTrace - gDisc) / 2));
    conditionNumber = s2 > 1e-9 ? s1 / s2 : Infinity;
  }

  const passesChallenge =
    symmetric && spd && det >= 4 && conditionNumber <= 3;

  return {
    a,
    b,
    c,
    d,
    det,
    trace,
    symmetric,
    discriminant,
    realEigenvalues,
    spd,
    conditionNumber,
    passesChallenge,
  };
}

/* -------------------------------------------------------------------------- */
/* SIM 03: Graph 2-Coloring Max-Cut & Handshaking                             */
/* -------------------------------------------------------------------------- */

export interface GraphEdgeStatus {
  u: number;
  v: number;
  isCut: boolean;
}

export interface GraphCutResult {
  colors: (0 | 1)[];
  edges: GraphEdgeStatus[];
  cutEdges: number;
  totalEdges: number;
  degrees: number[];
  degreeSum: number;
  oddDegreeNodes: number;
  passesChallenge: boolean;
}

const FIXED_GRAPH_EDGES: readonly [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 4],
  [1, 5],
  [2, 4],
  [2, 5],
  [3, 4],
  [3, 5],
];

export function evaluateGraphCut(colors: readonly (0 | 1)[]): GraphCutResult {
  const nodeColors: (0 | 1)[] = [0, 1, 2, 3, 4, 5].map((idx) =>
    colors[idx] === 1 ? 1 : 0,
  );
  const degrees = [0, 0, 0, 0, 0, 0];
  const edges: GraphEdgeStatus[] = FIXED_GRAPH_EDGES.map(([u, v]) => {
    degrees[u] = (degrees[u] ?? 0) + 1;
    degrees[v] = (degrees[v] ?? 0) + 1;
    return {
      u,
      v,
      isCut: nodeColors[u] !== nodeColors[v],
    };
  });

  const cutEdges = edges.filter((e) => e.isCut).length;
  const degreeSum = degrees.reduce((sum, d) => sum + d, 0);
  const oddDegreeNodes = degrees.filter((d) => d % 2 === 1).length;

  return {
    colors: nodeColors,
    edges,
    cutEdges,
    totalEdges: FIXED_GRAPH_EDGES.length,
    degrees,
    degreeSum,
    oddDegreeNodes,
    passesChallenge: cutEdges >= 6,
  };
}

/* -------------------------------------------------------------------------- */
/* SIM 04: Central Limit Theorem & Standard Error                             */
/* -------------------------------------------------------------------------- */

export interface CltBin {
  label: string;
  count: number;
}

export interface CltHistogramResult {
  dist: "uniform" | "exponential";
  n: number;
  bins: CltBin[];
  empiricalMean: number;
  empiricalSD: number;
  theoreticalSE: number;
  passesChallenge: boolean;
}

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateCltHistogram(
  dist: "uniform" | "exponential",
  n: number,
): CltHistogramResult {
  const sampleSize = Math.max(1, Math.min(50, Math.round(n)));
  const trials = 240;
  const rng = createMulberry32(dist === "uniform" ? 20260101 : 20260202);
  const means: number[] = [];

  for (let t = 0; t < trials; t++) {
    let sum = 0;
    for (let i = 0; i < sampleSize; i++) {
      const u = rng();
      if (dist === "uniform") {
        sum += u;
      } else {
        sum += -Math.log(Math.max(1e-12, 1 - u));
      }
    }
    means.push(sum / sampleSize);
  }

  const empiricalMean = means.reduce((s, v) => s + v, 0) / trials;
  const variance =
    means.reduce((s, v) => s + (v - empiricalMean) * (v - empiricalMean), 0) /
    (trials - 1);
  const empiricalSD = Math.sqrt(variance);
  const theoreticalSE =
    dist === "uniform"
      ? Math.sqrt(1 / (12 * sampleSize))
      : 1 / Math.sqrt(sampleSize);

  const binCount = 10;
  const maxEdge = dist === "uniform" ? 1.0 : 2.5;
  const width = maxEdge / binCount;
  const counts = new Array<number>(binCount).fill(0);

  for (const m of means) {
    const rawIdx = Math.floor(m / width);
    const idx = Math.max(0, Math.min(binCount - 1, rawIdx));
    counts[idx] = (counts[idx] ?? 0) + 1;
  }

  const bins: CltBin[] = counts.map((count, i) => {
    const start = (i * width).toFixed(2);
    const end = ((i + 1) * width).toFixed(2);
    const suffix = dist === "exponential" && i === binCount - 1 ? "+" : "";
    return {
      label: `${start}-${end}${suffix}`,
      count,
    };
  });

  return {
    dist,
    n: sampleSize,
    bins,
    empiricalMean,
    empiricalSD,
    theoreticalSE,
    passesChallenge: theoreticalSE <= 0.2 + 1e-9 && sampleSize <= 25,
  };
}

/* -------------------------------------------------------------------------- */
/* SIM 05: Beta-Binomial Posterior & Statistical Power                        */
/* -------------------------------------------------------------------------- */

export interface BetaCurvePoint {
  p: number;
  y: number;
}

export interface BetaPowerResult {
  postAlpha: number;
  postBeta: number;
  postMean: number;
  curvePoints: BetaCurvePoint[];
  approxPower: number;
  passesChallenge: boolean;
}

function erfApprox(x: number): number {
  const sign = x >= 0 ? 1 : -1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const poly =
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t -
      0.284496736) *
      t +
      0.254829592) *
      t);
  return sign * (1 - poly * Math.exp(-ax * ax));
}

function normalCdf(z: number): number {
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

export function evaluateBetaAndPower(
  alpha0: number,
  beta0: number,
  k: number,
  n: number,
  mde: number,
  perArmN: number,
): BetaPowerResult {
  const safeA0 = Math.max(0.1, alpha0);
  const safeB0 = Math.max(0.1, beta0);
  const safeN = Math.max(0, Math.round(n));
  const safeK = Math.max(0, Math.min(safeN, Math.round(k)));

  const postAlpha = safeA0 + safeK;
  const postBeta = safeB0 + Math.max(0, safeN - safeK);
  const postMean = postAlpha / (postAlpha + postBeta);

  const rawPoints: { p: number; logVal: number | null; exactZero: boolean }[] =
    [];
  let maxLog = -Infinity;

  for (let i = 0; i <= 20; i++) {
    const p = i / 20;
    if (p === 0 && postAlpha > 1) {
      rawPoints.push({ p, logVal: null, exactZero: true });
      continue;
    }
    if (p === 1 && postBeta > 1) {
      rawPoints.push({ p, logVal: null, exactZero: true });
      continue;
    }
    const pClamped = Math.max(0.01, Math.min(0.99, p));
    const logVal =
      (postAlpha - 1) * Math.log(pClamped) +
      (postBeta - 1) * Math.log(1 - pClamped);
    if (logVal > maxLog) maxLog = logVal;
    rawPoints.push({ p, logVal, exactZero: false });
  }

  const curvePoints: BetaCurvePoint[] = rawPoints.map((pt) => {
    if (pt.exactZero || pt.logVal === null || !Number.isFinite(maxLog)) {
      return { p: pt.p, y: 0 };
    }
    return {
      p: pt.p,
      y: Math.exp(pt.logVal - maxLog),
    };
  });

  const safePerArmN = Math.max(1, perArmN);
  const se = Math.sqrt((2 * 0.25) / safePerArmN);
  const zScore = Math.abs(mde) / se - 1.96;
  const approxPower = normalCdf(zScore);

  const passesChallenge =
    mde > 0 && mde <= 0.05 && safePerArmN <= 3500 && approxPower >= 0.8;

  return {
    postAlpha,
    postBeta,
    postMean,
    curvePoints,
    approxPower,
    passesChallenge,
  };
}

/* -------------------------------------------------------------------------- */
/* SIM 06: OLS Leverage Outliers & Ridge Shrinkage                            */
/* -------------------------------------------------------------------------- */

export interface ScatterPoint {
  x: number;
  y: number;
  isOutlier?: boolean;
}

export interface OlsRidgeResult {
  points: ScatterPoint[];
  trueSlope: number;
  olsSlope: number;
  olsIntercept: number;
  ridgeSlope: number;
  ridgeIntercept: number;
  ridgeSlopeError: number;
  passesChallenge: boolean;
}

const CLEAN_REGRESSION_POINTS: readonly ScatterPoint[] = [
  { x: 1, y: 2.1 },
  { x: 2, y: 4.0 },
  { x: 3, y: 5.9 },
  { x: 4, y: 8.1 },
  { x: 5, y: 9.8 },
];

// High-leverage upward outlier at x = 9: pulls OLS slope to ~3.24 so L2 lambda
// smoothly shrinks the fitted slope back toward the true slope 2.0.
const LEVERAGE_OUTLIER_POINT: ScatterPoint = {
  x: 9,
  y: 28.0,
  isOutlier: true,
};

export function fitOlsAndRidge(
  includeOutlier: boolean,
  lambda: number,
): OlsRidgeResult {
  const points: ScatterPoint[] = includeOutlier
    ? [...CLEAN_REGRESSION_POINTS, LEVERAGE_OUTLIER_POINT]
    : [...CLEAN_REGRESSION_POINTS];

  const count = points.length;
  const mx = points.reduce((s, pt) => s + pt.x, 0) / count;
  const my = points.reduce((s, pt) => s + pt.y, 0) / count;

  let sxx = 0;
  let sxy = 0;
  for (const pt of points) {
    const dx = pt.x - mx;
    const dy = pt.y - my;
    sxx += dx * dx;
    sxy += dx * dy;
  }

  const safeLambda = Math.max(0, lambda);
  const olsSlope = sxx > 0 ? sxy / sxx : 0;
  const olsIntercept = my - olsSlope * mx;

  const ridgeSlope = sxx + safeLambda > 0 ? sxy / (sxx + safeLambda) : 0;
  const ridgeIntercept = my - ridgeSlope * mx;
  const trueSlope = 2.0;
  const ridgeSlopeError = Math.abs(ridgeSlope - trueSlope);

  return {
    points,
    trueSlope,
    olsSlope,
    olsIntercept,
    ridgeSlope,
    ridgeIntercept,
    ridgeSlopeError,
    passesChallenge: includeOutlier && ridgeSlopeError <= 0.35,
  };
}

/* -------------------------------------------------------------------------- */
/* SIM 07: Transformer Attention sqrt(d_k) Scaling & Causal Masking           */
/* -------------------------------------------------------------------------- */

export interface AttentionMatrixResult {
  dk: number;
  scaled: boolean;
  causal: boolean;
  weights: number[][];
  avgEntropy: number;
  maxNonFirstWeight: number;
  passesChallenge: boolean;
}

const BASE_ATTENTION_LOGITS: readonly (readonly number[])[] = [
  [1.2, 0.4, -0.3, -0.8],
  [0.6, 1.1, 0.5, -0.2],
  [-0.2, 0.7, 1.0, 0.6],
  [-0.6, 0.2, 0.8, 1.1],
];

export function evaluateAttentionMatrix(
  dk: number,
  scaled: boolean,
  causal: boolean,
): AttentionMatrixResult {
  const safeDk = Math.max(1, dk);
  const sqrtDk = Math.sqrt(safeDk);
  const weights: number[][] = [];
  let totalEntropy = 0;
  let maxNonFirstWeight = 0;

  for (let i = 0; i < 4; i++) {
    const rowBase = BASE_ATTENTION_LOGITS[i]!;
    const logits: number[] = [];
    for (let j = 0; j < 4; j++) {
      if (causal && j > i) {
        logits.push(-1e9);
      } else {
        const raw = (rowBase[j]! * sqrtDk) / 2;
        logits.push(scaled ? raw / sqrtDk : raw);
      }
    }

    const maxLogit = Math.max(...logits);
    const exps = logits.map((v) => Math.exp(v - maxLogit));
    const sumExp = exps.reduce((s, v) => s + v, 0);
    const probs = exps.map((e) => e / sumExp);
    weights.push(probs);

    let rowEntropy = 0;
    for (const p of probs) {
      if (p > 1e-12) {
        rowEntropy -= p * Math.log(p);
      }
      if (i >= 1 && p > maxNonFirstWeight) {
        maxNonFirstWeight = p;
      }
    }
    totalEntropy += rowEntropy;
  }

  const avgEntropy = totalEntropy / 4;

  return {
    dk: safeDk,
    scaled,
    causal,
    weights,
    avgEntropy,
    maxNonFirstWeight,
    passesChallenge: scaled && causal && avgEntropy >= 0.6,
  };
}

/* -------------------------------------------------------------------------- */
/* SIM 08: Simpson's Paradox & Stratified Confounding Audit                   */
/* -------------------------------------------------------------------------- */

export interface SimpsonAuditResult {
  treatedSevereShare: number;
  stratified: boolean;
  mildRateA: number;
  mildRateB: number;
  severeRateA: number;
  severeRateB: number;
  pooledRateA: number;
  pooledRateB: number;
  paradoxActive: boolean;
  passesChallenge: boolean;
}

export function evaluateSimpsonAndSeeds(
  treatedSevereShare: number,
  stratified: boolean,
): SimpsonAuditResult {
  const shareB = Math.max(0.1, Math.min(0.9, treatedSevereShare));
  const shareA = 0.15;

  const mildRateA = 0.9;
  const mildRateB = 0.95;
  const severeRateA = 0.65;
  const severeRateB = 0.75;

  const pooledRateA = (1 - shareA) * mildRateA + shareA * severeRateA;
  const pooledRateB = (1 - shareB) * mildRateB + shareB * severeRateB;
  const paradoxActive = pooledRateB < pooledRateA;

  return {
    treatedSevereShare: shareB,
    stratified,
    mildRateA,
    mildRateB,
    severeRateA,
    severeRateB,
    pooledRateA,
    pooledRateB,
    paradoxActive,
    passesChallenge: paradoxActive && stratified,
  };
}
