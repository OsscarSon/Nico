# Nico Academy 2.1 阶段验收

**当前是供审查的开发版本。E3 和最终 E4 发布门槛尚未通过。** 基线为合并 PR #25 后的 Main `eea1b9b63e75c5d43afc90abe891a16481d9668f`。核对时 GitHub Pages 成功部署了同一提交。

| 阶段 | 当前证据 | 尚未完成 |
| --- | --- | --- |
| E0 | 30 门课程、120 个模块、604 个知识点、116 个旧课时、186 个美术文件的基线。主导航、移动导航和新入口使用英文。新增英文内容使用独立版本和稳定 ID。 | 仍有中文页面、状态、目录、实验参数和无障碍文案。 |
| E1 | 105 个独立词义，覆盖 11 领域。支持中英文查询、别名、缩写、有限拼写容错、课程语境排序、手机结果与详情跳转、离线检索和统一备份收藏。 | 未逐项提取 604 个知识点及题库的术语，当前词量远低于蓝图参考规模。 |
| E2 | 已编写的英文段落可调用 Translate、Simplify、Explain、Break down 和 Save。支持跨段落、公式保真、受限缓存、显式 AI 请求及失败提示。CLT 有人工编写的离线句法示范。 | 本地简化、解释及句法内容仅覆盖选定段落。尚未验证实际 AI 服务和真机系统长按菜单。 |
| E3 | `fm-sets`、`fm-numbers`、`is-clt` 各有英文核心阅读与四道原题的英文版本。开放题可请求分开的专业与表达反馈，反馈独立于确定性掌握度。 | 601 个知识点未翻译，3 个为部分翻译，完整发布项为 0。旧互动课、扩展题库、全部实验、项目、报告和大量系统文案仍待转换。 |
| E4 | 本轮实现有回归验证，覆盖文档按稳定 ID 建立。 | 全站英文、逐课英文审稿、全部关联内容核验与实际服务测试尚未完成。 |

- [604 项覆盖台账](TOPIC_COVERAGE.csv)按知识点记录源版本、旧课映射、英文块和题目数量及余项。
- [已编写的阅读块对照](BLOCK_ALIGNMENT.csv)记录 13 个英文块的稳定键和中文来源。原课程及答案数据保留在原模型中。
- [基线](BASELINE.json)保存原教材、旧课时和美术的 SHA-256 指纹。验证命令为 `node scripts/immersion-audit.mjs`。源文件保护覆盖 `public/art/`、旧课程、2.0 课程及判分目录。

## 学术抽查范围

- **集合。** 用互斥区域复算并集、交集和补集，逐元素检查 De Morgan 律需要固定全集。四道核心练习的答案为 3、22、12、3。教材来源为 [MIT Mathematics for Computer Science](https://openlearninglibrary.mit.edu/courses/course-v1:OCW+6.042J+2T2019/about)。
- **数系。** 检查 `q ≠ 0` 的有理数定义、最简分数反证和复共轭相乘的分配律步骤。重复小数分别由等式相减精确转换，答案仍接受旧版的「是」，并追加英文 `yes`。教材来源为 [OpenStax College Algebra 2e](https://openstax.org/books/college-algebra-2e/pages/1-1-real-numbers-algebra-essentials)。
- **中心极限定理。** 条件为独立同分布与有限正方差。检查标准误随样本量以平方根缩放、特征函数极限和上尾近似。四道核心练习复算为 0、2、2、2。口径区分样本均值的抽样分布和原观测。教材来源为 [Penn State STAT 414](https://online.stat.psu.edu/stat414/lesson/27/27.1)。

## 字典与技术选择

词义分布为数学 13、统计 11、编程 9、算法 8、系统 10、数据科学 8、AI 10、软件 8、安全与研究 9、应用计算 8、学术英语 11。每个词义有唯一 ID、英文释义与例句、中文释义和来源。自动化检查 ID 与课程链接，并验证 **反向传播**、**特征值**、**PCA**、**eigenvaleu**、**C++** 和三种 **kernel**。词义和例句为本轮编写，尚未经过独立专业审稿。

复用 React、Zod、KaTeX、现有备份和 AI 代理。字典基于原生 `Intl.Segmenter`、英文规范化和有限单编辑距离，对小规模语料直接打分。本轮没有增加依赖，MiniSearch 留待大规模索引性能实测再评估。原生 Selection / Range 捕获正文，排除答题控件和编辑器。AI 请求只发送主动选中的公开文字、知识点 ID、领域和少量术语。英文反馈另行提交学员当次的草稿。读写采用纯文本渲染和 Zod 验证，保留公式占位符。临时缓存最多 36 项，可以清除，不进入备份。离线字典依赖同一浏览器曾加载网页与分片。

旧版 AI 演示和指令点评继续使用原协议版本。为新增请求、取消能力和导师默认英文，四个 AI 文件有新的固定指纹，原保护断言和艺术文件检查仍运行。线上使用新请求需要现有 AI 代理同步部署本分支服务端改动。本 PR 未部署。

## 构建体积

同一台环境使用 Node 24.22.3、Vite 7.3.8 分别构建 Main 与分支。以 `index.html` 直接引用的 JS/CSS 文件计算，未计公网连接或字体 CDN。压缩使用 Node 的 `gzipSync`。

| 项目 | Main | 2.1 分支 |
| --- | ---: | ---: |
| 首页直接引用资源，原始字节 | 1,768,708 | 1,775,460 |
| 同一资源，gzip 字节 | 623,342 | 626,141 |
| 专业词典分片，原始字节 | — | 70,351 |

首页体积约增加 0.45%（gzip）。词典分片、阅读正文和划词操作组件按需加载。浏览器检查确认首页未请求词典分片。Vite 仍报告 Main 已存在的大包提示。CSS 和读词流程只做了桌面及手机视口验证，尚无真实设备网络和首屏时延基准。

## 复跑

```bash
npm ci
node scripts/immersion-audit.mjs --coverage
npm run typecheck
npm run lint
npm test -- --maxWorkers=1
python3 -B projects/p4/verify.py
npm run build
npm run preview -- --port 4173
```

在预览启动后运行 `npm run smoke:immersion`。如需验证模拟 AI，再启动 `VITE_AI_ENDPOINT=/test-reading-proxy npm run dev -- --port 4174`，用 `IMMERSION_AI_BASE=http://localhost:4174 npm run smoke:immersion` 运行浏览器流程。普通 AI 测试不访问真实模型。CI 的 `immersion-browser` 作业保存 1440、390、360px 截图及日志。
