import {existsSync, mkdirSync, writeFileSync} from "node:fs";
import path from "node:path";
import type {SessionSource} from "../../shared/sessions.js";
import {CACHE_DIR} from "../config.js";

/**
 * Which sessions this panel started: an empty file per session id, so the list still tells them
 * apart after the panel restarts (a transcript cannot: `claude -p` from a terminal looks the same).
 */

const NOTES_DIR = path.join(CACHE_DIR, "panel-sessions");

export const notePanelSession = (sessionId: string): void => {
  mkdirSync(NOTES_DIR, {recursive: true});
  writeFileSync(path.join(NOTES_DIR, sessionId), "");
};

export const sessionSource = (sessionId: string): SessionSource =>
  (existsSync(path.join(NOTES_DIR, sessionId)) ? "panel" : "terminal");
