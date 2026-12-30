import type {GitBranchState, GitLog} from "../../../shared/git";
import {usePolled} from "../api";
import {Dialog} from "../components/Dialog";
import {ErrorLine, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import type {GitActions} from "./useGitActions";

/** Confirms a push, listing the commits that will leave this machine. Never a force push. */

type Props = {branch: GitBranchState & {name: string}; actions: GitActions; onClose: () => void};

export const PushDialog = ({branch, actions, onClose}: Props) => {
  const {t} = useI18n();
  const log = usePolled<GitLog>("/api/git/log?skip=0&count=200", 0);
  const outgoing = log.data?.commits.filter((commit) => !commit.pushed) ?? [];
  const target = branch.upstream ?? `origin/${branch.name}`;
  return (
    <Dialog title={`Push → ${target}`} titleAsWritten confirmLabel="Push" destructive={false} onConfirm={() => actions.call({endpoint: "push", body: {}})} onClose={onClose}>
      {branch.upstream === null && <p>{t.gitNoUpstreamPush(branch.name)}</p>}
      {branch.ahead === null && branch.upstream !== null && <p>{t.gitUpstreamRecreate(branch.upstream)}</p>}
      {(branch.behind ?? 0) > 0 && <p className="notice">{t.gitRemoteAhead(branch.behind ?? 0)}</p>}
      <ErrorLine error={log.error} />
      {log.data === null ? <Loading /> : (
        <>
          <p>{outgoing.length === 0 ? t.gitNothingToPush : t.gitOutgoing(outgoing.length)}</p>
          <ul className="git-outgoing">
            {outgoing.map((commit) => <li key={commit.sha}><code>{commit.shortSha}</code> {commit.subject}</li>)}
          </ul>
        </>
      )}
    </Dialog>
  );
};
