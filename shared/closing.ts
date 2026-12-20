/** HTTP contract of ending a card's work: merging its branch into the base or discarding it (docs/spec.md §4 "Merge ve discard"). */

export type Closing = "merge" | "discard";

/** What the two dialogs say before anything is done. Read from git at that moment. */
export type CloseInfo = {
  base: string;
  /** One of the two was begun and cut off (the panel was closed meanwhile): the same action finishes it. */
  unfinished: Closing | null;
  /** The work is where `unfinished` takes it (on the base, or under the hidden ref): only the card and the clean-up are left. */
  secured: boolean;
  /** The branch each folder is on; null for none (detached HEAD). A worktree that is gone counts as on its own branch. */
  mainBranch: string | null;
  onOwnBranch: boolean;
  /** The worktree differs from where it left the base, committed or not. */
  hasChanges: boolean;
  /** Subjects of the branch's own commits, newest first; without merges and the panel's own commit. */
  commits: string[];
  uncommitted: string[];
  /** Deleted with the folder and in no commit: the panel cannot bring them back. */
  ignored: string[];
  /** Files of a merge of the base that still wait to be solved in the worktree. */
  conflicts: string[];
  /** Files the branch changes that also have uncommitted changes in the main folder: git will not merge over them. */
  inTheWay: string[];
  /** Where a discarded branch stays readable. */
  discardRef: string;
};

/** `conflicts`: the merge stopped in the worktree on these files and the base is untouched; empty once it is done. */
export type MergeResult = {conflicts: string[]};
export type DiscardResult = {ref: string};

/** Why an action cannot run now, or null. `working`: a session of the worktree is. */
export type CloseBlock = "working" | "other_unfinished" | "other_branch" | "main_elsewhere" | "conflicts";

export const closeBlock = (action: Closing, info: CloseInfo, working: boolean): CloseBlock | null => {
  if (working) {
    return "working";
  }
  if (info.secured) {
    return info.unfinished === action ? null : "other_unfinished";
  }
  if (!info.onOwnBranch) {
    return "other_branch";
  }
  if (action === "discard") {
    return null;
  }
  return info.conflicts.length > 0 ? "conflicts" : info.mainBranch === info.base ? null : "main_elsewhere";
};
