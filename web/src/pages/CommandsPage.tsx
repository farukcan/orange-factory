import {useEffect} from "react";
import type {Recipe, RecipeList, RecipeParameter} from "../../../shared/recipes";
import {usePolled} from "../api";
import {useCards} from "../cards/CardsContext";
import {CopyButton} from "../components/CopyButton";
import {Empty, ErrorLine, Loading, PageHead} from "../components/ui";
import {useI18n} from "../i18n/context";

/** The recipes of the project's justfile (SPEC-006), read again when the file changes. */

const INSTALL_URL = "https://just.systems/man/en/packages.html";
// shortcut: an imported file with another name does not refresh the list; have the server name the imports if that is missed.
const JUST_FILES = /(^|\/)\.?justfile$|\.just$/i;

// As `just --list` prints them.
const PREFIX: Record<RecipeParameter["kind"], string> = {singular: "", plus: "+", star: "*"};

const RecipeTable = ({recipes}: {recipes: Recipe[]}) => {
  const {t} = useI18n();
  return (
    <div className="table-scroll">
      <table className="table">
        <thead><tr><th>{t.commandsName}</th><th>{t.commandsDoc}</th><th>{t.commandsGroup}</th></tr></thead>
        <tbody>
          {recipes.map(({name, doc, groups, parameters}) => (
            <tr key={name}>
              <td><strong>{name}</strong> <span className="muted">{parameters.map((parameter) => `${PREFIX[parameter.kind]}${parameter.name}`).join(" ")}</span></td>
              <td>{doc}</td>
              <td>{groups.join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const Listing = ({list}: {list: RecipeList}) => {
  const {t} = useI18n();
  switch (list.state) {
    case "listed":
      return list.recipes.length === 0 ? <Empty text={t.commandsEmpty} /> : <RecipeTable recipes={list.recipes} />;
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

export const CommandsPage = () => {
  const {t} = useI18n();
  const {watchFiles} = useCards();
  const {data, error, reload} = usePolled<RecipeList>("/api/recipes", 0);
  useEffect(() => watchFiles((paths) => {
    if (paths === null || paths.some((path) => JUST_FILES.test(path))) {
      reload();
    }
  }), [watchFiles, reload]);
  return (
    <>
      <PageHead index="10" label={t.navCommands} title={t.commandsTitle} actions={null} />
      <ErrorLine error={error} />
      {data === null ? error === null && <Loading /> : <Listing list={data} />}
    </>
  );
};
