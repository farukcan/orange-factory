import {useState} from "react";
import type {GitStatus} from "../../../shared/git";
import {usePolled} from "../api";
import {ErrorLine, Loading, PageHead, Tabs} from "../components/ui";
import {BranchBar} from "../git/BranchBar";
import {BranchDialog} from "../git/BranchDialog";
import {ChangesTab} from "../git/ChangesTab";
import {HistoryTab} from "../git/HistoryTab";
import {PushDialog} from "../git/PushDialog";
import {useGitActions} from "../git/useGitActions";
import {useI18n} from "../i18n/context";
import {liveSessions, useSessions} from "../session/SessionsContext";

/**
 * Version control of the project: branch and remote state, working-tree changes with their
 * diffs, staging and commit, history, push / pull / fetch and branches. Every write goes through
 * git itself (/api/git), which keeps its own rules: no force push, pull only fast-forwards.
 */

const STATUS_POLL_MS = 4000;

type Tab = "changes" | "history";

export const GitPage = () => {
  const {t} = useI18n();
  const live = liveSessions(useSessions().sessions.data ?? []).length;
  const status = usePolled<GitStatus>("/api/git/status", STATUS_POLL_MS);
  // Bumped after every write so the open diff and the history refetch at once.
  const [writes, setWrites] = useState(0);
  const actions = useGitActions(() => {
    status.reload();
    setWrites((value) => value + 1);
  });
  const [tab, setTab] = useState<Tab>("changes");
  const [dialog, setDialog] = useState<"push" | "branch" | null>(null);

  const data = status.data;
  return (
    <>
      {/* "git" as the title: titles are not uppercased, where a Turkish uppercase would print "GİT". */}
      <PageHead index="05" label={t.gitLabel} title="git" actions={<button type="button" className="btn" onClick={status.reload}>{t.refresh}</button>} />
      <ErrorLine error={status.error ?? actions.error} />
      {live > 0 && <p className="notice">{t.gitLiveWarning(live)}</p>}
      {actions.notice !== null && <pre className="git-notice">{actions.notice}</pre>}
      {data === null ? <Loading /> : (
        <>
          <BranchBar status={data} actions={actions} onPush={() => setDialog("push")} onBranch={() => setDialog("branch")} />
          <Tabs tabs={[{id: "changes", label: t.gitChanges(data.changes.length)}, {id: "history", label: t.gitHistory}]} active={tab} onChange={setTab} />
          {/* Hidden, not unmounted: a half-written commit message survives a look at the history. */}
          <div hidden={tab !== "changes"}><ChangesTab status={data} actions={actions} writes={writes} /></div>
          {tab === "history" && <HistoryTab head={`${data.branch.oid ?? "none"}:${data.branch.upstream ?? "none"}:${writes}`} />}
          {dialog === "push" && data.branch.name !== null && (
            <PushDialog branch={{...data.branch, name: data.branch.name}} actions={actions} onClose={() => setDialog(null)} />
          )}
          {dialog === "branch" && <BranchDialog actions={actions} changeCount={data.changes.length} onClose={() => setDialog(null)} />}
        </>
      )}
    </>
  );
};
