import {enqueueMessage} from "../hooks/inbox.mjs";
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
export const deliverMessage = async (sessionId: string, text: string): Promise<MessageDelivery> => {
  const liveness = await sessionLiveness(sessionId);
  switch (liveness) {
    case "panel_idle":
    case "panel_running":
      sendMessage(sessionId, text);
      return {delivery: "stdin"};
    case "terminal_active":
      if (await hooksStatus() === "missing") {
        fail(409, "a terminal session gets panel messages through the inbox hooks, which this project lacks; install them from the panel or with `orange-factory hooks install`, then restart that session");
      }
      return {delivery: "queued", message: enqueueMessage(ROOT, sessionId, text)};
    case "inactive":
      return fail(409, `session ${sessionId} is not running; resume it in the panel to send it a message`);
  }
};
