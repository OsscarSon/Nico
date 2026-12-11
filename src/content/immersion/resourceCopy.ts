export const timelineCopy: Readonly<Record<string, readonly [period: string, description: string]>> = {
  "SPM 后的假期": ["Break after SPM", "Python, functions, vectors, and descriptive statistics"],
  "2027 高三上半年": ["First half of senior year, 2027", "Probability, basic algorithms, SQL, and introductory linear algebra"],
  统考备考期间: ["While preparing for the UEC", "Prioritize exam preparation and use Nico Academy to review"],
  统考结束后: ["After the UEC", "pandas, calculus, data structures, and statistical inference"],
  大学入学前: ["Before university", "Machine learning basics and a complete data analysis project"],
  大学一至二年级: ["University years 1 and 2", "Complete the intermediate core courses"],
  大学三年级以后: ["University year 3 onward", "Explore advanced courses and specialized research"],
};

export const resourceSubjects: Readonly<Record<string, string>> = {
  计算机科学与编程基础: "Foundations of computer science and programming",
  "线性代数、微积分、算法、概率": "Linear algebra, calculus, algorithms, and probability",
  机器学习: "Machine learning",
  深度学习与计算机视觉: "Deep learning and computer vision",
  自然语言处理: "Natural language processing",
  数据科学基础: "Data science foundations",
  数据科学原理与技术: "Principles and techniques of data science",
  概率与统计学: "Probability and statistics",
  数据库系统: "Database systems",
  计算机科学开放学习路线: "Open computer science curriculum",
  操作系统: "Operating systems",
  计算机底层原理: "Computer architecture and implementation",
  深度学习理论与实践: "Deep learning theory and practice",
  计算机科学课程框架: "Computer science curriculum framework",
  人工智能本科参考体系: "Undergraduate AI curriculum reference",
};

export const teachingDetails: Readonly<Record<string, string>> = {
  Concept: "Definitions, concepts, and practical uses",
  Theory: "Mathematical principles, derivations, and proofs",
  Visualization: "Diagrams, animations, and interactive demonstrations",
  "Worked Example": "Complete derivations and problem-solving steps",
  Implementation: "Implement the underlying ideas yourself",
  "Library Practice": "Use specialized libraries and tools",
  "Interactive Lab": "Run an experiment and inspect its output",
  Exercises: "Foundational, applied, and challenge problems",
  Assessment: "Check understanding and practical skills",
  "Common Mistakes": "Identify the reasoning behind common errors",
  References: "Open courses, textbooks, and research papers",
  Project: "Apply the material in an artifact someone else can verify",
};

export const roadmapCopy: Readonly<Record<string, readonly [title: string, detail: string, status: string]>> = {
  P0: ["Curriculum structure", "Ten subjects, 30 courses, a hierarchy of prerequisites, and the original lessons.", "Structure in place"],
  P1: ["Mathematics and statistics", "Build foundation and intermediate courses alongside math and statistics experiments.", "Initial labs available"],
  P2: ["Algorithms", "Expand Algorithm Arena from data structures and algorithm design to computation theory.", "Initial labs available"],
  P3: ["Data science and machine learning", "Develop the database, statistical modeling, and model training tools.", "Foundation and intermediate courses and both workbenches available"],
  P4: ["Advanced university courses", "Deep learning, advanced statistics, distributed systems, and research methods.", "Core lessons and labs available. New lessons await pilot review."],
  P5: ["Specialized applications", "Games, graphics, hardware, scientific computing, and other electives.", "50 draft topics available across three stages"],
};
