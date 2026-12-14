import {useState} from "react";
import {LANGUAGES, type InstallReport, type Language} from "../../../shared/catalog";
import {messageOf, postJson} from "../api";
import {useCards} from "../cards/CardsContext";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";

/** Shown while the project has no human-decision class: installs the decision and meeting classes and skills. */
export const InstallDecisions = () => {
  const {t, lang} = useI18n();
  const {refresh} = useCards();
  const [folder, setFolder] = useState("docs");
  const [language, setLanguage] = useState<Language>(lang);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<InstallReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const install = (): void => {
    setBusy(true);
    postJson<InstallReport>("/api/decisions/install", {folder: folder.trim(), language})
      .then(async (value) => { setReport(value); await refresh(); }, (failure: unknown) => setError(messageOf(failure)))
      .finally(() => setBusy(false));
  };
  return (
    <section className="panel-section">
      <p className="label">{t.installTitle}</p>
      <p>{t.installBody}</p>
      <div className="row">
        <input type="text" aria-label={t.installFolder} value={folder} onChange={(event) => setFolder(event.target.value)} />
        <select aria-label={t.cardLanguage} value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
          {LANGUAGES.map((code) => <option key={code} value={code}>{code.toUpperCase()}</option>)}
        </select>
        <button type="button" className="btn btn-primary" disabled={busy || folder.trim() === ""} onClick={install}>{t.install}</button>
      </div>
      {report !== null && <p className="muted">{t.installReport(report)}</p>}
      <ErrorLine error={error} />
    </section>
  );
};
