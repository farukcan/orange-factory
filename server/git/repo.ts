import {spawn} from "node:child_process";
import {ROOT} from "../config.js";
import {GitCommandError} from "./errors.js";

/**
 * The git CLI, run in one folder: the project root, or a worktree of it. Reads run at once; a
 * folder's writes queue one after another so two clicks never race for its index.lock. Every run has
 * a time limit and never prompts (a push that needs credentials fails instead of hanging). A class
 * because it is the connector to an external program and owns the write queue. Past 100 lines on
 * purpose: how a git child starts, times out and settles stays in one place.
 */

export type GitRun = {
  args: string[];
  /** Exit codes that mean success (`diff --no-index` exits 1 when the files differ). */
  okCodes: number[];
  /** Bytes of stdout kept; past it the rest is read and dropped and the output marked truncated. */
  limit: number;
  timeoutMs: number;
  stdin: string | null;
  /** An index to use instead of the folder's own (GIT_INDEX_FILE), else null. */
  indexFile: string | null;
};

/** stderr is kept on success too: switch, push and pull report there. */
export type GitOutput = {stdout: string; stderr: string; truncated: boolean};

const STDERR_LIMIT = 64 * 1024;
// After SIGTERM on a timeout, how long git gets to remove its lock files before SIGKILL.
const KILL_GRACE_MS = 5000;

const ENV = {...process.env, GIT_TERMINAL_PROMPT: "0", LC_ALL: "C", GIT_PAGER: "cat"};

/**
 * Settles only on 'close' (or a failed start), so a timed-out git has exited, and released
 * index.lock, before the next queued write runs. stdin EPIPE means git exited without reading the
 * message (a held index.lock, a failing hook): its exit code reports that, the pipe error does not.
 */
const spawnGit = (cwd: string, run: GitRun): Promise<GitOutput> => new Promise((resolve, reject) => {
  // Paths in diff headers and --numstat stay readable (Turkish letters) instead of octal-escaped.
  const child = spawn("git", ["-c", "core.quotePath=false", ...run.args], {cwd, env: run.indexFile === null ? ENV : {...ENV, GIT_INDEX_FILE: run.indexFile}, stdio: ["pipe", "pipe", "pipe"]});
  const chunks: Buffer[] = [];
  let size = 0;
  let stderr = "";
  let timedOut = false;
  let stdinError: Error | null = null;
  const timer = setTimeout(() => {
    timedOut = true;
    child.kill("SIGTERM");
    setTimeout(() => child.kill("SIGKILL"), KILL_GRACE_MS).unref();
  }, run.timeoutMs);
  child.stdout.on("data", (chunk: Buffer) => {
    if (size <= run.limit) {
      chunks.push(chunk);
    }
    size += chunk.length;
  });
  child.stderr.on("data", (chunk: Buffer) => {
    stderr = (stderr + chunk.toString("utf8")).slice(-STDERR_LIMIT);
  });
  child.stdin.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code !== "EPIPE") {
      stdinError = error;
    }
  });
  child.on("error", (error) => {
    clearTimeout(timer);
    reject(new GitCommandError(run.args, null, stderr, `could not start (${error.message})`));
  });
  child.on("close", (code) => {
    clearTimeout(timer);
    const stdout = Buffer.concat(chunks).subarray(0, run.limit).toString("utf8");
    if (timedOut) {
      reject(new GitCommandError(run.args, null, stderr, `timed out after ${run.timeoutMs} ms`));
    } else if (stdinError !== null) {
      reject(new GitCommandError(run.args, code, stderr, `stdin failed (${stdinError.message})`));
    } else if (code !== null && run.okCodes.includes(code)) {
      resolve({stdout, stderr, truncated: size > run.limit});
    } else {
      reject(new GitCommandError(run.args, code, stderr.trim() === "" ? stdout.slice(0, STDERR_LIMIT) : stderr, `exited with ${code}`));
    }
  });
  child.stdin.end(run.stdin ?? "");
});

class GitRepo {
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly cwd: string) {}

  read(run: GitRun): Promise<GitOutput> {
    return spawnGit(this.cwd, {...run, args: ["--no-optional-locks", ...run.args]});
  }

  write(run: GitRun): Promise<GitOutput> {
    const next = this.queue.then(() => spawnGit(this.cwd, run));
    // The caller gets the failure through `next`; the queue only must not stall on it.
    this.queue = next.catch(() => undefined);
    return next;
  }
}

const repos = new Map<string, GitRepo>();

/** The runner of `folder`, always the same one: it owns the folder's write queue. */
export const repoAt = (folder: string): GitRepo => {
  const known = repos.get(folder) ?? new GitRepo(folder);
  repos.set(folder, known);
  return known;
};

export const repo = repoAt(ROOT);
