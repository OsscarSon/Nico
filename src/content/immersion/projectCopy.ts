/** English display copy. Task IDs, lab configuration and scoring stay in the academy source. */
export const advancedProjectCopy: Readonly<Record<string, {
  name: string; task: string; primary: string; notebook?: string; reference?: string;
}>> = {
  "foundation-applied": {
    name: "Build a collision detection game",
    task: "Test edge contact and positive-area overlap separately. Run the state machine and fixed timestep simulations, then implement the Python rectangle test. Explain how your cases prevent double counting.",
    primary: "Intersection area",
  },
  "intermediate-applied": {
    name: "Build a controller for a differential-drive robot",
    task: "Hold the target and load constant while comparing two integral gains. Use the steering and sampling models to check actuator limits and sensing frequency, then explain the observed error.",
    primary: "Final error",
  },
  "advanced-applied": {
    name: "Study localization, perception, and path planning",
    task: "Supply consistent and inconsistent landmark observations and analyze their residuals. Then verify the route, pixel measurements, the Kalman posterior, and scalability.",
    primary: "Squared error",
  },
  "intermediate-programming": {
    name: "Validate study logs with Python and TypeScript",
    task: "Check the totals from two CSV files in the browser’s TypeScript lab. Implement the aggregation independently in Python and compare type conversion, the scope of errors, and boundary cases.",
    primary: "Total minutes",
  },
  "foundation-programming": {
    name: "Build a Python study-time tracker",
    task: "Use CSV records to verify valid durations and rejected rows. Implement the same pure function in the Python exercise, run it, and check the seeded variants.",
    primary: "Total minutes",
  },
  "foundation-security": {
    name: "Review a data release and its sources",
    task: "Use synthetic data to compare two privacy parameters and their released values. Before submitting, check which fields are necessary, which sources are credible, what you can infer, and who needs access.",
    primary: "Mechanism scale",
  },
  "intermediate-security": {
    name: "Write a defensive systems and research review",
    task: "Keep the synthetic observations fixed, vary the target population weights, and record the risk difference. Use the threat model to describe access controls, data scope, and residual risk.",
    primary: "Adjusted risk difference",
  },
  "intermediate-systems": {
    name: "Verify a virtual computer and an enterprise network",
    task: "Compare permission checks for virtual memory reads and writes. Run scheduling, lease, and congestion simulations, then use the existing networking lesson to review route isolation.",
    primary: "Status",
    reference: "Enterprise networking · Original interactive lesson",
  },
  "advanced-mathematics": {
    name: "Report numerical algorithm errors",
    task: "Integrate with two different subdivision counts. Explain the evidence for different orders of error and discuss what changes when the function is not smooth.",
    primary: "Simpson’s rule error",
    notebook: "Implement a linear solver with pivoting, Simpson’s rule, and RK4. Submit a step-size sensitivity table and invalid-input cases.",
  },
  "advanced-statistics": {
    name: "Analyze statistical models, forecasts, and strata",
    task: "Hold the seed fixed, change an outlier, and compare bootstrap intervals. Run the time-based split and risk stratification exercises. Explain the differences and each method’s assumptions.",
    primary: "Standard error",
  },
  "advanced-programming": {
    name: "Compare an expression interpreter and a bytecode compiler",
    task: "Test precedence and associativity on two expressions. Include at least one subexpression that can be constant-folded. Explain why the two execution engines agree.",
    primary: "Interpreter and compiler results",
    notebook: "Implement a lexer, parser, and interpreter for an integer language. Submit programs, their abstract syntax trees and outputs, and at least two error cases.",
  },
  "advanced-systems": {
    name: "Run a node isolation drill",
    task: "Keep the cluster size fixed and compare scenarios with and without a successful election. Run replication and two-phase commit separately and record evidence about the safety of each of the three mechanisms.",
    primary: "Election result",
    notebook: "Distribute shards across separate local worker processes and restart workers that fail to respond. Compare the result with a single-process aggregation.",
  },
  "advanced-data-science": {
    name: "Build a reproducible batch pipeline with quality checks",
    task: "Run a batch with incorrect or duplicate events. Fix the input and rerun. Observe replay and late arrivals, then explain the boundaries of batch and stream processing.",
    primary: "Rejected records",
    notebook: "Deliver a data pipeline from JSONL events to a queryable SQLite database. Log rejected events, conflicts, replays, and late arrivals.",
  },
  "advanced-ai": {
    name: "Train and compare small model configurations",
    task: "Train twice on the same XOR data and change just one setting. Compare the observed losses and discuss the limitations of checking only the four training points.",
    primary: "Final loss",
    notebook: "Train, freeze, and reload a model locally. Test independent data points, the version contract, and invalid requests.",
  },
  "advanced-software": {
    name: "Make service-level and capacity decisions",
    task: "Hold the target fixed. Run one scenario within the error budget and one that exceeds it. Use both reproducible results to propose a short-term response.",
    primary: "Remaining error budget",
    notebook: "Design idempotent durable writes. Report real local load, p95 latency, conflicts, and backup restoration checks.",
  },
  "advanced-security": {
    name: "Independently verify equality of opportunity",
    task: "Use Hardt, Price, and Srebro’s equality-of-opportunity definition to compare two thresholds on the same synthetic labels. Recompute the difference in true-positive rates, explain the sample and the original paper’s scope, and check an alternative release mechanism.",
    primary: "TPR difference A−B",
    notebook: "Reproduce minimum spanning trees and shortest paths from Dijkstra’s 1959 paper. Verify results independently with graph enumeration and Floyd–Warshall.",
  },
};

export const algorithmProjectCopy = {
  "foundation-algorithms": {
    title: "Build a replayable algorithm visualizer",
    brief: "Prepare reproducible sorting experiments for beginners. Export an actual comparison trace as a standalone HTML player that learners can step through.",
    steps: [
      "Run insertion, selection, and merge sort on the same custom dataset and verify all three outputs.",
      "Repeat with a dataset containing duplicates. Explain when comparison counts change.",
      "Choose a trace and export the standalone player and experiment report.",
    ],
    rubric: "Automatic checks cover both datasets, all three sorted outputs, and the duplicate case. Reviewers assess the complexity explanation, the choice of examples, and whether the visualization identifies key steps.",
  },
  "intermediate-algorithms": {
    title: "Build a shortest-path solver and practice for a competition",
    brief: "Choose a shortest-path strategy for a map editor. Practice with knapsack and sorted two-sum.",
    steps: [
      "Compare Dijkstra and Bellman–Ford on your own graph with nonnegative weights. Then construct a graph with a negative edge and a finite shortest path.",
      "Solve knapsack or sorted two-sum. Explain the states or why moving a pointer discards no valid answer.",
      "Use a small negative-cycle example to verify that the solver reports when a shortest path is undefined, then export the report.",
    ],
    rubric: "Automatic checks cover the nonnegative graph, a negative edge, a negative cycle affecting the destination, and the competition exercise. Reviewers assess assumptions, strategy, the computed path, and complexity analysis.",
  },
  "advanced-algorithms": {
    title: "Build and benchmark advanced algorithm utilities",
    brief: "Build interchangeable range-sum tools, verify them, and compare node visits and measured runtime separately.",
    steps: [
      "Design a mix of point updates and at least two range queries. Check every result against a direct scan.",
      "Add a string test with overlapping matches and document the indexing convention in your report.",
      "Repeat benchmarks at two input sizes. Distinguish warm-up, problem size, measurement noise, and theoretical differences.",
    ],
    rubric: "Automatic checks cover all queries on both range data structures, overlapping matches, and benchmarks at two sizes. Reviewers assess reproducibility, timing limitations, and important edge cases.",
  },
};

export const dataProjectCopy = {
  "foundation-data-science": {
    title: "Build a daily New York air quality dashboard",
    summary: "Check the raw meteorological data for missing ozone observations, then build filterable charts and draw conclusions.",
    steps: [
      "Open the original Air Quality dataset and record its study setting and measurement units. Check the 37 missing ozone observations.",
      "Apply a cleaning operation that changes the table. Record two valid charts and pivot by month.",
      "Explain the limits imposed by the observation period and location. Export your data, charts, and report.",
    ],
  },
  "intermediate-data-science": {
    title: "Build a reproducible SQL database for air quality",
    summary: "Summarize observed daily values by month and independently verify the window calculations row by row.",
    steps: [
      "Keep the original Air Quality data. Write a query that returns each of the five months, days with valid ozone observations, mean ozone, and the cumulative count of valid days.",
      "Use CTEs for the months and aggregates, a LEFT JOIN to retain all months, and a window function to compute the cumulative count. Verify complete coverage.",
      "Save your SQL, report, and SQLite database. Explain missing values, units, and limitations.",
    ],
  },
  "foundation-ai": {
    title: "Train a small classifier and build a source-traceable assistant",
    summary: "Train an Iris classifier and build an assistant that cites three sources and abstains when evidence is insufficient.",
    steps: [
      "Use flower measurements in a binary classifier that predicts whether a specimen belongs to your chosen species. Record the seed, target, and validation metrics.",
      "Edit three local source documents and verify the queries, attribution, and low-score abstention.",
      "Report how you would handle different classification errors and insufficient evidence.",
    ],
  },
  "intermediate-ai": {
    title: "Compare two learning models in a research report",
    summary: "Hold the split, target, and preprocessing fixed when comparing two trained models. Explain the final test, generalization, and limitations.",
    steps: [
      "Choose a dataset and target and explain how the data was generated. Fit your preprocessing and a baseline model.",
      "Fix the seed, target, and features. Train a second model and evaluate it on the same validation set. Complete at least one round of cross-validation within the training data.",
      "Lock the model before examining holdout metrics. Report analytical assumptions, when you would deploy, generalization, and limitations.",
    ],
  },
};

const p1Copy: Readonly<Record<string, {
  title: string; intro: string; steps: string[]; review: string;
  fields: string[]; prompts: string[]; rubric: string[]; configurationError: string;
}>> = {
  "foundation-statistics": {
    title: "Statistical analysis report using real data",
    intro: "The UCI Iris dataset contains 150 specimens measured in centimeters. Compare sepal length and petal length by species.",
    steps: [
      "Record the measurement units, observation unit, and source. There are 50 specimens per species. The sampling design limits the populations your results can represent.",
      "Run all, then compare setosa on the same axes. Record sample size, median, standard deviation, IQR, and Pearson’s r. Changes in scatter and correlation may come from the group structure.",
      "Set the final run to setosa, x-axis 1 for sepal length, and y-axis 3 for petal length. Submit the three numerical checks and export the results. Verify the grouping with NumPy and scikit-learn by filtering for species.",
    ],
    review: "Explain whether the within-species and pooled scatterplots answer the same question. State the measurement units and at least one limitation. Avoid causal claims.",
    fields: ["X-axis measurement (1 sepal length, 2 sepal width, 3 petal length, 4 petal width)", "Y-axis measurement (1–4)", "Species: all, setosa, versicolor, or virginica"],
    prompts: ["Number of original setosa observations", "Mean petal length (cm)", "Within-species Pearson r for the two axes (decimal)"],
    rubric: ["Verify sample selection, units, source and the three numerical results.", "Save the pooled data or another species for comparison on the same axes.", "Report sampling and generalization limits. Distinguish correlation from causation."],
    configurationError: "Select setosa, x-axis 1, and y-axis 3 before verification.",
  },
  "intermediate-mathematics": {
    title: "Interactive matrix, gradient, and graph theory lab",
    intro: "Use the same inputs to compare a linear transformation, a local update for a differentiable function, and an unweighted path through an undirected graph.",
    steps: [
      "Try a diagonal and a nondiagonal transformation. Compare determinant signs, singular values, and the image of the vector.",
      "Start away from the origin. Compare gradient descent with step sizes 0.1 and 1.0. Record when the objective increases and explain why you cannot choose an arbitrarily large step.",
      "Add an edge to the default graph so the shortest path from A to D has exactly two edges. Keep a matrix with det(A)<0 and a step size that reduces the positive objective. Submit the three results.",
    ],
    review: "Explain the units or indices of the results, and distinguish a reversal of orientation, a decrease in the objective, and the minimum edge count.",
    fields: ["a₁₁", "a₁₂", "a₂₁", "a₂₂", "Initial x", "Initial y", "Step size", "Undirected edges", "Start vertex", "End vertex"],
    prompts: ["Determinant det(A)", "Objective value after the update", "Number of edges in the shortest path"],
    rubric: ["Confirm the orientation reversal, decrease in the objective, and BFS distance with three numerical checks.", "Change the matrix, step size, or a graph edge for comparison and identify the model that accounts for the change.", "Explain the applicability of this small-matrix example, quadratic objective, and unweighted graph. Verify with a library or by hand."],
    configurationError: "Use det(A)<0, a gradient update that decreases the objective, and a shortest path of two edges.",
  },
  "intermediate-statistics": {
    title: "Design and analyze an A/B test",
    intro: "Compare two proportions using teaching data. Fix the study design, then interpret the effect size, two-sided test, and interval separately.",
    steps: [
      "Specify the two-sided null H₀: pA=pB, α=.05, and a minimum meaningful difference of 5 percentage points. The user is the independent unit, each user enters one group, and the outcome is success or failure.",
      "Use 200 participants in each group and 40 successes in A. First run B=44, then design a comparable teaching scenario with at least 56 successes in B. Check the counts and the assumptions for the approximation.",
      "Use SciPy to verify the two-sided tail probability and 95% interval. Report the difference B−A in percentage points, the p-value, and the interval. Preserve uncertainty if the interval crosses the business threshold.",
    ],
    review: "State when random assignment and independence hold. Explain the effect and business threshold, and what significant and nonsignificant results each support.",
    fields: ["Group A size", "Group A successes", "Group B size", "Group B successes", "Randomization unit"],
    prompts: ["Difference B−A (percentage points)", "Two-sided p-value (decimal)", "Lower endpoint of the 95% interval (percentage points)"],
    rubric: ["Verify the assignment unit, counts, and the conditions for the approximation. Check the effect, p-value, and interval endpoint.", "Compare with another scenario. Distinguish the business threshold, statistical decision, and deployment decision.", "Report uncertainty in the effect, limitations of repeated observations or optional stopping, and that the teaching counts are simulated."],
    configurationError: "Select users as the randomization unit, set both groups to 200, and enter 40 successes in A and at least 56 in B.",
  },
};

export function p1ProjectText(id: string) {
  return p1Copy[id];
}

const algorithmResults: Readonly<Record<string, string>> = {
  三种排序: "Three sorting algorithms", 插入: "Insertion sort", 选择: "Selection sort", 归并: "Merge sort",
  非负最短路: "Shortest path with nonnegative weights", 负边最短路: "Shortest path with a negative edge",
  路径: "Path", 负环回归: "Negative-cycle regression check", 诊断: "Diagnostic", 负环影响: "Affected by a negative cycle",
  背包训练: "Knapsack practice", 双指针训练: "Two-pointer practice", 结果: "Result",
  区间和差分核验: "Cross-check of range sums", 朴素扫描: "Direct scan",
  线段树节点访问: "Segment tree node visits", "Fenwick 节点访问": "Fenwick tree node visits",
  字符串重叠核验: "Overlapping match verification", "KMP 下标": "KMP indices", 朴素逐位置下标: "Direct scan indices",
  "Fenwick 树": "Fenwick tree", 线段树: "Segment tree",
  "请使用两组不同的输入。": "Enter two different inputs.",
  "至少一组排序数据须包含重复键。": "At least one sorting dataset must contain duplicate keys.",
  "出现与独立排序核对不一致的结果。": "A result differs from the independent sorting check.",
  "第一张图只用非负边，第二张图需要至少一条负边。": "Use only nonnegative edges in the first graph and at least one negative edge in the second.",
  "两张自定义图都需要 A 可达 D，并且到 D 的距离有界。": "A must reach D by a finite shortest path in both graphs.",
  "请选择背包或双指针。": "Choose knapsack or two pointers.",
  "双指针训练至少使用三个数。": "Enter at least three numbers for the two-pointer exercise.",
  "工作负载至少应有一次更新、两次查询。": "Use at least one update and two queries.",
  "区间结构输出与独立扫描不一致。": "The range structures disagree with the independent scan.",
  "请设计至少一对重叠匹配，例如 ababa 与 aba。": "Include at least two overlapping matches, such as aba in ababa.",
  "字符串输出与朴素逐位置核验不一致。": "The string result disagrees with the direct scan.",
  "基准规模限于 32–4096 个值及 32–8192 次操作。": "Benchmarks support 32–4096 values and 32–8192 operations.",
  "基准实现与逐项扫描不一致。": "The benchmark implementation disagrees with the item-by-item scan.",
};

export const algorithmProjectResultText = (value: string) =>
  algorithmResults[value] ?? value.replace(/(\d+) 次键比较$/, "$1 key comparisons");

const p1ResultCopy: Readonly<Record<string, string>> = {
  资料来源: "Data source", 物种: "Species", 单位与变量: "Variables and units", 分组样本数: "Group sample size",
  "纵轴均值（cm）": "Y-axis mean (cm)", "纵轴中位数（cm）": "Y-axis median (cm)",
  "纵轴样本标准差（cm）": "Y-axis sample standard deviation (cm)", "纵轴 IQR（cm）": "Y-axis IQR (cm)",
  全表物种数: "Number of species in the full dataset", 花萼长: "Sepal length", 花萼宽: "Sepal width",
  花瓣长: "Petal length", 花瓣宽: "Petal width",
  奇异值: "Singular values", 梯度: "Gradient", 起始目标: "Initial objective", 更新后目标: "Updated objective",
  "BFS 最短路径": "BFS shortest path", 边数: "Edge count", 不可达: "Unreachable",
  分配单位: "Assignment unit", 用户: "user", 访问: "visit", "A 转化率": "A conversion rate",
  "B 转化率": "B conversion rate", "B−A（百分点）": "B−A (percentage points)",
  "合并方差 Z": "Pooled-variance Z", "双侧 p": "Two-sided p-value",
  "近似 95% 区间（百分点）": "Approximate 95% interval (percentage points)", 近似适用性: "Approximation conditions",
  "条件不足，不给近似区间": "Conditions are insufficient for an approximate interval",
  "每组观察与零假设期望的成功、失败计数均 ≥10": "The observed and null-expected counts of successes and failures are all ≥10 in each group",
  "计数稀疏，应考虑 Fisher 精确检验或随机化检验": "Counts are sparse. Consider Fisher’s exact test or a randomization test.",
  "无定义或条件不足": "Undefined or insufficient conditions",
};

export function p1ProjectResultText(value: string) {
  return p1ResultCopy[value] ??
    value.replace(/^(花萼长|花萼宽|花瓣长|花瓣宽)（cm）与(花萼长|花萼宽|花瓣长|花瓣宽)（cm）$/,
      (_, x: string, y: string) => p1ResultCopy[x] + " (cm) and " + p1ResultCopy[y] + " (cm)")
      .replace(/^(-?[\d.]+) 至 (-?[\d.]+)$/, "$1 to $2");
}
