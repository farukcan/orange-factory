import {readdir} from "node:fs/promises";
import path from "node:path";
import {setTimeout as sleep} from "node:timers/promises";
import {statOrNull, textOrNull} from "../fs-utils.js";
import {configDirPath} from "./config.js";

/**
 * Sessions open in a running Claude Code process. Each process keeps <configDir>/sessions/<pid>.json
 * with the session it has open now, and removes it as it exits; a killed one leaves it behind.
 * shortcut: an undocumented file of Claude Code; if a version stops writing it, every terminal session reads as closed.
 */

const PID_FILE = /^\d+\.json$/;
const READS = 3;
const REREAD_MS = 20;

const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    // EPERM: the pid went to another user's process, so the session's own is gone.
    if (["ESRCH", "EPERM"].includes((error as NodeJS.ErrnoException).code ?? "")) {
      return false;
    }
    throw error;
  }
};

type OpenSession = {sessionId: string; startedAt?: number};

/** Null once the process has exited. Rewritten in place, so a read can catch the file empty or cut off: read again. */
const openIn = async (file: string): Promise<OpenSession | null> => {
  for (let read = 0; read < READS; read++) {
    const text = await textOrNull(file);
    if (text === null) {
      return null;
    }
    try {
      return JSON.parse(text) as OpenSession;
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
    }
    await sleep(REREAD_MS);
  }
  // One broken file, maybe another project's, must not take the whole session list down.
  console.warn("cannot read which session a Claude Code process has open", {file, reads: READS});
  return null;
};

/** When the process that has the session open started (0 when its file does not say); null when none has. */
export const openedAt = async (configDir: string, sessionId: string): Promise<number | null> => {
  const dir = path.join(configDirPath(configDir), "sessions");
  const names = await statOrNull(dir) === null ? [] : await readdir(dir);
  const running = names.filter((name) => PID_FILE.test(name) && alive(Number.parseInt(name, 10)));
  const open = (await Promise.all(running.map((name) => openIn(path.join(dir, name))))).filter((session) => session?.sessionId === sessionId);
  return open.length === 0 ? null : Math.min(...open.map((session) => session?.startedAt ?? 0));
};

export const isOpenSession = async (configDir: string, sessionId: string): Promise<boolean> => await openedAt(configDir, sessionId) !== null;
