import type {Card} from "../../../shared/cards";
import {queryWords} from "../../../shared/search";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {SearchHits} from "../session/SearchHits";
import {SessionsError, useSessions} from "../session/SessionsContext";
import {useSessionSearch} from "../session/useSessionSearch";
import {mentioningSessions} from "./card-work";
import {SessionLine} from "./SessionLine";

/**
 * Beside a card: the sessions whose messages name its id (MD-005), searched when the page opens; the rest of
 * the page does not wait. Those of its worktree are in the work panel above.
 */
export const Mentions = ({card}: {card: Card}) => {
  const {t} = useI18n();
  const sessions = useSessions().sessions.data;
  const {results, error} = useSessionSearch(card.id);
  const words = queryWords(card.id);
  const shown = sessions === null || results === null ? null : mentioningSessions(sessions, results, card.id);
  return (
    <section className="panel-section" aria-labelledby="mentions-title">
      <h2 id="mentions-title" className="label">{t.mentionsTitle}</h2>
      <ErrorLine error={error} />
      <SessionsError />
      {shown === null && error === null && <p className="muted" role="status">{t.searchingMessages}</p>}
      {shown?.length === 0 && <p className="muted" role="status">{t.noMentions}</p>}
      {shown?.map((session) => (
        <SessionLine key={session.sessionId} session={session}>
          <SearchHits sessionId={session.sessionId} result={results?.get(session.sessionId) ?? null} words={words} />
        </SessionLine>
      ))}
    </section>
  );
};
