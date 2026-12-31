import type {GitStatus} from "../../../shared/git";
import {useI18n} from "../i18n/context";
import type {GitActions} from "./useGitActions";

/** Where HEAD is and how it stands against its upstream, with the remote and branch actions. */

type Props = {status: GitStatus; actions: GitActions; onPush: () => void; onBranch: () => void};

export const BranchBar = ({status, actions, onPush, onBranch}: Props) => {
  const {t} = useI18n();
  const {branch} = status;
  const sync = branch.upstream === null ? t.gitNoUpstream
    : branch.ahead === null || branch.behind === null ? t.gitUpstreamGone
      : branch.ahead === 0 && branch.behind === 0 ? t.gitInSync : t.gitAheadBehind(branch.ahead, branch.behind);
  const ahead = branch.ahead ?? 0;
  const behind = branch.behind ?? 0;
  // Push stays open without an upstream, and with one whose remote branch is gone (ahead null).
  const nothingToPush = branch.upstream !== null && branch.ahead === 0;
  // One orange button on the page (KNW-004): with something staged it is Commit (CommitBox), else Push.
  const staged = status.changes.some((change) => change.staged !== null);
  return (
    <div className="git-bar">
      <div className="git-bar-head">
        <span className="label">Branch</span>
        <p className="git-branch" lang="en">{branch.name ?? `detached @ ${branch.oid?.slice(0, 7) ?? "?"}`}</p>
        <p className="mono-id"><span lang="en">{branch.upstream ?? "—"}</span> · {sync}</p>
      </div>
      <div className="row">
        <button type="button" className="btn" disabled={actions.busy} onClick={onBranch}>Branch…</button>
        <button type="button" className="btn" disabled={actions.busy || branch.upstream === null} onClick={() => actions.fire({endpoint: "fetch", body: {}})}>Fetch</button>
        <button type="button" className="btn" disabled={actions.busy || branch.upstream === null} onClick={() => actions.fire({endpoint: "pull", body: {}})}
          title={t.gitPullHint}>Pull{behind > 0 ? ` ↓${behind}` : ""}</button>
        <button type="button" className={staged ? "btn" : "btn btn-primary"} disabled={actions.busy || branch.name === null || nothingToPush}
          onClick={onPush}>Push{ahead > 0 ? ` ↑${ahead}` : ""}</button>
      </div>
    </div>
  );
};
