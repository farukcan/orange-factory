import {useEffect, useState} from "react";
import type {SessionSearchResult} from "../../../shared/sessions";
import {MESSAGE_SEARCH_MIN} from "../../../shared/search";
import {getJson, messageOf} from "../api";

/**
 * The sessions whose messages match `query` (docs/spec.md §4 "Arama"), asked once typing pauses.
 * `results` is null while the query is too short for a message search.
 */

export type SessionSearch = {results: Map<string, SessionSearchResult> | null; searching: boolean; error: string | null};

const IDLE: SessionSearch = {results: null, searching: false, error: null};
const PAUSE_MS = 300;

export const useSessionSearch = (query: string): SessionSearch => {
  const [search, setSearch] = useState<SessionSearch>(IDLE);
  const text = query.trim();
  useEffect(() => {
    if (text.length < MESSAGE_SEARCH_MIN) {
      setSearch(IDLE);
      return undefined;
    }
    let stale = false;
    setSearch((current) => ({...current, searching: true}));
    const timer = window.setTimeout(() => {
      getJson<SessionSearchResult[]>(`/api/sessions/search?q=${encodeURIComponent(text)}`).then(
        (list) => { if (!stale) { setSearch({results: new Map(list.map((result) => [result.sessionId, result])), searching: false, error: null}); } },
        (failure: unknown) => { if (!stale) { setSearch({results: null, searching: false, error: messageOf(failure)}); } },
      );
    }, PAUSE_MS);
    return () => {
      stale = true;
      window.clearTimeout(timer);
    };
  }, [text]);
  return search;
};
