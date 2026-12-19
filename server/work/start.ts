import type {Card, CardClass} from "../../shared/cards.js";
import type {StartSessionRequest} from "../../shared/sessions.js";
import type {CardMove, StartedWork, StartWorkRequest} from "../../shared/work.js";
import {loadCardIndex} from "../cards/load.js";
import {applyWork} from "../cards/work.js";
import {fail} from "../http.js";
import {panelRunsIn, sessionStarted} from "../sessions/manager.js";
import {planStart, startPlanned} from "../sessions/start-request.js";
import {openWorktree} from "./open.js";
import {worktreeDir} from "./paths.js";

/** Starting a session from a card, in its worktree or in the main folder, and handing its work to review. */

const requireCard = async (cardId: string): Promise<{card: Card; cls: CardClass}> => {
  const index = await loadCardIndex();
  const [card, twin] = index.cards.filter((candidate) => candidate.id === cardId);
  if (card === undefined || twin !== undefined) {
    return card === undefined ? fail(404, `no card ${cardId}`) : fail(409, `two cards have the id ${cardId}: ${card.path}, ${twin.path}`);
  }
  return {card, cls: index.classes.find((cls) => cls.path === card.classPath) ?? fail(404, `no card class at ${card.classPath}`)};
};

/** The card moves only once the session runs: a start that failed must not leave it `doing`. */
export const startWork = async (cardId: string, {place, moveCard, prompt, session}: StartWorkRequest, panelUrl: string): Promise<StartedWork> => {
  const {card, cls} = await requireCard(cardId);
  const request: StartSessionRequest = {...session, prompt, resumeId: null};
  const plan = await planStart(request);
  const worktree = place === "main" ? null : await openWorktree(cardId);
  const folder = worktree === null ? plan.folder : {path: worktree.path, worktree};
  const sessionId = await startPlanned(request, {...plan, folder}, panelUrl);
  await sessionStarted(sessionId);
  if (!moveCard) {
    return {sessionId, cardError: null};
  }
  try {
    await applyWork(cls, card.path, "start");
    return {sessionId, cardError: null};
  } catch (error) {
    // The session runs and cannot be taken back: the caller opens it and says what did not happen.
    return {sessionId, cardError: (error as Error).message};
  }
};

/** "İncelemeye al": the class's `work.review`, by hand. */
export const reviewWork = async (cardId: string): Promise<NonNullable<CardMove>> => {
  const {card, cls} = await requireCard(cardId);
  if (panelRunsIn(worktreeDir(cardId))) {
    return fail(409, `a session is working on ${cardId}; wait for its turn to end or stop it`);
  }
  return await applyWork(cls, card.path, "review") ?? fail(409, `${card.path}: its status has no work.review move in ${cls.path}/index.yaml`);
};
