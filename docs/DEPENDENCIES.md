# 依赖说明

| 依赖 | 用途 | 许可证 | 备注 |
| --- | --- | --- | --- |
| react / react-dom | 界面 | MIT | |
| zod | 课时数据校验（构建/加载时） | MIT | 使用 v4 API |
| vite / @vitejs/plugin-react | 开发与构建 | MIT | |
| typescript、eslint、typescript-eslint | 类型与代码检查 | Apache-2.0 / MIT | |
| vitest | 单元测试 | MIT | |
| playwright（仅开发） | 浏览器冒烟测试 | Apache-2.0 | 首次需安装 chromium |

**刻意没有引入**：路由库（用自写的 hash 路由，约 50 行）、UI 框架、状态库（用 useSyncExternalStore）、图标库（内联 SVG）。

## 路线 B（Phase 4）新增
| 依赖 | 用途 | 许可证 | 为什么不自己写 / 替代方案 |
| --- | --- | --- | --- |
| codemirror、@codemirror/state、view、commands、lang-python、lang-html、lang-css、lang-javascript | 代码编辑器：语法高亮、缩进、撤销、手机输入、无障碍 | MIT | 自己写编辑器要处理输入法、选区、撤销、屏幕阅读器，工作量巨大。体积小、模块化、对手机友好。替代：Monaco（太大，手机体验差）。**懒加载**，不进首屏；加载失败自动退回普通文本框。 |
| acorn | 把学习者的 JavaScript 解析成语法树，在每个循环里插入「超时就停」的保护（iframe 里的死循环会卡死整个页面，无法像 Python 那样终止 Worker）；顺便给出带行号的语法错误 | MIT | 用正则改写循环不可靠（字符串、注释、没有花括号的循环）。替代：@babel/parser（更大）、esprima（已停止维护）。懒加载，第一次运行 JS 才下载（约 35 KB gzip）。 |
| Pyodide（**不是 npm 依赖**，运行时从 jsDelivr 加载，版本见 `src/runtime/config.ts`） | 浏览器里运行真正的 CPython | MPL-2.0 | 自己写 Python 解释器不现实。替代：Skulpt（不是真 CPython，库支持差）。约 10 MB，首次使用才下载，在 Web Worker 里运行，超时直接终止。Phase 8 做 PWA 时再改为自己托管以支持离线。 |

## AI 与提示词（Phase 3）新增
| 依赖 | 用途 | 许可证 | 为什么不自己写 / 替代方案 |
| --- | --- | --- | --- |
| marked | 把 AI 回复的 Markdown 解析成词法单元（只用 `Lexer`，不用它输出 HTML），再由 `src/ai/markdown.tsx` 映射成 React 元素 | MIT | 自己写 Markdown 解析（表格、嵌套列表、转义）容易出错。因为不使用 innerHTML，**不需要 DOMPurify**。替代：react-markdown（依赖链更长）、markdown-it（输出 HTML，需要再消毒）。 |

**AI 部分刻意没有引入**：Vercel AI SDK / @google/genai（服务端只有两种协议、几十行 fetch，少一个要在 Worker 和 Vercel 里验证的东西；需要流式或工具调用时再换，只改 `server/providers.ts`）、DOMPurify（见上）、Upstash 等外部限流存储（先用内存 / Cloudflare KV，接口 `QuotaStore` 留好）。`wrangler` 只是部署工具，用 `npx` 临时运行，不进 `package.json`。

## 评估过但没采用：prompt-optimizer（linshenkx/prompt-optimizer）
一个开源的“提示词优化器”，有网页、桌面端、Chrome 扩展和 Docker 部署，需要使用者自己配置模型密钥。**没有内嵌，也不建议内嵌**：
1. **许可证**：我查到至少有一个提交把 README 和 package.json 里的许可证从 MIT 改成了 **AGPL-3.0**，而部分第三方聚合页仍写 MIT。**以仓库里的 LICENSE 文件为准，用之前请自己再核对。** 如果是 AGPL-3.0，把它的代码并进 Nico 并公开部署，整个 Nico 就要按 AGPL 开源；改了它再给别人用网页，也要提供改后的源码。
2. **技术栈**：它是一个完整应用，不是可嵌入的组件；Nico 是 React + 自写路由，没法直接放进来。
3. **教学目标不同**：它是“替你把提示词改好”，Nico 的训练场是“让你看见缺了什么、自己改”。改写功能我们已有（AI 点评里的改写版本），但放在“先自己检查、再看 AI 怎么改”的顺序之后。
4. **密钥**：它要使用者自己填模型密钥；Nico 的原则是学习者不需要自己的 API Key。
可以做的：在文档里**链接**它，作为想进一步折腾的学习者的外部工具（独立部署、不修改，就不牵涉 Nico 的许可证）；或者只借鉴它的思路，**不复制它的代码和提示词模板**（模板文字同样受版权保护）。

## 字体
`index.html` 从 Google Fonts 加载 Plus Jakarta Sans、Noto Sans SC、Bricolage Grotesque、JetBrains Mono（均为 OFL 开源字体）。离线或加载失败时退回系统字体。

## 将来可能引入（Phase 3 起，引入前先复核许可证）
Pyodide、CodeMirror、HyperFormula（GPLv3 / 商业双许可，公开发布前必须复核）、Phaser。

## Academy 2.0 · P1.5 教学引擎

| 新依赖 | 用途与许可证 | 选择依据 |
| --- | --- | --- |
| KaTeX 0.19.1 | 行内和独立 LaTeX、MathML 与数学字体。MIT，字体 SIL OFL 1.1。 | 由教学页按需加载，本地打包字体。关闭信任能力，限制命令展开，解析失败显示原文。与 MathJax 相比，本阶段只需已支持的 LaTeX 命令及轻量的同步排版。Markdown 则继续走现有 marked Lexer，结构化块直接声明公式，无需第二条 HTML 管线。 |

开源候选、浏览器与实现边界见 [P1.5 技术选型](academy-2-p15/TECHNOLOGY.md)。发布构建包含 [MIT 许可](../public/third-party/KaTeX-MIT.txt) 和 [字体 OFL 许可](../public/third-party/KaTeX-fonts-OFL.txt)。

## Academy 2.0 · P3 数据与机器学习

| 依赖 | 用途与许可证 | 选择依据 |
| --- | --- | --- |
| sql.js（SQLite WebAssembly）、@types/sql.js（仅开发） | Data Studio 的本地 SQL、关系模型、事务与窗口函数。sql.js 为 MIT、SQLite 为公有领域，类型声明为 MIT。 | Worker 里执行实际 SQLite。Vite 只发布一个按需加载的 WebAssembly 变体，适配 GitHub Pages。替代是 DuckDB-Wasm，适合更大列式工作负载，本轮的教学数据规模以浏览器可交互为先。 |
| Pyodide 官方可选包 NumPy、Pandas、Polars、Matplotlib、scikit-learn，加上固定 Seaborn 0.13.2 wheel | 专业库对照，NumPy、Pandas、scikit-learn、Seaborn 为 BSD-3-Clause，Polars 为 MIT，Matplotlib 使用基于 PSF 的 Matplotlib License。 | 保留原 Worker 和默认运行模式。只有学习者选择运行专业库示例时才下载，对版本固定的官方资源使用显式包名。Seaborn 是固定的纯 Python 官方 PyPI wheel，作为按需静态资产发布。 |

## Academy 2.0 · Final QA

Vitest（MIT，仅开发）从 3.2.7 升到 4.1.12，使新版 mocker 修复公告中的问题，并从测试依赖树移除 Tinypool。沿用 Vitest 保留既有断言和 CI 入口。该版本支持 CI 的 Node 22、现有 Vite 7 和本机 Node 24。浏览器生产依赖及版本固定的运行时资源不受影响。数值参考脚本使用单独环境的 NumPy 与 SciPy，均为 BSD-3-Clause。

- [Vitest mocker 公告](https://github.com/advisories/GHSA-82fw-gwwq-j7x9) · [手动 mock 注册公告](https://github.com/advisories/GHSA-qxg6-89mg-rqv8)
- [Tinypool 公告 1](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3) · [Tinypool 公告 2](https://github.com/advisories/GHSA-85c8-ppgw-ccpr)

## Academy 2.1 · Technical Vocabulary

MiniSearch 7.2.0（MIT）用于浏览器离线词典的倒排索引。按需加载，沿用精确词头与缩写映射，使用自定义中英文分词和专业语境排序。选择单一索引库替代原扫描方案，避免叠加 Fuse.js 或引入服务器搜索。 [MiniSearch 源码与许可](https://github.com/lucaong/minisearch/tree/v7.2.0)

## 大学 DS&AI · 通用英汉离线划词与在线句子翻译（无 npm 依赖）

- **ECDICT（MIT，静态离线数据资产 `public/immersion/general-en-zh.v1.json`）**：基于开源 [skywind3000/ECDICT](https://github.com/skywind3000/ECDICT) 构建的常用及全站覆盖英汉词典（含音标、中文释义、简明英文定义与词形变化表），按需懒加载于客户端，无需后端与 API Key；许可副本见 [ECDICT-MIT.txt](../public/third-party/ECDICT-MIT.txt)。替代：浏览器翻译插件（需用户自行安装）或超大 Wasm/LLM 模型。
- **MyMemory Translation API（免费免 Key 在线兜底）**：当用户划选多词短语或完整英文句子且浏览器在线时，调用支持 CORS 的 `https://api.mymemory.translated.net/get` 提供整句中译（限额以内免费），离线或超时时自动优雅降级为本地 ECDICT 逐词解释。
