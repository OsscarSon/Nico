import type { UniversityChapter } from "../schema";

export const ch3CsDataAndAIChapters: UniversityChapter[] = [
  {
    id: "cs101-ch3",
    courseId: "cs101",
    number: 3,
    title: "Python 异步编程（asyncio）、CLI 工具封装（argparse）与结构化日志",
    english:
      "Asynchronous Python (asyncio), CLI Engineering (argparse) & Structured Logging",
    estimatedMinutes: 50,
    qualityState: "draft",
    prerequisites: [
      "CS101 第 1 章：Python 函数、作用域、异常处理与虚拟环境管理",
      "CS101 第 2 章：数据结构、文件 I/O、HTTP API 基础与单元测试",
    ],
    learningObjectives: [
      "区分 CPU 密集型与 I/O 密集型负载，理解 asyncio 事件循环如何通过非阻塞挂起提升高并发 I/O 吞吐",
      "掌握 async def、await、asyncio.gather 与 Semaphore 限流，避免在协程中调用阻塞函数卡死事件循环",
      "使用 argparse 构建带子命令与标准退出码的 CLI 工具，并以结构化 JSON 日志替代零散 print() 输出",
    ],
    chineseGuide: {
      why: "现代 AI 应用与数据工程脚本常需同时调用数十个外部模型接口、批量拉取数据并交给自动化流水线（如 CI 或 Airflow）定时调度。若采用同步串行循环加上零散的 print() 调试，不仅耗时会成倍拖慢，调度系统也无法可靠识别成败或检索关键指标。本章把异步并发控制、命令行工程规范与结构化日志串联成一套可直接上线的 Python 工程底座。",
      keyTakeaways: [
        "单线程 asyncio 事件循环借助 await 主动让出控制权来重叠网络等待，配合 Semaphore 可防止瞬间并发打爆限流接口",
        "CLI 工具通过 argparse 子命令组织功能，遵循退出码 0 表示成功、非零表示失败的契约，便于 Shell 与流水线串联",
        "结构化 JSON 日志将时间、级别、trace_id 与耗时字段化，使线上排查从人工翻找文本升级为按字段检索与聚合",
      ],
      terms: [
        [
          "事件循环",
          "Event Loop",
          "调度协程执行、监听 I/O 就绪事件并在任务挂起时切换执行的单线程调度器",
        ],
        [
          "协程",
          "Coroutine",
          "由 async def 定义、可通过 await 暂停并将控制权交回事件循环的可等待对象",
        ],
        [
          "信号量",
          "Semaphore",
          "限制同一时刻最多只有 k 个协程进入受保护代码段或发起并发请求的同步原语",
        ],
        [
          "退出码",
          "Exit Code",
          "进程结束时返回给操作系统的整数状态码，0 代表成功，1 至 255 代表各类异常终止",
        ],
        [
          "结构化日志",
          "Structured Logging",
          "以 JSON 等机器可读键值对格式输出日志事件，支持按字段过滤、统计与告警",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "CPU 密集型与 I/O 密集型并发及事件循环原理",
        blocks: [
          {
            type: "paragraph",
            body: "在决定使用多线程、多进程还是 `asyncio` 之前，必须先判断任务瓶颈究竟在 CPU 算力还是外部 I/O 等待。矩阵乘、图像编解码与局部正则压测属于 CPU 密集型任务，受限于 CPython 全局解释器锁（GIL），单进程多线程无法利用多核并行，此时应选择 `multiprocessing` 或 C/Rust 扩展；而批量调用大模型接口、并发查询数据库与读取远程对象存储则属于 I/O 密集型任务，CPU 超过 95% 的时间都在空等网络往返，单线程 `asyncio` 事件循环正是为此而生。",
          },
          {
            type: "table",
            title: "Python 主流并发模型工程对比",
            columns: ["并发模型", "调度机制", "单任务内存", "适用场景", "核心风险"],
            rows: [
              [
                "同步串行",
                "顺序阻塞执行",
                "极低",
                "简单脚本、低频本地批处理",
                "总耗时随请求数线性暴涨",
              ],
              [
                "多线程 threading",
                "操作系统抢占式切换",
                "约数 MB（栈空间）",
                "兼容同步库（如老版本 SDK）的 I/O 并发",
                "竞态条件、锁死及 GIL 限制多核 CPU",
              ],
              [
                "异步协程 asyncio",
                "单线程事件循环协作式切换",
                "极低（KB 级对象）",
                "高并发 HTTP/API、异步数据库与流式服务",
                "协程内误调阻塞调用会卡死整条循环",
              ],
              [
                "多进程 multiprocessing",
                "多核独立 Python 进程",
                "较高（独立解释器）",
                "特征重算、模型推理预处理等 CPU 负载",
                "进程间通信（IPC）序列化开销大",
              ],
            ],
          },
          {
            type: "note",
            tone: "mistake",
            title: "致命陷阱：在 async def 中调用 time.sleep() 或同步 requests.get()",
            body: "事件循环本身运行在一条线程上，它依赖协程在 `await` 处自愿挂起才能切换去服务其他任务。如果你在 `async def` 里写了 `time.sleep(2)` 或同步的 `requests.get()`，整个 OS 线程会被同步挂起 2 秒，其余上百个并发协程全部原地冻结。异步代码必须全程使用非阻塞实现，例如 `await asyncio.sleep(2)` 与 `httpx.AsyncClient`；若确实需要调用同步遗留函数，应显式包进 `await asyncio.to_thread(fn, ...)`。",
          },
          {
            type: "math",
            latex:
              "T_{\\text{seq}} = \\sum_{i=1}^{N} t_i \\qquad T_{\\text{async}} \\approx \\left\\lceil \\frac{N}{C} \\right\\rceil \\cdot \\max_i t_i + T_{\\text{sched}}",
            caption: "串行耗时与并发度上限为 C 的异步批处理耗时对比",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "批处理 API 并发限流耗时估算",
            given:
              "某文本嵌入流水线需调用 120 次远端 API，单次网络往返耗时 t = 0.45 s（本地构造 JSON 开销可忽略），上游接口允许的最大并发数 C = 15。",
            goal: "计算同步串行执行与使用 asyncio.Semaphore(15) 并发执行各自的理论总耗时及加速比。",
            method:
              "串行耗时直接按请求次数累加；限流并发时将总请求数按并发上限 C 分波次向上取整，再乘以单波耗时。",
            steps: [
              {
                title: "计算同步串行耗时",
                body: "120 次请求首尾相接依次等待响应。",
                formula: "T_{\\text{seq}} = 120 \\times 0.45 = 54.0\\text{ s}",
              },
              {
                title: "计算并发波次数",
                body: "在 Semaphore(15) 约束下，每批最多同时飞出 15 个请求。",
                formula: "B = \\left\\lceil \\frac{120}{15} \\right\\rceil = 8",
              },
              {
                title: "计算异步总耗时与加速比",
                body: "8 个波次串行推进，每波内部 15 个请求耗时重叠。",
                formula:
                  "T_{\\text{async}} = 8 \\times 0.45 = 3.6\\text{ s}, \\quad \\text{Speedup} = \\frac{54.0}{3.6} = 15\\times",
              },
            ],
            answer: "同步串行耗时 54.0 s；Semaphore(15) 异步并发耗时 3.6 s，加速比为 15 倍。",
            check:
              "反算 15 × 3.6 = 54.0，恰好等于并发度上限 C = 15，说明限流槽位在每波都被 100% 充分利用。",
          },
        ],
      },
      {
        type: "section",
        title: "async def、await、asyncio.gather 与信号量限流",
        blocks: [
          {
            type: "paragraph",
            body: "调用由 `async def` 定义的函数并不会立刻执行函数体，而是返回一个协程对象（Coroutine）；只有将其交给 `await`、`asyncio.create_task()` 或 `asyncio.gather()` 调度，事件循环才会推进它的执行。工程中切忌把 `await` 写进顺序 `for` 循环里——那样依然是串行等待！正确做法是先构造任务列表，再用 `asyncio.gather(*tasks, return_exceptions=True)` 并发回收结果，并配合 `asyncio.Semaphore(limit)` 限制最大在途请求数，以免瞬间建连过多触发服务端 `429 Too Many Requests`。",
          },
          {
            type: "note",
            tone: "definition",
            title: "return_exceptions=True 的工程防线",
            body: "默认情况下 `asyncio.gather(*tasks)` 一旦遇到首个子任务抛出异常就会立即向上传播，导致调用方拿不到其余 99 个已成功任务的返回值。传入 `return_exceptions=True` 后，异常对象会作为列表元素原地返回，方便主流程逐条记录失败告警并继续落盘成功批次。",
          },
          {
            type: "code",
            language: "python",
            title: "基于 Semaphore 限流的异步并发调度模拟（可运行）",
            runnable: "python",
            code: `def fetch_item_step(item_id, delay_ms=30):
    if item_id == 4:
        return RuntimeError(f"upstream timeout on item {item_id}")
    return {"id": item_id, "status": "ok", "ms": delay_ms}

def run_bounded_batch(item_ids, max_concurrency=3, return_exceptions=True):
    results, wave_ms = [], []
    for start in range(0, len(item_ids), max_concurrency):
        batch = item_ids[start : start + max_concurrency]
        wave_ms.append(30.0)
        for item_id in batch:
            out = fetch_item_step(item_id)
            if isinstance(out, Exception) and not return_exceptions:
                raise out
            results.append(out)
    ok_cnt = sum(1 for r in results if isinstance(r, dict))
    err_cnt = len(results) - ok_cnt
    print(f"done={len(results)} ok={ok_cnt} err={err_cnt} ms={sum(wave_ms):.1f}")

run_bounded_batch(list(range(1, 8)), max_concurrency=3)`,
            expected: "done=7 ok=6 err=1 ms=90.0（7 个任务限流 3 并发共 3 波）",
          },
        ],
      },
      {
        type: "section",
        title: "argparse 子命令架构与标准退出码",
        blocks: [
          {
            type: "paragraph",
            body: "把研究期 Notebook 里的代码沉淀为可复用工程工具，第一步就是用标准库 `argparse` 封装命令行接口（CLI）。通过 `add_subparsers(dest='command', required=True)`，可以把数据拉取、校验、评估拆分为互不干扰的子命令（如 `tool ingest` 与 `tool validate`），并集中管理 `--limit`、`--dry-run` 与配置文件路径。更重要的是，主函数应显式返回整数退出码并交给 `raise SystemExit(main())`，让上游 Shell（`set -e`）和 CI/CD 准确感知执行结果。",
          },
          {
            type: "table",
            title: "POSIX 与数据流水线常用退出码约定",
            columns: ["退出码", "工程语义", "下游调度器行为", "典型触发场景"],
            rows: [
              [
                "0",
                "正常成功（Success）",
                "继续执行下一阶段任务",
                "批处理全部完成且校验通过",
              ],
              [
                "1",
                "通用运行时错误",
                "标记任务失败并触发告警",
                "数据库连接中断、输入文件缺失",
              ],
              [
                "2",
                "命令行参数用法错误",
                "立刻中止（无需自动重试）",
                "argparse 发现缺少必填参数或非法类型",
              ],
              [
                "130",
                "收到 SIGINT 中断信号",
                "清理临时状态后退出",
                "人工 Ctrl+C 或编排系统优雅停止",
              ],
            ],
          },
          {
            type: "code",
            language: "python",
            title: "带子命令路由与退出码规范的 argparse CLI 骨架",
            code: `import argparse
import sys

def build_parser():
    parser = argparse.ArgumentParser(prog="mlpipe")
    sub = parser.add_subparsers(dest="command", required=True)

    p_ing = sub.add_parser("ingest", help="batch ingest records")
    p_ing.add_argument("--concurrency", type=int, default=8)
    p_ing.add_argument("--dry-run", action="store_true")

    p_val = sub.add_parser("validate", help="check schema invariants")
    p_val.add_argument("--strict", action="store_true")
    return parser

def main(argv=None):
    args = build_parser().parse_args(argv)
    if args.command == "ingest" and args.concurrency <= 0:
        print("concurrency must be positive", file=sys.stderr)
        return 1
    return 0

if __name__ == "__main__":
    raise SystemExit(main())`,
          },
        ],
      },
      {
        type: "section",
        title: "结构化 JSON 日志 vs print() 与章节总结",
        blocks: [
          {
            type: "paragraph",
            body: "在本地调试时大家习惯写 `print('ok', user_id, cost)`，但一旦部署到容器与云端日志平台，裸 `print()` 既没有时间戳和严重级别，多行异常堆栈还会被日志采集器拆成互不关联的碎片。改用 Python 标准库 `logging` 配合自定义 JSON Formatter，可以把每条日志固定序列化为单行 JSON 对象，附带 `ts`、`level`、`event`、`batch_id` 与 `latency_ms` 字段，从而直接用 SQL 或日志查询语言统计 P95 耗时和错误分布。",
          },
          {
            type: "note",
            tone: "application",
            title: "可观测性红线：链路追踪 ID 与敏感信息脱敏",
            body: "在异步高并发服务中，多个协程的日志会在时间轴上交错输出，若没有 `request_id` 或 `batch_id`，根本无法还原单次请求的完整轨迹。同时严禁把 API Key、身份证号或完整用户 Prompt 原文写入日志字段，应在进入 Formatter 前统一脱敏截断。",
          },
          {
            type: "code",
            language: "python",
            title: "单行结构化 JSON 日志格式化器演示（可运行）",
            runnable: "python",
            code: `import json
import logging
from datetime import datetime, timezone

class JsonFormatter(logging.Formatter):
    def format(self, record):
        payload = {
            "ts": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "event": record.getMessage(),
        }
        extra = getattr(record, "fields", None)
        if isinstance(extra, dict):
            payload.update(extra)
        return json.dumps(payload, ensure_ascii=False)

handler = logging.StreamHandler()
handler.setFormatter(JsonFormatter())
log = logging.getLogger("mlpipe.cli")
log.setLevel(logging.INFO)
log.handlers = [handler]
log.propagate = False

log.info("batch_finished", extra={"fields": {"ok": 6, "err": 1, "ms": 91}})`,
            expected: '{"ts": "...", "level": "INFO", "logger": "mlpipe.cli", "event": "batch_finished", "ok": 6, "err": 1, "ms": 91}',
          },
          {
            type: "summary",
            points: [
              "I/O 密集型任务应选用 asyncio 单线程事件循环；协程内绝不可调用阻塞式 sleep 或同步网络库",
              "使用 asyncio.gather(..., return_exceptions=True) 与 asyncio.Semaphore 可同时实现高并发、异常隔离与上游限流保护",
              "argparse 子命令与标准退出码（0 成功、非零失败）是脚本融入自动化运维体系的必备契约",
              "以单行 JSON 格式输出含时间戳、级别、trace_id 与数值指标的结构化日志，全面替代不可检索的 print()",
            ],
          },
          {
            type: "references",
            items: [
              {
                title: "Python 官方文档：asyncio — 异步 I/O",
                url: "https://docs.python.org/zh-cn/3/library/asyncio.html",
              },
              {
                title: "Python 官方文档：argparse — 命令行解析器",
                url: "https://docs.python.org/zh-cn/3/library/argparse.html",
              },
              {
                title: "Python 官方文档：logging — 日志记录工具",
                url: "https://docs.python.org/zh-cn/3/library/logging.html",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "cs101c3-block",
        type: "single",
        level: "analysis",
        prompt:
          "某开发者使用 asyncio.gather 同时启动 10 个协程，但每个协程内部错误地调用了同步的 time.sleep(3) 而非 await asyncio.sleep(3)。最可能观察到的现象与原因是什么？",
        options: [
          {
            id: "opt-a",
            label: "仍只需 3 秒完成，因为 gather 会自动把阻塞函数分配到线程池",
          },
          {
            id: "opt-b",
            label: "总耗时约 30 秒，因为 time.sleep(3) 阻塞了唯一的事件循环线程，其余协程无法切换运行",
          },
          {
            id: "opt-c",
            label: "Python 会在编译阶段直接报错 SyntaxError 并拒绝执行",
          },
          {
            id: "opt-d",
            label: "只有第一个协程等待 3 秒，其余 9 个协程会被静默丢弃",
          },
        ],
        answer: "opt-b",
        hint: "事件循环是单线程协作式调度，未遇到 await 就不会让出线程控制权。",
        explanation:
          "time.sleep() 是同步阻塞调用，会直接挂起整个操作系统线程 3 秒，使事件循环无法调度其他就绪协程，导致 10 个任务退化为约 30 秒的串行执行。",
      },
      {
        id: "cs101c3-exit",
        type: "boolean",
        level: "concept",
        prompt:
          "在遵循 POSIX 规范的 CLI 工具中，进程返回退出码 0 代表执行成功，而返回非零整数（如 1 或 2）代表发生错误，以便 CI/CD 或 Shell 脚本自动中断后续步骤。",
        answer: true,
        hint: "回想 Shell 中 && 串联命令以及 set -e 的判断依据。",
        explanation:
          "操作系统与自动化编排器均以退出码 0 为成功、非零为异常终止；argparse 参数校验失败默认即返回退出码 2。",
      },
      {
        id: "cs101c3-time",
        type: "number",
        level: "calculation",
        prompt:
          "现有 85 个相互独立的外部 HTTP 请求，每个请求平均耗时 0.4 秒（本地开销忽略不计）。若使用 asyncio.Semaphore(10) 将最大并发数限制为 10，则理想情况下完成全部 85 个请求至少需要多少秒？",
        answer: 3.6,
        tolerance: 1e-4,
        hint: "先求 85 个任务按每批 10 个需要分成多少波次（向上取整），再乘以单次耗时。",
        explanation:
          "85 ÷ 10 向上取整为 9 个波次（前 8 波各 10 个，第 9 波 5 个），因此总耗时为 9 × 0.4 = 3.6 秒。",
      },
      {
        id: "cs101c3-sim",
        type: "program",
        level: "application",
        prompt:
          "编写函数 estimate_async_ms(params)，输入长度为 4 的数值列表 [n_tasks, cap, single_ms, overhead_ms]，分别表示总任务数、Semaphore 并发上限、单次异步等待毫秒数与每个任务的固定本地序列化毫秒数。当 n_tasks <= 0 时返回 0；否则返回 ceil(n_tasks / cap) * single_ms + n_tasks * overhead_ms。",
        functionName: "estimate_async_ms",
        starter: `def estimate_async_ms(params):
    n_tasks, cap, single_ms, overhead_ms = params
    if n_tasks <= 0:
        return 0
    waves = (int(n_tasks) + int(cap) - 1) // int(cap)
    return waves * single_ms + n_tasks * overhead_ms`,
        cases: [
          { args: [[25, 10, 400, 5]], expected: 1325 },
          { args: [[10, 10, 200, 0]], expected: 200 },
          { args: [[0, 5, 300, 10]], expected: 0 },
        ],
        tolerance: 0,
        hint: "整除向上取整可用 (n + cap - 1) // cap，最后加上全部任务的本地总开销。",
        explanation:
          "25 个任务以 10 并发需要 3 个波次（3×400=1200ms），叠加 25×5=125ms 本地序列化开销合计 1325ms。",
      },
    ],
  },
  {
    id: "cs201-ch3",
    courseId: "cs201",
    number: 3,
    title: "并查集（路径压缩与按秩合并）、拓扑排序（Kahn）、前缀树与状态压缩 DP",
    english:
      "Union-Find (DSU), Topological Sort, Tries & Bitmask Dynamic Programming",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "CS201 第 1 章：递归分治、渐近复杂度与基础数组/哈希表结构",
      "CS201 第 2 章：树、邻接表图表示、BFS/DFS 遍历与基础动态规划",
    ],
    learningObjectives: [
      "掌握带路径压缩与按秩合并的并查集，理解其在近常数时间 O(α(n)) 内维护动态连通性与 Kruskal 最小生成树",
      "使用 Kahn 入度队列算法求解有向无环图（DAG）拓扑序，并利用输出长度判别图中的环路依赖",
      "理解 Trie 前缀树的 O(L) 检索机制与状态压缩 DP 如何用二进制掩码把指数级子集枚举压缩进 DP 状态",
    ],
    chineseGuide: {
      why: "在工程实践中，任务编排系统（Airflow）与深度学习框架（PyTorch）依赖图必须先通过无环校验才能按拓扑序调度计算；大模型词表（BPE）与搜索框依赖前缀树在微秒级定位前缀；动态网络连通与 Kruskal 最小生成树则需要并查集避免每次全图 DFS；而小规模组合路径优化则会用到位掩码状压 DP。这四项结构与技巧是进阶算法与系统研发的必备工具箱。",
      keyTakeaways: [
        "路径压缩在 find 时把沿途节点直接挂到根节点，配合按秩合并将单次操作均摊复杂度压至反阿克曼函数 O(α(n))",
        "Kahn 算法反复取出入度为 0 的节点并消去其出边；若最终输出顶点数小于总顶点数 V，则图内必存在环",
        "Trie 的单次查找仅与词长 L 成正比而与词典总量无关；Bitmask DP 利用整数位表示集合选中状态，将小集合转移控制在 O(n^2 2^n)",
      ],
      terms: [
        [
          "并查集",
          "Disjoint Set Union",
          "维护互不相交集合的树形数据结构，高效支持合并集合与查询连通分量代表元",
        ],
        [
          "反阿克曼函数",
          "Inverse Ackermann Function",
          "增长极端缓慢的函数 α(n)，对于任何现实工程输入规模，其取值均不超过 5",
        ],
        [
          "拓扑排序",
          "Topological Sort",
          "将有向无环图的所有顶点排成线性序列，使得每条有向边 u→v 中的 u 都出现在 v 之前",
        ],
        [
          "前缀树",
          "Trie",
          "按字符逐层分支的多叉树，利用公共前缀共享路径以实现 O(L) 字符串与前缀检索",
        ],
        [
          "状态压缩动态规划",
          "Bitmask DP",
          "使用二进制整数字位编码集合的子集状态，在较小规模下实现高精度状态转移",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "并查集（DSU）：路径压缩、按秩合并与 Kruskal MST",
        blocks: [
          {
            type: "paragraph",
            body: "当图中的边不断动态加入且需要频繁询问“两点是否连通”时，每次重新跑一次 BFS 或 DFS 需要 O(V + E) 代价，完全无法承受大规模增量请求。并查集（DSU）为每个集合维护一棵代表树，用数组 `parent[x]` 指向父节点（根节点满足 `parent[r] == r`）。朴素合并可能产生高度为 n 的长链导致查询退化到 O(n)，但只要同时引入**路径压缩**（在 `find(x)` 回溯或迭代时把沿途节点直接连向根）与**按秩合并**（合并时总是把树高较小的根挂到树高较大的根下），树的高度几乎被拍平为 1 到 2 层。",
          },
          {
            type: "math",
            latex:
              "\\text{find}(x) = \\begin{cases} x, & \\text{if } p[x] = x \\\\ \\text{find}(p[x]), & \\text{otherwise} \\end{cases} \\qquad T_{\\text{amortized}}(m, n) = O\\big((m + n)\\,\\alpha(n)\\big)",
            caption: "带路径压缩与按秩合并的并查集均摊复杂度（α(n) ≤ 5）",
          },
          {
            type: "table",
            title: "不同优化策略下并查集的复杂度对比",
            columns: ["实现策略", "单次均摊 / 最坏复杂度", "工程推荐度", "说明"],
            rows: [
              [
                "朴素合并与查找",
                "最坏 O(n)",
                "不推荐",
                "连续单边合并会退化为链表",
              ],
              [
                "仅路径压缩",
                "均摊 O(log n)",
                "可用",
                "已非常快，但在特定构造序列下略逊于双优化",
              ],
              [
                "仅按秩/按大小合并",
                "最坏 O(log n)",
                "适合可撤销 DSU",
                "树高严格不超过 log2(n)，支持历史回滚",
              ],
              [
                "路径压缩 + 按秩合并",
                "均摊 O(α(n))",
                "生产首选",
                "近似常数时间，支撑百万级边实时连通查询",
              ],
            ],
          },
          {
            type: "note",
            tone: "application",
            title: "Kruskal 最小生成树与环检测",
            body: "Kruskal 算法将无向带权边按权重从小到大排序后依次考察每条边 (u, v)：若 `find(u) == find(v)`，说明 u 和 v 已在同一连通块中，加入该边必形成环，直接跳过；否则执行 `union(u, v)` 并把该边纳入生成树。整体瓶颈仅在于边排序 O(E log E)，并查集部分几乎不占耗时。",
          },
        ],
      },
      {
        type: "section",
        title: "Kahn 拓扑排序与 DAG 环路检测",
        blocks: [
          {
            type: "paragraph",
            body: "许多工程流程本质上是有向图：数据表依赖（下游视图依赖上游清洗表）、神经网络正向/反向算子图、软件包安装顺序。Kahn 算法使用 BFS 思想：先统计每个顶点的入度 `indegree[v]`，把所有入度为 0 的“无前置依赖”节点放进队列；随后不断弹出队首 `u` 加入拓扑序 `order`，把 `u` 的所有邻接点 `v` 的入度减 1，一旦某个 `v` 入度归零便入队。若图中存在任何环路，环上节点的入度永远不会降到 0，因此循环结束时必然满足 `len(order) < V`。",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "计算图依赖拓扑序与环检测",
            given:
              "已知 5 个算子节点 0, 1, 2, 3, 4，有向依赖边集合为 E = {0→2, 1→2, 2→3, 3→4, 4→2}。",
            goal: "运行 Kahn 算法求拓扑序列，并判断该图是否为合法有向无环图（DAG）。",
            method: "先统计每个节点的初始入度，再维护入度为 0 的队列逐步消去边。",
            steps: [
              {
                title: "统计初始入度",
                body: "节点 0, 1 无入边；节点 2 收到来自 0, 1, 4 的三条边；节点 3, 4 各有 1 条入边。",
                formula: "\\text{deg} = [0,\\; 0,\\; 3,\\; 1,\\; 1]",
              },
              {
                title: "初始化与弹出入度 0 节点",
                body: "队列初始为 [0, 1]。先后弹出 0 与 1，使节点 2 的入度从 3 依次减为 2 和 1。",
                formula: "\\text{order} = [0,\\; 1], \\quad \\text{deg}[2] = 1",
              },
              {
                title: "判定收敛与环存在性",
                body: "此时队列已空但仍有 3 个节点未被输出，输出长度 2 < 5。",
                formula: "|\\text{order}| = 2 < V = 5 \\implies \\text{存在环路}",
              },
            ],
            answer: "拓扑序列仅输出 [0, 1]，长度 2 < 5，判定图中存在环路（2→3→4→2），不是合法 DAG。",
            check:
              "子图 {2, 3, 4} 形成封闭循环，彼此互等前置完成，入度永远 ≥ 1，与算法输出完全一致。",
          },
          {
            type: "code",
            language: "python",
            title: "并查集连通数与 Kahn 拓扑判环实战（可运行）",
            runnable: "python",
            code: `from collections import deque

def kahn_toposort(num_nodes, edges):
    adj = [[] for _ in range(num_nodes)]
    indeg = [0] * num_nodes
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(num_nodes) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order, len(order) == num_nodes

dag_order, is_dag = kahn_toposort(4, [(0, 1), (0, 2), (1, 3), (2, 3)])
cyc_edges = [(0, 2), (1, 2), (2, 3), (3, 4), (4, 2)]
cyc_order, no_cyc = kahn_toposort(5, cyc_edges)
print("dag:", dag_order, is_dag)
print("cyc:", cyc_order, no_cyc)`,
            expected: "dag: [0, 1, 2, 3] True / cyc: [0, 1] False",
          },
        ],
      },
      {
        type: "section",
        title: "Trie 前缀树与自动补全 / 词表检索",
        blocks: [
          {
            type: "paragraph",
            body: "在搜索引擎自动补全、IP 路由最长前缀匹配以及大语言模型分词器（如 BPE 词表匹配）中，常需要在数百万个候选词里判断是否存在以某字符串为前缀的词条。若把字符串放进哈希表，精确查找虽快却无法直接回答“所有以 `trans` 开头的词”；而有序数组二分查找也需 O(L log N) 次字符比较。前缀树（Trie）把每个字符当作一条边，从根向下走完长度为 L 的查询串即可，查找与前缀判定复杂度严格为 O(L)，与词库总词数 N 无关。",
          },
          {
            type: "note",
            tone: "warning",
            title: "Trie 的内存代价与压缩优化（Radix Tree）",
            body: "标准 Trie 每个节点都要维护一个字符映射字典，当词表中存在大量无分支长后缀（如 `internationalization`）时，链式单子节点会浪费大量指针内存。工业界常采用压缩前缀树（Radix Tree / Patricia Trie）把单分支路径合并为字符串切片，或使用双数组 Trie（Double-Array Trie）获得极高缓存局部性。",
          },
        ],
      },
      {
        type: "section",
        title: "状态压缩动态规划（Bitmask DP）与章节总结",
        blocks: [
          {
            type: "paragraph",
            body: "当问题规模较小（通常 n ≤ 20）但需要记录“哪些元素已经被访问或分配过”（例如旅行商路径规划 TSP、任务-机器一对一最优指派），用普通数组传参无法作为 DP 记忆化下标。状态压缩 DP 利用整数的二进制第 i 位（0 或 1）来表示第 i 个元素是否在当前集合中：判断第 i 位是否在集合里用 `(mask >> i) & 1`，将元素 j 加入集合用 `mask | (1 << j)`，从而把集合状态无缝映射为 `[0, 2^n - 1]` 的整型下标。",
          },
          {
            type: "math",
            latex:
              "dp[\\text{mask} \\mid 2^j][j] = \\min\\big(dp[\\text{mask} \\mid 2^j][j],\\; dp[\\text{mask}][i] + w(i, j)\\big) \\qquad T = O(n^2 2^n)",
            caption: "路径类状压 DP 转移方程与时间复杂度",
          },
          {
            type: "example",
            kind: "math",
            level: "variant",
            title: "3 城市 TSP 状压 DP 手算转移",
            given:
              "3 座城市 {0, 1, 2}，从城市 0 出发访问所有城市（无需回到 0）。已知有向距离：d(0,1)=4, d(0,2)=7, d(1,2)=2, d(2,1)=2。",
            goal: "用状压数组 dp[mask][last] 求访问全部城市 {0,1,2}（即 mask = 111_2 = 7）的最小总代价。",
            method:
              "初始化 dp[001][0] = 0，按二进制掩码从小到大枚举未访问城市进行松弛转移。",
            steps: [
              {
                title: "由初始掩码 001 (十进制 1) 转移",
                body: "当前仅访问城市 0，分别向城市 1 和城市 2 扩展。",
                formula:
                  "dp[011][1] = 0 + 4 = 4 \\qquad dp[101][2] = 0 + 7 = 7",
              },
              {
                title: "扩展到全集掩码 111 (十进制 7)",
                body: "从 011 的终点 1 补访 2，以及从 101 的终点 2 补访 1。",
                formula:
                  "dp[111][2] = 4 + d(1,2) = 6 \\qquad dp[111][1] = 7 + d(2,1) = 9",
              },
            ],
            answer: "最小代价为 min(6, 9) = 6，对应路径为 0 → 1 → 2。",
            check: "两条完整排列 0→1→2 代价 4+2=6，0→2→1 代价 7+2=9，最小值确为 6。",
          },
          {
            type: "summary",
            points: [
              "并查集结合路径压缩与按秩合并可将动态连通性查询与集合合并压至 O(α(n)) 均摊时间",
              "Kahn 算法通过入度队列求解拓扑序，以 len(order) < V 作为 DAG 环路检测的充要判据",
              "Trie 将词典查询复杂度降到仅依赖串长 O(L)，适合高频前缀匹配与分词词表索引",
              "Bitmask DP 用二进制掩码表示集合选中情况，在 n ≤ 20 规模下解决排列与指派最优化问题",
            ],
          },
          {
            type: "references",
            items: [
              {
                title: "CP-Algorithms: Disjoint Set Union (DSU)",
                url: "https://cp-algorithms.com/data_structures/disjoint_set_union.html",
              },
              {
                title: "Python 官方文档：graphlib.TopologicalSorter",
                url: "https://docs.python.org/zh-cn/3/library/graphlib.html",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "cs201c3-dsu",
        type: "single",
        level: "concept",
        prompt:
          "以下哪种并查集实现方式能使 m 次连续操作的均摊时间复杂度达到反阿克曼函数级别 O(m · α(n))？",
        options: [
          { id: "opt-a", label: "每次合并前遍历全数组重命名集合编号" },
          { id: "opt-b", label: "仅使用按节点编号大小合并，不进行路径压缩" },
          { id: "opt-c", label: "find 中实施路径压缩，且 union 中实施按秩（或按大小）合并" },
          { id: "opt-d", label: "每次查找都在邻接表上重新执行一次 BFS" },
        ],
        answer: "opt-c",
        hint: "需要同时控制树高上界并扁平化查询路径。",
        explanation:
          "路径压缩配合按秩（或按子树大小）合并已被 Tarjan 严格证明具有 O(α(n)) 均摊单次复杂度，其中 α(n) 在工程尺度下不超过 5。",
      },
      {
        id: "cs201c3-kahn",
        type: "boolean",
        level: "analysis",
        prompt:
          "对一个包含 V 个顶点的有向图执行 Kahn 拓扑排序算法，若最终得到的拓扑序列长度严格小于 V，则该有向图必然存在至少一个有向环。",
        answer: true,
        hint: "思考环上所有节点的入度是否可能全部降到 0。",
        explanation:
          "任何有向环上的节点至少被环上前驱指向一次，只要环未被打破，其入度永远大于等于 1，永远无法进入 Kahn 队列，因此必然有 len(order) < V。",
      },
      {
        id: "cs201c3-bitmask",
        type: "number",
        level: "calculation",
        prompt:
          "在一个包含 n = 5 个元素的状态压缩动态规划问题中，状态表定义为 dp[mask][last]，其中 mask 遍历所有子集（0 到 2^n - 1），last 取值为 0 到 n - 1。该状态表共包含多少个状态格（mask 与 last 的总组合数）？",
        answer: 160,
        tolerance: 0,
        hint: "子集总数为 2^5，再乘以最后一个元素的 5 种可能取值。",
        explanation: "2^5 × 5 = 32 × 5 = 160 个状态。",
      },
      {
        id: "cs201c3-countcc",
        type: "program",
        level: "application",
        prompt:
          "编写函数 count_components(edge_data)，输入列表格式为 [n, u0, v0, u1, v1, ...]，其中 n 为节点总数（编号 0 到 n-1），其后每两个数字构成一条无向边 (u, v)。请使用并查集返回该无向图最终的连通分量个数。",
        functionName: "count_components",
        starter: `def count_components(edge_data):
    n = int(edge_data[0])
    parent = list(range(n))
    rank = [0] * n

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    comps = n
    for i in range(1, len(edge_data), 2):
        ra = find(int(edge_data[i]))
        rb = find(int(edge_data[i + 1]))
        if ra != rb:
            if rank[ra] < rank[rb]:
                ra, rb = rb, ra
            parent[rb] = ra
            if rank[ra] == rank[rb]:
                rank[ra] += 1
            comps -= 1
    return comps`,
        cases: [
          { args: [[5, 0, 1, 1, 2, 3, 4]], expected: 2 },
          { args: [[4, 0, 1, 1, 2, 2, 0]], expected: 2 },
          { args: [[4]], expected: 4 },
        ],
        tolerance: 0,
        hint: "初始连通分量数为 n，每当两个不同代表元的集合成功 union 时连通分量数减 1。",
        explanation:
          "例如 5 个节点连接 {0,1,2} 与 {3,4} 后共合并 3 次，5 - 3 = 2 个连通分量；4 个节点无边时为 4 个。",
      },
    ],
  },
  {
    id: "ds101-ch3",
    courseId: "ds101",
    number: 3,
    title: "SQL 执行计划（EXPLAIN）、B-Tree 索引原则、Parquet 列式存储与流式 ETL",
    english:
      "SQL Query Plans (EXPLAIN), B-Tree Indexes, Columnar Parquet & Streaming ETL",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "DS101 第 1 章：关系代数、SELECT/JOIN 语义与数据清洗基础",
      "DS101 第 2 章：窗口函数、CTE 拆解与探索性数据分析规范",
    ],
    learningObjectives: [
      "读懂 SQL EXPLAIN 执行计划，区分全表扫描 O(N) 与 B-Tree 索引查找 O(log N)，避开非 SARGable 谓词导致的索引失效",
      "掌握复合索引的最左前缀原则，并理解行存 CSV/OLTP 与列式 Parquet 在特征存储与谓词下推上的性能差异",
      "设计带水位线（Watermark）与幂等 Upsert 的分块流式 ETL，防止重复重跑污染下游指标",
    ],
    chineseGuide: {
      why: "在本地几千行数据上，任何 SQL 都能秒出结果；但当订单表涨到上亿行，或者模型训练要从数百列宽表中只读出 5 个特征时，一条破坏索引的 WHERE YEAR(order_date) = 2026 语句就会把集群拖垮，而用 CSV 存储特征也会造成 95% 以上的无效磁盘 I/O。本章从执行计划、存储格式与流式容错三层带你建立高吞吐数据工程思维。",
      keyTakeaways: [
        "B-Tree 索引借助树高约 O(log_B N) 快速定位数据页，但对索引列施加函数会破坏 SARGable 区间有序性并退化为全表扫描",
        "复合索引 (customer_id, order_date) 先按客户排序再按日期排序，查询必须命中前缀列才能发挥高效定位",
        "Parquet 按列连续存储并保存块级 min/max 统计信息以实现谓词下推；流式 ETL 依托 Watermark 与主键 Upsert 保证重跑幂等",
      ],
      terms: [
        [
          "执行计划",
          "Query Execution Plan",
          "数据库查询优化器根据表统计信息与索引生成的物理读取与连接策略",
        ],
        [
          "可检索参数条件",
          "SARGable Predicate",
          "允许索引直接按有序区间定位的过滤条件写法，例如闭开区间替代列函数",
        ],
        [
          "最左前缀原则",
          "Leftmost Prefix Rule",
          "复合索引按定义列顺序分层排序，过滤条件需从最左列连续匹配才能高效使用",
        ],
        [
          "谓词下推",
          "Predicate Pushdown",
          "把过滤条件下推至存储读取层，利用列块最值统计跳过整块无关数据",
        ],
        [
          "幂等写入",
          "Idempotent Upsert",
          "同一批记录无论因重试写入一次还是多次，目标表最终状态保持完全一致",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "EXPLAIN 执行计划、B-Tree 索引查找与最左前缀原则",
        blocks: [
          {
            type: "paragraph",
            body: "关系型数据库执行一条 `SELECT` 语句前，优化器会通过 `EXPLAIN`（SQLite 中为 `EXPLAIN QUERY PLAN`）给出底层访问路径。当没有可用索引时，数据库只能执行全表扫描（`SCAN` / `Seq Scan`），把整张表的所有数据页从头读到尾；而 B-Tree 索引是一棵平衡多叉搜索树，叶子节点按索引键严格有序排列，哪怕表中有 1 亿行数据，树的高度也通常只有 3 到 4 层，只需极少磁盘页读取就能精准跳转到目标行。",
          },
          {
            type: "math",
            latex:
              "C_{\\text{scan}}(N) = O(N) \\qquad C_{\\text{B-Tree}}(N) = O(\\log_B N) + O(k)",
            caption: "全表顺序扫描与 B-Tree 索引范围检索复杂度（B 为树扇出，k 为命中行数）",
          },
          {
            type: "note",
            tone: "mistake",
            title: "索引杀手：非 SARGable 谓词 WHERE YEAR(order_date) = 2026",
            body: "B-Tree 索引中存储的是原始 `order_date` 值的排序结果，而非 `YEAR(order_date)` 的计算结果。一旦把索引列放进函数或算术表达式左侧（如 `YEAR(order_date) = 2026` 或 `amount * 1.1 > 500`），优化器无法利用树的有序性定位区间，只能全表逐行计算！工程中必须改写为 SARGable 区间：`order_date >= '2026-01-01' AND order_date < '2027-01-01'`。",
          },
          {
            type: "code",
            language: "sql",
            title: "复合索引最左前缀与 SARGable 改写执行计划对比",
            code: `CREATE INDEX idx_orders_cust_date
ON orders (customer_id, order_date);

-- 1. 高效走索引范围定位（SEARCH USING INDEX）
EXPLAIN QUERY PLAN
SELECT order_id, total_cents FROM orders
WHERE customer_id = 42
  AND order_date >= '2026-01-01' AND order_date < '2027-01-01';

-- 2. 破坏第二列索引有序性：对 order_date 套用函数
EXPLAIN QUERY PLAN
SELECT order_id, total_cents FROM orders
WHERE customer_id = 42 AND strftime('%Y', order_date) = '2026';

-- 3. 缺失最左前缀 customer_id，无法使用 B-Tree 主序快速定位
EXPLAIN QUERY PLAN
SELECT order_id FROM orders WHERE order_date = '2026-06-01';`,
          },
        ],
      },
      {
        type: "section",
        title: "复合索引匹配规则与 B-Tree 页 I/O 估算",
        blocks: [
          {
            type: "table",
            title: "复合索引 (customer_id, order_date, status) 命中情况分析",
            columns: ["WHERE 查询条件", "能否高效利用索引主序", "机制解析"],
            rows: [
              [
                "customer_id = 42",
                "可以",
                "直接命中复合索引最左前缀第一列",
              ],
              [
                "customer_id = 42 AND order_date >= '2026-01-01'",
                "可以",
                "第一列等值固定后，第二列在 B-Tree 叶子上局部连续有序",
              ],
              [
                "order_date = '2026-03-01'",
                "不能（通常全索引或全表扫描）",
                "跨过最左列 customer_id，全局范围内 order_date 不连续",
              ],
              [
                "customer_id > 10 AND order_date = '2026-03-01'",
                "仅第一列走范围",
                "范围查询后的右侧列无法再保持全局有序定位",
              ],
            ],
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "亿元级订单表 B-Tree 树高与磁盘页读取估算",
            given:
              "订单表共 N = 10^8 行，每行约 200 B，单数据页大小 8 KB（每页可存 40 行）；B-Tree 索引内部节点分支因子 B = 256。",
            goal: "估算按主键等值查询 1 条记录时，全表扫描与 B-Tree 索引定位分别需要读取多少磁盘页。",
            method:
              "全表总页数按总行数除以每页行数计算；B-Tree 树高 h 满足 B^(h-1) < N <= B^h，检索总页数为 h 层索引页加 1 次数据页。",
            steps: [
              {
                title: "计算全表扫描所需页数",
                body: "1 亿行按每页 40 行计算总数据页规模。",
                formula: "P_{\\text{scan}} = \\frac{10^8}{40} = 2.5 \\times 10^6\\text{ 页}",
              },
              {
                title: "计算 B-Tree 索引高度",
                body: "比较分支因子 B = 256 的幂次。",
                formula: "256^3 = 16,777,216 < 10^8 < 256^4 = 4,294,967,296 \\implies h = 4",
              },
              {
                title: "统计索引检索总 I/O 页数",
                body: "沿索引走过 4 层树页后再回表读取 1 页记录。",
                formula: "P_{\\text{seek}} = 4 + 1 = 5\\text{ 页}",
              },
            ],
            answer: "全表扫描需读取 2.5 × 10^6 页；B-Tree 精确查找仅需读取 5 页。",
            check: "B-Tree 凭借高扇出将亿级数据检索的页面读取量压缩了约 500,000 倍。",
          },
        ],
      },
      {
        type: "section",
        title: "行存 CSV/OLTP vs 列式 Parquet 与谓词下推",
        blocks: [
          {
            type: "paragraph",
            body: "在线交易系统（OLTP）偏好按行存储，因为下单时一次就把整条订单的十几个字段连续写进同一磁盘页；然而在数据分析（OLAP）和机器学习特征工程中，一张特征宽表往往有 200 多列，但模型训练或报表只读取其中的 4 到 6 列。如果使用行存 CSV，磁盘依然要把整行 200 列全部读入内存再丢弃其余 195 列！Apache Parquet 采用列式存储：先水平切分为 Row Group，再按列连续存放数据，并记录每个 Column Chunk 的 `min/max` 统计值与字典编码。",
          },
          {
            type: "table",
            title: "行式存储（CSV / OLTP）与列式存储（Parquet）核心对比",
            columns: ["对比维度", "行式存储（CSV / OLTP 行页）", "列式存储（Apache Parquet）"],
            rows: [
              [
                "磁盘布局",
                "同一条记录的所有字段紧邻存放",
                "同一字段的所有记录跨越行组连续存放",
              ],
              [
                "读取少数列宽表",
                "必须读取整行全部字段（I/O 浪费严重）",
                "列裁剪（Projection Pushdown）仅读所需列",
              ],
              [
                "压缩比",
                "跨列数据类型混杂，压缩率低",
                "同列类型与分布高度一致，RLE/字典压缩极高",
              ],
              [
                "块级跳读能力",
                "无列块统计，通常需扫全文件",
                "利用 min/max 统计实现谓词下推，跳过无关 Row Group",
              ],
            ],
          },
          {
            type: "note",
            tone: "application",
            title: "特征存储为何几乎清一色采用 Parquet",
            body: "连续存放的同列数据不仅能让磁盘 I/O 随所选列数线性下降，还让 `country_code` 或排序后的 `timestamp` 等字段通过字典编码和游程编码（RLE）压缩到原体积的 1/5 甚至 1/10；读取时配合 `WHERE event_date >= '2026-05-01'` 谓词下推，早于 5 月的 Row Group 连解压都无需发生。",
          },
        ],
      },
      {
        type: "section",
        title: "流式分块 ETL、水位线（Watermark）与幂等 Upsert",
        blocks: [
          {
            type: "paragraph",
            body: "当原始日志达到数十 GB 时，直接 `pd.read_csv()` 会瞬间撑爆容器内存（OOM）。工程上应采用有界内存的分块流式处理（Chunked Streaming）：每次只拉取固定行数（如 `chunk_size = 50_000`），维护**水位线**（`watermark_ts`，即已成功提交的最大事件时间戳）以支持断点续跑。同时由于网络抖动或调度器重试，同一条事件可能被上游重复投递两次，因此写入目标表必须采用基于唯一业务主键的**幂等 Upsert**（如 `ON CONFLICT (event_id) DO UPDATE`），确保重复执行不会造成销售额翻倍。",
          },
          {
            type: "code",
            language: "python",
            title: "分块流式聚合与幂等 Upsert 状态更新模拟（可运行）",
            runnable: "python",
            code: `def process_stream_chunks(chunks):
    state = {}          # key: event_id -> amount (idempotent upsert store)
    watermark_ts = 0

    for chunk in chunks:
        for event_id, ts, amount in chunk:
            state[event_id] = amount
            if ts > watermark_ts:
                watermark_ts = ts
    return sum(state.values()), len(state), watermark_ts

chunks = [
    [(101, 1001, 20.0), (102, 1005, 35.0)],
    [(101, 1001, 20.0), (103, 1009, 15.0)],  # 101 为重试重复消息
    [(102, 1012, 40.0)],                     # 102 为更新后的最新金额
]
total, unique_cnt, wm = process_stream_chunks(chunks)
print(f"total={total:.1f} unique={unique_cnt} watermark={wm}")`,
            expected: "total=75.0 unique=3 watermark=1012",
          },
          {
            type: "summary",
            points: [
              "通过 EXPLAIN 识别全表扫描与 B-Tree 索引检索，并改写非 SARGable 谓词让查询命中索引范围",
              "复合索引遵守最左前缀原则，等值前缀列与范围末端列的顺序直接决定索引利用率",
              "列式 Parquet 借助列裁剪、同列高压缩与块级 min/max 谓词下推大幅降低分析与特征读取 I/O",
              "分块流式 ETL 依托 Watermark 续跑与主键幂等 Upsert，保障故障重试后的数据精确一致性",
            ],
          },
          {
            type: "references",
            items: [
              {
                title: "PostgreSQL 官方文档：Using EXPLAIN",
                url: "https://www.postgresql.org/docs/current/using-explain.html",
              },
              {
                title: "SQLite 官方文档：The SQLite Query Optimizer Overview",
                url: "https://www.sqlite.org/optoverview.html",
              },
              {
                title: "Apache Parquet 官方格式规范",
                url: "https://parquet.apache.org/docs/file-format/",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "ds101c3-sarg",
        type: "single",
        level: "analysis",
        prompt:
          "某表建有复合 B-Tree 索引 (tenant_id, created_at)。以下哪条 WHERE 子句会破坏第二列 created_at 的索引区间定位，迫使数据库退化为逐行函数过滤？",
        options: [
          {
            id: "opt-a",
            label: "WHERE tenant_id = 7 AND created_at >= '2026-05-01'",
          },
          {
            id: "opt-b",
            label: "WHERE tenant_id = 7 AND DATE(created_at) = '2026-05-01'",
          },
          {
            id: "opt-c",
            label: "WHERE tenant_id = 7 AND created_at BETWEEN '2026-05-01' AND '2026-05-02'",
          },
          {
            id: "opt-d",
            label: "WHERE tenant_id = 7",
          },
        ],
        answer: "opt-b",
        hint: "检查哪个选项把索引列放进了标量函数内部（非 SARGable 谓词）。",
        explanation:
          "DATE(created_at) 对索引列施加了函数变换，B-Tree 中按原始时间戳排序的键无法直接定位函数输出，应改写为半开时间区间。",
      },
      {
        id: "ds101c3-parquet",
        type: "boolean",
        level: "concept",
        prompt:
          "当从一张 150 列的宽特征表中仅查询 3 列并附带高选择率时间过滤条件时，列式 Parquet 文件可以避免读取其余 147 列，且能够利用每个 Row Group 的列块 min/max 统计跳过整块不满足条件的数据。",
        answer: true,
        hint: "思考 Parquet 的列裁剪（Projection Pushdown）与谓词下推（Predicate Pushdown）。",
        explanation:
          "列式布局使读取引擎只扫描所需 3 列的字节偏移量，而 Footer 与 Row Group 头部的 min/max 统计支持直接跳过不可能命中的行组。",
      },
      {
        id: "ds101c3-io",
        type: "number",
        level: "calculation",
        prompt:
          "某 Parquet 文件均匀切分为 100 个 Row Group，共 50 列，每个 Row Group 中每列占用 0.2 MB 存储空间（即每个 Row Group 50 列共 10 MB）。若一条查询通过列裁剪只读取 2 列，且通过 min/max 谓词下推跳过了其中 80 个 Row Group，最终实际需要从磁盘读取多少 MB 的列数据？",
        answer: 8,
        tolerance: 1e-4,
        hint: "先计算未被跳过的 Row Group 数量，再乘以查询列数和单列每组大小。",
        explanation:
          "剩余需读取 100 - 80 = 20 个 Row Group，每个行组只读 2 列（2 × 0.2 = 0.4 MB），总读取量为 20 × 0.4 = 8.0 MB（相比全读 CSV 的 1000 MB 减少了 99.2%）。",
      },
      {
        id: "ds101c3-upsert",
        type: "program",
        level: "application",
        prompt:
          "编写函数 idempotent_sum(events)，输入一维列表 [id0, val0, id1, val1, ...] 模拟流式到达的 (event_id, amount) 记录。若同一个 event_id 在流中重复出现（因重试或更新），后到达的 amount 应覆盖（Upsert）先前记录而非重复累加。请返回全部唯一 event_id 最终金额之和。",
        functionName: "idempotent_sum",
        starter: `def idempotent_sum(events):
    store = {}
    for i in range(0, len(events), 2):
        eid = int(events[i])
        store[eid] = events[i + 1]
    return sum(store.values())`,
        cases: [
          { args: [[101, 20, 102, 35, 101, 25]], expected: 60 },
          { args: [[1, 10, 2, 15, 2, 15, 3, 5]], expected: 30 },
          { args: [[]], expected: 0 },
        ],
        tolerance: 0,
        hint: "使用字典按 event_id 覆盖写入最新金额，最后对字典的所有值求和。",
        explanation:
          "第一个用例中 101 被覆盖为 25，加上 102 的 35 合计 60；重复发送相同记录不会使总和膨胀。",
      },
    ],
  },
  {
    id: "ml201-ch3",
    courseId: "ml201",
    number: 3,
    title: "支持向量机（最大间隔与核技巧）、特征筛选与 SHAP 可解释性分析",
    english:
      "Support Vector Machines (Margin & Kernels), Feature Selection & SHAP Explainability",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "ML201 第 1 章：线性回归、梯度下降、正则化与交叉验证基础",
      "ML201 第 2 章：逻辑回归、决策树/随机森林与分类评估指标",
    ],
    learningObjectives: [
      "理解硬/软间隔支持向量机的几何间隔 2/||w||_2 与 Hinge Loss 目标函数，掌握对偶形式与 RBF 核技巧的数学直觉",
      "对比 Filter、Wrapper 与 Embedded（Lasso）三类特征选择方法，严防在交叉验证前对全量数据筛选造成的数据泄漏",
      "区分置换特征重要性（Permutation Importance）与 Shapley/SHAP 归因，理解加性解释模型的效率性与线性性公理",
    ],
    chineseGuide: {
      why: "在高维小样本边界分类中，普通逻辑回归只要分对就可能把超平面贴在样本边缘，导致新数据泛化不稳定，而最大间隔 SVM 与核技巧专门解决边界稳健性与非线性可分问题；在特征工程阶段，乱用全量特征筛选会悄悄制造数据泄漏假象；而在模型上线后，SHAP 与置换重要性则是把黑盒预测翻译成业务因果归因的核心桥梁。",
      keyTakeaways: [
        "软间隔 SVM 最小化 (λ/2)||w||^2 + 平均 Hinge Loss，在拉宽几何间隔 2/||w||_2 与容忍少量越界样本间权衡",
        "RBF 核 K(x, z) = exp(-γ||x - z||^2) 隐式映射无限维空间，因依赖欧氏距离平方，入模前必须做特征标准化",
        "特征选择必须严格封装在交叉验证训练折 Pipeline 内；SHAP 以 Shapley 值保证各特征边际贡献之和严格等于预测差值",
      ],
      terms: [
        [
          "几何间隔",
          "Geometric Margin",
          "分离超平面两侧正负最近样本支撑边界之间的垂直距离，宽度等于 2/||w||_2",
        ],
        [
          "合页损失",
          "Hinge Loss",
          "对函数间隔小于 1 的样本施加线性惩罚的凸损失函数 max(0, 1 - y_i(w^T x_i + b))",
        ],
        [
          "核技巧",
          "Kernel Trick",
          "通过核函数直接计算高维映射空间的内积而无需显式构造高维特征向量",
        ],
        [
          "数据泄漏",
          "Data Leakage",
          "验证集或测试集的统计与标签相关性提前渗入预处理或筛选步骤，导致评估指标虚高",
        ],
        [
          "沙普利值",
          "Shapley Value",
          "源于合作博弈论、按所有特征子集边际贡献加权平均求得的唯一公平归因分配解",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "最大间隔 SVM、Hinge Loss 与软间隔权衡",
        blocks: [
          {
            type: "paragraph",
            body: "给定二分类标签 y_i ∈ {-1, +1}，线性分类器 w^T x + b = 0 有无数条能把正负样本分开的边界，但支持向量机（SVM）寻找的是让正负支撑超平面 w^T x + b = +1 与 w^T x + b = -1 之间通道最宽的那一条。通道宽度即几何间隔 2 / ||w||_2。现实数据往往存在噪声或轻微线性不可分，因此软间隔 SVM 允许少数点跨入通道甚至被误分，同时用合页损失（Hinge Loss）对其施加线性惩罚。",
          },
          {
            type: "math",
            latex:
              "\\gamma_{\\text{margin}} = \\frac{2}{\\|w\\|_2} \\qquad L_{\\text{SVM}}(w, b) = \\frac{\\lambda}{2}\\|w\\|_2^2 + \\frac{1}{n}\\sum_{i=1}^{n}\\max\\big(0,\\; 1 - y_i(w^T x_i + b)\\big)",
            caption: "几何间隔与软间隔 SVM 的正则化 Hinge Loss 目标函数",
          },
          {
            type: "note",
            tone: "definition",
            title: "支持向量的稀疏性直觉",
            body: "观察 Hinge Loss 可知，只要某个样本已被正确分类且处于间隔通道之外，即 y_i(w^T x_i + b) > 1，它的损失恒为 0、梯度也为 0，移动这些远离边界的样本完全不会改变最终分类面。真正决定超平面的仅仅是落在通道边界或内部的少数样本——这就是“支持向量”。",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "计算线性 SVM 的几何间隔与单样本 Hinge Loss",
            given:
              "已知参数 w = (3, -4)^T、偏置 b = 1，两个样本分别为 x_1 = (2, 1)^T (y_1 = +1) 与 x_2 = (1, 1)^T (y_2 = -1)。",
            goal: "求当前超平面的几何间隔宽度，以及 x_1 与 x_2 各自承受的 Hinge Loss。",
            method: "先求权重的 L2 范数确定几何间隔，再计算得分函数 f(x) = w^T x + b 代入合页损失公式。",
            steps: [
              {
                title: "计算权重 L2 范数与几何间隔",
                body: "利用勾股数 3, 4, 5 求 ||w||_2。",
                formula:
                  "\\|w\\|_2 = \\sqrt{3^2 + (-4)^2} = 5 \\implies \\gamma_{\\text{margin}} = \\frac{2}{5} = 0.4",
              },
              {
                title: "计算样本 1 的函数间隔与损失",
                body: "代入 x_1 = (2, 1)^T 得得分 3，y_1 f(x_1) = 3 ≥ 1。",
                formula:
                  "f(x_1) = 3(2) - 4(1) + 1 = 3 \\implies \\ell_1 = \\max(0,\\; 1 - 3) = 0",
              },
              {
                title: "计算样本 2 的函数间隔与损失",
                body: "代入 x_2 = (1, 1)^T 得得分 0，恰好位于决策边界上。",
                formula:
                  "f(x_2) = 3(1) - 4(1) + 1 = 0 \\implies \\ell_2 = \\max(0,\\; 1 - 0) = 1",
              },
            ],
            answer: "几何间隔为 0.4；样本 1 的 Hinge Loss 为 0，样本 2 的 Hinge Loss 为 1。",
            check: "样本 2 虽然处于分界面正中尚未被分入正区，但距离负支撑面 y_2 f(x) ≥ 1 仍差 1.0 单位。",
          },
        ],
      },
      {
        type: "section",
        title: "对偶形式与 RBF 核技巧（特征缩放的必要性）",
        blocks: [
          {
            type: "paragraph",
            body: "当数据在低维空间线性不可分（如同心圆环）时，通过拉格朗日对偶推导可以发现：无论是优化目标还是新样本预测，样本向量永远只以内积 ⟨φ(x_i), φ(x_j)⟩ 的形式成对出现。核技巧（Kernel Trick）用核函数 K(x_i, x_j) 直接替换高维内积，使我们无需显式计算甚至无法写出的无穷维映射 φ(x)，就能在原空间直接拟合高度非线性的平滑边界。",
          },
          {
            type: "math",
            latex:
              "K_{\\text{RBF}}(x, z) = \\exp\\!\\big(-\\gamma \\|x - z\\|_2^2\\big) \\qquad f(x) = \\sum_{i \\in \\text{SV}} \\alpha_i y_i K(x_i, x) + b",
            caption: "径向基（RBF）高斯核函数与基于支持向量的对偶预测式",
          },
          {
            type: "note",
            tone: "warning",
            title: "为何 RBF SVM 必须严格做特征标准化",
            body: "因为 ||x - z||_2^2 直接把所有特征差的平方相加：若特征 A 是年薪（量级 10^5），特征 B 是转化率（量级 0.01），年薪的差值平方将比转化率大 14 个数量级，导致核函数完全无视特征 B！务必将 `StandardScaler` 放在交叉验证折内的 `Pipeline` 中拟合，切勿对全数据集提前拟合。",
          },
        ],
      },
      {
        type: "section",
        title: "Filter / Wrapper / Embedded 特征筛选与防泄漏规范",
        blocks: [
          {
            type: "table",
            title: "三大特征选择范式工程对比",
            columns: ["筛选范式", "代表方法", "计算开销", "模型交互感知", "关键工程注意事项"],
            rows: [
              [
                "Filter（过滤法）",
                "方差阈值、互信息、Pearson 相关系数",
                "极低",
                "通常仅单变量，忽略冗余协同",
                "适合万维宽表初筛，须在训练折内计算",
              ],
              [
                "Wrapper（包裹法）",
                "递归特征消除（RFE）",
                "高（需反复重训模型）",
                "能捕捉特征组合效果",
                "易过拟合小样本，常配合步长加速",
              ],
              [
                "Embedded（嵌入法）",
                "L1 正则（Lasso）、树分裂增益重要性",
                "中等（与训练同步完成）",
                "直接由模型优化目标自动剪枝",
                "共线性强时 L1 会随机挑其一置零另一",
              ],
            ],
          },
          {
            type: "note",
            tone: "mistake",
            title: "致命的数据泄漏：切分 train/test 之前做特征筛选",
            body: "经典错误是先用全量 1000 个样本与标签计算相关系数选出 Top-20 特征，再把这 20 个特征送进 5 折交叉验证。即使标签完全是随机噪声，在全量数据里挑“碰巧与测试折巧合相关”的列也会让交叉验证 AUC 虚高到 0.85 以上，上线后立刻跌回 0.50！任何依赖标签 y 的特征筛选器都必须装入 `Pipeline` 仅对训练折拟合。",
          },
        ],
      },
      {
        type: "section",
        title: "Permutation Importance vs SHAP 可解释性与实践",
        blocks: [
          {
            type: "paragraph",
            body: "训练好模型后，业务与风控常需知道“总体最依赖哪些特征”以及“某笔订单为何被拒”。**置换重要性（Permutation Importance）**在验证集上随机打乱第 j 列数值并观察指标（如 AUC 或 MSE）下跌幅度，优点是模型无关且衡量真实泛化贡献，但若存在高度共线特征，打乱其中一列会被替身特征掩护；**SHAP（SHapley Additive exPlanations）**则将单条样本预测 f(x) 严格拆解为训练集期望基准值 φ_0 与各特征归因值 φ_j(x) 之和，满足效率性、对称性、哑元性与线性性四大公理。",
          },
          {
            type: "math",
            latex:
              "f(x) = \\phi_0 + \\sum_{j=1}^{M} \\phi_j(x) \\qquad \\phi_j(v) = \\sum_{S \\subseteq F \\setminus \\{j\\}} \\frac{|S|\\,!\\,(|F|-|S|-1)!}{|F|\\,!}\\big[v(S \\cup \\{j\\}) - v(S)\\big]",
            caption: "SHAP 加性分解恒等式与合作博弈论 Shapley 权重公式",
          },
          {
            type: "example",
            kind: "statistics",
            level: "application",
            title: "双特征模型 Shapley 归因手算与效率性检验",
            assumptions:
              "假设特征联盟缺失时以条件/边际期望补全预测，已知空联盟基准输出 v(∅)=10，单特征联盟 v({1})=14、v({2})=13，全特征观测预测 v({1,2})=21。",
            given: "特征全集 F = {1, 2}，各子集期望预测值分别为 10, 14, 13, 21。",
            goal: "计算特征 1 与特征 2 各自的 Shapley 归因值 φ_1、φ_2，并验证效率性加和。",
            method:
              "当 |F|=2 时，特征在排列中排第 1 位（S=∅）和排第 2 位（S={另一特征}）的概率各占 1/2，对两项边际增量取均值即可。",
            steps: [
              {
                title: "计算特征 1 的 Shapley 值",
                body: "平均空集加入与在特征 2 之后加入的边际增量。",
                formula:
                  "\\phi_1 = \\frac{1}{2}(14 - 10) + \\frac{1}{2}(21 - 13) = 2.0 + 4.0 = 6.0",
              },
              {
                title: "计算特征 2 的 Shapley 值",
                body: "平均空集加入与在特征 1 之后加入的边际增量。",
                formula:
                  "\\phi_2 = \\frac{1}{2}(13 - 10) + \\frac{1}{2}(21 - 14) = 1.5 + 3.5 = 5.0",
              },
              {
                title: "验证效率性公理",
                body: "检验基准值与所有特征归因之和是否严格等于观测预测。",
                formula: "\\phi_0 + \\phi_1 + \\phi_2 = 10 + 6.0 + 5.0 = 21.0 = v(\\{1, 2\\})",
              },
            ],
            answer: "φ_1 = 6.0，φ_2 = 5.0，两者与基准值 10.0 相加恰好等于模型输出 21.0。",
            check:
              "两特征同时出现产生了 +4 的超可加协同效应（14+13-10=17 < 21），Shapley 公式公平地将协同红利各分 +2 给两个特征。",
          },
          {
            type: "code",
            language: "python",
            title: "RBF 核缩放敏感度与置换重要性演示（可运行）",
            runnable: "python",
            code: `import math

def rbf(x, z, gamma=0.5):
    return math.exp(-gamma * sum((a - b) ** 2 for a, b in zip(x, z)))

# 未缩放：量级 10000 的收入差彻底淹没年龄差异，核值退化为 0
k_raw = rbf([50000, 25], [50020, 26], gamma=0.5)
# 标准化后（差值变为 0.2 与 0.1）保留有效局部相似度
k_scaled = rbf([0.0, 0.0], [0.2, 0.1], gamma=0.5)

# 简单线性模型 y = 3*x1 + 0.1*x2 的置换 MSE 增量对比
rows = [(1, 2), (2, 1), (3, 4), (4, 3)]
y_true = [3 * a + 0.1 * b for a, b in rows]
perm_x1 = [(4, 2), (1, 1), (2, 4), (3, 3)]
perm_x2 = [(1, 4), (2, 3), (3, 2), (4, 1)]
mse_perm_x1 = sum(
    (3 * a_p + 0.1 * b - y) ** 2
    for (a_p, b), y in zip(perm_x1, y_true)
) / 4
mse_perm_x2 = sum(
    (3 * a + 0.1 * b_p - y) ** 2
    for (a, b_p), y in zip(perm_x2, y_true)
) / 4
print(f"k_raw={k_raw:.3e} k_scaled={k_scaled:.4f}")
print(f"perm_mse_x1={mse_perm_x1:.2f} perm_mse_x2={mse_perm_x2:.3f}")`,
            expected: "k_raw≈1.38e-87 vs k_scaled≈0.9753; perm_mse_x1 >> perm_mse_x2",
          },
          {
            type: "summary",
            points: [
              "软间隔 SVM 通过平衡 ||w||_2^2 与 Hinge Loss 在最大化几何间隔 2/||w||_2 和容忍噪声越界间取得折中",
              "RBF 核依赖欧氏距离平方，训练与推理必须对输入特征执行防泄漏标准化（Pipeline + StandardScaler）",
              "所有依赖标签的特征选择方法都必须在交叉验证训练折内部拟合，严禁全量前置筛选",
              "SHAP 基于 Shapley 值把模型预测无损拆解为基准期望与各特征边际贡献之和，兼具全局洞察与单样本解释力",
            ],
          },
          {
            type: "references",
            items: [
              {
                title: "Scikit-learn 文档：Support Vector Machines",
                url: "https://scikit-learn.org/stable/modules/svm.html",
              },
              {
                title: "Scikit-learn 文档：Permutation Feature Importance",
                url: "https://scikit-learn.org/stable/modules/permutation_importance.html",
              },
              {
                title: "Lundberg & Lee (2017): A Unified Approach to Interpreting Model Predictions",
                url: "https://arxiv.org/abs/1705.07874",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "ml201c3-leak",
        type: "single",
        level: "analysis",
        prompt:
          "某研究团队先在包含 500 个样本的完整数据集上计算每个基因与癌症标签的 Pearson 相关系数并选出 Top-15 基因，随后仅用这 15 个基因做 5 折交叉验证并报告 AUC=0.92。该流程的根本缺陷是什么？",
        options: [
          {
            id: "opt-a",
            label: "存在特征筛选阶段的数据泄漏，验证折的标签相关性提前参与了选特征，导致 AUC 严重虚高",
          },
          {
            id: "opt-b",
            label: "5 折交叉验证太少，只要改成 10 折就能消除虚高问题",
          },
          {
            id: "opt-c",
            label: "Pearson 相关系数只能用于回归问题，不能计算二分类相关性",
          },
          {
            id: "opt-d",
            label: "因为 15 个基因过少，SVM 无法在 15 维空间构造最大间隔",
          },
        ],
        answer: "opt-a",
        hint: "思考在切分训练折与验证折之前使用全量标签 y 筛选特征会发生什么。",
        explanation:
          "在全量数据上基于标签筛选特征会把测试/验证折的统计偶发相关性提前暴露给后续模型，正确的做法是将特征选择放入交叉验证折内的 Pipeline 中执行。",
      },
      {
        id: "ml201c3-scale",
        type: "boolean",
        level: "concept",
        prompt:
          "由于 RBF 核函数 K(x, z) = exp(-γ||x - z||^2) 直接依赖样本之间的欧氏距离平方，若特征间量纲差异巨大（如万元收入与小数比例）且未事先标准化，核矩阵将被大尺度特征主导。",
        answer: true,
        hint: "把数量级 10^4 与 10^-2 的差值平方代进范数公式比较大小。",
        explanation:
          "欧氏距离对特征尺度的平方极其敏感，不标准化不仅会淹没小尺度重要特征，还会导致指数项迅速下溢接近 0。",
      },
      {
        id: "ml201c3-shap",
        type: "number",
        level: "calculation",
        prompt:
          "在一个含 3 个特征的回归模型 SHAP 解释中，训练集基准期望 φ_0 = 50.0，某条待测样本的三个特征归因值分别为 φ_1 = 12.5、φ_2 = -4.0、φ_3 = 3.5。根据 SHAP 加性效率性公理，该模型对该样本的预测输出 f(x) 是多少？",
        answer: 62,
        tolerance: 1e-4,
        hint: "利用恒等式 f(x) = φ_0 + φ_1 + φ_2 + φ_3 直接求和。",
        explanation: "50.0 + 12.5 + (-4.0) + 3.5 = 62.0。",
      },
      {
        id: "ml201c3-rbf",
        type: "program",
        level: "calculation",
        prompt:
          "编写函数 rbf_kernel_val(params)，输入长度为 5 的列表 [gamma, x1, x2, z1, z2]，表示带宽参数 γ 与两个二维向量 x = (x1, x2)、z = (z1, z2)，返回 RBF 核函数值 exp(-γ * ||x - z||_2^2)。",
        functionName: "rbf_kernel_val",
        starter: `import math

def rbf_kernel_val(params):
    gamma, x1, x2, z1, z2 = params
    dist_sq = (x1 - z1) ** 2 + (x2 - z2) ** 2
    return math.exp(-gamma * dist_sq)`,
        cases: [
          { args: [[0.5, 1.0, 2.0, 1.0, 2.0]], expected: 1.0 },
          { args: [[0.5, 1.0, 0.0, 0.0, 1.0]], expected: 0.36787944117144233 },
          { args: [[1.0, 3.0, 4.0, 0.0, 0.0]], expected: 1.3887943864964021e-11 },
        ],
        tolerance: 1e-6,
        hint: "先求 (x1 - z1)^2 + (x2 - z2)^2，再乘以 -gamma 并调用 math.exp。",
        explanation:
          "当两点重合时距离为 0，exp(0)=1.0；当欧氏距离平方为 2、γ=0.5 时返回 exp(-1)≈0.367879。",
      },
    ],
  },
  {
    id: "dl301-ch3",
    courseId: "dl301",
    number: 3,
    title: "卷积神经网络（CNN）、残差连接（ResNet）、混合精度训练与 LoRA 微调",
    english:
      "Convolutional Nets (CNNs), ResNets, Mixed Precision & LoRA Fine-Tuning",
    estimatedMinutes: 60,
    qualityState: "draft",
    prerequisites: [
      "DL301 第 1 章：多层感知机、反向传播链式法则与优化器动量",
      "DL301 第 2 章：梯度消失/爆炸诊断、LayerNorm/BatchNorm 与正则化",
    ],
    learningObjectives: [
      "推导二维卷积输出空间尺寸与参数量公式，理解权重共享与感受野如何克服全连接网络的维度灾难",
      "从反向传播梯度视角剖析残差连接 y = x + F(x) 如何构造恒等梯度高速路，解决超深网络退化问题",
      "掌握 FP16/BF16 混合精度训练、动态 Loss Scaling 与大语言模型 LoRA 低秩微调的参数节省原理",
    ],
    chineseGuide: {
      why: "如果把一张 224×224 的彩色图像直接展平送入全连接层，仅第一层就会吃掉上亿参数；而在网络叠到几十层后，普通堆叠网络反而会出现训练误差不降反升的退化困境；到了大语言模型时代，全量微调几十亿参数的梯度与优化器状态更是让普通 GPU 显存瞬间爆满。本章用 CNN、ResNet、混合精度与 LoRA 给出空间建模、深度训练与高效微调的三重破局方案。",
      keyTakeaways: [
        "卷积层依靠局部连接与空间权重共享，将参数量与输入图像分辨率彻底解耦，并逐层放大有效感受野",
        "残差块 y = x + F(x) 让反向传播表达式中自带恒等项 + 1，使梯度能跨越数十层无损回传至浅层",
        "FP16 混合精度靠 Loss Scaling 防梯度下溢、BF16 凭 8 位指数直接兼容 FP32 范围；LoRA 仅训练低秩旁路矩阵 BA 即可冻结原模型完成微调",
      ],
      terms: [
        [
          "感受野",
          "Receptive Field",
          "深层特征图上单个神经元的激活值在原始输入图像上所依赖的局部空间区域大小",
        ],
        [
          "权重共享",
          "Weight Sharing",
          "同一个卷积核在整幅特征图各个空间位置复用相同参数，赋予模型平移等变性",
        ],
        [
          "残差连接",
          "Residual Skip Connection",
          "把层输入直接跨过非线性变换累加到输出 y = x + F(x) 上的恒等捷径机制",
        ],
        [
          "混合精度训练",
          "Mixed Precision Training",
          "用 FP16 或 BF16 加速计算并降低激活显存，同时保留 FP32 主权重以保障小步长更新精度",
        ],
        [
          "低秩自适应",
          "LoRA (Low-Rank Adaptation)",
          "冻结预训练权重 W_0 并引入低秩旁路矩阵 B A 的参数高效微调技术",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "卷积神经网络（CNN）：空间权重共享与感受野尺寸公式",
        blocks: [
          {
            type: "paragraph",
            body: "把一张 `224 × 224 × 3` 的图像展平输入 1024 维全连接层，单层参数就会高达 `150,528 × 1024 ≈ 1.54 亿`，既极易过拟合又丧失了像素的二维邻域拓扑结构。二维卷积（Conv2D）用尺寸极小的局部滤波器（如 `3 × 3`）在图像上滑动提取边缘与纹理，在全图所有位置共享同一组卷积核参数，从而让参数量彻底与图像高宽解耦；同时随着层数加深与下采样推进，深层特征图一个像素覆盖原图的**感受野**（Receptive Field）也随之逐层扩张。",
          },
          {
            type: "math",
            latex:
              "H_{\\text{out}} = \\left\\lfloor \\frac{H_{\\text{in}} + 2P - K}{S} \\right\\rfloor + 1 \\qquad \\text{Params} = (C_{\\text{in}} \\cdot K_H \\cdot K_W + 1) \\cdot C_{\\text{out}}",
            caption: "二维卷积输出空间尺寸与含偏置参数量公式",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "计算多通道 Conv2D 输出形状与参数量",
            given:
              "输入特征张量形状为 (C_in=64, H=56, W=56)，卷积核大小 K=3，步幅 S=2，零填充 P=1，输出通道数 C_out=128（含偏置）。",
            goal: "计算该卷积层输出张量空间高宽 (H_out, W_out) 与可训练参数总数。",
            method: "直接代入卷积输出尺寸公式与多通道卷积核参数计数公式。",
            steps: [
              {
                title: "计算输出空间高宽",
                body: "高宽对称，代入 H_in=56, P=1, K=3, S=2。",
                formula:
                  "H_{\\text{out}} = \\left\\lfloor \\frac{56 + 2(1) - 3}{2} \\right\\rfloor + 1 = \\left\\lfloor \\frac{55}{2} \\right\\rfloor + 1 = 27 + 1 = 28",
              },
              {
                title: "计算卷积核权重数",
                body: "每个输出通道对应一套覆盖全部 64 个输入通道的 3×3 滤波器。",
                formula: "64 \\times 128 \\times 3 \\times 3 = 73,728",
              },
              {
                title: "加上偏置项统计总参数",
                body: "128 个输出通道各带 1 个偏置标量。",
                formula: "73,728 + 128 = 73,856",
              },
            ],
            answer: "输出特征图形状为 (128, 28, 28)，总参数量为 73,856。",
            check: "K=3, P=1, S=2 正好实现严格 2 倍空间下采样（56 → 28），是 ResNet 下采样残差块的标准配置。",
          },
        ],
      },
      {
        type: "section",
        title: "深层网络退化与 ResNet 残差恒等高速路",
        blocks: [
          {
            type: "paragraph",
            body: "理论上，如果在 20 层网络后叠加 36 层什么都不做的恒等映射，56 层网络的训练误差至少不应差于 20 层。但在实验中，无跨层连接的 56 层普通卷积网络在训练集上的误差反而显著高于 20 层网络——这就是著名的**退化问题（Degradation）**，说明优化器很难用多层非线性激活去逼近恒等映射。ResNet 提出把目标拆成 `H(x) = x + F(x)`，当某层冗余时只需把残差分支 F(x) 的权重推向 0，模块立刻回归无损的恒等映射。",
          },
          {
            type: "math",
            latex:
              "\\frac{\\partial \\mathcal{L}}{\\partial x_l} = \\frac{\\partial \\mathcal{L}}{\\partial x_L} \\left(1 + \\frac{\\partial}{\\partial x_l}\\sum_{i=l}^{L-1} F(x_i, W_i)\\right)",
            caption: "残差网络跨层梯度传播表达式（含恒等高速路项 + 1）",
          },
          {
            type: "note",
            tone: "theorem",
            title: "为什么加性恒等分支能破解超深网络梯度衰减",
            body: "普通网络反向传播是几十个雅可比矩阵的连乘积，只要每层特征值略小于 1，梯度就会指数级萎缩；而残差展开式里始终存在一个干净的 `+ 1` 项，它把深层损失信号 ∂L/∂x_L 直接沿着加法主干传回任意浅层 x_l。只有当空间尺寸或通道数变化时，才在捷径分支上放置一个 1×1 投影卷积对齐维度。",
          },
        ],
      },
      {
        type: "section",
        title: "FP16 / BF16 混合精度训练与动态 Loss Scaling",
        blocks: [
          {
            type: "paragraph",
            body: "训练大型神经网络时，显存不仅要存放权重，还要存放庞大的前向中间激活与梯度。混合精度训练（AMP）把卷积和矩阵乘放到 FP16 或 BF16 Tensor Core 上运行以实现 2 倍左右显存节省与加速；但 FP16 仅有 5 位指数，最小可表示正规数仅为 `6.1e-5`（次正规数到 `6e-8`），极易导致微小梯度直接下溢归零！为此 FP16 训练必须配合**动态 Loss Scaling**：在反向传播前先把 Loss 乘以放大因子 S（如 2^15），求完梯度后再除以 S 并更新高精度 FP32 主权重（Master Weights），若出现 `Inf/NaN` 则跳过本步并把 S 减半。",
          },
          {
            type: "table",
            title: "IEEE-754 常见深度学习训练浮点格式对比",
            columns: ["浮点格式", "符号 / 指数 / 尾数位", "动态范围近似边界", "是否通常需 Loss Scaling", "工程定位"],
            rows: [
              [
                "FP32",
                "1 / 8 / 23",
                "约 ±3.4 × 10^38",
                "不需要",
                "优化器主权重与数值敏感归一化算子",
              ],
              [
                "FP16",
                "1 / 5 / 10",
                "最大 65,504（极易下溢）",
                "必须开启（动态缩放）",
                "老一代 GPU（V100/T4）半精度加速主力",
              ],
              [
                "BF16",
                "1 / 8 / 7",
                "与 FP32 同量级（±3.4 × 10^38）",
                "通常无需（或极简化）",
                "Ampere/Hopper 架构及大模型预训练主流",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "LoRA 低秩自适应微调与工程计算",
        blocks: [
          {
            type: "paragraph",
            body: "微调一个 70 亿参数的语言模型如果使用 AdamW 全参数训练，仅权重、梯度与两份 FP32 优化器状态就会占用超过 100 GB 显存。LoRA（Low-Rank Adaptation）基于模型微调权重增量 ΔW 具有极低内在秩（Intrinsic Rank）的观察，彻底冻结庞大的预训练矩阵 W_0 ∈ R^(d_out × d_in)，并在旁路挂载两个极窄矩阵 B ∈ R^(d_out × r) 与 A ∈ R^(r × d_in)（其中 r ≪ min(d_in, d_out)，常取 8 或 16）。初始化时令 A 服从高斯分布、B 全零，保证训练第 0 步 ΔW = BA 严格为零不破坏原模型；部署时还能把 (α/r)BA 直接加回 W_0，实现零额外推理延迟。",
          },
          {
            type: "math",
            latex:
              "h = W_0 x + \\frac{\\alpha}{r} B(A x) \\qquad \\text{Trainable Params} = r(d_{\\text{in}} + d_{\\text{out}}) \\ll d_{\\text{in}} d_{\\text{out}}",
            caption: "LoRA 前向传播结构与低秩旁路可训练参数量",
          },
          {
            type: "code",
            language: "python",
            title: "CNN 输出尺寸推导与 LoRA 参数节省比例计算器（可运行）",
            runnable: "python",
            code: `def conv2d_out(h_in, k, padding, stride):
    return (h_in + 2 * padding - k) // stride + 1

def lora_ratio(d_in, d_out, rank):
    full = d_in * d_out
    lora = rank * (d_in + d_out)
    return full, lora, 100.0 * lora / full

h1 = conv2d_out(224, k=7, padding=3, stride=2)
h2 = conv2d_out(h1, k=3, padding=1, stride=2)
full_p, lora_p, pct = lora_ratio(4096, 4096, rank=16)

print(f"ResNet stem shapes: 224 -> {h1} -> {h2}")
print(f"4096x4096 full={full_p:,} lora(r=16)={lora_p:,} ({pct:.4f}%)")`,
            expected: "ResNet stem shapes: 224 -> 112 -> 56; lora(r=16)=131,072 (0.7812%)",
          },
          {
            type: "summary",
            points: [
              "CNN 借助局部感受野和空间权重共享把参数规模与图像分辨率解耦，输出高宽由 floor((H+2P-K)/S)+1 精确确定",
              "ResNet 通过 y = x + F(x) 构造带恒等项 + 1 的反向梯度高速路，解决了极深网络的优化退化难题",
              "混合精度以 FP16/BF16 执行矩阵运算并保留 FP32 主权重；FP16 因 5 位指数动态范围窄必须依赖 Loss Scaling",
              "LoRA 冻结 W_0 仅训练低秩分解矩阵 BA，常能把微调参数量与优化器显存降到 1% 以下且支持推理无损合并",
            ],
          },
          {
            type: "references",
            items: [
              {
                title: "He et al. (2015): Deep Residual Learning for Image Recognition",
                url: "https://arxiv.org/abs/1512.03385",
              },
              {
                title: "Micikevicius et al. (2017): Mixed Precision Training",
                url: "https://arxiv.org/abs/1710.03740",
              },
              {
                title: "Hu et al. (2021): LoRA: Low-Rank Adaptation of Large Language Models",
                url: "https://arxiv.org/abs/2106.09685",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "dl301c3-resnet",
        type: "single",
        level: "analysis",
        prompt:
          "ResNet 残差块采用 y = x + F(x) 能够克服超深网络优化退化困境，其最核心的梯度传播机制是什么？",
        options: [
          {
            id: "opt-a",
            label: "加法连接完全消除了所有非线性激活函数，使网络变成纯线性模型",
          },
          {
            id: "opt-b",
            label: "跨层恒等分支使反向传播偏导中包含常数项 1，梯度可绕开权重连乘直接回传至浅层",
          },
          {
            id: "opt-c",
            label: "残差连接把全部卷积核参数量压缩为零，避免了过拟合",
          },
          {
            id: "opt-d",
            label: "加法融合自动将特征图分辨率放大 2 倍，增加了有效样本数量",
          },
        ],
        answer: "opt-b",
        hint: "对 y = x_l + Σ F(x_i) 求关于 x_l 的偏导数，观察括号里的第一项。",
        explanation:
          "∂L/∂x_l = (∂L/∂x_L) * (1 + ∂(ΣF)/∂x_l)，恒等项 1 确保了即便深层残差分支梯度很小，总梯度信号也不会沿途连乘消失。",
      },
      {
        id: "dl301c3-bf16",
        type: "boolean",
        level: "concept",
        prompt:
          "相比仅有 5 位指数的 FP16，BF16 保留了与 FP32 相同的 8 位指数长度，因而拥有与 FP32 同量级的动态表示范围，训练中通常不再因梯度下溢而依赖复杂的动态 Loss Scaling。",
        answer: true,
        hint: "对比 FP16（1/5/10）与 BF16（1/8/7）的指数位数差异。",
        explanation:
          "浮点数的动态表示范围主要由指数位决定，BF16 以牺牲部分尾数精度为代价换取完整 8 位指数，极大幅度提升了混合精度训练的数值稳定性。",
      },
      {
        id: "dl301c3-lora",
        type: "number",
        level: "calculation",
        prompt:
          "某 Transformer 投影矩阵 W_0 尺寸为 4096 × 4096。若冻结 W_0 并为其注入秩 r = 8 的 LoRA 旁路（B 为 4096×8，A 为 8×4096），则可训练参数占原矩阵参数量的百分比（%）是多少？（仅填写百分号前的数字，例如 0.3906 表示 0.3906%）",
        answer: 0.390625,
        tolerance: 1e-3,
        hint: "先求 r*(d_in + d_out) 与 d_in*d_out 的比值，再乘以 100。",
        explanation:
          "LoRA 参数为 8 × (4096 + 4096) = 65,536；原矩阵为 4096^2 = 16,777,216；占比为 65,536 / 16,777,216 = 1/256 ≈ 0.390625%。",
      },
      {
        id: "dl301c3-conv",
        type: "program",
        level: "calculation",
        prompt:
          "编写函数 conv2d_out_dim(params)，输入长度为 4 的列表 [h_in, k, padding, stride]，返回二维卷积输出特征图的整数高度 floor((h_in + 2 * padding - k) / stride) + 1。",
        functionName: "conv2d_out_dim",
        starter: `def conv2d_out_dim(params):
    h_in, k, padding, stride = params
    return (int(h_in) + 2 * int(padding) - int(k)) // int(stride) + 1`,
        cases: [
          { args: [[56, 3, 1, 2]], expected: 28 },
          { args: [[224, 7, 3, 2]], expected: 112 },
          { args: [[32, 5, 0, 1]], expected: 28 },
        ],
        tolerance: 0,
        hint: "直接套用向下取整公式 (h_in + 2 * padding - k) // stride + 1。",
        explanation:
          "例如 (224 + 2*3 - 7) // 2 + 1 = 223 // 2 + 1 = 111 + 1 = 112。",
      },
    ],
  },
];
