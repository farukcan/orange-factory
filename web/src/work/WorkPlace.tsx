import type {GitStatus} from "../../../shared/git";
import type {StartWorkRequest, WorkInfo} from "../../../shared/work";
import {usePolled} from "../api";
import {useCards} from "../cards/CardsContext";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {leftBehind} from "./card-work";
import {FileList} from "./FileList";
import {FolderPath} from "./FolderPath";

/**
 * Where a session started from a card runs: its own worktree (the default), with what opening it
 * does and which files it will lack, or the project's main folder, with what that gives up. A project that cannot open a
 * worktree says why and leaves only the main folder.
 */

export type Place = StartWorkRequest["place"];

const WARNING_ID = "work-place-warning";
const STATUS_POLL_MS = 4000;

/**
 * What a new worktree will lack; the Git page opens in a new tab so the message typed in the dialog stays.
 * shortcut: git status stops at 3000 changes, so past that the list is short; say so here once a project gets there.
 */
const LeftBehind = () => {
  const {t} = useI18n();
  const {index} = useCards();
  const status = usePolled<GitStatus>("/api/git/status", STATUS_POLL_MS);
  const files = index === null ? [] : leftBehind(status.data?.changes ?? [], index.classes.map((cls) => cls.path));
  return (
    <>
      <ErrorLine error={status.error} />
      <FileList title={t.worktreeLeftBehind} files={files} warning={false} />
      {files.length > 0 && <a href="#/git" target="_blank" rel="noreferrer">{t.worktreeOpenGit}</a>}
    </>
  );
};

const WorktreeDetails = ({cardId, info}: {cardId: string; info: WorkInfo}) => {
  const {t} = useI18n();
  return (
    <div className="work-details">
      <p className="muted">{(info.open ? t.worktreeReused : t.worktreeNew)(info.branch, info.base ?? "—")}</p>
      {!info.open && <LeftBehind />}
      <FolderPath cardId={cardId} path={info.path} exists={info.open} />
      {!info.open && info.setup !== null && <p className="muted">{t.worktreeSetup}: <code>{info.setup}</code></p>}
      {info.createsHome && <p className="muted">{t.worktreeHome}</p>}
      <p className="muted">{t.worktreeSandbox}</p>
    </div>
  );
};

export const WorkPlace = ({cardId, info, place, onPlace}: {cardId: string; info: WorkInfo; place: Place; onPlace: (place: Place) => void}) => {
  const {t} = useI18n();
  const {blocked} = info;
  const radio = (value: Place, label: string) => (
    <label>
      <input type="radio" name="work-place" value={value} checked={place === value} disabled={value === "worktree" && blocked !== null}
        aria-describedby={WARNING_ID} onChange={() => onPlace(value)} />
      {label}
    </label>
  );
  return (
    <>
      <fieldset className="work-places">
        <legend className="label">{t.workPlace}</legend>
        {radio("worktree", t.inWorktree)}
        {radio("main", t.inMainFolder)}
        <div id={WARNING_ID}>
          {blocked !== null && <p className="muted">{t.workBlocked[blocked]}</p>}
          {place === "main" && <p className="work-warning">{t.mainFolderWarning}</p>}
        </div>
      </fieldset>
      {place === "worktree" && <WorktreeDetails cardId={cardId} info={info} />}
    </>
  );
};
