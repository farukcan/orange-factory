import {existsSync, mkdirSync, writeFileSync} from "node:fs";
import path from "node:path";
import type {SessionSource} from "../../shared/sessions.js";
import {CACHE_DIR} from "../config.js";

/**
 * Which sessions this panel started, and which of them for an agent: an empty file per session id, so both are still
 * known after the panel restarts (a transcript cannot tell: `claude -p` from a terminal looks the same).
 */

const NOTES_DIR = path.join(CACHE_DIR, "panel-sessions");
// Apart from the notes above: resuming a session writes its note there again.
const BY_AGENT_DIR = path.join(CACHE_DIR, "agent-started");

const note = (dir: string, sessionId: string): void => {
  mkdirSync(dir, {recursive: true});
  writeFileSync(path.join(dir, sessionId), "");
};

export const notePanelSession = (sessionId: string): void => note(NOTES_DIR, sessionId);

export const noteAgentStarted = (sessionId: string): void => note(BY_AGENT_DIR, sessionId);

/** Whether an agent's `work start`, or a chain going on from it, opened the session: such a one may not start work itself (HD-017, HD-021). */
export const isAgentStarted = (sessionId: string): boolean => existsSync(path.join(BY_AGENT_DIR, sessionId));

export const sessionSource = (sessionId: string): SessionSource =>
  (existsSync(path.join(NOTES_DIR, sessionId)) ? "panel" : "terminal");
