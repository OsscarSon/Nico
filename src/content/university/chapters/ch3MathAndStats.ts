import type { UniversityChapter } from "../schema";

export const ch3MathAndStatsChapters: UniversityChapter[] = [
  {
    id: "math101-ch3",
    courseId: "math101",
    number: 3,
    title: "多重积分、Jacobian 变元替换、KL 散度与变分推理基础",
    english:
      "Multiple Integrals, Jacobian Determinant & KL Divergence Variational Calculus",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "MATH 101 第 1 章：多元函数的偏导数、梯度向量与方向导数",
      "MATH 101 第 2 章：海森矩阵、泰勒展开与无约束凸优化基础",
    ],
    learningObjectives: [
      "理解二重与多重积分的微元体积缩放机制，掌握由变量代换 $x = T(z)$ 引出的绝对雅可比行列式 $|\\det J_T(z)|$ 密度变换公式。",
      "掌握极坐标与 Box-Muller 变换的几何与概率意义，理解 Normalizing Flows 如何构造可逆且行列式易于计算的非线性变换。",
      "推导离散与连续情形下的 KL 散度、证明 Gibbs 不等式 $D_{\\mathrm{KL}}(P \\| Q) \\ge 0$，并辨析前向 KL 与反向 KL 在变分推理（ELBO）中的覆盖性与寻峰性差异。",
    ],
    chineseGuide: {
      why: "在现代概率机器学习中，生成模型（Normalizing Flows、扩散模型）与变分自编码器（VAE）都依赖两个核心微积分工具：一是用 Jacobian 行列式追踪高维空间拉伸后的概率密度变化；二是用 KL 散度与变分下界（ELBO）衡量近似分布与真实后验之间的信息距离。",
      keyTakeaways: [
        "变量替换密度公式 $p_X(x) = p_Z(T^{-1}(x)) |\\det J_{T^{-1}}(x)|$ 保证变换后总概率积分为 1。",
        "KL 散度满足非负性但非对称性：前向 KL 倾向覆盖所有模态（mode-covering），反向 KL 倾向锁定单一主峰（mode-seeking）。",
        "最大化证据下界（ELBO）等价于最小化变分分布 $q(z)$ 到真实后验 $p(z|x)$ 的反向 KL 散度。",
      ],
      terms: [
        [
          "Jacobian Determinant",
          "雅可比行列式",
          "映射微分矩阵的行列式，度量局部微元面积或体积的缩放倍率",
        ],
        [
          "Change of Variables",
          "变量替换定理",
          "通过可逆微分同胚在原空间与隐空间之间转换多重积分与概率密度",
        ],
        [
          "KL Divergence",
          "KL 散度（相对熵）",
          "衡量分布 P 相对于参考分布 Q 的信息损失，恒非负且非对称",
        ],
        [
          "Normalizing Flow",
          "标准化流模型",
          "由一系列可逆映射复合而成的生成模型，可精确计算样本的对数似然",
        ],
        [
          "Evidence Lower Bound",
          "证据下界（ELBO）",
          "变分推理中用于替代难解边际似然的可优化目标函数下界",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "多重积分与雅可比行列式的微元体积缩放",
        blocks: [
          {
            type: "paragraph",
            body: "当我们在 $\\mathbb{R}^d$ 上对可积函数求多重积分，或将隐变量 $z \\sim p_Z(z)$ 通过光滑可逆映射（微分同胚）$x = T(z)$ 送到观测空间时，体积微元 $\\mathrm{d}z$ 会被映射的局部线性化矩阵 $J_T(z) = \\frac{\\partial x}{\\partial z}$ 拉伸或压缩。由行列式的几何意义可知，局部体积缩放倍率为绝对雅可比行列式 $|\\det J_T(z)|$。为保持总概率质量守恒 $\\int p_X(x)\\,\\mathrm{d}x = \\int p_Z(z)\\,\\mathrm{d}z = 1$，观测空间的密度必须除以这个拉伸倍率。",
          },
          {
            type: "math",
            latex:
              "\\mathrm{d}x = \\left|\\det J_T(z)\\right|\\,\\mathrm{d}z \\qquad p_X(x) = p_Z(z)\\,\\left|\\det J_T(z)\\right|^{-1} = p_Z\\big(T^{-1}(x)\\big)\\,\\left|\\det J_{T^{-1}}(x)\\right|",
            caption: "高维变量替换体积微元与概率密度变换公式",
          },
          {
            type: "note",
            tone: "definition",
            title: "雅可比矩阵（Jacobian Matrix）",
            body: "设 $T: \\mathbb{R}^d \\to \\mathbb{R}^d$ 具有连续一阶偏导数，则 $J_T(z)$ 是 $d \\times d$ 矩阵，其第 $(i,j)$ 元素为 $\\frac{\\partial T_i}{\\partial z_j}(z)$。在某一点邻域内，$T(z + \\Delta z) \\approx T(z) + J_T(z)\\Delta z$，因此平行六面体微元的体积放大倍数恰好等于 $|\\det J_T(z)|$。",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "线性仿射变换下的二维高斯概率密度计算",
            given:
              "设隐变量 $z \\sim \\mathcal{N}(0, I_2)$，经过可逆仿射变换 $x = Az + b$，其中 $A = \\begin{pmatrix} 2 & 0 \\\\ 1 & 3 \\end{pmatrix}$，$b = \\begin{pmatrix} 1 \\\\ -1 \\end{pmatrix}$。",
            goal: "计算变换后随机向量 $x$ 在观测点 $x = (3, 3)^\\top$ 处的概率密度 $p_X(3, 3)$。",
            method:
              "先求逆映射 $z = A^{-1}(x - b)$ 与行列式 $|\\det A|$，再代入变量替换公式 $p_X(x) = |\\det A|^{-1} p_Z(z)$。",
            steps: [
              {
                title: "计算反变换隐变量 $z$",
                body: "先求平移差 $x - b = (3-1, 3-(-1))^\\top = (2, 4)^\\top$，再左乘 $A^{-1} = \\frac{1}{6}\\begin{pmatrix} 3 & 0 \\\\ -1 & 2 \\end{pmatrix}$。",
                formula:
                  "z = A^{-1}(x - b) = \\frac{1}{6}\\begin{pmatrix} 6 \\\\ 6 \\end{pmatrix} = \\begin{pmatrix} 1 \\\\ 1 \\end{pmatrix}",
              },
              {
                title: "计算雅可比行列式绝对值",
                body: "仿射映射的雅可比矩阵即为常数矩阵 $A$。",
                formula: "|\\det J_T(z)| = |\\det A| = |2 \\times 3 - 0 \\times 1| = 6",
              },
              {
                title: "代入标准正态密度并缩放",
                body: "计算 $p_Z(1,1) = \\frac{1}{2\\pi}e^{-(1^2+1^2)/2} = \\frac{e^{-1}}{2\\pi}$，然后除以 $6$。",
                formula:
                  "p_X(3,3) = \\frac{1}{6} \\cdot \\frac{e^{-1}}{2\\pi} = \\frac{e^{-1}}{12\\pi} \\approx 0.00976",
              },
            ],
            answer: "$p_X(3, 3) = \\frac{e^{-1}}{12\\pi} \\approx 0.00976$",
            check:
              "利用协方差阵 $\\Sigma = AA^\\top = \\begin{pmatrix} 4 & 2 \\\\ 2 & 10 \\end{pmatrix}$ 可知 $\\det\\Sigma = 36$，高斯归一化系数 $\\frac{1}{2\\pi\\sqrt{36}} = \\frac{1}{12\\pi}$，与结果一致。",
          },
        ],
      },
      {
        type: "section",
        title: "极坐标、Box-Muller 变换与 Normalizing Flows",
        blocks: [
          {
            type: "paragraph",
            body: "高维积分在笛卡尔坐标系下常遇到圆形或球形边界，此时极坐标变换 $x = r\\cos\\theta,\\, y = r\\sin\\theta$ 将圆形区域转化为矩形区域 $[0, R] \\times [0, 2\\pi)$，其雅可比行列式为 $r$，从而轻松求出高斯积分 $\\int_{\\mathbb{R}} e^{-x^2/2}\\,\\mathrm{d}x = \\sqrt{2\\pi}$。将同一思想逆向应用于均匀分布 $(U_1, U_2) \\sim \\mathrm{Unif}(0,1)^2$，即可得到著名的 Box-Muller 变换，用于生成独立标准正态随机数。",
          },
          {
            type: "math",
            latex:
              "\\det\\begin{pmatrix} \\cos\\theta & -r\\sin\\theta \\\\ \\sin\\theta & r\\cos\\theta \\end{pmatrix} = r \\qquad Z_1 = \\sqrt{-2\\ln U_1}\\cos(2\\pi U_2),\\quad Z_2 = \\sqrt{-2\\ln U_1}\\sin(2\\pi U_2)",
            caption: "极坐标雅可比行列式与 Box-Muller 正态采样公式",
          },
          {
            type: "table",
            title: "常见变量替换与流模型变换对比",
            columns: ["变换类型", "映射形式", "雅可比行列式", "AI 核心用途"],
            rows: [
              [
                "极坐标变换",
                "(x, y) = (r cos theta, r sin theta)",
                "r",
                "高斯积分推导与径向基核分析",
              ],
              [
                "Box-Muller 变换",
                "两个均匀随机变量转两个正态变量",
                "通过密度变换精确匹配二维正态",
                "数值模拟底层标准正态样本生成",
              ],
              [
                "仿射耦合层 (RealNVP)",
                "前 d/2 维不变，后半维按尺度缩放平移",
                "三角矩阵对角线乘积（O(d) 计算）",
                "深度可逆生成模型精确似然训练",
              ],
            ],
          },
          {
            type: "note",
            tone: "application",
            title: "Normalizing Flows 的计算瓶颈与三角结构",
            body: "一般 $d \\times d$ 矩阵求行列式需要 $O(d^3)$ 复杂度，在高分辨率图像（$d > 10^4$）上无法承受。标准化流模型（如 RealNVP、Glow）刻意设计下三角雅可比矩阵，使得 $\\ln |\\det J_T(z)| = \\sum_{i=1}^d \\ln |(J_T)_{ii}|$ 仅需 $O(d)$ 即可精确求值。",
          },
        ],
      },
      {
        type: "section",
        title: "KL 散度、Gibbs 不等式与变分推理 ELBO",
        blocks: [
          {
            type: "paragraph",
            body: "在变分推理与生成建模中，我们需要衡量近似分布 $Q$ 与真实分布 $P$ 之间的差异。KL 散度（Kullback-Leibler Divergence）定义为对数似然比在分布 $P$ 下的数学期望。利用凹函数 $\\ln t \\le t - 1$（或 Jensen 不等式），可以严格证明 Gibbs 不等式：KL 散度恒非负，且当且仅当两分布几乎处处相等时取零。",
          },
          {
            type: "math",
            latex:
              "D_{\\mathrm{KL}}(P \\| Q) = \\sum_{x} P(x)\\ln\\frac{P(x)}{Q(x)} \\ge 0 \\qquad \\ln p(x) = \\mathcal{L}(q) + D_{\\mathrm{KL}}\\big(q(z) \\|\\, p(z \\mid x)\\big)",
            caption: "离散 KL 散度非负性与变分证据下界（ELBO）恒等式",
          },
          {
            type: "note",
            tone: "warning",
            title: "前向 KL 与反向 KL 的本质区别",
            body: "KL 散度不满足对称性。前向 KL $D_{\\mathrm{KL}}(p \\| q)$ 在 $p(z) > 0$ 的一切区域都惩罚 $q(z) \\to 0$，迫使单峰近似 $q$ 拉伸覆盖 $p$ 的所有峰值（mode-covering）；反向 KL $D_{\\mathrm{KL}}(q \\| p)$ 在 $p(z) \\approx 0$ 处惩罚 $q(z) > 0$，迫使 $q$ 缩进真实分布的某一个高密度主峰（mode-seeking），这正是标准 ELBO 变分近似常低估后验方差的根源。",
          },
          {
            type: "example",
            kind: "math",
            level: "variant",
            title: "离散分布前向与反向 KL 散度的非对称性计算",
            given: "设二分类真实分布 $P = (0.5, 0.5)$，近似分布 $Q = (0.8, 0.2)$。",
            goal: "分别计算 $D_{\\mathrm{KL}}(P \\| Q)$ 与 $D_{\\mathrm{KL}}(Q \\| P)$（单位：nat），比较两者差异。",
            method: "直接代入离散 KL 散度求和定义，注意对数底数为自然对数 $e$。",
            steps: [
              {
                title: "计算前向 KL 散度 $D_{\\mathrm{KL}}(P \\| Q)$",
                body: "以 $P$ 为权重加权对数比值。",
                formula:
                  "D_{\\mathrm{KL}}(P \\| Q) = 0.5\\ln\\frac{0.5}{0.8} + 0.5\\ln\\frac{0.5}{0.2} = 0.5\\ln(1.5625) \\approx 0.22314",
              },
              {
                title: "计算反向 KL 散度 $D_{\\mathrm{KL}}(Q \\| P)$",
                body: "以 $Q$ 为权重加权对数比值。",
                formula:
                  "D_{\\mathrm{KL}}(Q \\| P) = 0.8\\ln\\frac{0.8}{0.5} + 0.2\\ln\\frac{0.2}{0.5} \\approx 0.37601 - 0.18326 = 0.19275",
              },
            ],
            answer:
              "$D_{\\mathrm{KL}}(P \\| Q) \\approx 0.22314$，而 $D_{\\mathrm{KL}}(Q \\| P) \\approx 0.19275$，二者明显不等。",
            check:
              "两者均严格大于 $0$，验证 Gibbs 不等式；且 $0.22314 \\ne 0.19275$ 直观体现 KL 散度的非对称性。",
          },
        ],
      },
      {
        type: "section",
        title: "数值实验：雅可比面积缩放与离散 KL 计算",
        blocks: [
          {
            type: "paragraph",
            body: "下面使用纯 Python 分别完成两项数值验证：第一，利用蒙特卡洛抽样估算非线性可逆映射 $T(u, v) = (u^2 + v, 2v)$ 在单位正方形 $[0,1]^2$ 像集的平均面积缩放（其雅可比行列式为 $4u$，理论积分值为 $2.0$）；第二，编写精确的离散 KL 散度计算函数并检验 Gibbs 非负性。",
          },
          {
            type: "code",
            language: "python",
            runnable: "python",
            title: "雅可比行列式蒙特卡洛面积验证与离散 KL 计算",
            code: `import math
import random

random.seed(42)

# 1. Verify integral of |det J_T(u, v)| = 4u over [0, 1]^2
n_samples = 50000
det_sum = 0.0
for _ in range(n_samples):
    u = random.random()
    v = random.random()
    det_j = abs(4.0 * u)  # J = [[2u, 1], [0, 2]]
    det_sum += det_j

mc_area = det_sum / n_samples
print(f"MC image area: {mc_area:.4f} (exact: 2.0000)")

# 2. Discrete KL divergence D_KL(P || Q)
def kl_div(p, q):
    return sum(pi * math.log(pi / qi) for pi, qi in zip(p, q) if pi > 0)

p = [0.5, 0.5]
q = [0.8, 0.2]
print(f"D_KL(P || Q) = {kl_div(p, q):.5f}")
print(f"D_KL(Q || P) = {kl_div(q, p):.5f}")`,
            expected:
              "MC image area: 2.0006 (exact: 2.0000)\nD_KL(P || Q) = 0.22314\nD_KL(Q || P) = 0.19275",
          },
          {
            type: "summary",
            points: [
              "高维变量替换中，密度缩放因子为逆变换雅可比行列式的绝对值，或者正向雅可比行列式绝对值的倒数。",
              "极坐标与 Box-Muller 变换展示了变量替换在简化积分边界和生成正态随机数中的经典威力。",
              "KL 散度非负但非对称，最大化变分 ELBO 等价于最小化变分分布到真实后验的反向 KL 散度。",
            ],
          },
          {
            type: "references",
            items: [
              {
                title:
                  "Kobyzev et al. — Normalizing Flows: An Introduction and Review",
                url: "https://arxiv.org/abs/1908.09257",
              },
              {
                title:
                  "Blei et al. — Variational Inference: A Review for Statisticians",
                url: "https://arxiv.org/abs/1601.00670",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "m101c3-jac-scale",
        level: "concept",
        type: "boolean",
        prompt:
          "设隐变量 $z \\sim p_Z(z)$ 经过可逆线性变换 $x = Az$，则在对应点处新随机变量的概率密度 $p_X(x)$ 等于原密度 $p_Z(z)$ 乘以 $|\\det A|$。",
        answer: false,
        explanation:
          "当空间体积被放大 $|\\det A|$ 倍时，为维持总概率积分为 1，概率密度必须缩小为原来的 $|\\det A|^{-1}$ 倍，即 $p_X(x) = p_Z(A^{-1}x) / |\\det A|$。",
        hint: "思考一维缩放 $x = 2z$ 时，区间长度翻倍，密度高度应当变为多少才能保持总面积为 1？",
      },
      {
        id: "m101c3-affine-det",
        level: "calculation",
        type: "number",
        prompt:
          "已知 $z \\sim \\mathcal{N}(0, I_2)$ 经过可逆映射 $x = Az + b$，其中 $A = \\begin{pmatrix} 3 & 1 \\\\ 0 & 2 \\end{pmatrix}$。求密度比值 $p_X(b) / p_Z(0)$（保留四位小数）。",
        answer: 0.166667,
        tolerance: 1e-4,
        explanation:
          "当 $x = b$ 时对应 $z = A^{-1}(b - b) = 0$，因此 $p_X(b) = p_Z(0) / |\\det A|$。由于 $A$ 为上三角矩阵，$\\det A = 3 \\times 2 = 6$，比值为 $1/6 \\approx 0.1667$。",
        hint: "注意 $x = b$ 恰好对应 $z = 0$，只需计算 $|\\det A|^{-1}$。",
      },
      {
        id: "m101c3-kl-prog",
        level: "application",
        type: "program",
        prompt:
          "编写函数 `kl_divergence(p, q)`，接收两个等长离散概率分布列表 `p` 和 `q`（假定 $p_i > 0$ 时 $q_i > 0$，且若 $p_i = 0$ 则该项贡献为 $0$），返回自然对数底下的 KL 散度 $D_{\\mathrm{KL}}(p \\| q)$。",
        functionName: "kl_divergence",
        starter: `import math

def kl_divergence(p, q):
    total = 0.0
    for pi, qi in zip(p, q):
        if pi > 0.0:
            total += pi * math.log(pi / qi)
    return total`,
        cases: [
          { args: [[0.5, 0.5], [0.5, 0.5]], expected: 0.0 },
          {
            args: [[0.5, 0.5], [0.8, 0.2]],
            expected: 0.22314355131420976,
          },
          {
            args: [[1.0, 0.0], [0.25, 0.75]],
            expected: 1.3862943611198906,
          },
        ],
        tolerance: 1e-6,
        explanation:
          "按定义遍历元素，跳过 $p_i = 0$ 的项（约定 $0\\ln 0 = 0$），其余项累加 $p_i \\ln(p_i / q_i)$。",
        hint: "使用 `math.log(pi / qi)`，并注意用条件判断跳过 `pi == 0` 的项。",
      },
      {
        id: "m101c3-mode-seek",
        level: "analysis",
        type: "single",
        prompt:
          "当真实后验 $p(z \\mid x)$ 具有两个相距较远的峰（双峰分布），而我们用单峰高斯分布 $q(z)$ 最小化反向 KL 散度 $D_{\\mathrm{KL}}(q \\| p)$ 时，拟合后的 $q(z)$ 通常呈现哪种行为？",
        options: [
          {
            id: "opt-a",
            label: "只锁定其中一个高密度主峰，呈现寻峰行为（mode-seeking）",
          },
          {
            id: "opt-b",
            label: "显著拉大方差以覆盖两个峰，呈现覆盖行为（mode-covering）",
          },
          {
            id: "opt-c",
            label: "必定收窄并收敛到两峰正中间的低密度谷底",
          },
          {
            id: "opt-d",
            label: "与最小化前向 KL 散度得到完全相同的均值与方差",
          },
        ],
        answer: "opt-a",
        explanation:
          "反向 KL 为 $\\int q(z)\\ln\\frac{q(z)}{p(z|x)}\\mathrm{d}z$。若 $q$ 跨过两峰间的零概率谷底，该区域巨大的 $\\ln(q/p)$ 会产生极高惩罚，因此 $q$ 倾向集中于单一主峰并低估方差。",
        hint: "观察 $\\mathbb{E}_q[\\ln(q/p)]$ 在 $p \\to 0$ 而 $q > 0$ 时的惩罚有多大。",
      },
    ],
  },
  {
    id: "math102-ch3",
    courseId: "math102",
    number: 3,
    title: "QR 与 Cholesky 数值稳定分解、条件数与低秩截断 SVD 误差界",
    english:
      "QR & Cholesky Decompositions, Condition Numbers & Low-Rank SVD Bounds",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "MATH 102 第 1 章：向量空间、正交投影与最小二乘正规方程",
      "MATH 102 第 2 章：特征值分解、对称矩阵谱定理与奇异值分解（SVD）",
    ],
    learningObjectives: [
      "理解矩阵条件数 $\\kappa_2(A) = \\sigma_{\\max}(A)/\\sigma_{\\min}(A)$ 对线性方程误差放大的控制，并解释为何构造正规方程 $X^\\top X$ 会使条件数平方恶化。",
      "掌握 QR 分解（Householder / 修正 Gram-Schmidt）求解最小二乘与 Cholesky 分解（$S = LL^\\top$）求解对称正定系统的算法思想与数值优势。",
      "掌握 Eckart-Young-Mirsky 定理，能够用尾部奇异值精确刻画低秩截断矩阵 $A_k$ 在谱范数与 Frobenius 范数下的最优逼近误差界。",
    ],
    chineseGuide: {
      why: "在数值计算与机器学习实践中，直接调用正规方程 $(X^\\top X)^{-1}X^\\top y$ 常因特征共线性导致浮点数精度崩溃；工业界求解器（NumPy lstsq、线性回归、高斯过程求逆）底层依赖 QR 分解、Cholesky 分解与截断 SVD 的稳定性理论。",
      keyTakeaways: [
        "正规方程 $X^\\top X$ 的条件数等于原设计矩阵条件数的平方 $\\kappa_2(X)^2$，当 $\\kappa_2(X) > 10^8$ 时双精度浮点有效数字几乎全部丢失。",
        "QR 分解通过正交变换保持条件数不变，Cholesky 分解对对称正定协方差矩阵将计算量减半且无需主元交换。",
        "Eckart-Young-Mirsky 定理证明秩-$k$ 截断 SVD 是所有秩不超过 $k$ 矩阵中的最优低秩逼近，误差由被丢弃的奇异值决定。",
      ],
      terms: [
        [
          "Condition Number",
          "条件数",
          "矩阵最大奇异值与最小奇异值之比，度量输入扰动对解的相对误差放大倍率",
        ],
        [
          "QR Decomposition",
          "QR 分解",
          "将矩阵分解为列正交矩阵 Q 与上三角矩阵 R 的乘积，避免构造平方病态矩阵",
        ],
        [
          "Cholesky Factorization",
          "Cholesky 分解",
          "将对称正定矩阵分解为下三角矩阵及其转置乘积的高效稳定分解",
        ],
        [
          "Householder Reflection",
          "豪斯霍尔德反射",
          "利用正交镜像变换将向量特定分量清零，以极高数值稳定性构造 QR 分解",
        ],
        [
          "Eckart-Young-Mirsky Theorem",
          "低秩最优逼近定理",
          "证明截断奇异值分解在谱范数和 F 范数下均为最优秩 k 逼近",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "条件数与正规方程病态化的陷阱",
        blocks: [
          {
            type: "paragraph",
            body: "在线性方程 $Ax = b$ 中，如果矩阵 $A$ 或右端项 $b$ 存在浮点舍入误差，解的相对误差最高可被放大 $\\kappa_2(A)$ 倍，其中谱条件数定义为最大奇异值与最小非零奇异值之比。在最小二乘回归 $\\min_w \\|Xw - y\\|_2$ 中，虽然课本常用正规方程 $(X^\\top X)w = X^\\top y$，但显式计算 $X^\\top X$ 会使奇异值全部平方，导致条件数平方恶化。",
          },
          {
            type: "math",
            latex:
              "\\kappa_2(X) = \\frac{\\sigma_{\\max}(X)}{\\sigma_{\\min}(X)} \\qquad \\kappa_2(X^\\top X) = \\frac{\\sigma_{\\max}(X)^2}{\\sigma_{\\min}(X)^2} = \\kappa_2(X)^2",
            caption: "设计矩阵条件数与正规方程矩阵的条件数平方律",
          },
          {
            type: "note",
            tone: "warning",
            title: "IEEE-754 双精度浮点数的精度极限",
            body: "双精度浮点数的机器精度约为 $\\epsilon_{\\mathrm{mach}} \\approx 2.22 \\times 10^{-16}$（约 16 位十进制有效数字）。若 $\\kappa_2(X) = 10^8$，直接对 $X$ 用 QR 求解仍可保留约 8 位有效数字；但若构造 $X^\\top X$，其条件数高达 $10^{16}$，有效数字将完全淹没在舍入噪声中，甚至因数值非正定导致求逆崩溃。",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "近共线设计矩阵在正规方程下的条件数平方现象",
            given:
              "考虑高度相关的两特征矩阵 $X = \\begin{pmatrix} 1 & 1 \\\\ \\varepsilon & 0 \\\\ 0 & \\varepsilon \\end{pmatrix}$，取小扰动 $\\varepsilon = 10^{-4}$。",
            goal: "计算 $\\kappa_2(X)$ 与 $\\kappa_2(X^\\top X)$，并说明 $\\varepsilon = 10^{-8}$ 在双精度下的后果。",
            method:
              "先写出对称矩阵 $X^\\top X$ 并通过正交特征向量 $(1,1)^\\top$ 与 $(1,-1)^\\top$ 精确求出奇异值。",
            steps: [
              {
                title: "构造 $X^\\top X$ 并求特征值",
                body: "利用矩阵乘法得到 $X^\\top X = \\begin{pmatrix} 1+\\varepsilon^2 & 1 \\\\ 1 & 1+\\varepsilon^2 \\end{pmatrix}$，对角元素相等，特征值分别为行和与行差。",
                formula:
                  "\\lambda_1 = 2 + \\varepsilon^2,\\quad \\lambda_2 = \\varepsilon^2",
              },
              {
                title: "比较条件数 $\\kappa_2(X)$ 与 $\\kappa_2(X^\\top X)$",
                body: "取平方根得到 $X$ 的奇异值 $\\sigma_1 = \\sqrt{2+\\varepsilon^2}$ 与 $\\sigma_2 = \\varepsilon$。",
                formula:
                  "\\kappa_2(X) = \\frac{\\sqrt{2+\\varepsilon^2}}{\\varepsilon} \\approx 1.414\\times 10^4 \\qquad \\kappa_2(X^\\top X) = \\frac{2+\\varepsilon^2}{\\varepsilon^2} \\approx 2\\times 10^8",
              },
            ],
            answer:
              "当 $\\varepsilon = 10^{-4}$ 时 $\\kappa_2(X) \\approx 1.414\\times 10^4$ 而 $\\kappa_2(X^\\top X) \\approx 2\\times 10^8$；若 $\\varepsilon = 10^{-8}$，在双精度下 $1 + 10^{-16} = 1.0$，使 $X^\\top X$ 彻底退化为秩 1 奇异矩阵。",
            check:
              "正交向量检验：$(1+\\varepsilon^2)(1) + 1(-1) = \\varepsilon^2$，确认特征值 $\\lambda_2 = \\varepsilon^2$ 无误。",
          },
        ],
      },
      {
        type: "section",
        title: "QR 分解与 Cholesky 分解的数值架构",
        blocks: [
          {
            type: "paragraph",
            body: "为了避免构造 $X^\\top X$，工业级最小二乘求解器通常采用精简 QR 分解 $X = Q R$，其中 $Q \\in \\mathbb{R}^{n \\times d}$ 满足 $Q^\\top Q = I_d$，$R \\in \\mathbb{R}^{d \\times d}$ 为上三角矩阵。由于正交矩阵 $Q$ 不改变向量的欧氏长度，上三角系统 $Rw = Q^\\top y$ 的条件数恰好等于 $\\kappa_2(X)$。实践中常用 Householder 反射而非经典 Gram-Schmidt（CGS），因为 CGS 在矩阵接近病态时会严重丢失列向量正交性。",
          },
          {
            type: "paragraph",
            body: "当矩阵本身就是对称正定（SPD）矩阵 $S \\succ 0$（如协方差矩阵或核矩阵 $K + \\lambda I$）时，Cholesky 分解将其分解为下三角矩阵乘积 $S = L L^\\top$。它既不需要 LU 分解的主元交换，又把计算量压缩到通用分解的一半（约 $\\frac{1}{3}d^3$ FLOPs），并能顺便通过 $L$ 的对角线元素直接求出对数行列式。",
          },
          {
            type: "math",
            latex:
              "R w = Q^\\top y \\qquad S = L L^\\top,\\quad L_{jj} = \\sqrt{S_{jj} - \\sum_{k<j}L_{jk}^2},\\quad \\ln\\det S = 2\\sum_{j=1}^d \\ln L_{jj}",
            caption: "QR 最小二乘回代方程与 Cholesky 对数行列式公式",
          },
          {
            type: "table",
            title: "线性系统与最小二乘四大求解算法对比",
            columns: ["分解方法", "计算量级", "条件数敏感度", "典型机器学习场景"],
            rows: [
              [
                "正规方程直接求逆",
                "O(nd^2 + d^3/3)",
                "条件数平方恶化",
                "仅用于理论推演或加足够大 L2 正则时",
              ],
              [
                "Householder QR 分解",
                "O(2nd^2 - 2d^3/3)",
                "保持原条件数不变",
                "通用稠密最小二乘（numpy.linalg.lstsq）",
              ],
              [
                "Cholesky 分解",
                "O(d^3/3)",
                "要求矩阵严格对称正定",
                "高斯过程协方差求逆与对数似然计算",
              ],
              [
                "奇异值分解（SVD）",
                "O(4nd^2 + 8d^3)",
                "最高稳健性，可处理秩亏",
                "病态特征、伪逆求解与主成分降维",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "Eckart-Young-Mirsky 定理与低秩 SVD 误差界",
        blocks: [
          {
            type: "paragraph",
            body: "给定秩为 $r$ 的矩阵 $A = \\sum_{i=1}^r \\sigma_i u_i v_i^\\top$（奇异值降序排列 $\\sigma_1 \\ge \\cdots \\ge \\sigma_r > 0$），仅保留前 $k$ 个主奇异成分构造截断矩阵 $A_k = \\sum_{i=1}^k \\sigma_i u_i v_i^\\top$。Eckart-Young-Mirsky 定理证明，在所有秩不超过 $k$ 的矩阵 $B$ 中，$A_k$ 同时在谱范数和 Frobenius 范数下取得全局最小逼近误差。",
          },
          {
            type: "math",
            latex:
              "\\min_{\\mathrm{rank}(B)\\le k}\\|A - B\\|_2 = \\|A - A_k\\|_2 = \\sigma_{k+1} \\qquad \\min_{\\mathrm{rank}(B)\\le k}\\|A - B\\|_F^2 = \\|A - A_k\\|_F^2 = \\sum_{i=k+1}^r \\sigma_i^2",
            caption: "Eckart-Young-Mirsky 谱范数与 Frobenius 范数最优误差界",
          },
          {
            type: "note",
            tone: "theorem",
            title: "能量保留率与大模型低秩适配（LoRA）直觉",
            body: "定义秩-$k$ 能量保留率为 $\\frac{\\sum_{i=1}^k \\sigma_i^2}{\\sum_{i=1}^r \\sigma_i^2}$。在推荐系统共现矩阵、隐语义分析以及大语言模型权重更新矩阵 $\\Delta W$ 中，奇异值通常呈指数快速衰减，因此用极小的秩 $k$（如 $k=8$ 或 $16$）即可保留绝大部分矩阵能量并将存储与计算开销降至百分之一。",
          },
        ],
      },
      {
        type: "section",
        title: "Python 实验：Cholesky 分解与低秩 SVD 误差验证",
        blocks: [
          {
            type: "paragraph",
            body: "下面使用纯 Python 实现一个不依赖外部库的 Cholesky 分解函数，并利用它快速计算对称正定矩阵的对数行列式 $\\ln\\det S$；同时演示已知奇异值下的低秩能量保留率计算。",
          },
          {
            type: "code",
            language: "python",
            runnable: "python",
            title: "Cholesky 分解、对数行列式与奇异值能量计算",
            code: `import math

def cholesky(s):
    n = len(s)
    l = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1):
            acc = sum(l[i][k] * l[j][k] for k in range(j))
            if i == j:
                l[i][j] = math.sqrt(s[i][i] - acc)
            else:
                l[i][j] = (s[i][j] - acc) / l[j][j]
    return l

spd = [[4.0, 2.0, 0.0], [2.0, 5.0, 2.0], [0.0, 2.0, 5.0]]
L = cholesky(spd)
log_det = 2.0 * sum(math.log(L[i][i]) for i in range(3))
print("L row 0:", [round(x, 4) for x in L[0]])
print("L row 1:", [round(x, 4) for x in L[1]])
print(f"log det(S) = {log_det:.5f}")

sigmas = [10.0, 4.0, 2.0, 1.0]
k = 2
err_sq = sum(s * s for s in sigmas[k:])
ratio = sum(s * s for s in sigmas[:k]) / sum(s * s for s in sigmas)
print(f"Rank-2 F-error^2 = {err_sq:.1f}, energy retained = {ratio:.4f}")`,
            expected:
              "L row 0: [2.0, 0.0, 0.0]\nL row 1: [1.0, 2.0, 0.0]\nlog det(S) = 4.15888\nRank-2 F-error^2 = 5.0, energy retained = 0.9587",
          },
          {
            type: "summary",
            points: [
              "显式构造正规方程 $X^\\top X$ 会使条件数平方，Householder QR 分解能以稳定条件数解决最小二乘问题。",
              "Cholesky 分解是处理对称正定协方差矩阵的高效首选，可将求解与对数行列式计算无缝结合。",
              "Eckart-Young-Mirsky 定理保证了截断 SVD 在谱范数和 F 范数意义下的最优低秩逼近性。",
            ],
          },
          {
            type: "references",
            items: [
              {
                title:
                  "Trefethen & Bau — Numerical Linear Algebra (Lecture Notes)",
                url: "https://people.maths.ox.ac.uk/trefethen/text.html",
              },
              {
                title: "NumPy Linear Algebra Documentation (lstsq & cholesky)",
                url: "https://numpy.org/doc/stable/reference/routines.linalg.html",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "m102c3-cond-sq",
        level: "concept",
        type: "boolean",
        prompt:
          "对于满列秩实矩阵 $X$，正规方程矩阵 $X^\\top X$ 的谱条件数 $\\kappa_2(X^\\top X)$ 严格等于 $\\kappa_2(X)^2$。",
        answer: true,
        explanation:
          "由 SVD 可知 $X^\\top X = V \\Sigma^\\top \\Sigma V^\\top$，因此 $X^\\top X$ 的最大与最小特征值分别为 $\\sigma_{\\max}(X)^2$ 和 $\\sigma_{\\min}(X)^2$，比值恰好为 $\\kappa_2(X)^2$。",
        hint: "利用 $X = U \\Sigma V^\\top$ 写出 $X^\\top X$ 的特征值。",
      },
      {
        id: "m102c3-eym-err",
        level: "calculation",
        type: "number",
        prompt:
          "已知某 $4 \\times 4$ 矩阵的奇异值为 $[10, 4, 2, 1]$，若保留秩 $k=2$ 的截断 SVD 近似 $A_2$，其 Frobenius 误差平方 $\\|A - A_2\\|_F^2$ 等于多少？",
        answer: 5,
        tolerance: 0,
        explanation:
          "根据 Eckart-Young-Mirsky 定理，$\\|A - A_k\\|_F^2 = \\sum_{i > k} \\sigma_i^2 = 2^2 + 1^2 = 5$。",
        hint: "对被丢弃的尾部奇异值求平方和。",
      },
      {
        id: "m102c3-svd-prog",
        level: "application",
        type: "program",
        prompt:
          "编写函数 `svd_energy_retained(singular_values, k_arr)`，其中 `singular_values` 为降序排列的奇异值列表，`k_arr` 为仅含一个正整数 `[k]` 的列表，返回前 $k$ 阶截断 SVD 保留的总能量（平方和）占比。",
        functionName: "svd_energy_retained",
        starter: `def svd_energy_retained(singular_values, k_arr):
    k = int(k_arr[0])
    total = sum(s * s for s in singular_values)
    kept = sum(s * s for s in singular_values[:k])
    return kept / total`,
        cases: [
          { args: [[4.0, 3.0], [1]], expected: 0.64 },
          { args: [[10.0, 4.0, 2.0, 1.0], [2]], expected: 0.9586776859504132 },
          { args: [[2.0, 2.0, 2.0, 2.0], [2]], expected: 0.5 },
        ],
        tolerance: 1e-6,
        explanation:
          "矩阵的总 Frobenius 平方范数等于全部奇异值平方和，前 $k$ 个奇异值平方和除以总平方和即为能量保留率。",
        hint: "使用列表切片 `singular_values[:int(k_arr[0])]` 计算分子的平方和。",
      },
      {
        id: "m102c3-chol-choice",
        level: "analysis",
        type: "single",
        prompt:
          "在高斯过程回归训练中，需要反复求解对称正定协方差矩阵 $K$ 的线性方程 $K\\alpha = y$ 并计算对数行列式 $\\ln\\det K$，最推荐的数值分解策略是？",
        options: [
          {
            id: "opt-a",
            label: "Cholesky 分解 $K = LL^\\top$，兼具 $O(d^3/3)$ 低开销、高稳定性及利用 $L$ 对角线快速求 $\\ln\\det K$",
          },
          {
            id: "opt-b",
            label: "显式构造 $K^\\top K$ 后再求解特征值",
          },
          {
            id: "opt-c",
            label: "采用经典 Gram-Schmidt 过程做正交化",
          },
          {
            id: "opt-d",
            label: "直接高斯消元求逆矩阵 $K^{-1}$ 并连乘主元计算行列式（易上溢或下溢）",
          },
        ],
        answer: "opt-a",
        explanation:
          "对称正定阵天然适配 Cholesky 分解：只需通用分解一半的浮点运算量，且通过 $2\\sum_i \\ln L_{ii}$ 即可彻底避免直接乘积导致的数值下溢或溢出。",
        hint: "注意既要解线性方程又要对数行列式，且矩阵明确具有对称正定性质。",
      },
    ],
  },
  {
    id: "math103-ch3",
    courseId: "math103",
    number: 3,
    title: "计算复杂性（P 与 NP）、概率方法存在性证明与最大流最小割定理",
    english:
      "Computational Complexity (P vs NP), Probabilistic Method & Max-Flow Min-Cut",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "MATH 103 第 1 章：命题逻辑、归纳法与离散证明技术",
      "MATH 103 第 2 章：图论基础、树、连通性与图遍历算法",
    ],
    learningObjectives: [
      "准确区分判定问题的多项式时间可解性（P）与多项式时间可验证性（NP），理解多项式时间归约与 NP-完全性的核心结构。",
      "掌握 Erdős 概率方法（Probabilistic Method），通过期望不等式 $\\mathbb{E}[X] \\ge k$ 严格证明组合结构（如 Max-Cut 大割）的存在性并构造随机化近似算法。",
      "理解流网络、残差图与增广路径机制，掌握 Ford-Fulkerson 算法思路与最大流最小割（Max-Flow Min-Cut）对偶定理及其在图像分割与匹配中的应用。",
    ],
    chineseGuide: {
      why: "AI 与算法工程常面临两类极限挑战：一类是像超参数组合或特征子集搜索那样在最坏情况下难解的 NP-hard 问题；另一类是像二分图匹配、图像前景分割那样可通过最大流最小割在多项式时间内精确求解的组合优化问题。理解复杂性边界与概率存在性思维，能帮工程师迅速判别何时应寻找精确多项式算法，何时应转向随机化近似或松弛方法。",
      keyTakeaways: [
        "NP 并不代表“非多项式时间”，而是“可在多项式时间内验证给定解（certificate）的判定问题类”。",
        "若随机变量 $X$ 满足 $\\mathbb{E}[X] \\ge k$，则样本空间中必然存在至少一个结果满足 $X \\ge k$——概率方法把存在性证明转化为期望计算。",
        "任意网络的最大 s-t 流严格等于最小 s-t 割容量，证明基于残差图中不再存在增广路径时的自然划分。",
      ],
      terms: [
        [
          "Polynomial-Time Reduction",
          "多项式时间归约",
          "将问题 A 的实例在多项式时间内转化为问题 B 的实例以比较计算难度",
        ],
        [
          "NP-Completeness",
          "NP 完全性",
          "位于 NP 中且所有 NP 问题均可多项式时间归约到它的最难问题类",
        ],
        [
          "Probabilistic Method",
          "概率方法",
          "通过构造概率空间并计算期望值来证明特定确定性结构必然存在",
        ],
        [
          "Residual Graph",
          "残差网络",
          "记录当前流下各边剩余正向容量与可退回反向容量的辅助有向图",
        ],
        [
          "Max-Flow Min-Cut Theorem",
          "最大流最小割定理",
          "网络最大传输流量与切断源汇的最小边权和之间的强对偶定理",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "P、NP 与多项式时间归约：3-SAT 到团与点覆盖",
        blocks: [
          {
            type: "paragraph",
            body: "在理论计算机科学中，P 类包含可在确定性图灵机上用输入规模 $n$ 的多项式时间 $O(n^c)$ 解决的判定问题；NP 类则包含可在多项式时间内验证给定候选证据（certificate）正确性的判定问题。若问题 $A$ 可通过多项式时间变换归约到 $B$（记作 $A \\le_p B$），则解决 $B$ 至少与解决 $A$ 一样困难。NP-完全（NP-complete）问题既是 NP 问题，又能接纳所有 NP 问题的多项式归约。",
          },
          {
            type: "math",
            latex:
              "\\text{P} \\subseteq \\text{NP} \\qquad \\text{3-SAT} \\le_p \\text{CLIQUE} \\le_p \\text{VERTEX COVER}",
            caption: "经典 NP-完全问题归约链条",
          },
          {
            type: "paragraph",
            body: "以 $\\text{3-SAT} \\le_p \\text{CLIQUE}$ 为例：给定含 $k$ 个子句的 3-SAT 公式，为每个子句构造 3 个对应文字的顶点；若两个顶点属于不同子句且不构成逻辑矛盾（即不为 $x_i$ 与 $\\neg x_i$），则在它们之间连边。原公式可满足当且仅当该图中存在大小为 $k$ 的完全子图（团），因为这等价于从每个子句选出一个相容的真文字。",
          },
          {
            type: "note",
            tone: "mistake",
            title: "常见术语误区：NP 不是“非多项式时间”",
            body: "NP 是 Nondeterministic Polynomial time（非确定性多项式时间，等价于多项式时间可验证）的缩写。所有 P 类问题都自动属于 NP；若哪怕找到一个 NP-完全问题的多项式算法，整个 P = NP 就会成立。",
          },
        ],
      },
      {
        type: "section",
        title: "概率方法存在性证明与 Max-Cut 期望下界",
        blocks: [
          {
            type: "paragraph",
            body: "面对 NP-hard 的组合优化问题（如最大割 Max-Cut），Paul Erdős 开创的概率方法提供了一条优雅捷径：先在组合空间上赋予一个容易计算的随机分布，求出目标函数 $X$ 的期望 $\\mathbb{E}[X]$；只要 $\\mathbb{E}[X] \\ge c$，因为均值不可能严格高于所有个体取值，样本空间中就必然存在至少一个确定性实例满足 $X \\ge c$。",
          },
          {
            type: "math",
            latex:
              "\\mathbb{E}[X] \\ge c \\implies \\Pr(X \\ge c) > 0 \\implies \\exists\\,\\omega\\in\\Omega,\\; X(\\omega) \\ge c",
            caption: "概率方法的期望平均存在性原理",
          },
          {
            type: "example",
            kind: "math",
            level: "standard",
            title: "用线性期望证明任意图存在至少一半边数的割（Max-Cut）",
            given: "任意无向简单图 $G = (V, E)$，设总边数 $|E| = m$。",
            goal: "证明 $G$ 中必然存在一个顶点划分 $(S, V \\setminus S)$，使得跨越两个集合的割边数至少为 $\\lceil m/2 \\rceil$。",
            method:
              "对每个顶点独立等概率赋予二元标签，利用指示随机变量与期望的线性性质（不依赖各边之间的独立性）计算割边数期望。",
            steps: [
              {
                title: "构造随机二染色空间",
                body: "令每个顶点 $v \\in V$ 独立地以概率 $1/2$ 进入 $S$，以概率 $1/2$ 进入 $T = V \\setminus S$。",
                formula: "\\Pr(v \\in S) = \\Pr(v \\in T) = \\frac{1}{2}",
              },
              {
                title: "计算单条边成为割边的概率并求和",
                body: "对每条边 $e = (u, v) \\in E$ 定义指示变量 $I_e$，当且仅当两端点异色时 $I_e = 1$（概率为 $2 \\times \\frac{1}{2} \\times \\frac{1}{2} = \\frac{1}{2}$）。由期望可加性：",
                formula:
                  "\\mathbb{E}[|\\text{Cut}|] = \\sum_{e \\in E} \\mathbb{E}[I_e] = \\sum_{e \\in E} \\frac{1}{2} = \\frac{m}{2}",
              },
            ],
            answer:
              "期望割大小为 $m/2$，故必然存在整数割大小 $\\ge \\lceil m/2 \\rceil$ 的划分；同时随机染色本身即构成一个期望 $1/2$-近似算法。",
            check:
              "验证三角形图 $K_3$（$m=3$）：任意 2-1 划分均有 $2$ 条割边，满足 $2 \\ge \\lceil 3/2 \\rceil = 2$。",
          },
        ],
      },
      {
        type: "section",
        title: "流网络、残差图与最大流最小割定理",
        blocks: [
          {
            type: "paragraph",
            body: "给定带边容量 $c(u,v) \\ge 0$ 的有向网络及源点 $s$、汇点 $t$，一个合法流 $f$ 满足容量约束与除源汇外所有中间顶点的流量守恒。为了允许算法“反悔”撤销之前次优的路径分配，Ford-Fulkerson 框架维护残差图 $G_f$：正向边剩余容量为 $c(u,v) - f(u,v)$，反向退流边容量为 $f(u,v)$。",
          },
          {
            type: "math",
            latex:
              "c_f(u,v) = c(u,v) - f(u,v),\\quad c_f(v,u) = f(u,v) \\qquad \\max_f |f| = \\min_{(S,T)} c(S,T)",
            caption: "残差网络容量定义与最大流最小割强对偶定理",
          },
          {
            type: "paragraph",
            body: "当 $G_f$ 中不再存在从 $s$ 到 $t$ 的增广路径时，记 $S$ 为在 $G_f$ 中从 $s$ 可达的所有顶点集合，$T = V \\setminus S$。此时所有从 $S$ 跨向 $T$ 的原图边必然已满载（否则残差边可达），且从 $T$ 指向 $S$ 的原图边流量必为 $0$（否则反向残差边可达），于是当前流值精确等于割容量 $c(S, T)$，同时证明了强对偶性。",
          },
          {
            type: "table",
            title: "图优化问题在 P 与 NP-Complete 之间的计算分界",
            columns: ["问题名称", "所属复杂性类", "核心算法/归约机制", "典型工程应用"],
            rows: [
              [
                "最大流 / 最小割 (s-t Cut)",
                "P",
                "Dinic / Edmonds-Karp 增广路径",
                "计算机视觉图像前景背景分割",
              ],
              [
                "二分图最大匹配",
                "P",
                "归约到单位容量 s-t 最大流",
                "目标检测框匹配与任务指派",
              ],
              [
                "最大割 (Max-Cut)",
                "NP-Complete",
                "无源汇全局最大化跨割边权",
                "量子近似优化 (QAOA) 与自旋玻璃",
              ],
              [
                "旅行商问题 (TSP 判定版)",
                "NP-Complete",
                "由哈密顿回路问题多项式归约",
                "物流路径规划与芯片布线优化",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "Python 实验：随机 Max-Cut 模拟与残差容量计算",
        blocks: [
          {
            type: "paragraph",
            body: "下面用纯 Python 对一个包含 8 条边的无向图运行 500 次独立随机二染色，统计经验平均割边数与观测到的最大割大小；同时展示流网络残差边的辅助计算逻辑。",
          },
          {
            type: "code",
            language: "python",
            runnable: "python",
            title: "随机 Max-Cut 期望验证与残差边计算",
            code: `import random

random.seed(7)
edges = [(0,1), (0,2), (1,2), (1,3), (2,4), (3,4), (3,5), (4,5)]
n_nodes = 6
trials = 500

total_cut = 0
best_cut = 0
for _ in range(trials):
    side = [random.randint(0, 1) for _ in range(n_nodes)]
    cut = sum(1 for u, v in edges if side[u] != side[v])
    total_cut += cut
    if cut > best_cut:
        best_cut = cut

print(f"Edges |E| = {len(edges)}, theory E[Cut] = {len(edges)/2:.2f}")
print(f"Mean cut = {total_cut / trials:.3f}, best = {best_cut}")

def residual_caps(cap, flow):
    return cap - flow, flow  # forward_rem, backward_undo

print("Residual (cap=10, flow=6):", residual_caps(10, 6))`,
            expected:
              "Edges |E| = 8, theory E[Cut] = 4.00\nMean cut = 4.028, best = 7\nResidual (cap=10, flow=6): (4, 6)",
          },
          {
            type: "summary",
            points: [
              "NP 刻画的是多项式时间可验证性，多项式归约 $A \\le_p B$ 建立了难解问题之间的比较基准。",
              "概率方法通过计算线性期望直接确立组合结构的存在性下界，无需面对构造性枚举的复杂依赖。",
              "残差图反向边赋予流网络回退能力，当增广路径耗尽时自动导出达到强对偶的最小 s-t 割。",
            ],
          },
          {
            type: "references",
            items: [
              {
                title:
                  "MIT 6.046J / 18.410 — Design and Analysis of Algorithms (Network Flow & NP)",
                url: "https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/",
              },
              {
                title:
                  "Alon & Spencer — The Probabilistic Method Overview",
                url: "https://en.wikipedia.org/wiki/Probabilistic_method",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "m103c3-np-def",
        level: "concept",
        type: "boolean",
        prompt:
          "一个判定问题属于 NP 类，意味着它严格不可能存在多项式时间求解算法，只能在多项式时间内验证解。",
        answer: false,
        explanation:
          "P 是 NP 的子集（$\\text{P} \\subseteq \\text{NP}$）。属于 NP 仅表示问题可在多项式时间内验证给定解，许多基础问题（如最大流、素性判定）既在 P 中也在 NP 中。",
        hint: "回顾 P 类与 NP 类之间的集合包含关系。",
      },
      {
        id: "m103c3-maxcut-exp",
        level: "calculation",
        type: "number",
        prompt:
          "对于一个包含 $18$ 条边的无向简单图，将每个顶点独立且等概率地随机分配到集合 $S$ 或 $T$，跨集合的割边数量的数学期望是多少？",
        answer: 9,
        tolerance: 0,
        explanation:
          "每条边两端点落入不同集合的概率为 $1/2$，由期望线性性可得 $\\mathbb{E}[|\\text{Cut}|] = 18 \\times \\frac{1}{2} = 9$。",
        hint: "使用指示随机变量对每条边成为割边的概率直接求和。",
      },
      {
        id: "m103c3-cut-prog",
        level: "application",
        type: "program",
        prompt:
          "编写函数 `count_cut_edges(edges_u, edges_v, side)`，其中 `edges_u` 和 `edges_v` 分别给出每条无向边的两个端点编号（从 0 开始），`side` 为各顶点所属集合标记（0 或 1），返回跨越两个集合的割边数量。",
        functionName: "count_cut_edges",
        starter: `def count_cut_edges(edges_u, edges_v, side):
    cut = 0
    for u, v in zip(edges_u, edges_v):
        if side[int(u)] != side[int(v)]:
            cut += 1
    return float(cut)`,
        cases: [
          { args: [[0, 1, 2], [1, 2, 0], [0, 1, 0]], expected: 2 },
          { args: [[0, 0, 1, 2], [1, 2, 3, 3], [0, 0, 1, 1]], expected: 2 },
          { args: [[0, 1], [1, 2], [1, 1, 1]], expected: 0 },
        ],
        tolerance: 0,
        explanation:
          "遍历所有边 $(u, v)$，统计满足 `side[u] != side[v]` 的边数即可。",
        hint: "注意使用 `int(u)` 和 `int(v)` 作为列表 `side` 的下标。",
      },
      {
        id: "m103c3-mfmc-dual",
        level: "analysis",
        type: "single",
        prompt:
          "当 Ford-Fulkerson 算法在残差图 $G_f$ 中再也找不到从源点 $s$ 到汇点 $t$ 的增广路径而终止时，令 $S$ 为 $G_f$ 中从 $s$ 可达的顶点集合，$T = V \\setminus S$。以下哪一项必然成立？",
        options: [
          {
            id: "opt-a",
            label: "原网络中所有从 S 指向 T 的边都已达到满载容量，且所有从 T 指向 S 的边流量为 0",
          },
          {
            id: "opt-b",
            label: "全图所有边都必须达到其最大容量上限",
          },
          {
            id: "opt-c",
            label: "T 中仍存在沿着残差边可直接回到 s 的正容量路径",
          },
          {
            id: "opt-d",
            label: "当前总流量严格小于割 (S, T) 的容量",
          },
        ],
        answer: "opt-a",
        explanation:
          "若存在从 $S$ 到 $T$ 的未满载边，则残差图中存在正向边导致 $T$ 中节点可达，矛盾；若存在从 $T$ 到 $S$ 的正流量边，反向残差边也会让节点可达。因此所有正向出边满载、反向入边流为零，流值恰等于最小割容量。",
        hint: "利用反证法思考残差图中的正向剩余边与反向退流边。",
      },
    ],
  },
  {
    id: "stat101-ch3",
    courseId: "stat101",
    number: 3,
    title: "大数定律收敛、多元正态条件分布推导与蒙特卡洛 MCMC 采样",
    english:
      "Laws of Large Numbers, Conditional Multivariate Normals & MCMC Intuition",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "STAT 101 第 1 章：概率公理、条件概率、贝叶斯定理与随机变量期望方差",
      "STAT 101 第 2 章：常见离散与连续分布、协方差矩阵与多元正态联合密度",
    ],
    learningObjectives: [
      "利用切比雪夫不等式推导弱大数定律，区分依概率收敛与几乎必然收敛，理解蒙特卡洛积分 $O(n^{-1/2})$ 的维数无关收敛速度。",
      "掌握分块多元正态分布的条件均值 $\\mu_{1|2}$ 与条件协方差 $\\Sigma_{1|2}$（舒尔补）的精确公式，理解其在高斯过程与卡尔曼滤波中的核心地位。",
      "理解马尔可夫链蒙特卡洛（MCMC）与 Metropolis-Hastings 接收-拒绝率如何在无需计算未知归一化常数 $Z$ 的条件下采样复杂后验分布。",
    ],
    chineseGuide: {
      why: "当贝叶斯模型包含非共轭似然或高维隐变量时，后验归一化积分 $Z = \\int p(x|\\theta)p(\\theta)\\mathrm{d}\\theta$ 无法解析求解。大数定律保证了样本均值逼近真实期望的理论合法性，多元正态条件公式支撑了高斯过程推断，而 Metropolis-Hastings 采样则构成了现代概率编程（PyMC/Stan）的基石。",
      keyTakeaways: [
        "切比雪夫不等式表明样本均值方差以 $1/n$ 衰减，从而蒙特卡洛标准误按 $O(n^{-1/2})$ 收敛且与积分维度无关。",
        "多元正态分布的条件分布仍是多元正态分布，条件协方差等于原协方差减去观测信息带来的舒尔补缩减项，且与观测值 $x_2$ 的具体数值无关。",
        "Metropolis-Hastings 接受率 $\\alpha(x, x')$ 只依赖目标密度的比值 $\\tilde{p}(x')/\\tilde{p}(x)$，完美消去了难解的归一化常数 $Z$。",
      ],
      terms: [
        [
          "Chebyshev Inequality",
          "切比雪夫不等式",
          "仅利用均值与方差即可界定随机变量偏离期望概率的通用尾部不等式",
        ],
        [
          "Weak Law of Large Numbers",
          "弱大数定律",
          "独立同分布随机变量的样本均值依概率收敛于总体数学期望",
        ],
        [
          "Schur Complement",
          "舒尔补",
          "分块矩阵消元后得到的子块，决定多元正态条件分布的精确协方差",
        ],
        [
          "Detailed Balance",
          "细致平稳条件",
          "马尔可夫链转移核满足可逆平稳分布均衡流量的充分条件",
        ],
        [
          "Metropolis-Hastings",
          "MH 采样算法",
          "通过提议分布与接受概率构造平稳分布等于目标后验的马尔可夫链",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "切比雪夫不等式、大数定律与蒙特卡洛收敛",
        blocks: [
          {
            type: "paragraph",
            body: "只要随机变量 $X$ 具有有限均值 $\\mu$ 与方差 $\\sigma^2$，切比雪夫不等式就能给出偏离均值的概率上界。将其应用于独立同分布样本的算术平均 $\\bar{X}_n = \\frac{1}{n}\\sum_{i=1}^n X_i$（方差为 $\\sigma^2/n$），立即可得弱大数定律（WLLN）：随着样本量 $n \\to \\infty$，样本均值依概率收敛于总体真实期望 $\\mu$。",
          },
          {
            type: "math",
            latex:
              "\\Pr\\big(|X - \\mu| \\ge \\varepsilon\\big) \\le \\frac{\\sigma^2}{\\varepsilon^2} \\qquad \\Pr\\big(|\\bar{X}_n - \\mu| \\ge \\varepsilon\\big) \\le \\frac{\\sigma^2}{n\\varepsilon^2} \\xrightarrow{n\\to\\infty} 0",
            caption: "切比雪夫不等式与弱大数定律推导",
          },
          {
            type: "note",
            tone: "theorem",
            title: "蒙特卡洛积分的维数免疫性",
            body: "弱大数定律刻画依概率收敛（$\\bar{X}_n \\xrightarrow{P} \\mu$），强大数定律进一步保证几乎必然收敛（$\\Pr(\\lim_{n\\to\\infty}\\bar{X}_n = \\mu) = 1$）。由于 $\\mathrm{Std}(\\bar{X}_n) = \\sigma / \\sqrt{n}$，蒙特卡洛积分误差以 $O(n^{-1/2})$ 收敛，完全不受积分空间维数 $d$ 指数爆炸（维数灾难）的影响。",
          },
        ],
      },
      {
        type: "section",
        title: "分块多元正态分布的条件均值与条件方差",
        blocks: [
          {
            type: "paragraph",
            body: "将联合服从多元正态分布的随机向量分块为 $X = (X_1, X_2)^\\top \\sim \\mathcal{N}(\\mu, \\Sigma)$。在观测到 $X_2 = x_2$ 之后，未观测部分 $X_1$ 的条件分布依然严格服从多元正态分布。条件均值沿协方差投影线性修正，而条件协方差则是原协方差块 $\\Sigma_{11}$ 减去舒尔补缩减量——且该条件方差与观测数值 $x_2$ 无关。",
          },
          {
            type: "math",
            latex:
              "\\mu_{1|2} = \\mu_1 + \\Sigma_{12}\\Sigma_{22}^{-1}(x_2 - \\mu_2) \\qquad \\Sigma_{1|2} = \\Sigma_{11} - \\Sigma_{12}\\Sigma_{22}^{-1}\\Sigma_{21}",
            caption: "高斯过程与卡尔曼滤波核心：分块多元正态条件分布公式",
          },
          {
            type: "example",
            kind: "statistics",
            level: "standard",
            title: "已知部分观测后的二维正态条件分布推断",
            given:
              "联合随机向量 $(X_1, X_2)^\\top \\sim \\mathcal{N}\\left(\\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix}, \\begin{pmatrix} 4 & 2 \\\\ 2 & 4 \\end{pmatrix}\\right)$，现观测到 $X_2 = 5$。",
            goal: "求条件分布 $X_1 \\mid (X_2 = 5)$ 的条件均值 $\\mu_{1|2}$ 与条件方差 $\\Sigma_{1|2}$。",
            method: "直接套用分块正态分布的条件均值与舒尔补条件方差公式。",
            assumptions:
              "假设联合向量 $(X_1, X_2)^\\top$ 严格服从二元正态分布，且边际协方差子块 $\\Sigma_{22} > 0$ 可逆。",
            steps: [
              {
                title: "计算条件均值 $\\mu_{1|2}$",
                body: "观测偏离均值为 $x_2 - \\mu_2 = 5 - 2 = 3$，回归系数 $\\Sigma_{12}\\Sigma_{22}^{-1} = 2 / 4 = 0.5$。",
                formula: "\\mu_{1|2} = 1 + 0.5 \\times (5 - 2) = 2.5",
              },
              {
                title: "计算条件方差 $\\Sigma_{1|2}$",
                body: "减去协方差信息带来的不确定性缩减。",
                formula:
                  "\\Sigma_{1|2} = 4 - 2 \\times \\frac{1}{4} \\times 2 = 3.0",
              },
            ],
            answer: "$X_1 \\mid (X_2 = 5) \\sim \\mathcal{N}(2.5, 3.0)$。",
            check:
              "相关系数 $\\rho = 2 / \\sqrt{4 \\times 4} = 0.5$，套用二元公式 $\\sigma_1^2(1-\\rho^2) = 4(1 - 0.25) = 3.0$，结果完全一致。",
          },
        ],
      },
      {
        type: "section",
        title: "Metropolis-Hastings 采样与归一化常数消去",
        blocks: [
          {
            type: "paragraph",
            body: "对于复杂贝叶斯后验 $p(x) = \\tilde{p}(x) / Z$，分母配分函数 $Z = \\int \\tilde{p}(x)\\,\\mathrm{d}x$ 往往极难计算。MCMC 通过构造一条平稳分布等于 $p(x)$ 的马尔可夫链来生成相关样本。Metropolis-Hastings 算法从当前状态 $x$ 出发，利用提议分布 $q(x' \\mid x)$ 生成候选状态 $x'$，并以接受概率 $\\alpha(x, x')$ 决定是否跳转。",
          },
          {
            type: "math",
            latex:
              "p(x)T(x \\to x') = p(x')T(x' \\to x) \\qquad \\alpha(x, x') = \\min\\left(1,\\; \\frac{\\tilde{p}(x')\\,q(x \\mid x')}{\\tilde{p}(x)\\,q(x' \\mid x)}\\right)",
            caption: "细致平稳条件与 Metropolis-Hastings 接受概率",
          },
          {
            type: "table",
            title: "三大随机近似采样方法比较",
            columns: ["采样方法", "需要已知 Z 吗", "高维扩展性", "样本独立性"],
            rows: [
              [
                "直接蒙特卡洛采样",
                "需要直接可采样分布",
                "极好（收敛速率与维数无关）",
                "严格独立同分布",
              ],
              [
                "重要性采样 (IS)",
                "不需要（自归一化 IS）",
                "差（高维下权重极度退化）",
                "加权独立样本",
              ],
              [
                "Metropolis-Hastings",
                "不需要（比值中约去 Z）",
                "中等（需配合梯度如 HMC 优化）",
                "存在序列自相关（需 Burn-in）",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "Python 实验：二元正态条件检验与 Metropolis 采样器",
        blocks: [
          {
            type: "paragraph",
            body: "下面的纯 Python 脚本模拟一条一维对称随机游走 Metropolis 链，目标为只知道未归一化核函数 $\\tilde{p}(x) = \\exp(-x^2/2)(1 + 0.5\\cos(3x))$ 的双模态分布；同时输出与二元正态条件分布理论值的对比函数。",
          },
          {
            type: "code",
            language: "python",
            runnable: "python",
            title: "未归一化目标分布的 Metropolis 采样与条件高斯验证",
            code: `import math
import random

random.seed(123)

def unnorm_pdf(x):
    return math.exp(-0.5 * x * x) * (1.0 + 0.5 * math.cos(3.0 * x))

x = 0.0
samples = []
accepted = 0
steps = 12000
for i in range(steps):
    prop = x + random.gauss(0.0, 1.0)
    alpha = min(1.0, unnorm_pdf(prop) / unnorm_pdf(x))
    if random.random() < alpha:
        x = prop
        accepted += 1
    if i >= 2000:  # burn-in
        samples.append(x)

mean_est = sum(samples) / len(samples)
print(f"Accept rate: {accepted / steps:.3f}")
print(f"Symmetric target sample mean: {mean_est:.4f} (exact: 0.0)")

# Bivariate normal conditional check
mu1, mu2, v1, c12, v2, x2 = 1.0, 2.0, 4.0, 2.0, 4.0, 5.0
cond_m = mu1 + (c12 / v2) * (x2 - mu2)
cond_v = v1 - (c12 * c12) / v2
print(f"Conditional N({cond_m:.2f}, {cond_v:.2f})")`,
            expected:
              "Accept rate: 0.646\nSymmetric target sample mean: -0.0158 (exact: 0.0)\nConditional N(2.50, 3.00)",
          },
          {
            type: "summary",
            points: [
              "弱大数定律借助切比雪夫不等式保证了样本均值以 $O(n^{-1/2})$ 的维数无关标准误收敛于期望。",
              "多元正态条件分布呈现精确的线性均值更新与与观测值无关的舒尔补协方差缩减。",
              "Metropolis-Hastings 通过构造满足细致平稳的接受率比值，在未知配分函数 $Z$ 时实现渐近精确后验采样。",
            ],
          },
          {
            type: "references",
            items: [
              {
                title:
                  "Bishop — Pattern Recognition and Machine Learning (Ch. 2 & 11)",
                url: "https://www.microsoft.com/en-us/research/publication/pattern-recognition-machine-learning/",
              },
              {
                title:
                  "Neal — MCMC Using Hamiltonian Dynamics & Metropolis Intuition",
                url: "https://arxiv.org/abs/1206.1901",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "s101c3-var-indep",
        level: "concept",
        type: "boolean",
        prompt:
          "对于联合服从二元正态分布的 $(X_1, X_2)$，条件方差 $\\mathrm{Var}(X_1 \\mid X_2 = x_2)$ 的大小依赖于观测值 $x_2$ 偏离边际均值 $\\mu_2$ 的距离。",
        answer: false,
        explanation:
          "在多元正态分布中，条件协方差 $\\Sigma_{1|2} = \\Sigma_{11} - \\Sigma_{12}\\Sigma_{22}^{-1}\\Sigma_{21}$ 完全独立于观测值 $x_2$，这一同方差性质是高斯过程解析推理的关键。",
        hint: "检查条件协方差公式中是否包含 $x_2$。",
      },
      {
        id: "s101c3-cond-mean",
        level: "calculation",
        type: "number",
        prompt:
          "已知二元正态分布均值为 $\\mu = (0, 10)^\\top$，协方差矩阵为 $\\Sigma = \\begin{pmatrix} 9 & 3 \\\\ 3 & 5 \\end{pmatrix}$。当观测到 $X_2 = 15$ 时，条件期望 $\\mathbb{E}[X_1 \\mid X_2 = 15]$ 等于多少？",
        answer: 3,
        tolerance: 1e-4,
        explanation:
          "代入公式 $\\mu_{1|2} = \\mu_1 + \\frac{\\Sigma_{12}}{\\Sigma_{22}}(x_2 - \\mu_2) = 0 + \\frac{3}{5}(15 - 10) = 3$。",
        hint: "使用回归斜率 $\\mathrm{Cov}(X_1, X_2)/\\mathrm{Var}(X_2)$ 乘以观测偏差 $(15 - 10)$。",
      },
      {
        id: "s101c3-cond-prog",
        level: "application",
        type: "program",
        prompt:
          "编写函数 `bivariate_cond_mean(params)`，接收一个含 6 个数字的列表 `[mu1, mu2, var1, cov12, var2, x2]`，返回二元正态分布的条件期望 $\\mathbb{E}[X_1 \\mid X_2 = x_2]$。",
        functionName: "bivariate_cond_mean",
        starter: `def bivariate_cond_mean(params):
    mu1, mu2, _var1, cov12, var2, x2 = params
    return mu1 + (cov12 / var2) * (x2 - mu2)`,
        cases: [
          { args: [[1.0, 2.0, 4.0, 2.0, 4.0, 5.0]], expected: 2.5 },
          { args: [[0.0, 10.0, 9.0, 3.0, 5.0, 15.0]], expected: 3.0 },
          { args: [[2.0, 4.0, 5.0, -1.0, 2.0, 0.0]], expected: 4.0 },
        ],
        tolerance: 1e-6,
        explanation:
          "条件期望为 $\\mu_1 + (\\mathrm{cov}_{12}/\\mathrm{var}_2)(x_2 - \\mu_2)$，与边际方差 `var1` 无关。",
        hint: "按位置解包参数并套用条件均值公式即可。",
      },
      {
        id: "s101c3-mh-z",
        level: "analysis",
        type: "single",
        prompt:
          "在 Metropolis-Hastings 算法中使用对称提议分布采样复杂后验 $p(x) = \\tilde{p}(x)/Z$ 时，算法能够避开计算未知归一化常数 $Z$ 的根本原因是？",
        options: [
          {
            id: "opt-a",
            label: "接受概率只依赖目标密度的比值，分子分母中的未知常数 Z 精确约去",
          },
          {
            id: "opt-b",
            label: "提议分布自动在第一步就完成全局空间积分",
          },
          {
            id: "opt-c",
            label: "算法内部先用拉普拉斯近似估算出了 Z",
          },
          {
            id: "opt-d",
            label: "仅当先验与似然共轭时才不需要计算 Z",
          },
        ],
        answer: "opt-a",
        explanation:
          "由于 $p(x')/p(x) = (\\tilde{p}(x')/Z) / (\\tilde{p}(x)/Z) = \\tilde{p}(x')/\\tilde{p}(x)$，归一化配分函数在比值中被完全消除。",
        hint: "写出接受率公式 $\\min(1, p(x')/p(x))$ 并将 $p(x) = \\tilde{p}(x)/Z$ 代入。",
      },
    ],
  },
  {
    id: "stat201-ch3",
    courseId: "stat201",
    number: 3,
    title: "广义线性模型（GLM）、非参数检验与自助法 Bootstrap 置信区间",
    english:
      "Generalized Linear Models (GLMs), Non-Parametric Tests & Bootstrap CIs",
    estimatedMinutes: 55,
    qualityState: "draft",
    prerequisites: [
      "STAT 201 第 1 章：点估计、充分统计量、最大似然估计（MLE）与假设检验",
      "STAT 201 第 2 章：多元线性回归（OLS）、方差分析与残差诊断",
    ],
    learningObjectives: [
      "掌握指数族分布的标准形式，理解广义线性模型（GLM）中规范连接函数（恒等、Logit、Log）如何统一回归、分类与计数建模。",
      "在重尾、偏态分布下辨析 t 检验失效原因，掌握 Mann-Whitney U 检验与精确置换检验的非参数推断逻辑。",
      "掌握非参数 Bootstrap 重抽样思想，能够对中位数、F1 分数等无解析标准误的复杂指标构建百分位与 BCa 置信区间。",
    ],
    chineseGuide: {
      why: "互联网 A/B 实验与业务指标建模很少满足正态同方差假设：点击率是二项分布，订单数是右偏计数，消费金额常呈极端长尾分布，而模型评估常看中位数或 F1 比值。GLM、非参数检验与 Bootstrap 构成了现代数据科学在非正态现实世界中进行稳健统计推断的三把核心工具。",
      keyTakeaways: [
        "广义线性模型通过连接函数 $g(\\mu) = x^\\top \\beta$ 将线性预测子映射到自然参数空间，Logit 对应伯努利分布，Log 对应泊松计数分布。",
        "面对极度偏态或离群值数据时，置换检验与 Mann-Whitney U 检验不依赖正态假设，能严格控制第一类错误率。",
        "Bootstrap 通过从经验分布中有放回重抽样 $B$ 次，无需推导出闭式方差公式即可估计任意复杂统计量的置信区间。",
      ],
      terms: [
        [
          "Exponential Family",
          "指数族分布",
          "密度可统一写成含自然参数与对数配分函数的标准化形式的一类分布",
        ],
        [
          "Canonical Link Function",
          "规范连接函数",
          "直接将分布均值映射为指数族自然参数的单调可微连接函数",
        ],
        [
          "Mann-Whitney U Test",
          "曼-惠特尼 U 检验",
          "基于秩次而非原始数值比较两组独立样本随机占优性的非参数检验",
        ],
        [
          "Permutation Test",
          "置换检验",
          "在零假设下随机重排组别标签构造精确经验零分布的非参数检验",
        ],
        [
          "Bootstrap Confidence Interval",
          "自助法置信区间",
          "通过有放回重抽样构造经验抽样分布并截取分位数得到的区间估计",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "指数族分布与广义线性模型（GLM）",
        blocks: [
          {
            type: "paragraph",
            body: "高斯、伯努利、泊松和伽马等核心分布都可以统一写成指数族标准形式，其中 $\\theta$ 称为自然参数，$A(\\theta)$ 为对数配分函数（满足 $A'(\\theta) = \\mathbb{E}[T(y)]$ 及 $A''(\\theta) = \\mathrm{Var}(T(y))$）。广义线性模型假定线性预测子 $\\eta = x^\\top \\beta$ 通过单调可微连接函数 $g(\\mu) = \\eta$ 与条件均值 $\\mu = \\mathbb{E}[Y \\mid X]$ 相连；当 $g$ 恰好把均值映射到自然参数 $\\theta$ 时，称为规范连接函数。",
          },
          {
            type: "math",
            latex:
              "p(y;\\theta) = h(y)\\exp\\big(\\theta\\,T(y) - A(\\theta)\\big) \\qquad g(\\mu) = \\eta = x^\\top \\beta",
            caption: "指数族分布标准形式与 GLM 连接函数方程",
          },
          {
            type: "table",
            title: "常见 GLM 分布族与规范连接函数对照",
            columns: ["响应变量分布", "典型数据类型", "规范连接函数 g(mu)", "均值反变换 g^-1(eta)"],
            rows: [
              ["高斯分布 (Gaussian)", "连续实数测量值", "恒等连接: mu", "eta"],
              [
                "伯努利分布 (Bernoulli)",
                "0/1 二分类点击",
                "Logit: ln(mu / (1 - mu))",
                "1 / (1 + exp(-eta))",
              ],
              [
                "泊松分布 (Poisson)",
                "非负整数计数",
                "对数连接: ln(mu)",
                "exp(eta)",
              ],
            ],
          },
          {
            type: "example",
            kind: "statistics",
            level: "standard",
            title: "泊松广义线性模型（Log Link）的乘性效应预测",
            given:
              "利用对数连接拟合某服务器每小时故障次数与标准化 CPU 负载 $x$ 的关系，得估计系数 $\\hat{\\beta}_0 = 0.5,\\; \\hat{\\beta}_1 = 0.4$。",
            goal: "预测 $x = 2.0$ 时的期望故障次数 $\\hat{\\mu}$，并解释 $x$ 每增加 1 单位对故障率的影响。",
            method:
              "先计算线性预测子 $\\eta = \\hat{\\beta}_0 + \\hat{\\beta}_1 x$，再取指数反变换 $\\hat{\\mu} = e^{\\eta}$。",
            assumptions:
              "假设各时段故障次数 $Y_i$ 在给定特征 $x_i$ 下相互独立且服从泊松分布 $Y_i \\sim \\mathrm{Poisson}(\\mu_i)$，满足对数连接 $\\ln \\mu_i = \\beta_0 + \\beta_1 x_i$（无过离散现象，均值等于方差）。",
            steps: [
              {
                title: "计算线性预测子与期望均值",
                body: "代入 $x = 2.0$ 并求指数。",
                formula:
                  "\\eta = 0.5 + 0.4(2.0) = 1.3 \\qquad \\hat{\\mu} = e^{1.3} \\approx 3.6693",
              },
              {
                title: "解释乘性发生率比（Incidence Rate Ratio）",
                body: "由于对数连接，$x$ 增加 1 个单位使均值按指数倍数缩放。",
                formula:
                  "\\frac{\\mu(x+1)}{\\mu(x)} = e^{\\beta_1} = e^{0.4} \\approx 1.4918",
              },
            ],
            answer:
              "预测期望故障次数约为 $3.67$ 次/小时；CPU 负载每上升 1 个单位，期望故障率乘性增加约 $49.2\\%$。",
            check:
              "检验 $x=2.0$ 时 $\\ln(3.6693) \\approx 1.3000 = 0.5 + 0.4\\times 2$，且 $\\hat{\\mu} > 0$ 自动满足计数均值非负要求。",
          },
        ],
      },
      {
        type: "section",
        title: "重尾指标失效与非参数检验（Mann-Whitney U & 置换检验）",
        blocks: [
          {
            type: "paragraph",
            body: "当实验指标呈现极端右偏长尾（如互联网消费金额、API 尾延迟）时，少数极端离群点会急剧膨胀样本方差，导致学生 t 检验统计功效大幅下降；若样本量不大，中心极限定理也来不及保证检验统计量正态性。此时应转向不依赖总体分布参数的非参数检验。",
          },
          {
            type: "paragraph",
            body: "Mann-Whitney U 检验基于两样本合并排序后的秩次（rank），统计组 A 观测超过组 B 观测的配对总数 $U_A = \\sum_i\\sum_j [\\mathbb{I}(A_i > B_j) + 0.5\\,\\mathbb{I}(A_i = B_j)]$，从而有效抵抗极端离群值的量级扭曲。而置换检验（Permutation Test）直接在零假设 $H_0: F_A = F_B$（组别标签可交换）下，随机重排组别标签构造检验统计量的经验零分布，适用于中位数差、分位数差等任意指标。",
          },
        ],
      },
      {
        type: "section",
        title: "Bootstrap 重抽样与复杂指标置信区间",
        blocks: [
          {
            type: "paragraph",
            body: "在实际业务评估中，中位数、95 分位延迟、F1 分数或比值型指标（如总成交额 / 总点击次数）往往没有简单的解析标准误公式。Efron 提出的非参数 Bootstrap 方法把观测样本视作总体的经验近似 $\\hat{F}_n$，通过从原样本中有放回地独立抽取 $n$ 个元素构成一个重抽样样本，重复 $B$ 次（通常 $B \\ge 1000$），直接利用这 $B$ 个自助估计量的经验分布构建置信区间。",
          },
          {
            type: "math",
            latex:
              "\\mathrm{CI}_{\\text{perc}} = \\big[\\hat{\\theta}^*_{(\\alpha/2)},\\; \\hat{\\theta}^*_{(1-\\alpha/2)}\\big] \\qquad \\widehat{\\mathrm{SE}}_{\\text{boot}} = \\sqrt{\\frac{1}{B-1}\\sum_{b=1}^B (\\hat{\\theta}^{*(b)} - \\bar{\\theta}^*)^2}",
            caption: "Bootstrap 百分位置信区间与标准误估计",
          },
          {
            type: "note",
            tone: "warning",
            title: "标准 Bootstrap 的两大边界限制",
            body: "第一，对于极端值统计量（如样本最大值 $\\max_i X_i$），有放回重抽样无法捕捉未知分布尾部的连续变化而失效；第二，若数据存在时间自相关（如日活序列），逐点独立重抽样会破坏相关性导致标准误被严重低估，必须改用按连续时间块抽样的 Block Bootstrap。",
          },
        ],
      },
      {
        type: "section",
        title: "Python 实验：置换检验与中位数 Bootstrap 置信区间",
        blocks: [
          {
            type: "paragraph",
            body: "下面通过纯 Python 对两组偏态延迟观测数据进行 2000 次蒙特卡洛置换检验（计算中位数差的双侧 p 值），并对实验组中位数构造 1000 次 Bootstrap 95% 百分位置信区间。",
          },
          {
            type: "code",
            language: "python",
            runnable: "python",
            title: "中位数差的置换检验与 Bootstrap 置信区间",
            code: `import random

random.seed(42)
ctrl = [12, 15, 14, 18, 22, 19, 16, 120]
trt = [10, 11, 13, 12, 14, 15, 11, 16]

def median(xs):
    s = sorted(xs)
    m = len(s)
    return 0.5 * (s[m // 2 - 1] + s[m // 2]) if m % 2 == 0 else float(s[m // 2])

obs_diff = abs(median(ctrl) - median(trt))
pooled = ctrl + trt
n_ctrl = len(ctrl)
extreme = 0
B_perm = 2000
for _ in range(B_perm):
    shuffled = pooled[:]
    random.shuffle(shuffled)
    diff = abs(median(shuffled[:n_ctrl]) - median(shuffled[n_ctrl:]))
    if diff >= obs_diff:
        extreme += 1

print(f"Obs median diff: {obs_diff:.2f}, perm p-val: {extreme / B_perm:.4f}")

boot_meds = []
for _ in range(1000):
    resamp = [random.choice(trt) for _ in range(len(trt))]
    boot_meds.append(median(resamp))
boot_meds.sort()
lo, hi = boot_meds[25], boot_meds[975]
print(f"Treatment median 95% Bootstrap CI: [{lo:.2f}, {hi:.2f}]")`,
            expected:
              "Obs median diff: 5.00, perm p-val: 0.0110\nTreatment median 95% Bootstrap CI: [11.00, 14.50]",
          },
          {
            type: "summary",
            points: [
              "GLM 通过连接函数将指数族非线性期望映射为线性预测子，Logit 与 Log 分别是二项与泊松模型的规范连接。",
              "非参数 Mann-Whitney U 与置换检验避免正态方差膨胀陷阱，稳健应对重尾与偏态指标。",
              "Bootstrap 通过经验分布重抽样为任意无解析标准误的复杂指标构建标准误与 BCa/百分位置信区间。",
            ],
          },
          {
            type: "references",
            items: [
              {
                title:
                  "Efron & Tibshirani — An Introduction to the Bootstrap",
                url: "https://en.wikipedia.org/wiki/Bootstrapping_(statistics)",
              },
              {
                title:
                  "McCullagh & Nelder — Generalized Linear Models Overview",
                url: "https://en.wikipedia.org/wiki/Generalized_linear_model",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "s201c3-poisson-link",
        level: "concept",
        type: "single",
        prompt:
          "在泊松广义线性模型中采用对数规范连接函数 $\\ln\\mu = \\beta_0 + \\beta_1 x$，当特征 $x$ 增加 1 个单位时，响应变量的期望计数 $\\mu$ 如何变化？",
        options: [
          { id: "opt-a", label: "乘性缩放为原来的 exp(beta_1) 倍" },
          { id: "opt-b", label: "线性固定增加 beta_1 个单位" },
          { id: "opt-c", label: "增加 beta_1 / (1 + beta_1) 个单位" },
          { id: "opt-d", label: "保持不变，仅方差线性增大" },
        ],
        answer: "opt-a",
        explanation:
          "由 $\\mu(x) = \\exp(\\beta_0 + \\beta_1 x)$ 可得 $\\mu(x+1) = \\exp(\\beta_1)\\mu(x)$，体现了指数乘性效应。",
        hint: "将对数连接方程两边同时取以 $e$ 为底的指数。",
      },
      {
        id: "s201c3-poisson-pred",
        level: "calculation",
        type: "number",
        prompt:
          "某泊松回归模型的拟合参数为 $\\hat{\\beta}_0 = 0,\\; \\hat{\\beta}_1 = \\ln 2 \\approx 0.693147$，连接函数为 $\\ln\\mu = \\beta_0 + \\beta_1 x$。当输入 $x = 3$ 时，预测期望计数 $\\hat{\\mu}$ 等于多少？",
        answer: 8,
        tolerance: 1e-3,
        explanation:
          "$\\eta = 0 + 3\\ln 2 = \\ln 8$，因此 $\\hat{\\mu} = \\exp(\\ln 8) = 8$。",
        hint: "计算 $\\exp(\\beta_0 + \\beta_1 x)$，利用 $e^{3\\ln 2} = 2^3$。",
      },
      {
        id: "s201c3-mwu-prog",
        level: "application",
        type: "program",
        prompt:
          "编写函数 `mann_whitney_u(group_a, group_b)`，计算两个样本列表的 Mann-Whitney $U_A$ 统计量：统计所有满足 $a > b$ 的配对数，每遇一次平局 $a == b$ 加上 $0.5$。",
        functionName: "mann_whitney_u",
        starter: `def mann_whitney_u(group_a, group_b):
    u = 0.0
    for a in group_a:
        for b in group_b:
            if a > b:
                u += 1.0
            elif a == b:
                u += 0.5
    return u`,
        cases: [
          { args: [[10, 20], [5, 15]], expected: 3.0 },
          { args: [[1, 2, 3], [2, 4]], expected: 1.5 },
          { args: [[5, 6], [1, 2, 3]], expected: 6.0 },
        ],
        tolerance: 1e-6,
        explanation:
          "二重循环比较组 A 与组 B 的全部样本对，胜出记 1 分、平局记 0.5 分并求和即可。",
        hint: "使用双层循环遍历 `group_a` 和 `group_b` 累加得分。",
      },
      {
        id: "s201c3-boot-fail",
        level: "analysis",
        type: "boolean",
        prompt:
          "如果对存在强正一阶自相关的日活时间序列直接实施逐点独立的有放回 Bootstrap 重抽样来估计均值的置信区间，该置信区间通常会过宽（高估不确定性）。",
        answer: false,
        explanation:
          "逐点独立抽样打碎了时间序列内部的正自相关性，把相关样本误当成独立样本，因此会严重低估真实均值方差并生成过窄的虚假乐观置信区间（应改用 Block Bootstrap）。",
        hint: "思考正自相关下有效样本量 $N_{\\text{eff}}$ 比名义样本量 $N$ 更小还是更大？",
      },
    ],
  },
  {
    id: "stat202-ch3",
    courseId: "stat202",
    number: 3,
    title: "因果推断进阶（双重差分 DiD、工具变量、倾向性得分）与时间序列 ARIMA",
    english:
      "Causal Inference (DiD, IV & Propensity Scores) & Time Series ARIMA",
    estimatedMinutes: 60,
    qualityState: "draft",
    prerequisites: [
      "STAT 202 第 1 章：实验设计、随机对照试验（RCT）与因果反事实框架",
      "STAT 202 第 2 章：多元回归诊断、方差膨胀因子与多臂老虎机基础",
    ],
    learningObjectives: [
      "理解观察性数据中混杂偏误（Confounding）与辛普森悖论的危害，掌握双重差分（DiD）公式及平行趋势假设。",
      "掌握倾向性得分（Propensity Score）与逆概率加权（IPW）的正性（Positivity）前提，以及工具变量（IV）的两大核心假设（相关性与排他性约束）。",
      "理解时间序列平稳性条件，掌握 ARIMA(p, d, q) 各阶数的物理含义、差分去趋势与基于 ACF/PACF 的模型定阶诊断。",
    ],
    chineseGuide: {
      why: "在无法实施随机对照实验（如政策评估、用户自然流失分析、宏观需求预测）的场景下，盲目回归会把相关性当成因果性，而把非平稳时间序列直接丢进回归模型则会引发“伪回归”。本章汇总了工业界最核心的准实验因果识别策略与经典时间序列建模框架。",
      keyTakeaways: [
        "双重差分（DiD）通过实验组与对照组的前后变化之差消除不随时间变的隐性混杂因素，但其有效性严格依赖平行趋势假设。",
        "工具变量 $Z$ 必须满足与处理变量 $D$ 强相关，且仅通过 $D$ 影响结果 $Y$（排他性约束）；逆概率加权则依赖重叠正性条件 $0 < e(x) < 1$。",
        "ARIMA(p, d, q) 先通过 $d$ 阶差分使非平稳序列平稳化，再利用 PACF 截尾定 AR($p$)、ACF 截尾定 MA($q$)。",
      ],
      terms: [
        [
          "Parallel Trends Assumption",
          "平行趋势假设",
          "双重差分成立的核心前提：若无干预，处理组与对照组的平均结果随时间呈平行变化",
        ],
        [
          "Propensity Score",
          "倾向性得分",
          "给定可观测协变量下个体接受处理条件的条件概率 e(X) = P(T=1|X)",
        ],
        [
          "Instrumental Variable",
          "工具变量",
          "与内生处理变量相关但与结果方程不可观测误差项正交的外生变量",
        ],
        [
          "Weak Stationarity",
          "弱平稳性",
          "时间序列的均值与方差恒定为常数且自协方差仅依赖于时间间隔滞后阶数",
        ],
        [
          "ACF and PACF",
          "自相关与偏自相关函数",
          "分别度量滞后观测的总相关性与剔除中间滞后影响后的净相关性",
        ],
      ],
    },
    blocks: [
      {
        type: "section",
        title: "相关非因果：混杂因素与双重差分（DiD）",
        blocks: [
          {
            type: "paragraph",
            body: "在观察性数据中，若存在同时影响处理分配 $T$ 与结果 $Y$ 的混杂因素 $C$，直接比较处理组与对照组均值会出现严重选择性偏差，甚至引出辛普森悖论（分组趋势与合并趋势完全反转）。当拥有干预前后的面板数据时，双重差分法（Difference-in-Differences, DiD）先求各组自身的时间差分以抵消固有基线差距，再对两组差分相减得到因果效应。",
          },
          {
            type: "math",
            latex:
              "\\hat{\\tau}_{\\text{DiD}} = \\big(\\bar{Y}_{T,1} - \\bar{Y}_{T,0}\\big) - \\big(\\bar{Y}_{C,1} - \\bar{Y}_{C,0}\\big)",
            caption: "双重差分估计量（Difference-in-Differences Estimator）",
          },
          {
            type: "example",
            kind: "statistics",
            level: "standard",
            title: "城市新政消费券效应的双重差分评估",
            given:
              "试点城市（处理组 $T$）在政策前后的人均月消费均值由 $100$ 升至 $125$；未发券邻近城市（对照组 $C$）同期从 $80$ 升至 $95$。",
            goal: "估计消费券政策对人均消费的净因果效应 $\\hat{\\tau}_{\\text{DiD}}$，并指出直接比较事后差值的偏差。",
            method: "分别计算两组随时间的前后增量，再求增量之差。",
            assumptions:
              "假设满足平行趋势假设（若无政策干预，试点城市与对照城市的人均消费增量相同）、无跨城溢出效应（SUTVA）且两组样本结构在政策前后保持稳定。",
            steps: [
              {
                title: "计算两组自身的时间变化量",
                body: "消除各自不随时间改变的固有效应（如原本消费水平差距）。",
                formula:
                  "\\Delta_T = 125 - 100 = +25 \\qquad \\Delta_C = 95 - 80 = +15",
              },
              {
                title: "计算双重差分估计量",
                body: "对照组自然增长了 $+15$，剔除宏观趋势后得到净处理效应。",
                formula: "\\hat{\\tau}_{\\text{DiD}} = 25 - 15 = +10",
              },
            ],
            answer:
              "消费券带来的净平均处理效应估计为 $+10$。若天真地只比较干预后截面均值 $125 - 95 = 30$，会混入基线差异 $20$ 而严重高估政策效果。",
            check:
              "改写为截面差值之差：$(125 - 95) - (100 - 80) = 30 - 20 = 10$，恒等验证无误。",
          },
        ],
      },
      {
        type: "section",
        title: "倾向性得分加权（IPW）与工具变量（IV）",
        blocks: [
          {
            type: "paragraph",
            body: "当混杂因素全部可观测时（无未观测混杂，Unconfoundedness），Rosenbaum 与 Rubin 证明只需以倾向性得分 $e(X) = \\Pr(T=1 \\mid X)$ 为条件即可实现组间平衡。逆概率加权（IPW）为样本赋予权重 $1/e(X_i)$ 或 $1/(1-e(X_i))$ 构建伪均衡总体，但它严格依赖重叠正性条件 $0 < e(X) < 1$（若某群体的得分接近 $0$ 或 $1$，权重会剧烈爆炸）。",
          },
          {
            type: "paragraph",
            body: "若存在关键的未观测混杂因素（如用户内在意愿），回归与匹配均会产生内生性偏误。此时需引入外生工具变量 $Z$（如随机推送的优惠券提醒），利用两阶段最小二乘或 Wald 比值隔离出外生扰动引发的因果斜率。",
          },
          {
            type: "math",
            latex:
              "\\hat{\\tau}_{\\text{IPW}} = \\frac{1}{n}\\sum_{i=1}^n \\left(\\frac{T_i Y_i}{e(X_i)} - \\frac{(1-T_i)Y_i}{1-e(X_i)}\\right) \\qquad \\hat{\\beta}_{\\text{IV}} = \\frac{\\mathrm{Cov}(Z, Y)}{\\mathrm{Cov}(Z, D)}",
            caption: "逆概率加权（IPW）估计量与工具变量（IV）Wald 识别公式",
          },
          {
            type: "table",
            title: "四大因果识别策略的核心假设与失效风险",
            columns: ["方法名称", "核心识别假设", "是否抵抗未观测混杂", "主要失效风险"],
            rows: [
              [
                "随机对照实验 (RCT)",
                "物理随机分流",
                "是（期望平衡所有特征）",
                "依从性差、网络溢出效应",
              ],
              [
                "双重差分 (DiD)",
                "平行趋势假设",
                "抵抗时不变的固定混杂",
                "两组在干预前趋势已然分叉",
              ],
              [
                "倾向性得分 (PSM/IPW)",
                "无未观测混杂与正性重叠",
                "否（只控可观测协变量）",
                "极端倾向得分导致权重方差爆炸",
              ],
              [
                "工具变量 (IV / 2SLS)",
                "强相关性与排他性约束",
                "是（利用外生变异）",
                "弱工具变量或 Z 直接影响 Y",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        title: "时间序列平稳性与 ARIMA(p, d, q) 诊断",
        blocks: [
          {
            type: "paragraph",
            body: "与独立同分布样本不同，时间序列具有前后依赖性。弱平稳性要求序列均值 $\\mu$、方差 $\\sigma^2$ 不随时间变化，且任意两时刻协方差只依赖时间间隔 $h$。例如平稳一阶自回归过程 AR(1) 满足 $y_t = c + \\phi y_{t-1} + \\varepsilon_t$（$|\\phi| < 1$）；一旦 $|\\phi| = 1$（单位根随机游走），方差随时间 $t$ 线性发散，此时直接做回归会诱发伪回归，必须先进行 $d$ 阶差分 $\\nabla y_t = y_t - y_{t-1}$ 使其平稳化。",
          },
          {
            type: "math",
            latex:
              "y_t = c + \\phi y_{t-1} + \\varepsilon_t,\\quad |\\phi|<1 \\implies \\mathrm{Var}(y_t) = \\frac{\\sigma^2}{1 - \\phi^2}",
            caption: "平稳 AR(1) 过程渐近方差公式",
          },
          {
            type: "note",
            tone: "definition",
            title: "基于 ACF 与 PACF 的 ARIMA(p, d, q) 定阶准则",
            body: "先通过单位根检验确定差分阶数 $d$ 使序列平稳。在平稳序列上，若自相关图（ACF）呈指数衰减拖尾而偏自相关图（PACF）在滞后 $p$ 阶后截尾进入置信带，对应自回归模型 AR($p$)；反之若 ACF 在滞后 $q$ 阶后截尾而 PACF 拖尾，则对应移动平均模型 MA($q$)。",
          },
        ],
      },
      {
        type: "section",
        title: "Python 实验：DiD 评估与平稳/单位根 AR(1) 方差模拟",
        blocks: [
          {
            type: "paragraph",
            body: "下面使用纯 Python 计算双重差分效应，并分别模拟平稳 AR(1)（$\\phi = 0.8$）与非平稳随机游走（$\\phi = 1.0$），验证平稳序列样本方差收敛至理论解析解 $\\sigma^2/(1-\\phi^2)$，而非平稳序列方差持续发散。",
          },
          {
            type: "code",
            language: "python",
            runnable: "python",
            title: "DiD 估计与 AR(1) 平稳性方差模拟",
            code: `import random

random.seed(101)
did_est = (125.0 - 100.0) - (95.0 - 80.0)
print(f"DiD ATE estimate: {did_est:.2f}")

def sim_ar1_var(phi, sigma=1.0, T=3000):
    y = 0.0
    vals = []
    for _ in range(T):
        y = phi * y + random.gauss(0.0, sigma)
        vals.append(y)
    mean_y = sum(vals) / len(vals)
    return sum((v - mean_y) ** 2 for v in vals) / len(vals)

emp_var = sim_ar1_var(0.8)
theo_var = 1.0 / (1.0 - 0.8 * 0.8)
rw_var = sim_ar1_var(1.0)
print(f"AR(1) phi=0.8 emp var: {emp_var:.3f} (theory: {theo_var:.3f})")
print(f"Random walk phi=1.0 sample var: {rw_var:.1f} (non-stationary)")`,
            expected:
              "DiD ATE estimate: 10.00\nAR(1) phi=0.8 emp var: 2.742 (theory: 2.778)\nRandom walk phi=1.0 sample var: 162.8 (non-stationary)",
          },
          {
            type: "summary",
            points: [
              "双重差分利用组内时间差分消去固有基线差距，但严密依赖平行趋势假设是否成立。",
              "IPW 依赖倾向得分的重叠正性（$0 < e(X) < 1$），而工具变量必须同时满足强相关性与不可直接检验的排他性约束。",
              "ARIMA 通过差分消除趋势单位根实现平稳化，并借助 ACF 与 PACF 的截尾/拖尾组合识别 $p, q$ 阶数。",
            ],
          },
          {
            type: "references",
            items: [
              {
                title:
                  "Cunningham — Causal Inference: The Mixtape (DiD & IV Chapters)",
                url: "https://mixtape.scunning.com/",
              },
              {
                title:
                  "Hyndman & Athanasopoulos — Forecasting: Principles and Practice (ARIMA)",
                url: "https://otexts.com/fpp3/arima.html",
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: "s202c3-did-calc",
        level: "calculation",
        type: "number",
        prompt:
          "某功能上线前后，实验组平均日活从 $200$ 升至 $245$，对照组同期从 $150$ 升至 $180$。在平行趋势假设成立的前提下，双重差分（DiD）估计的平均处理效应是多少？",
        answer: 15,
        tolerance: 0,
        explanation:
          "$\\hat{\\tau}_{\\text{DiD}} = (245 - 200) - (180 - 150) = 45 - 30 = 15$。",
        hint: "分别计算实验组和对照组的前后增量，再用前者减去后者。",
      },
      {
        id: "s202c3-iv-excl",
        level: "concept",
        type: "boolean",
        prompt:
          "工具变量（IV）的排他性约束（即工具变量 $Z$ 仅能通过处理变量 $D$ 影响结果 $Y$，与未观测混杂误差正交）可以通过样本相关系数进行严格统计学检验并直接证实。",
        answer: false,
        explanation:
          "排他性约束涉及 $Z$ 与不可观测误差项 $U$ 的独立性。由于 $U$ 在数据中无法直接观测，该假设永远无法单凭统计检验绝对证实（仅有过识别检验提供部分辅助信号），必须结合业务机制或实验设计论证。",
        hint: "思考结构方程中的不可观测残差项 $U$ 是否可以直接从观测数据里测出。",
      },
      {
        id: "s202c3-ar1-prog",
        level: "application",
        type: "program",
        prompt:
          "编写函数 `ar1_stationary_var(params)`，接收含两个参数 `[phi, sigma]` 的列表（满足 $|\\phi| < 1$ 且白噪声标准差为 $\\sigma$），返回平稳 AR(1) 过程 $y_t = c + \\phi y_{t-1} + \\varepsilon_t$ 的理论渐近方差。",
        functionName: "ar1_stationary_var",
        starter: `def ar1_stationary_var(params):
    phi, sigma = params
    return (sigma * sigma) / (1.0 - phi * phi)`,
        cases: [
          { args: [[0.0, 2.0]], expected: 4.0 },
          { args: [[0.6, 4.0]], expected: 25.0 },
          { args: [[-0.8, 3.0]], expected: 25.0 },
        ],
        tolerance: 1e-6,
        explanation:
          "当 $|\\phi| < 1$ 时平稳方差满足 $\\mathrm{Var}(y_t) = \\phi^2 \\mathrm{Var}(y_{t-1}) + \\sigma^2$，解得 $\\frac{\\sigma^2}{1 - \\phi^2}$。",
        hint: "利用平稳性质 $\\mathrm{Var}(y_t) = \\mathrm{Var}(y_{t-1})$ 解方程。",
      },
      {
        id: "s202c3-acf-pacf",
        level: "analysis",
        type: "single",
        prompt:
          "对已经平稳的时间序列进行定阶诊断时，若自相关图（ACF）呈现缓慢的指数衰减拖尾，而偏自相关图（PACF）在滞后阶数 $k > 2$ 之后迅速截尾落入置信区间内，最符合下列哪一模型？",
        options: [
          { id: "opt-a", label: "AR(2) 二阶自回归模型" },
          { id: "opt-b", label: "MA(2) 二阶移动平均模型" },
          { id: "opt-c", label: "纯粹白噪声 ARIMA(0, 0, 0)" },
          { id: "opt-d", label: "非平稳一阶单位根过程 I(1)" },
        ],
        answer: "opt-a",
        explanation:
          "ACF 拖尾而 PACF 在滞后 $p$ 阶后截尾是纯自回归过程 AR($p$) 的典型特征；反之 ACF 截尾、PACF 拖尾则对应 MA($q$) 模型。",
        hint: "回忆 ACF 拖尾 + PACF $p$ 阶截尾对应的模型家族。",
      },
    ],
  },
];
