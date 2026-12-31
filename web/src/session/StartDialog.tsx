import {useState} from "react";
import {messageWithFiles} from "../../../shared/attachments";
import type {StartSessionRequest} from "../../../shared/sessions";
import {postJson} from "../api";
import {Dialog} from "../components/Dialog";
import {shortId} from "../format";
import {useI18n} from "../i18n/context";
import type {Attachment} from "./AttachmentList";
import type {AccountMode} from "./ConfigDirField";
import {MessageField} from "./MessageField";
import {useSessionFields} from "./SessionFields";
import {useAttachments} from "./useAttachments";

/**
 * Starts a session on a chosen Claude account, or resumes one on its own account or on another
 * (`account`: pick, excluding the one it leaves), with the settings picked here (SessionFields).
 */

type Props = {
  title: string;
  titleAsWritten?: boolean;
  resumeId: string | null;
  account: AccountMode;
  initialPrompt: string;
  initialFiles: Attachment[];
  onStarted: (sessionId: string) => void;
  onClose: () => void;
};

export const StartDialog = ({title, titleAsWritten, resumeId, account, initialPrompt, initialFiles, onStarted, onClose}: Props) => {
  const {t} = useI18n();
  const [prompt, setPrompt] = useState(initialPrompt);
  const attachments = useAttachments(initialFiles);
  const fields = useSessionFields(account, null);
  const start = async (): Promise<void> => {
    const body: StartSessionRequest = {...fields.settings(), prompt: messageWithFiles(prompt, attachments.paths), resumeId};
    onStarted((await postJson<{sessionId: string}>("/api/sessions", body)).sessionId);
  };
  return (
    <Dialog title={title} titleAsWritten={titleAsWritten} confirmLabel={t.start} destructive={false} blocked={!attachments.ready} onConfirm={start} onClose={onClose}>
      {resumeId !== null && <p className="muted">{account.kind === "own"
        ? t.resumeOwn(shortId(resumeId)) : t.resumeMove(shortId(resumeId), account.exclude ?? "")}</p>}
      <MessageField id="start-prompt" rows={5} value={prompt} onChange={setPrompt} attachments={attachments} />
      {fields.view}
    </Dialog>
  );
};
