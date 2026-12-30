import type {Card, CardClass, WorkEvent} from "../../shared/cards.js";
import type {Worktree} from "../../shared/work.js";
import {loadCardIndex} from "../cards/load.js";
import {applyStage, applyWork, clearQa, noteOnCard} from "../cards/work.js";
import {fail} from "../http.js";
import {listWorktrees} from "./worktrees.js";

/** The card a piece of work belongs to, its worktree, and moving it once a session has the work. */

export const requireCard = async (cardId: string): Promise<{card: Card; cls: CardClass}> => {
  const index = await loadCardIndex();
  const [card, twin] = index.cards.filter((candidate) => candidate.id === cardId);
  if (card === undefined || twin !== undefined) {
    return card === undefined ? fail(404, `no card ${cardId}`) : fail(409, `two cards have the id ${cardId}: ${card.path}, ${twin.path}`);
  }
  return {card, cls: index.classes.find((cls) => cls.path === card.classPath) ?? fail(404, `no card class at ${card.classPath}`)};
};

/** The card's open worktree and the branch it came from. */
export const requireWorktree = async (cardId: string): Promise<{worktree: Worktree; base: string}> => {
  const worktree = (await listWorktrees()).find((candidate) => candidate.cardId === cardId && candidate.present)
    ?? fail(404, `${cardId} has no open worktree`);
  return {worktree, base: worktree.base ?? fail(409, `the setup of ${worktree.path} never finished; start work on ${cardId} again`)};
};

/** Moves the card after a session took the work. The session cannot be taken back, so a failure is returned for the page to show, not thrown. */
export const moveCard = async ({card, cls}: {card: Card; cls: CardClass}, move: WorkEvent | {to: string}): Promise<string | null> => {
  try {
    await (typeof move === "string" ? applyWork(cls, card.path, move) : applyStage(cls, card.path, card.data[cls.settings?.work?.field ?? ""], move.to));
    return null;
  } catch (error) {
    return (error as Error).message;
  }
};

/** Removes the last QA result once `agent`, if it is QA, has started; a failure is returned as above. */
export const dropQaResult = async ({card, cls}: {card: Card; cls: CardClass}, agent: string | null): Promise<string | null> => {
  try {
    await clearQa(cls, card.path, agent);
    return null;
  } catch (error) {
    return (error as Error).message;
  }
};

/** Says on the card that an agent, not the human, started its work. The session runs already, so a failure is returned as above. */
export const noteCaller = async ({card}: {card: Card}, caller: string): Promise<string | null> => {
  try {
    await noteOnCard(card.path, `started by an agent (session ${caller})`);
    return null;
  } catch (error) {
    return (error as Error).message;
  }
};
