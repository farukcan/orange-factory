import {open, unlink} from "node:fs/promises";
import path from "node:path";
import {setTimeout as sleep} from "node:timers/promises";
import {resolveNew} from "../files/paths.js";
import {fail} from "../http.js";

/**
 * One card creation per class at a time, across processes: agents in several worktrees run `card new`
 * at once and two of them would take one id. A lock file inside the class folder, gone right after.
 */

const LOCK_NAME = ".card-new.lock";
const RETRY_MS = 50;
const TRIES = 100;

export const withClassLock = async <T>(classPath: string, run: () => Promise<T>): Promise<T> => {
  const lock = await resolveNew(path.posix.join(classPath, LOCK_NAME));
  for (let attempt = 0; attempt < TRIES; attempt += 1) {
    const handle = await open(lock.real, "wx").catch((error: NodeJS.ErrnoException) =>
      (error.code === "EEXIST" ? null : Promise.reject(error)));
    if (handle !== null) {
      try {
        return await run();
      } finally {
        await handle.close();
        await unlink(lock.real);
      }
    }
    await sleep(RETRY_MS);
  }
  // Never taken over by itself: deleting a live lock is how two cards get one id.
  return fail(409, `${lock.rel} has been held for ${TRIES * RETRY_MS / 1000} s; if no \`card new\` is running, delete that file and try again`);
};
