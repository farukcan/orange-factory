import {queuedMessages} from "../hooks/inbox.mjs";
import type {SessionState} from "../../shared/sessions.js";
import {ROOT, TAIL_POLL_MS} from "../config.js";
import {subscribe} from "../sessions/bus.js";
import {sessionLiveness, type SessionLocation} from "../sessions/liveness.js";
import {panelState} from "../sessions/manager.js";
import {pendingFor} from "../sessions/permissions.js";
import {eventFeed, type Send} from "./feed.js";

/**
 * One browser's live view of a session: the newest events first, then every line appended to the
 * transcript, plus state changes, permission cards and the messages still queued for its hook. The transcript is polled rather than
 * watched — fs.watch is unreliable for files another process appends to on macOS.
 */

const pause = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, TAIL_POLL_MS));

const stateOf = async (sessionId: string, configDir: string): Promise<SessionState> =>
  ({...(panelState(sessionId) ?? {sessionId, configDir, exitInfo: null}), liveness: await sessionLiveness(sessionId)});

/**
 * Streams until `signal` aborts. A panel session may not have written its transcript yet. The bus
 * subscription ends with the loop, whether the browser left or reading failed.
 */
export const tailSession = async (sessionId: string, location: SessionLocation, send: Send, signal: AbortSignal): Promise<void> => {
  const {configDir, transcriptPath} = location;
  const unsubscribe = subscribe(sessionId, send);
  try {
    for (const request of pendingFor(sessionId)) {
      send({type: "permission", request});
    }
    const feed = eventFeed(transcriptPath, `/api/sessions/${sessionId}`, send);
    let lastState = "";
    let lastQueue = "";
    while (!signal.aborted) {
      await feed();
      const state = await stateOf(sessionId, configDir);
      if (JSON.stringify(state) !== lastState) {
        lastState = JSON.stringify(state);
        send({type: "state", state});
      }
      const queue = queuedMessages(ROOT, sessionId);
      if (JSON.stringify(queue) !== lastQueue) {
        lastQueue = JSON.stringify(queue);
        send({type: "queue", messages: queue});
      }
      await pause();
    }
  } finally {
    unsubscribe();
  }
};

/**
 * A subagent's timeline only: its state is in the session's status, and its permission prompts
 * reach the session's own stream (the panel's permission bridge knows sessions, not subagents).
 */
export const tailSubagent = async (transcriptPath: string, imageBase: string, send: Send, signal: AbortSignal): Promise<void> => {
  const feed = eventFeed(transcriptPath, imageBase, send);
  while (!signal.aborted) {
    await feed();
    await pause();
  }
};
