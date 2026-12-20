import {useI18n} from "../i18n/context";
import {liveSessions, useSessions} from "../session/SessionsContext";

/**
 * Badges of the Sessions nav item, matching the live list's dots: running (green) and idle (blue) live
 * sessions, and open permission prompts (orange); a session waiting on a prompt counts only there.
 */
export const SessionCounts = () => {
  const {t} = useI18n();
  const {sessions, permissions} = useSessions();
  const prompted = new Set((permissions.data ?? []).map((request) => request.sessionId));
  const live = liveSessions(sessions.data ?? []).filter((session) => !prompted.has(session.sessionId));
  const idle = live.filter((session) => session.liveness === "panel_idle").length;
  const running = live.length - idle;
  const waiting = permissions.data?.length ?? 0;
  return (
    <span className="counts">
      {running > 0 && <span className="count count-running" title={t.sessionsRunning(running)}>{running}</span>}
      {idle > 0 && <span className="count count-idle" title={t.sessionsIdle(idle)}>{idle}</span>}
      {waiting > 0 && <span className="count" title={t.permissionsWaiting(waiting)}>{waiting}</span>}
    </span>
  );
};
