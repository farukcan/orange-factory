import {randomUUID} from "node:crypto";
import {controlLine, parseAnswer, payloadOf, type ControlAnswer, type ControlRequest} from "./control-answer.js";
import type {PanelProcess} from "./panel-process.js";

/**
 * A control request to one of the panel's own running sessions, on the stdin it already holds.
 * Claude Code answers it at once, even in the middle of a turn, and the turn goes on undisturbed.
 * The answer arrives among the process's stdout lines (panel-process.ts), which hands it here.
 */

const TIMEOUT_MS = 30_000;

export type ControlWaiter = {resolve: (answer: ControlAnswer) => void; reject: (error: Error) => void};

/** A malformed answer rejects its own waiter: thrown here it would escape the stdout handler and take the panel down. */
export const settleWaiter = (proc: PanelProcess, message: unknown, line: string): void => {
  const requestId = (message as {response?: {request_id?: unknown}}).response?.request_id;
  const waiter = typeof requestId === "string" ? proc.waiters.get(requestId) : undefined;
  if (typeof requestId !== "string" || waiter === undefined) {
    console.warn("panel session answered a control request nobody waits for", {sessionId: proc.sessionId, line: line.slice(0, 300)});
    return;
  }
  proc.waiters.delete(requestId);
  try {
    waiter.resolve(parseAnswer(message, line));
  } catch (error) {
    waiter.reject(error as Error);
  }
};

export const askProcess = (proc: PanelProcess, request: ControlRequest): Promise<unknown> => new Promise((resolve, reject) => {
  if (proc.endedAt !== null) {
    reject(new Error(`session ${proc.sessionId} has ended: ${proc.exitInfo}`));
    return;
  }
  const requestId = randomUUID();
  const timer = setTimeout(() => {
    proc.waiters.delete(requestId);
    reject(new Error(`${request.subtype} to panel session ${proc.sessionId}: no answer in ${TIMEOUT_MS} ms`));
  }, TIMEOUT_MS);
  proc.waiters.set(requestId, {
    resolve: (answer) => {
      clearTimeout(timer);
      try {
        resolve(payloadOf(answer, request));
      } catch (error) {
        reject(error as Error);
      }
    },
    reject: (error) => {
      clearTimeout(timer);
      reject(error);
    },
  });
  proc.child.stdin.write(controlLine(requestId, request));
});
