# 状态

Nico Academy 2.0 延续 PR #21 的 10 个领域、30 个入口和 120 个模块。116 节既有课时继续可学。

- P1A–P1D 接入 82 个知识点教学页，覆盖 Word 原列 81 项及 PR #21 的向量点积。配套 15 个数学与统计实验、4 个可验收导出项目。全部新课为草稿。
- 知识图谱使用显式 Required / Recommended / Related 和稳定 ID。知识点、课时、章节、模块和课程显示依据实际练习和原有成绩汇总的进度。先修自评单独保存。
- 原课时、插图、互动、AI 与学习记录继续通过既有机制。专业路线行为延用 PR #21。
- P1.5 接入可组合教学块、按需 KaTeX 与通用题库，补强全部 82 页。旧掌握记录继续读取，追加题库保存在同一版本记录的独立字段。[覆盖](academy-2-p15/COVERAGE.md) · [依赖选型](academy-2-p15/TECHNOLOGY.md) · [测试与截图](qa/academy-2-p15/README.md)
- P1.5 补全 29 个专题实验、学习资料与统一备份，接入参数变式、课内 AI、双栏代码及四项目报告。[验收对照](academy-2-p15/COMPLETION.md)
- P2 基础、中阶、高阶算法增加 60 个稳定知识点、48 个竞技场模型、17 个 Python 任务及 3 个实践项目，全部算法课时为草稿。[蓝图覆盖](academy-2-p2/COVERAGE.md) · [实施与限制](academy-2-p2/IMPLEMENTATION.md) · [浏览器验收](qa/academy-2-p2/README.md)
- P3 数据科学与 AI 的四门基础/中阶课程接入 87 个知识点、Data Studio、ML Playground 及四个实际项目。同步完成 P2 编程和核验补充。新课待试学。[Word 覆盖](academy-2-p3/COVERAGE.md) · [实施和限制](academy-2-p3/IMPL.md) · [真实结果](academy-2-p3/RESULTS.md) · [验收](qa/academy-2-p3/README.md)
- P4 新增 248 个草稿课时、77 个旧课知识点链接和 13 个实践项目，扩展七个工作台。27 门核心课程知识点均有可学入口，课堂模型的规模和独立学术审核状态另载。[30 门课程覆盖](academy-2-p4/COVERAGE.md) · [实施与余项](academy-2-p4/IMPLEMENTATION.md) · [实际结果](academy-2-p4/RESULTS.md) · [验收](qa/academy-2-p4/README.md)
- P5 补齐 50 个跨领域草稿课时、3 个项目、结构化练习及 39 个新增实验。P4 七项配套代码已在本机复跑。[全课程覆盖](academy-2-p5/COVERAGE.md) · [学术核验与余项](academy-2-p5/QUALITY.md) · [实现和兼容](academy-2-p5/IMPLEMENTATION.md) · [实际结果](academy-2-p5/RESULTS.md)
- Final QA 为全部 604 个知识点记录了具体学术核验，并追加推导、推理题与编程题。每项的核验范围及仍需遍历的材料见报告。[逐课复核](academy-2-final-qa/ACADEMIC_REVIEW.md) · [审核与修订](academy-2-final-qa/README.md) · [回归与实测](qa/academy-2-final-qa/README.md)
- 后续收集真实试学和开放题反馈。[覆盖表](academy-2-p1/COVERAGE.md) · [教学质量与边界](academy-2-p1/QUALITY.md) · [测试与截图](qa/academy-2-p1/README.md)

## 2.1 English Immersion 开发分支

PR #26 有 4,519 个词义及 604 项关联英文稿。603 项由通用映射覆盖，A01 独立版 43 项逐条对照。Final QA 已为 604 项记录中英文核心或关联段落对照，词典已复核 4,515 个有效义项。全字段学术审核和剩余运行时文案仍待完成。[Final QA](academy-2-1/FINAL_QA.md) · [E0–E4 验收与开发断点](academy-2-1/CONTINUATION.md) · [604 项台账](academy-2-1/TOPIC_COVERAGE.csv) · [A01 逐字段对照](academy-2-1/A01_FIELD_PARITY.csv)

## 大学 DS&AI 转型 · 阶段 0–4（完成基础改造与专修体系上线）

- **做了什么**：
  - **阶段 0（排版修复）**：正文提至 17px / 最小 13px，限制正文行宽（68–70ch），修复行内/块公式滚动条、`1 chapter` 单复数、手机端底栏 Labs 入口、≥44px 触控及 Data Studio 表格列裁切。
  - **阶段 1（课程重构与精简）**：新增大学 DS&AI 专修中心（`#/university`），只保留 **Tier 1（12 门核心课） + Tier 2（3 门高价值实用课，含 `TOOL 101` Excel 建模）**；彻底移除 Tier 3 冻结选修，默认课程目录隐藏游戏/硬件 `applied` 领域；保留针对独中统考（UEC）的 1 年 52 周四季度计划。精简桌面顶栏、重复侧栏与首页重复入口，修好正文加粗/代码与手机表格标题显示。
  - **阶段 2–4（深度教材与练习闭环）**：写出 11 章大学级英文深教材（均标 `Draft · 草稿`），含完整推导、例题、Pyodide 可运行 Python 与自动判分编程题、中文导读与术语表、10 题 UEC 入门诊断、SM-2 错题/间隔重复复习队列、5 个 GitHub 作品集项目清单及独立版本进度存储（`nico-university-v1`）。
- **没做什么**：其余核心课的专修深章节、期中/期末限时模拟考模式与真实试学记录（目前 11 章均为 draft）。
- **已知问题**：本机未安装 Playwright Chromium，冒烟脚本无法运行；Windows `core.autocrlf=true` 仍导致既有 3 个哈希保护测试（6 条）报 CRLF 字节差异。
- **下一步**：提交本次精简与阶段 0–4 成果，后续可按需求进入阶段 5（补齐剩余专修章节、深度学习进阶与大一限时模拟考）。
