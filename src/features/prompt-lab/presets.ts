/**
 * “差指令 vs 好指令”的示例。两条指令要做同一件事，才能公平地比较 AI 的输出。
 * 这些是我们写的示例指令，界面上要标“示例”，不能说是别人写的。
 */
export type Preset = {
  id: string;
  title: string;
  /** 给 AI 点评用的场景说明 */
  scenario: string;
  weak: string;
  strong: string;
};

export const presets: Preset[] = [
  {
    id: "leave-email",
    title: "Write an absence request to a teacher",
    scenario: "A student needs to email their teacher to request an absence.",
    weak: "Write an absence email.",
    strong:
      "You are an assistant who helps students edit emails. Write an absence request to my teacher.\nContext: I have a follow-up appointment on Wednesday morning and will return for afternoon classes.\nFormat: Write four short paragraphs for the greeting, reason, timing, and thanks.\nUse a polite tone and no more than 150 words. Do not invent medical details.",
  },
  {
    id: "explain-dns",
    title: "Explain DNS to a middle school student",
    scenario: "Explain DNS to a middle school student with no networking background.",
    weak: "Explain DNS.",
    strong:
      "You are a networking teacher who uses analogies. Explain DNS to a middle school student.\nFormat: Start with one sentence, give a familiar analogy, then list three points.\nUse no more than 200 words and avoid terms like recursive resolution or authoritative server.",
  },
  {
    id: "meeting-todo",
    title: "Turn meeting notes into action items",
    scenario: "Turn the short meeting notes into action items.",
    weak: "Summarize: Sam files the report by Friday, Taylor confirms the quote with the client next Monday, and I update the schedule by Wednesday.",
    strong:
      "List the action items in a table with task, owner, and deadline columns. If a deadline is missing, write “Not specified”. Do not guess.\nContext: Sam files the report by Friday, Taylor confirms the quote with the client next Monday, and I update the schedule by Wednesday.",
  },
];
