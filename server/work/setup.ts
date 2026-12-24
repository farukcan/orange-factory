import {spawn} from "node:child_process";
import {HTTPException} from "hono/http-exception";
import {ROOT} from "../config.js";
import {killGroup, stopWithPanel} from "../process-group.js";

/**
 * The project's `worktree.setup` command, run once in a new worktree (`npm ci`, copying an `.env`).
 * `ORANGE_FACTORY_ROOT` is the main folder, for what has to be copied from there.
 */

const LIMIT_MS = 10 * 60_000;
// What the human sees of a failed run: its end, where the reason usually is.
const TAIL_CHARS = 4000;

export const runSetup = (command: string, folder: string): Promise<void> => new Promise((resolve, reject) => {
  // Its own process group, so a timeout also ends what the shell started (npm and its children).
  const child = spawn(command, {cwd: folder, shell: true, detached: true, stdio: ["ignore", "pipe", "pipe"],
    env: {...process.env, ORANGE_FACTORY_ROOT: ROOT}});
  let tail = "";
  const keep = (chunk: Buffer): void => {
    tail = (tail + chunk.toString("utf8")).slice(-TAIL_CHARS);
  };
  child.stdout.on("data", keep);
  child.stderr.on("data", keep);
  const failed = (why: string): void =>
    reject(new HTTPException(422, {message: `worktree.setup \`${command}\` ${why}; no session was started\n${tail.trim()}`}));
  // The group outlives the panel, and the next start would run a second one beside it.
  const untrack = child.pid === undefined ? null : stopWithPanel(child.pid);
  const settled = (): void => {
    clearTimeout(timer);
    untrack?.();
  };
  const timer = setTimeout(() => {
    settled();
    if (child.pid !== undefined) {
      killGroup(child.pid, "SIGKILL");
    }
    failed(`did not finish in ${LIMIT_MS / 60_000} minutes`);
  }, LIMIT_MS);
  child.on("error", (error) => {
    settled();
    reject(error);
  });
  child.on("close", (code, signal) => {
    settled();
    return code === 0 ? resolve() : failed(`exited with ${code ?? signal}`);
  });
});
