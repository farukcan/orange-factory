import type {ReactNode} from "react";
import {useState} from "react";
import {EFFORTS, MODELS, PERMISSION_MODES, type SessionSettings, type StartSessionRequest} from "../../../shared/sessions";
import {usePolled} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {AccountLimit, ConfigDirSelect, requireConfigDir, useConfigDir, type AccountMode} from "./ConfigDirField";

/**
 * The settings every panel start takes, whatever the prompt: the account (when it is picked here),
 * model, permission mode, agent and effort. An empty agent or effort leaves them to Claude Code;
 * `firstAgent` is the one picked until the human picks one (null: none).
 */

type Model = StartSessionRequest["model"];
type Mode = StartSessionRequest["permissionMode"];

export const useSessionFields = (account: AccountMode, firstAgent: string | null): {view: ReactNode; settings: () => SessionSettings} => {
  const {t} = useI18n();
  const [model, setModel] = useState<Model>("opus");
  const [picked, setPicked] = useState<string | null>(null);
  const agent = picked ?? firstAgent ?? "";
  const [permissionMode, setPermissionMode] = useState<Mode>("auto");
  const [effort, setEffort] = useState("");
  const agents = usePolled<string[]>("/api/agents", 0);
  const choice = useConfigDir(account.kind === "pick" ? account.exclude : null);
  const settings = (): SessionSettings => ({configDir: account.kind === "pick" ? requireConfigDir(choice, t) : null, model,
    // An agent the project no longer has is not in the list, so it is not sent either; until the list is here, the one picked is.
    agent: agent !== "" && agents.data?.includes(agent) !== false ? agent : null, permissionMode, effort: EFFORTS.find((level) => level === effort) ?? null});
  const view = (
    <>
      {account.kind === "pick" && (
        <>
          <label className="label" htmlFor="start-config">{t.claudeAccount}</label>
          <ConfigDirSelect id="start-config" choice={choice} />
          <AccountLimit configDir={choice.value} />
        </>
      )}
      <div className="grid cols-2">
        <label className="cell label">{t.model}
          <select value={model} onChange={(event) => setModel(MODELS.find((name) => name === event.target.value) ?? "opus")}>
            {MODELS.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <label className="cell label" lang="en">{t.permissionMode}
          <select value={permissionMode} onChange={(event) => setPermissionMode(PERMISSION_MODES.find((mode) => mode === event.target.value) ?? "auto")}>
            {PERMISSION_MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
          </select>
        </label>
        <label className="cell label">{t.agent}
          <select value={agent} disabled={agents.data === null} onChange={(event) => setPicked(event.target.value)}>
            <option value="">{t.noAgent}</option>
            {(agents.data ?? []).map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <label className="cell label">{t.effort}
          <select value={effort} onChange={(event) => setEffort(event.target.value)}>
            <option value="">{t.defaultEffort}</option>
            {EFFORTS.map((level) => <option key={level} value={level}>{level}</option>)}
          </select>
        </label>
      </div>
      <ErrorLine error={agents.error} />
    </>
  );
  return {view, settings};
};
