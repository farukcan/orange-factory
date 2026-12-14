import type {GitActionResult, GitBranches} from "../../shared/git.js";
import {fail} from "../http.js";
import {GitCommandError} from "./errors.js";
import {repo} from "./repo.js";
import {actionOutput, readRun, writeRun} from "./runs.js";

/**
 * Local and remote branches, switching between them and starting a new one from HEAD. git itself
 * refuses a switch that would overwrite uncommitted changes; changes it can carry over move along.
 */

export const readBranches = async (): Promise<GitBranches> => {
  const {stdout} = await repo.read(readRun([
    "for-each-ref", "--format=%(refname)%1f%(refname:short)%1f%(upstream:short)%1f%(HEAD)", "refs/heads", "refs/remotes",
  ]));
  const rows = stdout.split("\n").filter((line) => line !== "").map((line) => line.split("\x1f"));
  return {
    local: rows.filter(([ref]) => ref.startsWith("refs/heads/"))
      .map(([, name, upstream, head]) => ({name, upstream: upstream === "" ? null : upstream, current: head === "*"})),
    // "origin/HEAD" is a pointer to the remote's default branch, not a branch to switch to.
    remote: rows.filter(([ref]) => ref.startsWith("refs/remotes/") && !ref.endsWith("/HEAD")).map(([, name]) => name),
  };
};

export const switchBranch = async (name: string): Promise<GitActionResult> => {
  const branches = await readBranches();
  if (branches.local.some((branch) => branch.name === name)) {
    return actionOutput(await repo.write(writeRun(["switch", name], null)));
  }
  if (branches.remote.includes(name)) {
    // A remote branch is checked out as a local branch of the same name that tracks it.
    return actionOutput(await repo.write(writeRun(["switch", "--track", name], null)));
  }
  return fail(404, `no branch ${name}`);
};

export const createBranch = async (name: string): Promise<GitActionResult> => {
  // check-ref-format exits 1 for a name git would refuse (spaces, "..", leading "-", ...).
  await repo.read(readRun(["check-ref-format", "--branch", name])).catch((error: unknown) =>
    (error instanceof GitCommandError && error.exitCode !== null ? fail(400, `"${name}" is not a valid branch name`) : Promise.reject(error)));
  return actionOutput(await repo.write(writeRun(["switch", "-c", name], null)));
};
