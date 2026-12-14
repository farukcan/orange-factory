import {useState} from "react";
import type {GitBranches} from "../../../shared/git";
import {messageOf, usePolled} from "../api";
import {ModalFrame} from "../components/ModalFrame";
import {ErrorLine, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import type {GitActions} from "./useGitActions";

/**
 * Switch to another branch or start a new one from HEAD. Uncommitted changes move along; git
 * refuses (and the error shows here) when the other branch would overwrite them.
 */

type Props = {actions: GitActions; changeCount: number; onClose: () => void};

export const BranchDialog = ({actions, changeCount, onClose}: Props) => {
  const {t} = useI18n();
  const branches = usePolled<GitBranches>("/api/git/branches", 0);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const run = (endpoint: "switch" | "branch", target: string): void => {
    setError(null);
    actions.call({endpoint, body: {name: target}}).then(onClose, (failure: unknown) => setError(messageOf(failure)));
  };
  const data = branches.data;
  // A remote branch some local branch already tracks is reached through that local branch.
  const remoteOnly = data === null ? [] : data.remote.filter((remote) => !data.local.some((local) => local.upstream === remote));
  return (
    <ModalFrame label={t.gitSwitchBranch} locked={actions.busy} onClose={onClose}>
      <p className="dialog-head">{t.gitSwitchBranch}</p>
      <div className="dialog-body">
        {changeCount > 0 && <p className="notice">{t.gitCarryChanges(changeCount)}</p>}
        <ErrorLine error={branches.error ?? error} />
        {data === null ? <Loading /> : (
          <div className="git-branches">
            {data.local.map((branch) => (
              <div key={branch.name} className="git-branch-row">
                <span lang="en">{branch.name}</span>
                <span className="muted">{branch.upstream ?? t.gitNoUpstream}</span>
                {branch.current ? <span className="chip chip-live">{t.gitCurrent}</span>
                  : <button type="button" className="btn btn-small" disabled={actions.busy} onClick={() => run("switch", branch.name)}>{t.gitSwitch}</button>}
              </div>
            ))}
            {remoteOnly.map((remote) => (
              <div key={remote} className="git-branch-row">
                <span lang="en">{remote}</span>
                <span className="muted">{t.gitRemoteOnly}</span>
                <button type="button" className="btn btn-small" disabled={actions.busy} onClick={() => run("switch", remote)}>{t.gitTrackSwitch}</button>
              </div>
            ))}
          </div>
        )}
        <form className="row" onSubmit={(event) => { event.preventDefault(); run("branch", name.trim()); }}>
          <input type="text" value={name} placeholder={t.gitNewBranchPlaceholder} aria-label={t.gitNewBranchName} onChange={(event) => setName(event.target.value)} />
          <button type="submit" className="btn btn-ink" disabled={actions.busy || name.trim() === ""}>{t.gitCreateSwitch}</button>
        </form>
      </div>
      <div className="dialog-actions">
        <button type="button" className="btn" onClick={onClose} disabled={actions.busy}>{t.close}</button>
      </div>
    </ModalFrame>
  );
};
