import type {WorkBlock} from "../../shared/work.js";
import {ROOT} from "../config.js";
import {repo} from "../git/repo.js";
import {readRun} from "../git/runs.js";
import {repoFolders} from "./worktrees.js";

/** The main folder's branch, which a new worktree starts from; or why none can. */
export const readBase = async (): Promise<{base: string; blocked: null} | {base: null; blocked: WorkBlock}> => {
  const folders = await repoFolders();
  if (folders.length === 0) {
    return {base: null, blocked: "no_git"};
  }
  if (folders[0].path !== ROOT) {
    return {base: null, blocked: "not_main_folder"};
  }
  const base = folders[0].branch;
  if (base === null) {
    return {base: null, blocked: "detached_head"};
  }
  const commit = await repo.read({...readRun(["rev-parse", "--verify", "-q", "HEAD"]), okCodes: [0, 1]});
  return commit.stdout === "" ? {base: null, blocked: "no_commit"} : {base, blocked: null};
};

export const WHY_BLOCKED: Record<WorkBlock, string> = {
  no_git: `${ROOT} is not a git repository`,
  not_main_folder: `the panel does not run in the repository's main folder (it runs in ${ROOT})`,
  detached_head: "the main folder is on no branch (detached HEAD); switch to one",
  no_commit: "the repository has no commit yet",
};
