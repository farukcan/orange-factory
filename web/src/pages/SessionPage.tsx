import {useState} from "react";
import {CopyButton} from "../components/CopyButton";
import {PageHead} from "../components/ui";
import {dateTime, resumeCommand, shortId, usd} from "../format";
import {useI18n} from "../i18n/context";
import {navigate, reviewHref, sessionHref, type EventFocus} from "../router";
import {RenameDialog} from "../session/RenameDialog";
import {SessionView} from "../session/SessionView";
import {useSessions} from "../session/SessionsContext";
import {SessionOrigin} from "../work/SessionOrigin";
import {TurnBadge} from "../work/TurnBadge";

/** One session on its own page: its name, card and agent, when and where it ran, what it cost, and its live view (opened on `focus`, if set). */

export const SessionPage = ({sessionId, focus}: {sessionId: string; focus: EventFocus | null}) => {
  const {t} = useI18n();
  const {sessions} = useSessions();
  const [renaming, setRenaming] = useState(false);
  const summary = sessions.data?.find((session) => session.sessionId === sessionId) ?? null;
  return (
    <div className="session-page">
      <PageHead label={`${t.navSessions} / ${summary === null ? shortId(sessionId) : t.source[summary.source]}`}
        title={summary?.title != null ? <span className="as-written">{summary.title}</span> : t.sessionLabel(shortId(sessionId))}
        actions={summary !== null && <button type="button" className="btn" onClick={() => setRenaming(true)}>{t.rename}</button>} />
      {summary !== null && (
        <div className="row"><SessionOrigin session={summary} /><TurnBadge turn={summary.turn} short={false} />
          {summary.worktree?.present === true && summary.worktree.cardId !== null && (
            <a className="btn btn-small" href={reviewHref(summary.worktree.cardId)} title={t.reviewTitle}>{t.review}</a>
          )}
        </div>
      )}
      {summary !== null && (
        <p className="muted">
          {t.sessionMeta(dateTime(summary.firstSeenAt, t.locale), dateTime(summary.lastActivityAt, t.locale), usd(summary.costUSD), summary.configDir)}
          {summary.worktree?.present !== false && <>{" · "}<code>claude --resume</code>{" "}
            <CopyButton className="btn btn-small" text={resumeCommand(sessionId, summary.configDir, summary.worktree?.path ?? null)} /></>}
        </p>
      )}
      {/* A new session (resumed from this one) starts with its own timeline and no subagent open. */}
      <SessionView key={sessionId} sessionId={sessionId} focus={focus} onStarted={(id) => navigate(sessionHref(id))} />
      {renaming && summary !== null && (
        <RenameDialog sessionId={sessionId} title={summary.title ?? ""} onDone={sessions.reload} onClose={() => setRenaming(false)} />
      )}
    </div>
  );
};
