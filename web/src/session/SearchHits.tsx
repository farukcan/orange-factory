import type {SearchHit, SessionSearchResult} from "../../../shared/sessions";
import {markWords} from "../../../shared/search";
import {dateTime} from "../format";
import {useI18n} from "../i18n/context";
import {eventHref} from "../router";

/** A session row's search hits (none: nothing): the first few, each a link to its message, and how many in all. */

const Snippet = ({text, words}: {text: string; words: string[]}) => (
  <span className="hit-text">
    {markWords(text, words).map((part, index) => (part.hit ? <mark key={index}>{part.text}</mark> : part.text))}
  </span>
);

export const SearchHits = ({sessionId, result, words}: {sessionId: string; result: SessionSearchResult | null; words: string[]}) => {
  const {t} = useI18n();
  if (result === null) {
    return null;
  }
  const who = (hit: SearchHit): string =>
    `${hit.kind === "assistant" ? "Claude" : hit.agentId === null ? t.you : t.task}${hit.agentId === null ? "" : " · subagent"}`;
  return (
    <div className="hits">
      {result.hits.map((hit) => (
        // The row opens the session; a hit opens it on its message.
        <a key={`${hit.agentId ?? ""}:${hit.eventId}`} className="hit" href={eventHref(sessionId, {event: hit.eventId, agent: hit.agentId})}
          onClick={(event) => event.stopPropagation()}>
          <span className="label">{who(hit)} · {dateTime(hit.at, t.locale)}</span>
          <Snippet text={hit.snippet} words={words} />
        </a>
      ))}
      <span className="label">{t.matchCount(result.total)}</span>
    </div>
  );
};
