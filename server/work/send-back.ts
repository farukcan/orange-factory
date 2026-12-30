import type {StartSessionRequest} from "../../shared/sessions.js";
import type {SendBackRequest, StartedWork, Worktree} from "../../shared/work.js";
import {fail} from "../http.js";
import {locateSession, sessionLiveness} from "../sessions/liveness.js";
import {closeOthers, panelRunsIn, sendMessage, sessionStarted} from "../sessions/manager.js";
import {planStart, requireAgent, startPlanned} from "../sessions/start-request.js";
import {beginChain} from "./auto-start.js";
import {dropQaResult, moveCard, requireCard, requireWorktree} from "./card.js";
import {claimWork} from "./claim.js";

/**
 * "Geri gönder": the review's note as one message (MD-014), to a session of the card's worktree or to
 * a new one there. The worktree runs one session at a time, so an idle one that is not the target is
 * closed first; it can be resumed later.
 * shortcut: only this panel's sessions are looked at; check for `terminal_active` here too once a terminal
 * working in the same worktree causes trouble (the page already waits for one).
 */

const requireOwnSession = async (sessionId: string, worktree: Worktree): Promise<void> => {
  const {folder} = await locateSession(sessionId);
  if (folder.path !== worktree.path) {
    fail(409, `session ${sessionId} ran in ${folder.path}, not in ${worktree.path}`);
  }
};

/** Once the session has the note: the card's `work.send_back` move, and the last QA result gone when the session is QA's. */
const handBack = async (card: Awaited<ReturnType<typeof requireCard>>, agent: string | null): Promise<string | null> => {
  const moveError = await moveCard(card, "send_back");
  const qaError = await dropQaResult(card, agent);
  return moveError ?? qaError;
};

/** A session in the card's worktree, once the idle one there is closed; its id is returned once it runs. */
export const startInWorktree = async (request: StartSessionRequest, worktree: Worktree, panelUrl: string): Promise<string> => {
  const plan = {...await planStart(request), folder: {path: worktree.path, worktree}, cardId: worktree.cardId};
  // Before anything is closed: startPlanned would refuse it only after.
  await requireAgent(request.agent, plan.folder);
  await closeOthers(worktree.path, request.resumeId);
  const sessionId = await startPlanned(request, plan, panelUrl);
  await sessionStarted(sessionId);
  return sessionId;
};

const sendOnce = async (cardId: string, {target, message, session}: SendBackRequest, panelUrl: string): Promise<StartedWork> => {
  const [card, {worktree}] = await Promise.all([requireCard(cardId), requireWorktree(cardId)]);
  if (panelRunsIn(worktree.path)) {
    return fail(409, `a session is working on ${cardId}; wait for its turn to end or stop it`);
  }
  if (target !== null) {
    await requireOwnSession(target, worktree);
  }
  if (target !== null && await sessionLiveness(target) === "panel_idle") {
    sendMessage(target, message);
    const cardError = await handBack(card, session.agent);
    await beginChain(target, cardId);
    return {sessionId: target, cardError};
  }
  // A resumed session stays on its own account.
  const request: StartSessionRequest = {...session, configDir: target === null ? session.configDir : null, prompt: message, resumeId: target};
  const sessionId = await startInWorktree(request, worktree, panelUrl);
  const cardError = await handBack(card, session.agent);
  await beginChain(sessionId, cardId);
  return {sessionId, cardError};
};

export const sendBack = (cardId: string, request: SendBackRequest, panelUrl: string): Promise<StartedWork> =>
  claimWork(cardId, () => sendOnce(cardId, request, panelUrl));
