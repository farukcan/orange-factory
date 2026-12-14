import {useState} from "react";
import {tokens} from "../../format";
import {useI18n} from "../../i18n/context";

/**
 * A ranked list of what takes tokens: one row per item, its bar scaled to the largest row and its
 * total on the right. A row may split into parts (a tool's call and its result). Rows of zero say
 * nothing and are left out; a long list shows its top `limit` rows until "all" is pressed.
 */

export type TokenPart = {label: string; tokens: number; color: string};
export type TokenRow = {key: string; label: string; note: string | null; parts: TokenPart[]};

const rowTotal = (row: TokenRow): number => row.parts.reduce((sum, part) => sum + part.tokens, 0);

const rowTitle = (row: TokenRow): string =>
  `${row.key}: ${row.parts.map((part) => `${part.label} ${tokens(part.tokens)}`).join(" · ")}`;

/** One row as a list's only colour carries it: a single part named "token". */
export const singleRow = (key: string, label: string, note: string | null, value: number, color: string): TokenRow =>
  ({key, label, note, parts: [{label: "token", tokens: value, color}]});

export const TokenList = ({rows, limit}: {rows: TokenRow[]; limit: number}) => {
  const {t} = useI18n();
  const [all, setAll] = useState(false);
  const ranked = rows.filter((row) => rowTotal(row) > 0).sort((a, b) => rowTotal(b) - rowTotal(a));
  if (ranked.length === 0) {
    return <p className="muted">{t.ctxNone}</p>;
  }
  const max = rowTotal(ranked[0]);
  return (
    <div className="ctx-list">
      {(all ? ranked : ranked.slice(0, limit)).map((row) => (
        <div key={row.key} className="ctx-row" title={rowTitle(row)}>
          <span className="ctx-row-label">{row.label}{row.note !== null && <span className="muted"> · {row.note}</span>}</span>
          <span className="ctx-row-bar" aria-hidden="true">
            {row.parts.filter((part) => part.tokens > 0).map((part) => (
              <span key={part.label} style={{width: `${(part.tokens / max) * 100}%`, background: part.color}} />
            ))}
          </span>
          <span className="ctx-row-num">{tokens(rowTotal(row))}</span>
        </div>
      ))}
      {ranked.length > limit && (
        <button type="button" className="btn ctx-more" onClick={() => setAll(!all)}>
          {all ? t.ctxFirst(limit) : t.ctxAll(ranked.length)}
        </button>
      )}
    </div>
  );
};
