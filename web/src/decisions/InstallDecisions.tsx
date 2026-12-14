import {useState} from "react";
import type {InstallReport} from "../../../shared/decisions";
import {messageOf, postJson} from "../api";
import {useCards} from "../cards/CardsContext";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";

/** Shown while the project has no human-decision class: installs the decision and meeting classes and skills. */
export const InstallDecisions = () => {
  const {t} = useI18n();
  const {refresh} = useCards();
  const [folder, setFolder] = useState("docs");
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<InstallReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const install = (): void => {
    setBusy(true);
    postJson<InstallReport>("/api/decisions/install", {folder: folder.trim()})
      .then(async (value) => { setReport(value); await refresh(); }, (failure: unknown) => setError(messageOf(failure)))
      .finally(() => setBusy(false));
  };
  return (
    <section className="panel-section">
      <p className="label">{t.installTitle}</p>
      <p>{t.installBody}</p>
      <div className="row">
        <input type="text" aria-label={t.installFolder} value={folder} onChange={(event) => setFolder(event.target.value)} />
        <button type="button" className="btn btn-primary" disabled={busy || folder.trim() === ""} onClick={install}>{t.install}</button>
      </div>
      {report !== null && <p className="muted">{t.installReport(report.created, report.existing)}</p>}
      <ErrorLine error={error} />
    </section>
  );
};
