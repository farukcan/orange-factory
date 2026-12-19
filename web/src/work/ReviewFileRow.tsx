import {useState} from "react";
import type {GitDiff} from "../../../shared/git";
import {changedLines, foldedBy, type ReviewFile, type WorkReview} from "../../../shared/review";
import {usePolled} from "../api";
import {CopyButton} from "../components/CopyButton";
import {ErrorLine, Loading} from "../components/ui";
import {bytes, diffCommand} from "../format";
import {DiffView} from "../git/DiffView";
import {useI18n} from "../i18n/context";
import type {Dict} from "../i18n/tr";
import {WhenNear} from "./WhenNear";

/** One changed file of a review: what happened to it, and its diff where there is one to show (MD-017). */

/** The room a file's diff takes, in px: a line is 18 high, and each change brings a few lines around it. */
const roomOf = (file: ReviewFile): number => (changedLines(file) + 10) * 18;

type Props = {cardId: string; folder: string; review: WorkReview; file: ReviewFile; openAtFirst: boolean};

const Patch = ({cardId, folder, review: {from, tree}, file}: Omit<Props, "openAtFirst">) => {
  const {t} = useI18n();
  const {path, origPath} = file;
  const query = new URLSearchParams({from, tree, path});
  const {data, error} = usePolled<GitDiff>(`/api/work/${cardId}/patch?${query.toString()}`, 0);
  if (data === null) {
    // The room stays taken, so the files below do not slide near the screen and load too.
    return error === null ? <div style={{minHeight: roomOf(file)}}><Loading /></div> : <ErrorLine error={error} />;
  }
  const command = diffCommand(folder, from, tree, origPath === null ? [path] : [origPath, path]);
  return (
    <>
      <ErrorLine error={error} />
      {data.truncated && <div className="row review-full"><span>{t.reviewFull}</span><code>{command}</code><CopyButton text={command} className="btn btn-small" /></div>}
      <DiffView diff={data} />
    </>
  );
};

const size = (value: number | null): string | null => (value === null ? null : bytes(value));

/** Why the diff is not open by itself; empty when it is. */
const reason = (file: ReviewFile, t: Dict): string => {
  switch (foldedBy(file)) {
    case "hidden":
      return t.reviewHidden;
    case "deleted":
      return t.reviewDeleted(file.deleted === null ? size(file.oldSize) ?? "" : t.reviewLines(file.deleted));
    case "binary":
      return t.reviewBinary(size(file.oldSize), size(file.newSize));
    case "large":
      return t.reviewLarge([t.reviewLines(changedLines(file)), size(file.newSize) ?? ""].join(" · "));
    case null:
      return "";
  }
};

export const ReviewFileRow = (props: Props) => {
  const {t} = useI18n();
  const {file, openAtFirst} = props;
  const folded = foldedBy(file);
  const canOpen = folded === null || folded === "large";
  // Null until the reader decides: a list that grows past a limit meanwhile then follows the limit.
  const [choice, setChoice] = useState<boolean | null>(null);
  const open = canOpen && (choice ?? (openAtFirst && folded === null));
  const head = (
    <>
      <span className={`git-letter git-letter-${file.letter}`} title={t.gitLetter[file.letter]}>{file.letter}</span>
      <span className="review-name">{file.origPath === null ? file.path : `${file.origPath} → ${file.path}`}</span>
      {file.eolOnly && <span className="badge">{t.reviewEolOnly}</span>}
      <span className="review-reason" title={folded === "binary" ? t.reviewBinaryTitle : undefined}>{reason(file, t)}</span>
      {file.added !== null && <span><span className="git-add">+{t.reviewCount(file.added)}</span> <span className="git-del">−{t.reviewCount(file.deleted ?? 0)}</span></span>}
      {canOpen && <span className="review-toggle">{open ? t.reviewHide : t.reviewShow}</span>}
    </>
  );
  return (
    <section className="review-file">
      {canOpen ? <button type="button" className="review-head" aria-expanded={open} onClick={() => setChoice(!open)}>{head}</button>
        : <div className="review-head">{head}</div>}
      {open && <WhenNear height={roomOf(file)}><Patch {...props} /></WhenNear>}
    </section>
  );
};
