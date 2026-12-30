import type {reviewTr} from "./review.tr";

/** English strings of a worktree's review, like review.tr.ts. */

const count = (value: number): string => value.toLocaleString("en-GB");
const files = (value: number): string => `${count(value)} ${value === 1 ? "file" : "files"}`;

export const reviewEn: typeof reviewTr = {
  review: "Review",
  reviewTitle: "The card's criteria and the branch's diff; send it back with a note",
  backToCard: "Back to the card",
  reviewNoWorktree: (cardId) => `${cardId} has no open worktree: there is nothing to review.`,
  reviewCriteria: "Criteria",
  reviewSummary: (changed, added, deleted) => `${files(changed)} · +${count(added)} −${count(deleted)}`,
  reviewAgainst: (base) => `Against where it left ${base}; uncommitted and new files included`,
  reviewNothing: "No changes.",
  reviewWorking: "A session is working: this is what was last read; it is read again when the turn ends.",
  reviewCards: (changed) => `This branch changed ${files(changed)} of the cards. Cards are shared in the main folder; these copies would go over them in a merge.`,
  reviewListOnly: {files: "More than 300 files: only the list is shown.", lines: "More than 20,000 lines changed: only the list is shown."},
  reviewShow: "Show",
  reviewHide: "Hide",
  reviewMore: (left) => `More (${files(left)} left)`,
  reviewCount: count,
  reviewLines: (lines) => `${count(lines)} ${lines === 1 ? "line" : "lines"}`,
  reviewLarge: (size) => `Large file · ${size}`,
  reviewDeleted: (size) => `deleted, ${size}`,
  reviewBinary: (from, to) => ["binary", [from, to].filter((size) => size !== null).join(" → ")].filter((part) => part !== "").join(" · "),
  reviewBinaryTitle: "A binary file, or one marked -diff in .gitattributes",
  reviewHidden: "hidden file, the panel does not show its content",
  reviewEolOnly: "line endings only",
  reviewFull: "For all of it:",
  qaResult: {passed: "QA: passed", failed: "QA: failed"},
  qaNote: "QA: failed. Fix the problems written at the end of the card.",
  qaMergeWarning: "QA: failed. Merge anyway?",
  mergeAnyway: "Merge anyway",
  sendBack: "Send back",
  sendBackNote: "Note",
  sendBackPlaceholder: "What should be fixed? It goes as one message.",
  sendBackTo: "To",
  sendBackNew: "New session (same worktree)",
  sendBackPrompt: (cardId, path, note) =>
    `The work on card ${cardId} was done in this worktree and reviewed. Card: ${path}\nLook at the branch's changes and fix them by this review note:\n\n${note}`,
  sendBackNewHint: "A new session gets the card's path together with the note.",
  sendBackResumes: "This session is closed: it is resumed with these settings.",
  sendBackCloses: "The other session waiting in the worktree is closed; it can be resumed later.",
  sendBackWorking: "A session is working: wait for its turn to end or stop it.",
  sendBackMoves: (from, to) => `The card's status: ${from} → ${to}`,
  sendBackUnsent: "The note was not sent. It is lost if you leave this page.",
  outsideFlow: (status) => `The status is outside the flow (${status}): the panel will not send this card to review by itself.`,
};
