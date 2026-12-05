import type { Question } from "../academy2/teaching/schema";

const algorithmObjectives: Readonly<Record<string, string>> = {
  "数出大于等于阈值的元素": "Count the elements greater than or equal to the threshold.",
  "给出循环体的总执行次数": "Give the total number of loop-body executions.",
  "给出首个匹配的零基下标，未找到写 −1": "Give the zero-based index of the first match. Enter −1 if no match exists.",
  "给出目标的零基下标，未找到写 −1": "Give the zero-based index of the target. Enter −1 if no match exists.",
  "写出升序结果": "Give the result in ascending order.",
  "给出随机枢轴快速排序的最终升序结果。不同种子不改变顺序": "Give the final ascending order after randomized-pivot quicksort. The seed can change the trace. The sorted order stays the same.",
  "给出插入不同键时落入非空桶的次数": "Count how many distinct-key insertions land in a nonempty bucket.",
  "计算递归的返回值": "Calculate the value returned by the recursion.",
  "给出到目标的最少边数": "Give the minimum number of edges needed to reach the destination.",
  "求指定端点之间的最短距离": "Find the shortest-path distance between the specified endpoints.",
  "求指定端点之间的最短距离，可以是负数": "Find the shortest-path distance between the specified endpoints. A negative result is possible.",
  "给出最小生成树总权重": "Give the total weight of a minimum spanning tree.",
  "按弹出顺序写出最小堆弹出的值": "List the values removed from the min-heap in the order they are popped.",
  "给出左闭右开区间的和": "Give the sum over the half-open interval, including the left endpoint and excluding the right endpoint.",
  "先替换元素，再计算所给左闭右开区间和": "Replace the element first. Then compute the sum over the given half-open interval.",
  "求固定宽度的最大窗口和": "Find the maximum sum over windows of the given width.",
  "求最多能选几个区间。两个区间可以端点相接": "Find the maximum number of compatible intervals. Two selected intervals may touch at an endpoint.",
  "每件物品至多选择一次，求不超容量的最大价值": "Find the maximum value attainable within the capacity. Choose each item at most once.",
  "写出模式的所有零基匹配下标，允许重叠。若没有匹配，写「无」": "Give every zero-based match position. Include overlaps. Enter “none” if there is no match.",
  "求最大流量": "Calculate the maximum flow.",
  "该串是否被识别后缀 101 的 DFA 接受？写「接受」或「拒绝」": "Does the DFA for strings ending in 101 accept this string? Enter “accept” or “reject”.",
  "核验给定目标和所选下标是否构成有效子集和证书，写「有效」或「无效」": "Check whether the target and selected indices form a valid subset-sum certificate. Enter “valid” or “invalid”.",
};
const parameters: Readonly<Record<string, string>> = {
  "三角": "triangular", "折半": "halving", "选择": "selection sort", "归并": "merge sort",
  "阶乘": "factorial", "斐波那契": "Fibonacci",
};
const answerAliases: Readonly<Record<string, string>> = {
  "无": "none", "接受": "accept", "拒绝": "reject", "有效": "valid", "无效": "invalid",
};

export function englishAlgorithmVariant(question: Question | undefined, inputLabel: string): Question | undefined {
  if (!question) return question;
  const delimiter = "。" + inputLabel + "为「";
  const at = question.prompt.indexOf(delimiter);
  if (at < 0) return question;
  const objective = algorithmObjectives[question.prompt.slice(0, at)];
  const values = /^([^」]*)」。(?:参数为「([^」]*)」。)?(.*)$/.exec(question.prompt.slice(at + delimiter.length));
  if (!objective || !values) return question;
  const [, input, parameter, format] = values;
  const translated = {
    ...question,
    prompt: [
      objective, "Input: " + input,
      parameter ? "Parameter: " + (parameters[parameter] ?? parameter) : "",
      format === "使用逗号分隔" ? "Separate values with commas." : "",
    ].filter(Boolean).join(" "),
    explanation: "Correct. Check the result against the definition and the stated input and output conventions.",
    hint: "Identify the boundary, index, and output conventions. Then look for the relevant invariant.",
  };
  if (translated.type !== "text") return translated;
  return {
    ...translated,
    answer: [...new Set(translated.answer.flatMap(value => [value, answerAliases[value] ?? value]))],
  };
}

const dataPatterns: readonly [RegExp, string, string][] = [
  [/^a 列有 (\d+) 个有效数字、(\d+) 个缺失。求有效记录数。$/, "Column a contains $1 valid numbers and $2 missing values. How many records are valid?", "Count only the nonmissing records."],
  [/^源观测为 (\d+)、缺失、(\d+)。求有效观测中位数。$/, "The observations are $1, missing, and $2. Find the median of the observed values.", "Average the two observed values."],
  [/^训练均值 (\d+)、标准差 (\d+)，求观测 (\d+) 的 z 值。$/, "The training mean is $1 and its standard deviation is $2. Find the z-score of $3.", "Subtract the training mean and divide by the training standard deviation."],
  [/^A 组有 (\d+) 项、均值 (\d+)；B 组有 (\d+) 项、均值 (\d+)。求汇总均值。$/, "Group A has $1 observations with mean $2. Group B has $3 observations with mean $4. Find the pooled mean.", "Weight each group by its number of valid observations."],
  [/^左表 A 键有 (\d+) 行、右表 A 键有 (\d+) 行，左表 B 键 (\d+) 行且右表无 B。LEFT JOIN 一共几行？$/, "The left table has $1 rows with key A and the right table has $2. The left table also has $3 rows with key B and the right table has none with B. How many rows does LEFT JOIN produce?", "Add the matching pairs and the unmatched left rows."],
  [/^窗口按值降序为 ([\d、]+)。最后一项的 RANK？$/, "The window values in descending order are $1. What is the last value’s RANK?", "Tied rows occupy their actual positions and can leave a gap in the ranks."],
  [/^TP=(\d+)、FP=(\d+)、FN=(\d+)，求 F1。$/, "The confusion counts are TP=$1, FP=$2, and FN=$3. Find F1.", "Use the ratio 2TP divided by 2TP plus FP plus FN."],
  [/^单个观测 x=(\d+)，标签 1，当前 w=b=0。二元交叉熵对 w 的导数是多少？$/, "For one observation x=$1 with label 1 and w=b=0, find the derivative of binary cross-entropy with respect to w.", "The predicted probability is 1/2. Multiply the prediction error by x."],
  [/^直线经过 \(0,(\d+)\) 与 \(2,(\d+)\)，求 x=(\d+) 的预测。$/, "A line passes through (0,$1) and (2,$2). Predict its value at x=$3.", "Read the intercept and calculate the slope from the two points."],
  [/^隐藏值 0，输出权重 (\d+)，预测 0.5，标签 1，输入 (\d+)。求一层权重梯度。$/, "The tanh hidden activation is 0, the output weight is $1, the predicted probability is 0.5, the label is 1, and the input is $2. Find the gradient of the first-layer weight.", "The derivative of tanh is 1 at zero preactivation."],
  [/^回归 KNN 最近两个邻居的目标分别 (\d+) 与 (\d+)，等权预测是多少？$/, "The two nearest neighbors have targets $1 and $2. What is the equal-weight KNN regression prediction?", "Take the mean of the neighbors’ targets."],
  [/^两个候选的未归一化 Gibbs 权重为 (\d+) 与 (\d+)。第一个候选的概率？$/, "The unnormalized Gibbs weights are $1 and $2. Find the probability of the first candidate.", "Divide the first weight by the sum of the two positive weights."],
  [/^单簇已有观测 (\d+)、(\d+)。求更新后的质心。$/, "One cluster contains observations $1 and $2. Compute the updated centroid.", "The sample mean minimizes the sum of squared distances to the center."],
  [/^规则链共有 (\d+) 个不同事实，每个推出下一项。只给第一个事实，能新增多少项？$/, "A chain contains $1 distinct facts, each implying its successor. Starting with only the first fact, how many additional facts can be derived?", "Follow the rule chain from the given fact."],
  [/^四邻域单位网格，无障碍，从 \(0,0\) 到 \(([\d,]+)\) 需要多少步？$/, "On an obstacle-free unit grid with four-neighbor moves, how many steps are needed from (0,0) to ($1)?", "Count the horizontal and vertical moves separately to obtain the attainable lower bound."],
  [/^深度 2 的二叉树叶按序 (\d+),(\d+),(\d+),(\d+)，根为 MAX，求极小极大值。$/, "A depth-2 binary tree with MAX at the root has leaf values $1, $2, $3, and $4 in order. Find the minimax value.", "Take the minimum within each pair, then the maximum of the two results."],
];

export function englishDataVariant(question: Question | undefined): Question | undefined {
  if (!question) return question;
  const match = dataPatterns.find(([pattern]) => pattern.test(question.prompt));
  if (!match) return question;
  const [pattern, prompt, explanation] = match;
  return {
    ...question,
    prompt: question.prompt.replace(pattern, prompt).replaceAll("、", ", "),
    explanation,
    hint: "State the statistic, rule, or boundary condition used at each step.",
  };
}
