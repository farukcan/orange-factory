import {useEffect, useSyncExternalStore} from "react";
import {VIEWS, type ViewKind} from "../../shared/cards";

/**
 * Hash routes: the server serves one page, so links survive a reload without server routing.
 * A page with unsaved edits sets a leave guard: going to another route (or closing the tab) asks
 * first. A hash change cannot be cancelled, so a refused one is put back.
 */

export type Route =
  | {page: "overview"}
  | {page: "files"}
  | {page: "cards"; classPath: string; view: ViewKind | null}
  | {page: "card"; id: string}
  | {page: "missing"; hash: string};

export const cardsHref = (classPath: string, view: ViewKind | null): string =>
  `#/cards/${classPath.split("/").map(encodeURIComponent).join("/")}${view === null ? "" : `?view=${view}`}`;
export const cardHref = (id: string): string => `#/card/${encodeURIComponent(id)}`;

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
  const view = new URLSearchParams(query ?? "").get("view");
  return route === "" || route === "/" ? {page: "overview"}
    : route === "/files" ? {page: "files"}
      : classPath !== null ? {page: "cards", classPath, view: VIEWS.find((kind) => kind === view) ?? null}
        : id !== null ? {page: "card", id} : {page: "missing", hash};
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
