import {SessionName, type SessionNamed} from "../components/SessionName";
import {SectionTitle, Stat} from "../components/ui";
import {usd} from "../format";
import {useI18n} from "../i18n/context";
import {sessionHref} from "../router";
import {PermissionCard} from "../session/PermissionCard";
import {liveSessions, SessionsError, useSessions} from "../session/SessionsContext";
import {AccountLimits} from "./AccountLimits";
import {spendTotals} from "./Usage";

/** The overview's session part: prompts waiting for a decision (answered in place), sessions working now, spend, plan limits. */

export const OverviewSessions = () => {
  const {t} = useI18n();
  const {sessions, permissions} = useSessions();
  const all = sessions.data ?? [];
  const live = liveSessions(all);
  const {total, thisMonth} = spendTotals(all);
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
      <section className="panel-section">
        <p className="label">{t.liveSessions(live.length)}</p>
        {live.map((session) => (
          <div key={session.sessionId} className="spread">
            <a className="card-link" href={sessionHref(session.sessionId)}><SessionName session={session} /></a>
            <span className="mono-id">{t.liveness[session.liveness]} · {usd(session.costUSD)}</span>
          </div>
        ))}
      </section>
      <div className="grid cols-3">
        <Stat index={1} label={t.total} value={usd(total)} note={t.totalNote} dot={0} />
        <Stat index={2} label={t.thisMonth} value={usd(thisMonth)} note={t.thisMonthNote} dot={1} />
        <Stat index={3} label={t.navSessions} value={String(all.length)} note={t.sessionsNote} dot={2} />
      </div>
      <SectionTitle letter="L" title={t.accountsTitle} />
      <AccountLimits />
    </>
  );
};
