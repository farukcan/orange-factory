import type {CardClass} from "../../shared/cards.js";
import type {StartSessionRequest} from "../../shared/sessions.js";
import type {CardMove, StartedWork, StartWorkRequest} from "../../shared/work.js";
import {applyWork} from "../cards/work.js";
import {fail} from "../http.js";
import {panelRunsIn, sessionStarted} from "../sessions/manager.js";
import {planStart, startPlanned} from "../sessions/start-request.js";
import {noteAgentStarted} from "../sessions/source.js";
import {beginChain} from "./auto-start.js";
import {dropQaResult, moveCard, noteCaller, requireCard} from "./card.js";
import {claimWork} from "./claim.js";
import {openWorktree} from "./open.js";
import {worktreeDir} from "./paths.js";
import {startInWorktree} from "./send-back.js";

/** Starting a session from a card, in its worktree or in the main folder, and handing its work to review. */

/** The stage a card was dropped on must be one of its class's, checked before anything is opened. */
const requireStage = ({settings, schema, path}: CardClass, to: string): void => {
  const field = settings?.work?.field;
  if (field === undefined || schema?.properties[field]?.enum?.includes(to) !== true) {
    fail(400, `${path} has no stage ${to} in its work flow`);
  }
};

/**
 * The card moves only once the session runs: a start that failed must not leave it `doing`.
 * `caller`: the session of the agent that asked for the start; null when the human did.
 */
export const startWork = async (cardId: string, {place, move, prompt, session}: StartWorkRequest, caller: string | null, panelUrl: string): Promise<StartedWork> => {
  const card = await requireCard(cardId);
  const dropped = typeof move === "object" && move !== null;
  if (dropped) {
    requireStage(card.cls, move.to);
  }
  const request: StartSessionRequest = {...session, prompt, resumeId: null};
  const plan = await planStart(request);
  const worktree = place === "main" ? null : await openWorktree(cardId);
  // A drop hands the worktree to the next stage's agent, so the last one's waiting session is closed as in a chain.
  const sessionId = worktree !== null && dropped ? await claimWork(cardId, () => startInWorktree(request, worktree, panelUrl))
    : await startPlanned(request, {...plan, folder: worktree === null ? plan.folder : {path: worktree.path, worktree}, cardId}, panelUrl);
  if (caller !== null) {
    noteAgentStarted(sessionId);
  }
  await sessionStarted(sessionId);
  const moveError = move === null ? null : await moveCard(card, move);
  const qaError = await dropQaResult(card, session.agent);
  const noteError = caller === null ? null : await noteCaller(card, caller);
  const cardError = moveError ?? qaError ?? noteError;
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
