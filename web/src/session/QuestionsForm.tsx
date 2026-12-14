import {useState} from "react";
import {LazyPreview} from "../files/preview/LazyPreview";
import {useI18n} from "../i18n/context";

/**
 * AskUserQuestion in a panel session: each question with its options (one, or several when multiSelect)
 * and the human's own answer. The answer of a question is its chosen labels joined by ", ", or the own
 * text when there is one, keyed by the question text (the Agent SDK's shape). An option's `preview` (markdown:
 * a mockup, a snippet, images from the project) shows under it.
 */

type Question = {question: string; header: string; multiSelect: boolean; options: {label: string; description: string; preview?: string}[]};

const isQuestion = (value: unknown): value is Question => {
  const item = value as Partial<Question> | null;
  return typeof item?.question === "string" && Array.isArray(item.options)
    && item.options.every((option: unknown) => typeof (option as {label?: unknown} | null)?.label === "string");
};

/** The questions of an AskUserQuestion input, or null for any other input. */
export const questionsOf = (toolName: string, input: unknown): Question[] | null => {
  const questions = (input as {questions?: unknown} | null)?.questions;
  return toolName === "AskUserQuestion" && Array.isArray(questions) && questions.every(isQuestion) ? questions : null;
};

type Choice = {picked: string[]; own: string};

const answerOf = (choice: Choice): string => (choice.own.trim() !== "" ? choice.own.trim() : choice.picked.join(", "));

/** `id`: the permission request's, so two cards asking the same question keep separate radio groups. */
export const QuestionsForm = ({id, questions, busy, onAnswer}: {id: string; questions: Question[]; busy: boolean; onAnswer: (answers: Record<string, string>) => void}) => {
  const {t} = useI18n();
  const [choices, setChoices] = useState<Choice[]>(questions.map(() => ({picked: [], own: ""})));
  const update = (index: number, choice: Choice): void => setChoices(choices.map((old, at) => (at === index ? choice : old)));
  const toggle = (index: number, question: Question, label: string): void => {
    const {picked, own} = choices[index];
    const next = question.multiSelect ? (picked.includes(label) ? picked.filter((value) => value !== label) : [...picked, label]) : [label];
    update(index, {picked: next, own});
  };
  const complete = choices.every((choice) => answerOf(choice) !== "");
  return (
    <div className="questions">
      {questions.map((question, index) => (
        <fieldset key={question.question} className="cell">
          <legend className="label">{question.header}</legend>
          <p>{question.question}</p>
          {question.options.map((option) => (
            <div key={option.label}>
              <label className="question-option">
                <input type={question.multiSelect ? "checkbox" : "radio"} name={`${id}:${question.question}`}
                  checked={choices[index].picked.includes(option.label)} onChange={() => toggle(index, question, option.label)} />
                <span><strong>{option.label}</strong> <span className="muted">{option.description}</span></span>
              </label>
              {typeof option.preview === "string" && option.preview !== "" && <div className="question-preview"><LazyPreview path="" text={option.preview} onOpen={null} /></div>}
            </div>
          ))}
          <input type="text" placeholder={t.questionOwnAnswer} value={choices[index].own}
            onChange={(event) => update(index, {...choices[index], own: event.target.value})} />
        </fieldset>
      ))}
      <button type="button" className="btn btn-primary" disabled={busy || !complete}
        onClick={() => onAnswer(Object.fromEntries(questions.map((question, index) => [question.question, answerOf(choices[index])])))}>{t.sendAnswers}</button>
    </div>
  );
};
