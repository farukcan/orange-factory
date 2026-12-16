import {useEffect, useState} from "react";
import {CONTENT_SEARCH_MIN, type ContentQuery, type ContentSearchResult} from "../../../shared/files";
import {getJson, messageOf} from "../api";

/**
 * The lines of the project's files that match `query` (docs/spec.md §7 "İçerik araması"), asked once
 * typing pauses. `result` is null while the query is too short.
 * shortcut: results are not refreshed when files change; typing again searches anew.
 */

export type ContentSearchState = {result: ContentSearchResult | null; searching: boolean; error: string | null};

const IDLE: ContentSearchState = {result: null, searching: false, error: null};
const PAUSE_MS = 300;

const flag = (on: boolean): string => (on ? "1" : "0");

export const useContentSearch = ({text, caseSensitive, wholeWord, regex}: ContentQuery): ContentSearchState => {
  const [search, setSearch] = useState<ContentSearchState>(IDLE);
  useEffect(() => {
    if (text.length < CONTENT_SEARCH_MIN) {
      setSearch(IDLE);
      return undefined;
    }
    let stale = false;
    setSearch((current) => ({...current, searching: true}));
    const params = new URLSearchParams({q: text, case: flag(caseSensitive), word: flag(wholeWord), regex: flag(regex)});
    const timer = window.setTimeout(() => {
      getJson<ContentSearchResult>(`/api/files/search?${params}`).then(
        (result) => { if (!stale) { setSearch({result, searching: false, error: null}); } },
        (failure: unknown) => { if (!stale) { setSearch({result: null, searching: false, error: messageOf(failure)}); } },
      );
    }, PAUSE_MS);
    return () => {
      stale = true;
      window.clearTimeout(timer);
    };
  }, [text, caseSensitive, wholeWord, regex]);
  return search;
};
