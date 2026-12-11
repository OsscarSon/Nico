import type { Phase } from "../academy2/model";

export const phaseIntroductions: Record<Phase, string> = {
  foundation: "Start with the shared language of mathematics, data, programming, and computing.",
  intermediate: "Connect core university topics and learn to break down and solve practical problems.",
  advanced: "Explore theory, production systems, and research, with electives that match your interests.",
};

export const originalPathTitles: Readonly<Record<string, string>> = {
  A: "Computers and Networks", B: "Programming and the Web", C: "AI and Prompting",
  D: "Game Development", E: "Spreadsheets and Data", F: "Hardware and Robotics", M: "Mathematics",
};

export const badgeCopy: Readonly<Record<string, readonly [name: string, requirement: string]>> = {
  "first-bit": ["First Bit", "Complete the first lesson."],
  "streak-7": ["Seven-Day Streak", "Study for seven consecutive days."],
  gatekeeper: ["Gatekeeper", "Complete the logic gate unit (A03 and A04)."],
  "packet-pilot": ["Packet Pilot", "Complete the networking unit (A09 through A17)."],
  "prompt-smith": ["Prompt Smith", "Complete the prompt unit on path C."],
  "agent-builder": ["Assistant Builder", "Complete the AI assistant project on path C."],
  "formula-wizard": ["Formula Wizard", "Complete the formulas unit on path E."],
  "game-maker": ["Game Maker", "Complete the game project on path D."],
};

export const pathIntroductions: Readonly<Record<string, string>> = {
  "data-science": "Build mathematical and Python skills, analyze data with SQL, then study modeling and data pipelines.",
  "artificial-intelligence": "Use mathematics, probability, and algorithms to build, evaluate, and deploy intelligent systems.",
  "computer-science": "Connect discrete mathematics and program reasoning with systems, algorithms, and software engineering.",
  "data-engineering": "Combine Python, SQL, and systems knowledge to build data pipelines that can run reliably.",
  "software-engineering": "Progress from programming and the web to teamwork, application architecture, and production observability.",
  statistics: "Start with mathematics and probability, then work through statistical inference, Bayesian modeling, and causal analysis.",
};

export const pathTopicNames: Readonly<Record<string, string>> = {
  数学: "Mathematics", 统计学: "Statistics", 数据分析: "Data Analysis", 机器学习: "Machine Learning",
  数据工程: "Data Engineering", 概率论: "Probability", 算法: "Algorithms", 深度学习: "Deep Learning",
  离散数学: "Discrete Mathematics", 编程: "Programming", 数据结构: "Data Structures", 计算理论: "Theory of Computation",
  计算机系统: "Computer Systems", 软件工程: "Software Engineering", 分布式系统: "Distributed Systems",
  数据库: "Databases", 数据管道: "Data Pipelines", 云平台: "Cloud Platforms", 软件设计: "Software Design",
  系统架构: "System Architecture", 微积分: "Calculus", 线性代数: "Linear Algebra", 统计推断: "Statistical Inference",
  统计建模: "Statistical Modeling", 贝叶斯: "Bayesian Statistics", 因果推断: "Causal Inference",
  人工智能: "Artificial Intelligence", 数据科学: "Data Science", 其它领域: "Other subjects",
};

export const originalPathIntroductions: Readonly<Record<string, string>> = {
  A: "Follow information from bits to a complete web request.",
  B: "Write your first program, then build and publish your own web page.",
  C: "Give AI clear instructions and assess the results.",
  D: "Go from the game loop to your first scene in Unity.",
  E: "Use formulas, scripts, and AI to automate repetitive work.",
  F: "Connect software with the physical world.",
  M: "Understand the mathematics behind computing.",
};
