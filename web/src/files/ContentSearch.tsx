import {useState} from "react";
import type {ContentQuery} from "../../../shared/files";
import {SearchInput} from "../components/SearchInput";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import type {EditorReveal} from "./CodeEditor";
import {ContentResults} from "./ContentResults";
import {useContentSearch} from "./useContentSearch";

/** Search inside the project's files with the editor's three options: match case, whole word, regex. */

type Option = "caseSensitive" | "wholeWord" | "regex";

type Props = {selected: string | null; reveal: EditorReveal | null; onOpenAt: (path: string, reveal: EditorReveal) => void};

export const ContentSearch = ({selected, reveal, onOpenAt}: Props) => {
  const {t} = useI18n();
  const [query, setQuery] = useState<ContentQuery>({text: "", caseSensitive: false, wholeWord: false, regex: false});
  const search = useContentSearch(query);
  const option = (key: Option, label: string, name: string) => (
    <button type="button" className={query[key] ? "btn btn-ink" : "btn"} aria-pressed={query[key]} title={name}
      aria-label={`${label}: ${name}`} onClick={() => setQuery({...query, [key]: !query[key]})}>{label}</button>
  );
  const lines = search.result?.files.reduce((sum, file) => sum + file.matches.length, 0) ?? 0;
  return (
    <div className="file-tree">
      <SearchInput placeholder={t.searchContent} value={query.text} onChange={(text) => setQuery({...query, text})} />
      <div className="row">
        <span className="mode-toggle search-options" role="group" aria-label={t.searchOptions}>
          {option("caseSensitive", "Aa", t.matchCase)}{option("wholeWord", "ab", t.wholeWord)}{option("regex", ".*", t.useRegex)}
        </span>
        <span className="muted" aria-live="polite">
          {search.searching ? t.contentSearching : search.result !== null && t.contentSummary(lines, search.result.files.length)}
          {!search.searching && search.result?.truncated === true && ` · ${t.contentLimited}`}
        </span>
      </div>
      <ErrorLine error={search.error} />
      {search.result !== null && <ContentResults result={search.result} selected={selected} reveal={reveal} onOpenAt={onOpenAt} />}
    </div>
  );
};
