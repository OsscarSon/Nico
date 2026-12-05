import { useRef, useState } from "react";
import type { Question } from "../../../content/academy2/teaching/schema";
import { evaluate, type Response } from "../../../grading/academy2/teaching/questions";
import { parseProgramOutput, programHarness } from "../../../grading/academy2/p15/python";
import { RichText } from "./math";
import TeachingPython from "./TeachingPython";

export default function ProgramQuestion({
  question,
  onAttempt,
  last,
  english = false,
}: {
  question: Extract<Question, { type: "program" }>;
  onAttempt?: (value: Response) => void;
  last?: boolean;
  english?: boolean;
}) {
  const caption = (en: string, zh: string) => english ? en : zh;
  const tag = useRef(""),
    [message, setMessage] = useState("");
  return (
    <section className="study-program">
      <h3>{caption("Programming task", "编程题")} {last && <small>· {caption("Passed", "已通过")}</small>}</h3>
      <p data-immersion-block={"practice-" + question.id} tabIndex={-1}><RichText text={question.prompt} /></p>
      <TeachingPython
        initial={question.starter}
        button={caption("Run and check code", "运行并检查代码")}
        onChangeCode={() => setMessage("")}
        transform={(code) => {
          tag.current = "NICO-" + crypto.randomUUID();
          return programHarness(code, question, tag.current);
        }}
        onResult={(result) => {
          if (result.loadError || result.timedOut || result.stopped || result.error) {
            setMessage(caption("Some tests could not finish. Check the runtime output and try again.", "本次没有完成全部测试。检查运行错误后重试。"));
            return;
          }
          const response = parseProgramOutput(result.stdout, tag.current);
          if (!response) {
            setMessage(caption("Return a finite number.", "请返回有限的数值。"));
            return;
          }
          const outcome = evaluate(question, response);
          setMessage(
            outcome.status === "correct"
              ? caption("Passed " + question.cases.length + " test cases.", "已通过 " + question.cases.length + " 组运行核验。")
              : outcome.message,
          );
          onAttempt?.(response);
        }}
      />
      {message && <p role="status">{message}</p>}
    </section>
  );
}
