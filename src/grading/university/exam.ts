export type ExamQuestion = {
  id: string;
  courseId: string;
  chapterId?: string;
  prompt: string;
  options: { id: string; label: string }[];
  answer: string;
  explanation: string;
};

export type MockExam = {
  id: string;
  title: string;
  english: string;
  durationMinutes: number;
  description: string;
  questions: ExamQuestion[];
};

export const universityExams: MockExam[] = [
  {
    id: "exam-y1-foundations",
    title: "大一期中模拟考 · 数学、概率、Python 与表格分析",
    english: "Year 1 Midterm · Calculus, Linear Algebra, Proofs, Probability & Python",
    durationMinutes: 20,
    description:
      "10 timed closed-book questions across MATH 101–103, STAT 101, CS 101, and TOOL 101. Hints are disabled during the exam; missed questions automatically enter your SRS review queue.",
    questions: [
      {
        id: "ey1-grad-quad",
        courseId: "math101",
        chapterId: "math101-ch1",
        prompt: "What is the gradient $\\nabla_w \\|Xw - y\\|_2^2$ for $X \\in \\mathbb{R}^{n\\times p}$, $w \\in \\mathbb{R}^p$?",
        options: [
          { id: "a", label: "2(Xw − y)" },
          { id: "b", label: "2Xᵀ(Xw − y)" },
          { id: "c", label: "X(Xw − y)ᵀ" },
        ],
        answer: "b",
        explanation: "Multiplying by Xᵀ on the left maps the n-dimensional residual back to p parameter dimensions.",
      },
      {
        id: "ey1-proj-orth",
        courseId: "math102",
        chapterId: "math102-ch1",
        prompt: "When $y$ is projected orthogonally onto the column space $\\mathcal{C}(X)$ giving $\\hat y = X\\hat\\beta$, the residual $r = y - \\hat y$ satisfies:",
        options: [
          { id: "a", label: "Xᵀr = 0" },
          { id: "b", label: "Xr = 0" },
          { id: "c", label: "rᵀy = 0" },
        ],
        answer: "a",
        explanation: "r is orthogonal to every column of X, so Xᵀr = 0, yielding XᵀXβ̂ = Xᵀy.",
      },
      {
        id: "ey1-svd-any",
        courseId: "math102",
        chapterId: "math102-ch1",
        prompt: "Which decomposition exists for EVERY real $m \\times n$ matrix, even non-square data tables?",
        options: [
          { id: "a", label: "Eigendecomposition QΛQ⁻¹" },
          { id: "b", label: "Cholesky LLᵀ" },
          { id: "c", label: "Singular Value Decomposition UΣVᵀ" },
        ],
        answer: "c",
        explanation: "Every m × n matrix has an SVD; eigendecomposition and Cholesky require square (and for Cholesky, SPD) matrices.",
      },
      {
        id: "ey1-contrapos",
        courseId: "math103",
        chapterId: "math103-ch1",
        prompt: "To prove $P \\implies Q$ by contrapositive, what must you assume and what must you deduce?",
        options: [
          { id: "a", label: "Assume ¬Q and deduce ¬P" },
          { id: "b", label: "Assume Q and deduce P" },
          { id: "c", label: "Assume P ∧ ¬Q and check 3 examples" },
        ],
        answer: "a",
        explanation: "The contrapositive ¬Q ⇒ ¬P is logically equivalent to P ⇒ Q.",
      },
      {
        id: "ey1-handshake",
        courseId: "math103",
        chapterId: "math103-ch1",
        prompt: "In any undirected graph, the number of vertices with odd degree must always be:",
        options: [
          { id: "a", label: "Zero" },
          { id: "b", label: "Even" },
          { id: "c", label: "Equal to |E|" },
        ],
        answer: "b",
        explanation: "Since ∑ deg(v) = 2|E| is even, odd-degree vertices must appear in pairs.",
      },
      {
        id: "ey1-cond-exp",
        courseId: "stat101",
        chapterId: "stat101-ch1",
        prompt: "Which predictor $g(X)$ minimizes the expected squared prediction error $E[(Y - g(X))^2]$?",
        options: [
          { id: "a", label: "The unconditional mean E[Y]" },
          { id: "b", label: "The conditional expectation E[Y | X]" },
          { id: "c", label: "The sample median of Y" },
        ],
        answer: "b",
        explanation: "Conditioning on X picks the MSE-optimal point estimate E[Y | X] inside each slice.",
      },
      {
        id: "ey1-se-n",
        courseId: "stat101",
        chapterId: "stat101-ch1",
        prompt: "To reduce the standard error of the sample mean $\\bar X_n$ by a factor of 3, how must sample size $n$ change?",
        options: [
          { id: "a", label: "Multiply n by 3" },
          { id: "b", label: "Multiply n by 9" },
          { id: "c", label: "Multiply n by √3" },
        ],
        answer: "b",
        explanation: "SE = σ/√n, so cutting SE to 1/3 requires 3² = 9× as many observations.",
      },
      {
        id: "ey1-py-def",
        courseId: "cs101",
        chapterId: "cs101-ch1",
        prompt: "What happens if you define `def push(x, arr=[]): arr.append(x); return arr` and call `push(1)` then `push(2)`?",
        options: [
          { id: "a", label: "Returns [1] then [2]" },
          { id: "b", label: "Returns [1] then [1, 2] because default [] is shared across calls" },
          { id: "c", label: "Raises UnboundLocalError" },
        ],
        answer: "b",
        explanation: "Python evaluates default parameter objects once when `def` executes.",
      },
      {
        id: "ey1-py-lookup",
        courseId: "cs101",
        chapterId: "cs101-ch1",
        prompt: "Checking `item in container` across 200,000 elements is fastest on average when `container` is a:",
        options: [
          { id: "a", label: "list" },
          { id: "b", label: "tuple" },
          { id: "c", label: "set" },
        ],
        answer: "c",
        explanation: "`set` uses a hash table for O(1) average membership lookup vs. O(n) scan for list/tuple.",
      },
      {
        id: "ey1-excel-ref",
        courseId: "tool101",
        chapterId: "tool101-ch1",
        prompt: "Cell `B2` contains `=$A2*B$1`. When copied to `E6` (3 columns right, 4 rows down), what formula appears in `E6`?",
        options: [
          { id: "a", label: "=$A6*E$1" },
          { id: "b", label: "=$D6*B$5" },
          { id: "c", label: "=$A2*B$1" },
        ],
        answer: "a",
        explanation: "`$A` locks column A while row 2 shifts +4 to 6; `B$1` locks row 1 while column B shifts +3 to E.",
      },
    ],
  },
  {
    id: "exam-y2-dsml",
    title: "大二期末模拟考 · 统计推断、回归、SQL、算法与深度学习",
    english: "Year 2 Final · Inference, Regression, SQL, Algorithms, ML & Transformers",
    durationMinutes: 25,
    description:
      "10 timed closed-book synthesis questions across STAT 201–202, DS 101, CS 201, ML 201, DL 301, SE 201, and TOOL 102.",
    questions: [
      {
        id: "ey2-mle-bayes",
        courseId: "stat201",
        chapterId: "stat201-ch1",
        prompt: "Given a $\\mathrm{Beta}(2, 8)$ prior and $k = 6$ successes in $n = 10$ Bernoulli trials, what is the posterior mean of $\\theta$?",
        options: [
          { id: "a", label: "0.60" },
          { id: "b", label: "0.40 (Beta(8, 12) mean = 8/20)" },
          { id: "c", label: "0.20" },
        ],
        answer: "b",
        explanation: "Posterior is Beta(2+6, 8+4) = Beta(8, 12), whose mean is 8 / (8 + 12) = 0.40.",
      },
      {
        id: "ey2-vif",
        courseId: "stat202",
        chapterId: "stat202-ch1",
        prompt: "If regressing feature $x_2$ on the other predictors yields $R_2^2 = 0.95$, what is $\\mathrm{VIF}_2$?",
        options: [
          { id: "a", label: "20" },
          { id: "b", label: "1.05" },
          { id: "c", label: "0.05" },
        ],
        answer: "a",
        explanation: "VIF = 1 / (1 − R²) = 1 / 0.05 = 20, signaling severe multicollinearity.",
      },
      {
        id: "ey2-peeking",
        courseId: "stat202",
        chapterId: "stat202-ch2",
        prompt: "Why does checking p-values daily during an A/B test and stopping immediately when $p < 0.05$ invalidate the 5% false-positive guarantee?",
        options: [
          { id: "a", label: "Multiple unadjusted looks inflate the cumulative false-positive rate well above 5%" },
          { id: "b", label: "Sample size shrinks over time" },
          { id: "c", label: "Standard error becomes negative" },
        ],
        answer: "a",
        explanation: "Sequential peeking creates multiple opportunities for random noise to cross p < 0.05.",
      },
      {
        id: "ey2-sql-fanout",
        courseId: "ds101",
        chapterId: "ds101-ch1",
        prompt: "Joining `orders` (1 row per order) directly to `order_tags` (multiple tags per order) before running `SUM(orders.amount)` causes:",
        options: [
          { id: "a", label: "Join Fan-Out that multiplies each order's amount by its tag count" },
          { id: "b", label: "Automatic deduplication of amounts" },
          { id: "c", label: "An SQL syntax error" },
        ],
        answer: "a",
        explanation: "Aggregate child rows in a CTE before joining to avoid double-counting.",
      },
      {
        id: "ey2-master",
        courseId: "cs201",
        chapterId: "cs201-ch1",
        prompt: "By the Master Theorem, what is the tight complexity of $T(n) = 4T(n/2) + n$?",
        options: [
          { id: "a", label: "Θ(n log n)" },
          { id: "b", label: "Θ(n²)" },
          { id: "c", label: "Θ(n)" },
        ],
        answer: "b",
        explanation: "log₂(4) = 2 > d = 1, so the leaves dominate with Θ(n²).",
      },
      {
        id: "ey2-leakage",
        courseId: "ml201",
        chapterId: "ml201-ch1",
        prompt: "Which preprocessing step causes data leakage in cross-validation / test evaluation?",
        options: [
          { id: "a", label: "Fitting StandardScaler inside each training fold inside a sklearn Pipeline" },
          { id: "b", label: "Fitting StandardScaler on the full dataset once before train_test_split" },
          { id: "c", label: "Evaluating PR-AUC on a stratified held-out test split" },
        ],
        answer: "b",
        explanation: "Scaling before splitting leaks test distribution mean and variance into training.",
      },
      {
        id: "ey2-rf-gb",
        courseId: "ml201",
        chapterId: "ml201-ch2",
        prompt: "Compared to Gradient Boosting on shallow trees, Random Forest primarily reduces error by lowering:",
        options: [
          { id: "a", label: "Variance (via bootstrap averaging + random feature subsampling)" },
          { id: "b", label: "Bias (via sequential residual fitting)" },
          { id: "c", label: "Training dataset size" },
        ],
        answer: "a",
        explanation: "Bagging decorrelated deep trees averages out noise (variance), whereas boosting iteratively shrinks bias.",
      },
      {
        id: "ey2-lse",
        courseId: "tool102",
        chapterId: "tool102-ch1",
        prompt: "Why do softmax and log-likelihood implementations subtract `m = max(logits)` before computing `exp`?",
        options: [
          { id: "a", label: "It shifts all exponents to ≤ 0 so exp() never overflows to inf/NaN" },
          { id: "b", label: "It makes all output probabilities equal" },
          { id: "c", label: "It converts float64 to int32" },
        ],
        answer: "a",
        explanation: "Log-Sum-Exp shifting is mathematically invariant while guaranteeing exp(x − m) ≤ 1.",
      },
      {
        id: "ey2-autograd",
        courseId: "dl301",
        chapterId: "dl301-ch1",
        prompt: "In reverse-mode autograd, why must gradients be accumulated with `+=` at each node and cleared with `zero_grad()` every step?",
        options: [
          { id: "a", label: "Shared nodes feeding multiple branches receive the sum of branch derivatives by the multivariable chain rule" },
          { id: "b", label: "Python does not support `=` assignment on floats" },
          { id: "c", label: "It forces weights to stay positive" },
        ],
        answer: "a",
        explanation: "Fan-out nodes contribute to multiple downstream terms, so partial derivatives sum (`+=`).",
      },
      {
        id: "ey2-attn-scale",
        courseId: "dl301",
        chapterId: "dl301-ch2",
        prompt: "In Transformer attention $\\mathrm{softmax}(QK^\\top / \\sqrt{d_k} + M)V$, why do we divide by $\\sqrt{d_k}$?",
        options: [
          { id: "a", label: "To keep dot-product variance near 1 so softmax does not saturate with vanishing gradients" },
          { id: "b", label: "To block future tokens in causal generation" },
          { id: "c", label: "To double the sequence length" },
        ],
        answer: "a",
        explanation: "When Q and K have unit-variance entries, Var(q·k) = d_k, so dividing by √d_k restores unit variance.",
      },
    ],
  },
];

export type ExamCourseBreakdown = {
  courseId: string;
  correct: number;
  total: number;
};

export type ExamResult = {
  examId: string;
  correct: number;
  total: number;
  unanswered: number;
  scorePercent: number;
  elapsedSec: number;
  byCourse: ExamCourseBreakdown[];
  missed: ExamQuestion[];
};

/**
 * 严格按真实作答批改限时模拟考，未作答计为错题；不设虚构加分或曲线调分。
 */
export function gradeMockExam(
  exam: MockExam,
  answers: Record<string, string>,
  elapsedSec: number,
): ExamResult {
  let correct = 0;
  let unanswered = 0;
  const courseMap = new Map<string, { correct: number; total: number }>();
  const missed: ExamQuestion[] = [];

  for (const q of exam.questions) {
    const bucket = courseMap.get(q.courseId) ?? { correct: 0, total: 0 };
    bucket.total += 1;
    const picked = answers[q.id];
    if (!picked) {
      unanswered += 1;
      missed.push(q);
    } else if (picked === q.answer) {
      correct += 1;
      bucket.correct += 1;
    } else {
      missed.push(q);
    }
    courseMap.set(q.courseId, bucket);
  }

  const total = exam.questions.length;
  const scorePercent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const byCourse: ExamCourseBreakdown[] = [...courseMap.entries()].map(
    ([courseId, stats]) => ({
      courseId,
      correct: stats.correct,
      total: stats.total,
    }),
  );

  return {
    examId: exam.id,
    correct,
    total,
    unanswered,
    scorePercent,
    elapsedSec: Math.max(0, Math.round(elapsedSec)),
    byCourse,
    missed,
  };
}
