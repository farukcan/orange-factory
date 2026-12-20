import type {StartSessionRequest} from "../../shared/sessions.js";
import type {CardMove, StartedWork, StartWorkRequest} from "../../shared/work.js";
import {applyWork} from "../cards/work.js";
import {fail} from "../http.js";
import {panelRunsIn, sessionStarted} from "../sessions/manager.js";
import {planStart, startPlanned} from "../sessions/start-request.js";
import {beginChain} from "./auto-start.js";
import {moveCard as moveCardTo, requireCard} from "./card.js";
import {openWorktree} from "./open.js";
import {worktreeDir} from "./paths.js";

/** Starting a session from a card, in its worktree or in the main folder, and handing its work to review. */

/** The card moves only once the session runs: a start that failed must not leave it `doing`. */
export const startWork = async (cardId: string, {place, moveCard, prompt, session}: StartWorkRequest, panelUrl: string): Promise<StartedWork> => {
  const card = await requireCard(cardId);
  const request: StartSessionRequest = {...session, prompt, resumeId: null};
  const plan = await planStart(request);
  const worktree = place === "main" ? null : await openWorktree(cardId);
  const folder = worktree === null ? plan.folder : {path: worktree.path, worktree};
  const sessionId = await startPlanned(request, {...plan, folder, cardId}, panelUrl);
  await sessionStarted(sessionId);
  const cardError = moveCard ? await moveCardTo(card, "start") : null;
  // Only work in a worktree goes on by itself (SPEC-004): the main folder is the human's.
  if (worktree !== null) {
    await beginChain(sessionId, cardId);
  }
  return {sessionId, cardError};
};

/** "İncelemeye al": the class's `work.review`, by hand. */
export const reviewWork = async (cardId: string): Promise<NonNullable<CardMove>> => {
  const {card, cls} = await requireCard(cardId);
  if (panelRunsIn(worktreeDir(cardId))) {
    return fail(409, `a session is working on ${cardId}; wait for its turn to end or stop it`);
  }
  return await applyWork(cls, card.path, "review") ?? fail(409, `${card.path}: its status has no work.review move in ${cls.path}/index.yaml`);
};
