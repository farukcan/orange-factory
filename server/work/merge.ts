import type {MergeResult} from "../../shared/closing.js";
import {GitCommandError} from "../git/errors.js";
import {repo, repoAt} from "../git/repo.js";
import {checkoutRun, readRun} from "../git/runs.js";
import {fail} from "../http.js";
import {requireCard} from "./card.js";
import {conflictedFiles} from "./changes.js";
import {claimWork, closeInTurn} from "./claim.js";
import {dropNote, noteClosing, readState, repairWorktree, requireState, type WorkState} from "./closing.js";
import {commitLeftovers, finishClosing, freeWorktree, requireAllCommitted} from "./finish.js";
import {contains, keep} from "./kept.js";
import {repoFolders} from "./worktrees.js";

/**
 * Merging a card's branch as one commit (MD-013). Conflicts only ever appear in the worktree: the base
 * is merged there first, the result becomes one commit on top of the base, and the main folder moves to
 * it by fast-forward or not at all. Each step looks at git, so a merge cut off anywhere is finished by
 * running it again. Nothing is deleted before the commit is on the base. Past 100 lines on purpose: the
 * order of the steps is the point, so they are read in one place.
 */

const textOf = async (folder: string, args: string[]): Promise<string> => (await repoAt(folder).read(readRun(args))).stdout.trim();

const requireMergeable = async ({branch, base, worktree, folder}: WorkState): Promise<string> => {
  const main = (await repoFolders())[0].branch;
  if (main !== base) {
    return fail(409, `the main folder is on ${main ?? "no branch"}, not on ${base}; switch to ${base} first`);
  }
  if (folder === null || worktree?.branch !== branch) {
    return fail(409, folder === null ? `${branch} has no worktree` : `${folder} is on ${worktree?.branch ?? "no branch"}, not on ${branch}; switch back first`);
  }
  return folder;
};

/** Merges the base into the worktree; returns the files that conflict. */
const takeBase = async (folder: string, base: string): Promise<string[]> => {
  try {
    // Explicit, whatever the user's merge.ff and merge.autoStash say.
    await repoAt(folder).write(checkoutRun(["merge", "-q", "--ff", "--no-autostash", "--no-edit", `refs/heads/${base}`]));
    return [];
  } catch (error) {
    const files = error instanceof GitCommandError ? await conflictedFiles(folder) : [];
    if (files.length === 0) {
      throw error;
    }
    return files;
  }
};

/** The branch as one commit on `onto`; null when it adds nothing to it. `commit-tree` ignores commit.gpgsign, so a project that signs is asked here. */
const squash = async (folder: string, onto: string, message: string): Promise<string | null> => {
  const [tree, baseTree] = [await textOf(folder, ["rev-parse", "HEAD^{tree}"]), await textOf(folder, ["rev-parse", `${onto}^{tree}`])];
  if (tree === baseTree) {
    return null;
  }
  const signs = (await repoAt(folder).read({...readRun(["config", "--type=bool", "--get", "commit.gpgsign"]), okCodes: [0, 1]})).stdout.trim() === "true";
  const run = checkoutRun(["commit-tree", tree, "-p", onto, ...(signs ? ["-S"] : []), "-F", "-"]);
  return (await repoAt(folder).write({...run, stdin: `${message}\n`})).stdout.trim();
};

const land = async (cardId: string, message: string): Promise<string[]> => {
  const state = await requireState(cardId);
  const {base, branch} = state;
  const folder = await requireMergeable(state);
  await freeWorktree(folder);
  const waiting = await conflictedFiles(folder);
  if (waiting.length > 0) {
    return waiting;
  }
  await commitLeftovers(folder, ["commit"]);
  await keep("merge", cardId, await textOf(folder, ["rev-parse", "HEAD"]));
  // Read before the merge: were the base to move after it, the commit would silently undo what moved it.
  const onto = await textOf(folder, ["rev-parse", `refs/heads/${base}`]);
  const conflicts = await takeBase(folder, base);
  if (conflicts.length > 0) {
    return conflicts;
  }
  await requireAllCommitted(folder);
  await keep("merge", cardId, await textOf(folder, ["rev-parse", "HEAD"]));
  const commit = await squash(folder, onto, message);
  await noteClosing(cardId, `merge:${commit ?? onto}`);
  if (commit !== null) {
    // Without --no-overwrite-ignore git writes over a file the main folder ignores, unasked.
    await repo.write(checkoutRun(["merge", "-q", "--ff-only", "--no-autostash", "--no-overwrite-ignore", commit]));
  }
  if (!await contains(`refs/heads/${base}`, commit ?? onto)) {
    return fail(409, `the merge of ${branch} did not reach ${base}; nothing was deleted`);
  }
  return [];
};

/** A merge that stopped before its commit was on the base leaves an ordinary worktree, not an unfinished merge. */
const stepBack = async (cardId: string): Promise<void> => {
  if ((await readState(cardId))?.secured === false) {
    await dropNote(cardId);
  }
};

const mergeOnce = async (cardId: string, message: string): Promise<MergeResult> => {
  const card = await requireCard(cardId);
  await repairWorktree(cardId);
  const {unfinished, secured, branch} = await requireState(cardId);
  if (secured && unfinished === "discard") {
    return fail(409, `${branch} is being discarded; finish the discard`);
  }
  if (!secured) {
    await noteClosing(cardId, "merge");
    try {
      const conflicts = await land(cardId, message);
      if (conflicts.length > 0) {
        await stepBack(cardId);
        return {conflicts};
      }
    } catch (error) {
      await stepBack(cardId).catch((second: Error) => fail(500, `${(error as Error).message}\nand reading how far the merge came failed: ${second.message}`));
      throw error;
    }
  }
  await finishClosing(cardId, card, "merge");
  return {conflicts: []};
};

export const mergeWork = (cardId: string, message: string): Promise<MergeResult> =>
  claimWork(cardId, () => closeInTurn(() => mergeOnce(cardId, message)));
