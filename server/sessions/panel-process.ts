import type {ChildProcessWithoutNullStreams} from "node:child_process";
import {createInterface} from "node:readline";
import {claudeSpawnError} from "../claude/config.js";
import type {SessionLiveness, SessionSettings, SessionState, TurnResult} from "../../shared/sessions.js";
import type {SessionFolder} from "../work/worktrees.js";
import {monitorIn} from "../transcripts/background.js";
import {publish} from "./bus.js";
import {settleWaiter, type ControlWaiter} from "./panel-control.js";
import {dropSession} from "./permissions.js";

/**
 * One `claude -p` child of the panel and how its state follows the process: stdout `init` starts a
 * turn (Claude Code starts one by itself when a background subagent ends), `result` ends it and says how it went, and the process's end (exit or a spawn/pipe error) makes it inactive for good. Once
 * ended, nothing a late stdout line says can bring it back to life. A `control_response` settles
 * the waiter its `request_id` names (panel-control.ts); the end rejects every waiter left. Past 100
 * lines on purpose: one process's whole life is read in one place.
 */

export type PanelProcess = {
  sessionId: string;
  configDir: string;
  /** What it was started with; a stage's agent started after it by itself takes these (SPEC-004). */
  settings: SessionSettings;
  folder: SessionFolder;
  child: ChildProcessWithoutNullStreams;
  liveness: SessionLiveness;
  endedAt: number | null;
  exitInfo: string | null;
  stderrTail: string[];
  waiters: Map<string, ControlWaiter>;
  /** How its last turn ended; null while one runs. */
  turn: TurnResult | null;
  /** The panel asked it to stop: ending in the middle of a turn is then no error. */
  stopping: boolean;
  /** Claude Code has started its first turn, so its arguments, agent and sandbox were accepted. */
  started: boolean;
  startWaiters: StartWaiter[];
  /** Commands and agents it left running in the background: Claude Code starts a turn by itself when one ends. */
  backgroundTasks: unknown[];
  /** Which of its tasks are Monitors: the list of tasks does not tell them from shells. */
  monitors: Set<string>;
  /** Called when a turn ends well with nothing left running. */
  onTurnDone: () => void;
};

export type StartWaiter = {resolve: () => void; reject: (error: Error) => void};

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

export const beginTurn = (proc: PanelProcess): void => {
  proc.turn = null;
  setLiveness(proc, "panel_running");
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
  proc.turn ??= proc.stopping ? "stopped" : "error";
  proc.startWaiters.forEach((waiter) => waiter.reject(new Error(`session ${proc.sessionId} ended before it started: ${proc.exitInfo}`)));
  proc.waiters.forEach((waiter) => waiter.reject(new Error(`session ${proc.sessionId} ended before answering: ${proc.exitInfo}`)));
  proc.waiters.clear();
  dropSession(proc.sessionId);
  publish(proc.sessionId, {type: "state", state: stateOf(proc)});
};

type Message = {type?: unknown; subtype?: unknown; is_error?: unknown; terminal_reason?: unknown; tasks?: unknown; tool_use_result?: unknown};

/** shortcut: `terminal_reason` is undocumented; an interrupted turn that stops carrying "aborted…" would read as an error. */
const turnResult = (result: Message): TurnResult => (String(result.terminal_reason).startsWith("aborted") ? "stopped"
  : result.subtype === "success" && result.is_error !== true ? "done" : "error");

const onStdoutLine = (proc: PanelProcess, line: string): void => {
  let message: Message;
  try {
    message = JSON.parse(line) as Message;
  } catch (error) {
    // Not stream-json (a warning printed by a tool or by Claude Code itself): kept for exitInfo.
    console.warn("panel session stdout line is not JSON", {sessionId: proc.sessionId, error: (error as Error).message, line});
    remember(proc, `stdout: ${line}`);
    return;
  }
  if (message.type === "system" && message.subtype === "init") {
    beginTurn(proc);
    proc.started = true;
    proc.startWaiters.splice(0).forEach((waiter) => waiter.resolve());
  }
  if (message.type === "result") {
    proc.turn = turnResult(message);
    setLiveness(proc, "panel_idle");
    if (proc.turn === "done" && proc.backgroundTasks.length === 0) {
      proc.onTurnDone();
    }
  }
  // shortcut: undocumented message; should Claude Code stop sending it, a turn with a command still running counts as done.
  if (message.type === "system" && message.subtype === "background_tasks_changed" && Array.isArray(message.tasks)) {
    proc.backgroundTasks = message.tasks;
  }
  const monitor = message.type === "user" ? monitorIn(message.tool_use_result) : null;
  if (monitor !== null) {
    proc.monitors.add(monitor);
  }
  if (message.type === "control_response") {
    settleWaiter(proc, message, line);
  }
};

export const watchProcess = (proc: PanelProcess): void => {
  createInterface({input: proc.child.stdout}).on("line", (line) => onStdoutLine(proc, line));
  createInterface({input: proc.child.stderr}).on("line", (line) => remember(proc, line));
  // `close` waits for stdout to drain, so the last `result` line is never read after the end.
  proc.child.on("close", (code, signal) => end(proc, `exit ${code ?? signal}`));
  proc.child.on("error", (error) => end(proc, `process error: ${claudeSpawnError(error, proc.folder.path)}`));
  // A write to a process that just died (EPIPE); `close` follows and records the exit.
  proc.child.stdin.on("error", (error) => remember(proc, `stdin: ${error.message}`));
};
