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

## 大学 DS&AI 转型 · 阶段 0–8（15 门课 45 章全完备、4 套模拟考与统一入口）

- **做了什么**：
  - **阶段 0–7**：完成字号/行宽/公式/390px 触控修复、基线 CSS 保护与统一 `Courses` 入口、课时页与课程页 Step 1–3 结构优化；已推送 GitHub（`ee4c956`、`c516b28`、`e09410e`、`6fd6b0d`、`7104fa4`）。
  - **阶段 8（15 门课 Ch 3 全线补齐至 45 章）**：补齐全部 15 门课的高阶第 3 章（`ch3MathAndStats.ts`、`ch3CsDataAndAI.ts`、`ch3SeAndTools.ts`，总计 **45 章** `draft`，每门课均达 3 章），涵盖 Jacobian 变元替换/KL 散度、QR/Cholesky/Eckart-Young、P vs NP/最大流最小割、条件 MVN/MCMC、GLM/Bootstrap、DiD 因果推断/ARIMA、`asyncio`/CLI、DSU/Kahn/Trie/位掩码 DP、`EXPLAIN`/Parquet、SVM/SHAP、CNN/ResNet/LoRA、DVC/模型漂移 PSI、Excel Power Query/敏感度表、Linux 性能排查/GPU 显存估算与技术答辩 README。
- **没做什么**：所有 45 章待真实学习者试学（保持 `draft`）；8 门纯理论课暂无独立手写步骤式小模拟器，5 个作品集项目未内置打包起始模板仓库。
- **已知问题**：本机未安装 Playwright Chromium，冒烟脚本无法启动；Windows `core.autocrlf=true` 仅导致既有 3 个哈希保护测试（6 条）在本机报 CRLF 字节差异（Linux CI 使用 LF 检出）。
- **下一步**：提交并推送阶段 8 至 GitHub，保持本地预览服务运行。
