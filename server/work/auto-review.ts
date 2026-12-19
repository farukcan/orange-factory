import {setTimeout as wait} from "node:timers/promises";
import {applyWork} from "../cards/work.js";
import {panelRunsIn} from "../sessions/manager.js";
import {sessionTurn} from "../sessions/summary.js";
import {requireCard} from "./card.js";
import {worktreeDir} from "./paths.js";

/**
 * Hands a card to review by itself (`work.review`) when a turn the panel watched ends and its session
 * waits for the human (MD-016). Only ever called at that moment: a panel that opens later writes
 * nothing, "İncelemeye al" does the same by hand.
 */

// Claude Code starts a message that waited in its queue right after the result, and writes the transcript's last lines about then.
const SETTLE_MS = 2000;

export const reviewWhenOver = async (sessionId: string, cardId: string): Promise<void> => {
  await wait(SETTLE_MS, undefined, {ref: false});
  try {
    // By now the card may have been sent back to another session of its worktree.
    if ((await sessionTurn(sessionId))?.state === "done" && !panelRunsIn(worktreeDir(cardId))) {
      const {card, cls} = await requireCard(cardId);
      await applyWork(cls, card.path, "review");
    }
  } catch (error) {
    // Nobody waits for this: the card keeps its status and the button.
    console.warn("cannot hand a card to review after its turn", {sessionId, cardId, error: (error as Error).message});
  }
};
