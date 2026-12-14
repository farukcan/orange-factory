import {enqueueMessage} from "../hooks/inbox.mjs";
import type {DecisionNotice} from "../../shared/decisions.js";
import type {MessageDelivery} from "../../shared/sessions.js";
import {ROOT} from "../config.js";
import {hooksStatus} from "../hooks/install.js";
import {fail} from "../http.js";
import {sessionLiveness} from "./liveness.js";
import {sendMessage} from "./manager.js";

/**
 * A message from the panel's composer. A session the panel hosts takes it on stdin at once; one
 * open in a terminal gets it through the panel-inbox hook (server/hooks/panel-inbox.mts), after its
 * next tool call or at the end of its turn, which needs the hooks installed: without them a queued
 * message would never arrive. A closed session has to be resumed first.
 */

const HOOKS_MISSING = "a terminal session gets panel messages through the inbox hooks, which this project lacks; install them from the panel or with `orange-factory hooks install`, then restart that session";

export const deliverMessage = async (sessionId: string, text: string): Promise<MessageDelivery> => {
  const liveness = await sessionLiveness(sessionId);
  switch (liveness) {
    case "panel_idle":
    case "panel_running":
      sendMessage(sessionId, text);
      return {delivery: "stdin"};
    case "terminal_active":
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
  if (await sessionLiveness(sessionId) === "terminal_active" && await hooksStatus() === "missing") {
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
  return liveness === "terminal_active" ? {kind: "sent", sessionId} : {kind: "waiting", sessionId, messageId: message.id, text};
};
