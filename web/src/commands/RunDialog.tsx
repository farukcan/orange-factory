import {useState} from "react";
import {fieldText, recipeArguments} from "../../../shared/recipe-arguments";
import type {Recipe, RecipeParameter, RecipeQuestion, RecipeRunRequest} from "../../../shared/recipes";
import {postJson} from "../api";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";

/** Asks for a recipe's parameters and shows the questions of its `[confirm]`s, then runs it. */

const Field = ({parameter, text, onChange}: {parameter: RecipeParameter; text: string; onChange: (text: string) => void}) => {
  const {t} = useI18n();
  const {name, kind, default: initial} = parameter;
  const required = initial.kind === "none" && kind !== "star";
  const many = kind !== "singular";
  const notes = [
    ...(required ? [t.fieldRequired] : []),
    ...(many ? [t.commandsLines] : []),
    ...(initial.kind === "computed" ? [t.commandsComputed] : []),
    ...(many && initial.kind === "text" ? [t.commandsEmptyDefault(initial.text)] : []),
  ];
  const props = {value: text, spellCheck: false, "aria-required": required};
  return (
    <label className="field">
      <span><strong>{name}</strong> <span className="muted">{notes.join(" · ")}</span></span>
      {many
        ? <textarea rows={3} {...props} onChange={(event) => onChange(event.target.value)} />
        // shortcut: a line break in a text default is lost once the field is edited; use a textarea if a justfile needs one.
        : <input type="text" autoComplete="off" {...props} onChange={(event) => onChange(event.target.value)} />}
    </label>
  );
};

const Question = ({recipe, question}: RecipeQuestion) => {
  const {t} = useI18n();
  return (
    <li>
      <strong>{recipe}</strong>: {question.kind === "text" ? question.text : question.kind === "none" ? t.commandsAsks : t.commandsAsksComputed}
    </li>
  );
};

export const RunDialog = ({recipe, onClose}: {recipe: Recipe; onClose: () => void}) => {
  const {t} = useI18n();
  const {name, doc, parameters, confirm} = recipe;
  const [typed, setTyped] = useState<Record<string, string>>({});
  // Only the parameters there are now: the justfile can change while the dialog is open.
  const values = Object.fromEntries(parameters.map((parameter) => [parameter.name, fieldText(parameter, typed)]));
  const result = recipeArguments(parameters, values);
  const run = async (): Promise<void> => {
    const body: RecipeRunRequest = {name, values, confirmed: confirm};
    await postJson("/api/recipes/run", body);
  };
  return (
    <Dialog title={t.commandsRun} confirmLabel={confirm.length > 0 ? t.commandsConfirmRun : t.commandsRun} destructive={confirm.length > 0}
      blocked={!result.ok} onConfirm={run} onClose={onClose}>
      <p><strong>{name}</strong>{doc !== null && ` · ${doc}`}</p>
      {parameters.map((parameter) => (
        <Field key={parameter.name} parameter={parameter} text={values[parameter.name]}
          onChange={(text) => setTyped((current) => ({...current, [parameter.name]: text}))} />
      ))}
      {parameters.length > 0 && <p className="muted">{t.commandsRaw}</p>}
      {confirm.length > 0 && (
        <div className="notice">
          <p>{t.commandsConfirm}</p>
          <ul className="run-questions">{confirm.map((question) => <Question key={question.recipe} {...question} />)}</ul>
        </div>
      )}
      <p className="muted" role="status">{!result.ok && (result.problem === "gap" ? t.commandsGap(result.parameter) : t.commandsMissing(result.parameter))}</p>
    </Dialog>
  );
};
