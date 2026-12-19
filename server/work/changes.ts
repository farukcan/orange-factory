import type {Worktree} from "../../shared/work.js";
import {repoAt} from "../git/repo.js";
import {readRun} from "../git/runs.js";

/**
 * How many files a worktree has changed since it left its base: committed, uncommitted and untracked.
 * shortcut: a renamed file that is not staged yet counts twice (gone and new); a snapshot tree (review.ts) would not, but is too much work for a list polled every 3 s.
 */
export const changedCount = async (worktree: Worktree): Promise<number> => {
  const git = repoAt(worktree.path);
  const [changed, untracked] = await Promise.all([
    git.read(readRun(["diff", "--name-only", "-z", "--merge-base", worktree.base === null ? "HEAD" : `refs/heads/${worktree.base}`])),
    git.read(readRun(["ls-files", "--others", "--exclude-standard", "-z"])),
  ]);
  return `${changed.stdout}${untracked.stdout}`.split("\0").filter((file) => file !== "").length;
};
