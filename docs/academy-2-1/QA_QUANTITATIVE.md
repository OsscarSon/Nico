# 定量课程英文复核

本轮对数学 62 项、统计学 64 项、算法 60 项及数据科学 63 项作了核心内容的中英文对照，共 249 个知识点。每项至少核对一段定义、条件或原理。另抽查算法及数据科学 14 节关联旧课的场景或核心段落。完整例题、证明、题库、运行结果与参考链接只按下列覆盖深度记账。另对 8,027 个显式配对字段做了多位数字、小数和负号筛查。命中的候选为百分位后缀、数字重复说明及运算符间距等书写差异。

## 英文修订

| 领域 | 知识点 ID | 改动 |
| --- | --- | --- |
| 数学 | fm-proof, im-limit, im-continuity, im-matrix, im-rank, im-svd, k-26792901cd39, k-8188da31f891 | 区分反证与反例。明确极限相对定义域及孤立点。说明矩阵乘法结合律依据、原矩阵主元列的选取、奇异值排序、正交化的零列残差和 KL 证明使用的支撑集。 |
| 统计学 | fs-counting, is-ci, is-exponential, is-pvalue, is-poisson, is-regression, is-sampling, is-ttest, is-ztest, k-7c498f0ff058, k-fec594eb5728 | 补足组合参数、独立正态抽样、零方差及非常数预测变量边界、连续精确 p 值的均匀性、齐次 Poisson 过程、非负等待时间、正序列相关及 BH 控制前提。 |
| 算法 | k-0afaa924aaa3, k-37ebb735fe98, k-46aa2ef31b1f, k-58cba2ff9cb8, k-8d6c83aa3300, k-984b15fbdf16, k-d6b6252197cc, k-f719d4373c12 | 明确贪心最优性的独立证明要求、滑窗有效宽度、BFS 层数、Dijkstra 有效堆项、拓扑序存在性的充要关系、背包状态、最坏情况界与 Fenwick 查询推进。 |
| 数据科学 | k-12638c92d181, k-2ba5eb019fed, k-45f9cf406d83, k-846fbc5f641d, k-988b00ef49ec, k-cb11bb5fe50e, k-dbbb8b7125eb | 补足 SQL 输出顺序、窗口帧依赖、快照读的事务自身写入、缺失值补零向零收缩、CSV 双引号、广播维度及可选 combiner 的条件。 |

## 独立复算

以 Python 标准库的有理数、正态分布函数、SQLite 及小规模枚举核对 18 项具体断言。输入和原例题来自同一课时。

| 知识点 | 复算结果 |
| --- | --- |
| im-matrix, im-projection | AB 首行为 (2,6)，BA 为 (2,4)。投影残差为 (1,−1)，与 (1,1) 点积为 0，平方距离为 2。 |
| k-d18c520a0205, k-ec0de2c9e5b0, k-8188da31f891 | binary64 顺序计算 10¹⁶+1−10¹⁶ 得 0。Simpson 对 x² 在 [0,2] 的积分为 8/3。课例 KL 为 0.20751874963942185 bit。 |
| fs-bayes, is-clt, is-ci, is-pvalue | 次品后验 18/67，样本比例标准误 0.05，已知 σ 的均值区间 [28.04,31.96]，z=2 的双尾概率约 0.0455003。 |
| is-ttest, is-anova, k-c47d7505d81e, k-261db48f1b21 | 配对 t 约 2.04124，单因素 F=3。三次二项试验全成功规则的错误率 0.125、功效 0.512。两态链二步概率 0.45、平稳概率 0.6。 |
| k-2ff5b3b7875e, k-d8e0bc956dab, k-f719d4373c12 | 二分查找中点顺序 3、1、2。对 A–B–C–D 的 16 个顶点子集枚举独立集和补集顶点覆盖等价。Fenwick 查询 6 依次读取 6 与 4。 |
| k-11a0fefaed56, k-3224259a7c23 | SQLite 连接条件置于 ON 和 WHERE 分别返回 3 与 1 行。水位线样例首窗总量为 3，下一窗为 6，重复事件 a 被去重，c 进入迟到路径。 |

以下是线性代数、基础推断、算法和数据库原理的公开参考。上述复算范围限于表中样例。全课证明及习题、程序轨迹、外部参考链接和浏览器显示需要另外核验。[MIT 18.06 Linear Algebra](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/) · [Penn State STAT 415](https://online.stat.psu.edu/stat415/) · [MIT 6.006 Introduction to Algorithms](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/) · [SQLite SELECT](https://www.sqlite.org/lang_select.html)

## 已作核心段落对照的 ID

以下清单记录人工核心段落核对范围。全字段保护另由 `node scripts/immersion-audit.mjs --editorial` 处理。

**数学（62 项）**

`im-matrix`, `im-determinant`, `im-rank`, `im-systems`, `im-space`, `im-basis`, `im-transformation`, `im-eigen`, `im-projection`, `im-least-squares`

`im-svd`, `im-limit`, `im-continuity`, `im-derivative`, `im-integral`, `im-multivariable`, `im-partial`, `im-gradient`, `im-jacobian`, `im-hessian`

`im-sets`, `im-logic`, `im-induction`, `im-relations`, `im-counting`, `im-graphs`, `im-number-theory`, `k-505d9ae0fe3b`, `k-d18c520a0205`, `k-f3b8a6450bdc`

`k-26792901cd39`, `k-ec0de2c9e5b0`, `k-597e14981a0f`, `k-946bcb1832cc`, `k-6428532dca21`, `k-a2a2b7d703b3`, `k-c5526134120f`, `k-b97c1a5c0083`, `k-de4fbf9ecdf5`, `k-b87f9cadcc2d`

`k-da30ac789fd5`, `k-c3f3fff910eb`, `k-546ec0001b2b`, `k-4562c69444e2`, `k-11bcbcd00a08`, `k-8188da31f891`, `k-1d02b727b9e4`, `fm-sets`, `fm-numbers`, `fm-algebra`

`fm-equations`, `fm-inverse`, `fm-polynomial`, `fm-exponential`, `fm-sequences`, `fm-trig`, `fm-coordinate`, `fm-vector`, `fm-matrix`, `fm-dot`

`fm-logic`, `fm-proof`


**统计学（64 项）**

`fs-population`, `fs-variables`, `fs-scales`, `fs-mean`, `fs-median`, `fs-mode`, `fs-variance`, `fs-sd`, `fs-quartiles`, `fs-percentiles`

`fs-outliers`, `fs-counting`, `fs-probability`, `fs-conditional`, `fs-bayes`, `fs-correlation`, `fs-charts`, `is-variable`, `is-expectation`, `is-variance`

`is-covariance`, `is-joint`, `is-bernoulli`, `is-binomial`, `is-poisson`, `is-normal`, `is-exponential`, `is-lln`, `is-clt`, `is-sampling`

`is-ci`, `is-testing`, `is-pvalue`, `is-effect`, `is-ztest`, `is-ttest`, `is-chisquare`, `is-anova`, `is-regression`, `is-nonparametric`

`k-6f9d06efbba4`, `k-7940731e1a06`, `k-00d06e86e896`, `k-6bef276f0e78`, `k-68fe4ca763f4`, `k-cf7789f3e41c`, `k-7c498f0ff058`, `k-63b3f19df567`, `k-8ac914fa2a17`, `k-9342a1d5e9ef`

`k-885b891e7257`, `k-4b2ec24bd26e`, `k-e0868babd222`, `k-261db48f1b21`, `k-8ce6a82e62e6`, `k-f9cc7290740d`, `k-f909fa4edc99`, `k-11b346041e54`, `k-c5249c2d5086`, `k-86ebcf944c5b`

`k-c47d7505d81e`, `k-fec594eb5728`, `k-6c3dde2deeec`, `k-d56a317d0b56`


**算法（60 项）**

`k-494dfbd26c5e`, `k-7c9c2d87892c`, `k-4d7f53ed5633`, `k-2ff5b3b7875e`, `k-8ef37a03c6ff`, `k-53c7175577d8`, `k-527241e53fee`, `k-353ad87ed5a1`, `k-6d4d43c735bf`, `k-894fa5cb59f6`

`k-32c01df48a3d`, `k-589d2767b853`, `k-62d187108943`, `k-2a53cc99f40d`, `k-b1da25fe55c6`, `k-50fdb7b45a22`, `k-995adf16d8e7`, `k-712306d0d959`, `k-3ba20d509029`, `k-c23ed71b701c`

`k-51f26af537a1`, `k-07f40cb22cea`, `k-93d860c2f0b2`, `k-9286bb3a8e1e`, `k-386aea145417`, `k-46aa2ef31b1f`, `k-3554d1992099`, `k-8d6c83aa3300`, `k-58cba2ff9cb8`, `k-d6de0d96fe9c`

`k-1033fdacd4cc`, `k-b17d84d0f79b`, `k-0afaa924aaa3`, `k-5b7325053a74`, `k-984b15fbdf16`, `k-37ebb735fe98`, `k-8bc200da107b`, `k-9d8af04ed211`, `k-68ec66217cce`, `k-7934ff104beb`

`k-11496b028938`, `k-f719d4373c12`, `k-a90d4d853482`, `k-fbe92b8acc17`, `k-41bc6d738bbe`, `k-ccace5f80830`, `k-b64b772ec206`, `k-c0db68a0e869`, `k-aa1d8f08a6ec`, `k-004921d63f56`

`k-bfa7cb28f42b`, `k-713d4f2ab857`, `k-cfc5fdc4bf73`, `k-175b3e8c96ad`, `k-7176b811c05b`, `k-d6b6252197cc`, `k-a9cc028fd116`, `k-eeb7a61a7906`, `k-06e5ea0dfc81`, `k-d8e0bc956dab`

关联旧课抽查：`b-i06`

**数据科学（63 项）**

`k-f5c41cfc8927`, `k-bd8dbc144860`, `k-988b00ef49ec`, `k-0d5a092a7c70`, `k-5feb609f4e93`, `k-846fbc5f641d`, `k-57854723506f`, `k-a474c9ad856c`, `k-fd9fca1c0d7d`, `k-407eb81f10ac`

`k-7611f03ff7d5`, `k-12638c92d181`, `k-0f5107dbf4cd`, `k-b9e3abf31a08`, `k-1467f3745de8`, `k-79a4f4b726f9`, `k-cb11bb5fe50e`, `k-540f9cc4cc1e`, `k-120d937aac89`, `k-05ba0af5eea0`

`k-c8b76bc6bc6e`, `k-2eddc2e86608`, `k-d683a0df3d7a`, `k-34ca4d22890f`, `k-656685960ba7`, `k-4541eb083d3d`, `k-fe0c4c84e724`, `k-ceb606107026`, `k-11a0fefaed56`, `k-2ba5eb019fed`

`k-0d0e4b2177a3`, `k-8eba5afb9e94`, `k-d104ac197bce`, `k-c5234fdb22e6`, `k-699ecb67b353`, `k-4c49c101a0a2`, `k-159b52f78376`, `k-2d05918859c1`, `k-03db056657bd`, `k-c3f83090820f`

`k-91ae424f4bed`, `k-0c6bb0c4de59`, `k-8459b73ff3f8`, `k-c2bc39bddbca`, `k-45f9cf406d83`, `k-c59f6c75c263`, `k-8c86cdffab9a`, `k-5388bf78bcab`, `k-c67a1406f037`, `k-b3e11b560386`

`k-34b2c6727ad0`, `k-829a09533faf`, `k-b430f60b85fe`, `k-02e65d3be566`, `k-dbbb8b7125eb`, `k-6566e28410c0`, `k-3224259a7c23`, `k-a8cfe83c0b64`, `k-951eea9ae749`, `k-d2c2afa7d7e0`

`k-dd923c880763`, `fd-outliers`, `fd-eda`

关联旧课抽查：`e01-formula-basics`, `e02-cell-references`, `e03-conditional-formulas`, `e04-lookup`, `e05-dates-text`, `e06-data-cleaning`, `e07-pivot`, `e08-charts`, `e13-colab`, `e14-looker-studio`, `e15-data-pipeline`, `e16-report-project`, `b-i05`
