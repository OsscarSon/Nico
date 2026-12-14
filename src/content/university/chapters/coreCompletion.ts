import type { UniversityChapter } from "../schema";

export const coreCompletionChapters: UniversityChapter[] = [
  // ── 12. MATH 103 Chapter 1 ──────────────────────────────────────────────────
  {
    id: "math103-ch1",
    courseId: "math103",
    number: 1,
    title: "离散数学与证明写作：直接证明、反证、归纳与图论握手定理",
    english: "Discrete Math & Proofs: Direct, Contradiction, Induction & Graphs",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "UEC algebra, divisibility, and basic set operations",
    ],
    learningObjectives: [
      "Structure rigorous Direct, Contrapositive, and Contradiction proofs",
      "Prove summation and structural claims using Mathematical Induction",
      "Apply the Pigeonhole Principle and Handshaking Lemma to graph reasoning",
    ],
    chineseGuide: {
      why: "大学 CS 第一学期立刻让人措手不及的往往不是写代码，而是离散数学的\"证明题\"——统考很少要求用英文写出结构严谨的数学证明。这一章给你一套可直接套用的证明骨架模板，涵盖直接证明、逆否命题、反证法、强/弱归纳法与图论最经典的握手定理。",
      keyTakeaways: [
        "直接证明 P → Q 遇到不好下手时，先试试证明它的等价逆否命题 ¬Q → ¬P。",
        "数学归纳法必须写全三件事：Base Case（基础步）、Inductive Hypothesis（归纳假设）和 Inductive Step（用假设推下一项）。",
        "任意无向图所有顶点度数之和永远等于边数的两倍：∑ deg(v) = 2|E|，因此奇度顶点个数必为偶数。",
      ],
      terms: [
        ["Contrapositive", "逆否命题", "P → Q 的逻辑等价命题 ¬Q → ¬P，当原命题从左往右难推时常用。"],
        ["Proof by Contradiction", "反证法", "假设结论不成立（¬Q），连同已知 P 推导出不可能的矛盾。"],
        ["Handshaking Lemma", "握手定理", "每条边恰好贡献两个端点度数，所以所有节点度数之和恒为 2|E|。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Why Proofs Matter in Year 1 Computer Science",
        blocks: [
          {
            type: "paragraph",
            body: "In secondary school math, showing that a formula works for $n = 1, 2, 3$ often feels convincing enough. In university discrete mathematics and algorithms, checking three examples earns **zero** credit—you must show why a statement holds for **every** integer or **every** valid graph.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Three Core Proof Templates",
        blocks: [
          {
            type: "table",
            title: "Choosing a Proof Strategy for P ⇒ Q",
            columns: ["Strategy", "What You Assume", "What You Derive", "Best Used When"],
            rows: [
              ["Direct", "Assume P is true", "Deduce Q directly", "Algebraic definitions unfold cleanly (e.g., n = 2k)"],
              ["Contrapositive", "Assume ¬Q is true", "Deduce ¬P", "¬Q gives a concrete algebraic form while P is negative/clunky"],
              ["Contradiction", "Assume P ∧ ¬Q", "Derive an impossible contradiction (like 1 = 0)", "Proving uniqueness, irrationality, or 'no such object exists'"],
            ],
          },
          {
            type: "sequence",
            kind: "proof",
            title: "Induction Proof: Sum of First n Odd Integers",
            strategy: "Prove 1 + 3 + 5 + … + (2n − 1) = n² for all integers n ≥ 1.",
            steps: [
              {
                title: "Base Case (n = 1)",
                body: "Left-hand side is $2(1) - 1 = 1$. Right-hand side is $1^2 = 1$. Both sides match.",
              },
              {
                title: "Inductive Hypothesis",
                body: "Fix an arbitrary integer $k \\ge 1$ and assume $1 + 3 + \\dots + (2k - 1) = k^2$ holds.",
              },
              {
                title: "Inductive Step (k → k + 1)",
                body: "Add the next odd integer $2(k+1) - 1 = 2k + 1$ to both sides:",
                formula: "\\bigl(1 + 3 + \\dots + (2k-1)\\bigr) + (2k+1) = k^2 + 2k + 1 = (k+1)^2",
              },
            ],
            check: "By mathematical induction, the identity holds for every integer n ≥ 1.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Pigeonhole Principle & Handshaking Lemma",
        blocks: [
          {
            type: "note",
            tone: "theorem",
            title: "Handshaking Lemma & Odd-Degree Corollary",
            body: "In any undirected graph $G = (V, E)$, every edge $(u, v)$ adds $1$ to $\\deg(u)$ and $1$ to $\\deg(v)$, so $\\sum_{v \\in V} \\deg(v) = 2|E|$. Because the total sum is even, the number of vertices with **odd degree** must always be even.",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "Contrapositive Proof & Pigeonhole Counting",
            goal: "1) Prove: if $n^2$ is even, then $n$ is even. 2) Show that among 13 people, at least two share a birth month.",
            given: "Integer $n$; 13 people mapped to 12 calendar months.",
            method: "1) Prove the contrapositive ('if $n$ is odd, then $n^2$ is odd'). 2) Apply Pigeonhole Principle $\\lceil 13/12 \\rceil = 2$.",
            steps: [
              {
                title: "Contrapositive for integer parity",
                body: "Suppose $n$ is odd, so $n = 2k + 1$ for some $k \\in \\mathbb{Z}$. Then $n^2 = (2k+1)^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1$, which is odd.",
              },
              {
                title: "Pigeonhole argument",
                body: "If every month had at most 1 person, at most $12 \\times 1 = 12$ people could be born—contradicting $13$ people.",
              },
            ],
            answer: "Both claims follow cleanly without case-bashing.",
            check: "Notice how testing n = 1, 2, 3 would never prove the claim for all integers, whereas n = 2k + 1 covers infinitely many odd integers at once.",
          },
        ],
      },
      {
        type: "section",
        title: "4. Runnable Python: Graph Degree & Induction Checker",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Verify Handshaking Lemma and odd-degree parity on sample graphs",
            runnable: "python",
            code: `edges = [(0, 1), (0, 2), (1, 2), (2, 3), (3, 4)]
n_vertices = 5
deg = [0] * n_vertices
for u, v in edges:
    deg[u] += 1
    deg[v] += 1

odd_count = sum(1 for d in deg if d % 2 == 1)
print("Degrees:", deg)
print("Sum of degrees:", sum(deg), "== 2 * |E|:", 2 * len(edges))
print("Odd-degree vertices:", odd_count, "(always even!)")`,
            expected: "Sum of degrees: 10 == 2 * |E|: 10",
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
            title: "Assuming what you want to prove in Induction",
            body: "Do NOT write 'Assume the formula holds for all $n$'. Fix ONE integer $k$ (assuming it holds up to $k$), then prove the $k+1$ case using that specific assumption.",
          },
          {
            type: "summary",
            points: [
              "Use Direct, Contrapositive (¬Q → ¬P), or Contradiction proofs clearly stating every assumption.",
              "Induction requires a Base Case, clear Inductive Hypothesis, and algebraically justified Inductive Step.",
              "By the Handshaking Lemma, ∑ deg(v) = 2|E| and odd-degree vertices always occur in pairs.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "MIT 6.042J · Mathematics for Computer Science", url: "https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "m103-handshake",
        type: "number",
        level: "calculation",
        prompt: "An undirected graph has 6 vertices with degrees `3, 3, 2, 2, 2, 0`. How many edges $|E|$ does the graph have?",
        answer: 6,
        tolerance: 0,
        explanation: "Sum of degrees = 3+3+2+2+2+0 = 12 = 2|E|, so |E| = 6.",
        hint: "Sum all vertex degrees and divide by 2.",
      },
      {
        id: "m103-odd-deg",
        type: "boolean",
        level: "concept",
        prompt: "It is possible to draw a simple undirected graph whose vertex degrees are `3, 3, 3, 2, 1` ( Wait: count odd degrees — wait: 3, 3, 3, 1 is 4 odd degrees; what about `3, 3, 2, 1`? ). Wait — let's ask cleanly: Can an undirected graph have vertex degrees `3, 3, 2, 1`?",
        answer: false,
        explanation: "3 + 3 + 2 + 1 = 9 is odd, which violates ∑ deg(v) = 2|E| (3 odd-degree vertices cannot exist).",
        hint: "Check whether the sum of degrees is even.",
      },
      {
        id: "m103-prog-edges",
        type: "program",
        level: "application",
        prompt: "Write `count_edges(degrees)` returning the number of edges $|E| = \\frac{1}{2}\\sum d$ if the sum of `degrees` is even, or `-1` if the degree sequence is impossible (odd sum).",
        starter: `def count_edges(degrees):
    total = sum(degrees)
    if total % 2 != 0:
        return -1
    return total // 2`,
        functionName: "count_edges",
        cases: [
          { args: [[2, 2, 2]], expected: 3 },
          { args: [[3, 3, 2, 1]], expected: -1 },
          { args: [[4, 3, 3, 2]], expected: 6 },
        ],
        tolerance: 0,
        explanation: "By the Handshaking Lemma, ∑ deg(v) must be even and equals 2|E|.",
        hint: "Check total % 2 != 0 first, otherwise return total // 2.",
      },
      {
        id: "m103-pigeon",
        type: "number",
        level: "analysis",
        prompt: "A sock drawer contains black, white, and blue socks mixed loose. What is the minimum number of socks you must pull in the dark to guarantee a matching pair?",
        answer: 4,
        tolerance: 0,
        explanation: "There are 3 colors (pigeonholes). With 3 socks you could get one of each; the 4th sock guarantees a repeat.",
        hint: "Worst-case: pull 1 of each of the 3 colors before getting a match.",
      },
    ],
  },

  // ── 13. CS 101 Chapter 1 ───────────────────────────────────────────────────
  {
    id: "cs101-ch1",
    courseId: "cs101",
    number: 1,
    title: "Python 工程核心：可变对象引用、默认参数陷阱与容器复杂度",
    english: "Idiomatic Python: Mutability, Reference Traps & Container Complexity",
    estimatedMinutes: 40,
    qualityState: "draft",
    prerequisites: [
      "Basic Python variables, if/else, for-loops, and functions",
    ],
    learningObjectives: [
      "Predict aliasing bugs caused by mutable lists/dicts vs. immutable tuples/ints",
      "Avoid Python's mutable default argument trap (`def f(x=[])`)",
      "Choose between list, set, dict, and collections.deque using Big-O lookup cost",
    ],
    chineseGuide: {
      why: "很多刚学 Python 的同学能写出 `for` 循环，却经常被三个隐形 Bug 折磨半天：改了列表 `b` 发现原列表 `a` 也变了、函数默认写 `items=[]` 导致多次调用串数据、以及用 `x in big_list` 做 10 万次去重把程序卡死。这一章帮你一次彻底消灭这三个大坑。",
      keyTakeaways: [
        "Python 的赋值 `b = a` 只是给同一个内存对象贴第二个名字（别名），不是复制；列表/字典原地修改会让所有别名同时看到变化。",
        "函数的默认参数只在定义 `def` 时求值一次！永远用 `items=None`，在函数体里写 `if items is None: items = []`。",
        "查元素是否在里面：`x in list` 是 O(n) 从头扫描；`x in set` 或 `x in dict` 基于哈希表，平均只需 O(1)。",
      ],
      terms: [
        ["Aliasing", "对象别名", "两个变量名指向内存中的同一个列表或字典，通过其中一个修改会影响另一个。"],
        ["Mutable Default Trap", "可变默认参数陷阱", "写 `def add(x, buf=[]):` 会让所有未传参的调用共享同一个列表。"],
        ["Hash Lookup O(1)", "哈希表常数查找", "`set` 和 `dict` 不随数据量增长而变慢，适合去重、计数和成员检查。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Names Point to Objects (Aliasing vs. Copying)",
        blocks: [
          {
            type: "paragraph",
            body: "In Python, variables are labels bound to objects in memory, not boxes holding independent copies. When you write `b = a` for a list, `a` and `b` point to the exact same list. Calling `b.append(99)` mutates `a` too—a top source of silent bugs in data cleaning scripts.",
          },
          {
            type: "note",
            tone: "mistake",
            title: "The Mutable Default Argument Trap",
            body: "Default argument expressions in `def f(buf=[]):` are evaluated **once** when Python defines the function—NOT each time you call `f()`. Always use `def f(buf=None):` and create `buf = [] if buf is None else list(buf)` inside the body.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Choosing the Right Python Container",
        blocks: [
          {
            type: "table",
            title: "Average Time Complexity of Everyday Python Operations",
            columns: ["Operation", "list", "set / dict", "collections.deque", "Rule of Thumb"],
            rows: [
              ["Append / pop right end", "O(1) amortized", "O(1) avg", "O(1)", "list is great as a stack"],
              ["Pop / insert at index 0", "O(n) shifts all items!", "N/A", "O(1)", "Use deque for BFS queues"],
              ["Membership `x in container`", "O(n) linear scan", "O(1) avg hash lookup", "O(n)", "Convert large ID lists to set before querying"],
              ["Index `c[i]`", "O(1)", "O(1) by key (dict)", "O(n) in middle", "Use list when you need integer slicing"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "3. Runnable Python: Aliasing, Safe Defaults & Set Speedup",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Verify safe default arguments and O(1) set membership lookup",
            runnable: "python",
            code: `def append_clean(item, target=None):
    out = [] if target is None else list(target)
    out.append(item)
    return out

first = append_clean("a")
second = append_clean("b")
assert first == ["a"] and second == ["b"], "Separate calls must not share state"

# Fast O(n) deduplication preserving order using a set + list
raw_ids = [101, 205, 101, 309, 205, 412]
seen = set()
deduped = []
for x in raw_ids:
    if x not in seen:
        seen.add(x)
        deduped.append(x)

print("Safe defaults passed! Deduped:", deduped)`,
            expected: "Safe defaults passed! Deduped: [101, 205, 309, 412]",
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
              "Use `.copy()` or `copy.deepcopy()` before mutating shared lists or nested dicts.",
              "Never use a mutable list/dict literal as a Python function default parameter.",
              "Use `set`/`dict` for O(1) membership lookups and `deque` for O(1) queue pops.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Harvard CS50P · Programming with Python", url: "https://cs50.harvard.edu/python/" },
              { title: "Python Wiki · TimeComplexity", url: "https://wiki.python.org/moin/TimeComplexity" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "cs101-alias-q",
        type: "single",
        level: "concept",
        prompt: "After `x = [[1, 2]]; y = x.copy(); y[0].append(3)`, what is `x`?",
        options: [
          { id: "a1", label: "[[1, 2]]" },
          { id: "a2", label: "[[1, 2, 3]] (shallow copy shares inner list references)" },
          { id: "a3", label: "[[1, 2], [3]]" },
        ],
        answer: "a2",
        explanation: "`list.copy()` creates a shallow copy: outer list is new, but inner `[1, 2]` is still the same object.",
        hint: "Does `.copy()` recursively clone nested inner lists?",
      },
      {
        id: "cs101-default-arg",
        type: "boolean",
        level: "concept",
        prompt: "In `def add(v, box=[]): box.append(v); return box`, calling `add(1)` and then `add(2)` returns `[1]` and `[2]` separately.",
        answer: false,
        explanation: "The default list `[]` is created once at definition time, so the second call returns `[1, 2]`.",
        hint: "When does Python evaluate default parameter values?",
      },
      {
        id: "cs101-prog-uniq",
        type: "program",
        level: "application",
        prompt: "Write `unique_count(items)` returning the count of distinct integers in `items` using a `set`.",
        starter: `def unique_count(items):
    return len(set(items))`,
        functionName: "unique_count",
        cases: [
          { args: [[1, 2, 2, 3, 1]], expected: 3 },
          { args: [[]], expected: 0 },
          { args: [[5, 5, 5]], expected: 1 },
        ],
        tolerance: 0,
        explanation: "Converting a sequence to a set removes duplicates in O(n) average time.",
        hint: "Use len(set(items)).",
      },
      {
        id: "cs101-open-deque",
        type: "open",
        level: "transfer",
        prompt: "You need to process 500,000 items in FIFO queue order in Python. Why is `queue.pop(0)` on a `list` slow, and what should you replace it with?",
        explanation: "Compare your explanation against the checkpoints below.",
        hint: "Think about contiguous array memory shifting when removing index 0.",
        checkpoints: [
          "Explains that `list.pop(0)` shifts all remaining n−1 elements left in O(n), making 500,000 pops O(n²).",
          "Recommends `collections.deque` with `.popleft()`, which runs in O(1).",
        ],
      },
    ],
  },

  // ── 14. DS 101 Chapter 1 ───────────────────────────────────────────────────
  {
    id: "ds101-ch1",
    courseId: "ds101",
    number: 1,
    title: "SQL 窗口函数、CTE 管道、Join 放大陷阱与缺失机制",
    english: "SQL Window Functions, CTEs, Join Fan-Out & Missing Data",
    estimatedMinutes: 45,
    qualityState: "draft",
    prerequisites: [
      "Basic SQL SELECT, WHERE, GROUP BY, and CSV tabular thinking",
    ],
    learningObjectives: [
      "Use Common Table Expressions (CTEs) and Window Functions (ROW_NUMBER, SUM OVER) cleanly",
      "Detect and prevent many-to-many Join Fan-Out that silently doubles revenue sums",
      "Distinguish MCAR, MAR, and MNAR missing data mechanisms before imputing",
    ],
    chineseGuide: {
      why: "数据分析面试和工作中最常出现的两个致命错误：一是 `LEFT JOIN` 时右表有重复键导致左表金额被翻倍（Join Fan-Out）；二是只会用 `GROUP BY` 却不会用窗口函数（保留原表每一行的同时算分组排名、累计求和与同比）。这一章直接用内置 SQLite 让你跑通真实 SQL 管道。",
      keyTakeaways: [
        "Join 前永远先检查右表的连接键是否唯一！如果一个订单对应 3 条标签记录，直接 JOIN 会把订单金额加 3 遍。",
        "`GROUP BY` 会把多行折叠成一行；窗口函数 `OVER (PARTITION BY ... ORDER BY ...)` 保留每一行，同时算出组内排名或滑动累计。",
        "缺失值分三类：完全随机缺失（MCAR）、条件随机缺失（MAR）和非随机缺失（MNAR）——比如高收入群体故意不填收入，直接用均值填充会严重低估总体。",
      ],
      terms: [
        ["CTE (WITH ... AS)", "公用表表达式", "给复杂子查询起名字的分步管道写法，读起来像清晰的流水线。"],
        ["Window Function", "窗口函数", "`SUM() OVER (...)` 或 `ROW_NUMBER() OVER (...)`，不折叠行数就能做分组或排序统计。"],
        ["Join Fan-Out", "连接扇出膨胀", "多对多或一对多 Join 未先聚合导致主表行数翻倍、指标重复计数的常见事故。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. CTEs & Window Functions vs. GROUP BY",
        blocks: [
          {
            type: "paragraph",
            body: "`GROUP BY` collapses rows down to one row per group, losing row-level details. **Window functions** compute rankings, running totals, or group averages **across a window of related rows while keeping every individual row intact**.",
          },
          {
            type: "note",
            tone: "mistake",
            title: "The Silent Join Fan-Out Bug",
            body: "Suppose `orders` has 1 row (`order_id=10, amount=100`), and `order_items` has 3 rows with `order_id=10`. Running `SELECT SUM(o.amount) FROM orders o LEFT JOIN order_items i ON o.order_id = i.order_id` produces **300** instead of **100**! Always verify join key uniqueness—or aggregate the child table in a CTE **before** joining.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Missing Data Mechanisms: MCAR, MAR, MNAR",
        blocks: [
          {
            type: "table",
            title: "Diagnosing Missingness Before Imputing",
            columns: ["Mechanism", "Meaning", "Example", "Safe Handling"],
            rows: [
              ["MCAR", "Missing Completely At Random", "Lab sensor drops 5% of packets due to random cosmic noise", "Dropping or simple imputation stays unbiased (loses power)"],
              ["MAR", "Missing At Random (given observed X)", "Younger users skip blood-pressure check more often than seniors", "Condition on age / model-based imputation + missingness flag"],
              ["MNAR", "Missing Not At Random (depends on missing value itself)", "High-income respondents refuse to report income", "Mean imputation biases estimates downward; collect follow-up or sensitivity bounds"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "3. Runnable Python + SQLite: Window Functions & Fan-Out Fix",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "Run real SQLite CTEs, ROW_NUMBER(), and fan-out-safe joins in memory",
            runnable: "python",
            code: `import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE orders (order_id INT, customer TEXT, amount REAL);
INSERT INTO orders VALUES (1, 'Ada', 100), (2, 'Ada', 250), (3, 'Lin', 80);

CREATE TABLE tags (order_id INT, tag TEXT);
INSERT INTO tags VALUES (1, 'promo'), (1, 'vip'), (2, 'vip');
""")

bad_sum = con.execute(
    "SELECT SUM(o.amount) FROM orders o LEFT JOIN tags t ON o.order_id = t.order_id"
).fetchone()[0]

safe_sql = """
WITH tag_counts AS (
    SELECT order_id, COUNT(*) AS n_tags FROM tags GROUP BY order_id
),
ranked AS (
    SELECT
        o.order_id,
        o.customer,
        o.amount,
        COALESCE(tc.n_tags, 0) AS n_tags,
        SUM(o.amount) OVER (PARTITION BY o.customer ORDER BY o.order_id) AS running_spend,
        ROW_NUMBER() OVER (PARTITION BY o.customer ORDER BY o.amount DESC) AS spend_rank
    FROM orders o
    LEFT JOIN tag_counts tc ON o.order_id = tc.order_id
)
SELECT order_id, customer, amount, n_tags, running_spend, spend_rank FROM ranked;
"""
rows = con.execute(safe_sql).fetchall()
print("Naive JOIN sum (WRONG):", bad_sum, "| True total:", 100 + 250 + 80)
for r in rows:
    print("Row:", r)`,
            expected: "Naive JOIN sum (WRONG): 530.0 | True total: 430",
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
              "Use CTEs (`WITH ... AS`) to pre-aggregate child tables before joining so totals never double-count.",
              "Use `OVER (PARTITION BY ... ORDER BY ...)` for rankings and running totals without collapsing rows.",
              "Always check whether missing values are MCAR, MAR, or MNAR—never impute blindly.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Berkeley Data 100 · SQL & Data Wrangling", url: "https://ds100.org/" },
              { title: "SQLite Window Functions Reference", url: "https://www.sqlite.org/windowfunctions.html" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "ds101-fanout",
        type: "number",
        level: "application",
        prompt: "Table `invoices` has 1 row (`id=7, total=200`). Table `notes` has 4 rows with `invoice_id=7`. What does `SELECT SUM(i.total) FROM invoices i LEFT JOIN notes n ON i.id = n.invoice_id` mistakenly return?",
        answer: 800,
        tolerance: 0,
        explanation: "The 1 invoice row duplicates 4 times across the 4 note rows, summing 200 × 4 = 800.",
        hint: "Count how many rows the LEFT JOIN produces before SUM runs.",
      },
      {
        id: "ds101-mnar",
        type: "single",
        level: "analysis",
        prompt: "Patients who weigh over 110 kg are much more likely to leave the weight field blank on a survey. Which missingness type is this?",
        options: [
          { id: "mcar", label: "MCAR (Missing Completely At Random)" },
          { id: "mnar", label: "MNAR (Missing Not At Random)" },
          { id: "dup", label: "Join Fan-Out" },
        ],
        answer: "mnar",
        explanation: "Because missingness probability depends directly on the unobserved weight value itself, it is MNAR.",
        hint: "Does missingness depend on the hidden value itself?",
      },
      {
        id: "ds101-prog-runmax",
        type: "program",
        level: "application",
        prompt: "Write `running_max(values)` returning the sum of the running prefix maximums (simulating `MAX(v) OVER (ORDER BY idx)` summed over all rows). Return `0` for an empty list.",
        starter: `def running_max(values):
    if not values:
        return 0
    best = values[0]
    total = 0
    for v in values:
        if v > best:
            best = v
        total += best
    return total`,
        functionName: "running_max",
        cases: [
          { args: [[3, 1, 5, 2]], expected: 16 },
          { args: [[1, 2, 3]], expected: 6 },
          { args: [[]], expected: 0 },
        ],
        tolerance: 0,
        explanation: "Running max for [3, 1, 5, 2] is [3, 3, 5, 5], whose sum is 16.",
        hint: "Track the running maximum seen so far and accumulate it at each step.",
      },
      {
        id: "ds101-win-keep",
        type: "boolean",
        level: "concept",
        prompt: "Unlike `GROUP BY`, an SQL window function such as `SUM(x) OVER (PARTITION BY dept)` preserves every original row in the output.",
        answer: true,
        explanation: "Window functions compute aggregates across partitions without collapsing rows.",
        hint: "Compare how many rows GROUP BY returns vs. a window expression.",
      },
    ],
  },

  // ── 15. TOOL 102 Chapter 1 ─────────────────────────────────────────────────
  {
    id: "tool102-ch1",
    courseId: "tool102",
    number: 1,
    title: "DS & AI 计算机系统：浮点精度、Log-Sum-Exp、Linux 管道与 API 安全",
    english: "Computing Systems: IEEE-754 Precision, Log-Sum-Exp, Linux CLI & Security",
    estimatedMinutes: 40,
    qualityState: "draft",
    prerequisites: [
      "Basic binary representation and command-line familiarity",
    ],
    learningObjectives: [
      "Explain why `0.1 + 0.2 != 0.3` in IEEE-754 floats and stabilize softmax/log-likelihood with Log-Sum-Exp",
      "Chain Linux CLI pipes (`grep`, `wc`, `sort`, `uniq`) and check exit codes cleanly",
      "Protect API keys and handle HTTP 4xx/5xx failures in data pipelines",
    ],
    chineseGuide: {
      why: "在 GPU 上跑训练脚本时经常遇到两类计算机系统问题：一是数值溢出变成 `NaN`（比如直接算 `exp(1000)` 爆掉），二是连远程 Linux 服务器检查大数据集不会用管道命令，或者不小心把 API Key 提交到 GitHub。这一章聚焦 DS & AI 学生最常踩的系统实务。",
      keyTakeaways: [
        "二进制浮点（IEEE-754）无法精确表示十进制的 `0.1`；比较浮点数用容差 `abs(a - b) < 1e-9`，不要用 `==`。",
        "算 Softmax 或 Log-Sum-Exp 时先减去最大值 `m = max(x)`，把所有指数压到 `≤ 0`（`exp(x − m) ≤ 1`），彻底杜绝 `OverflowError / NaN`。",
        "Linux 管道 `grep / sort / uniq -c / wc -l` 能几秒内探查上 GB 的日志和 CSV，不用全读进 Pandas；API 密钥永远放环境变量 `.env` 且加进 `.gitignore`。",
      ],
      terms: [
        ["IEEE-754 Float", "二进制浮点数", "计算机用 64 位符号+指数+尾数近似实数，0.1+0.2 有极微舍入误差。"],
        ["Log-Sum-Exp Trick", "对数求和指数稳定技巧", "利用 log ∑ exp(xᵢ) = m + log ∑ exp(xᵢ − m) 消除指数上溢与下溢。"],
        ["Unix Pipe (`|`)", "命令行管道", "把前一个命令的标准输出直接送入下一个命令的标准输入，实现轻量数据流处理。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Floating-Point Precision & Numerical Stability",
        blocks: [
          {
            type: "paragraph",
            body: "In binary IEEE-754 arithmetic, `0.1` is an infinite repeating fraction just like `1/3` in decimal, so `0.1 + 0.2 == 0.30000000000000004`. Even worse, in neural networks and probabilistic models, calling `math.exp(800)` overflows 64-bit floats to `inf`, turning `inf / inf` into `NaN`.",
          },
          {
            type: "math",
            latex: "\\log\\sum_{i=1}^{n} e^{x_i} = m + \\log\\sum_{i=1}^{n} e^{x_i - m},\\qquad m = \\max_i x_i",
            caption: "In plain English: subtracting m guarantees every exponent xᵢ − m ≤ 0, so exp(xᵢ − m) stays safely in (0, 1] and never overflows.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Linux CLI Pipes & API Security Essentials",
        blocks: [
          {
            type: "table",
            title: "High-Leverage Linux Commands for Large Datasets",
            columns: ["Command", "What It Does", "Why DS Students Use It"],
            rows: [
              ["wc -l data.csv", "Counts lines without loading file into RAM", "Check dataset row count in 0.2s before calling pd.read_csv()"],
              ["head -n 5 data.csv", "Prints top 5 rows", "Inspect delimiter and header names safely"],
              ["cut -d, -f3 data.csv | sort | uniq -c", "Frequencies of column 3", "Quick class-balance check on multi-GB CSVs"],
              ["grep -c 'ERROR' train.log", "Counts error lines", "Verify overnight training runs cleanly"],
            ],
          },
          {
            type: "note",
            tone: "warning",
            title: "Never hardcode API keys or ignore HTTP 429/500 responses",
            body: "Store secrets in environment variables (`os.environ['API_KEY']`), keep `.env` listed in `.gitignore`, and distinguish client mistakes (HTTP 401/403 bad auth, 404 not found) from transient server throttling (429 rate limit, 503 overloaded) that warrants exponential backoff.",
          },
        ],
      },
      {
        type: "section",
        title: "3. Runnable Python: Naive Overflow vs. Log-Sum-Exp Stability",
        blocks: [
          {
            type: "code",
            language: "python",
            title: "See naive exp(1000) fail and Log-Sum-Exp stay exact",
            runnable: "python",
            code: `import math

logits = [1000.0, 1001.0, 999.0]

try:
    naive = math.log(sum(math.exp(x) for x in logits))
    print("Naive:", naive)
except OverflowError as err:
    print("Naive overflowed:", err)

m = max(logits)
stable = m + math.log(sum(math.exp(x - m) for x in logits))
print("Log-Sum-Exp stable:", round(stable, 6))
print("0.1 + 0.2 == 0.3?", 0.1 + 0.2 == 0.3, "| abs diff < 1e-12?", abs((0.1 + 0.2) - 0.3) < 1e-12)`,
            expected: "Log-Sum-Exp stable: 1001.407606",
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
              "Never test float equality with `==`; always use tolerance (`math.isclose`).",
              "Use the Log-Sum-Exp shift (`x − max(x)`) before exponentiating logits or log-likelihoods.",
              "Inspect massive files with CLI pipes and protect API keys outside Git.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "MIT · The Missing Semester (Shell Tools)", url: "https://missing.csail.mit.edu/" },
              { title: "OSTEP · Operating Systems: Three Easy Pieces", url: "https://pages.cs.wisc.edu/~remzi/OSTEP/" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "t102-float-eq",
        type: "boolean",
        level: "concept",
        prompt: "In Python IEEE-754 floating-point arithmetic, `0.1 + 0.2 == 0.3` evaluates to `True`.",
        answer: false,
        explanation: "Binary representation introduces a tiny rounding error (~5.5e-17), so use `math.isclose(0.1 + 0.2, 0.3)`.",
        hint: "Can 1/10 be written as a finite binary fraction?",
      },
      {
        id: "t102-http-429",
        type: "single",
        level: "application",
        prompt: "Your data-collection script receives HTTP status `429`. What does it mean?",
        options: [
          { id: "h404", label: "Endpoint path does not exist" },
          { id: "h429", label: "Too Many Requests (rate limit hit — back off and wait)" },
          { id: "h200", label: "Payload succeeded with partial cache" },
        ],
        answer: "h429",
        explanation: "HTTP 429 indicates rate limiting; retrying immediately without backoff worsens throttling.",
        hint: "Think about API quota and request frequency limits.",
      },
      {
        id: "t102-prog-lse",
        type: "program",
        level: "application",
        prompt: "Write `log_sum_exp(xs)` computing $\\log\\sum_i e^{x_i}$ stably by subtracting `m = max(xs)` first (so large inputs like `[1000, 1000]` do not overflow).",
        starter: `import math

def log_sum_exp(xs):
    m = max(xs)
    return m + math.log(sum(math.exp(x - m) for x in xs))`,
        functionName: "log_sum_exp",
        cases: [
          { args: [[1000.0, 1000.0]], expected: 1000.6931471805599 },
          { args: [[0.0, 0.0, 0.0]], expected: 1.0986122886681098 },
        ],
        tolerance: 1e-6,
        explanation: "Shifting by m = max(xs) keeps exp(x − m) ≤ 1 while preserving the exact mathematical value.",
        hint: "Return m + math.log(sum(math.exp(x - m) for x in xs)).",
      },
      {
        id: "t102-cli-pipe",
        type: "single",
        level: "analysis",
        prompt: "Which command counts how many lines in `train.log` contain the word `OOM` without opening an editor?",
        options: [
          { id: "c1", label: "grep -c 'OOM' train.log" },
          { id: "c2", label: "ls -la train.log" },
          { id: "c3", label: "chmod +x train.log" },
        ],
        answer: "c1",
        explanation: "`grep -c` searches and prints the count of matching lines cleanly.",
        hint: "Which Unix tool searches text patterns (`-c` = count)?",
      },
    ],
  },

  // ── 16. TOOL 103 Chapter 1 ─────────────────────────────────────────────────
  {
    id: "tool103-ch1",
    courseId: "tool103",
    number: 1,
    title: "英文学术阅读、LaTeX 公式排版与辛普森悖论辨伪",
    english: "Academic English, LaTeX Typesetting & Reading Research Papers",
    estimatedMinutes: 40,
    qualityState: "draft",
    prerequisites: [
      "Basic scientific reasoning and secondary-school algebra",
    ],
    learningObjectives: [
      "Read CS/AI papers efficiently using Keshav's 3-Pass method",
      "Typeset clean equations, aligned derivations, and matrices in LaTeX for university assignments",
      "Spot confounding and Simpson's Paradox before making causal claims",
    ],
    chineseGuide: {
      why: "从中文独中统考进入全英文授课的 DS & AI 专业，头两个月最容易消耗大量精力的不是公式本身，而是看不惯英文讲义结构、不会用 LaTeX 交高分作业，以及写实验报告时把相关性写成因果性。这一章给你一套直接能用的大学学术工具包。",
      keyTakeaways: [
        "读论文用三遍法（3-Pass）：第一遍 5 分钟只读标题、摘要、小标题、结论，先判断值不值得精读。",
        "大学数学与统计作业常用 LaTeX：`\\begin{aligned}` 对齐推导等号、`\\frac{a}{b}` 分数、`\\sum_{i=1}^n` 求和、`\\begin{bmatrix} ... \\end{bmatrix}` 矩阵。",
        "永远警惕混杂变量（Confounding）与辛普森悖论：合在一起看 A 胜出，按难度或人群分组后却可能 B 在每一组都胜出！",
      ],
      terms: [
        ["Three-Pass Method", "论文三遍阅读法", "Keshav 提出的读论文策略：1 遍扫结构 → 2 遍懂主旨 → 3 遍复现细节。"],
        ["Simpson's Paradox", "辛普森悖论", "汇总数据呈现某种趋势，但按关键混杂变量分组后趋势完全反转的现象。"],
        ["Confounder", "混杂变量", "同时影响处理变量 X 和结果变量 Y 的隐藏第三变量，制造虚假相关。"],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "1. Keshav's Three-Pass Method for Reading Papers",
        blocks: [
          {
            type: "paragraph",
            body: "Never read a 12-page AI paper word-for-word from Page 1 to Page 12 on your first sitting. **Pass 1 (5–10 minutes)**: read only the title, abstract, section headings, figures, and conclusions to decide whether the paper is relevant. **Pass 2 (1 hour)**: read the body carefully, skipping heavy proofs, and note unfamiliar references. **Pass 3 (hours)**: re-derive theorems and assumptions yourself when you plan to implement or critique the paper.",
          },
        ],
      },
      {
        type: "section",
        title: "2. Essential LaTeX Cheat Sheet for University Assignments",
        blocks: [
          {
            type: "table",
            title: "Most-Used LaTeX Expressions in DS & AI Homework",
            columns: ["Goal", "LaTeX Code", "Rendered Meaning"],
            rows: [
              ["Fraction & Subscript", "`\\frac{\\partial L}{\\partial w_j}`", "Partial derivative wrt weight j"],
              ["Aligned multi-step proof", "`\\begin{aligned} a &= b+c \\\\ &= d \\end{aligned}`", "Aligned equal signs across lines"],
              ["Matrix", "`\\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}`", "2×2 square-bracket matrix"],
              ["Expectation & Norm", "`\\mathbb{E}[\\|Xw - y\\|_2^2]`", "Expected squared Euclidean error"],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "3. Confounding & Simpson's Paradox (Runnable Proof)",
        blocks: [
          {
            type: "example",
            kind: "statistics",
            level: "application",
            title: "When Subgroup Totals Reverse the Overall Winner",
            goal: "Compare success rates of Treatment A vs. Treatment B on mild and severe cases separately, then combined.",
            given: "Mild cases: A succeeds `90/100` (90%), B succeeds `19/20` (95%). Severe cases: A succeeds `2/10` (20%), B succeeds `30/100` (30%).",
            assumptions: "Severity is a confounder because doctors assigned B disproportionately to severe cases.",
            method: "Compare subgroup rates vs. pooled overall rates.",
            steps: [
              {
                title: "Check every subgroup separately",
                body: "Mild: B (95%) > A (90%). Severe: B (30%) > A (20%). Treatment B wins in **both** subgroups!",
              },
              {
                title: "Check pooled overall totals",
                body: "Pooled A: `(90 + 2) / (100 + 10) = 92 / 110 ≈ 83.6%`. Pooled B: `(19 + 30) / (20 + 100) = 49 / 120 ≈ 40.8%`—A looks twice as good purely because A got mostly mild cases!",
              },
            ],
            answer: "Never trust pooled observational comparisons without checking confounding variables like severity.",
            check: "Randomized experiments (A/B tests) break confounding by balancing mild and severe cases across A and B.",
          },
          {
            type: "code",
            language: "python",
            title: "Verify Simpson's Paradox numbers in Python",
            runnable: "python",
            code: `a_mild, a_sev = (90, 100), (2, 10)
b_mild, b_sev = (19, 20), (30, 100)

print("Mild  : A =", a_mild[0]/a_mild[1], "| B =", b_mild[0]/b_mild[1])
print("Severe: A =", a_sev[0]/a_sev[1], "| B =", b_sev[0]/b_sev[1])
print("Pooled: A =", round((a_mild[0]+a_sev[0])/(a_mild[1]+a_sev[1]), 3),
      "| B =", round((b_mild[0]+b_sev[0])/(b_mild[1]+b_sev[1]), 3))`,
            expected: "Pooled: A = 0.836 | B = 0.408",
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
              "Read papers in three progressive passes rather than linearly from word 1.",
              "Typeset clean derivations with `aligned`, `frac`, and `bmatrix` in LaTeX.",
              "Stratify by potential confounders to catch Simpson's Paradox before claiming causation.",
            ],
          },
          {
            type: "references",
            items: [
              { title: "Overleaf · Learn LaTeX in 30 Minutes", url: "https://www.overleaf.com/learn/latex/Learn_LaTeX_in_30_minutes" },
              { title: "S. Keshav · How to Read a Paper", url: "https://web.stanford.edu/class/ee384m/Handouts/HowtoReadPaper.pdf" },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "t103-simpson-q",
        type: "boolean",
        level: "concept",
        prompt: "If Treatment B has a higher recovery rate than Treatment A in EVERY severity subgroup, it is mathematically impossible for Treatment A to have a higher combined overall recovery rate.",
        answer: false,
        explanation: "By Simpson's Paradox, unequal subgroup sizes (confounding) can reverse the pooled average.",
        hint: "Think about our worked example where A mostly treated mild cases.",
      },
      {
        id: "t103-pass1",
        type: "single",
        level: "concept",
        prompt: "In Keshav's 3-Pass reading method, what is the main goal of Pass 1?",
        options: [
          { id: "p1-proof", label: "Re-derive every theorem from scratch" },
          { id: "p1-skim", label: "Get a 5–10 minute bird's-eye view (category, context, contribution) to decide whether to read deeper" },
          { id: "p1-code", label: "Rewrite the author's code in C++" },
        ],
        answer: "p1-skim",
        explanation: "Pass 1 filters out irrelevant papers quickly by reading title, abstract, headings, and conclusions.",
        hint: "Pass 1 takes only 5–10 minutes.",
      },
      {
        id: "t103-latex-align",
        type: "single",
        level: "application",
        prompt: "Which LaTeX symbol aligns the `=` signs across multiple lines inside `\\begin{aligned}...\\end{aligned}`?",
        options: [
          { id: "l-amp", label: "`&=` (ampersand before equals) and `\\\\` between lines" },
          { id: "l-pct", label: "`%=` and `//`" },
          { id: "l-hash", label: "`#=` and `\\n`" },
        ],
        answer: "l-amp",
        explanation: "`&=` marks the alignment column and `\\\\` ends each row in LaTeX.",
        hint: "Recall how alignment columns and line breaks are written in LaTeX tables/equations.",
      },
      {
        id: "t103-confound-open",
        type: "open",
        level: "transfer",
        prompt: "An observational study finds that cities with more ice-cream shops have more drownings. Identify the likely confounder and explain how you would test whether ice cream truly causes drowning.",
        explanation: "Compare your reasoning against the checkpoints below.",
        hint: "Ask what seasonal variable drives both ice-cream consumption and swimming.",
        checkpoints: [
          "Identifies temperature / summer season (or population size) as a confounder increasing both swimming/drownings and ice-cream sales.",
          "Explains conditioning on temperature/season (stratification or multiple regression) or checking temporal patterns rather than claiming causation.",
        ],
      },
    ],
  },
];
