import {useEffect, useSyncExternalStore} from "react";
import {VIEWS, type ViewKind} from "../../shared/cards";

/**
 * Hash routes: the server serves one page, so links survive a reload without server routing.
 * A page with unsaved edits sets a leave guard: going to another route (or closing the tab) asks
 * first. A hash change cannot be cancelled, so a refused one is put back. Past 100 lines on purpose: the
 * Route union, its parser and its href builders change together whenever a page is added.
 */

export type Route =
  | {page: "overview"}
  | {page: "init"}
  | {page: "agents"}
  | {page: "agent"; path: string}
  | {page: "decisions"}
  | {page: "sessions"}
  | {page: "session"; id: string; focus: EventFocus | null}
  | {page: "files"}
  | {page: "git"}
  | {page: "usage"}
  | {page: "accounts"}
  | {page: "cards"; classPath: string; view: ViewKind | null}
  | {page: "card"; id: string}
  | {page: "review"; id: string}
  | {page: "flow"; classPath: string | null}
  | {page: "missing"; hash: string};

export const cardsHref = (classPath: string, view: ViewKind | null): string =>
  `#/cards/${classPath.split("/").map(encodeURIComponent).join("/")}${view === null ? "" : `?view=${view}`}`;
export const cardHref = (id: string): string => `#/card/${encodeURIComponent(id)}`;
export const flowHref = (classPath: string): string => `#/flow/${classPath.split("/").map(encodeURIComponent).join("/")}`;
/** The review of the card's worktree. */
export const reviewHref = (id: string): string => `#/review/${encodeURIComponent(id)}`;
export const sessionHref = (sessionId: string): string => `#/sessions/${sessionId}`;
/** A session opened on one of its events (a search hit); `agent`: the event is in that subagent's timeline. */
export type EventFocus = {event: string; agent: string | null};
export const eventHref = (sessionId: string, focus: EventFocus): string =>
  `${sessionHref(sessionId)}?event=${encodeURIComponent(focus.event)}${focus.agent === null ? "" : `&agent=${encodeURIComponent(focus.agent)}`}`;
// A file path ("~/.claude/agents/x.md") as one segment: its slashes are encoded too.
export const agentSkillHref = (file: string): string => `#/agents/${encodeURIComponent(file)}`;

/** Goes to a hash route; the leave guard still asks first. */
export const navigate = (target: string): void => {
  window.location.hash = target;
};

const FIXED: Record<string, Route> = {
  "/": {page: "overview"},
  "/init": {page: "init"},
  "/agents": {page: "agents"},
  "/decisions": {page: "decisions"},
  "/sessions": {page: "sessions"},
  "/files": {page: "files"},
  "/git": {page: "git"},
  "/usage": {page: "usage"},
  "/accounts": {page: "accounts"},
  "/flow": {page: "flow", classPath: null},
};

const decoded = (value: string): string | null => {
  try {
    return decodeURIComponent(value);
  } catch {
    return null; // a malformed hash is a missing page, not a crash
  }
};

const parse = (hash: string): Route => {
  const [route, query] = hash.replace(/^#/, "").split("?");
  const rest = (prefix: string): string | null => (route.startsWith(prefix) && route.length > prefix.length ? decoded(route.slice(prefix.length)) : null);
  const classPath = rest("/cards/");
  const id = rest("/card/");
  const reviewId = rest("/review/");
  const sessionId = rest("/sessions/");
  const file = rest("/agents/");
  const flowClass = rest("/flow/");
  const params = new URLSearchParams(query ?? "");
  const view = params.get("view");
  const event = params.get("event");
  return FIXED[route === "" ? "/" : route]
    ?? (classPath !== null ? {page: "cards", classPath, view: VIEWS.find((kind) => kind === view) ?? null}
      : id !== null ? {page: "card", id}
        : reviewId !== null ? {page: "review", id: reviewId}
        : sessionId !== null ? {page: "session", id: sessionId, focus: event === null ? null : {event, agent: params.get("agent")}}
          : file !== null ? {page: "agent", path: file}
            : flowClass !== null ? {page: "flow", classPath: flowClass} : {page: "missing", hash});
};

let current = window.location.hash;
let leaveMessage: string | null = null;
const listeners = new Set<() => void>();

window.addEventListener("hashchange", (event) => {
  if (leaveMessage !== null && !window.confirm(leaveMessage)) {
    // shortcut: the refused route's history entry becomes a copy of this one (Back needs two presses); fine while leaving is rare.
    window.history.replaceState(null, "", event.oldURL);
    return;
  }
  current = window.location.hash;
  listeners.forEach((listener) => listener());
});

const subscribe = (onChange: () => void): (() => void) => {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
};

export const useRoute = (): Route => parse(useSyncExternalStore(subscribe, () => current));

/** While `message` is set, leaving this page asks with it first. One guarded page is shown at a time. */
export const useLeaveGuard = (message: string | null): void => {
  useEffect(() => {
    if (message === null) {
      return undefined;
    }
    leaveMessage = message;
    const warn = (event: BeforeUnloadEvent): void => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      leaveMessage = null;
      window.removeEventListener("beforeunload", warn);
    };
  }, [message]);
};
