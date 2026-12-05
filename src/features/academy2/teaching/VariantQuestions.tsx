import { useState } from "react";
import { englishFoundationVariant } from "../../../content/immersion/foundationVariants";
import { hasEnglishEdition } from "../../../content/immersion/coverage";
import { createVariant } from "../../../content/academy2/teaching/p1/variants";
import { practicePassed, recordIndependentVerification } from "../../../grading/academy2/p1/progress";
import { evaluate, recordAnswer } from "../../../grading/academy2/teaching/questions";
import { updateKnowledge, useKnowledgeProgress } from "../../../progress/knowledge";
import { QuestionCard } from "./QuestionBank";

const random = () => crypto.getRandomValues(new Uint32Array(1))[0]! % 7;
export default function VariantQuestions({ id }: { id: string }) {
  const [seed, setSeed] = useState(random),
    [passed, setPassed] = useState(false);
  const { data } = useKnowledgeProgress();
  const english = id.startsWith("fm-") && hasEnglishEdition(id);
  const verificationSeed = (seed + 3) % 7;
  const first = englishFoundationVariant(createVariant(id, seed), id, seed);
  const verify = englishFoundationVariant(createVariant(id, verificationSeed, true), id, verificationSeed, true);
  if (!first || !verify) return null;
  return (
    <details className="a2-panel p1-inside p1-exercises">
      <summary>{english ? "Parameter variants and independent verification" : "参数变式与独立核验"}</summary>
      <p>{english ? "Solve a question with randomly chosen values. After finishing core practice, use different values to check mastery." : "先解一道随机参数题。完成三个主练习后，用不同参数独立核验掌握。"}</p>
      <button
        className="btn secondary"
        type="button"
        onClick={() => {
          setSeed((seed + 1 + (random() % 6)) % 7);
          setPassed(false);
        }}
      >
        {english ? "Change parameters" : "换一组参数"}
      </button>
      <QuestionCard
        topic={id}
        english={english}
        key={seed}
        question={first}
        onAttempt={(response) => {
          setPassed(evaluate(first, response).status === "correct");
          updateKnowledge((state) => {
            const bank = recordAnswer(state.questionBank?.[id] ?? {}, first, response, Date.now());
            return { ...state, questionBank: { ...state.questionBank, [id]: bank } };
          });
        }}
      />
      {passed && practicePassed(data.records[id]) && (
        <QuestionCard
          topic={id}
          english={english}
          key={"verify-" + seed}
          question={verify}
          onAttempt={(response) => {
            const result = evaluate(verify, response);
            if (result.status === "correct" || result.status === "incorrect")
              updateKnowledge((state) => {
                const at = Date.now(),
                  updated = recordIndependentVerification(state, id, result.status === "correct", at);
                return {
                  ...updated,
                  questionBank: {
                    ...updated.questionBank,
                    [id]: recordAnswer(updated.questionBank?.[id] ?? {}, verify, response, at),
                  },
                };
              });
          }}
        />
      )}
    </details>
  );
}
