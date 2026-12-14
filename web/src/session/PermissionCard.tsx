import {useState} from "react";
import type {PermissionDecision, PermissionRequest} from "../../../shared/sessions";
import {messageOf, postJson} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {questionsOf, QuestionsForm} from "./QuestionsForm";

/** One permission prompt of a panel session: allow (AskUserQuestion: answer), or deny with a reason Claude reads. */


const INPUT_PREVIEW = 1600;

export const PermissionCard = ({request}: {request: PermissionRequest}) => {
  const {t} = useI18n();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const decide = (body: PermissionDecision): void => {
    setBusy(true);
    postJson<{decided: boolean}>(`/api/permissions/${request.id}`, body).catch((failure: unknown) => {
      setError(messageOf(failure));
      setBusy(false);
    });
  };
  const input = JSON.stringify(request.input, null, 2);
  const questions = questionsOf(request.toolName, request.input);
  return (
    <section className="perm-card" aria-label={t.permissionRequest}>
      <p className="perm-head"><span className="label">{t.permissionRequest}</span><span className="tl-tag">{request.toolName}</span></p>
      {questions === null ? <pre className="tl-out">{input.length > INPUT_PREVIEW ? `${input.slice(0, INPUT_PREVIEW)}…` : input}</pre>
        : <QuestionsForm id={request.id} questions={questions} busy={busy} onAnswer={(answers) => decide({behavior: "answer", answers})} />}
      <input type="text" placeholder={t.denyReason} value={reason} onChange={(event) => setReason(event.target.value)} />
      <div className="row">
        {questions === null && <button type="button" className="btn btn-primary" disabled={busy} onClick={() => decide({behavior: "allow"})}>{t.allow}</button>}
        <button type="button" className="btn btn-ink" disabled={busy}
          onClick={() => decide({behavior: "deny", message: reason.trim() === "" ? t.denyDefault : reason.trim()})}>{t.deny}</button>
      </div>
      <ErrorLine error={error} />
    </section>
  );
};
