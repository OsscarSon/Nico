/**
 * 把一行里用 \qquad 或 ", \quad" 并列的多个公式拆成多行显示，避免窄屏上横向滚动。
 * 只在最外层（不在花括号、\left…\right 或 \begin…\end 环境内）拆分；拆出的每段去掉结尾逗号。
 * 不带逗号的 \quad（例如附带条件 \quad(n>0)）保持同一行；无法安全拆分时返回原公式。
 */
export function splitDisplayFormula(latex: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let env = 0;
  let start = 0;
  for (let i = 0; i < latex.length; i++) {
    const ch = latex[i];
    if (ch === "\\") {
      if (latex.startsWith("\\begin{", i) || /^\\left(?![a-zA-Z])/.test(latex.slice(i, i + 6))) env++;
      else if (latex.startsWith("\\end{", i) || /^\\right(?![a-zA-Z])/.test(latex.slice(i, i + 7))) env = Math.max(0, env - 1);
      else if (depth === 0 && env === 0 && latex.startsWith("\\qquad", i) && !/[a-zA-Z]/.test(latex[i + 6] ?? "")) {
        parts.push(latex.slice(start, i));
        start = i + 6;
        i += 5;
        continue;
      } else if (
        depth === 0 &&
        env === 0 &&
        latex.startsWith("\\quad", i) &&
        !/[a-zA-Z]/.test(latex[i + 5] ?? "") &&
        /,\s*$/.test(latex.slice(start, i))
      ) {
        parts.push(latex.slice(start, i));
        start = i + 5;
        i += 4;
        continue;
      }
      i++; // 跳过被转义的字符，例如 \{ \}
      continue;
    }
    if (ch === "{") depth++;
    else if (ch === "}") depth = Math.max(0, depth - 1);
  }
  parts.push(latex.slice(start));
  const cleaned = parts
    .map((part) => part.trim().replace(/(?:,|\\,|\\;|\\quad|\s)+$/u, "").trim())
    .filter((part) => part.length > 0);
  return cleaned.length > 1 ? cleaned : [latex];
}

export type InlineSegment = { kind: "text" | "bold" | "code"; value: string };

/**
 * 把非数学段落文本拆成普通文本、**加粗** 与 `行内代码` 片段（绝不使用 innerHTML）。
 * 未闭合的标记保留原样。
 */
export function parseInlineFormatting(text: string): InlineSegment[] {
  const parts = text.split(/(\*\*[^*\r\n]+?\*\*|`[^`\r\n]+?`)/g);
  const result: InlineSegment[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      result.push({ kind: "bold", value: part.slice(2, -2) });
    } else if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      result.push({ kind: "code", value: part.slice(1, -1) });
    } else {
      result.push({ kind: "text", value: part });
    }
  }
  return result;
}
