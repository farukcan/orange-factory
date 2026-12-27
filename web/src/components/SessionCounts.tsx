import {useI18n} from "../i18n/context";
import {liveSessions, useSessions} from "../session/SessionsContext";
import {Count} from "./ui";

/**
 * Badges of the Sessions nav item, matching the live list's dots: running (green, round) and idle (blue outline) live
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
      {running > 0 && <Count className="count count-running" value={running} label={t.sessionsRunning(running)} />}
      {idle > 0 && <Count className="count count-idle" value={idle} label={t.sessionsIdle(idle)} />}
      {waiting > 0 && <Count className="count" value={waiting} label={t.permissionsWaiting(waiting)} />}
    </span>
  );
};
