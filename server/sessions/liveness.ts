import type {SessionLiveness} from "../../shared/sessions.js";
import {ACTIVE_WINDOW_MS} from "../config.js";
import {claudeConfigDirs} from "../claude/config.js";
import {fail} from "../http.js";
import {panelEndedAt, panelState} from "./manager.js";
import {findTranscript, transcriptPathIn} from "./transcript.js";

/**
 * Whether a session is working right now. A panel session knows its own state; any other session
 * counts as active while its transcript was written to within ACTIVE_WINDOW_MS (a terminal
 * session idling at its prompt for longer reads as inactive). One whose panel process ended counts
 * only writes after that end: it may go on in a terminal (`claude --resume`).
 */

export const sessionLiveness = async (sessionId: string): Promise<SessionLiveness> => {
  const panel = panelState(sessionId);
  if (panel !== null && panel.liveness !== "inactive") {
    return panel.liveness;
  }
  const since = Math.max(Date.now() - ACTIVE_WINDOW_MS, panelEndedAt(sessionId) ?? 0);
  const transcript = await findTranscript(sessionId);
  return transcript !== null && transcript.mtimeMs > since ? "terminal_active" : "inactive";
};

export type SessionLocation = {configDir: string; transcriptPath: string};

/**
 * The account a session runs on and its transcript: a panel session's own (its transcript may not
 * be written yet), else the account whose copy was written last. 404 when no account has it.
 */
export const locateSession = async (sessionId: string): Promise<SessionLocation> => {
  const panel = panelState(sessionId);
  if (panel !== null) {
    return {configDir: panel.configDir, transcriptPath: transcriptPathIn(panel.configDir, sessionId)};
  }
  const found = await findTranscript(sessionId);
  return found === null
    ? fail(404, `no transcript of session ${sessionId} in any Claude config dir (${claudeConfigDirs().join(", ")})`)
    : {configDir: found.configDir, transcriptPath: found.path};
};
