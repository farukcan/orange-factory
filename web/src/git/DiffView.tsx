import {useMemo} from "react";
import type {GitDiff} from "../../../shared/git";
import {Empty, ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {diffRows} from "./diff-lines";
import {useDiffColors} from "./useDiffColors";

/** A unified diff as a table: old and new line numbers, then the line, tinted by kind and coloured as code. */

export const DiffView = ({diff}: {diff: GitDiff}) => {
  const {t} = useI18n();
  const rows = useMemo(() => diffRows(diff.text), [diff.text]);
  const {html, error} = useDiffColors(rows);
  if (diff.text.trim() === "") {
    return <Empty text={t.gitNoDiff} />;
  }
  return (
    <div className="diff">
      {diff.binary && <p className="notice">{t.gitBinary}</p>}
      {diff.truncated && <p className="notice">{t.gitDiffTruncated}</p>}
      <ErrorLine error={error === null ? null : t.gitDiffColorFailed(error)} />
      <table>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className={`diff-${row.kind}`}>
              <td className="diff-num">{row.oldLine ?? ""}</td>
              <td className="diff-num">{row.newLine ?? ""}</td>
              <td className="diff-text">
                {html.has(index) ? <>{row.text[0]}<span dangerouslySetInnerHTML={{__html: html.get(index) ?? ""}} /></> : row.text}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
