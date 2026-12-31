import {useState} from "react";
import {LANGUAGES, type InitOptions, type InitRequest, type InitResult, type Language} from "../../../shared/catalog";
import {messageOf, postJson, usePolled} from "../api";
import {useCards} from "../cards/CardsContext";
import {ErrorLine, Loading, PageHead} from "../components/ui";
import {useI18n} from "../i18n/context";
import {sessionHref} from "../router";
import {useSessionFields} from "../session/SessionFields";
import {Checklist} from "./Checklist";

/**
 * Init (docs/spec.md §6): the setup, the first answers, what to install (every class and agent picked at
 * first) and the `/of-init` session's settings. The server installs, then starts the interview session.
 */

const InitForm = ({options}: {options: InitOptions}) => {
  const {t, lang} = useI18n();
  const {refresh} = useCards();
  const [name, setName] = useState(options.project?.name ?? options.folderName);
  const [language, setLanguage] = useState<Language>(options.project?.language ?? lang);
  const [cardsDir, setCardsDir] = useState(options.project?.cardsDir ?? "docs");
  const [answers, setAnswers] = useState({product: "", audience: "", stack: ""});
  const [classes, setClasses] = useState(options.classes);
  const [agents, setAgents] = useState(options.agents);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<InitResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fields = useSessionFields({kind: "pick", exclude: null}, null);
  const run = (): void => {
    setError(null);
    setBusy(true);
    Promise.resolve().then(() => postJson<InitResult>("/api/init", {name, language, cardsDir, ...answers, classes, agents, session: fields.settings()} satisfies InitRequest))
      .then(async (value) => { setResult(value); await refresh(); }, (failure: unknown) => setError(messageOf(failure)))
      .finally(() => setBusy(false));
  };
  const answer = (key: keyof typeof answers, label: string) => (
    <label className="label">{label}
      <textarea rows={2} value={answers[key]} onChange={(event) => setAnswers({...answers, [key]: event.target.value})} />
    </label>
  );
  return (
    <section className="panel-section init-form">
      {options.project !== null && <p className="muted">{t.initAgain}</p>}
      <div className="grid cols-2">
        <label className="cell label">{t.initName}<input type="text" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label className="cell label">{t.cardsFolder}<input type="text" value={cardsDir} onChange={(event) => setCardsDir(event.target.value)} /></label>
      </div>
      <label className="label">{t.cardLanguage}
        <select value={language} onChange={(event) => setLanguage(LANGUAGES.find((code) => code === event.target.value) ?? language)}>
          {LANGUAGES.map((code) => <option key={code} value={code}>{code.toUpperCase()}</option>)}
        </select>
      </label>
      {answer("product", t.initProduct)}
      {answer("audience", t.initAudience)}
      {answer("stack", t.initStack)}
      <div className="grid cols-2">
        <Checklist legend={t.initClasses} names={options.classes} picked={classes} onChange={setClasses} />
        <Checklist legend={t.initAgents} names={options.agents} picked={agents} onChange={setAgents} />
      </div>
      <p className="muted">{t.initSessionHint}</p>
      {fields.view}
      <button type="button" className={result === null ? "btn btn-primary" : "btn"} disabled={busy || name.trim() === "" || cardsDir.trim() === ""} onClick={run}>{t.initStart}</button>
      <ErrorLine error={error} />
      {result !== null && (
        <>
          <p className="muted">{t.installReport(result.report)}</p>
          <a className="btn btn-primary" href={sessionHref(result.sessionId)}>{t.openInterview}</a>
        </>
      )}
    </section>
  );
};

export const InitPage = () => {
  const {t} = useI18n();
  const options = usePolled<InitOptions>("/api/init", 0);
  return (
    <>
      <PageHead label={null} title={t.initTitle} actions={null} />
      <ErrorLine error={options.error} />
      {options.data === null ? <Loading /> : <InitForm options={options.data} />}
    </>
  );
};
