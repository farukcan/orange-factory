import type {Worktree} from "../../shared/work.js";
import {repoAt} from "../git/repo.js";
import {readRun} from "../git/runs.js";

/** What git says was changed in a worktree: against its base, against its last commit, and in a merge under way. */

const listed = async (folder: string, args: string[]): Promise<string[]> =>
  (await repoAt(folder).read(readRun([...args, "-z"]))).stdout.split("\0").filter((file) => file !== "");

const untracked = (folder: string): Promise<string[]> => listed(folder, ["ls-files", "--others", "--exclude-standard"]);

/** Whether a merge waits in the worktree to be committed. */
export const isMerging = async (folder: string): Promise<boolean> =>
  (await repoAt(folder).read({...readRun(["rev-parse", "-q", "--verify", "MERGE_HEAD"]), okCodes: [0, 1]})).stdout !== "";

/** The commit where the worktree left its base. While the base is being merged in (conflicts), what it brings is not this branch's change. */
export const leftBaseAt = async (folder: string, base: string): Promise<string> => {
  const sides = await isMerging(folder) ? ["HEAD", "MERGE_HEAD"] : ["HEAD"];
  return (await repoAt(folder).read(readRun(["merge-base", `refs/heads/${base}`, ...sides]))).stdout.trim();
};

/**
 * The files a worktree has changed since it left its base: committed, uncommitted and untracked.
 * shortcut: a renamed file that is not staged yet is in it twice (gone and new); a snapshot tree (review.ts) would not, but is too much work for a list polled every 3 s.
 */
export const changedFiles = async ({path, base}: Pick<Worktree, "path" | "base">): Promise<string[]> => {
  const from = base === null ? "HEAD" : await leftBaseAt(path, base);
  return (await Promise.all([listed(path, ["diff", "--name-only", from]), untracked(path)])).flat();
};

export const changedCount = async (worktree: Worktree): Promise<number> => (await changedFiles(worktree)).length;

/** What the folder holds that its last commit does not. Files that are only missing are no content. */
export const newContent = async (folder: string): Promise<string[]> =>
  (await Promise.all([listed(folder, ["diff", "--name-only", "--diff-filter=d", "HEAD"]), untracked(folder)])).flat();

/** Files whose conflict nobody has solved: git waits for a `git add` of each. */
export const conflictedFiles = (folder: string): Promise<string[]> => listed(folder, ["diff", "--name-only", "--diff-filter=U"]);
