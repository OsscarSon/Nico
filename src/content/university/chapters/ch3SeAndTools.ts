import type { UniversityChapter } from "../schema";

export const ch3SeAndToolsChapters: UniversityChapter[] = [
  // ── 1. SE 201 Chapter 3 ───────────────────────────────────────────────────
  {
    id: "se201-ch3",
    courseId: "se201",
    number: 3,
    title: "数据库迁移规范、数据版本管理（DVC）、可观测性与线上模型漂移监控",
    english: "Schema Migrations, Data Versioning (DVC), Observability & Model Drift",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "SE201 Chapter 1: Git workflows, virtual environments, and reproducible Python package structure",
      "SE201 Chapter 2: Unit testing, CI pipelines, SQL joins, and REST inference endpoints",
    ],
    learningObjectives: [
      "Execute zero-downtime forward- and backward-compatible expand-and-contract SQL schema migrations",
      "Decouple lightweight Git code commits from large datasets and model weights using DVC content-addressable storage",
      "Monitor tail latency percentiles (p50/p95/p99) and detect Covariate Shift (PSI) and Concept Drift in production",
    ],
    chineseGuide: {
      why: "线上模型服务最常见的事故并不是网络结构写错，而是改表直接 DROP 列导致旧版推理容器崩溃、把几 GB 的数据集塞进 Git 拖垮仓库，或平均延迟看起来正常但 p99 已严重超时、线上特征分布悄悄漂移却毫无告警。掌握这四套工程护栏，模型才能真正长期稳定服役。",
      keyTakeaways: [
        "数据库结构变更必须走 Expand-Backfill-Contract 三阶段，保证新旧版本服务并存期间前向与后向兼容，绝不在上线窗口直接 DROP 或 RENAME 在用列。",
        "Git 只管轻量的源码和 `.dvc` 指针文件，GB 级数据集与权重交给 DVC 基于内容哈希的对象存储，实现代码与数据的精确回溯。",
        "线上监控不能只看均值（Mean）和整体准确率：长尾延迟要盯 `p95`/`p99`，输入分布漂移可用 PSI 量化，真实标签回流后还需区分 Covariate Shift 与 Concept Drift。",
      ],
      terms: [
        [
          "Expand-and-Contract Migration",
          "扩展-回填-收缩迁移",
          "先新增可空列并双写回填，待旧版推理服务全部下线后再安全删除旧列的零停机改表策略。",
        ],
        [
          "Content-Addressable Storage",
          "内容寻址存储",
          "DVC 根据文件内容计算哈希值作为存储键名，相同文件不重复上传，只把小体积指针提交到 Git。",
        ],
        [
          "Tail Latency (p95 / p99)",
          "长尾延迟分位数",
          "将请求耗时升序排列后第 95% 或 99% 处的耗时，用来捕捉被均值掩盖的少数慢请求抖动。",
        ],
        [
          "Population Stability Index (PSI)",
          "群体稳定性指标",
          "比较线上实时特征分布与训练基线分布之间离散差异的统计量，常以 0.10 和 0.25 作为预警与严重漂移阈值。",
        ],
        [
          "Covariate vs Concept Drift",
          "协变量漂移与概念漂移",
          "前者是输入分布 P(X) 改变但规律 P(Y|X) 不变；后者是相同输入下的真实条件分布 P(Y|X) 发生改变。",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Zero-Downtime Expand-and-Contract SQL Migrations",
        blocks: [
          {
            type: "paragraph",
            body: "During a rolling deployment, old `v1` and new `v2` inference containers run concurrently against the same database. Executing `ALTER TABLE predictions DROP COLUMN risk_score;` or renaming a column breaks every live `v1` container immediately. Safe schema evolution uses the **Expand-Backfill-Contract** pattern so every migration is both forward- and backward-compatible across adjacent releases.",
          },
          {
            type: "note",
            tone: "warning",
            title: "Never Run Breaking Column Drops or Heavy Locks on Live Inference Tables",
            body: "In PostgreSQL, adding a nullable column without rewriting existing rows is instantaneous, whereas `CREATE INDEX` without `CONCURRENTLY` or adding `NOT NULL` directly can block production reads and writes. Always add nullable columns first, backfill in small batches, deploy `v2` readers, and drop legacy columns only after `v1` pods are completely drained.",
          },
          {
            type: "table",
            title: "Three Phases of Expand-and-Contract Schema Migration",
            columns: [
              "Phase",
              "Database Action",
              "Application Behavior",
              "Safety Guarantee",
            ],
            rows: [
              [
                "1. Expand",
                "ADD COLUMN new_col NULL; create index CONCURRENTLY",
                "v1 ignores new_col; v2 dual-writes old_col and new_col",
                "Both v1 and v2 read/write without SQL errors",
              ],
              [
                "2. Backfill & Switch",
                "Batch-update historical NULLs; validate NOT NULL constraint",
                "v2 reads new_col; all v1 containers are retired",
                "Rollback to v1 remains safe because old_col is intact",
              ],
              [
                "3. Contract",
                "DROP COLUMN old_col in a separate later release",
                "Only v2+ runs in production and reads new_col",
                "Zero live queries reference old_col",
              ],
            ],
          },
          {
            type: "code",
            language: "sql",
            title: "Expand-and-Contract SQL Pattern (Adding risk_score_v2 Safely)",
            code: `-- Phase 1 (Expand): instant metadata change, no table rewrite lock
ALTER TABLE inference_logs
  ADD COLUMN IF NOT EXISTS risk_score_v2 DOUBLE PRECISION;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_logs_model_ts
  ON inference_logs (model_version, created_at DESC);

-- Phase 2 (Backfill in bounded batches to avoid lock/IOPS spikes)
UPDATE inference_logs
   SET risk_score_v2 = risk_score_v1
 WHERE risk_score_v2 IS NULL
   AND id BETWEEN 100001 AND 110000;

-- Phase 3 (Contract): run ONLY after v1 containers are 100% decommissioned
ALTER TABLE inference_logs DROP COLUMN IF EXISTS risk_score_v1;`,
          },
        ],
      },
      {
        type: "section",
        title: "2. Decoupling Git Code Hashes from Large Datasets with DVC",
        blocks: [
          {
            type: "paragraph",
            body: "Git stores complete file snapshots in `.git/objects` forever. Committing a 2 GB Parquet dataset or PyTorch checkpoint—even if you delete it in the next commit—permanently bloats every teammate's `git clone`. **Data Version Control (DVC)** solves this by pushing binary blobs to content-addressable storage (S3, GCS, or NAS) indexed by their cryptographic hash, while checking only a tiny YAML `.dvc` pointer file into Git.",
          },
          {
            type: "table",
            title: "Git vs DVC Responsibilities in an ML Repository",
            columns: [
              "Artifact Type",
              "Tracked By",
              "Stored In",
              "Why This Separation Works",
            ],
            rows: [
              [
                "Python src/, SQL, tests",
                "Git",
                "Git history (.git/objects)",
                "Line-by-line diffs, PR code review, lightweight clones",
              ],
              [
                "data/train.parquet (2 GB)",
                "DVC (.dvc pointer in Git)",
                "S3 / GCS / shared cache",
                "Git commit pins exact MD5 hash without storing binary payload",
              ],
              [
                "weights/model.pt (800 MB)",
                "DVC (dvc.lock in Git)",
                "Content-addressable store",
                "Reverting code with git checkout + dvc checkout restores weights",
              ],
              [
                "Pipeline DAG (dvc.yaml)",
                "Git + DVC",
                "Git repo + remote cache",
                "Stages skip recomputation when input hashes are unchanged",
              ],
            ],
          },
          {
            type: "code",
            language: "text",
            title: "DVC Workflow & Content-Addressable Pointer Anatomy",
            code: `# 1. Track large dataset with DVC and commit only the tiny pointer to Git
dvc add data/credit_train.parquet
git add data/credit_train.parquet.dvc .gitignore
git commit -m "Pin credit_train v2026-04 dataset"
dvc push

# 2. Example contents of data/credit_train.parquet.dvc (tracked in Git):
# outs:
# - md5: 8f4e2a19c7b03d55e1a904b2c7d12f08
#   size: 2147483648
#   hash: md5
#   path: credit_train.parquet

# 3. Reproduce an older release exactly:
git checkout v1.4.0
dvc checkout`,
          },
        ],
      },
      {
        type: "section",
        title: "3. Structured Observability & Tail Latency Percentiles (p50, p95, p99)",
        blocks: [
          {
            type: "paragraph",
            body: "Averages lie under skewed latency distributions. If 95 requests finish in 12 ms and 5 requests stall for 800 ms due to garbage collection or cold feature lookups, the mean is `51.4 ms`—hiding the fact that 1 in 20 users waits nearly a full second. Production inference services emit structured JSON logs (`trace_id`, `model_version`, `feature_schema_hash`, `latency_ms`) and alert on tail percentiles `p95` and `p99`.",
          },
          {
            type: "math",
            latex:
              "p_q = x_{(\\lceil q \\cdot N \\rceil)} \\qquad \\text{with } q \\in \\{0.50,\\, 0.95,\\, 0.99\\} \\qquad \\text{where } x_{(1)} \\le x_{(2)} \\le \\dots \\le x_{(N)}",
            caption:
              "Nearest-rank percentile definition on sorted request latencies (1-indexed)",
          },
          {
            type: "code",
            language: "python",
            title: "Compute p50, p95, and p99 vs Misleading Mean Latency",
            runnable: "python",
            code: `import math

def nearest_rank_percentile(values, q):
    ordered = sorted(values)
    idx = max(1, math.ceil(q * len(ordered))) - 1
    return ordered[idx]

latencies_ms = [
    10, 11, 11, 12, 12, 12, 13, 13, 14, 14,
    15, 15, 16, 17, 18, 19, 20, 22, 410, 790,
]

mean_ms = sum(latencies_ms) / len(latencies_ms)
p50 = nearest_rank_percentile(latencies_ms, 0.50)
p95 = nearest_rank_percentile(latencies_ms, 0.95)
p99 = nearest_rank_percentile(latencies_ms, 0.99)

print(f"Mean: {mean_ms:.1f} ms | p50: {p50} ms | p95: {p95} ms | p99: {p99} ms")`,
            expected: "Mean: 72.1 ms | p50: 14 ms | p95: 410 ms | p99: 790 ms",
          },
        ],
      },
      {
        type: "section",
        title: "4. Covariate Shift, Population Stability Index (PSI) & Concept Drift",
        blocks: [
          {
            type: "paragraph",
            body: "When production labels arrive days or weeks late (e.g., 30-day loan default), you cannot wait for accuracy drops to detect trouble. **Covariate Shift** occurs when the feature distribution $P(X)$ moves while $P(Y \\mid X)$ stays constant; **Concept Drift** occurs when the relationship $P(Y \\mid X)$ itself shifts (for example, higher inflation changes default risk at the exact same income). The **Population Stability Index (PSI)** monitors binned input or score shifts in real time before labels arrive.",
          },
          {
            type: "math",
            latex:
              "\\mathrm{PSI} = \\sum_{i=1}^{B} (A_i - E_i)\\,\\ln\\!\\left(\\frac{A_i}{E_i}\\right) \\qquad \\text{Alert bands: } <0.10\\text{ stable},\\; 0.10\\text{--}0.25\\text{ moderate},\\; >0.25\\text{ major drift}",
            caption:
              "Population Stability Index comparing live actual share A_i against training baseline expected share E_i across B bins",
          },
          {
            type: "example",
            kind: "statistics",
            level: "application",
            title: "Auditing Feature Drift with PSI on Live Loan Scores",
            given: "A credit scoring model partitions training scores into 3 fixed bins with baseline shares $E = [0.50, 0.30, 0.20]$. This week's live traffic has actual shares $A = [0.30, 0.35, 0.35]$.",
            goal: "Compute the Population Stability Index (PSI) and classify whether the shift is stable, moderate, or major.",
            method: "Evaluate $(A_i - E_i)\\ln(A_i / E_i)$ for each bin and sum across all 3 bins.",
            assumptions: "Training and live scores are bucketed using identical fixed bin boundaries; all bin proportions are strictly positive and samples within the weekly window are identically distributed.",
            steps: [
              {
                title: "Bin 1 contribution",
                body: "Subtract expected from actual share and multiply by the log ratio.",
                formula: "(0.30 - 0.50)\\ln(0.30 / 0.50) = (-0.20)(-0.5108) \\approx 0.1022",
              },
              {
                title: "Bin 2 contribution",
                body: "Evaluate the middle score bucket.",
                formula: "(0.35 - 0.30)\\ln(0.35 / 0.30) = (0.05)(0.1542) \\approx 0.0077",
              },
              {
                title: "Bin 3 contribution and total",
                body: "Evaluate the high-score bucket and sum all three terms.",
                formula: "(0.35 - 0.20)\\ln(0.35 / 0.20) = (0.15)(0.5596) \\approx 0.0839 \\qquad \\mathrm{PSI} \\approx 0.1022 + 0.0077 + 0.0839 = 0.1938",
              },
            ],
            answer: "PSI ≈ 0.1938, which falls in the 0.10–0.25 band (moderate drift warning requiring investigation).",
            check: "Notice that every bin term (A_i - E_i) ln(A_i / E_i) is non-negative because ln(A_i/E_i) shares the sign of (A_i - E_i).",
          },
          {
            type: "code",
            language: "python",
            title: "Runnable PSI Drift Calculator with Zero-Bin Clipping",
            runnable: "python",
            code: `import math

def compute_psi(expected, actual, eps=1e-6):
    total = 0.0
    for e_val, a_val in zip(expected, actual):
        e = max(e_val, eps)
        a = max(a_val, eps)
        total += (a - e) * math.log(a / e)
    return total

psi = compute_psi([0.50, 0.30, 0.20], [0.30, 0.35, 0.35])
if psi > 0.25:
    status = "MAJOR_DRIFT"
elif psi >= 0.10:
    status = "MODERATE_DRIFT"
else:
    status = "STABLE"
print(f"PSI: {psi:.4f} | Status: {status}")`,
            expected: "PSI: 0.1938 | Status: MODERATE_DRIFT",
          },
          {
            type: "summary",
            points: [
              "Apply Expand-Backfill-Contract migrations so rolling deployments never encounter missing columns or table-wide write locks.",
              "Track code and `.dvc` pointer files in Git while storing large datasets and model weights in content-addressable DVC remotes.",
              "Track `p95` and `p99` tail latencies via structured JSON logs instead of relying on misleading arithmetic means.",
              "Use PSI to catch input distribution shifts early, and separate Covariate Shift from Concept Drift once delayed ground-truth labels arrive.",
            ],
          },
          {
            type: "references",
            items: [
              {
                title: "DVC Documentation · Data and Model Versioning",
                url: "https://dvc.org/doc",
              },
              {
                title: "Google SRE Book · Monitoring Distributed Systems",
                url: "https://sre.google/sre-book/monitoring-distributed-systems/",
              },
              {
                title: "Martin Fowler · Evolutionary Database Design",
                url: "https://martinfowler.com/articles/evodb.html",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "se201-ch3-q1",
        type: "single",
        level: "application",
        prompt: "Your team is rolling out `v2` inference pods that read a new column `score_v2` while `v1` pods still read and write `score_v1`. Which SQL migration sequence prevents downtime?",
        options: [
          {
            id: "opt-a",
            label: "Run `ALTER TABLE ... RENAME COLUMN score_v1 TO score_v2` right before deploying `v2`.",
          },
          {
            id: "opt-b",
            label: "Add nullable `score_v2`, deploy `v2` with dual-write and backfill, then drop `score_v1` only after all `v1` pods drain.",
          },
          {
            id: "opt-c",
            label: "Drop `score_v1` first to free storage, then recreate `score_v2` with `NOT NULL`.",
          },
          {
            id: "opt-d",
            label: "Pause database backups so `ALTER TABLE` locks finish faster.",
          },
        ],
        answer: "opt-b",
        explanation: "Expand-Backfill-Contract ensures both `v1` and `v2` containers remain compatible during rolling deployment; dropping or renaming a live column breaks running `v1` pods.",
        hint: "Think about what happens during the overlap window when both v1 and v2 containers are serving traffic.",
      },
      {
        id: "se201-ch3-q2",
        type: "boolean",
        level: "concept",
        prompt: "True or False: If you accidentally commit a 2 GB dataset file to Git and delete it in the very next commit using `git rm`, the 2 GB blob still remains inside `.git/objects` history unless history is rewritten.",
        answer: true,
        explanation: "Git preserves every committed snapshot in history. Deleting a file in a subsequent commit only removes it from the latest tree, leaving the 2 GB object in `.git/objects` for every clone.",
        hint: "Recall how Git stores immutable commit history versus DVC pointer files.",
      },
      {
        id: "se201-ch3-q3",
        type: "number",
        level: "calculation",
        prompt: "Given 10 sorted request latencies `[10, 12, 14, 15, 18, 20, 22, 25, 30, 400]` ms, compute the nearest-rank $p_{90}$ latency $x_{(\\lceil 0.90 \\cdot N \\rceil)}$ (1-indexed).",
        answer: 30,
        tolerance: 0,
        explanation: "With $N = 10$, $\\lceil 0.90 \\times 10 \\rceil = 9$. The 9th element (1-indexed) in the sorted list is `30` ms.",
        hint: "Compute ceil(0.90 * 10) and pick that 1-indexed value from the sorted array.",
      },
      {
        id: "se201-ch3-q4",
        type: "program",
        level: "application",
        prompt: "Write `compute_psi(expected, actual)` returning $\\sum_i (a_i - e_i)\\ln(a_i / e_i)$. Clip each proportion below `1e-6` to `1e-6` before taking logs.",
        starter: `import math

def compute_psi(expected, actual):
    eps = 1e-6
    total = 0.0
    for e_val, a_val in zip(expected, actual):
        e = max(e_val, eps)
        a = max(a_val, eps)
        total += (a - e) * math.log(a / e)
    return total`,
        functionName: "compute_psi",
        cases: [
          { args: [[0.5, 0.3, 0.2], [0.5, 0.3, 0.2]], expected: 0.0 },
          { args: [[0.5, 0.3, 0.2], [0.3, 0.35, 0.35]], expected: 0.193815026935 },
          { args: [[0.5, 0.5], [0.25, 0.75]], expected: 0.274653072167 },
        ],
        tolerance: 1e-5,
        explanation: "PSI sums `(a - e) * math.log(a / e)` across bins after safe lower-bound clipping to prevent division by zero.",
        hint: "Clamp each value with `max(val, 1e-6)` and accumulate `(a - e) * math.log(a / e)`.",
      },
    ],
  },

  // ── 2. TOOL 101 Chapter 3 ─────────────────────────────────────────────────
  {
    id: "tool101-ch3",
    courseId: "tool101",
    number: 3,
    title: "Excel Power Query（M 语言清洗自动化）、单变量求解与双变量敏感度分析表",
    english: "Excel Power Query (M Automation), Goal Seek & What-If Sensitivity Tables",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "TOOL101 Chapter 1: Mixed cell references (`$A1`, `A$1`, `$A$1`), XLOOKUP, and Pivot Table grain",
      "TOOL101 Chapter 2: Dynamic array formulas, data validation, and structured summary tables",
    ],
    learningObjectives: [
      "Automate repeatable wide-to-long table cleanup in Power Query using M transformations (PromoteHeaders, UnpivotOtherColumns, Group)",
      "Solve break-even volume and target price equations numerically with Excel Goal Seek and analytical formulas",
      "Construct 1-way and 2-way What-If sensitivity tables and mirror their calculation grid cleanly in Python",
    ],
    chineseGuide: {
      why: "实际分析工作中最耗时的往往不是建模，而是每周重复把业务部门发来的宽表（一月一列、合并标题、杂乱空格）手工复制粘贴清洗一遍，以及主管临时追问\"如果利率涨 1%、毛利率跌 2% 净利润还剩多少\"。Power Query（M 语言）把清洗步骤固化为可一键刷新的流水线，Goal Seek 和双变量敏感度表则让你快速给出严谨的边界方案。",
      keyTakeaways: [
        "Power Query 的每一步都会记录为可复现的 M 脚本链（`Source -> PromotedHeaders -> UnpivotOtherColumns -> GroupedRows`），下个月来新表只需点 Refresh，彻底告别手工复制粘贴。",
        "Excel 透视表和 Python 最怕把月份横排的宽表直接当数据源；选中固定标识列后执行 Unpivot Other Columns，即使下个月新增 `Apr` 或 `May` 列也能自动折叠进规范长表。",
        "单变量求解（Goal Seek）本质是在单调区间内做一维数值求根，只能改动 1 个输入单元格逼近 1 个目标值；双变量模拟运算表（2-Way Data Table）则把两个原始假设参数分别绑定到行与列输入，一次性输出完整情景矩阵。",
      ],
      terms: [
        [
          "Power Query M",
          "Power Query M 语言",
          "Excel 内置的函数式数据整理脚本，记录从读取工作表、提升表头到逆透视和分组汇总的完整步骤链。",
        ],
        [
          "Unpivot Other Columns",
          "逆透视其他列",
          "锁定少数标识列后，将横向铺开的多个月份或指标列自动折叠为属性列与数值列的关键清洗动作。",
        ],
        [
          "Goal Seek",
          "单变量求解",
          "通过数值迭代反复调整唯一输入单元格的取值，使目标公式单元格达到设定数值（如盈亏平衡点利润为 0）。",
        ],
        [
          "Two-Way Data Table",
          "双变量模拟运算表",
          "以行输入单元格和列输入单元格作为两个变量维度，自动把左上角引用公式代入每组参数并生成敏感度网格。",
        ],
        [
          "Break-Even Point",
          "盈亏平衡点",
          "总贡献毛利恰好覆盖固定成本时的销量或单价阈值，是经营财务与定价敏感度分析的核心基准。",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Power Query M Automation: Turning Wide Monthly Reports into Tidy Tables",
        blocks: [
          {
            type: "paragraph",
            body: "Finance and operations teams frequently export wide spreadsheets where `Jan`, `Feb`, and `Mar` sit across separate columns. Manual copy-paste cleanup breaks the moment `Apr` arrives next month. **Power Query** records every transformation as an immutable M pipeline (`Source -> PromotedHeaders -> UnpivotOtherColumns -> GroupedRows`) so refreshing next month's report takes one click.",
          },
          {
            type: "note",
            tone: "mistake",
            title: "Never Choose Unpivot Selected Columns on Growing Month Lists",
            body: "If you highlight `Jan` through `Mar` and click `Unpivot Columns`, the M code hardcodes those three column names—leaving `Apr` unstacked next month. Always select the stable key columns (`SKU`, `Region`) and choose `Unpivot Other Columns` so future month columns fold automatically into tidy `(Attribute, Value)` rows.",
          },
          {
            type: "code",
            language: "text",
            title: "Power Query M Script: Wide Monthly Sheet to Tidy Summary",
            code: `let
  Source = Excel.CurrentWorkbook(){[Name="RawMonthlySales"]}[Content],
  PromotedHeaders = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
  Unpivoted = Table.UnpivotOtherColumns(
    PromotedHeaders, {"SKU", "Region"}, "Month", "Revenue"
  ),
  Typed = Table.TransformColumnTypes(
    Unpivoted, {{"Month", type text}, {"Revenue", type number}}
  ),
  GroupedRows = Table.Group(
    Typed, {"Region", "Month"},
    {{"TotalRevenue", each List.Sum([Revenue]), type number}}
  )
in
  GroupedRows`,
          },
        ],
      },
      {
        type: "section",
        title: "2. Goal Seek Root Finding & Break-Even Modeling",
        blocks: [
          {
            type: "paragraph",
            body: "Excel's **Goal Seek** (`Data -> What-If Analysis -> Goal Seek`) solves a 1-dimensional equation $f(x) = T$ numerically when you want a specific output in a formula cell (such as Net Profit in `` `$B$6` `` equal to `0`) by varying exactly one raw input cell (such as Unit Volume in `` `$B$4` `` or Unit Price in `` `$B$2` ``).",
          },
          {
            type: "math",
            latex:
              "\\Pi(Q) = (P - c_v)Q - F = 0 \\qquad \\Longrightarrow \\qquad Q^* = \\frac{F}{P - c_v} \\qquad P^* = c_v + \\frac{F}{Q}",
            caption:
              "Profit identity, analytical break-even volume Q*, and break-even price P* mirrored by Goal Seek",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Break-Even Volume & Target Profit Price via Goal Seek Logic",
            given: "Fixed cost $F = 18{,}000$, unit price $P = 120$, and unit variable cost $c_v = 75$.",
            goal: "Find (a) the break-even volume $Q^*$ where $\\Pi(Q^*) = 0$, and (b) the required price $P_{\\text{target}}$ to earn $\\Pi = 9{,}000$ when capacity is capped at $Q = 450$ units.",
            method: "Substitute into the linear profit equation $\\Pi = (P - c_v)Q - F$ and solve for the single changing input cell.",
            steps: [
              {
                title: "Compute break-even volume Q*",
                body: "Unit contribution margin is $P - c_v = 120 - 75 = 45$. Divide fixed cost by contribution margin.",
                formula: "Q^* = \\frac{18{,}000}{120 - 75} = \\frac{18{,}000}{45} = 400\\text{ units}",
              },
              {
                title: "Solve required price for target profit at Q = 450",
                body: "Goal Seek varies the price cell while holding $Q = 450$ and $F = 18{,}000$ fixed until profit hits $9{,}000$.",
                formula: "P_{\\text{target}} = 75 + \\frac{18{,}000 + 9{,}000}{450} = 75 + 60 = 135",
              },
            ],
            answer: "Break-even volume is 400 units; required selling price at Q = 450 for 9,000 profit is 135.",
            check: "Substitute back: (135 - 75) * 450 - 18,000 = 27,000 - 18,000 = 9,000.",
          },
        ],
      },
      {
        type: "section",
        title: "3. One-Way & Two-Way What-If Data Tables for Sensitivity Analysis",
        blocks: [
          {
            type: "paragraph",
            body: "When stakeholders ask how Net Profit changes across a grid of Gross Margin (`30%`, `35%`, `40%`) and Interest Rate (`4%`, `6%`, `8%`), copy-pasting nine separate model sheets invites formula drift. A **2-Way Data Table** links its top-left corner cell directly to the single output formula (e.g., `` `=$B$8` ``) and substitutes row and column header values into two raw input cells (e.g., `` `$B$3` `` for Margin and `` `$B$5` `` for Interest Rate).",
          },
          {
            type: "table",
            title: "2-Way Sensitivity Grid: Net Profit (k USD) for Revenue=1000, OpEx=220, Debt=1500",
            columns: ["Gross Margin \\ Interest Rate", "4.0%", "6.0%", "8.0%"],
            rows: [
              ["30%", "20", "-10", "-40"],
              ["35%", "70", "40", "10"],
              ["40%", "120", "90", "60"],
            ],
          },
          {
            type: "note",
            tone: "warning",
            title: "Why Every Cell in a Data Table Sometimes Repeats the Same Value",
            body: "Two common culprits break Excel Data Tables: (1) Workbook calculation is set to `Automatic Except for Data Tables` (press `F9` to recalculate), or (2) your `Row input cell` or `Column input cell` points to a derived formula instead of a raw hardcoded input like `` `$B$3` ``.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: Break-Even Solver & 2D Sensitivity Grid",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Mirror Goal Seek (Bisection Root Finder) & 2-Way Data Table in Python",
            runnable: "python",
            code: `def profit_volume(q, fixed_cost=18000.0, price=120.0, var_cost=75.0):
    return (price - var_cost) * q - fixed_cost

def goal_seek_bisection(fn, low, high, tol=1e-6):
    for _ in range(100):
        mid = 0.5 * (low + high)
        if abs(fn(mid)) < tol:
            return mid
        if fn(low) * fn(mid) <= 0:
            high = mid
        else:
            low = mid
    return 0.5 * (low + high)

q_star = goal_seek_bisection(profit_volume, 0.0, 2000.0)

def net_profit(margin, rate, revenue=1000.0, opex=220.0, debt=1500.0):
    return revenue * margin - opex - debt * rate

sample_cell = net_profit(0.35, 0.06)
print(
    f"Break-even Q*: {q_star:.1f} | "
    f"Profit(m=0.35, r=0.06): {sample_cell:.1f}"
)`,
            expected: "Break-even Q*: 400.0 | Profit(m=0.35, r=0.06): 40.0",
          },
          {
            type: "summary",
            points: [
              "Replace brittle manual copy-paste cleanup with Power Query M pipelines (`PromoteHeaders -> UnpivotOtherColumns -> GroupedRows`).",
              "Always lock stable identifier columns and run `Unpivot Other Columns` so newly added monthly columns stay automated.",
              "Use Goal Seek for 1D target root finding and 2-Way Data Tables tied to raw input cells for scenario sensitivity grids.",
              "Cross-check critical spreadsheet models with short Python root-finding and grid verification scripts.",
            ],
          },
          {
            type: "references",
            items: [
              {
                title: "Microsoft · Power Query M Formula Language Reference",
                url: "https://learn.microsoft.com/en-us/powerquery-m/",
              },
              {
                title: "Microsoft · Use Goal Seek to Find the Result You Want",
                url: "https://support.microsoft.com/en-us/office/use-goal-seek-to-find-the-result-you-want-by-adjusting-an-input-value-320cb99e-f4a4-417f-b1c3-4f369d6e66c7",
              },
              {
                title: "Microsoft · Calculate Multiple Results Using a Data Table",
                url: "https://support.microsoft.com/en-us/office/calculate-multiple-results-by-using-a-data-table-e95e2487-6ca6-4413-ad12-77542a5ea50b",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "tool101-ch3-q1",
        type: "single",
        level: "application",
        prompt: "Your monthly sales workbook currently has columns `SKU`, `Region`, `Jan`, `Feb`, and `Mar`, and next month `Apr` will be added. Which Power Query M operation guarantees `Apr` automatically stacks into the tidy long table on Refresh?",
        options: [
          {
            id: "opt-a",
            label: "Select `Jan`, `Feb`, `Mar` and run `Table.Unpivot`.",
          },
          {
            id: "opt-b",
            label: "Select `SKU` and `Region` and run `Table.UnpivotOtherColumns`.",
          },
          {
            id: "opt-c",
            label: "Copy and paste `Apr` values manually under `Jan` before refreshing.",
          },
          {
            id: "opt-d",
            label: "Transpose the entire table without promoting headers.",
          },
        ],
        answer: "opt-b",
        explanation: "`Table.UnpivotOtherColumns` anchors the fixed ID columns (`SKU`, `Region`) and dynamically folds every other column—including future months like `Apr`—into Attribute/Value rows.",
        hint: "Think about which step avoids hardcoding the existing month column names.",
      },
      {
        id: "tool101-ch3-q2",
        type: "boolean",
        level: "concept",
        prompt: "True or False: In an Excel 2-Way Data Table, pointing the Row Input Cell to a derived formula cell instead of a raw hardcoded input cell causes the sensitivity grid to fail to vary that parameter.",
        answer: true,
        explanation: "Excel Data Tables substitute each scenario value directly into the specified input cells. If an input cell contains a formula depending on other cells, the substitution either breaks or fails to propagate consistently.",
        hint: "What kind of cell should Row Input Cell and Column Input Cell reference?",
      },
      {
        id: "tool101-ch3-q3",
        type: "number",
        level: "calculation",
        prompt: "Suppose fixed cost is $F = 24{,}000$, unit selling price is $P = 150$, and unit variable cost is $c_v = 90$. What break-even sales volume $Q^*$ would Excel Goal Seek find for zero profit?",
        answer: 400,
        tolerance: 0,
        explanation: "Contribution margin per unit is $150 - 90 = 60$, so $Q^* = 24{,}000 / 60 = 400$ units.",
        hint: "Divide fixed cost F by the unit contribution margin (P - c_v).",
      },
      {
        id: "tool101-ch3-q4",
        type: "program",
        level: "application",
        prompt: "Write `two_way_profit(model, scenario)` where `model = [revenue, opex, debt]` and `scenario = [margin, interest_rate]`, returning `revenue * margin - opex - debt * interest_rate`.",
        starter: `def two_way_profit(model, scenario):
    revenue, opex, debt = model
    margin, interest_rate = scenario
    return revenue * margin - opex - debt * interest_rate`,
        functionName: "two_way_profit",
        cases: [
          { args: [[1000.0, 220.0, 1500.0], [0.35, 0.06]], expected: 40.0 },
          { args: [[1000.0, 220.0, 1500.0], [0.30, 0.08]], expected: -40.0 },
          { args: [[500.0, 100.0, 400.0], [0.40, 0.05]], expected: 80.0 },
        ],
        tolerance: 1e-6,
        explanation: "Evaluating `revenue * margin - opex - debt * interest_rate` reproduces a single cell inside the 2-way What-If sensitivity matrix.",
        hint: "Unpack `[revenue, opex, debt]` and `[margin, interest_rate]` and compute gross profit minus opex minus interest cost.",
      },
    ],
  },

  // ── 3. TOOL 102 Chapter 3 ─────────────────────────────────────────────────
  {
    id: "tool102-ch3",
    courseId: "tool102",
    number: 3,
    title: "Linux 进程与内存剖析（top/htop）、SSH 隧道端口转发与 GPU 显存排查",
    english: "Linux Process & Memory Profiling, SSH Tunneling & GPU VRAM Troubleshooting",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "TOOL102 Chapter 1: Bash navigation, permissions, pipes, and process exit codes",
      "TOOL102 Chapter 2: Remote SSH keys, tmux persistent sessions, and Conda/venv environments",
    ],
    learningObjectives: [
      "Interpret top, htop, and free -h metrics (RES vs VIRT, page cache vs real OOM pressure) and diagnose exit code 137",
      "Create encrypted SSH local port forwarding tunnels to access remote Jupyter or TensorBoard securely",
      "Budget GPU VRAM across weights, Adam optimizer states, gradients, and activations to resolve CUDA OOM errors",
    ],
    chineseGuide: {
      why: "在学校计算集群或云 GPU 上跑实验时，最常卡住的三件事是：看到 `free -h` 里 free 很少就以为内存将尽、训练脚本突然静默退出返回 `137` 却不知是 OOM Killer 所为；为了看 TensorBoard 把调试端口直接暴露到公网；以及遇到 `CUDA out of memory` 只会反复缩小学习率或重启内核。这一章带你把系统内存、SSH 通道与 GPU 显存账本彻底理清。",
      keyTakeaways: [
        "排查 Linux 内存消耗要看 `htop` 的 `RES`（物理常驻内存）和 `free -h` 的 `available`（含可回收 Page Cache），不要被虚拟地址空间 `VIRT` 或极低的 `free` 误导；退出码 `137`（`128 + 9`）几乎总意味着被 OOM Killer 发送 `SIGKILL` 强杀。",
        "远程查看 Jupyter（8888）或 TensorBoard（6006）应使用 `ssh -L` 本地端口转发，在加密隧道内把远端回环端口映射回自己电脑，避免修改公网防火墙。",
        "GPU 训练显存分为四部分：权重 + 梯度 + 优化器状态 + 前向激活值；混合精度 Adam 每个参数占 12–16 字节静态显存，而减小 micro-batch 并开启梯度累积可在不改变等效总批量的前提下大幅削减激活显存。",
      ],
      terms: [
        [
          "RES vs VIRT",
          "物理常驻内存与虚拟内存",
          "RES 表示进程当前真正占用的物理 RAM 大小，VIRT 则包含尚未分配物理页的虚拟地址映射与共享库。",
        ],
        [
          "Linux Page Cache",
          "Linux 页缓存与可用内存",
          "内核把暂时空闲的 RAM 用来缓存磁盘文件以加速 I/O，当进程需要内存时可即时回收，因此评估余量应看 available。",
        ],
        [
          "Exit Code 137 (SIGKILL)",
          "137 强杀退出码",
          "数值等于 128 加信号 9（SIGKILL），在数据预处理或 PyTorch DataLoader 崩溃时通常指示触发系统或容器 OOM Killer。",
        ],
        [
          "SSH Local Port Forwarding",
          "SSH 本地端口转发",
          "通过 ssh -L 参数将本机端口的加密流量经 SSH 隧道转发至远端节点的内部端口，无需暴露公网服务。",
        ],
        [
          "Activation VRAM vs Optimizer States",
          "激活显存与优化器状态",
          "权重、梯度和 Adam 一二阶矩属于静态显存，随参数量固定；前向激活值则随单卡批量大小和序列长度剧烈放大。",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Reading top, htop, free -h & Diagnosing Exit Code 137 (OOM Killer)",
        blocks: [
          {
            type: "paragraph",
            body: "New Linux users often panic when `free -h` shows only `400Mi` under `free` on a 64 GB server. Linux intentionally uses idle RAM as **page cache** (`buff/cache`) to speed up disk reads and immediately reclaims it when Python requests memory. Always read the `available` column for true memory headroom, and inspect `RES` (Resident Set Size) rather than `VIRT` in `top`/`htop` to find memory hogs.",
          },
          {
            type: "table",
            title: "Linux Memory & Process Signals Cheat Sheet",
            columns: ["Metric / Signal", "Command", "Engineering Meaning"],
            rows: [
              [
                "available",
                "free -h",
                "Free RAM plus reclaimable page cache; real headroom before OOM",
              ],
              [
                "RES vs VIRT",
                "top / htop",
                "RES = actual physical RAM used; VIRT includes unmapped virtual allocations",
              ],
              [
                "Exit code 137",
                "echo $?",
                "128 + 9 (SIGKILL); Linux or cgroup OOM Killer terminated the process",
              ],
              [
                "OOM kernel log",
                "dmesg -T | grep -i oom",
                "Confirms which PID and memory footprint triggered OOM kill",
              ],
            ],
          },
          {
            type: "code",
            language: "text",
            title: "Memory & Process Profiling Commands on a Training Server",
            code: `# 1. Inspect true RAM headroom (look at "available", NOT "free")
free -h

# 2. Sort top 8 processes by physical RES memory (RSS in KB)
ps -eo pid,ppid,user,rss:10,vsz:10,comm --sort=-rss | head -n 9

# 3. Check whether an aborted training job was OOM-killed (exit 137)
python train.py ; echo "Exit status: $?"
dmesg -T | grep -Ei "killed process|out of memory" | tail -n 5`,
          },
        ],
      },
      {
        type: "section",
        title: "2. Secure Remote Visualization with SSH Local Port Forwarding",
        blocks: [
          {
            type: "paragraph",
            body: "Exposing Jupyter (`8888`) or TensorBoard (`6006`) directly on `0.0.0.0` through a public firewall invites automated port scanners. Instead, bind services to `127.0.0.1` on the GPU node and create an encrypted **SSH local port forward** from your laptop. Shell environment variables like `` `$HOME` `` stay untouched on the remote host while browser traffic travels safely inside SSH.",
          },
          {
            type: "note",
            tone: "application",
            title: "Decoding ssh -N -L local_port:target_host:target_port gpu-node",
            body: "Running `ssh -N -L 16006:localhost:6006 gpu-node` listens on `http://localhost:16006` on your laptop, sends packets through the encrypted SSH session to `gpu-node`, and connects to `localhost:6006` from `gpu-node`'s perspective. Add `-N` to open only the tunnel without spawning an interactive shell.",
          },
          {
            type: "code",
            language: "text",
            title: "SSH Tunneling & Live GPU Monitoring Commands",
            code: `# Tunnel remote TensorBoard (6006) & Jupyter (8888) to local ports
ssh -N -L 16006:localhost:6006 -L 18888:localhost:8888 gpu-node

# Watch GPU utilization, VRAM used/total, and temperature every 1 second
watch -n 1 nvidia-smi

# Query exact GPU processes and per-PID VRAM in MiB
nvidia-smi --query-compute-apps=pid,process_name,used_memory --format=csv`,
          },
        ],
      },
      {
        type: "section",
        title: "3. GPU VRAM Budgeting: Weights, Optimizer States & Activations",
        blocks: [
          {
            type: "paragraph",
            body: "Training memory on a GPU has four distinct consumers: **model weights**, **gradients**, **optimizer states**, and **forward activations** saved for backpropagation. In mixed-precision Adam/AdamW, weights and gradients each take 2 bytes per parameter (FP16/BF16), while Adam keeps an FP32 master copy plus FP32 first and second moments ($m, v$)—totaling **16 bytes per parameter** (or 12 bytes without a separate FP32 master copy) before counting a single training sample's activations.",
          },
          {
            type: "math",
            latex:
              "\\mathrm{VRAM}_{\\text{static}} = N_{\\text{params}} \\cdot (b_w + b_g + b_{\\text{opt}}) \\qquad \\text{Mixed-Precision Adam: } 2 + 2 + (4 + 4 + 4) = 16\\text{ bytes/param}",
            caption:
              "Static VRAM per parameter for mixed-precision weights (2B), gradients (2B), and FP32 master + m + v states (12B)",
          },
          {
            type: "example",
            kind: "math",
            level: "application",
            title: "Budgeting VRAM for a 1.5B Model & Resolving CUDA OOM via Gradient Accumulation",
            given: "A $1.5 \\times 10^9$ parameter model trains with mixed-precision Adam ($16$ bytes/param, using $1\\text{ GB} = 10^9$ bytes) on a 32 GB GPU. At `micro_batch = 8`, forward activations consume $1.25$ GB per sample.",
            goal: "Calculate peak VRAM at `micro_batch = 8`, explain why CUDA OOM occurs, and determine the `micro_batch` and `grad_accum_steps` needed to fit under 32 GB while keeping effective batch size equal to 8.",
            method: "Sum static VRAM and batch-scaled activation VRAM, then halve `micro_batch` while doubling gradient accumulation steps.",
            steps: [
              {
                title: "Compute static training VRAM",
                body: "Multiply parameter count by 16 bytes/param and convert to GB.",
                formula: "\\mathrm{VRAM}_{\\text{static}} = 1.5 \\times 10^9 \\times 16\\text{ B} = 24.0\\text{ GB}",
              },
              {
                title: "Compute peak VRAM at micro_batch = 8",
                body: "Add activation VRAM for 8 samples in the micro-batch.",
                formula: "\\mathrm{VRAM}_{\\text{total}}(8) = 24.0 + 8 \\times 1.25 = 34.0\\text{ GB} > 32.0\\text{ GB (OOM!)}",
              },
              {
                title: "Halve micro_batch to 4 with grad_accum_steps = 2",
                body: "Activation VRAM drops linearly while static VRAM stays unchanged, and effective batch size remains 4 * 2 = 8.",
                formula: "\\mathrm{VRAM}_{\\text{total}}(4) = 24.0 + 4 \\times 1.25 = 29.0\\text{ GB} < 32.0\\text{ GB}",
              },
            ],
            answer: "Micro-batch 8 requires 34.0 GB (CUDA OOM); switching to micro-batch 4 with 2 gradient accumulation steps drops peak VRAM to 29.0 GB.",
            check: "Notice that reducing micro-batch shrinks activation memory, whereas switching from Adam to SGD or using ZeRO/LoRA shrinks static optimizer memory.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: Training VRAM Estimator & Batch Planner",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Estimate Static + Activation VRAM in GB for Mixed-Precision Training",
            runnable: "python",
            code: `def estimate_vram_gb(
    params_millions, bytes_per_param, micro_batch, act_gb_per_sample
):
    static_gb = (params_millions * 1e6 * bytes_per_param) / 1e9
    activation_gb = micro_batch * act_gb_per_sample
    return static_gb + activation_gb

vram_oom = estimate_vram_gb(1500.0, 16.0, 8, 1.25)
vram_fit = estimate_vram_gb(1500.0, 16.0, 4, 1.25)
print(
    f"micro_batch=8 -> {vram_oom:.1f} GB | "
    f"micro_batch=4 -> {vram_fit:.1f} GB"
)`,
            expected: "micro_batch=8 -> 34.0 GB | micro_batch=4 -> 29.0 GB",
          },
          {
            type: "summary",
            points: [
              "Check `available` in `free -h` and `RES` in `htop` to separate harmless Linux page cache from real memory pressure.",
              "Treat exit code `137` (`128 + 9`) as a strong indicator of an OOM Kill and verify via `dmesg` or container memory limits.",
              "Use `ssh -N -L` local port forwarding for remote TensorBoard and Jupyter dashboards instead of opening public ports.",
              "Budget GPU VRAM across static states (12–16 B/param for mixed-precision Adam) plus batch-dependent activations, using gradient accumulation to cut micro-batch VRAM.",
            ],
          },
          {
            type: "references",
            items: [
              {
                title: "OpenSSH Manual · Local Port Forwarding (-L)",
                url: "https://man.openbsd.org/ssh",
              },
              {
                title: "PyTorch Docs · CUDA Memory Management & Semantics",
                url: "https://pytorch.org/docs/stable/notes/cuda.html",
              },
              {
                title: "Linux Kernel Docs · /proc/meminfo & Out-Of-Memory Management",
                url: "https://docs.kernel.org/filesystems/proc.html",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "tool102-ch3-q1",
        type: "single",
        level: "analysis",
        prompt: "Your PyTorch DataLoader job crashes mid-epoch with exit code `137`, while `free -h` before the crash showed `free: 350Mi`, `buff/cache: 28Gi`, and `available: 2.1Gi` on a 32 GB node. What happened?",
        options: [
          {
            id: "opt-a",
            label: "A syntax error inside the Python training loop caused exit code 137.",
          },
          {
            id: "opt-b",
            label: "Available RAM dropped below demand (despite page cache), triggering the Linux OOM Killer (`SIGKILL`, 128 + 9).",
          },
          {
            id: "opt-c",
            label: "Your SSH tunnel disconnected, which automatically sends exit code 137.",
          },
          {
            id: "opt-d",
            label: "Only `VIRT` memory exceeded 32 GB while `RES` stayed near zero.",
          },
        ],
        answer: "opt-b",
        explanation: "Exit code `137 = 128 + 9` corresponds to `SIGKILL`, typically sent by the kernel or cgroup OOM Killer when physical RAM allocations (`RES`) exceed available capacity.",
        hint: "Decompose 137 as 128 + signal number 9.",
      },
      {
        id: "tool102-ch3-q2",
        type: "boolean",
        level: "concept",
        prompt: "True or False: Halving `micro_batch` from 8 to 4 while setting `grad_accum_steps = 2` reduces forward activation VRAM without changing the effective optimization batch size.",
        answer: true,
        explanation: "Only `micro_batch` samples reside in GPU activations at one time, halving activation memory, while summing gradients across 2 micro-steps preserves an effective batch size of 4 * 2 = 8.",
        hint: "Compare instantaneous activation memory per forward pass with the number of samples averaged per optimizer step.",
      },
      {
        id: "tool102-ch3-q3",
        type: "number",
        level: "calculation",
        prompt: "Using decimal gigabytes ($1\\text{ GB} = 10^9\\text{ bytes}$), how many GB of static VRAM do weights, gradients, and optimizer states require for a 500M ($0.5 \\times 10^9$) parameter model trained with mixed-precision Adam at 16 bytes/parameter?",
        answer: 8,
        tolerance: 0.01,
        explanation: "$0.5 \\times 10^9 \\times 16\\text{ bytes} = 8.0 \\times 10^9\\text{ bytes} = 8.0\\text{ GB}$.",
        hint: "Multiply 0.5 billion parameters by 16 bytes and divide by 1e9.",
      },
      {
        id: "tool102-ch3-q4",
        type: "program",
        level: "application",
        prompt: "Write `estimate_vram_gb(model_cfg, batch_cfg)` where `model_cfg = [params_millions, bytes_per_param]` and `batch_cfg = [micro_batch, act_gb_per_sample]`, returning total training VRAM in decimal GB (`1 GB = 1e9 bytes`).",
        starter: `def estimate_vram_gb(model_cfg, batch_cfg):
    params_millions, bytes_per_param = model_cfg
    micro_batch, act_gb_per_sample = batch_cfg
    static_gb = (params_millions * 1e6 * bytes_per_param) / 1e9
    activation_gb = micro_batch * act_gb_per_sample
    return static_gb + activation_gb`,
        functionName: "estimate_vram_gb",
        cases: [
          { args: [[1500.0, 16.0], [4.0, 1.25]], expected: 29.0 },
          { args: [[500.0, 16.0], [8.0, 0.5]], expected: 12.0 },
          { args: [[100.0, 12.0], [16.0, 0.25]], expected: 5.2 },
        ],
        tolerance: 1e-6,
        explanation: "Static memory scales linearly with `params_millions * bytes_per_param`, while activation memory scales with `micro_batch * act_gb_per_sample`.",
        hint: "Compute `(params_millions * 1e6 * bytes_per_param) / 1e9 + micro_batch * act_gb_per_sample`.",
      },
    ],
  },

  // ── 4. TOOL 103 Chapter 3 ─────────────────────────────────────────────────
  {
    id: "tool103-ch3",
    courseId: "tool103",
    number: 3,
    title: "工程项目 README 与简历指标写作、学术引用规范与英文技术答辩",
    english: "Technical READMEs, Portfolio Metric Storytelling, Citations & Oral Defense",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "TOOL103 Chapter 1: Structured technical writing, IMRaD abstracts, and visual chart hygiene",
      "TOOL103 Chapter 2: Slide narrative arcs, executive summaries, and reproducible notebook exports",
    ],
    learningObjectives: [
      "Structure an engineering README with leakage guardrails, baseline comparisons, a 3-line quickstart, and honest limitations",
      "Write evidence-backed XYZ resume bullets and BibTeX citations without metric inflation or accidental plagiarism",
      "Answer core ML oral defense questions on baseline choice, data leakage prevention, worst subgroup slice, and latency tradeoffs",
    ],
    chineseGuide: {
      why: "同样做了一个课程项目或实习课题，有人在 GitHub 和简历上只写\"用 XGBoost 做到 96% 准确率\"，面试官三句话就问倒；而真正拿得到 Offer 或高分的项目展示，会把基线对比、防数据泄露护栏、最差子群切片指标与延迟成本权衡交代得清清楚楚。这一章教你用资深工程师与研究者的语言讲好可信的技术故事。",
      keyTakeaways: [
        "高水准 README 是一条五段式工程证据链：Problem Statement -> Data & Leakage Guardrails -> Quantitative Baseline Comparison -> 3-Line Quickstart -> Honest Limitations。",
        "简历项目经历遵循 XYZ 公式（Accomplished [X] as measured by [Y] vs baseline by doing [Z]），每个数字必须能在仓库中复现，绝不隐瞒类别不平衡或最差切片表现。",
        "改写他人论文或复用代码片段时必须用 BibTeX 精确引用并标明来源；英文答辩要提前备好简单基线、防泄露、最差切片和延迟成本四个高频追问的定量回答。",
      ],
      terms: [
        [
          "XYZ Bullet Formula",
          "XYZ 简历量化公式",
          "用相对基线的可验证指标提升（Y）和具体技术手段（Z）支撑项目成果（X），杜绝空泛修饰或孤立准确率。",
        ],
        [
          "Worst-Group Slice Audit",
          "最差子群体切片审计",
          "除了报告总体平均值，还按地区、人群或长尾类别切片列出最低准确率，防止少数群体失败被整体均值掩盖。",
        ],
        [
          "Data Leakage Guardrail",
          "数据泄露护栏",
          "在 README 与答辩中明确说明时间切分或组隔离规则，以及标准化与编码器仅在训练集 fit 的可验证细节。",
        ],
        [
          "BibTeX Citation Key",
          "BibTeX 文献引用键",
          "在报告与文档中用结构化字段记录作者、年份、会议和链接，保证跨章节引用格式统一且可溯源。",
        ],
        [
          "Oral Defense Tradeoff",
          "技术答辩权衡论证",
          "回答为何选择当前架构时，能定量给出准确率收益与推理延迟、显存占用及维护成本之间的交换比。",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Anatomy of an Engineering-Grade Portfolio README",
        blocks: [
          {
            type: "paragraph",
            body: "Reviewers spend less than 60 seconds scanning a GitHub README before deciding whether a project reflects real engineering judgment. Strong portfolio repositories follow a crisp five-part evidence chain: **Problem Statement** (who benefits and what metric matters) -> **Data & Leakage Guardrails** (split strategy and train-only preprocessing) -> **Quantitative Baseline Comparison** -> **Reproducible 3-Line Quickstart** -> **Honest Limitations**.",
          },
          {
            type: "table",
            title: "Five-Section README Checklist: Weak vs Engineering-Grade",
            columns: ["README Section", "Weak Student Habit", "Engineering-Grade Standard"],
            rows: [
              [
                "1. Problem Statement",
                "\"Built an AI predictor for churn\"",
                "Predict 30-day churn to prioritize retention calls under top-10% budget",
              ],
              [
                "2. Leakage Guardrails",
                "No mention of split or preprocessing",
                "Time-ordered split (Jan–Sep train, Oct test); scaler fit strictly on train",
              ],
              [
                "3. Baseline Comparison",
                "Single isolated number: \"96% accuracy\"",
                "Table comparing Majority Dummy, Logistic Regression, and LightGBM on PR-AUC",
              ],
              [
                "4. 3-Line Quickstart",
                "15 manual steps with broken local paths",
                "pip install -r requirements.txt && pytest && python eval.py --split test",
              ],
              [
                "5. Honest Limitations",
                "Omitted or \"future work: use deep learning\"",
                "Worst slice (rural n=50) drops to 0.54 accuracy; calibration drifts after holidays",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "2. XYZ Resume Bullets & BibTeX Citation Integrity",
        blocks: [
          {
            type: "paragraph",
            body: "Weak resumes list tools (`Used PyTorch and Pandas`) or inflated standalone metrics (`Achieved 96% accuracy` on a 95% negative dataset). Use the **XYZ formula**: *Accomplished `[X]` as measured by `[Y]` compared to a baseline, by doing `[Z]`*. Every number must match a reproducible evaluation script, and every external paper or borrowed helper must carry an explicit citation.",
          },
          {
            type: "note",
            tone: "warning",
            title: "Paraphrasing Without Attribution Is Still Accidental Plagiarism",
            body: "Rewriting a paper's method description in your own words—or renaming variables in a copied algorithm—without citing the original authors violates academic and engineering integrity. Always store exact metadata in a `.bib` file and clearly separate what you reproduced from what you engineered.",
          },
          {
            type: "code",
            language: "text",
            title: "XYZ Resume Bullet Comparison & Clean BibTeX Entry Template",
            code: `# Weak bullet (no baseline, vague impact):
- Built a credit risk model using XGBoost and got 94% accuracy.

# Strong XYZ bullet (verifiable gain over baseline + specific mechanism):
- Reduced false-negative defaults by 18% (PR-AUC 0.74 vs 0.61 logistic
  baseline) on 120k loans by adding rolling 90-day delinquency features and
  enforcing time-ordered cross-validation to eliminate target leakage.

# Clean BibTeX citation template (references.bib):
@inproceedings{mitchell2019modelcards,
  author    = {Mitchell, Margaret and Wu, Simone and Zaldivar, Andrew},
  title     = {Model Cards for Model Reporting},
  booktitle = {Proceedings of FAT*},
  year      = {2019},
  pages     = {220--229},
  url       = {https://arxiv.org/abs/1810.03993}
}`,
          },
        ],
      },
      {
        type: "section",
        title: "3. Four High-Frequency Oral Defense Questions & Structured Answers",
        blocks: [
          {
            type: "paragraph",
            body: "During university capstone defenses and technical interviews, examiners probe whether you actually understand failure modes and engineering tradeoffs. Prepare concise, quantified answers to the four questions below before presenting.",
          },
          {
            type: "table",
            title: "Oral Defense Playbook: Four Core Questions & Evidence-Backed Responses",
            columns: [
              "Examiner Question",
              "Weak Defense",
              "Evidence-Backed Answer Structure",
            ],
            rows: [
              [
                "Why not logistic regression?",
                "\"Tree models are newer and better\"",
                "Show table: Logistic PR-AUC 0.61 (1.2 ms) vs LightGBM 0.74 (4.8 ms); non-linear income-debt interactions justify +3.6 ms",
              ],
              [
                "How did you prevent leakage?",
                "\"I used train_test_split with random_state=42\"",
                "Explain group/time split, `sklearn.pipeline.Pipeline` fitting imputers on train only, and post-outcome column audit",
              ],
              [
                "What is your worst failure slice?",
                "\"Overall accuracy is 91.6%, so it works well\"",
                "Name lowest subgroup explicitly (e.g., rural n=50 at 54.0%) and explain sample sparsity or missing feature coverage",
              ],
              [
                "What is the latency/cost tradeoff?",
                "\"It runs fast on my laptop\"",
                "Quote p95 latency (e.g., 18 ms CPU vs 190 ms transformer) and monthly compute cost per 1M predictions",
              ],
            ],
          },
          {
            type: "example",
            kind: "statistics",
            level: "application",
            title: "Auditing Overall Accuracy vs Worst-Subgroup Slice in a Model Report",
            given: "An evaluation set has 3 disjoint regional slices: `urban` ($760 / 800$ correct), `suburban` ($129 / 150$ correct), and `rural` ($27 / 50$ correct).",
            goal: "Compute the aggregate accuracy, the worst-subgroup accuracy, and the slice gap $\\Delta_{\\text{gap}}$ to report honestly in your README.",
            method: "Sum total correct predictions divided by total samples for aggregate accuracy, compute each slice rate $c_g / n_g$, and take the minimum.",
            assumptions: "The 3 regional slices partition the held-out evaluation set cleanly with fixed decision threshold 0.5 and no post-hoc threshold tuning on the test split.",
            steps: [
              {
                title: "Compute overall aggregate accuracy",
                body: "Add correct predictions and sample sizes across all three slices.",
                formula: "\\mathrm{Acc}_{\\text{overall}} = \\frac{760 + 129 + 27}{800 + 150 + 50} = \\frac{916}{1000} = 0.916",
              },
              {
                title: "Evaluate each subgroup accuracy",
                body: "Compute per-slice accuracy independently.",
                formula: "\\mathrm{Acc}_{\\text{urban}} = 0.950 \\qquad \\mathrm{Acc}_{\\text{suburban}} = 0.860 \\qquad \\mathrm{Acc}_{\\text{rural}} = \\frac{27}{50} = 0.540",
              },
              {
                title: "Compute the fairness/reliability slice gap",
                body: "Subtract the worst slice from the overall rate.",
                formula: "\\Delta_{\\text{gap}} = 0.916 - 0.540 = 0.376",
              },
            ],
            answer: "Overall accuracy is 0.916 (91.6%), worst-subgroup accuracy is 0.540 (54.0% on rural, n=50), leaving a 0.376 (37.6 percentage point) slice gap.",
            check: "Notice how reporting only 91.6% hides near-coin-flip performance on rural users, whereas naming the 0.376 gap builds credibility in oral defense.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: Honest Slice-Accuracy Audit Script",
        blocks: [
          {
            type: "math",
            latex:
              "\\mathrm{Acc}_{\\text{overall}} = \\frac{\\sum_{g=1}^{G} c_g}{\\sum_{g=1}^{G} n_g} \\qquad \\mathrm{Acc}_{\\text{worst}} = \\min_{1 \\le g \\le G} \\frac{c_g}{n_g} \\qquad \\Delta_{\\text{gap}} = \\mathrm{Acc}_{\\text{overall}} - \\mathrm{Acc}_{\\text{worst}}",
            caption:
              "Slice-level reporting formulas pairing aggregate accuracy with worst-subgroup performance",
          },
          {
            type: "code",
            language: "python",
            title: "Compute Overall, Worst-Subgroup Accuracy, and Slice Gap for README Tables",
            runnable: "python",
            code: `def slice_audit(corrects, totals):
    overall = sum(corrects) / sum(totals)
    worst = min(c / n for c, n in zip(corrects, totals))
    return overall, worst, overall - worst

overall, worst, gap = slice_audit([760, 129, 27], [800, 150, 50])
print(f"Overall: {overall:.3f} | Worst Slice: {worst:.3f} | Gap: {gap:.3f}")`,
            expected: "Overall: 0.916 | Worst Slice: 0.540 | Gap: 0.376",
          },
          {
            type: "summary",
            points: [
              "Organize every portfolio README around Problem Statement, Leakage Guardrails, Baseline Comparison, 3-Line Quickstart, and Honest Limitations.",
              "Write resume bullets using the XYZ formula anchored to a reproducible baseline rather than isolated accuracy numbers.",
              "Manage references with BibTeX and cite primary sources even when paraphrasing methods or adapting helper functions.",
              "Audit worst-subgroup slices alongside overall metrics so you can answer oral defense questions transparently.",
            ],
          },
          {
            type: "references",
            items: [
              {
                title: "Mitchell et al. · Model Cards for Model Reporting (arXiv)",
                url: "https://arxiv.org/abs/1810.03993",
              },
              {
                title: "Google · Rules of Machine Learning (Best Practices for ML Engineering)",
                url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
              },
              {
                title: "BibTeX Format · Entry Types and Fields Reference",
                url: "https://www.bibtex.org/Format/",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "tool103-ch3-q1",
        type: "single",
        level: "analysis",
        prompt: "Which resume bullet best follows the XYZ formula with an honest, verifiable baseline comparison?",
        options: [
          {
            id: "opt-a",
            label: "Built an AI fraud classifier using Python, Scikit-learn, and XGBoost with high accuracy.",
          },
          {
            id: "opt-b",
            label: "Achieved 99.1% accuracy on fraud detection using deep neural networks.",
          },
          {
            id: "opt-c",
            label: "Improved fraud PR-AUC from 0.58 (logistic baseline) to 0.76 while keeping p95 latency under 15 ms by engineering velocity features under time-ordered validation.",
          },
          {
            id: "opt-d",
            label: "Applied state-of-the-art machine learning algorithms to optimize business KPIs by 200%.",
          },
        ],
        answer: "opt-c",
        explanation: "Option C states the outcome (`Improved fraud PR-AUC`), the baseline-referenced measurement (`0.58 to 0.76` plus latency bound), and the concrete engineering action (`velocity features under time-ordered validation`).",
        hint: "Look for Accomplished [X] as measured by [Y vs baseline] by doing [Z].",
      },
      {
        id: "tool103-ch3-q2",
        type: "boolean",
        level: "concept",
        prompt: "True or False: Rewording a paragraph from an academic paper in your own English phrasing without adding a BibTeX or inline citation is acceptable and does not count as plagiarism.",
        answer: false,
        explanation: "Paraphrasing another author's ideas, experimental findings, or method design without attribution is still plagiarism. Always cite the primary source.",
        hint: "Does changing the wording change who originated the idea?",
      },
      {
        id: "tool103-ch3-q3",
        type: "number",
        level: "calculation",
        prompt: "An evaluation set has 3 disjoint slices: `(760 / 800)`, `(129 / 150)`, and `(27 / 50)`. Compute the slice gap $\\Delta_{\\text{gap}} = \\mathrm{Acc}_{\\text{overall}} - \\mathrm{Acc}_{\\text{worst}}$ as a decimal.",
        answer: 0.376,
        tolerance: 1e-4,
        explanation: "Overall accuracy is $(760 + 129 + 27) / 1000 = 0.916$, worst slice accuracy is $27 / 50 = 0.540$, so the gap is $0.916 - 0.540 = 0.376$.",
        hint: "Compute overall accuracy across all 1,000 samples minus the lowest individual slice rate.",
      },
      {
        id: "tool103-ch3-q4",
        type: "program",
        level: "application",
        prompt: "Write `worst_slice_accuracy(corrects, totals)` taking non-empty equal-length lists of subgroup correct counts and positive subgroup totals, and returning the lowest subgroup accuracy $\\min_i (\\text{corrects}[i] / \\text{totals}[i])$.",
        starter: `def worst_slice_accuracy(corrects, totals):
    return min(c / n for c, n in zip(corrects, totals))`,
        functionName: "worst_slice_accuracy",
        cases: [
          { args: [[760, 129, 27], [800, 150, 50]], expected: 0.54 },
          { args: [[90, 45, 40], [100, 50, 50]], expected: 0.8 },
          { args: [[18, 25], [20, 40]], expected: 0.625 },
        ],
        tolerance: 1e-6,
        explanation: "Auditing `min(c / n for c, n in zip(corrects, totals))` prevents high-volume majority groups from masking low accuracy on smaller slices.",
        hint: "Compute `c / n` for each pair `(c, n)` using `zip(corrects, totals)` and return `min(...)`.",
      },
    ],
  },
];
