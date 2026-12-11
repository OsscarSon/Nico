# Nico Academy 2.1 Final QA 词库审核

全量结构检查覆盖 **4,519 条存储记录**。现有四组历史等义 ID 继续折叠为 **4,515 个可检索义项**。本轮语义复核实际覆盖 **2,431 个有效义项**，修订 **129 个义项**。余下 **2,084 个义项**仅通过结构检查，仍需逐条学术审稿。[按稳定 ID 记录的审核台账](FINAL_VOCAB_REVIEW.csv)

## 方法与范围

- 对全部记录用同一个词库 Schema 检查英文定义、英文例句、中文义项、来源字段、领域及 ID。另核验关联知识点和关联词义 ID。未发现缺少基本字段、无效关联 ID、重复的完整定义或重复的完整例句。有 24 条未关联课程的早期通用词条，计为内容完善项。
- 语义复核以每个词库分片约 16 条等间距样本为基础，并检查同形词和概率统计、数值计算、算法、机器学习、数据库中的高风险概念。逐条查看英文定义、中文义项和例句，关注术语语境、限定条件及例句是否能推出所述结论。
- 对英文词头做大小写和标点归一化后发现 45 组同形词，涉及 93 条存储记录。包括已折叠的四组历史等义 ID、应保持分开的专业多义词，以及跨领域重复的解释，例如学术英语和数学中的归纳基础。继续保留现有 4,515 个有效索引义项和收藏 ID。
- 编程领域另逐条复核了剩余 260 个义项的定义、中文释义和例句，合计覆盖该领域的 284 项。统计领域完成剩余 251 项，同口径合计覆盖 286 项。数学领域完成剩余 377 项，同口径合计覆盖 418 项。追加复核了应用计算 330 项、AI 与机器学习 380 项、算法 200 项及计算机系统 299 项。其他领域保留已完成的抽样记录。台账的 `Structural only` 表示本轮只完成结构检查。此记录不更改原数据中的课程质量状态和原有收藏。

| 领域 | 有效义项 | 本轮语义复核 | 本轮文字修订 |
| --- | ---: | ---: | ---: |
| Academic English | 501 | 38 | 0 |
| AI & ML | 542 | 418 | 43 |
| Algorithms | 375 | 238 | 14 |
| Applied Computing | 375 | 349 | 23 |
| Data Science | 451 | 28 | 1 |
| Mathematics | 418 | 418 | 9 |
| Programming | 284 | 284 | 9 |
| Security & Research | 382 | 18 | 1 |
| Software Engineering | 376 | 22 | 1 |
| Statistics | 286 | 286 | 9 |
| Systems | 525 | 332 | 19 |
| 合计 | 4,515 | 2,431 | 129 |

## 重点修订证据

- IEEE 754 默认处理中的 underflow 同时要求结果微小且不精确。最小正正规 binary64 的连续减半先产生精确的次正规值，最小正次正规值再减半按 ties-to-even 舍入到零。次正规编码的 leading bit 说明限定在 IEEE 二进制格式。[Goldberg · Floating-Point Arithmetic](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html)
- 单源最短路区分不可达顶点和可由源点经负权环到达的顶点。NP 完全性示例说明多项式时间证书验证及规约方向。Ford–Fulkerson 限定整容量必终止，任意无理数容量及路径选择可以导致不终止。[CLRS](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/) · [MIT 18.404J](https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/pages/lecture-notes/)
- K-means 定义区分目标函数与交替更新取得局部解的可能性。ROC AUC 明确需要两类均出现，并给并列得分一半权重。PR 曲线例句避免暗示精确率随召回率单调下降。VAE 例句区分生成时从先验采样和训练中编码器的近似后验。[scikit-learn · Clustering](https://scikit-learn.org/stable/modules/clustering.html) · [scikit-learn · Model evaluation](https://scikit-learn.org/stable/modules/model_evaluation.html) · [Auto-Encoding Variational Bayes](https://arxiv.org/abs/1312.6114)
- SQL 连接谓词仅在条件是 TRUE 时匹配。FALSE 与 UNKNOWN 均不匹配。TCP 例句区分拥塞窗口与接收窗口，SIMT 定义区分线程状态与集体指令发射。[PostgreSQL · Table expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html) · [RFC 5681](https://www.rfc-editor.org/rfc/rfc5681) · [CUDA C++ Programming Guide](https://docs.nvidia.com/cuda/archive/12.8.0/cuda-c-programming-guide/index.html)
- 编程领域明确了迭代器状态、断点的暂停语义、执行 def 时绑定函数、类型注解的运行时边界和超类搜索顺序。正则例句明确了 ASCII 数字的补集与零宽断言。CSV 例句保留了有效的双引号和字段界限。[Python data model](https://docs.python.org/3/reference/datamodel.html) · [Python compound statements](https://docs.python.org/3/reference/compound_stmts.html) · [Python re](https://docs.python.org/3/library/re.html)
- 统计领域区分了两事件独立和多个事件的相互独立，明确全概率公式只在正概率分割单元上取条件概率，并说明卡方与 t 分布可使用正实数自由度。Clopper–Pearson 区间明确通过两个单侧二项尾部计算，符号秩检验补上独立性及对称性条件。[Penn State STAT 414](https://online.stat.psu.edu/stat414/) · [SciPy binomtest](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.binomtest.html) · [SciPy Wilcoxon](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.wilcoxon.html)
- 数学领域明确正交投影的有限维条件、矩阵乘积的维数及求和、正规方程的解存在性与满列秩时的唯一性。补充相对定义域上的连续性与插值需要同时指定节点和值。[MIT 18.06](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/) · [OpenStax Calculus](https://openstax.org/details/books/calculus-volume-1)
- 其余修订见逐条台账，包括样本中的重复观测、跨服务追踪片段、客户端预测和服务器校正、直流电机反电动势的限定条件、着色器平坦插值及密码盐值例句。

## 来源可访问性

对当时的 **735** 个唯一 HTTPS URL 发起公开页面探测，**677** 个返回 2xx，**3** 个返回 404，**55** 个遇到拒绝、临时服务错误、重定向未完成或网络错误。另在全量探测前的抽查中发现 NVIDIA CUDA C++ 指南旧入口返回 404。四个确认 404 的来源共涉及 **32 条来源引用**，均替换为验证返回 HTTP 200 的官方版本或大学讲义。HTTP 状态仅证明探测时的可达性，逐条来源与词义的对应仍需结合专业审稿。[IEEE 802.1Q-2022](https://standards.ieee.org/ieee/802.1Q/10323/) · [Consensus on Transaction Commit](https://arxiv.org/abs/cs/0408036) · [UC Berkeley CS 186 Relational Algebra](https://cs186berkeley.net/notes/note6/) · [NVIDIA CUDA 12.8 guide](https://docs.nvidia.com/cuda/archive/12.8.0/cuda-c-programming-guide/index.html)

## 复跑

~~~bash
node scripts/immersion-audit.mjs --editorial
npm test -- --maxWorkers=1 tests/immersion.test.ts
node scripts/immersion-search-benchmark.mjs
~~~
