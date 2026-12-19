import type {StartWorkRequest, WorkInfo} from "../../../shared/work";
import {useI18n} from "../i18n/context";
import {FolderPath} from "./FolderPath";

/**
 * Where a session started from a card runs: its own worktree (the default), with what opening it
 * does, or the project's main folder, with what that gives up. A project that cannot open a
 * worktree says why and leaves only the main folder.
 */

export type Place = StartWorkRequest["place"];

const WARNING_ID = "work-place-warning";

const WorktreeDetails = ({cardId, info}: {cardId: string; info: WorkInfo}) => {
  const {t} = useI18n();
  return (
    <div className="work-details">
      <p className="muted">{(info.open ? t.worktreeReused : t.worktreeNew)(info.branch, info.base ?? "—")}</p>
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
