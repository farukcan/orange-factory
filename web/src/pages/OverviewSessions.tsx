import {SessionName, type SessionNamed} from "../components/SessionName";
import {SectionTitle} from "../components/ui";
import {usd} from "../format";
import {useI18n} from "../i18n/context";
import {sessionHref} from "../router";
import {PermissionCard} from "../session/PermissionCard";
import {liveSessions, SessionsError, useSessions} from "../session/SessionsContext";
import {AccountLimits} from "./AccountLimits";

/** The overview's session part: prompts waiting for a decision (answered in place), sessions working now, plan limits. */

export const OverviewSessions = () => {
  const {t} = useI18n();
  const {sessions, permissions} = useSessions();
  const all = sessions.data ?? [];
  const live = liveSessions(all);
  const nameOf = (sessionId: string): SessionNamed => all.find((session) => session.sessionId === sessionId) ?? {sessionId, title: null};
  return (
    <>
      <SessionsError />
      {(permissions.data ?? []).length > 0 && (
        <section className="panel-section">
          <p className="label">{t.permissionsWaiting((permissions.data ?? []).length)}</p>
          {(permissions.data ?? []).map((request) => (
            <div key={request.id}>
              <a className="card-link" href={sessionHref(request.sessionId)}><SessionName session={nameOf(request.sessionId)} /></a>
              <PermissionCard request={request} />
            </div>
          ))}
        </section>
      )}
      {live.length > 0 && (
        <section className="panel-section">
          <p className="label">{t.liveSessions(live.length)}</p>
          {live.map((session) => (
            <div key={session.sessionId} className="spread">
              <a className="card-link" href={sessionHref(session.sessionId)}><SessionName session={session} /></a>
              <span className="mono-id">{t.liveness[session.liveness]} · {usd(session.costUSD)}</span>
            </div>
          ))}
        </section>
      )}
      <SectionTitle title={t.navAccounts} />
      <AccountLimits />
    </>
  );
};
