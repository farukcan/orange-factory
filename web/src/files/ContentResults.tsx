import type {ContentSearchResult} from "../../../shared/files";
import {useI18n} from "../i18n/context";
import type {EditorReveal} from "./CodeEditor";

/** Matching lines grouped by file; a line opens its file with the match selected. */

type Props = {
  result: ContentSearchResult;
  selected: string | null;
  reveal: EditorReveal | null;
  onOpenAt: (path: string, reveal: EditorReveal) => void;
};

export const ContentResults = ({result, selected, reveal, onOpenAt}: Props) => {
  const {t} = useI18n();
  if (result.files.length === 0) {
    return <p className="muted">{t.contentNone}</p>;
  }
  return (
    <div className="tree-scroll">
      {result.files.map((file) => (
        <div key={file.path}>
          <p className="content-file">{file.path}</p>
          {file.matches.map((match) => (
            <button key={match.line} type="button"
              className={file.path === selected && reveal?.line === match.line ? "tree-row active" : "tree-row"}
              onClick={() => onOpenAt(file.path, {line: match.line, column: match.column, length: match.length})}>
              <span className="tree-size">{match.line}</span>
              <span className="tree-name hit-text">{match.before}<mark>{match.hit}</mark>{match.after}</span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
};
