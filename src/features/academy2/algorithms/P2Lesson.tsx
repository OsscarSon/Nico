import { topicEditionTitle } from "../../../content/immersion/topicEditions";
import { englishAlgorithmVariant } from "../../../content/immersion/seededQuestions";
import { localizeCoreLesson, localizeExercise, localizeQuestion, localizeStructuredLesson } from "../../../content/immersion/topicCopy";
import type { TopicEdition } from "../../immersion/useTopicEdition";
import { arenaModelText } from "../../../content/immersion/arenaText";
import { usePreferences } from "../../../preferences/store";
import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "../../../app/router";
import { EmptyState } from "../../../components/ui";
import { algorithmIds } from "../../../content/academy2/algorithms/registry";
import { findAlgorithmLesson } from "../../../content/academy2/algorithms";
import { algorithmCode } from "../../../content/academy2/algorithms/python";
import { dependenciesOf } from "../../../content/academy2/knowledgeGraph";
import { knowledgeLink } from "../../../content/academy2/knowledgeRegistry";
import { courseLink, getAcademyCourse } from "../../../content/academy2/model";
import type { Question } from "../../../content/academy2/teaching/schema";
import { modelById } from "../../../grading/academy2/algorithms";
import { algorithmVariant } from "../../../grading/academy2/algorithms/variants";
import {
  beginTopic,
  gradeExercise,
  gradeTopic,
  knowledgeStatus,
  practicePassed,
  recordIndependentVerification,
} from "../../../grading/academy2/p1/progress";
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
import { arenaLink } from "./navigation";
import { compareOutputs } from "../../../grading/academy2/p15/python";
import "../teaching/teaching.css";
import "./algorithms.css";

const Arena = lazy(() => import("./Arena"));
const TeachingPython = lazy(() => import("../teaching/TeachingPython"));
const TopicTutor = lazy(() => import("../study/TopicTutor"));
const names = ["概念与计算", "应用", "分析", "独立迁移核验"] as const;
const englishLevels = ["Concept and calculation", "Application", "Analysis", "Independent transfer check"] as const;
const indexes = [0, 1, 2, 3] as const;

function PythonPair({
  code,
}: {
  code: NonNullable<ReturnType<typeof algorithmCode>>;
}) {
  const [open, setOpen] = useState(false);
  const [stdout, setStdout] = useState<(string | null)[]>([null, null]);
  function mark(i: number, value: string | null) {
    setStdout((previous) =>
      previous.map((output, index) => (index === i ? value : output)),
    );
  }
  return (
    <details
      className="a2-panel"
      onToggle={(event) => {
        if (event.currentTarget.open) setOpen(true);
      }}
    >
      <summary>Compare two Python implementations · {code.title}</summary>
      <p>
        Use the same input in both panels. Matching output demonstrates agreement for those inputs, and the implementations may have different time complexities.
      </p>
      {open && (
        <Suspense fallback={<p role="status">Loading the Python editor…</p>}>
          <div className="a2-two-col">
            {(["From Scratch", "Real-world Library"] as const).map(
              (title, i) => (
                <section key={title}>
                  <h3>{title}</h3>
                  <TeachingPython
                    initial={i === 0 ? code.scratch : code.library}
                    onChangeCode={() => mark(i, null)}
                    onResult={(result) =>
                      mark(
                        i,
                        result.error ||
                          result.stopped ||
                          result.timedOut ||
                          result.loadError ||
                          result.truncated
                          ? null
                          : result.stdout.trim() || null,
                      )
                    }
                  />
                </section>
              ),
            )}
          </div>
        </Suspense>
      )}
      <p role="status">
        {stdout[0] === null || stdout[1] === null
          ? "Run both implementations to compare standard output."
          : compareOutputs(stdout[0]!, stdout[1]!)
            ? "Both runs produced the same result."
            : "The results differ. Check both inputs and implementations."}
      </p>
    </details>
  );
}

export default function P2Lesson({ id, edition }: { id: string; edition: TopicEdition }) {
  const { showAiLinks } = usePreferences();
  const item = findAlgorithmLesson(id);
  const { data, warning } = useKnowledgeProgress();
  const [focus, setFocus] = useState(false),
    [openLab, setOpenLab] = useState(false),
    [openTutor, setOpenTutor] = useState(false);
  const [seed, setSeed] = useState(1);
  const [variant, setVariant] = useState<Question>();
  const [verification, setVerification] = useState<Question>();
  const [programCheck, setProgramCheck] = useState<Question>();
  useEffect(() => {
    if (item) updateKnowledge((state) => beginTopic(state, id, Date.now()));
  }, [item, id]);
  if (!item)
    return (
      <EmptyState
        title="Algorithm lesson not found"
        action={<Link to="/courses">Back to courses</Link>}
      >
        Continue from the course catalogue.
      </EmptyState>
    );
  const { copy, text } = edition;
  const english = Boolean(copy);
  const caption = (en: string, zh: string) => english ? en : zh;
  const document = english ? localizeStructuredLesson(item.lesson, text) : item.lesson;
  const course = getAcademyCourse(item.course)!;
  const module = course.modules.find((value) => value.id === item.module)!;
  const ids = algorithmIds(item.course),
    position = ids.indexOf(id),
    previous = ids[position - 1],
    next = ids[position + 1];
  const record = data.records[id],
    complete = practicePassed(record),
    attempts = data.questionBank?.[id];
  const model = modelById(item.material.model)!;
  const programming = algorithmCode(model.id);
  const canGenerate = Boolean(algorithmVariant(model.id, 1));
  function save(source: Question, response: Response, verify = false) {
    const question = english ? localizeQuestion(source, text) : source;
    updateKnowledge((state) => {
      const result = evaluate(question, response);
      if (result.status !== "correct" && result.status !== "incorrect")
        return state;
      const now = Date.now();
      const updated = verify
        ? recordIndependentVerification(
            state,
            id,
            result.status === "correct",
            now,
          )
        : state;
      return {
        ...updated,
        questionBank: {
          ...updated.questionBank,
          [id]: recordAnswer(
            updated.questionBank?.[id] ?? {},
            question,
            response,
            now,
          ),
        },
      };
    });
  }
  return (
    <article lang={english ? "en" : "zh-Hans"}
      className={
        "a2-page p1-page study-anchors p2-teaching" +
        (focus ? " study-focus" : "")
      }
    >
      <div className="a2-crumbs">
        <Link to={courseLink(item.course, item.module, item.title)}>
          {english ? course.english : course.title}
        </Link>
        <span>/</span>
        <span>{module.title}</span>
      </div>
      <PageHeading
        title={text(item.title)}
        english={item.material.term}
        intro={caption("Concepts, algorithm traces, proofs, and checks", "概念、算法过程、证明与核验")}
      />
      <div className="row">
        <LearningStatus english={english} status={knowledgeStatus(record, Date.now())} />
        <span className="pill draft">{caption("Draft · learner trial pending", "草稿 · 尚未经真实试学")}</span>
      </div>
      {warning && <p role="status">{warning}</p>}
      <ReadingTools
        id={id}
        title={text(item.title)}
        focus={focus}
        onFocus={() => setFocus(!focus)}
      />
      <div className="p1-teaching p2-reading" id="reading-theory">
        <BlockList
          blocks={document.blocks.slice(0, 1)}
          topic={id}
          english={english}
          sectionClass="a2-panel"
        />
      </div>
      <div className="p1-teaching p2-reading" id="reading-enhanced">
        <BlockList
          blocks={document.blocks.slice(1)}
          topic={id}
          english={english}
          sectionClass="a2-panel"
          start={1}
        />
      </div>
      {dependenciesOf(id).length > 0 && (
        <section className="a2-panel">
          <h2>{caption("Prerequisites and related topics", "先修与关联")}</h2>
          <Prerequisites targets={dependenciesOf(id)} />
        </section>
      )}
      <details
        className="a2-panel"
        id="reading-lab"
        onToggle={(event) => {
          if (event.currentTarget.open) setOpenLab(true);
        }}
      >
        <summary>{caption("Lesson experiment", "课内实验")} · {arenaModelText(model).title}</summary>
        <p>Predict the result, run to a key state, and compare. Change one input to test the prediction.</p>
        {openLab && (
          <Suspense fallback={<p role="status">Loading the lesson experiment…</p>}>
            <Arena initial={model.id} fixed compare topic={id} />
          </Suspense>
        )}
        <Link to={arenaLink(model.id, id)}>{caption("Open in Algorithm Arena ↗", "在算法竞技场打开 ↗")}</Link>
      </details>
      {programming && <PythonPair code={programming} />}
      <section
        className="a2-panel p1-exercises p2-exercises"
        id="reading-practice"
      >
        <h2>{caption("Practice and mastery verification", "练习与掌握核验")}</h2>
        <p>
          The first three exercises record completion. Pass the independent transfer problem or parameter check to record mastery.
        </p>
        {indexes.map((index) => (
          <CoreQuestion
            key={index}
            id={id}
            index={index}
            item={item}
            edition={edition}
            disabled={index === 3 && !complete}
            previous={
              (index === 3 ? record?.verification : record?.practice[index])
                ?.lastCorrect
            }
          />
        ))}
        {canGenerate && (
          <section>
            <h3>{caption("Seeded variants", "参数变式")}</h3>
            <p>
              Complete the practice variant before the independent check. The two datasets use different seeds. Mastery is recorded by the independent check.
            </p>
            <button
              type="button"
              className="btn secondary"
              onClick={() => {
                const next = algorithmVariant(model.id, seed);
                setVariant(english ? englishAlgorithmVariant(next, model.label) : next);
                setSeed(seed + 1);
                setVerification(undefined);
              }}
            >
              {caption("Generate a practice variant", "生成练习变式")}
            </button>
            {variant && (
              <QuestionCard
                topic={id}
                key={variant.id}
                english={english}
                question={english ? localizeQuestion(variant, text) : variant}
                last={attempts?.[variant.id]?.lastCorrect}
                onAttempt={(response) => save(variant, response)}
              />
            )}
            {variant && complete && attempts?.[variant.id]?.lastCorrect && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const next = algorithmVariant(model.id, seed + 2000, true);
                  setVerification(english ? englishAlgorithmVariant(next, model.label) : next);
                  setSeed(seed + 1);
                }}
              >
                {caption("Start independent verification", "开启独立参数核验")}
              </button>
            )}
            {verification && (
              <QuestionCard
                topic={id}
                key={verification.id}
                english={english}
                question={english ? localizeQuestion(verification, text) : verification}
                last={attempts?.[verification.id]?.lastCorrect}
                onAttempt={(response) => save(verification, response, true)}
              />
            )}
          </section>
        )}
        {programming && (
          <details>
            <summary>{caption("Open the Python programming task", "打开 Python 编程任务")}</summary>
            <QuestionCard
                topic={id}
              english={english}
                question={english ? localizeQuestion(programming.question, text) : programming.question}
              last={attempts?.[programming.question.id]?.lastCorrect}
              onAttempt={(response) => save(programming.question, response)}
            />
            {complete && attempts?.[programming.question.id]?.lastCorrect && (
              <div>
                <p>
                  Use the same specification with inputs from two new seeds. You can reimplement the solution in the editor.
                </p>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() =>
                    setProgramCheck(
                      algorithmCode(
                        model.id,
                        crypto.getRandomValues(new Uint32Array(1))[0]!,
                      )?.question,
                    )
                  }
                >
                  {caption("Start independent programming verification", "开启独立编程核验")}
                </button>
              </div>
            )}
            {programCheck && (
              <QuestionCard
                topic={id}
                key={programCheck.id}
                english={english}
                question={english ? localizeQuestion(programCheck, text) : programCheck}
                last={attempts?.[programCheck.id]?.lastCorrect}
                onAttempt={(response) => save(programCheck, response, true)}
              />
            )}
          </details>
        )}
      </section>
      {showAiLinks && (
        <details
          className="a2-panel"
          onToggle={(event) => {
            if (event.currentTarget.open) setOpenTutor(true);
          }}
        >
          <summary>{caption("AI study help", "AI 学习帮助")}</summary>
          {openTutor && (
            <Suspense fallback={<p role="status">Loading AI study help…</p>}>
              <TopicTutor
                id={id}
                lesson={english ? { base: localizeCoreLesson(item.base, text), lesson: document } : item}
                englishTitle={english ? text(item.title) : undefined}
                experiment={{
                  title: arenaModelText(model).title,
                  objective: item.material.procedure,
                }}
              />
            </Suspense>
          )}
        </details>
      )}
      <nav className="study-nav" aria-label={caption("Adjacent lessons", "相邻课时")}>
        {previous && (
          <Link className="btn secondary" to={knowledgeLink(previous)}>
            ← {findAlgorithmLesson(previous)?.title}
          </Link>
        )}
        {next ? (
          <Link className="btn secondary p1-next" to={knowledgeLink(next)}>
            Continue · {topicEditionTitle(next) ?? findAlgorithmLesson(next)?.title} ↗
          </Link>
        ) : (
          <Link className="btn secondary p1-next" to={"/projects/" + course.id}>
            {caption("Open the practical project ↗", "打开实践项目 ↗")}
          </Link>
        )}
      </nav>
    </article>
  );
}

function CoreQuestion({
  id,
  index,
  item,
  edition,
  disabled,
  previous,
}: {
  id: string;
  index: (typeof indexes)[number];
  item: NonNullable<ReturnType<typeof findAlgorithmLesson>>;
  edition: TopicEdition;
  disabled: boolean;
  previous?: boolean;
}) {
  const [value, setValue] = useState(""),
    [submitted, setSubmitted] = useState<boolean>();
  const english = Boolean(edition.copy);
  const exercise = english ? localizeExercise(item.base.exercises[index], edition.text) : item.base.exercises[index];
  const caption = (en: string, zh: string) => english ? en : zh;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (disabled || !value.trim()) return;
        const change = (state: Parameters<typeof gradeTopic>[0]) =>
          gradeTopic(state, id, index, exercise, value, Date.now());
        const correct = gradeExercise(exercise, value);
        updateKnowledge(change);
        setSubmitted(correct);
      }}
    >
      <h3>
        {english ? englishLevels[index] : names[index]}
        {previous !== undefined && (
          <small> · {previous ? "Correct" : "Review needed"}</small>
        )}
      </h3>
      <p data-immersion-block={"core-question-" + (index + 1)} tabIndex={-1}>
        <RichText text={exercise.prompt} />
      </p>
      <div className="row">
        <label className="sr-only" htmlFor={"p2-answer-" + index}>
          {english ? englishLevels[index] + " answer" : names[index] + "答案"}
        </label>
        <input
          id={"p2-answer-" + index}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          required
          maxLength={200}
          disabled={disabled}
        />
        <button className="btn secondary" type="submit" disabled={disabled}>
          {index === 3 ? caption("Check mastery", "核验掌握") : caption("Check answer", "检查答案")}
        </button>
      </div>
      {submitted !== undefined && (
        <p role="status" className={"feedback " + (submitted ? "ok" : "bad")}>
          {submitted ? (
            <RichText text={exercise.explanation} />
          ) : (
            "Review the data conventions, boundary conditions, indices, or operation units, then repeat the key step."
          )}
        </p>
      )}
    </form>
  );
}
