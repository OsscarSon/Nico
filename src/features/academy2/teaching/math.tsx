import { Fragment, useContext, useEffect, useState, type ComponentType } from "react";
import { parseInlineFormatting, splitDisplayFormula } from "./formulaLayout";
import { splitHighlightedTerms, TermHighlightContext } from "./termHighlight";

export type MathProps = { latex: string; display?: boolean };
let renderer: ComponentType<MathProps> | undefined;
let loading: ReturnType<typeof importRenderer> | undefined;
function importRenderer() {
  return import("./katexRenderer").then(
    (module) => (renderer = module.KatexRenderer),
  );
}

export function MathText({ latex, display = false }: MathProps) {
  const [Render, setRender] = useState(() => renderer);
  useEffect(() => {
    if (Render) return;
    let active = true;
    loading ??= importRenderer();
    loading
      .then((component) => {
        if (active) setRender(() => component);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [Render]);
  const render = (source: string, key?: number) => Render ? (
    <Render key={key} latex={source} display={display} />
  ) : (
    <code key={key} className="teaching-math-text">{source}</code>
  );
  return display ? (
    <div
      className="teaching-math-scroll"
      tabIndex={0}
      role="region"
      aria-label="数学公式，可横向滚动"
    >
      {splitDisplayFormula(latex).map((part, index) => render(part, index))}
    </div>
  ) : (
    <span className="teaching-math-inline" data-immersion-formula={latex}>{render(latex)}</span>
  );
}

export function RichText({ text }: { text: string }) {
  const highlight = useContext(TermHighlightContext);
  // Preserve `code` spans before splitting $...$ math so Excel refs like `=$A2*B$1` never render as KaTeX.
  const segments = text.split(/(`[^`\r\n]+?`)/g);
  return (
    <>
      {segments.map((segment, segIdx) => {
        if (segment.startsWith("`") && segment.endsWith("`") && segment.length > 2) {
          return <code key={segIdx} className="inline-code">{segment.slice(1, -1)}</code>;
        }
        const tokens = segment.split(/(?<!\\)\$([^$\r\n]+?)(?<!\\)\$/g);
        return (
          <Fragment key={segIdx}>
            {tokens.map((token, index) =>
              index % 2 ? (
                <MathText key={index} latex={token} />
              ) : (
                <Fragment key={index}>
                  {parseInlineFormatting(token.replace(/\\\$/g, "$")).map((seg, sIdx) =>
                    seg.kind === "bold" ? (
                      <strong key={sIdx}>{seg.value}</strong>
                    ) : seg.kind === "code" ? (
                      <code key={sIdx} className="inline-code">{seg.value}</code>
                    ) : highlight.enabled && highlight.terms.length > 0 ? (
                      <Fragment key={sIdx}>
                        {splitHighlightedTerms(seg.value, highlight.terms).map((part, hIdx) =>
                          part.kind === "term" ? (
                            <span
                              key={hIdx}
                              role="button"
                              tabIndex={0}
                              className="uni-term-hint"
                              title={`${part.item.zh} · Click for explanation`}
                              onClick={() => highlight.onSelect(part.item)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  highlight.onSelect(part.item);
                                }
                              }}
                            >
                              {part.value}
                            </span>
                          ) : (
                            <Fragment key={hIdx}>{part.value}</Fragment>
                          ),
                        )}
                      </Fragment>
                    ) : (
                      <Fragment key={sIdx}>{seg.value}</Fragment>
                    ),
                  )}
                </Fragment>
              ),
            )}
          </Fragment>
        );
      })}
    </>
  );
}
