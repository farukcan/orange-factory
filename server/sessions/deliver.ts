import {enqueueMessage} from "../hooks/inbox.mjs";
import type {DecisionNotice} from "../../shared/decisions.js";
import type {MessageDelivery} from "../../shared/sessions.js";
import {ROOT} from "../config.js";
import {hooksStatus} from "../hooks/install.js";
import {fail} from "../http.js";
import {sessionLiveness} from "./liveness.js";
import {sendMessage} from "./manager.js";
import {findTranscript} from "./transcript.js";

/**
 * A message from the panel's composer. A session the panel hosts takes it on stdin at once; one
 * open in a terminal gets it through the panel-inbox hook (server/hooks/panel-inbox.mts), after its
 * next tool call or at the end of its turn, which needs the hooks installed: without them a queued
 * message would never arrive. One open in a terminal in a worktree has no hooks of ours (the panel
 * writes no settings file there): it is read-only. A closed session has to be resumed first.
 */

const HOOKS_MISSING = "a terminal session gets panel messages through the inbox hooks, which this project lacks; install them from the panel or with `orange-factory hooks install`, then restart that session";

const inWorktree = async (sessionId: string): Promise<boolean> => (await findTranscript(sessionId))?.folder.worktree != null;

export const deliverMessage = async (sessionId: string, text: string): Promise<MessageDelivery> => {
  const liveness = await sessionLiveness(sessionId);
  switch (liveness) {
    case "panel_idle":
    case "panel_running":
      sendMessage(sessionId, text);
      return {delivery: "stdin"};
    case "terminal_active":
      if (await inWorktree(sessionId)) {
        fail(409, `session ${sessionId} is open in a terminal in a worktree: read-only here; write to it there, or close it and resume it in the panel`);
      }
      if (await hooksStatus() === "missing") {
        fail(409, HOOKS_MISSING);
      }
      return {delivery: "queued", message: enqueueMessage(ROOT, sessionId, text)};
    case "inactive":
      return fail(409, `session ${sessionId} is not running; resume it in the panel to send it a message`);
  }
};

/** For a decision: refuses before the card is written when the message could not reach a terminal session. */
export const requireReachable = async (sessionId: string): Promise<void> => {
  if (await sessionLiveness(sessionId) === "terminal_active" && !await inWorktree(sessionId) && await hooksStatus() === "missing") {
    fail(409, HOOKS_MISSING);
  }
};

/** A decision's message: at once to a running session; a closed one finds it in its inbox, or gets resumed with it. */
export const notifySession = async (sessionId: string, text: string): Promise<DecisionNotice> => {
  const liveness = await sessionLiveness(sessionId);
  if (liveness === "panel_idle" || liveness === "panel_running") {
    sendMessage(sessionId, text);
    return {kind: "sent", sessionId};
  }
  const message = enqueueMessage(ROOT, sessionId, text);
  // A worktree's terminal session has no inbox hook: the message waits until the panel resumes it.
  return liveness === "terminal_active" && !await inWorktree(sessionId) ? {kind: "sent", sessionId} : {kind: "waiting", sessionId, messageId: message.id, text};
};
