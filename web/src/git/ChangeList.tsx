import type {DiffSide, GitChange, GitLetter} from "../../../shared/git";
import {useI18n} from "../i18n/context";
import type {GitActions} from "./useGitActions";

/**
 * The status as two lists: what the next commit takes (staged) and what is only in the working
 * tree. A file changed in both places shows in both. A row opens its diff; its buttons move it
 * between the lists or discard the working-tree change.
 */

export type Selection = {path: string; side: DiffSide};


type Row = {change: GitChange; side: DiffSide; letter: GitLetter};

const rowsOf = (changes: GitChange[], staged: boolean): Row[] => changes.flatMap((change): Row[] => {
  const letter = staged ? change.staged : change.unstaged;
  if (letter === null) {
    return [];
  }
  return [{change, letter, side: staged ? "staged" : letter === "?" ? "untracked" : "unstaged"}];
});

type Props = {changes: GitChange[]; selected: Selection | null; actions: GitActions; onSelect: (selection: Selection) => void; onDiscard: (change: GitChange) => void};

const ChangeRow = ({row, active, actions, onSelect, onDiscard}: {row: Row; active: boolean; actions: GitActions; onSelect: () => void; onDiscard: (() => void) | null}) => {
  const {t} = useI18n();
  const slash = row.change.path.lastIndexOf("/");
  const staged = row.side === "staged";
  return (
    <div className={active ? "git-row active" : "git-row"}>
      <button type="button" className="git-row-main" onClick={onSelect} title={row.change.origPath === null ? row.change.path : `${row.change.origPath} → ${row.change.path}`}>
        <span className={`git-letter git-letter-${row.letter === "?" ? "new" : row.letter}`} title={t.gitLetter[row.letter]}>{row.letter === "?" ? "+" : row.letter}</span>
        <span className="git-name">{row.change.path.slice(slash + 1)}</span>
        <span className="git-dir">{slash < 0 ? "" : row.change.path.slice(0, slash)}</span>
      </button>
      {onDiscard !== null && <button type="button" className="git-icon" disabled={actions.busy} title={t.gitDiscard} onClick={onDiscard}>↺</button>}
      {/* Staging a conflicted file marks it resolved, markers and all: that stays in the terminal. */}
      <button type="button" className="git-icon" disabled={actions.busy || (!staged && row.change.conflicted)}
        title={row.change.conflicted && !staged ? t.gitResolveInTerminal : staged ? t.gitUnstage : t.gitStage}
        onClick={() => actions.fire({endpoint: staged ? "unstage" : "stage", body: {paths: [row.change.path]}})}>{staged ? "−" : "+"}</button>
    </div>
  );
};

type Bulk = {label: string; endpoint: "stage-all" | "unstage-all"; blocked: boolean};

const Section = ({title, rows, bulk, props}: {title: string; rows: Row[]; bulk: Bulk; props: Props}) => {
  const {t} = useI18n();
  return (
  <section className="git-section">
    <header className="git-section-head">
      <span className="label">{title} · {rows.length}</span>
      <button type="button" className="btn btn-small" disabled={rows.length === 0 || props.actions.busy || bulk.blocked}
        title={bulk.blocked ? t.gitConflictBlocked : undefined}
        onClick={() => props.actions.fire({endpoint: bulk.endpoint, body: {}})}>{bulk.label}</button>
    </header>
    {rows.map((row) => (
      <ChangeRow key={`${row.side}:${row.change.path}`} row={row} actions={props.actions}
        active={props.selected?.path === row.change.path && props.selected.side === row.side}
        onSelect={() => props.onSelect({path: row.change.path, side: row.side})}
        onDiscard={row.side === "staged" || row.change.conflicted ? null : () => props.onDiscard(row.change)} />
    ))}
  </section>
  );
};

export const ChangeList = (props: Props) => {
  const {t} = useI18n();
  return (
    <div className="git-list">
      <Section title={t.gitStaged} rows={rowsOf(props.changes, true)} bulk={{label: t.gitUnstageAll, endpoint: "unstage-all", blocked: false}} props={props} />
      <Section title={t.gitWorking} rows={rowsOf(props.changes, false)} props={props}
        bulk={{label: t.gitStageAll, endpoint: "stage-all", blocked: props.changes.some((change) => change.conflicted)}} />
    </div>
  );
};
