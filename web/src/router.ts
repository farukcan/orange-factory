import {useSyncExternalStore} from "react";

/** Hash routes: the server serves one page, so links survive a reload without server routing. */

export type Route = {page: "files"};

// Files is the only page so far, and the landing page: every hash opens it.
const parse = (_hash: string): Route => ({page: "files"});

const subscribe = (onChange: () => void): (() => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

export const useRoute = (): Route => parse(useSyncExternalStore(subscribe, () => window.location.hash));
