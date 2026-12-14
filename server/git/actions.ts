import {lstat, rm} from "node:fs/promises";
import path from "node:path";
import type {GitActionResult, GitChange} from "../../shared/git.js";
import {ROOT} from "../config.js";
import {backupFile} from "../files/history.js";
import {fail} from "../http.js";
import {repo} from "./repo.js";
import {actionOutput, networkRun, readRun, writeRun} from "./runs.js";
import {changeAt, readStatus} from "./status.js";

/**
 * The writes of the Git page. Paths must be ones git reports as changed right now. Push never
 * forces; pull only fast-forwards. Discard copies the file into the panel's backups first.
 */

const changesAt = async (paths: string[]): Promise<GitChange[]> => {
  const status = await readStatus();
  return paths.map((target) => changeAt(status, target) ?? fail(404, `git reports no change at ${target}`));
};

export const stage = async (paths: string[]): Promise<GitActionResult> => {
  const changes = await changesAt(paths);
  return actionOutput(await repo.write(writeRun(["add", "-A", "--", ...changes.map((change) => change.path)], null)));
};

export const unstage = async (paths: string[]): Promise<GitActionResult> => {
  // A staged rename lives at two paths; both leave the index.
  const targets = (await changesAt(paths)).flatMap((change) => (change.origPath === null ? [change.path] : [change.origPath, change.path]));
  return actionOutput(await repo.write(writeRun(["restore", "--staged", "--", ...targets], null)));
};

export const stageAll = async (): Promise<GitActionResult> => actionOutput(await repo.write(writeRun(["add", "-A"], null)));

// Path-limited: a bare `git reset` would also drop MERGE_HEAD and abort a merge in progress.
export const unstageAll = async (): Promise<GitActionResult> => actionOutput(await repo.write(writeRun(["reset", "-q", "--", "."], null)));

export const commit = async (message: string): Promise<GitActionResult> => {
  if (message.trim() === "") {
    return fail(400, "commit message is empty");
  }
  // The message goes in on stdin: no argument parsing, any length, any characters.
  return actionOutput(await repo.write(writeRun(["commit", "-F", "-"], message)));
};

export const fetchRemote = async (): Promise<GitActionResult> => actionOutput(await repo.write(networkRun(["fetch"])));

export const pull = async (): Promise<GitActionResult> => actionOutput(await repo.write(networkRun(["pull", "--ff-only"])));

const configValue = async (key: string): Promise<string | null> => {
  // `config --get` exits 1 when the key is not set.
  const {stdout} = await repo.read({...readRun(["config", "--get", key]), okCodes: [0, 1]});
  return stdout.trim() === "" ? null : stdout.trim();
};

/**
 * Pushes HEAD alone with an explicit refspec, so push.default ("matching") or a configured
 * "+refspec" can never push other branches or force: the dialog lists exactly what goes.
 */
export const push = async (): Promise<GitActionResult> => {
  const {branch} = await readStatus();
  if (branch.name === null) {
    return fail(409, "HEAD is detached: switch to a branch before pushing");
  }
  const remote = await configValue(`branch.${branch.name}.remote`);
  const merge = await configValue(`branch.${branch.name}.merge`);
  if (remote !== null && merge !== null) {
    return actionOutput(await repo.write(networkRun(["push", remote, `HEAD:${merge}`])));
  }
  const remotes = (await repo.read(readRun(["remote"]))).stdout.split("\n");
  if (!remotes.includes("origin")) {
    return fail(409, `${branch.name} has no upstream and the repository has no "origin" remote`);
  }
  return actionOutput(await repo.write(networkRun(["push", "--set-upstream", "origin", `HEAD:refs/heads/${branch.name}`])));
};

/** Throws away the unstaged change at `target` (staged changes stay); returns where the copy went. */
export const discard = async (target: string): Promise<GitActionResult> => {
  const [change] = await changesAt([target]);
  if (change.conflicted || change.unstaged === null) {
    return fail(409, `${change.path} has no unstaged change to discard${change.conflicted ? " (it is conflicted)" : ""}`);
  }
  const abs = path.join(ROOT, change.path);
  const entry = await lstat(abs).catch((error: NodeJS.ErrnoException) => (error.code === "ENOENT" ? null : Promise.reject(error)));
  // The backup copies a regular file; a link would copy its target, a folder (nested repo) cannot be copied.
  if (entry !== null && !entry.isFile()) {
    return fail(409, `${change.path} is ${entry.isDirectory() ? "a folder" : "a symlink or special file"}: discard it in the terminal`);
  }
  const backup = entry === null ? null : await backupFile(abs, change.path);
  if (change.unstaged === "?") {
    await rm(abs);
  } else {
    await repo.write(writeRun(["restore", "--worktree", "--", change.path], null));
  }
  return {output: backup === null ? `${change.path} restored from the index`
    : `${change.path} discarded; its previous content is in .orange-factory/cache/history/${change.path}/${backup}`};
};
