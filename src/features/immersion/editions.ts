import { parseReadingOutput, type ReadingMode, type ReadingOutput } from "../../ai/immersionProtocol";
import { englishTitles, hasEnglishEdition, type EditionId } from "../../content/immersion/coverage";
import type { VocabularyDomain } from "../../content/immersion/vocabulary";
import type { ReadingSelection } from "./selection";
import { foundationMathEditions } from "./foundationMathEditions";
import { foundationStatsEditions } from "./foundationStatsEditions";

type ReadingBlock = {
  id: string;
  title: string;
  en: string;
  zh: string;
  source: string;
  simplify?: string;
  explain?: string;
  breakdown?: Extract<ReadingOutput, { mode: "Break down" }>["parts"];
};
export type Edition = {
  title: string;
  domain: VocabularyDomain;
  revision: string;
  blocks: ReadingBlock[];
  terms: [term: string, english: string, chinese: string][];
  openQuestion: string;
  source: [title: string, url: string];
};

export const editions: Record<EditionId, Edition> = {
  ...foundationMathEditions,
  ...foundationStatsEditions,
  "fm-sets": {
    title: englishTitles["fm-sets"],
    domain: "mathematics",
    revision: "fm-sets-en1",
    blocks: [
      { id: "concept", title: "What makes a set?",
        en: "A set is determined by its elements. Repeating an element or changing the order does not change the set. Write $x\\in A$ to say that x is an element of A. Write $A\\subseteq B$ when every element of A is also in B. The empty set has no elements.",
        zh: "集合由它的元素决定。重复元素或改变顺序不会改变集合。用 «MATH_1» 表示 x 是 A 的元素。如果 A 的所有元素也在 B 中，就写作 «MATH_2»。空集没有元素。",
        source: "foundationMath / fm-sets / concept",
        simplify: "A set depends only on what it contains. Order and repeats do not matter. «MATH_1» means x belongs to A. «MATH_2» means everything in A belongs to B. The empty set contains nothing." },
      { id: "counting", title: "Unions, intersections, and complements",
        en: "The union contains elements in at least one of the sets. The intersection contains only elements in both. For finite sets, $|A\\cup B|=|A|+|B|-|A\\cap B|$, because adding the two sizes counts each shared element twice. A complement contains the elements of the specified universe that are outside the set.",
        zh: "并集包含至少属于一个集合的元素。交集只包含两个集合共有的元素。对于有限集合，有 «MATH_1»，因为直接相加会把每个共有元素数两次。补集包含指定全集中不属于该集合的元素。",
        source: "foundationMath / fm-sets / theory" },
      { id: "example", title: "Worked example",
        en: "Let A contain 2, 4, and 6, and B contain 4, 6, and 8. Compare the elements one at a time. Only 4 and 6 occur in both sets. The union therefore has $3+3-2=4$ elements: 2, 4, 6, and 8. If the universe also contains 10 and no other elements, the complement of the union contains only 10.",
        zh: "设 A 含 2、4、6，B 含 4、6、8。逐项对照，只有 4 和 6 同时属于两个集合。因此并集有 «MATH_1» 个元素，即 2、4、6、8。如果全集还包含 10 且无其他元素，则并集的补集只有 10。",
        source: "foundationMath / fm-sets / example" },
      { id: "proof", title: "Prove De Morgan’s law element by element",
        en: "Fix a universe containing A and B. An element x is outside their union exactly when x is outside A and outside B. Those two conditions say that x lies in both complements. Thus $x\\in(A\\cup B)^c\\iff x\\in A^c\\cap B^c$. Since this holds for every x in the universe, the two sets are equal.",
        zh: "固定包含 A 和 B 的全集。x 不在并集里，当且仅当它既不在 A 也不在 B。两个条件合起来表示 x 同时属于两个补集。因此 «MATH_1»。这对全集中的每个 x 都成立，所以两个集合相等。",
        source: "teaching/p1/foundationMath / fm-sets / De Morgan" },
      { id: "mistake", title: "Check your assumptions",
        en: "The empty set is different from the set containing zero. The latter has one element. Always state the universe before taking a complement.",
        zh: "空集和只包含零的集合不同。后者有一个元素。取补集前必须先指定全集。",
        source: "foundationMath / fm-sets / mistake" },
    ],
    terms: [["Set", "A collection determined by its elements.", "集合"], ["Intersection", "The elements shared by both sets.", "交集"], ["Subset", "A set whose elements all belong to another specified set.", "子集"]],
    openQuestion: "Two labels can appear on the same log record. Explain why adding the two label counts may overstate the number of distinct records. Then give a reliable counting rule.",
    source: ["MIT Mathematics for Computer Science", "https://openlearninglibrary.mit.edu/courses/course-v1:OCW+6.042J+2T2019/about"],
  },
  "fm-numbers": {
    title: englishTitles["fm-numbers"],
    domain: "mathematics",
    revision: "fm-numbers-en1",
    blocks: [
      { id: "concept", title: "Classify a number by its definition",
        en: "In this lesson the natural numbers include zero. The integers consist of zero and the positive and negative counting numbers. A rational number can be written as $p/q$, where p and q are integers and q is nonzero. Irrational numbers are real numbers that cannot be written that way. Complex numbers have the form $a+bi$ with real a and b and $i^2=-1$.",
        zh: "本课的自然数包含零。整数还包含负整数。有理数可以写成 «MATH_1»，其中 p 和 q 是整数，q 不为零。无理数是不能这样表示的实数。复数形如 «MATH_2»，a 和 b 为实数，且 «MATH_3»。",
        source: "foundationMath / fm-numbers / concept; teaching/p1/foundationMath / fm-numbers" },
      { id: "proof", title: "Why the square root of two is irrational",
        en: "Suppose $\\sqrt 2=p/q$ in lowest terms with q positive. Squaring yields $p^2=2q^2$, so p is even because an odd integer has an odd square. Write p as 2k and divide by two to obtain $q^2=2k^2$. Now q is even too. The fraction could have been reduced by two, contradicting the choice of lowest terms.",
        zh: "假设 «MATH_1» 是最简分数且 q 为正数。平方得到 «MATH_2»，所以 p 为偶数，因为奇数的平方仍是奇数。将 p 写成 2k 并约去 2，得到 «MATH_3»。这说明 q 也为偶数，可以用 2 约分，与最简分数的假设矛盾。",
        source: "foundationMath / fm-numbers / theory" },
      { id: "example", title: "Recover the exact fraction from a repeating decimal",
        en: "Let $x=0.\\overline{27}$. Multiplying by 100 moves one full repeating block across the decimal point. Subtract the original equation from the multiplied equation; the infinite tails cancel and $99x=27$. Hence $x=3/11$. A finite display such as 0.27 is only a truncation of the repeating number.",
        zh: "设 «MATH_1»。乘以 100 会把一个完整循环节移到小数点左边。用新等式减去原等式，循环的无限尾数消去，得到 «MATH_2»。因此 «MATH_3»。有限的显示值 0.27 只是循环小数的截断。",
        source: "foundationMath / fm-numbers / example, mistake" },
      { id: "complex", title: "Multiply complex conjugates",
        en: "For $(2+i)(2-i)$, distributing gives $4-2i+2i-i^2$. The imaginary terms cancel, so the result is $4-i^2=5$. The product can be real even when both factors are non-real. A non-real complex number such as $3i$ is outside the real numbers and is therefore neither rational nor irrational.",
        zh: "计算 «MATH_1» 时，用分配律得到 «MATH_2»。一次虚部抵消，所以结果是 «MATH_3»。两个非实数的乘积可以是实数。非实复数，如 «MATH_4»，不属于实数，因此既不是有理数也不是无理数。",
        source: "teaching/p1/foundationMath / fm-numbers / worked example and distinction" },
    ],
    terms: [["Rational Number", "A ratio of integers with a nonzero denominator.", "有理数"], ["Irrational Number", "A real number that is not rational.", "无理数"], ["Proof by Contradiction", "Assume the opposite and derive an impossibility.", "反证法"]],
    openQuestion: "A calculator displays 1.4142 for the square root of two. Explain why the finite display does not make the underlying number rational.",
    source: ["OpenStax College Algebra 2e · Real Numbers", "https://openstax.org/books/college-algebra-2e/pages/1-1-real-numbers-algebra-essentials"],
  },
  "is-clt": {
    title: englishTitles["is-clt"],
    domain: "statistics",
    revision: "is-clt-en1",
    blocks: [
      { id: "conditions", title: "Which quantity becomes approximately normal?",
        en: "When observations are independent and identically distributed with a finite, positive variance, the standardized sample mean converges in distribution to a standard normal random variable.",
        zh: "当观测值独立同分布且具有有限的正方差时，标准化样本均值依分布收敛到标准正态随机变量。",
        source: "intermediateStats / is-clt / concept; teaching/p1/intermediateStats / is-clt / prose",
        simplify: "Take many independent observations from the same distribution. If its variance is finite and positive, then after centering and scaling the sample mean, its distribution approaches the standard normal distribution.",
        explain: "这里趋近正态的是经过中心化和缩放的样本均值，而不是每一条原始观测。例如，对独立公平抛硬币得到的 0 或 1 取平均，标准化后的平均数分布会逐渐接近正态。独立性、同分布及有限正方差是本课这个版本的假设。",
        breakdown: [
          { role: "Condition", text: "When observations are independent and identically distributed with a finite, positive variance", meaning: "限定定理适用的抽样与方差条件。" },
          { role: "Subject", text: "the standardized sample mean", meaning: "结论描述标准化样本均值，而非原始观测。" },
          { role: "Predicate", text: "converges in distribution", meaning: "依分布收敛，不是逐个数值收敛。" },
          { role: "Target", text: "to a standard normal random variable", meaning: "极限分布是标准正态分布。" },
        ],
      },
      { id: "scale", title: "Derive the scale and the limiting shape",
        en: "Independence makes the variance of the sum equal to the sum of variances. Dividing the sum by n therefore gives variance $\\sigma^2/n$ and standard error $\\sigma/\\sqrt n$. Centering and scaling gives $Z_n=\\sqrt n(\\bar X_n-\\mu)/\\sigma$. A centered, unit-variance observation has characteristic function $1-t^2/2+o(t^2)$ near zero. Substitute $t/\\sqrt n$ and take the nth power by independence. The limit $e^{-t^2/2}$ is the characteristic function of the standard normal. The continuity theorem gives convergence in distribution.",
        zh: "因为观测值独立，和的方差等于各项方差之和。将和除以 n，得到方差 «MATH_1»，标准误为 «MATH_2»。中心化与缩放后得到 «MATH_3»。中心化且方差为 1 的单个观测值，其特征函数在零附近为 «MATH_4»。代入 «MATH_5»，再由独立性取其 n 次幂。极限 «MATH_6» 是标准正态的特征函数，由连续性定理可知依分布收敛。",
        source: "intermediateStats / is-clt / theory; teaching/p1/intermediateStats / is-clt / formulas",
        simplify: "Independence lets us add the variances. The variance of the sample mean is «MATH_1» and its standard error is «MATH_2». The centered and scaled mean is «MATH_3». For a single standardized observation, the characteristic function near zero is «MATH_4». Replace t by «MATH_5» and multiply n copies because the observations are independent. The limit «MATH_6» is the characteristic function of the standard normal distribution." },
      { id: "example", title: "Worked example: a service-time threshold",
        en: "Suppose 100 independent service times from the same distribution have mean 50 and standard deviation 10 minutes. The standard error of their mean is $10/\\sqrt{100}=1$ minute. A threshold of 52 minutes is $z=(52-50)/1=2$. The normal upper-tail area above 2 is approximately 0.0228, so the probability is about 2.3% under this approximation.",
        zh: "假设 100 次服务时间互相独立且来自同一过程，总体均值为 50 分钟，标准差为 10 分钟。样本均值的标准误是 «MATH_1» 分钟。52 分钟对应 «MATH_2»。标准正态分布在 2 右侧的上尾面积约为 0.0228，所以近似概率约为 2.3%。",
        source: "teaching/p1/intermediateStats / is-clt / service-time example" },
      { id: "limits", title: "When to check the approximation",
        en: "There is no universal sample-size cutoff. Skewness or heavy tails can slow convergence, dependence can change the appropriate standard error and limit, and infinite variance invalidates this version of the theorem. For a count of successes, use an exact binomial probability when the approximation is not precise enough.",
        zh: "没有普遍适用的样本量阈值。偏态或重尾可能使收敛较慢，相关性可能改变适用的标准误和极限，无限方差不满足这个版本的定理。对于成功次数，近似精度不足时可直接计算二项分布概率。",
        source: "intermediateStats / is-clt / example, mistake; teaching/p1/intermediateStats / is-clt / prose" },
    ],
    terms: [["Central Limit Theorem", "A theorem identifying a normal limiting distribution for a properly standardized sum under stated assumptions.", "中心极限定理"], ["Standard Error", "The standard deviation of a statistic across repeated samples.", "标准误"], ["Convergence in Distribution", "Convergence of distribution functions at continuity points of the limit.", "依分布收敛"]],
    openQuestion: "A colleague claims that 100 service times guarantee an approximately normal distribution of the individual times. Explain what the theorem actually describes and name a condition worth checking.",
    source: ["Penn State STAT 414 · The Central Limit Theorem", "https://online.stat.psu.edu/stat414/lesson/27/27.1"],
  },
};

export function localReading(selection: ReadingSelection, mode: ReadingMode) {
  if (!hasEnglishEdition(selection.topic)) return;
  const edition = editions[selection.topic];
  if (edition.revision !== selection.revision) return;
  const selected = selection.blocks.map(id => edition.blocks.find(block => block.id === id));
  let mathIndex = 0;
  const tokenize = (text: string) => text.replace(/(?<!\\)\$([^$\r\n]+?)(?<!\\)\$/g, () => "«MATH_" + ++mathIndex + "»").replace(/\s+/g, " ").trim();
  if (selected.some(block => !block) || selected.map(block => tokenize(block!.en)).join("\n") !== selection.text) return;
  if (mode === "Break down") {
    const block = selected.length === 1 ? selected[0] : undefined;
    return block?.breakdown && parseReadingOutput({ mode, text: block.zh, parts: block.breakdown }, mode, selection.text);
  }
  const key = { Translate: "zh", Explain: "explain", Simplify: "simplify" }[mode] as "zh" | "explain" | "simplify";
  const texts = selected.map(block => block?.[key]);
  if (texts.some(value => !value)) return;
  let nextToken = 0;
  return parseReadingOutput({ mode, text: texts.join("\n\n").replace(/«MATH_[0-9]+»/g, () => "«MATH_" + ++nextToken + "»") }, mode, selection.text);
}
