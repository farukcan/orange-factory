import {createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode} from "react";
import type {CardIndex} from "../../../shared/cards";
import {getJson, messageOf} from "../api";

/**
 * The card index for every page, fetched again when a card or class file changes on disk (the
 * server's `/api/events` stream). `refresh` resolves once its fetch is done, so an action can show
 * its result (a new card, a renamed file); if a newer fetch overtook it, the newer index stands.
 */

type Cards = {index: CardIndex | null; error: string | null; watchError: string | null; refresh: () => Promise<void>};

const CardsContext = createContext<Cards | null>(null);
const CARD_FILES = /\.(md|yaml)$/i;

export const CardsProvider = ({children}: {children: ReactNode}) => {
  const [index, setIndex] = useState<CardIndex | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [watchError, setWatchError] = useState<string | null>(null);
  const latest = useRef(0);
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
      if ((JSON.parse(event.data) as string[]).some((path) => CARD_FILES.test(path))) {
        void refresh();
      }
    });
    source.addEventListener("watch-error", (event) => setWatchError(event.data));
    // Fires on the first connect and after the server was away: changes in between were never pushed.
    source.onopen = () => void refresh();
    return () => source.close();
  }, [refresh]);
  return <CardsContext.Provider value={{index, error, watchError, refresh}}>{children}</CardsContext.Provider>;
};

export const useCards = (): Cards => {
  const value = useContext(CardsContext);
  if (value === null) {
    throw new Error("useCards used outside <CardsProvider>");
  }
  return value;
};
