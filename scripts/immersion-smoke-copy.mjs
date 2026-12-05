import { readFileSync, readdirSync } from "node:fs";

const directory = new URL("../src/content/immersion/topic-editions/", import.meta.url);
const editions = Object.assign({}, ...readdirSync(directory).filter(name => name.endsWith(".json")).map(name =>
  JSON.parse(readFileSync(new URL(name, directory), "utf8"))));
const fixed = {
  "核验掌握": "Check mastery",
  "检查答案": "Check answer",
  "已掌握": "Mastered",
  "已完成": "Complete",
  "已答对": "Correct",
  "打开课程实验": "Open the lesson experiment",
  "已通过 4 组运行核验。": "Passed 4 test cases.",
  "知识核查": "Concept check",
  "计算练习": "Calculation",
  "分析练习": "Analysis",
  "概念核查": "Concept check",
  "动手计算": "Calculation",
  "概念与计算": "Concept and calculation",
  "应用": "Application",
  "分析": "Analysis",
  "独立迁移核验": "Independent transfer check",
  "迁移核验": "Transfer check",
  "课内实验": "Lesson experiment",
  "生成练习变式": "Generate a practice variant",
  "开启独立参数核验": "Start independent verification",
  "提交答案": "Submit answer",
  "核对本步": "Check step",
  "Python 判题与种子变式": "Python exercises and seeded variants",
  "换一组核验数据": "Try a new verification dataset",
  "运行并检查代码": "Run and check code",
  "已通过 6 组运行核验。": "Passed 6 test cases.",
  "结构化推理与独立变式": "Structured reasoning and independent variants",
  "结构化推理练习": "Structured reasoning",
  "打开原版互动课 ↗": "Open the original interactive lesson ↗",
};

function topicAt(pageOrPath) {
  const url = typeof pageOrPath === "string" ? pageOrPath : pageOrPath.url();
  return /\/(?:topics|lesson)\/([a-z0-9-]+)(?:[?#]|$)/.exec(url)?.[1] ?? url;
}
export const hasSmokeEdition = pageOrPath => Object.hasOwn(editions, topicAt(pageOrPath));
export function smokeCopy(pageOrPath, text) {
  const copy = editions[topicAt(pageOrPath)];
  if (!copy) return text;
  return copy[text] ?? text;
}
export const smokeUi = (pageOrPath, text) => hasSmokeEdition(pageOrPath) ? fixed[text] ?? text : text;
export function smokeTextContaining(pageOrPath, fragment) {
  const copy = editions[topicAt(pageOrPath)];
  const candidates = Object.entries(copy ?? {}).filter(([source]) => source.includes(fragment));
  return candidates.length === 1 ? candidates[0][1] : fragment;
}
export function smokeAnswerLabel(page, label) {
  return hasSmokeEdition(page) ? smokeUi(page, label) + " answer" : label + "答案";
}

const oldLessonMap = new Map(JSON.parse(readFileSync(new URL("../docs/academy-2-1/BASELINE.json", import.meta.url), "utf8")).topics
  .filter(([, legacy]) => legacy).map(([id, legacy]) => [id, legacy]));
const legacyId = page => oldLessonMap.get(topicAt(page)) ?? topicAt(page);
const playerControls = {
  "下一步": "Next step", "上一步": "Previous step", "下一题": "Next question",
  "完成检查": "Finish quiz", "看答案": "Show answer", "你的答案（一个整数）": "Your answer (an integer)",
  "检查答案": "Check answer", "下一课": "Next lesson", "草稿": "Draft",
  "请输入一个整数": "Enter a whole number", "答对了": "Correct", "还不对": "Not quite",
  "第一次就答对": "First attempts correct:", "检查完成": "Quiz complete",
};
export function legacySmokeUi(page, label) {
  const id = legacyId(page);
  return Object.hasOwn(editions, id) || id === "a01-binary" ? playerControls[label] ?? label : label;
}
const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function legacySmokeMatch(page, label) {
  const copy = editions[legacyId(page)];
  if (!copy) return legacySmokeUi(page, label);
  if (typeof label === "string") {
    const alternate = copy[label] ?? legacySmokeUi(page, label);
    return alternate === label ? label : new RegExp("^(?:" + escapeRegExp(label) + "|" + escapeRegExp(alternate) + ")$");
  }
  const matches = Object.entries(copy).filter(([source]) => label.test(source)).map(([, english]) => "^" + escapeRegExp(english));
  return matches.length ? new RegExp("(?:" + [label.source, ...matches].join("|") + ")", label.flags) : label;
}
export function legacySmokeContains(page, content, fragment) {
  if (content.includes(fragment) || content.includes(legacySmokeUi(page, fragment))) return true;
  const copy = editions[legacyId(page)];
  return Object.entries(copy ?? {}).some(([source, target]) => source.includes(fragment) && content.includes(target));
}
