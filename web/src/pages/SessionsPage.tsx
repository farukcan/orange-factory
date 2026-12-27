import {useState} from "react";
import type {SessionLiveness, SessionSummary} from "../../../shared/sessions";
import {foldText, matchesAll, queryWords} from "../../../shared/search";
import {SearchInput} from "../components/SearchInput";
import {SessionName} from "../components/SessionName";
import {Chip, Empty, ErrorLine, Loading, PageHead} from "../components/ui";
import {dateTime, usd} from "../format";
import {useI18n} from "../i18n/context";
import {navigate, sessionHref, useCreateDialog} from "../router";
import {LIVENESS_TONE} from "../session/liveness-tone";
import {RenameDialog} from "../session/RenameDialog";
import {SearchHits} from "../session/SearchHits";
import {SessionsError, useSessions} from "../session/SessionsContext";
import {StartDialog} from "../session/StartDialog";
import {useSessionSearch} from "../session/useSessionSearch";
import {SessionOrigin} from "../work/SessionOrigin";
import {TurnBadge} from "../work/TurnBadge";

/**
 * Every session of this project and its worktrees on every Claude account, newest first: name, card
 * and agent, state, where it runs, account, last activity and cost. Filter by state and by text: name,
 * id, card, agent and account at once, the messages once typing pauses (docs/spec.md §4 "Arama"). Start a new one, or rename one.
 */

type Filter = SessionLiveness | "all" | "live";

const inState = (session: SessionSummary, filter: Filter): boolean =>
  filter === "all" || (filter === "live" ? session.liveness !== "inactive" : session.liveness === filter);

const named = (session: SessionSummary, words: string[]): boolean =>
  matchesAll(foldText(`${session.title ?? ""} ${session.sessionId} ${session.worktree?.cardId ?? ""} ${session.agent ?? ""} ${session.configDir}`), words);

export const SessionsPage = ({creating}: {creating: boolean}) => {
  const {t} = useI18n();
  const {sessions, permissions} = useSessions();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const starting = useCreateDialog(creating);
  const [renaming, setRenaming] = useState<SessionSummary | null>(null);
  const search = useSessionSearch(query);
  const words = queryWords(query);
  const waiting = new Set((permissions.data ?? []).map((request) => request.sessionId));
  const shown = (sessions.data ?? []).filter((session) => inState(session, filter)
    && (named(session, words) || search.results?.has(session.sessionId) === true))
    .sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));
  return (
    <>
      <PageHead label={t.navSessions} title={t.sessionsTitle}
        actions={<button type="button" className="btn btn-primary" onClick={starting.show}>{t.newSession}</button>} />
      <div className="session-filter">
        <SearchInput placeholder={t.searchSessions} value={query} onChange={setQuery} />
        <select value={filter} onChange={(event) => setFilter(event.target.value as Filter)}>
          <option value="all">{t.filterAll}</option>
          <option value="live">{t.filterLive}</option>
          {(Object.keys(t.liveness) as SessionLiveness[]).map((state) => <option key={state} value={state}>{t.liveness[state]}</option>)}
        </select>
      </div>
      {search.searching && <span className="label">{t.searchingMessages}</span>}
      <ErrorLine error={search.error} />
      <SessionsError />
      {sessions.data === null ? <Loading /> : shown.length === 0 ? <Empty text={t.noSessions} /> : (
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>{t.sessionName}</th><th>{t.state}</th><th>{t.sourceColumn}</th><th>{t.account}</th>
              <th className="num">{t.lastActivity}</th><th className="num">{t.cost}</th><th /></tr></thead>
            <tbody>
              {shown.map((session) => (
                <tr key={session.sessionId} className="link-row" onClick={() => navigate(sessionHref(session.sessionId))}>
                  <td>
                    <SessionName session={session} />
                    <SessionOrigin session={session} />
                    <SearchHits sessionId={session.sessionId} result={search.results?.get(session.sessionId) ?? null} words={words} />
                  </td>
                  <td>
                    <span className="row">
                      {waiting.has(session.sessionId) ? <Chip tone="waiting">{t.permissionRequest}</Chip>
                        : <Chip tone={LIVENESS_TONE[session.liveness]}>{t.liveness[session.liveness]}</Chip>}
                      <TurnBadge turn={session.turn} short={false} />
                    </span>
                  </td>
                  <td>{t.source[session.source]}</td>
                  <td className="mono-id">{session.configDir}</td>
                  <td className="num">{dateTime(session.lastActivityAt, t.locale)}</td>
                  <td className="num">{usd(session.costUSD)}</td>
                  <td><button type="button" className="btn" onClick={(event) => { event.stopPropagation(); setRenaming(session); }}>{t.rename}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {starting.open && (
        <StartDialog title={t.newSession} resumeId={null} account={{kind: "pick", exclude: null}} initialPrompt="" initialFiles={[]}
          onStarted={(id) => navigate(sessionHref(id))} onClose={starting.close} />
      )}
      {renaming !== null && (
        <RenameDialog sessionId={renaming.sessionId} title={renaming.title ?? ""} onDone={sessions.reload} onClose={() => setRenaming(null)} />
      )}
    </>
  );
};
