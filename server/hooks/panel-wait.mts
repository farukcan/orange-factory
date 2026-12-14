import {execFileSync} from "node:child_process";
import {mkdirSync, readFileSync, unlinkSync, writeFileSync} from "node:fs";
import path from "node:path";
import {setTimeout as sleep} from "node:timers/promises";
import {messagesForClaude, takeMessages} from "./inbox.mjs";

/**
 * Stop hook run in the background (`asyncRewake`, registered by `hooks install`). Once a turn ends,
 * waits for a message the panel queues for this session while it idles at its prompt, where no
 * other hook runs. On one, takes it and exits 2 with it on stderr: Claude Code wakes the session and
 * Claude reads it. One waiter per session: the next turn's waiter replaces this one. It also stops
 * when its Claude process is gone (the message then stays queued, for the panel to show and take
 * back) and after MAX_POLLS; the hook's `timeout` must be at least that long.
 */

const POLL_MS = 2000;
const MAX_POLLS = 43_000; // about 24 hours
const MAX_HOPS = 8;

const projectRoot = process.env.CLAUDE_PROJECT_DIR;
if (!projectRoot) {
  throw new Error("panel-wait hook: CLAUDE_PROJECT_DIR is not set; run it from Claude Code hooks only.");
}
const sessionId = (JSON.parse(readFileSync(0, "utf8")) as {session_id?: string}).session_id;
if (!sessionId) {
  throw new Error("panel-wait hook: the hook input has no session_id");
}

const ps = (pid: number, field: string): string =>
  execFileSync("ps", ["-o", `${field}=`, "-p", String(pid)], {encoding: "utf8"}).trim();

// shortcut: finds Claude Code by its process name "claude" (the native install); an npm install runs as "node" and is not found.
const claudePid = (): number => {
  let pid = process.pid;
  for (let hop = 0; hop < MAX_HOPS && pid > 1; hop++) {
    pid = Number(ps(pid, "ppid"));
    if (path.basename(ps(pid, "comm")) === "claude") {
      return pid;
    }
  }
  throw new Error(`panel-wait hook: no claude process among the ${MAX_HOPS} nearest ancestors of ${process.pid}`);
};

const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ESRCH") {
      return false;
    }
    throw error;
  }
};

const readOrEmpty = (file: string): string => {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return "";
    }
    throw error;
  }
};

const claude = claudePid();
// Only an interactive session idles at a prompt. A headless one (-p/--print) waits for its
// background hooks before it exits, so a waiter would hold a one-shot run open; the panel's own
// headless sessions take messages on stdin.
if (/ (-p|--print)( |$)/.test(` ${ps(claude, "args")}`)) {
  process.exit(0);
}

const waiters = path.join(projectRoot, ".orange-factory", "cache", "waiters");
const token = path.join(waiters, sessionId);
const mine = (): boolean => readOrEmpty(token) === String(process.pid);
mkdirSync(waiters, {recursive: true});
writeFileSync(token, String(process.pid));
process.on("exit", () => {
  if (mine()) {
    unlinkSync(token);
  }
});

for (let poll = 0; poll < MAX_POLLS && mine() && alive(claude); poll++) {
  const messages = takeMessages(projectRoot, sessionId);
  if (messages.length > 0) {
    process.stderr.write(messagesForClaude(messages));
    process.exit(2);
  }
  await sleep(POLL_MS);
}
