import type {SessionLiveness} from "../../shared/sessions.js";
import {ACTIVE_WINDOW_MS} from "../config.js";
import {claudeConfigDirs} from "../claude/config.js";
import {isOpenSession} from "../claude/open-sessions.js";
import {fail} from "../http.js";
import {sessionFolders, type SessionFolder} from "../work/worktrees.js";
import {panelEndedAt, panelFolder, panelState} from "./manager.js";
import {findTranscript, transcriptPathIn, type FoundTranscript} from "./transcript.js";

/**
 * Whether a session is working right now. A panel session knows its own state; any other session
 * counts as active while a running Claude Code process has it open and its transcript was written to
 * within ACTIVE_WINDOW_MS (a terminal session idling at its prompt for longer reads as inactive).
 * The write alone proves nothing: Claude Code also writes as it exits. One whose panel process ended
 * counts only writes after that end: it may go on in a terminal (`claude --resume`).
 */

export const livenessOf = async (sessionId: string, transcript: FoundTranscript | null): Promise<SessionLiveness> => {
  const panel = panelState(sessionId);
  if (panel !== null && panel.liveness !== "inactive") {
    return panel.liveness;
  }
  const since = Math.max(Date.now() - ACTIVE_WINDOW_MS, panelEndedAt(sessionId) ?? 0);
  return transcript !== null && transcript.mtimeMs > since && await isOpenSession(transcript.configDir, sessionId)
    ? "terminal_active" : "inactive";
};

export const sessionLiveness = async (sessionId: string): Promise<SessionLiveness> => livenessOf(sessionId, await findTranscript(sessionId));

/** `folder`: where the session runs; its processes must start there (a worktree's session in that worktree). */
export type SessionLocation = {configDir: string; folder: SessionFolder; transcriptPath: string};

/**
 * The account and folder a session runs in and its transcript: a panel session's own (its transcript
 * may not be written yet), else the account whose copy was written last. 404 when no account has it.
 */
export const locateSession = async (sessionId: string): Promise<SessionLocation> => {
  const panel = panelState(sessionId);
  const started = panelFolder(sessionId);
  if (panel !== null && started !== null) {
    // Looked up again: the worktree may be gone since the session started.
    const folder = (await sessionFolders()).find((candidate) => candidate.path === started.path) ?? started;
    return {configDir: panel.configDir, folder, transcriptPath: transcriptPathIn(panel.configDir, folder.path, sessionId)};
  }
  const found = await findTranscript(sessionId);
  return found === null
    ? fail(404, `no transcript of session ${sessionId} in any Claude config dir (${claudeConfigDirs().join(", ")})`)
    : {configDir: found.configDir, folder: found.folder, transcriptPath: found.path};
};
