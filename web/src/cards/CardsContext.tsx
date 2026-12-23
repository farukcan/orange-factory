import {createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode} from "react";
import type {CardIndex} from "../../../shared/cards";
import {getJson, messageOf} from "../api";

/**
 * The card index for every page, fetched again when a card or class file changes on disk (the
 * server's `/api/events` stream). `refresh` resolves once its fetch is done, so an action can show
 * its result (a new card, a renamed file); if a newer fetch overtook it, the newer index stands.
 * `watchFiles` passes the stream on to an open file: one connection, a browser allows few per server.
 */

/** Changed project paths; null: the stream (re)connected, so any file may have changed. */
type FilesListener = (paths: string[] | null) => void;
type Cards = {index: CardIndex | null; error: string | null; watchError: string | null; refresh: () => Promise<void>; watchFiles: (listener: FilesListener) => () => void};

const CardsContext = createContext<Cards | null>(null);
const CARD_FILES = /\.(md|yaml)$/i;

export const CardsProvider = ({children}: {children: ReactNode}) => {
  const [index, setIndex] = useState<CardIndex | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [watchError, setWatchError] = useState<string | null>(null);
  const latest = useRef(0);
  const listeners = useRef(new Set<FilesListener>());
  const watchFiles = useCallback((listener: FilesListener) => {
    listeners.current.add(listener);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);
  const refresh = useCallback(async (): Promise<void> => {
    const request = ++latest.current;
    // Only the newest answer lands: an older fetch finishing late must not bring back an older index.
    await getJson<CardIndex>("/api/cards").then(
      (value) => { if (request === latest.current) { setIndex(value); setError(null); } },
      (failure: unknown) => { if (request === latest.current) { setError(messageOf(failure)); } },
    );
  }, []);
  useEffect(() => {
    const source = new EventSource("/api/events");
    source.addEventListener("files", (event) => {
      const paths = JSON.parse(event.data) as string[];
      listeners.current.forEach((listener) => listener(paths));
      if (paths.some((path) => CARD_FILES.test(path))) {
        void refresh();
      }
    });
    source.addEventListener("watch-error", (event) => setWatchError(event.data));
    // Fires on the first connect and after the server was away: changes in between were never pushed.
    source.onopen = () => {
      listeners.current.forEach((listener) => listener(null));
      void refresh();
    };
    return () => source.close();
  }, [refresh]);
  return <CardsContext.Provider value={{index, error, watchError, refresh, watchFiles}}>{children}</CardsContext.Provider>;
};

export const useCards = (): Cards => {
  const value = useContext(CardsContext);
  if (value === null) {
    throw new Error("useCards used outside <CardsProvider>");
  }
  return value;
};
