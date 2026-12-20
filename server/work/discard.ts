import type {DiscardResult} from "../../shared/closing.js";
import {fail} from "../http.js";
import {requireCard} from "./card.js";
import {claimWork, closeInTurn} from "./claim.js";
import {dropNote, noteClosing, repairWorktree, requireState, type WorkState} from "./closing.js";
import {commitLeftovers, finishClosing, freeWorktree} from "./finish.js";
import {branchTip, keep, keptRef} from "./kept.js";

/**
 * Throwing a card's work away (MD-013): everything in the worktree is committed and kept under a hidden
 * ref first, then the worktree and the branch are deleted. Cut off anywhere, running it again finishes it.
 */

// Without any of the project's hooks (--no-verify leaves some) and without signing: work that fails them must still be kept.
const PLAIN_COMMIT = ["-c", "core.hooksPath=/dev/null", "commit", "--no-gpg-sign"];

const commitAndKeep = async (cardId: string, {branch, worktree, folder, tip}: WorkState): Promise<string> => {
  if (folder === null) {
    return keep("discard", cardId, tip);
  }
  if (worktree?.branch !== branch) {
    return fail(409, `${folder} is on ${worktree?.branch ?? "no branch"}, not on ${branch}; switch back first`);
  }
  await freeWorktree(folder);
  await commitLeftovers(folder, PLAIN_COMMIT);
  return keep("discard", cardId, await branchTip(branch) ?? fail(500, `${branch} is gone`));
};

/** One that stops before the work is kept leaves an ordinary worktree, not an unfinished discard. */
const keepAll = async (cardId: string, state: WorkState): Promise<string> => {
  await noteClosing(cardId, "discard");
  try {
    return await commitAndKeep(cardId, state);
  } catch (error) {
    await dropNote(cardId).catch((second: Error) => fail(500, `${(error as Error).message}\nand taking back the discard failed: ${second.message}`));
    throw error;
  }
};

const discardOnce = async (cardId: string): Promise<DiscardResult> => {
  const card = await requireCard(cardId);
  await repairWorktree(cardId);
  const state = await requireState(cardId);
  if (state.secured && state.unfinished === "merge") {
    return fail(409, `${state.branch} is merged into ${state.base} already; finish the merge`);
  }
  const ref = state.secured ? await keptRef("discard", cardId, state.tip) : await keepAll(cardId, state);
  await finishClosing(cardId, card, "discard");
  return {ref};
};

export const discardWork = (cardId: string): Promise<DiscardResult> => claimWork(cardId, () => closeInTurn(() => discardOnce(cardId)));
