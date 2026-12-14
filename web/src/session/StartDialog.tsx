import {useState} from "react";
import {EFFORTS, MODELS, PERMISSION_MODES, type StartSessionRequest} from "../../../shared/sessions";
import {postJson, usePolled} from "../api";
import {Dialog} from "../components/Dialog";
import {shortId} from "../format";
import {useI18n} from "../i18n/context";
import {ConfigDirSelect, requireConfigDir, useConfigDir, type AccountMode} from "./ConfigDirField";

/**
 * Starts a session on a chosen Claude account, or resumes one on its own account or on another
 * (`account`: pick, excluding the one it leaves), with the model, agent, permission mode and
 * effort picked here. An empty agent or effort leaves them to Claude Code.
 */

type Props = {
  title: string;
  resumeId: string | null;
  account: AccountMode;
  initialPrompt: string;
  onStarted: (sessionId: string) => void;
  onClose: () => void;
};

type Model = StartSessionRequest["model"];
type Mode = StartSessionRequest["permissionMode"];

export const StartDialog = ({title, resumeId, account, initialPrompt, onStarted, onClose}: Props) => {
  const {t} = useI18n();
  const [prompt, setPrompt] = useState(initialPrompt);
  const [model, setModel] = useState<Model>("opus");
  const [agent, setAgent] = useState("");
  const [permissionMode, setPermissionMode] = useState<Mode>("auto");
  const [effort, setEffort] = useState("");
  const agents = usePolled<string[]>("/api/agents", 0);
  const choice = useConfigDir(account.kind === "pick" ? account.exclude : null);
  const start = async (): Promise<void> => {
    const configDir = account.kind === "pick" ? requireConfigDir(choice, t) : null;
    const body: StartSessionRequest = {prompt: prompt.trim(), configDir, resumeId, model, agent: agent === "" ? null : agent,
      permissionMode, effort: EFFORTS.find((level) => level === effort) ?? null};
    onStarted((await postJson<{sessionId: string}>("/api/sessions", body)).sessionId);
  };
  return (
    <Dialog title={title} confirmLabel={t.start} destructive={false} onConfirm={start} onClose={onClose}>
      {resumeId !== null && <p className="muted">{account.kind === "own"
        ? t.resumeOwn(shortId(resumeId)) : t.resumeMove(shortId(resumeId), account.exclude ?? "")}</p>}
      <label className="label" htmlFor="start-prompt">{t.message}</label>
      <textarea id="start-prompt" rows={5} value={prompt} onChange={(event) => setPrompt(event.target.value)} />
      {account.kind === "pick" && (
        <>
          <label className="label" htmlFor="start-config">{t.claudeAccount}</label>
          <ConfigDirSelect id="start-config" choice={choice} />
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
          <select value={agent} disabled={agents.data === null} onChange={(event) => setAgent(event.target.value)}>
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
      {agents.error !== null && <p className="error-line">{agents.error}</p>}
    </Dialog>
  );
};
