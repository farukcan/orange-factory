import {copyFile, mkdtemp, rm, stat, utimes} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {repoAt} from "../git/repo.js";
import {readRun} from "../git/runs.js";

/**
 * A worktree's files as a git tree: what `git add -A` and a commit would hold now (MD-017), so
 * untracked files are in it and ignored ones are not. Made through a throwaway copy of the index: the
 * session's own staging stays as it is. A copy, not an empty one: git then reads only what changed.
 */
export const snapshotTree = async (folder: string): Promise<string> => {
  const git = repoAt(folder);
  const own = (await git.read(readRun(["rev-parse", "--git-path", "index"]))).stdout.trim();
  const temp = await mkdtemp(path.join(os.tmpdir(), "of-index-"));
  const indexFile = path.join(temp, "index");
  try {
    const source = path.resolve(folder, own);
    // git trusts an unchanged size and time only for files older than the index: a copy that looks newer would hide
    // an edit made in the second the index was written. A whole second, so rounding never makes it newer.
    const second = Math.floor((await stat(source)).mtimeMs / 1000);
    await copyFile(source, indexFile);
    await utimes(indexFile, second, second);
    // A large untracked folder nobody ignored takes a while the first time.
    await git.read({...readRun(["add", "-A"]), timeoutMs: 120_000, indexFile});
    return (await git.read({...readRun(["write-tree"]), indexFile})).stdout.trim();
  } finally {
    await rm(temp, {recursive: true, force: true});
  }
};
