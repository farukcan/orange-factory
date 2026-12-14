import type {ChildProcessWithoutNullStreams} from "node:child_process";
import {createInterface} from "node:readline";
import type {SessionLiveness, SessionState} from "../../shared/sessions.js";
import {publish} from "./bus.js";
import {settleWaiter, type ControlWaiter} from "./panel-control.js";
import {dropSession} from "./permissions.js";

/**
 * One `claude -p` child of the panel and how its state follows the process: stdout `result` ends
 * a turn, and the process's end (exit or a spawn/pipe error) makes it inactive for good. Once
 * ended, nothing a late stdout line says can bring it back to life. A `control_response` settles
 * the waiter its `request_id` names (panel-control.ts); the end rejects every waiter left.
 */

export type PanelProcess = {
  sessionId: string;
  configDir: string;
  child: ChildProcessWithoutNullStreams;
  liveness: SessionLiveness;
  endedAt: number | null;
  exitInfo: string | null;
  stderrTail: string[];
  waiters: Map<string, ControlWaiter>;
};

const STDERR_LINES = 20;

export const stateOf = (proc: PanelProcess): SessionState =>
  ({sessionId: proc.sessionId, configDir: proc.configDir, liveness: proc.liveness, exitInfo: proc.exitInfo});

export const setLiveness = (proc: PanelProcess, liveness: SessionLiveness): void => {
  if (proc.endedAt !== null) {
    return;
  }
  proc.liveness = liveness;
  publish(proc.sessionId, {type: "state", state: stateOf(proc)});
};

const remember = (proc: PanelProcess, line: string): void => {
  proc.stderrTail = [...proc.stderrTail, line].slice(-STDERR_LINES);
};

/** Idempotent: a failed spawn can report both `error` and `close`. */
const end = (proc: PanelProcess, reason: string): void => {
  if (proc.endedAt !== null) {
    return;
  }
  proc.exitInfo = `${reason}${proc.stderrTail.length > 0 ? `: ${proc.stderrTail.join("\n")}` : ""}`;
  proc.liveness = "inactive";
  proc.endedAt = Date.now();
  proc.waiters.forEach((waiter) => waiter.reject(new Error(`session ${proc.sessionId} ended before answering: ${proc.exitInfo}`)));
  proc.waiters.clear();
  dropSession(proc.sessionId);
  publish(proc.sessionId, {type: "state", state: stateOf(proc)});
};

const onStdoutLine = (proc: PanelProcess, line: string): void => {
  let message: unknown;
  let type: unknown;
  try {
    message = JSON.parse(line);
    type = (message as {type?: unknown}).type;
  } catch (error) {
    // Not stream-json (a warning printed by a tool or by Claude Code itself): kept for exitInfo.
    console.warn("panel session stdout line is not JSON", {sessionId: proc.sessionId, error: (error as Error).message, line});
    remember(proc, `stdout: ${line}`);
    return;
  }
  if (type === "result") {
    setLiveness(proc, "panel_idle");
  }
  if (type === "control_response") {
    settleWaiter(proc, message, line);
  }
};

export const watchProcess = (proc: PanelProcess): void => {
  createInterface({input: proc.child.stdout}).on("line", (line) => onStdoutLine(proc, line));
  createInterface({input: proc.child.stderr}).on("line", (line) => remember(proc, line));
  // `close` waits for stdout to drain, so the last `result` line is never read after the end.
  proc.child.on("close", (code, signal) => end(proc, `exit ${code ?? signal}`));
  proc.child.on("error", (error) => end(proc, `process error: ${error.message}`));
  // A write to a process that just died (EPIPE); `close` follows and records the exit.
  proc.child.stdin.on("error", (error) => remember(proc, `stdin: ${error.message}`));
};
