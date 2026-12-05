import { lazy,Suspense,useId, useState, type FormEvent } from "react";
import type { Question } from "../../../content/academy2/teaching/schema";
import {
  evaluate, readNumber,
  type Response,
} from "../../../grading/academy2/teaching/questions";
import { RichText } from "./math";

const EnglishFeedback = lazy(() => import("../../immersion/EnglishFeedback"));
const ProgramQuestion=lazy(()=>import("./ProgramQuestion"));

const captions = {
  concept: "概念",
  calculation: "计算",
  application: "应用",
  analysis: "分析",
  transfer: "迁移",
};
export function QuestionCard({
  question,
  topic,
  english = false,
  last,
  onAttempt,
}: {
  question: Question;
  topic?: string;
  english?: boolean;
  last?: boolean;
  onAttempt?: (response: Response) => void;
}) {
  const caption = (en: string, zh: string) => english ? en : zh;
  const englishLevel = { concept: "Concept", calculation: "Calculation", application: "Application", analysis: "Analysis", transfer: "Transfer" };
  const [submitted, setSubmitted] = useState<ReturnType<typeof evaluate>>();
  const [response, setResponse] = useState<Response>("");
  const name = useId();
  const [step,setStep]=useState(0);
  const [stepFeedback,setStepFeedback]=useState("");
  const values=Array.isArray(response)?response:[];
  const change=(i:number,v:string)=>setResponse(previous=>{ const next=Array.isArray(previous)?[...previous]:[]; next[i]=v;return next; });
  if(question.type==="program")return <Suspense fallback={<p role="status">{caption("Loading the programming task…", "加载编程题…")}</p>}><ProgramQuestion question={question} english={english} last={last} onAttempt={onAttempt}/></Suspense>;
  function handle(event: FormEvent) {
    event.preventDefault();
    const result = evaluate(question, response);
    setSubmitted(result);
    if (result.status === "correct" || result.status === "incorrect")
      onAttempt?.(response);
  }
  return (
    <form onSubmit={handle} lang={english ? "en" : "zh-Hans"}>
      <fieldset>
        <legend>
          {english ? englishLevel[question.level] : captions[question.level]}
          {last !== undefined && <small> · {last ? caption("Correct", "已答对") : caption("Review needed", "待复核")}</small>}
        </legend>
        <p id={name + "-prompt"} data-immersion-block={"practice-" + question.id} tabIndex={-1}>
          <RichText text={question.prompt} />
        </p>
        {question.type === "number" && (
          <p>
            <small>
              {english ? `Use a decimal${question.allowFraction ? ", a fraction" : ""}${question.allowPercent ? ", or a percentage" : ""}.`
                : `可输入小数${question.allowFraction ? "或分数" : ""}${question.allowPercent ? "，也可输入百分比" : ""}。`}
            </small>
          </p>
        )}
        {question.type==="matrix"? <label>{caption("Matrix answer (commas between entries, semicolons or newlines between rows)", "矩阵答案（逗号分隔元素，分号或回车分行）")}<textarea required rows={3} maxLength={600} onChange={e=>setResponse(e.target.value)} /></label> :
          question.type==="order"||question.type==="match" ? <div className="study-answer-fields">
            {(question.type==="order"?question.options.map((_,i)=>english ? "Step " + (i + 1) : "第 " + (i + 1) + " 步"):question.rows.map(row=>row.label)).map((label,i)=><label key={i}>{label}
              <select required value={values[i]??""} onChange={e=>change(i,e.target.value)}><option value="">{caption("Select an option", "请选择")}</option>
                {question.options.map(option=><option value={option.id} key={option.id}>{option.label}</option>)}
              </select></label>)}
          </div> :
          question.type==="fields"||question.type==="steps" ? <div className="study-answer-fields">{question.fields.slice(0,question.type==="steps"?step+1:undefined).map((field,i)=><label key={i}>{field.label}
            <input required value={values[i]??""} disabled={question.type==="steps"&&i<step} onChange={e=>change(i,e.target.value)}/></label>)}
            {question.type==="steps"&&step<question.fields.length-1&&<button type="button" className="btn secondary" onClick={()=>{
              const value=readNumber(values[step]??"",{fraction:true,percent:true}),field=question.fields[step]!;
              if(value===null||Math.abs(value-field.answer)>field.tolerance)setStepFeedback(field.hint);
              else {setStep(step+1);setStepFeedback("");}
            }}>{caption("Check step", "核对本步")}</button>}
            {stepFeedback&&<p role="status">{stepFeedback}</p>}
          </div> :
          question.type === "multi" ? (
          question.options.map((option) => (
            <label className="teaching-option" key={option.id}>
              <input
                type="checkbox"
                name={name}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setResponse((current) => {
                    const ids = Array.isArray(current) ? current : [];
                    return checked
                      ? [...ids, option.id]
                      : ids.filter((id) => id !== option.id);
                  });
                }}
              />
              <RichText text={option.label} />
            </label>
          ))
        ) : question.type === "single" ? (
          question.options.map((option) => (
            <label className="teaching-option" key={option.id}>
              <input
                required
                type="radio"
                name={name}
                onChange={() => setResponse(option.id)}
              />
              <RichText text={option.label} />
            </label>
          ))
        ) : question.type === "boolean" ? (
          [true, false].map((value) => (
            <label className="teaching-option" key={String(value)}>
              <input
                required
                type="radio"
                name={name}
                onChange={() => setResponse(value)}
              />
              {value ? caption("True", "正确") : caption("False", "错误")}
            </label>
          ))
        ) : question.type === "open" ? (
          <textarea
            required
            rows={4}
            maxLength={4000}
            aria-label={caption("Your argument", "写下你的论证")}
            aria-describedby={name + "-prompt"}
            onChange={(event) => setResponse(event.target.value)}
          />
        ) : (
          <input
            required
            maxLength={350}
            aria-label={
              question.type === "vector" ? caption("Vector answer, separated by commas", "向量答案，用逗号分隔") : caption("Answer", "答案")
            }
            aria-describedby={name + "-prompt"}
            onChange={(event) => setResponse(event.target.value)}
          />
        )}
      </fieldset>
      <button className="btn secondary" type="submit" disabled={question.type==="steps"&&step<question.fields.length-1}>
        {question.type === "open" ? caption("Review with the checklist", "按检查点自行复核") : caption("Submit answer", "提交答案")}
      </button>
      {submitted && (
        <div
          className={
            "feedback " +
            (submitted.status === "correct"
              ? "ok"
              : submitted.status === "review"
                ? ""
                : "bad")
          }
          role="status"
        >
          <RichText text={english && submitted.status === "invalid" ? "Check the input format and try again." : submitted.message} />
          {submitted.status === "review" && question.type === "open" && (
            <ul>
              {question.checkpoints.map((point) => (
                <li key={point}>
                  <RichText text={point} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {question.type === "open" && topic && typeof response === "string" && response.trim() && /[A-Za-z]{2}/.test(response) && (
        <Suspense fallback={null}>
          <EnglishFeedback topic={topic} task={question.prompt} answer={response} />
        </Suspense>
      )}
    </form>
  );
}
