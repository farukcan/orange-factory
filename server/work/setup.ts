import {spawn} from "node:child_process";
import {HTTPException} from "hono/http-exception";
import {ROOT} from "../config.js";

/**
 * The project's `worktree.setup` command, run once in a new worktree (`npm ci`, copying an `.env`).
 * `ORANGE_FACTORY_ROOT` is the main folder, for what has to be copied from there.
 */

const LIMIT_MS = 10 * 60_000;
// What the human sees of a failed run: its end, where the reason usually is.
const TAIL_CHARS = 4000;

const STOP_SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const;

/** Ends the shell and what it started; what is gone already needs no ending. */
const killGroup = (pid: number): void => {
  try {
    process.kill(-pid, "SIGKILL");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ESRCH") {
      throw error;
    }
  }
};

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
  const end = (): void => {
    if (child.pid !== undefined) {
      killGroup(child.pid);
    }
  };
  // Its own group also outlives the panel, and the next start would run a second one beside it.
  // shortcut: a panel killed with SIGKILL still leaves it running; keep a pid file if that ever happens.
  const stopWithPanel = (signal: NodeJS.Signals): void => {
    end();
    process.kill(process.pid, signal);
  };
  STOP_SIGNALS.forEach((signal) => process.once(signal, stopWithPanel));
  const settled = (): void => {
    clearTimeout(timer);
    STOP_SIGNALS.forEach((signal) => process.off(signal, stopWithPanel));
  };
  const timer = setTimeout(() => {
    settled();
    end();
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
