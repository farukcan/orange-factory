import {useState} from "react";
import type {SessionLiveness, SessionSummary} from "../../../shared/sessions";
import {Chip, Empty, Loading, PageHead} from "../components/ui";
import {dateTime, shortId, usd} from "../format";
import {useI18n} from "../i18n/context";
import {navigate, sessionHref} from "../router";
import {RenameDialog} from "../session/RenameDialog";
import {SessionsError, useSessions} from "../session/SessionsContext";
import {StartDialog} from "../session/StartDialog";

/**
 * Every session of this project on every Claude account, newest first: name, state, where it runs,
 * account, last activity and cost. Filter by text or state; start a new one, or rename one.
 */

type Filter = SessionLiveness | "all" | "live";

const matches = (session: SessionSummary, filter: Filter, query: string): boolean =>
  (filter === "all" || (filter === "live" ? session.liveness !== "inactive" : session.liveness === filter))
  && `${session.title ?? ""} ${session.sessionId} ${session.configDir}`.toLowerCase().includes(query.toLowerCase());

export const SessionsPage = () => {
  const {t} = useI18n();
  const {sessions, permissions} = useSessions();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [starting, setStarting] = useState(false);
  const [renaming, setRenaming] = useState<SessionSummary | null>(null);
  const waiting = new Set((permissions.data ?? []).map((request) => request.sessionId));
  const shown = (sessions.data ?? []).filter((session) => matches(session, filter, query))
    .sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));
  return (
    <>
      <PageHead index="02" label={t.navSessions} title={t.sessionsTitle}
        actions={<button type="button" className="btn btn-primary" onClick={() => setStarting(true)}>{t.newSession}</button>} />
      <div className="row">
        <input type="search" placeholder={t.searchSessions} value={query} onChange={(event) => setQuery(event.target.value)} />
        <select value={filter} onChange={(event) => setFilter(event.target.value as Filter)}>
          <option value="all">{t.filterAll}</option>
          <option value="live">{t.filterLive}</option>
          {(Object.keys(t.liveness) as SessionLiveness[]).map((state) => <option key={state} value={state}>{t.liveness[state]}</option>)}
        </select>
      </div>
      <SessionsError />
      {sessions.data === null ? <Loading /> : shown.length === 0 ? <Empty text={t.noSessions} /> : (
        <table className="table">
          <thead><tr><th>{t.sessionName}</th><th>{t.state}</th><th>{t.sourceColumn}</th><th>{t.account}</th>
            <th className="num">{t.lastActivity}</th><th className="num">{t.cost}</th><th /></tr></thead>
          <tbody>
            {shown.map((session) => (
              <tr key={session.sessionId} className="link-row" onClick={() => navigate(sessionHref(session.sessionId))}>
                <td>{session.title ?? <span className="muted">{shortId(session.sessionId)}</span>}</td>
                <td>{waiting.has(session.sessionId) ? <Chip tone="waiting">{t.permissionRequest}</Chip>
                  : <Chip tone={session.liveness === "inactive" ? "neutral" : "live"}>{t.liveness[session.liveness]}</Chip>}</td>
                <td>{t.source[session.source]}</td>
                <td className="mono-id">{session.configDir}</td>
                <td className="num">{dateTime(session.lastActivityAt, t.locale)}</td>
                <td className="num">{usd(session.costUSD)}</td>
                <td><button type="button" className="btn" onClick={(event) => { event.stopPropagation(); setRenaming(session); }}>{t.rename}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {starting && (
        <StartDialog title={t.newSession} resumeId={null} account={{kind: "pick", exclude: null}} initialPrompt=""
          onStarted={(id) => navigate(sessionHref(id))} onClose={() => setStarting(false)} />
      )}
      {renaming !== null && (
        <RenameDialog sessionId={renaming.sessionId} title={renaming.title ?? ""} onDone={sessions.reload} onClose={() => setRenaming(null)} />
      )}
    </>
  );
};
