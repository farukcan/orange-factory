import {fail} from "../http.js";
import {forgetFolders} from "./worktrees.js";

/** Who may change a card's worktree: one request at a time, and one merge or discard in the whole project at a time. */

const claimed = new Set<string>();

/** Whether something is being done to the card's worktree right now, as against having been cut off. */
export const isClaimed = (cardId: string): boolean => claimed.has(cardId);

/** Runs `run` while nothing else opens, sends back, merges or discards the card's worktree. */
export const claimWork = async <T>(cardId: string, run: () => Promise<T>): Promise<T> => {
  if (claimed.has(cardId)) {
    return fail(409, `the worktree of ${cardId} is being opened, sent back, merged or discarded already; wait for that to end`);
  }
  claimed.add(cardId);
  try {
    return await run();
  } finally {
    claimed.delete(cardId);
    forgetFolders();
  }
};

let last: Promise<unknown> = Promise.resolve();

/** Two merges at once would both build on the same base commit and the second could not land. */
export const closeInTurn = <T>(run: () => Promise<T>): Promise<T> => {
  const next = last.then(run);
  // The caller gets the failure through `next`; the line only must not stop at it.
  last = next.catch(() => undefined);
  return next;
};
