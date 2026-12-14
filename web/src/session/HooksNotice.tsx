import {useState} from "react";
import type {HooksStatus} from "../../../shared/sessions";
import {messageOf, postJson, usePolled} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";

/**
 * Shown over a terminal session's message box while the inbox hooks are missing or older than this
 * panel's: without them a queued message never arrives. Installing writes .orange-factory/hooks/
 * and .claude/settings.local.json; sessions started afterwards get them.
 */

export const HooksNotice = () => {
  const {t} = useI18n();
  const hooks = usePolled<{status: HooksStatus}>("/api/hooks", 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const status = hooks.data?.status ?? null;
  if (status === null || status === "installed") {
    return <ErrorLine error={hooks.error} />;
  }
  const install = (): void => {
    setBusy(true);
    setError(null);
    postJson<{status: HooksStatus}>("/api/hooks/install", {})
      .then(() => hooks.reload(), (failure: unknown) => setError(messageOf(failure)))
      .finally(() => setBusy(false));
  };
  return (
    <div className="conflict">
      <p>{status === "missing" ? t.hooksMissing : t.hooksOutdated}</p>
      <button type="button" className="btn" disabled={busy} onClick={install}>{status === "missing" ? t.installHooks : t.updateHooks}</button>
      <ErrorLine error={error} />
    </div>
  );
};
