import {useState} from "react";
import type {StartSessionRequest} from "../../../shared/sessions";
import {postJson} from "../api";
import {Dialog} from "../components/Dialog";
import {shortId} from "../format";
import {useI18n} from "../i18n/context";
import type {AccountMode} from "./ConfigDirField";
import {useSessionFields} from "./SessionFields";

/**
 * Starts a session on a chosen Claude account, or resumes one on its own account or on another
 * (`account`: pick, excluding the one it leaves), with the settings picked here (SessionFields).
 */

type Props = {
  title: string;
  resumeId: string | null;
  account: AccountMode;
  initialPrompt: string;
  onStarted: (sessionId: string) => void;
  onClose: () => void;
};

export const StartDialog = ({title, resumeId, account, initialPrompt, onStarted, onClose}: Props) => {
  const {t} = useI18n();
  const [prompt, setPrompt] = useState(initialPrompt);
  const fields = useSessionFields(account, null);
  const start = async (): Promise<void> => {
    const body: StartSessionRequest = {...fields.settings(), prompt: prompt.trim(), resumeId};
    onStarted((await postJson<{sessionId: string}>("/api/sessions", body)).sessionId);
  };
  return (
    <Dialog title={title} confirmLabel={t.start} destructive={false} onConfirm={start} onClose={onClose}>
      {resumeId !== null && <p className="muted">{account.kind === "own"
        ? t.resumeOwn(shortId(resumeId)) : t.resumeMove(shortId(resumeId), account.exclude ?? "")}</p>}
      <label className="label" htmlFor="start-prompt">{t.message}</label>
      <textarea id="start-prompt" rows={5} value={prompt} onChange={(event) => setPrompt(event.target.value)} />
      {fields.view}
    </Dialog>
  );
};
