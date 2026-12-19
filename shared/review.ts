import type {GitLetter} from "./git.js";

/** HTTP contract of a worktree's review (docs/spec.md §4 "İnceleme") and what of its diff opens by itself (MD-017). */

/** One changed file. Counts are null for a binary file or one marked `-diff`; a size is null where that side has no file. */
export type ReviewFile = {
  path: string;
  /** The old path of a rename, else null. */
  origPath: string | null;
  letter: GitLetter;
  added: number | null;
  deleted: number | null;
  oldSize: number | null;
  newSize: number | null;
  /** Only its line endings changed. */
  eolOnly: boolean;
  /** The panel never shows its content (.env*, keys; docs/spec.md §7). */
  hidden: boolean;
};

/** `from` (the commit the branch left `base` at) and `tree` (the worktree as it was read) name the two sides for every later patch. */
export type WorkReview = {base: string; from: string; tree: string; files: ReviewFile[]};

const OPEN_LINES = 1000;
const OPEN_BYTES = 500 * 1024;
const OPEN_FILES = 300;
const OPEN_TOTAL_LINES = 20_000;
/** Files the list draws at a time. */
export const LIST_PAGE = 1000;

/** The sides of a file in bytes and its changed lines, as the limits count them. */
export const changedLines = ({added, deleted}: ReviewFile): number => (added ?? 0) + (deleted ?? 0);
const largerSide = ({oldSize, newSize}: ReviewFile): number => Math.max(oldSize ?? 0, newSize ?? 0);

/** Why a file's diff does not open by itself, or null. All but `large` have no diff to open at all. */
export type Folded = "hidden" | "deleted" | "binary" | "large";

export const foldedBy = (file: ReviewFile): Folded | null => {
  if (file.hidden) {
    return "hidden";
  }
  if (file.letter === "D") {
    return "deleted";
  }
  if (file.added === null) {
    return "binary";
  }
  return changedLines(file) > OPEN_LINES || largerSide(file) > OPEN_BYTES ? "large" : null;
};

/** Too much to open at once: only the list and its counts, each diff on a click. */
export const listOnly = (files: ReviewFile[]): "files" | "lines" | null =>
  (files.length > OPEN_FILES ? "files" : files.reduce((sum, file) => sum + changedLines(file), 0) > OPEN_TOTAL_LINES ? "lines" : null);
