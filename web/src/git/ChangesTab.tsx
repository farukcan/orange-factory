import {useState} from "react";
import {hasSide, type GitChange, type GitDiff, type GitStatus} from "../../../shared/git";
import {usePolled} from "../api";
import {Dialog} from "../components/Dialog";
import {Empty, ErrorLine, Loading} from "../components/ui";
import {useShowPicked} from "../files/useShowPicked";
import {useI18n} from "../i18n/context";
import {ChangeList, type Selection} from "./ChangeList";
import {CommitBox} from "./CommitBox";
import {DiffView} from "./DiffView";
import type {GitActions} from "./useGitActions";

/** Working tree and index beside the selected file's diff (above it on a narrow screen), with the commit box under the lists. */

const DIFF_POLL_MS = 5000;

const FileDiff = ({selection}: {selection: Selection}) => {
  const {t} = useI18n();
  const diff = usePolled<GitDiff>(`/api/git/diff?path=${encodeURIComponent(selection.path)}&side=${selection.side}`, DIFF_POLL_MS);
  return (
    <div className="git-diff-pane">
      <p className="file-path">{selection.path} <span className="muted">· {selection.side === "staged" ? t.gitStagedDiff : selection.side === "untracked" ? t.gitNewFile : t.gitWorkingDiff}</span></p>
      <ErrorLine error={diff.error} />
      {diff.data === null ? <Loading /> : <DiffView diff={diff.data} />}
    </div>
  );
};

// A selection whose change was committed, staged or discarded meanwhile no longer has that diff.
const stillThere = (status: GitStatus, selection: Selection | null): boolean =>
  selection !== null && status.changes.some((change) => change.path === selection.path && hasSide(change, selection.side));

/** `writes` counts finished git writes: the diff pane refetches after each instead of up to 5 s later. */
export const ChangesTab = ({status, actions, writes}: {status: GitStatus; actions: GitActions; writes: number}) => {
  const {t} = useI18n();
  const [selected, setSelected] = useState<Selection | null>(null);
  const [discarding, setDiscarding] = useState<GitChange | null>(null);
  const visible = stillThere(status, selected) ? selected : null;
  const key = visible === null ? null : `${visible.side}:${visible.path}`;
  // By the pick, not by `visible`: a change that leaves the list and comes back must not move the page.
  const main = useShowPicked(selected === null ? null : selected.path, selected);
  return (
    <div className="git-split">
      <div className="git-side">
        {status.truncated && <p className="notice">{t.gitListTruncated}</p>}
        {status.changes.length === 0 ? <Empty text={t.gitClean} />
          : <ChangeList changes={status.changes} selected={visible} actions={actions} onSelect={setSelected} onDiscard={setDiscarding} />}
        <CommitBox stagedCount={status.changes.filter((change) => change.staged !== null).length} actions={actions} />
      </div>
      <div className="git-main" ref={main}>
        {visible === null ? <Empty text={t.gitPickFile} /> : <FileDiff key={`${key}:${writes}`} selection={visible} />}
      </div>
      {discarding !== null && (
        <Dialog title={t.gitDiscard} confirmLabel={t.gitDiscard} destructive
          onConfirm={() => actions.call({endpoint: "discard", body: {path: discarding.path}})} onClose={() => setDiscarding(null)}>
          <p>{discarding.unstaged === "?" ? t.gitDeleteUntracked(discarding.path) : t.gitDropUnstaged(discarding.path)}</p>
          <p className="muted">{t.gitDiscardBackup}</p>
        </Dialog>
      )}
    </div>
  );
};
