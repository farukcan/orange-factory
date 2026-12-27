import {Fragment, useState, type ReactNode} from "react";
import type {Recipe, RecipeParameter} from "../../../shared/recipes";
import {useI18n} from "../i18n/context";
import {RunDialog} from "./RunDialog";
import {RunOutput} from "./RunOutput";
import type {RecipeRun, RecipeRuns} from "./runs";

/** The recipes with Run / Stop, each with the output of its last run under it. */

export type RunActions = {run: (name: string) => Promise<boolean>; stop: (name: string) => void; clear: (name: string) => void};

// As `just --list` prints them.
const PREFIX: Record<RecipeParameter["kind"], string> = {singular: "", plus: "+", star: "*"};

export const StopButton = ({run, stop}: {run: RecipeRun; stop: RunActions["stop"]}) => {
  const {t} = useI18n();
  return (
    <button type="button" className="btn" disabled={run.state === "stopping"} aria-label={`${t.stop}: ${run.name}`} onClick={() => stop(run.name)}>
      {t.stop}
    </button>
  );
};

const RunButton = ({name, last, run}: {name: string; last: number | null; run: RunActions["run"]}) => {
  const {t} = useI18n();
  // The run that was the last one at the click: until the stream shows a newer one, a second click would only get a 409.
  const [clicked, setClicked] = useState<{last: number | null} | null>(null);
  // Forgotten once a newer run shows: clearing it brings back the `last` of the click, and the button has to work again.
  if (clicked !== null && clicked.last !== last) {
    setClicked(null);
  }
  const start = async (): Promise<void> => {
    setClicked({last});
    if (!await run(name)) {
      setClicked(null);
    }
  };
  return (
    <button type="button" className="btn btn-primary" disabled={clicked !== null} aria-label={`${t.commandsRun}: ${name}`}
      onClick={() => void start()}>
      {t.commandsRun}
    </button>
  );
};

const Action = ({recipe, last, actions}: {recipe: Recipe; last: RecipeRun | undefined; actions: RunActions}) => {
  const {t} = useI18n();
  const [asking, setAsking] = useState(false);
  const {name, parameters, confirm} = recipe;
  const button = (): ReactNode => {
    if (last !== undefined && last.state !== "ended") {
      return <StopButton run={last} stop={actions.stop} />;
    }
    const flag = parameters.find((parameter) => parameter.flag);
    if (flag !== undefined) {
      return <span className="muted">{t.commandsFlag(flag.name)}</span>;
    }
    return parameters.length > 0 || confirm.length > 0
      ? <button type="button" className="btn btn-primary" aria-haspopup="dialog" aria-label={`${t.commandsRun}: ${name}`} onClick={() => setAsking(true)}>{t.commandsRun}</button>
      : <RunButton name={name} last={last?.startedAt ?? null} run={actions.run} />;
  };
  // Beside the button, not in its place: a run started in another tab must not take the typed values away.
  return <>{button()}{asking && <RunDialog recipe={recipe} onClose={() => setAsking(false)} />}</>;
};

export const RecipeTable = ({recipes, runs, actions}: {recipes: Recipe[]; runs: RecipeRuns; actions: RunActions}) => {
  const {t} = useI18n();
  return (
    <div className="table-scroll">
      <table className="table commands-table">
        <thead><tr><th>{t.commandsName}</th><th>{t.commandsDoc}</th><th>{t.commandsGroup}</th><th>{t.commandsAction}</th></tr></thead>
        <tbody>
          {recipes.map((recipe) => {
            const {name, doc, groups, parameters} = recipe;
            const last = runs.get(name);
            return (
              <Fragment key={name}>
                <tr>
                  <td><strong>{name}</strong> <span className="muted">{parameters.map((parameter) => `${PREFIX[parameter.kind]}${parameter.name}`).join(" ")}</span></td>
                  <td>{doc}</td>
                  <td>{groups.join(", ")}</td>
                  <td><Action recipe={recipe} last={last} actions={actions} /></td>
                </tr>
                {last !== undefined && <tr><td colSpan={4}><RunOutput run={last} clear={actions.clear} /></td></tr>}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
