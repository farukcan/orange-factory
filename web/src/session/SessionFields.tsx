import type {ReactNode} from "react";
import {useId, useState} from "react";
import {agentModel, EFFORTS, MODELS, PERMISSION_MODES, type AgentOption, type SessionSettings, type StartSessionRequest} from "../../../shared/sessions";
import {usePolled} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {AccountLimit, ConfigDirSelect, requireConfigDir, useConfigDir, type AccountMode} from "./ConfigDirField";

/**
 * The settings every panel start takes, whatever the prompt: the account (when it is picked here),
 * model, permission mode, agent and effort. An empty agent or effort leaves them to Claude Code;
 * `firstAgent` is the one picked until the human picks one (null: none). Until the human picks a model
 * it is the agent's (MD-031); the line under it says where it comes from.
 */

type Model = StartSessionRequest["model"];
type Mode = StartSessionRequest["permissionMode"];

const DEFAULT_MODEL: Model = "opus";

export const useSessionFields = (account: AccountMode, firstAgent: string | null): {view: ReactNode; settings: () => SessionSettings} => {
  const {t} = useI18n();
  const [pickedModel, setPickedModel] = useState<Model | null>(null);
  const modelSourceId = useId();
  const [picked, setPicked] = useState<string | null>(null);
  const agent = picked ?? firstAgent ?? "";
  const [permissionMode, setPermissionMode] = useState<Mode>("auto");
  const [effort, setEffort] = useState("");
  const agents = usePolled<AgentOption[]>("/api/agents", 0);
  const option = agents.data?.find(({name}) => name === agent);
  const ownModel = agentModel(option);
  const model = pickedModel ?? ownModel ?? DEFAULT_MODEL;
  const modelSource = (): string => {
    if (pickedModel !== null) {
      return t.modelPicked;
    }
    if (option === undefined || option.model === null) {
      return agent !== "" && agents.data === null ? "" : t.modelDefault;
    }
    return ownModel === null ? t.modelUnlisted(option.name, option.model) : t.modelOfAgent(option.name);
  };
  const choice = useConfigDir(account.kind === "pick" ? account.exclude : null);
  const settings = (): SessionSettings => ({configDir: account.kind === "pick" ? requireConfigDir(choice, t) : null, model,
    // An agent the project no longer has is not in the list, so it is not sent either; until the list is here, the one picked is.
    agent: agent !== "" && (agents.data === null || option !== undefined) ? agent : null, permissionMode, effort: EFFORTS.find((level) => level === effort) ?? null});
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
        <div className="cell">
          <label className="label">{t.model}
            <select value={model} aria-describedby={modelSourceId} onChange={(event) => setPickedModel(MODELS.find((name) => name === event.target.value) ?? null)}>
              {MODELS.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <p id={modelSourceId} className="muted">{modelSource()}</p>
        </div>
        <label className="cell label" lang="en">{t.permissionMode}
          <select value={permissionMode} onChange={(event) => setPermissionMode(PERMISSION_MODES.find((mode) => mode === event.target.value) ?? "auto")}>
            {PERMISSION_MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
          </select>
        </label>
        <label className="cell label">{t.agent}
          <select value={agent} disabled={agents.data === null} onChange={(event) => setPicked(event.target.value)}>
            <option value="">{t.noAgent}</option>
            {(agents.data ?? []).map(({name}) => <option key={name} value={name}>{name}</option>)}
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
