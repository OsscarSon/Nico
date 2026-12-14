import type { UniversityChapter } from "../schema";

export const practicalAndEngineeringChapters: UniversityChapter[] = [
  // ── 9. TOOL 101 Chapter 1 (Excel & Spreadsheet Analytics) ──────────────────
  {
    id: "tool101-ch1",
    courseId: "tool101",
    number: 1,
    title: "现代 Excel 建模：引用锁、XLOOKUP、数据透视表与统计函数",
    english: "Modern Excel Analytics: References, XLOOKUP, Pivot Modeling & Stats",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "Basic familiarity with spreadsheet cells, rows, and columns",
    ],
    learningObjectives: [
      "Control relative ($A1, A$1) and absolute ($A$1) references without breaking copied tables",
      "Replace fragile VLOOKUP column indices with XLOOKUP or INDEX/MATCH",
      "Avoid Pivot Table double-counting traps and map Excel statistical formulas to Python/Pandas",
    ],
    chineseGuide: {
      why: "Excel 是唯一从大一商科/实验课一直用到大四实习、毕业后几乎所有公司都在用的数据工具。很多人觉得自己\"会 Excel\"，但一遇到复制公式全错、VLOOKUP 插一列就崩、透视表把比率直接求和就算错。这一章把大学和职场真正拉开差距的 Excel 规范一次讲透。",
      keyTakeaways: [
        "看美元符号 `$` 锁谁：`A$1` 锁行不锁列，`$A1` 锁列不锁行，`$A$1` 行列全锁——写二维乘法表或税率表只需一条混合引用公式。",
        "尽量淘汰按列号数数（`col_index_num = 4`）的 `VLOOKUP`，改用 `XLOOKUP` 或 `INDEX/MATCH`，插入列也不会错位。",
        "做透视表（Pivot Table）前先分清\"最细粒度（Grain）\"，切忌对已经算好的平均数或百分比直接再求和，要用计算字段或先汇总分子分母。",
        "Excel 里的 `SUMIFS`、`NORM.DIST`、`T.TEST` 和 Pandas 的 `groupby`、`scipy.stats` 是一一对应的，两边互相印证最稳。",
      ],
      terms: [
        ["Mixed Reference", "混合引用 ($A1 / A$1)", "只锁定行号或只锁定列标，用来跨行跨列拖拽二维查找或交叉计算表。"],
        ["XLOOKUP / INDEX-MATCH", "精确查找架构", "分别指定查找列和返回列，不依赖左到右顺序或脆弱的硬编码列号。"],
        ["Pivot Grain", "透视表粒度", "每一行原始记录代表的最小业务单位；合并单元格和事前小计会破坏透视表。"],
        ["SUMIFS / COUNTIFS", "多条件聚合", "在 Excel 里完成相当于 SQL `WHERE ... GROUP BY` 的按条件求和与计数。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Why Data Science Students Still Need Serious Excel Skills",
        blocks: [
          {
            type: "paragraph",
            body: "Even when your model runs in Python, collaborators in finance, operations, biology, and management send you Excel workbooks. Knowing how to audit a workbook, spot broken relative references, summarize clean tables, and cross-check summary numbers in seconds saves hours before you ever open Jupyter.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Reference Locking, Lookups & Conditional Aggregation",
        blocks: [
          {
            type: "note",
            tone: "definition",
            title: "The Four Reference Modes ($ Locks What Follows It)",
            body: "`A1` shifts both column and row when copied. `$A$1` locks both (shared tax rate or exchange rate). `A$1` locks row 1 only (column headers), while `$A1` locks column A only (row labels). A clean 2D sensitivity table needs just ONE formula using `$A2` and `B$1`, dragged across the entire grid.",
          },
          {
            type: "table",
            title: "Excel Analytics Toolkit Mapped to SQL & Pandas",
            columns: ["Task", "Modern Excel Formula", "Classic Trap to Avoid", "Pandas / SQL Equivalent"],
            rows: [
              ["Lookup by key", "=XLOOKUP(A2, Dept[ID], Dept[Name], \"Missing\")", "VLOOKUP(..., 3, TRUE) defaults to approximate match!", "df.merge(..., how='left') / LEFT JOIN"],
              ["Multi-condition sum", "=SUMIFS(Sales[Amt], Sales[Region], \"MY\", Sales[Year], 2026)", "SUMIF puts sum range last; SUMIFS puts sum range FIRST", "df.query(...).groupby(...).sum()"],
              ["Type/text cleanup", "=TRIM(CLEAN(A2)) / =VALUE(\"08\")", "Numbers stored as text silently skipped by SUM(A2:A10)", "pd.to_numeric(..., errors='coerce')"],
              ["Statistical checks", "=AVERAGE.S / =STDEV.S / =T.TEST / =NORM.S.DIST", "Using STDEV.P on a small sample instead of STDEV.S", "scipy.stats.ttest_ind / norm.cdf"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "3. Worked Example: Auditing a Broken Sales Workbook",
        blocks: [
          {
            type: "example",
            kind: "statistics",
            level: "application",
            title: "Fixing a 2D Commission Grid & Pivot Average Trap",
            goal: "Compute commissions across 3 base salaries in `A2:A4` ($3000, $4000, $5000) and 2 bonus rates in `B1:C1` (5%, 10%), then explain why averaging pre-computed conversion rates across stores fails.",
            given: "Salaries in `A2:A4`, rates in `B1:C1`, and store rows containing `(orders, visits, conv_rate = orders / visits)`.",
            assumptions: "Each cell in `B2:C4` multiplies that row's salary by that column's rate; store rows vary widely in visit volume.",
            method: "Lock column A on salary (`$A2`) and row 1 on rate (`B$1`); compute weighted overall conversion rate as `SUM(orders) / SUM(visits)` instead of `AVERAGE(conv_rate)`.",
            steps: [
              {
                title: "Write one universal formula in B2",
                body: "`=$A2 * B$1`. Copying right to C2 keeps `$A2` on salary while shifting `B$1` to `C$1`. Copying down to B3 shifts `$A2` to `$A3` while keeping `B$1` on row 1.",
              },
              {
                title: "Catch the unweighted average trap",
                body: "Store 1 has 10/10 visits (100%); Store 2 has 10/1,000 visits (1%). `AVERAGE(100%, 1%) = 50.5%`, whereas true overall conversion is `(10 + 10) / (10 + 1000) = 20 / 1010 ≈ 1.98%`.",
              },
            ],
            answer: "Use `=$A2*B$1` for the 2D grid, and always aggregate raw numerators and denominators (`SUM(orders)/SUM(visits)`) in Pivot Tables rather than averaging percentages.",
            check: "Notice how this is identical to Simpson's / weighted-mean traps in university statistics!",
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: Cross-Checking Excel Formulas Against Pandas-Style Logic",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Verify SUMIFS, XLOOKUP, and weighted Pivot aggregation in Python",
            runnable: "python",
            code: `rows = [
    {"region": "MY", "year": 2026, "orders": 10, "visits": 10},
    {"region": "MY", "year": 2026, "orders": 10, "visits": 1000},
    {"region": "SG", "year": 2026, "orders": 45, "visits": 500},
]

# Equivalent of =SUMIFS(orders, region, "MY", year, 2026)
my_orders = sum(r["orders"] for r in rows if r["region"] == "MY" and r["year"] == 2026)
my_visits = sum(r["visits"] for r in rows if r["region"] == "MY" and r["year"] == 2026)

wrong_avg = sum(r["orders"] / r["visits"] for r in rows if r["region"] == "MY") / 2
true_rate = my_orders / my_visits

print("SUMIFS MY orders:", my_orders)
print("Wrong avg of rates:", round(wrong_avg, 4), "vs True Pivot rate:", round(true_rate, 4))`,
            expected: "True Pivot rate: 0.0198",
          },
        ],
      },
      {
        type: "section",
        title: "5. Common Mistakes, Summary & Interactive Practice Links",
        blocks: [
          {
            type: "note",
            tone: "mistake",
            title: "Using VLOOKUP without the 4th argument FALSE / 0",
            body: "By default, `VLOOKUP(key, table, col)` sets `range_lookup = TRUE`, assuming your table is sorted ascending and silently returning the nearest smaller key instead of `#N/A`! Always pass `FALSE` (or better, switch to `XLOOKUP`).",
          },
          {
            type: "summary",
            points: [
              "Master the 4 reference locks (`A1`, `$A$1`, `$A1`, `A$1`) so copied tables never drift.",
              "Prefer `XLOOKUP` or `INDEX/MATCH` over brittle `VLOOKUP` column numbers.",
              "Keep raw tables flat (one header row, no merged cells) so Pivot Tables and `SUMIFS` stay accurate.",
              "You can practice live spreadsheet formulas directly inside Nico's interactive E-route labs linked on the TOOL 101 course page.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Microsoft · Excel Functions by Category", url: "https://support.microsoft.com/en-us/office/excel-functions-by-category-5f91f4e9-7b42-46d2-9bd1-63f26a86c0eb" },
              { title: "Google Sheets · Function List", url: "https://support.google.com/docs/table/25273?hl=en" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "t101-ref-copy",
        type: "single",
        level: "calculation",
        prompt: "Cell `B2` holds `=$A2*B$1`. If you copy `B2` to `D5` (2 columns right, 3 rows down), what does `D5` contain?",
        options: [
          { id: "r1", label: "=$A5*D$1" },
          { id: "r2", label: "=$C5*B$4" },
          { id: "r3", label: "=$A2*B$1" },
        ],
        answer: "r1",
        explanation: "`$A` locks column A while row 2 shifts +3 to 5; `B$1` locks row 1 while column B shifts +2 to D.",
        hint: "Check which letters/numbers have a $ sign in front of them.",
      },
      {
        id: "t101-vlookup-default",
        type: "boolean",
        level: "concept",
        prompt: "In Excel, omitting the 4th argument of `VLOOKUP(id, A2:C50, 3)` defaults to an exact match.",
        answer: false,
        explanation: "Omitting the 4th argument defaults to TRUE (approximate match), which requires sorted keys and can silently return wrong rows.",
        hint: "What happens in VLOOKUP when range_lookup is omitted?",
      },
      {
        id: "t101-weighted-rate",
        type: "number",
        level: "application",
        prompt: "Branch A had 20 sales out of 50 visits; Branch B had 30 sales out of 450 visits. What is the true combined conversion rate (in decimal, e.g. `0.10`)?",
        answer: 0.1,
        tolerance: 1e-4,
        allowFraction: true,
        allowPercent: true,
        explanation: "Total sales = 20 + 30 = 50; total visits = 50 + 450 = 500. Combined rate = 50 / 500 = 0.10 (NOT the unweighted average of 40% and 6.67%).",
        hint: "Divide total sales across both branches by total visits across both branches.",
      },
      {
        id: "t101-prog-sumifs",
        type: "program",
        level: "application",
        prompt: "Write `sum_if_ge(values, params)` where `params = [threshold]`, returning the sum of all numbers in `values` that are `>= threshold` (like `=SUMIF(range, \">=\" & threshold)`).",
        starter: `def sum_if_ge(values, params):
    threshold = params[0]
    return sum(v for v in values if v >= threshold)`,
        functionName: "sum_if_ge",
        cases: [
          { args: [[10, 25, 30, 5], [20]], expected: 55 },
          { args: [[1, 2, 3], [5]], expected: 0 },
        ],
        tolerance: 0,
        explanation: "Conditional aggregation sums only entries satisfying the predicate.",
        hint: "Filter values >= threshold and sum them.",
      },
    ],
  },

  // ── 10. SE 201 Chapter 1 ────────────────────────────────────────────────────
  {
    id: "se201-ch1",
    courseId: "se201",
    number: 1,
    title: "可复现数据工程：从 Notebook 到模块化代码、pytest 与 Git",
    english: "From Notebooks to Modular Python, pytest & Reproducible Git Workflows",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "CS 101 Python functions, lists/dicts, and basic exceptions",
    ],
    learningObjectives: [
      "Separate pure computation/grading logic (`src/`) from notebooks and UI scripts",
      "Write unit tests with edge cases and deterministic seeds",
      "Use virtual environments, pinned dependencies, and clean Git branch/PR workflows",
    ],
    chineseGuide: {
      why: "大学大作业和实习最常见的一幕是：一个 800 行的 Jupyter Notebook 从上到下乱序跑过一遍后，自己再点 Restart & Run All 就报错。这一章教你像软件工程师一样组织数据与 AI 项目：抽离纯函数、写单元测试、管好虚拟环境和 Git 提交。",
      keyTakeaways: [
        "Notebook 只负责探索和画图展示；所有可复用的清洗、特征变换、指标计算都应放进 `src/` 里的纯函数，用 `pytest` 测过边界值。",
        "永远用虚拟环境（`venv` / `conda` / `uv`）并固定依赖版本，防止\"在我电脑上明明能跑\"。",
        "固定随机种子、禁止隐藏全局状态、用小步清晰的 Git 分支与提交记录保护自己和队友。",
      ],
      terms: [
        ["Pure Function", "纯函数", "相同输入永远产生相同输出，且不改写外部变量或文件，最容易写自动化测试。"],
        ["Unit Test (pytest)", "单元测试", "自动验证函数在正常值、空输入、异常边界下是否按预期返回或报错。"],
        ["Reproducibility", "可复现性", "别人拉取你的仓库后，按 README 在新环境运行命令能得到完全一致的结果。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Why Jupyter Notebooks Alone Fail Team Projects",
        blocks: [
          {
            type: "paragraph",
            body: "Notebooks encourage out-of-order cell execution: you delete a cell, yet its variables linger silently in RAM. Two weeks later—or on the TA's grading machine—'Restart and Run All' crashes. Moving reusable logic into `.py` modules tested by `pytest` gives you confidence every change actually works.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Project Layout, Pure Functions & Testing Discipline",
        blocks: [
          {
            type: "table",
            title: "Clean University DS/AI Project Skeleton",
            columns: ["Path", "Responsibility", "Rule of Thumb"],
            rows: [
              ["src/features.py", "Pure data-cleaning & feature transforms", "No global state; takes DataFrame/arrays in, returns new result"],
              ["src/model.py", "Training, prediction, and evaluation helpers", "Accepts explicit random_state seed"],
              ["tests/test_features.py", "Automated pytest edge-case & regression checks", "Tests empty inputs, NaNs, shape mismatches, and known values"],
              ["requirements.txt / pyproject.toml", "Pinned dependencies", "Created inside a dedicated venv/uv environment"],
              ["notebooks/explore.ipynb", "Visualizations & narrative findings", "Imports helpers from src/ instead of duplicating logic"],
            ],
          },
          {
            type: "note",
            tone: "definition",
            title: "Git Branching Hygiene for Group Assignments",
            body: "Never commit directly onto a broken `main` branch right before submission. Create a feature branch (`git checkout -b feat/cleaning`), run `pytest`, review `git diff` so temporary print statements or large CSV caches do not sneak in, and commit small logical changes.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Runnable Python: Pure Function Refactoring & Assertion Suite",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Test a pure z-score helper against normal and constant-column edge cases",
            runnable: "python",
            code: `def safe_standardize(values):
    if not values:
        raise ValueError("Input sequence cannot be empty")
    mean = sum(values) / len(values)
    var = sum((v - mean) ** 2 for v in values) / len(values)
    std = var ** 0.5
    if std == 0.0:
        return [0.0 for _ in values]
    return [(v - mean) / std for v in values]

# Unit tests (same style as pytest)
res = safe_standardize([10.0, 20.0, 30.0])
assert abs(sum(res)) < 1e-9
assert safe_standardize([5.0, 5.0, 5.0]) == [0.0, 0.0, 0.0]

try:
    safe_standardize([])
    assert False, "Expected ValueError on empty input"
except ValueError:
    pass

print("All 3 unit tests passed! Standardized:", [round(x, 3) for x in res])`,
            expected: "All 3 unit tests passed!",
          },
        ],
      },
      {
        type: "section",
        title: "4. Common Mistakes & Summary",
        blocks: [
          {
            type: "note",
            tone: "mistake",
            title: "Mutating input lists or DataFrames silently in-place",
            body: "Writing `df.dropna(inplace=True)` inside a helper mutates the caller's object unexpectedly. Return a fresh copy or result so running a notebook cell twice produces identical output.",
          },
          {
            type: "summary",
            points: [
              "Keep reusable transforms in pure functions inside `src/` and cover edge cases with `pytest`.",
              "Test constant arrays, empty lists, NaNs, and zero-division guards explicitly.",
              "Isolate dependencies in a virtual environment and verify 'Restart & Run All' before submitting.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "MIT · The Missing Semester (Git & Shell)", url: "https://missing.csail.mit.edu/" },
              { title: "pytest Documentation", url: "https://docs.pytest.org/en/stable/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "se201-pure-fn",
        type: "single",
        level: "concept",
        prompt: "Which property makes a helper function easiest to test reliably with `pytest`?",
        options: [
          { id: "pf-pure", label: "It is pure: depends only on explicit arguments and does not mutate global state" },
          { id: "pf-glob", label: "It reads global notebook variables directly to reduce parameters" },
          { id: "pf-rand", label: "It generates unseeded random numbers on every call" },
        ],
        answer: "pf-pure",
        explanation: "Pure functions produce deterministic outputs from explicit inputs with zero hidden side effects.",
        hint: "Compare explicit arguments vs. hidden global state.",
      },
      {
        id: "se201-restart-run",
        type: "boolean",
        level: "concept",
        prompt: "If a Jupyter Notebook currently shows outputs without errors in your browser tab, clicking 'Restart Kernel and Run All Cells' is guaranteed to succeed.",
        answer: false,
        explanation: "Out-of-order cell execution or deleted cells often leave stale variables in memory that vanish on restart.",
        hint: "Think about running cell 5, then editing cell 2 without re-running cells 3–5.",
      },
      {
        id: "se201-prog-clip",
        type: "program",
        level: "application",
        prompt: "Write `clip_mean(values, bounds)` where `bounds = [low, high]`, clipping each number into `[low, high]` without mutating `values`, then returning the arithmetic mean (or `0.0` if empty).",
        starter: `def clip_mean(values, bounds):
    if not values:
        return 0.0
    low, high = bounds
    # clamp each v into [low, high] without mutating values
    return 0.0`,
        functionName: "clip_mean",
        cases: [
          { args: [[-10, 5, 20], [0, 10]], expected: 5.0 },
          { args: [[], [0, 10]], expected: 0.0 },
          { args: [[2, 4, 6], [0, 10]], expected: 4.0 },
        ],
        tolerance: 1e-6,
        explanation: "Clamping into [low, high] uses min(max(v, low), high) on a fresh list without side effects.",
        hint: "Compute clipped = [min(max(v, low), high) for v in values] and return sum(clipped) / len(clipped).",
      },
      {
        id: "se201-git-open",
        type: "open",
        level: "transfer",
        prompt: "A teammate accidentally committed a 200 MB raw CSV and hardcoded API key into a branch. What are the right engineering steps before merging?",
        explanation: "Compare your remediation plan against the checkpoints below.",
        hint: "Think about both Git history (leaked credentials) and repository hygiene (.gitignore).",
        checkpoints: [
          "Remove the raw data file from tracking (.gitignore + git rm --cached) and store data outside Git or via DVC/download script.",
          "Revoke/rotate the exposed API key immediately (removing it in a later commit does not erase Git history) and load secrets from environment variables.",
        ],
      },
    ],
  },

  // ── 11. DL 301 Chapter 1 (Autograd / Micrograd & Training Mechanics) ─────────
  {
    id: "dl301-ch1",
    courseId: "dl301",
    number: 1,
    title: "自动微分（Micrograd 原理）与深度网络训练机制",
    english: "Automatic Differentiation (Micrograd) & Neural Training Mechanics",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "MATH 101 multivariable chain rule",
      "ML 201 gradient descent and cross-entropy loss",
    ],
    learningObjectives: [
      "Trace reverse-mode automatic differentiation on a computational DAG by hand",
      "Understand why gradients accumulate (`+=`) at shared nodes and require `zero_grad()`",
      "Explain vanishing gradients, Xavier/He initialization, Momentum/Adam, and Normalization",
    ],
    chineseGuide: {
      why: "深度学习框架（PyTorch）的核心魔法只有一行：`loss.backward()`。如果不懂计算图和反向自动微分，你就会对为什么梯度会消失、为什么训练前要 `optimizer.zero_grad()`、以及为什么学习率和初始化乱设就会 NaN 一头雾水。这一章用 40 行纯 Python 写出自己的微缩版 PyTorch（micrograd 思路）。",
      keyTakeaways: [
        "前向传播把每个基本运算（加、乘、tanh）连成一张有向无环图（DAG）；反向传播按拓扑逆序，把上游传来的 `out.grad` 乘以本地偏导，累加（`+=`）到各输入的 `.grad`。",
        "同一个节点被多条路径共用时，总梯度等于所有分支偏导之和——所以必须用 `+=` 累加，且下一轮训练前必须 `zero_grad()` 清零。",
        "深度网络梯度容易指数级消失或爆炸；配合 ReLU + He 初始化 + 残差连接 + LayerNorm + Adam 优化器，训练才会稳定收敛。",
      ],
      terms: [
        ["Reverse-Mode Autodiff", "反向模式自动微分", "只需一次前向 + 一次反向遍历，就能同时算出标量损失对所有参数的梯度。"],
        ["zero_grad()", "梯度清零", "因为每次反向传播用 `+=` 累加梯度，新的优化步开始前必须把上一步残留的梯度重置为 0。"],
        ["He / Xavier Init", "方差保持初始化", "按输入维度缩放初始权重方差（如 2/n_in），避免信号在深层网络里逐层放大或衰减至零。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. What `loss.backward()` Actually Does",
        blocks: [
          {
            type: "paragraph",
            body: "You do NOT compute symbolic algebra formulas for a 100-layer neural network. Instead, every arithmetic operation records its inputs and local derivative rule in a dynamic **computation graph**. Calling `.backward()` walks that graph in reverse topological order, applying the multivariable chain rule step by step.",
          },
          {
            type: "math",
            latex: "\\frac{\\partial L}{\\partial x} = \\sum_{v \\in \\text{children}(x)} \\frac{\\partial L}{\\partial v}\\cdot \\frac{\\partial v}{\\partial x}",
            caption: "In plain English: if node x feeds multiple downstream branches v, its total gradient is the SUM of the gradients flowing back from every branch—which is why autograd engines use `+=`.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Worked Example: Hand-Tracing a Diamond Graph",
        blocks: [
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Reverse-mode pass when x appears in two branches",
            goal: "Compute $\\partial L / \\partial x$ and $\\partial L / \\partial y$ at $(x, y) = (3, 2)$ for $a = x + y$, $b = x \\cdot y$, and $L = a \\cdot b$.",
            given: "Inputs $x = 3, y = 2$.",
            method: "Run forward pass to record values, set $L.\\text{grad} = 1$, then propagate backward accumulating with `+=`.",
            steps: [
              {
                title: "Forward pass",
                body: "$a = 3 + 2 = 5$, $b = 3 \\cdot 2 = 6$, and $L = 5 \\cdot 6 = 30$.",
              },
              {
                title: "Backward across L = a · b",
                body: "$\\partial L/\\partial a = b = 6$ and $\\partial L/\\partial b = a = 5$.",
              },
              {
                title: "Backward to x and y (summing both branches)",
                body: "From $a = x + y$: both $x$ and $y$ receive $+1 \\cdot 6 = 6$. From $b = x \\cdot y$: $x$ receives $+y \\cdot 5 = 2 \\cdot 5 = 10$, and $y$ receives $+x \\cdot 5 = 3 \\cdot 5 = 15$.",
                formula: "\\frac{\\partial L}{\\partial x} = 6 + 10 = 16,\\qquad \\frac{\\partial L}{\\partial y} = 6 + 15 = 21",
              },
            ],
            answer: "$\\partial L / \\partial x = 16$, $\\partial L / \\partial y = 21$.",
            check: "Analytically, $L = (x+y)xy = x^2y + xy^2$, so $\\partial L/\\partial x = 2xy + y^2 = 12 + 4 = 16$. Exact match!",
          },
        ],
      },
      {
        type: "section",
        title: "3. Why Deep Networks Need Proper Initialization, Normalization & Adam",
        blocks: [
          {
            type: "table",
            title: "Modern Deep Learning Stability Toolkit",
            columns: ["Component", "Problem It Solves", "Core Idea"],
            rows: [
              ["ReLU / GELU activations", "Sigmoid saturation kills gradients near 0 and 1", "Derivative stays 1 on active positive region"],
              ["He / Xavier Init", "Activations & gradients explode or vanish exponentially across layers", "Scale weight variance as 2/n_in (ReLU) or 1/n_in (linear/tanh)"],
              ["Residual connections (x + F(x))", "Very deep nets degrade during backprop", "Gives gradients an identity highway straight backward"],
              ["LayerNorm / BatchNorm", "Internal covariate shift & sensitive learning rates", "Re-centers and scales layer activations to unit variance"],
              ["Adam optimizer", "Ravines where one weight has steep slope and another is flat", "Combines momentum (1st moment) with per-parameter adaptive scaling (2nd moment)"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: A Working Scalar Autograd Engine in ~40 Lines",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Build Value autograd and verify our hand-traced diamond graph L = (x + y) * (x * y)",
            runnable: "python",
            code: `class Value:
    def __init__(self, data, _children=()):
        self.data = float(data)
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(_children)

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other))
        def _backward():
            self.grad += 1.0 * out.grad
            other.grad += 1.0 * out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other))
        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def backward(self):
        topo, visited = [], set()
        def build(v):
            if v not in visited:
                visited.add(v)
                for child in v._prev:
                    build(child)
                topo.append(v)
        build(self)
        self.grad = 1.0
        for node in reversed(topo):
            node._backward()

x, y = Value(3.0), Value(2.0)
L = (x + y) * (x * y)
L.backward()
print("L:", L.data, "| dL/dx:", x.grad, "| dL/dy:", y.grad)`,
            expected: "L: 30.0 | dL/dx: 16.0 | dL/dy: 21.0",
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
            title: "Forgetting `zero_grad()` between training steps",
            body: "Because `Value` (and PyTorch) accumulates gradients with `+=`, skipping `zero_grad()` mixes yesterday's gradient into today's update, causing weights to overshoot wildly.",
          },
          {
            type: "summary",
            points: [
              "Reverse-mode autograd computes all parameter gradients in one backward sweep over topologically sorted nodes.",
              "Shared nodes receive the sum of branch gradients (`+=`), which makes `zero_grad()` mandatory per step.",
              "Modern training pairs ReLU/GELU, variance-preserving initialization, normalization, residual skips, and Adam.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Andrej Karpathy · Micrograd & Zero to Hero", url: "https://karpathy.ai/zero-to-hero.html" },
              { title: "Dive into Deep Learning (d2l.ai)", url: "https://d2l.ai/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "dl301-diamond",
        type: "vector",
        level: "calculation",
        prompt: "For $L = (x + y)(xy)$ at $(x, y) = (1, 4)$, compute `[dL/dx, dL/dy]`.",
        answer: [24, 9],
        tolerance: 1e-6,
        explanation: "L = x²y + xy². ∂L/∂x = 2xy + y² = 2(1)(4) + 16 = 24; ∂L/∂y = x² + 2xy = 1 + 8 = 9.",
        hint: "Trace backward through a = x + y (a=5) and b = xy (b=4), or expand L = x²y + xy².",
      },
      {
        id: "dl301-zero-grad",
        type: "boolean",
        level: "concept",
        prompt: "In an autograd engine, assigning `self.grad = local_grad * out.grad` instead of `+=` works even when a variable is used twice in an expression like `x * x`.",
        answer: false,
        explanation: "Overwriting `=` loses one branch's contribution on `x * x`, giving x instead of 2x.",
        hint: "What happens if both operands of `mul` are the same `Value` object x?",
      },
      {
        id: "dl301-he-var",
        type: "number",
        level: "application",
        prompt: "Under He initialization for a ReLU layer with $n_{\\text{in}} = 200$ inputs, what should the weight variance $2 / n_{\\text{in}}$ equal?",
        answer: 0.01,
        tolerance: 1e-5,
        allowFraction: true,
        explanation: "2 / 200 = 0.01 (standard deviation 0.1).",
        hint: "Compute 2 / n_in.",
      },
      {
        id: "dl301-prog-sgd",
        type: "program",
        level: "application",
        prompt: "Write `sgd_steps(init, cfg)` where `init = [w0]` and `cfg = [lr, steps]`, minimizing $L(w) = (w - 3)^2$ using gradient $2(w - 3)$ for `steps` iterations and returning final `w`.",
        starter: `def sgd_steps(init, cfg):
    w = init[0]
    lr, steps = cfg
    for _ in range(int(steps)):
        grad = 2.0 * (w - 3.0)
        # update w
    return w`,
        functionName: "sgd_steps",
        cases: [
          { args: [[0.0], [0.25, 4]], expected: 2.8125 },
          { args: [[5.0], [0.5, 1]], expected: 3.0 },
        ],
        tolerance: 1e-6,
        explanation: "Each step performs w = w - lr * 2 * (w - 3). With lr = 0.5, it jumps directly to the minimum 3.0 in 1 step!",
        hint: "Inside the loop, write w = w - lr * grad.",
      },
    ],
  },
];
