import { dataProgramText } from "../../../content/immersion/dataProgramCopy";
import { topicEditionTitle } from "../../../content/immersion/topicEditions";
import { englishDataVariant } from "../../../content/immersion/seededQuestions";
import { localizeCoreLesson, localizeExercise, localizeQuestion, localizeStructuredLesson } from "../../../content/immersion/topicCopy";
import type { TopicEdition } from "../../immersion/useTopicEdition";
import { usePreferences } from "../../../preferences/store";
import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "../../../app/router";
import { EmptyState } from "../../../components/ui";
import { findDataLesson } from "../../../content/academy2/data";
import { dataIds, labOf } from "../../../content/academy2/data/registry";
import { dependenciesOf } from "../../../content/academy2/knowledgeGraph";
import {
  knowledgeLink,
  findKnowledge,
} from "../../../content/academy2/knowledgeRegistry";
import { courseLink, getAcademyCourse } from "../../../content/academy2/model";
import type { Question } from "../../../content/academy2/teaching/schema";
import { dataVariant } from "../../../grading/academy2/data/variant";
import {
  beginTopic,
  gradeExercise,
  gradeTopic,
  knowledgeStatus,
  practicePassed,
  recordIndependentVerification,
} from "../../../grading/academy2/p1/progress";
import { compareOutputs } from "../../../grading/academy2/p15/python";
import {
  evaluate,
  recordAnswer,
  type Response,
} from "../../../grading/academy2/teaching/questions";
import {
  updateKnowledge,
  useKnowledgeProgress,
} from "../../../progress/knowledge";
import { LearningStatus, PageHeading, Prerequisites } from "../Curriculum";
import { ReadingTools } from "../study/reading";
import { BlockList } from "../teaching/TeachingBlocks";
import { QuestionCard } from "../teaching/QuestionBank";
import { RichText } from "../teaching/math";
import "../teaching/teaching.css";
import "./data.css";

const Tutor = lazy(() => import("../study/TopicTutor")),
  Python = lazy(() => import("../teaching/TeachingPython"));
const levels = ["概念核查", "动手计算", "分析", "迁移核验"] as const;
const englishLevels = ["Concept check", "Calculation", "Analysis", "Transfer check"] as const;
const index = [0, 1, 2, 3] as const;
function Examples({
  program,
}: {
  program: NonNullable<ReturnType<typeof findDataLesson>>["programming"];
}) {
  const [open, setOpen] = useState(false);
  const [out, setOut] = useState<(string | null)[]>([null, null]);
  if (!program) return null;
  const mark = (i: number, value: string | null) =>
    setOut((current) => current.map((x, j) => (i === j ? value : x)));
  return (
    <details
      className="a2-panel p3-code"
      onToggle={(e) => {
        if (e.currentTarget.open) setOpen(true);
      }}
    >
      <summary>Compare Python from scratch with a library</summary>
      <p>Use the same input in both panels, then repeat the comparison with a new shared input.</p>
      {open && (
        <Suspense fallback={<p role="status">Loading the Python editor…</p>}>
          <div className="a2-two-col">
            {["From Scratch", "Real-world Library"].map((title, i) => (
              <section key={title}>
                <h3>{title}</h3>
                <Python
                  initial={i === 0 ? program.scratch : program.library}
                  packages={i === 1 ? program.packages : undefined}
                  onChangeCode={() => mark(i, null)}
                  onResult={(value) =>
                    mark(
                      i,
                      value.error ||
                        value.loadError ||
                        value.stopped ||
                        value.timedOut ||
                        value.truncated
                        ? null
                        : value.stdout.trim(),
                    )
                  }
                />
              </section>
            ))}
          </div>
        </Suspense>
      )}
      <p role="status">
        {out[0] == null || out[1] == null
          ? "Run both implementations to compare standard output."
          : compareOutputs(out[0], out[1])
            ? "Both runs produced the same result."
            : "The outputs differ. Check the inputs, rounding, and output format."}
      </p>
    </details>
  );
}
export default function DataTopicPage({ id, edition }: { id: string; edition: TopicEdition }) {
  const { showAiLinks } = usePreferences();
  const item = findDataLesson(id);
  const { data, warning } = useKnowledgeProgress();
  const [focus, setFocus] = useState(false),
    [answers, setAnswers] = useState(["", "", "", ""]),
    [feedback, setFeedback] = useState<boolean[]>([]);
  const [variant, setVariant] = useState<Question>(),
    [transfer, setTransfer] = useState<Question>(),
    [seed, setSeed] = useState(1);
  const [showTutor, setShowTutor] = useState(false);
  useEffect(() => {
    if (item) updateKnowledge((state) => beginTopic(state, id, Date.now()));
  }, [id, item]);
  if (!item)
    return (
      <EmptyState
        title="Lesson not found"
        action={<Link to="/courses">Back to the catalogue</Link>}
      >
        Choose a topic.
      </EmptyState>
    );
  const { copy, text } = edition;
  const english = Boolean(copy);
  const caption = (en: string, zh: string) => english ? en : zh;
  const document = english ? localizeStructuredLesson(item.lesson, text) : item.lesson;
  const course = getAcademyCourse(item.course)!,
    seq = dataIds(item.course),
    position = seq.indexOf(id);
  const previous = seq[position - 1],
    next = seq[position + 1];
  const lab = labOf(course.id),
    material = item.material,
    record = data.records[id],
    complete = practicePassed(record);
  const labLink =
    "/lab/" +
    lab +
    "?experiment=" +
    encodeURIComponent(material.lab) +
    "&from=" +
    id;
  const canPractice = Boolean(dataVariant(material.lab, material.recipe, 1));
  function save(source: Question, response: Response, verify = false) {
    const q = english ? localizeQuestion(source, text) : source;
    updateKnowledge((state) => {
      const outcome = evaluate(q, response);
      if (outcome.status !== "correct" && outcome.status !== "incorrect")
        return state;
      const time = Date.now(),
        current = verify
          ? recordIndependentVerification(
              state,
              id,
              outcome.status === "correct",
              time,
            )
          : state;
      return {
        ...current,
        questionBank: {
          ...current.questionBank,
          [id]: recordAnswer(
            current.questionBank?.[id] ?? {},
            q,
            response,
            time,
          ),
        },
      };
    });
  }
  return (
    <article lang={english ? "en" : "zh-Hans"}
      className={
        "a2-page study-anchors p3-lesson" + (focus ? " study-focus" : "")
      }
    >
      <div className="a2-crumbs">
        <Link to={courseLink(item.course, item.module, item.title)}>
          {english ? course.english : course.title}
        </Link>
        <span>/</span>
        <span>
          {course.modules.find((module) => module.id === item.module)?.title}
        </span>
      </div>
      <PageHeading
        title={text(item.title)}
        english={material.english}
        intro={caption("Case studies, experiments, and independent practice", "案例、实验和独立核验")}
      />
      <div className="row">
        <LearningStatus english={english} status={knowledgeStatus(record, Date.now())} />
        <span className="pill draft">Draft · learner trial pending</span>
      </div>
      {warning && <p role="status">{warning}</p>}
      <ReadingTools
        id={id}
        title={text(item.title)}
        focus={focus}
        onFocus={() => setFocus((value) => !value)}
      />
      <div className="p3-reading" id="reading-theory">
        <BlockList
          topic={id}
          english={english}
          sectionClass="a2-panel"
          blocks={document.blocks.slice(0, 2)}
        />
      </div>
      <div className="p3-reading" id="reading-enhanced">
        <BlockList
          topic={id}
          english={english}
          sectionClass="a2-panel"
          start={2}
          blocks={document.blocks.slice(2)}
        />
      </div>
      <section className="a2-panel p3-card" id="reading-lab">
        <h2>{caption("Open the linked experiment", "打开配套实验")}</h2>
        <p>
          {lab === "data"
            ? "Change the data or operation in Data Studio and compare the recalculated output."
            : "Fix the seed and change one condition. Check the derivation, predictions, or metrics."}
        </p>
        <div className="row">
          <Link className="btn" to={labLink}>
            {lab === "data" ? caption("Open Data Studio", "打开 Data Studio") : caption("Open ML Playground", "打开 ML Playground")}
          </Link>
          {material.legacy && (
            <Link className="btn secondary" to={"/lesson/" + material.legacy}>
              {caption("Open the original interactive lesson ↗", "打开原版互动课 ↗")}
            </Link>
          )}
        </div>
      </section>
      <Examples program={item.programming} />
      {item.extension && (
        <section className="a2-panel">
          <h2>Extended programming · {item.extension.question.functionName}</h2>
          <Examples program={item.extension} />
        </section>
      )}
      <section
        id="reading-practice"
        className="a2-panel p1-exercises teaching-engine"
      >
        <h2>{caption("Practice and verification", "实际核验")}</h2>
        <p>
          Complete the first three exercises to unlock the transfer check. Enter a number, decimal, or fraction using the units and conditions in the problem.
        </p>
        {index.map((i) => {
          const exercise = english ? localizeExercise(item.base.exercises[i], text) : item.base.exercises[i],
            enabled = i !== 3 || complete,
            recorded = i === 3 ? record?.verification : record?.practice[i];
          return (
            <form
              key={i}
              onSubmit={(e) => {
                e.preventDefault();
                if (!enabled || !answers[i]!.trim()) return;
                const correct = gradeExercise(exercise, answers[i]!);
                setFeedback((previous) => {
                  const copy = [...previous];
                  copy[i] = correct;
                  return copy;
                });
                updateKnowledge((state) =>
                  gradeTopic(state, id, i, exercise, answers[i]!, Date.now()),
                );
              }}
            >
              <h3>
                {english ? englishLevels[i] : levels[i]}{" "}
                {recorded && (
                  <small>· {recorded.lastCorrect ? "Correct" : "Try again"}</small>
                )}
              </h3>
              <p data-immersion-block={"core-question-" + (i + 1)} tabIndex={-1}>
                <RichText text={exercise.prompt} />
              </p>
              <div className="row">
                <label className="sr-only" htmlFor={"p3-answer-" + i}>
                  {english ? englishLevels[i] + " answer" : levels[i] + "答案"}
                </label>
                <input
                  id={"p3-answer-" + i}
                  required
                  maxLength={180}
                  disabled={!enabled}
                  value={answers[i]}
                  onChange={(e) =>
                    setAnswers((current) =>
                      current.map((v, j) => (i === j ? e.target.value : v)),
                    )
                  }
                />
                <button
                  className="btn secondary"
                  type="submit"
                  disabled={!enabled}
                >
                  {i === 3 ? caption("Check mastery", "核验掌握") : caption("Check answer", "检查答案")}
                </button>
              </div>
              {feedback[i] !== undefined && (
                <p
                  className={"feedback " + (feedback[i] ? "ok" : "bad")}
                  role="status"
                >
                  {feedback[i]
                    ? exercise.explanation
                    : "Recheck the conditions, denominator, or order specified in the question, then recalculate."}
                </p>
              )}
            </form>
          );
        })}
        {canPractice && (
          <section>
            <h3>{caption("Seeded variants", "参数变式")}</h3>
            <button
              className="btn secondary"
              type="button"
              onClick={() => {
                const next = dataVariant(material.lab, material.recipe, seed);
                setVariant(english ? englishDataVariant(next) : next);
                setSeed(seed + 1);
                setTransfer(undefined);
              }}
            >
              {caption("Generate a variant", "生成参数题")}
            </button>
            {variant && (
              <QuestionCard
                topic={id}
                key={variant.id}
                english={english}
                question={english ? localizeQuestion(variant, text) : variant}
                onAttempt={(response) => save(variant, response)}
              />
            )}
            {complete &&
              variant &&
              data.questionBank?.[id]?.[variant.id]?.lastCorrect && (
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => {
                    const next = dataVariant(material.lab, material.recipe, seed + 1500, true);
                    setTransfer(english ? englishDataVariant(next) : next);
                    setSeed(seed + 1);
                  }}
                >
                  {caption("Start independent verification", "开启独立变式核验")}
                </button>
              )}
            {transfer && (
              <QuestionCard
                topic={id}
                key={transfer.id}
                english={english}
                question={english ? localizeQuestion(transfer, text) : transfer}
                onAttempt={(response) => save(transfer, response, true)}
              />
            )}
          </section>
        )}
        {material.questions?.length ? (
          <details>
            <summary>{caption("Structured reasoning", "结构化推理练习")}</summary>
            {material.questions.map((question) => (
              <QuestionCard
                topic={id}
                key={question.id}
                english={english}
                question={english ? localizeQuestion(question, text) : question}
                onAttempt={(response) => save(question, response)}
                last={data.questionBank?.[id]?.[question.id]?.lastCorrect}
              />
            ))}
          </details>
        ) : null}
        {item.programming && (
          <details>
            <summary>Open the Python assessment</summary>
            <QuestionCard
              topic={id}
              english={english}
              question={english ? localizeQuestion(item.programming.question, dataProgramText) : item.programming.question}
              onAttempt={(response) =>
                save(item.programming!.question, response)
              }
              last={
                data.questionBank?.[id]?.[item.programming.question.id]
                  ?.lastCorrect
              }
            />
          </details>
        )}
        {item.extension && (
          <details>
            <summary>
              Extended programming assessment · {item.extension.question.functionName}
            </summary>
            <QuestionCard
              topic={id}
              english={english}
              question={english ? localizeQuestion(item.extension.question, dataProgramText) : item.extension.question}
              onAttempt={(response) => save(item.extension!.question, response)}
              last={
                data.questionBank?.[id]?.[item.extension.question.id]
                  ?.lastCorrect
              }
            />
          </details>
        )}
      </section>
      {dependenciesOf(id).length > 0 && (
        <section className="a2-panel">
          <h2>{caption("Prerequisites and related topics", "先修与关联")}</h2>
          <Prerequisites targets={dependenciesOf(id)} />
        </section>
      )}
      {showAiLinks && (
        <details
          className="a2-panel"
          onToggle={(e) => {
            if (e.currentTarget.open) setShowTutor(true);
          }}
        >
          <summary>{caption("AI study help", "AI 学习帮助")}</summary>
          {showTutor && (
            <Suspense fallback={<p>Loading AI study help…</p>}>
              <Tutor
                id={id}
                lesson={english ? { base: localizeCoreLesson(item.base, text), lesson: document } : item}
                englishTitle={english ? text(item.title) : undefined}
                experiment={{
                  title: lab === "data" ? "Data Studio" : "ML Playground",
                  objective: material.aim,
                }}
              />
            </Suspense>
          )}
        </details>
      )}
      <nav className="study-nav" aria-label={caption("Adjacent lessons", "相邻课时")}>
        {previous && (
          <Link className="btn secondary" to={knowledgeLink(previous)}>
            ← {findKnowledge(previous)?.title}
          </Link>
        )}
        {next ? (
          <Link className="btn secondary" to={knowledgeLink(next)}>
            Continue · {topicEditionTitle(next) ?? findKnowledge(next)?.title} ↗
          </Link>
        ) : (
          <Link className="btn secondary" to={"/projects/" + course.id}>
            Start the practical project ↗
          </Link>
        )}
      </nav>
    </article>
  );
}
