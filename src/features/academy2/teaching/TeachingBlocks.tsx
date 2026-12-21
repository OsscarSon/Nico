import { CopyFormula,Favorite } from "../study/reading";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link } from "../../../app/router";
import { Markdown } from "../../../ai/markdown";
import { knowledgeLink } from "../../../content/academy2/knowledgeRegistry";
import type { TeachingBlock } from "../../../content/academy2/teaching/schema";
import { MathText, RichText } from "./math";
import { TranslatableParagraph } from "./paragraphTranslate";

const PythonExample = lazy(() => import("./TeachingPython"));
type Interactives = Readonly<Record<string, () => ReactNode>>;
const rich = (text: string) => <RichText text={text} />;
type Steps = Extract<TeachingBlock, { type: "sequence" }>["steps"];
function StepList({ steps, anchor }: { steps: Steps; anchor?: string }) {
  return (
    <ol className="teaching-steps">
      {steps.map((step, index) => (
        <li key={index}>
          <strong>{step.title}</strong>
          <p data-immersion-block={anchor && anchor + "-step-" + (index + 1)} tabIndex={anchor ? -1 : undefined}>{rich(step.body)}</p>
          {step.formula && <MathText latex={step.formula} display />}
        </li>
      ))}
    </ol>
  );
}
function Example({
  example, anchor, english,
}: {
  anchor: string;
  english: boolean;
  example: Extract<TeachingBlock, { type: "example" }>;
}) {
  const stats = example.kind === "statistics";
  const caption = (en: string, zh: string) => english ? en : zh;
  const solution = (
    <div data-immersion-exclude={english ? undefined : ""}>
      <StepList steps={example.steps} />
      <p>
        <strong>{stats ? caption("Interpretation", "结果解释") : caption("Answer", "最终答案")} </strong>
        {rich(example.answer)}
      </p>
      <p>
        <strong>{stats ? caption("Limitations", "局限性") : caption("Check", "结果检查")} </strong>
        {rich(example.check)}
      </p>
    </div>
  );
  return (
    <div className="teaching-example">
      <dl>
        <dt>{stats ? caption("Research question", "研究问题") : caption("Goal", "目标")}</dt>
        <dd data-immersion-block={anchor + "-goal"} tabIndex={-1}>{rich(example.goal)}</dd>
        <dt>{stats ? caption("Data and sampling", "数据与抽样条件") : caption("Given", "已知条件")}</dt>
        <dd data-immersion-block={anchor + "-given"} tabIndex={-1}>{rich(example.given)}</dd>
        {example.assumptions && (
          <>
            <dt>{caption("Assumptions", "模型假设")}</dt>
            <dd data-immersion-block={anchor + "-assumptions"} tabIndex={-1}>{rich(example.assumptions)}</dd>
          </>
        )}
        <dt>{stats ? caption("Method", "方法选择") : caption("Formula or theorem", "公式或定理")}</dt>
        <dd>{rich(example.method)}</dd>
      </dl>
      {example.reveal ? (
        <details>
          <summary>{caption("Show worked solution", "展开逐步解答")}</summary>
          {solution}
        </details>
      ) : (
        solution
      )}
    </div>
  );
}
const tones = {
  definition: "定义",
  theorem: "定理",
  warning: "重点提醒",
  mistake: "误区与反例",
  term: "术语",
  application: "实际应用",
} as const;
const exampleLabels = {
  basic: "基础",
  standard: "标准",
  variant: "变式",
  application: "应用",
  challenge: "挑战",
  correction: "纠错",
} as const;
type BlockProps = {
  item: TeachingBlock;
  widgets: Interactives;
  level: number;
  sectionClass?: string;
  topic?: string;
  anchor: string;
  english: boolean;
};
function Block({ item, widgets, level, sectionClass, topic, anchor, english }: BlockProps) {
  const Heading = `h${Math.min(level, 6)}` as "h2" | "h3" | "h4" | "h5" | "h6";
  switch (item.type) {
    case "section":
      return (
        <section
          className={
            sectionClass
              ? "teaching-section " + sectionClass
              : "teaching-section"
          }
        >
          <Heading>{item.title}</Heading>
          <BlockList blocks={item.blocks} widgets={widgets} level={level + 1} topic={topic} prefix={anchor} english={english} />
        </section>
      );
    case "disclosure":
      return (
        <details className="teaching-disclosure">
          <summary>{item.title}</summary>
          <BlockList blocks={item.blocks} widgets={widgets} level={level + 1} topic={topic} prefix={anchor} english={english} />
        </details>
      );
    case "paragraph":
      return english ? (
        <TranslatableParagraph text={item.body} anchor={anchor} />
      ) : (
        <p data-immersion-block={anchor} tabIndex={-1}>{rich(item.body)}</p>
      );
    case "math":
      return (
        <figure className="teaching-formula" id={topic?anchor:undefined}>
          <MathText latex={item.latex} display />
          {item.caption && <figcaption data-immersion-block={anchor + "-caption"} tabIndex={-1}>{rich(item.caption)}</figcaption>}
          {topic&&<div className="study-tools"><CopyFormula latex={item.latex}/><Favorite item={{kind:"formula",topic,anchor,title:item.caption??"Formula",text:item.latex}}/></div>}
        </figure>
      );
    case "note":
      return (
        <aside className="teaching-note" data-tone={item.tone}>
          <Heading>
            {tones[item.tone]} · {item.title}
          </Heading>
          {english ? (
            <TranslatableParagraph text={item.body} anchor={anchor} />
          ) : (
            <p data-immersion-block={anchor} tabIndex={-1}>{rich(item.body)}</p>
          )}
        </aside>
      );
    case "sequence":
      return (
        <section>
          <Heading>{item.title}</Heading>
          <p data-immersion-block={anchor + "-strategy"} tabIndex={-1}>{rich(item.strategy)}</p>
          <StepList steps={item.steps} anchor={anchor} />
          {item.check && <p>{rich(item.check)}</p>}
        </section>
      );
    case "example":
      return (
        <section id={topic?anchor:undefined}>
          <Heading>
            {english ? item.title : exampleLabels[item.level] + "例题 · " + item.title}
          </Heading>
          <Example example={item} anchor={anchor} english={english} />
          {topic&&<Favorite item={{kind:"example",topic,anchor,title:item.title}}/>}
        </section>
      );
    case "table":
      return (
        <section>
          <Heading>{item.title}</Heading>
          <div
            className="teaching-table"
            role="region"
            aria-label={item.title}
            tabIndex={0}
          >
            <table>
              <caption className="sr-only">{item.title}</caption>
            <thead>
              <tr>
                {item.columns.map((column, i) => (
                  <th scope="col" key={i}>
                    {rich(column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {item.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{rich(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </section>
      );
    case "image":
      return (
        <figure className="teaching-image">
          <img
            src={import.meta.env.BASE_URL + item.src}
            alt={item.alt}
            loading="lazy"
            decoding="async"
          />
          {item.caption && <figcaption data-immersion-block={anchor + "-caption"} tabIndex={-1}>{rich(item.caption)}</figcaption>}
        </figure>
      );
    case "interactive":
      return widgets[item.id] ? (
        <details>
          <summary>{item.title}</summary>
          <MountOnOpen render={widgets[item.id]!} />
        </details>
      ) : null;
    case "code":
      return (
        <section className="teaching-code">
          <Heading>
            {item.title} ·{" "}
            {item.language === "cpp" ? "C++" : item.language.toUpperCase()}
          </Heading>
          <pre tabIndex={0}>
            <code>{item.code}</code>
          </pre>
          {item.expected && (
            <>
              <p>Example output</p>
              <pre tabIndex={0}>{item.expected}</pre>
            </>
          )}
          {item.runnable && (
            <details>
              <summary>Edit and run Python in the browser</summary>
              <MountOnOpen
                render={() => (
                  <Suspense fallback={<p role="status">Loading the code editor…</p>}>
                    <PythonExample initial={item.code} />
                  </Suspense>
                )}
              />
            </details>
          )}
        </section>
      );
    case "markdown":
      return <Markdown text={item.body} />;
    case "links":
      return (
        <section>
          <Heading>{item.title}</Heading>
          <ul className="a2-link-list">
            {item.topics.map((topic) => (
              <li key={topic.id}>
                <Link to={knowledgeLink(topic.id)}>{topic.title} ↗</Link>
              </li>
            ))}
          </ul>
        </section>
      );
    case "summary":
      return (
        <section>
          <Heading>Summary</Heading>
          <ul>
            {item.points.map((point, i) => (
              <li key={i} data-immersion-block={anchor + "-point-" + (i + 1)} tabIndex={-1}>{rich(point)}</li>
            ))}
          </ul>
        </section>
      );
    case "references":
      return (
        <section>
          <Heading>Textbooks and references</Heading>
          <ul className="a2-link-list">
            {item.items.map((source, i) => (
              <li key={i}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.title} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      );
  }
}

function MountOnOpen({ render }: { render: () => ReactNode }) {
  const marker = useRef<HTMLSpanElement>(null);
  const [mount, setMount] = useState(false);
  useEffect(() => {
    const details = marker.current?.parentElement;
    if (!(details instanceof HTMLDetailsElement)) return;
    const sync = () => {
      if (details.open) setMount(true);
    };
    sync();
    details.addEventListener("toggle", sync);
    return () => details.removeEventListener("toggle", sync);
  }, []);
  return (
    <>
      <span hidden ref={marker} />
      {mount && render()}
    </>
  );
}
export function BlockList({
  blocks,
  widgets = {},
  level = 2,
  sectionClass,
  topic,
  prefix="advanced",
  start=0,
  english=false,
}: {
  blocks: TeachingBlock[];
  widgets?: Interactives;
  level?: number;
  sectionClass?: string;
  topic?: string;
  prefix?: string;
  start?: number;
  english?: boolean;
}) {
  return (
    <>
      {blocks.map((item, i) => (
        <Block
          key={i}
          item={item}
          widgets={widgets}
          level={level}
          sectionClass={sectionClass}
          topic={topic}
          anchor={prefix+"-"+(start+i+1)}
          english={english}
        />
      ))}
    </>
  );
}
