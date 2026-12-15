import { maxSelection } from "../../ai/immersionProtocol";
import type { VocabularyDomain } from "../../content/immersion/vocabulary";

export type ReadingSelection = {
  text: string;
  topic: string;
  domain: VocabularyDomain;
  revision: string;
  blocks: string[];
  formulas: string[];
  rect: DOMRect;
  source: HTMLElement;
  context?: string;
};

const readingBlock = "[data-immersion-block]";
const universityBlock = "[data-immersion-block], p, li, dd, dt, td, th, blockquote, figcaption, h1, h2, h3, h4, summary";
const excluded = "input, textarea, select, button, a, pre, code, [role='textbox'], [contenteditable], [hidden], [inert], [aria-hidden=true], .cm-editor, .teaching-math-scroll, .teaching-math-inline, [data-immersion-exclude]";

function textElement(node: Node) {
  return node instanceof Element ? node : node.parentElement;
}

export function captureSelection(selection: Selection | null): ReadingSelection | null {
  if (!selection || selection.isCollapsed || selection.rangeCount !== 1) return null;
  const range = selection.getRangeAt(0);
  const first = textElement(range.startContainer), last = textElement(range.endContainer);
  if (!first || !last || first.closest(excluded) || last.closest(excluded)) return null;
  const root = first.closest<HTMLElement>("[data-immersion-reading]");
  const rootTo = last.closest<HTMLElement>("[data-immersion-reading]");
  if (!root || root !== rootTo || !root.dataset.immersionTopic || !root.dataset.immersionDomain) return null;
  const isUniversity = root.dataset.immersionReading === "university-en1";
  const blockSelector = isUniversity ? universityBlock : readingBlock;
  const from = first.closest<HTMLElement>(blockSelector), to = last.closest<HTMLElement>(blockSelector);
  if (!from || !to || from.closest("[data-immersion-reading]") !== root || to.closest("[data-immersion-reading]") !== root) return null;

  const candidates = [...root.querySelectorAll<HTMLElement>(blockSelector)].filter(block => (
    block.closest("[data-immersion-reading]") === root
    && !block.closest(excluded + ", details:not([open])")
    && block.getClientRects().length > 0
    && getComputedStyle(block).visibility === "visible"
  ));
  if (!candidates.includes(from) || !candidates.includes(to)) return null;
  const rawBlocks = candidates.slice(candidates.indexOf(from), candidates.indexOf(to) + 1);
  const blocks = isUniversity && rawBlocks.length > 1
    ? rawBlocks.filter(block => !rawBlocks.some(other => other !== block && block.contains(other)))
    : rawBlocks;
  if (!blocks.length || blocks.length > 20) return null;
  const formulas: string[] = [];
  const text = blocks.map(block => {
    const part = document.createRange();
    part.selectNodeContents(block);
    if (block === from) part.setStart(range.startContainer, range.startOffset);
    if (block === to) part.setEnd(range.endContainer, range.endOffset);
    const contents = part.cloneContents();
    for (const formula of contents.querySelectorAll<HTMLElement>("[data-immersion-formula]")) {
      formulas.push(formula.dataset.immersionFormula ?? "");
      formula.replaceWith("«MATH_" + formulas.length + "»");
    }
    contents.querySelectorAll(excluded).forEach(element => element.remove());
    return contents.textContent?.replace(/\s+/g, " ").trim() ?? "";
  }).join("\n");
  if (!/[A-Za-z]/.test(text) || text.length > maxSelection) return null;
  const words = text.replace(/«MATH_[0-9]+»/g, "");
  if ((words.match(/\p{Script=Han}/gu)?.length ?? 0) * 2 > (words.match(/[A-Za-z]/g)?.length ?? 0)) return null;

  const rect = [...range.getClientRects()].find(box => box.width > 0 && box.bottom > 0 && box.top < window.innerHeight) ?? range.getBoundingClientRect();
  return {
    text, topic: root.dataset.immersionTopic, domain: root.dataset.immersionDomain as VocabularyDomain,
    revision: root.dataset.immersionReading ?? "", blocks: blocks.map(block => block.dataset.immersionBlock ?? ""),
    formulas, rect, source: from,
    context: from.textContent?.replace(/\s+/g, " ").trim().slice(0, 500),
  };
}
