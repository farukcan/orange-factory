import {useEffect, useReducer} from "react";
import type {PermissionRequest, QueuedMessage, SessionState, SessionStreamMessage, TimelineEvent} from "../../../shared/sessions";

/**
 * Live view of one transcript over SSE: a session's timeline, state, open permission prompts and
 * queued messages, or a subagent's timeline alone. A null URL opens no stream.
 */

export type StreamView = {
  events: TimelineEvent[];
  hidden: number;
  // The first batch of events has come: an event not among them is older than the live view.
  loaded: boolean;
  state: SessionState | null;
  permissions: PermissionRequest[];
  queue: QueuedMessage[];
  connected: boolean;
  streamError: string | null;
};

type Action = {kind: "message"; message: SessionStreamMessage} | {kind: "connected"; value: boolean} | {kind: "reset"};

const EMPTY: StreamView = {events: [], hidden: 0, loaded: false, state: null, permissions: [], queue: [], connected: false, streamError: null};

const reduce = (view: StreamView, action: Action): StreamView => {
  if (action.kind === "reset") {
    return EMPTY;
  }
  if (action.kind === "connected") {
    return {...view, connected: action.value};
  }
  const {message} = action;
  switch (message.type) {
    case "events": {
      // A reconnect replays the newest events; ids keep the list free of duplicates.
      const known = new Set(view.events.map((event) => event.id));
      const fresh = message.events.filter((event) => !known.has(event.id));
      return {...view, events: [...view.events, ...fresh], hidden: Math.max(view.hidden, message.hidden), loaded: true};
    }
    case "state":
      return {...view, state: message.state};
    case "permission":
      return view.permissions.some((request) => request.id === message.request.id)
        ? view : {...view, permissions: [...view.permissions, message.request]};
    case "permission_resolved":
      return {...view, permissions: view.permissions.filter((request) => request.id !== message.id)};
    case "queue":
      return {...view, queue: message.messages};
    case "stream_error":
      return {...view, streamError: message.message};
  }
};

export const useSessionStream = (url: string | null): StreamView => {
  const [view, dispatch] = useReducer(reduce, EMPTY);
  useEffect(() => {
    // Another transcript: the previous one's events must not merge into it.
    dispatch({kind: "reset"});
    if (url === null) {
      return undefined;
    }
    const source = new EventSource(url);
    source.onopen = () => dispatch({kind: "connected", value: true});
    source.onerror = () => dispatch({kind: "connected", value: false});
    source.onmessage = (event: MessageEvent<string>) =>
      dispatch({kind: "message", message: JSON.parse(event.data) as SessionStreamMessage});
    return () => source.close();
  }, [url]);
  return view;
};
