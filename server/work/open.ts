import {mkdir} from "node:fs/promises";
import path from "node:path";
import type {Worktree} from "../../shared/work.js";
import {readConfig} from "../catalog/config.js";
import {statOrNull} from "../fs-utils.js";
import {repo, type GitRun} from "../git/repo.js";
import {readRun, writeRun} from "../git/runs.js";
import {fail} from "../http.js";
import {readBase, WHY_BLOCKED} from "./base.js";
import {branchOf, worktreeDir} from "./paths.js";
import {runSetup} from "./setup.js";
import {bases, forgetFolders, listWorktrees} from "./worktrees.js";

/**
 * Opens a card's worktree: the branch `of/<CARD>` off the main folder's branch, its folder, and the
 * project's setup command. What is already there is reused; what this call made and could not finish
 * is removed again. `branch.of/<CARD>.ofbase` in git config is written last, so a worktree without
 * it is one whose setup never finished (the panel was closed meanwhile): its setup runs again.
 */

// A checkout of a large repository (or one with LFS files) takes a while.
const checkoutRun = (args: string[]): GitRun => ({...writeRun(args, null), timeoutMs: 5 * 60_000});

const branchExists = async (branch: string): Promise<boolean> =>
  (await repo.read(readRun(["for-each-ref", "--format=%(refname)", `refs/heads/${branch}`]))).stdout.trim() !== "";

const undo = async (folder: string, branch: string, newBranch: boolean): Promise<void> => {
  if (await statOrNull(folder) !== null) {
    await repo.write(checkoutRun(["worktree", "remove", "--force", folder]));
  }
  if (newBranch && await branchExists(branch)) {
    await repo.write(writeRun(["branch", "-D", branch], null));
  }
};

/** Runs the setup, then marks the worktree ready. */
const finish = async (cardId: string, folder: string, base: string): Promise<Worktree> => {
  const setup = (await readConfig()).worktree?.setup ?? null;
  if (setup !== null) {
    await runSetup(setup, folder);
  }
  await repo.write(writeRun(["config", `branch.${branchOf(cardId)}.ofbase`, base], null));
  return {path: folder, branch: branchOf(cardId), cardId, base, present: true};
};

const create = async (cardId: string, base: string): Promise<Worktree> => {
  const [folder, branch] = [worktreeDir(cardId), branchOf(cardId)];
  const newBranch = !await branchExists(branch);
  if (await statOrNull(folder) !== null) {
    return fail(409, `${folder} exists but is not a worktree of this project; move it away first`);
  }
  await mkdir(path.dirname(folder), {recursive: true});
  try {
    // Fails with the folder already made when a post-checkout hook does.
    await repo.write(checkoutRun(newBranch ? ["worktree", "add", "--no-track", "-b", branch, folder, `refs/heads/${base}`] : ["worktree", "add", folder, branch]));
    return await finish(cardId, folder, base);
  } catch (error) {
    await undo(folder, branch, newBranch).catch((undoError: Error) =>
      fail(500, `${(error as Error).message}\nand removing the unfinished worktree ${folder} failed: ${undoError.message}`));
    throw error;
  }
};

const openOnce = async (cardId: string): Promise<Worktree> => {
  const known = (await listWorktrees()).find((worktree) => worktree.cardId === cardId);
  if (known?.present === true && known.base !== null) {
    return known;
  }
  const {base, blocked} = await readBase();
  if (blocked !== null) {
    return fail(409, `cannot open a worktree: ${WHY_BLOCKED[blocked]}`);
  }
  if (known?.present === true) {
    return finish(cardId, known.path, base);
  }
  if (known !== undefined) {
    // Its folder was deleted by hand; git still holds the branch for it until told otherwise.
    await repo.write(writeRun(["worktree", "remove", known.path], null));
  }
  // A branch that outlived its worktree keeps the base it was opened from.
  return create(cardId, (await bases()).get(branchOf(cardId)) ?? base);
};

const opening = new Set<string>();

export const openWorktree = async (cardId: string): Promise<Worktree> => {
  if (opening.has(cardId)) {
    return fail(409, `the worktree of ${cardId} is being opened already`);
  }
  opening.add(cardId);
  try {
    return await openOnce(cardId);
  } finally {
    opening.delete(cardId);
    forgetFolders();
  }
};
