import {useState} from "react";
import type {MessageDelivery, QueuedMessage, SessionState, SessionSummary} from "../../../shared/sessions";
import {messageOf, postJson, usePolled} from "../api";
import {Dialog} from "../components/Dialog";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import type {Dict} from "../i18n/tr";
import {HooksNotice} from "./HooksNotice";
import {QueueList} from "./QueueList";
import {useSessions} from "./SessionsContext";
import {StartDialog} from "./StartDialog";

/**
 * The message box under a timeline. A live panel session takes the message directly; a session
 * open in a terminal gets it through its hooks (after its next tool call, as its turn ends, or at
 * once while it idles at its prompt); a closed session is resumed with it, on its own Claude
 * account or (copied there) on another one. Until the stream has said which, nothing can be sent:
 * a live session must not be offered "resume" in the meantime. In a worktree a session is read-only
 * while a terminal has it, once the worktree is gone, and always in one the panel did not open.
 */

const readOnly = (worktree: SessionSummary["worktree"], state: SessionState, t: Dict): string | null =>
  (worktree === null ? null : worktree.cardId === null ? t.readOnlyForeign(worktree.path) : !worktree.present ? t.readOnlyGone
    : state.liveness === "terminal_active" ? t.readOnlyTerminal : null);

type Props = {sessionId: string; state: SessionState | null; queue: QueuedMessage[]; onStarted: (sessionId: string) => void};

export const Composer = ({sessionId, state, queue, onStarted}: Props) => {
  const {t} = useI18n();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<"resume" | "move" | "stop" | null>(null);
  const accounts = usePolled<string[]>("/api/claude-configs", 0);
  const worktree = useSessions().sessions.data?.find((session) => session.sessionId === sessionId)?.worktree ?? null;
  if (state === null) {
    return <div className="composer"><p className="label">{t.readingState}</p></div>;
  }
  const panel = state.liveness === "panel_idle" || state.liveness === "panel_running";
  // A live panel session keeps its Send and Stop whatever became of its worktree.
  const closed = panel ? null : readOnly(worktree, state, t);
  if (closed !== null) {
    return <div className="composer"><p className="muted">{closed}</p><QueueList sessionId={sessionId} queue={queue} /></div>;
  }
  const live = panel || state.liveness === "terminal_active";
  const movable = (accounts.data ?? []).some((dir) => dir !== state.configDir);
  const send = (): void => {
    setError(null);
    postJson<MessageDelivery>(`/api/sessions/${sessionId}/messages`, {text: text.trim()})
      .then(() => setText(""), (failure: unknown) => setError(messageOf(failure)));
  };
  return (
    <div className="composer">
      {state.liveness === "terminal_active" && <HooksNotice />}
      <QueueList sessionId={sessionId} queue={queue} />
      <textarea rows={3} value={text}
        placeholder={panel ? t.composePanel : live ? t.composeTerminal : t.composeClosed}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => { if (live && event.key === "Enter" && (event.metaKey || event.ctrlKey) && text.trim() !== "") { send(); } }} />
      <div className="spread">
        <span className="label composer-hint" title={!panel && live ? t.terminalDetail : undefined}>
          {panel ? t.hintPanel : live ? t.hintTerminal : state.exitInfo ?? t.closedSession}
        </span>
        <div className="row">
          {panel && <button type="button" className="btn" onClick={() => setDialog("stop")}>{t.stop}</button>}
          {live
            ? <button type="button" className="btn btn-primary" disabled={text.trim() === ""} onClick={send}>{panel ? t.send : t.queueMessage}</button>
            : (
              <>
                {movable && <button type="button" className="btn" onClick={() => setDialog("move")}>{t.resumeElsewhere}</button>}
                <button type="button" className="btn btn-primary" onClick={() => setDialog("resume")}>{t.resumeInPanel}</button>
              </>
            )}
        </div>
      </div>
      <ErrorLine error={error} />
      {(dialog === "resume" || dialog === "move") && (
        <StartDialog title={dialog === "move" ? t.resumeElsewhere : t.resumeSession} resumeId={sessionId}
          account={dialog === "move" ? {kind: "pick", exclude: state.configDir} : {kind: "own"}}
          initialPrompt={text.trim() === "" ? t.carryOn : text.trim()}
          onStarted={(id) => { setText(""); onStarted(id); }} onClose={() => setDialog(null)} />
      )}
      {dialog === "stop" && (
        <Dialog title={t.stopSession} confirmLabel={t.stop} destructive onClose={() => setDialog(null)}
          onConfirm={() => postJson<{stopping: boolean}>(`/api/sessions/${sessionId}/stop`, {}).then(() => undefined)}>
          <p>{t.stopBody}</p>
        </Dialog>
      )}
    </div>
  );
};
