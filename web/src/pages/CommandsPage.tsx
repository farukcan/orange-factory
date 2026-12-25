import {useEffect, useState} from "react";
import type {RecipeList, RecipeRequest, RecipeRunRequest} from "../../../shared/recipes";
import {messageOf, postJson, usePolled} from "../api";
import {useCards} from "../cards/CardsContext";
import {RecipeTable, StopButton, type RunActions} from "../commands/RecipeTable";
import {RunOutput} from "../commands/RunOutput";
import {useRecipeRuns, type RecipeRuns} from "../commands/runs";
import {CopyButton} from "../components/CopyButton";
import {Empty, ErrorLine, Loading, PageHead} from "../components/ui";
import {useI18n} from "../i18n/context";

/** The recipes of the project's justfile (SPEC-006), read again when the file changes, run, stopped and cleared from here. */

const INSTALL_URL = "https://just.systems/man/en/packages.html";
// shortcut: an imported file with another name does not refresh the list; have the server name the imports if that is missed.
const JUST_FILES = /(^|\/)\.?justfile$|\.just$/i;

const Listing = ({list, runs, actions}: {list: RecipeList; runs: RecipeRuns; actions: RunActions}) => {
  const {t} = useI18n();
  switch (list.state) {
    case "listed":
      return list.recipes.length === 0 ? <Empty text={t.commandsEmpty} /> : <RecipeTable recipes={list.recipes} runs={runs} actions={actions} />;
    case "no_justfile":
      return (
        <>
          <Empty text={t.commandsNoFile} />
          <p className="muted">{t.commandsNoFileHint}</p>
          <div className="cell spread">
            <pre>{t.commandsExample}</pre>
            <CopyButton text={t.commandsExample} className="btn" />
          </div>
        </>
      );
    case "no_just":
      return <p className="notice">{t.commandsNoJust} <a href={INSTALL_URL} target="_blank" rel="noreferrer">{t.commandsInstall}</a></p>;
    case "broken":
      return (
        <>
          <p>{t.commandsBroken}</p>
          <pre className="error-line" role="alert">{list.error}</pre>
        </>
      );
  }
};

/** Runs the list has no row for: the list could not be read, or lost the recipe while it ran, and it still has to be stoppable. */
const OtherRuns = ({list, runs, actions}: {list: RecipeList | null; runs: RecipeRuns; actions: RunActions}) => {
  const listed = new Set(list?.state === "listed" ? list.recipes.map(({name}) => name) : []);
  return [...runs.values()].filter(({name}) => !listed.has(name)).map((run) => (
    <section key={run.name} className="cell">
      <div className="spread"><strong>{run.name}</strong>{run.state !== "ended" && <StopButton run={run} stop={actions.stop} />}</div>
      <RunOutput run={run} clear={actions.clear} />
    </section>
  ));
};

export const CommandsPage = () => {
  const {t} = useI18n();
  const {watchFiles} = useCards();
  const {data, error, reload} = usePolled<RecipeList>("/api/recipes", 0);
  const runs = useRecipeRuns();
  const [actionError, setActionError] = useState<string | null>(null);
  const post = (action: "run" | "stop" | "clear", body: RecipeRequest | RecipeRunRequest): Promise<boolean> => {
    setActionError(null);
    return postJson(`/api/recipes/${action}`, body).then(() => true, (failure: unknown) => {
      setActionError(messageOf(failure));
      return false;
    });
  };
  const actions: RunActions = {
    run: (name) => post("run", {name, values: {}, confirmed: []} satisfies RecipeRunRequest),
    stop: (name) => void post("stop", {name}),
    clear: (name) => void post("clear", {name}),
  };
  useEffect(() => watchFiles((paths) => {
    if (paths === null || paths.some((path) => JUST_FILES.test(path))) {
      reload();
    }
  }), [watchFiles, reload]);
  return (
    <>
      <PageHead index="10" label={t.navCommands} title={t.commandsTitle} actions={null} />
      <ErrorLine error={error} />
      <ErrorLine error={actionError} />
      {data === null ? error === null && <Loading /> : <Listing list={data} runs={runs} actions={actions} />}
      {(data !== null || error !== null) && <OtherRuns list={data} runs={runs} actions={actions} />}
    </>
  );
};
