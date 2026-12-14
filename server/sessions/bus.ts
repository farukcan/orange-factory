import type {SessionStreamMessage} from "../../shared/sessions.js";

/** In-process fan-out of per-session messages to the browser streams watching that session. */

type Listener = (message: SessionStreamMessage) => void;

const listeners = new Map<string, Set<Listener>>();

export const subscribe = (sessionId: string, listener: Listener): (() => void) => {
  const set = listeners.get(sessionId) ?? new Set<Listener>();
  set.add(listener);
  listeners.set(sessionId, set);
  return () => {
    set.delete(listener);
    if (set.size === 0) {
      listeners.delete(sessionId);
    }
  };
};

export const publish = (sessionId: string, message: SessionStreamMessage): void => {
  for (const listener of listeners.get(sessionId) ?? []) {
    listener(message);
  }
};
