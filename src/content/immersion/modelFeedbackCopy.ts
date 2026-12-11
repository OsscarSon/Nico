const feedback: Readonly<Record<string, string>> = {
  "线性 hinge loss；把间隔映射成排序分数，概率未校准。": "Linear hinge loss. The margin is mapped to a ranking score, which is uncalibrated as a probability.",
  "批量交叉熵梯度和 L2 惩罚。": "Uses the full-batch cross-entropy gradient with an L2 penalty.",
  "批量均方误差梯度。偏置不参加惩罚。": "Uses the full-batch mean squared error gradient. The intercept is excluded from the penalty.",
  "欧氏距离对所有训练点排序。输出邻居标签的平均。": "Ranks the training points by Euclidean distance and averages the selected neighbors' labels.",
  "类条件高斯与独立性假设。每个类的方差下限为 10⁻⁶。": "Assumes Gaussian features that are conditionally independent given the class. Each class-conditional feature variance is floored at 10⁻⁶.",
  "叶子返回正类比率。二元标签下平方误差分裂与 Gini 分裂给出相同排序。": "Leaves return their positive-class fraction. With binary labels, squared-error and Gini split criteria rank candidates in the same order.",
  "二分类梯度提升。树拟合 log-loss 的负梯度，每轮缩减步长。": "Gradient boosting for binary classification. Each tree fits the negative gradient of log loss, and each update is scaled by the learning rate.",
  "Lloyd 迭代。空簇保留旧中心。曲线记录簇内平方距离，可能收敛到局部最优。": "Lloyd's algorithm keeps the old center of an empty cluster. The curve tracks the within-cluster sum of squared distances. The algorithm can converge to a local optimum.",
  "凝聚层次聚类使用平均连接。曲线记录每轮合并距离。": "Agglomerative clustering uses average linkage. The curve records the distance at each merge.",
  "邻域包含样本自身，−1 表示噪声。边界点按照首次到达归属。": "Each neighborhood includes its own point. A cluster label of −1 indicates noise. A border point is assigned to the first cluster that reaches it.",
  "K 近邻用类别票数占比预测。等票按类别字典顺序决定。": "K-nearest neighbors estimates class probabilities from vote fractions. Ties are resolved by lexicographic class order.",
  "多项逻辑回归。用最大值平移计算 Softmax，在对数域计算交叉熵。L2 惩罚不作用于偏置。": "Multinomial logistic regression. Subtracts the largest logit before computing softmax and evaluates cross-entropy in log space. The L2 penalty excludes the biases.",
  "检查模型参数和切分比例，至少保留 10% 给测试集。": "Check the model parameters and split fractions. Reserve at least 10% for testing.",
  "选择 1–8 个互异数值特征。标签列应单独保留。": "Select 1–8 distinct numeric features and keep the target column separate.",
  "多类别实验需要 2–12 个有效类别。": "The multiclass experiment requires 2–12 valid classes.",
  "回归标签必须为数值。": "Regression targets must be numeric.",
  "特征需为绝对值至多 10¹² 的数值或缺失值。": "Feature values must be missing or numeric with absolute value at most 10¹².",
  "标签需为绝对值至多 10¹² 的数值。": "Numeric targets must have absolute value at most 10¹².",
  "机器学习实验使用 9–600 条带有效标签的记录。": "Use 9–600 observations with valid target values.",
  "每个分类标签至少需要三条数据，确保三个切分都有该类。": "Provide at least three observations per class so the class can appear in all three splits.",
  "拟合数据中有整列缺失值，请更换特征。": "A feature is missing in every row used for fitting. Choose another feature.",
  "训练集每类记录数至少等于折数。": "Each class needs at least as many training observations as there are folds.",
  "泄漏对照不能进入最终评估。": "Disable the data leakage demonstration before running final evaluation.",
  "每个所选特征需要一个可用的输入数值。": "Enter a valid number for each selected feature.",
  "预测超出数值范围。": "The prediction is outside the supported numeric range.",
  "Softmax 需要有限的类别分数。": "Softmax requires finite class scores.",
  "优化发散。请降低学习率或标准化特征。": "Optimization diverged. Try reducing the learning rate or standardizing the features.",
  "优化发散。尝试降低学习率或标准化输入。": "Optimization diverged. Try reducing the learning rate or standardizing the inputs.",
  "优化发散。请降低学习率或标准化输入。": "Optimization diverged. Try reducing the learning rate or standardizing the inputs.",
  "多类别评估需要对齐的有效标签。": "Multiclass evaluation requires aligned arrays of valid labels.",
  "分类评估需要对齐的二元标签和有限分数。": "Classification evaluation requires aligned arrays of binary labels and finite scores.",
  "回归评估需要对齐的有限预测。": "Regression evaluation requires aligned arrays of finite values and predictions.",
  "PCA 需要规则的有限数据矩阵与非负整数分量数。": "PCA requires a rectangular matrix of finite values and a nonnegative integer component count.",
  "PCA 协方差超出数值范围，请缩放输入。": "The PCA covariance exceeds the numeric range. Rescale the inputs.",
  "训练集必须包含正负两类。": "The training set must contain both positive and negative examples.",
  "缺少训练记录。": "There are no training observations.",
  "请选择监督学习模型。": "Select a supervised model.",
  "凝聚聚类最多 180 行。": "Agglomerative clustering supports up to 180 rows.",
  "缺少可聚类的记录。": "There are no observations to cluster.",
  "请选择聚类算法。": "Select a clustering algorithm.",
  "训练失败。": "Training failed.",
};

export function modelFeedbackText(source: string): string {
  if (Object.hasOwn(feedback, source)) return feedback[source]!;
  const forest = /^自助采样，每个结点随机抽取部分特征，平均各树的正类叶比例。树数 (\d+)$/.exec(source);
  if (forest) return `Averages the positive-class leaf fractions from ${forest[1]} bootstrap trees. Each node considers a random subset of features.`;
  const neural = /^单隐藏层 tanh，输出 sigmoid。全部梯度由链式法则逐层计算。隐藏单元 (\d+)$/.exec(source);
  if (neural) return `Uses one tanh hidden layer with ${neural[1]} units and a sigmoid output. Backpropagation applies the chain rule layer by layer.`;
  return source;
}
