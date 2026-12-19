import {useState} from "react";
import type {CardClass} from "../../../shared/cards";
import {LIST_PAGE, listOnly, type ReviewFile, type WorkReview} from "../../../shared/review";
import {usePolled} from "../api";
import {Empty, ErrorLine, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import {ReviewFileRow} from "./ReviewFileRow";

/**
 * Everything a worktree changed against its base, file by file. Read once, again on demand and when
 * `stamp` changes (a turn ended); no amount of change keeps a file off the list (MD-017).
 */

type Props = {cardId: string; folder: string; classes: CardClass[]; stamp: string; working: boolean};

const total = (files: ReviewFile[], side: "added" | "deleted"): number => files.reduce((sum, file) => sum + (file[side] ?? 0), 0);

/** Card files the branch changed: the cards are shared in the main folder, so these would overwrite them. */
const cardFiles = (files: ReviewFile[], classes: CardClass[]): ReviewFile[] =>
  files.filter((file) => classes.some((cls) => cls.path !== "." && file.path.startsWith(`${cls.path}/`)));

export const ReviewDiff = ({cardId, folder, classes, stamp, working}: Props) => {
  const {t} = useI18n();
  const {data: review, error, reload} = usePolled<WorkReview>(`/api/work/${cardId}/changes?after=${encodeURIComponent(stamp)}`, 0);
  const [shown, setShown] = useState(LIST_PAGE);
  if (review === null) {
    return error === null ? <Loading /> : <ErrorLine error={error} />;
  }
  const {files, base} = review;
  const cards = cardFiles(files, classes);
  const only = listOnly(files);
  return (
    <div className="review-diff">
      {cards.length > 0 && (
        <div className="conflict">
          <p>{t.reviewCards(cards.length)}</p>
          <ul className="review-cards">{cards.map((file) => <li key={file.path}><code>{file.path}</code></li>)}</ul>
        </div>
      )}
      <div className="file-bar">
        <div>
          <p className="file-path">{t.reviewSummary(files.length, total(files, "added"), total(files, "deleted"))}</p>
          <p className="mono-id">{t.reviewAgainst(base)}</p>
        </div>
        <button type="button" className="btn" onClick={reload}>{t.refresh}</button>
      </div>
      <ErrorLine error={error} />
      {working && <p className="muted" role="status">{t.reviewWorking}</p>}
      {only !== null && <p className="conflict">{t.reviewListOnly[only]}</p>}
      {files.length === 0 && <Empty text={t.reviewNothing} />}
      {files.slice(0, shown).map((file) => <ReviewFileRow key={file.path} cardId={cardId} folder={folder} review={review} file={file} openAtFirst={only === null} />)}
      {files.length > shown && <button type="button" className="btn" onClick={() => setShown(shown + LIST_PAGE)}>{t.reviewMore(files.length - shown)}</button>}
    </div>
  );
};
