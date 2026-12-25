import {useState} from "react";
import type {GitCommitDetail, GitLog} from "../../../shared/git";
import {usePolled} from "../api";
import {Empty, ErrorLine, Loading} from "../components/ui";
import {useShowPicked} from "../files/useShowPicked";
import {dateTime} from "../format";
import {useI18n} from "../i18n/context";
import {DiffView} from "./DiffView";

/** The branch's commits, newest first (pushed or not), and the selected one in full. */

const PAGE = 50;
// The server's MAX_LOG_PAGE: the newest commits it lists in one answer.
const MAX_LIMIT = 5000;

const CommitView = ({sha}: {sha: string}) => {
  const {t} = useI18n();
  const detail = usePolled<GitCommitDetail>(`/api/git/commit?sha=${sha}`, 0);
  if (detail.data === null) {
    return <div className="git-diff-pane"><ErrorLine error={detail.error} />{detail.error === null && <Loading />}</div>;
  }
  const {commit, body, files, diff} = detail.data;
  return (
    <div className="git-diff-pane">
      <p className="file-path">{commit.subject}</p>
      <p className="mono-id">{commit.sha} · {commit.author} · {dateTime(commit.date, t.locale)}</p>
      {body !== "" && <pre className="git-body">{body}</pre>}
      <table className="table git-files">
        <tbody>
          {files.map((file) => (
            <tr key={file.path}>
              <td className="git-add">{file.additions === null ? t.gitBinaryShort : `+${file.additions}`}</td>
              <td className="git-del">{file.deletions === null ? "" : `−${file.deletions}`}</td>
              <td>{file.path}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <DiffView diff={diff} />
    </div>
  );
};

/** `head` changes the log URL whenever HEAD or the upstream moves or a write finishes, so the list refetches then. */
export const HistoryTab = ({head}: {head: string}) => {
  const {t} = useI18n();
  const [limit, setLimit] = useState(PAGE);
  const [selected, setSelected] = useState<string | null>(null);
  const log = usePolled<GitLog>(`/api/git/log?skip=0&count=${limit}&head=${encodeURIComponent(head)}`, 0);
  const main = useShowPicked(selected, null);
  return (
    <div className="git-split">
      <div className="git-side">
        <ErrorLine error={log.error} />
        {log.data === null ? <Loading /> : (
          <div className="git-list">
            {log.data.commits.map((commit) => (
              <button key={commit.sha} type="button" className={selected === commit.sha ? "git-commit-row active" : "git-commit-row"} onClick={() => setSelected(commit.sha)}>
                <span className="git-commit-subject">{commit.subject}</span>
                <span className="mono-id">
                  {commit.shortSha} · {commit.author} · {dateTime(commit.date, t.locale)}
                  {!commit.pushed && <span className="git-unpushed" title={t.gitNotOnRemote}>{t.gitNotPushed}</span>}
                </span>
              </button>
            ))}
            {log.data.hasMore && limit < MAX_LIMIT && <button type="button" className="btn" onClick={() => setLimit(limit + PAGE)}>{t.gitOlder(PAGE)}</button>}
          </div>
        )}
      </div>
      <div className="git-main" ref={main}>
        {selected === null ? <Empty text={t.gitPickCommit} /> : <CommitView key={selected} sha={selected} />}
      </div>
    </div>
  );
};
