import type {Closing} from "../../../shared/closing";
import type {closingTr} from "./closing.tr";

/** English strings of ending a card's work, like closing.tr.ts. */

const closing: Record<Closing, string> = {merge: "Merge", discard: "Discard"};
const items = (count: number): string => `${count} ${count === 1 ? "file or folder" : "files or folders"}`;

export const closingEn: typeof closingTr = {
  closing,
  closeWork: "Finish",
  closeFinish: (action) => `Finish the ${action}`,
  closeUnfinished: (action) => `The ${action} was cut off: the panel closed half way, or the last steps failed. It goes on from where it stopped.`,
  closeHint: (base) => `Merge: one commit on ${base}. Discard: the branch is deleted, the work stays under a hidden ref. Both ask first.`,
  closeWorking: "A session is working: wait for its turn to end or stop it.",
  closeOtherUnfinished: "Finish what was cut off first.",
  closeOtherBranch: (branch) => `The worktree is not on ${branch} now: switch it back to merge or discard.`,
  closeMainElsewhere: (main, base) => `The main folder is on ${main ?? "no branch"}: switch it to ${base} to merge.`,
  closeConflicts: "Solve the conflicts before you merge.",
  mergeTitle: (branch, base) => `Merge: ${branch} → ${base}`,
  mergeMessage: "Commit message",
  mergeEffect: (base) => `Becomes one commit on ${base}, then the worktree and the branch are deleted. Nothing is pushed. To undo it: git revert.`,
  mergeNothing: "The branch has no changes: no commit is made, only the worktree and the branch are deleted.",
  mergeSecured: (base) => `The commit is on ${base}. What is left: the card's status, and deleting the worktree and the branch.`,
  mergeInTheWay: "These files have uncommitted changes in the main folder and the branch changes them too. Commit or undo them first; otherwise git refuses the merge and nothing changes.",
  closeUncommitted: (files) => `${items(files)} not committed yet will be committed too`,
  closeIgnored: (files) => `${items(files)} ignored by git will be deleted with the worktree and are in no commit`,
  closeMore: (files) => `… and ${files} more`,
  closeStopsSession: "The session waiting in the worktree is closed; its conversation stays readable.",
  closeCardMoves: (from, to) => `The card's status: ${from} → ${to}`,
  closeCardStays: "The card's status does not change: its class has no move for this status.",
  discardTitle: (branch) => `Discard: ${branch}`,
  discardEffect: "The worktree and the branch are deleted, the main folder does not change. A copy of the work stays under a hidden ref, which the panel does not list. To bring it back:",
  discardSecured: "A copy of the work is under a hidden ref. What is left: the card's status, and deleting the worktree and the branch. To bring it back:",
  conflictTitle: (files) => `Conflicts: ${files} ${files === 1 ? "file" : "files"}`,
  conflictHint: (base) =>
    `They came up while ${base} was merged into the worktree; the main folder did not change. Let a session solve them with the note below, or solve them in the worktree's folder and "git add" them. Then merge again.`,
  conflictNote: (base, files) =>
    `Merging ${base} into this worktree ended in conflicts. Solve each file so that both sides' work is kept, run the tests, then finish the merge with "git add" and "git commit".\n\n${files.map((file) => `- ${file}`).join("\n")}`,
};
