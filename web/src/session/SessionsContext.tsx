import {createContext, useContext, useMemo, type ReactNode} from "react";
import type {PermissionRequest, SessionSummary} from "../../../shared/sessions";
import {usePolled, type Loaded} from "../api";
import {useCards} from "../cards/CardsContext";
import {ErrorLine} from "../components/ui";
import {nameAfterCards} from "./card-name";

/**
 * This project's sessions and the permission prompts waiting on panel sessions, polled once for
 * every page (sidebar list, overview, sessions, spend) and for the attention signals (App).
 */

const POLL_MS = 3000;

type Sessions = {sessions: Loaded<SessionSummary[]>; permissions: Loaded<PermissionRequest[]>};

const SessionsContext = createContext<Sessions | null>(null);

export const SessionsProvider = ({children}: {children: ReactNode}) => {
  const polled = usePolled<SessionSummary[]>("/api/sessions", POLL_MS);
  const {index} = useCards();
  const named = useMemo(() => (polled.data === null ? null : nameAfterCards(polled.data, index)), [polled.data, index]);
  const sessions = {...polled, data: named};
  const permissions = usePolled<PermissionRequest[]>("/api/permissions", POLL_MS);
  return <SessionsContext.Provider value={{sessions, permissions}}>{children}</SessionsContext.Provider>;
};

export const useSessions = (): Sessions => {
  const value = useContext(SessionsContext);
  if (value === null) {
    throw new Error("useSessions needs a SessionsProvider above it");
  }
  return value;
};

/** The last failed poll of sessions or permission prompts, for the pages that show them. */
export const SessionsError = () => {
  const {sessions, permissions} = useSessions();
  return <ErrorLine error={sessions.error ?? permissions.error} />;
};

/** Sessions working now (in the panel or a terminal), newest activity first. */
export const liveSessions = (sessions: SessionSummary[]): SessionSummary[] =>
  sessions.filter((session) => session.liveness !== "inactive").sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));
