import path from "node:path";
import type {SessionSummary, SessionTurn} from "../../shared/sessions.js";
import {ROOT} from "../config.js";
import {panelEndedAt, panelTurn} from "../sessions/manager.js";
import {pendingFor} from "../sessions/permissions.js";
import {listSubagents, subagentFiles} from "../sessions/subagents.js";
import {editedFiles} from "../transcripts/edits.js";
import {changedCount} from "./changes.js";

/**
 * Whether a session has ended its turn and waits for the human (MD-016). Worked out on every look,
 * stored nowhere. A false "finished" would send work to review too early, so anything still open says
 * no: a running or quiet subagent, a prompt nobody answered, or nothing changed.
 */

/** In the project's main folder: the files the session and its subagents edited there with their own tools. */
const ownEdits = async (transcriptPath: string): Promise<number> => {
  const files = [transcriptPath, ...(await subagentFiles(transcriptPath)).map((subagent) => subagent.file)];
  const edited = (await Promise.all(files.map(editedFiles))).flat();
  return new Set(edited.filter((file) => file.startsWith(`${ROOT}${path.sep}`))).size;
};

/** A quiet one counts as working. So does one whose meta cannot be read: it is being rewritten as it ends. */
const subagentWorks = async (sessionId: string, transcriptPath: string, parentEnded: boolean): Promise<boolean> => {
  try {
    return (await listSubagents(transcriptPath, parentEnded)).some(({status}) => status === "running" || status === "quiet");
  } catch (error) {
    console.warn("cannot tell whether a subagent still works", {sessionId, error: (error as Error).message});
    return true;
  }
};

/** A session this panel never ran (a terminal, an earlier panel) whose end it did not see: worth a badge only in a card's worktree, once it is quiet. */
const unseen = ({worktree, liveness}: Omit<SessionSummary, "turn">): boolean =>
  worktree !== null && worktree.cardId !== null && liveness === "inactive";

/** How the last turn this panel ran ended; null once a terminal has gone on with the session (written to after the panel's process ended). */
const lastTurn = ({sessionId, lastActivityAt}: Omit<SessionSummary, "turn">): ReturnType<typeof panelTurn> => {
  const ended = panelEndedAt(sessionId);
  return ended !== null && Date.parse(lastActivityAt) > ended ? null : panelTurn(sessionId);
};

export const turnOver = async (session: Omit<SessionSummary, "turn">, transcriptPath: string): Promise<SessionTurn | null> => {
  const {sessionId, worktree} = session;
  const result = lastTurn(session);
  if (result === "running" || session.liveness === "terminal_active" || (result === null && !unseen(session)) || worktree?.present === false) {
    return null;
  }
  if (pendingFor(sessionId).length > 0 || await subagentWorks(sessionId, transcriptPath, session.liveness === "inactive")) {
    return null;
  }
  try {
    const files = worktree === null ? await ownEdits(transcriptPath) : await changedCount(worktree);
    return files === 0 ? null : {state: result ?? "unknown", files};
  } catch (error) {
    // One broken worktree (its base deleted, its .git file gone) must not take the whole session list down.
    console.warn("cannot tell what a session changed", {sessionId, worktree: worktree?.path, error: (error as Error).message});
    return {state: "unknown", files: null};
  }
};
