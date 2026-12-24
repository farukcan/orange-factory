import {spawn} from "node:child_process";
import {randomUUID} from "node:crypto";
import {once} from "node:events";
import {claudeEnv} from "../claude/config.js";
import type {BackgroundTask, SessionSettings, SessionState, StartSessionRequest, TurnResult} from "../../shared/sessions.js";
import {PERMISSION_BRIDGE} from "../config.js";
import {fail} from "../http.js";
import {panelBackground} from "./background.js";
import type {ControlRequest} from "./control-answer.js";
import {askProcess} from "./panel-control.js";
import {beginTurn, stateOf, watchProcess, type PanelProcess} from "./panel-process.js";
import {notePanelSession} from "./source.js";
import type {SessionFolder} from "../work/worktrees.js";

/**
 * Headless Claude Code sessions started from the panel: `claude -p` with stream-json in and out,
 * kept alive between turns so the panel can send follow-up messages. The transcript is the
 * timeline's source; stdout only tells the panel when a turn starts and ends (panel-process.ts).
 * Each runs on one Claude account (config dir): the one picked for a new session, or the one a
 * resumed session's transcript is in. What the start dialog's permission mode still asks goes to
 * the panel as a card through the MCP bridge. These processes are children of the panel: stopping
 * the panel stops them, and `claude --resume <id>` (on the same account) continues any of them later.
 * Past 100 lines on purpose: only this file touches the table of processes.
 */

const processes = new Map<string, PanelProcess>();

const running = (sessionId: string): PanelProcess | null => {
  const proc = processes.get(sessionId);
  return proc === undefined || proc.endedAt !== null ? null : proc;
};

const argsFor = (sessionId: string, request: StartSessionRequest, panelUrl: string): string[] => [
  "-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose",
  "--model", request.model,
  "--permission-mode", request.permissionMode,
  ...(request.agent === null ? [] : ["--agent", request.agent]),
  ...(request.effort === null ? [] : ["--effort", request.effort]),
  "--permission-prompt-tool", "mcp__panel__approve",
  "--mcp-config", JSON.stringify({mcpServers: {panel: {command: process.execPath, args: [PERMISSION_BRIDGE],
    env: {PANEL_URL: panelUrl, PANEL_SESSION_ID: sessionId}}}}),
  ...(request.resumeId === null ? ["--session-id", sessionId] : ["--resume", request.resumeId]),
];

export const sendMessage = (sessionId: string, text: string): void => {
  const proc = running(sessionId);
  if (proc === null) {
    throw new Error(`session ${sessionId} is not running in the panel; resume it first`);
  }
  proc.child.stdin.write(`${JSON.stringify({type: "user", message: {role: "user", content: text}})}\n`);
  beginTurn(proc);
};

/**
 * Where a session runs: `configDir` is its account (the request's for a new session, the
 * transcript's for a resumed one), `folder` its working folder, `args` what that folder adds to
 * the command line (work/session-args.ts). `onTurnDone`: what follows a turn that ended well.
 */
export type SessionPlace = {configDir: string; folder: SessionFolder; args: string[]; onTurnDone: (sessionId: string) => void};

/** `panelUrl`: where the permission bridge files its requests. */
export const startSession = (request: StartSessionRequest, {configDir, folder, args, onTurnDone}: SessionPlace, panelUrl: string): string => {
  const sessionId = request.resumeId ?? randomUUID();
  if (running(sessionId) !== null) {
    throw new Error(`session ${sessionId} is already running in the panel; send it a message instead`);
  }
  // Two agents in one worktree would edit the same files; an idle one can be sent a message at any moment.
  const other = folder.worktree === null ? undefined
    : [...processes.values()].find((proc) => proc.endedAt === null && proc.folder.path === folder.path);
  if (other !== undefined) {
    fail(409, `session ${other.sessionId} is open in ${folder.path}; stop it first, a worktree runs one session at a time`);
  }
  // Noted before the spawn: a failed write must not leave an unlisted process behind.
  notePanelSession(sessionId);
  const child = spawn("claude", [...args, ...argsFor(sessionId, request, panelUrl)], {
    cwd: folder.path,
    env: claudeEnv(configDir, {...process.env, MCP_TOOL_TIMEOUT: "86400000"}),
  });
  const {model, agent, permissionMode, effort} = request;
  const proc: PanelProcess = {sessionId, configDir, settings: {configDir, model, agent, permissionMode, effort}, folder, child, liveness: "panel_running", endedAt: null,
    exitInfo: null, stderrTail: [], waiters: new Map(), turn: null, stopping: false, started: false, startWaiters: [],
    backgroundTasks: [], monitors: new Set(), onTurnDone: () => onTurnDone(sessionId)};
  processes.set(sessionId, proc);
  watchProcess(proc);
  sendMessage(sessionId, request.prompt);
  return sessionId;
};

/** A control request to a session running in the panel, answered by its own process. */
export const askPanelSession = (sessionId: string, request: ControlRequest): Promise<unknown> => {
  const proc = running(sessionId);
  if (proc === null) {
    return fail(409, `session ${sessionId} is not running in the panel`);
  }
  return askProcess(proc, request);
};

export const stopSession = (sessionId: string): void => {
  const proc = running(sessionId);
  if (proc === null) {
    return fail(409, `session ${sessionId} is not running in the panel`);
  }
  proc.stopping = true;
  proc.child.kill("SIGTERM");
};

const CLOSE_TIMEOUT_MS = 15_000;

/**
 * Stops the folder's waiting sessions other than `keep`, and waits until they are gone: a worktree runs one at a
 * time. Refused, before any is stopped, while one works or left something running that would die with it.
 */
export const closeOthers = async (folder: string, keep: string | null): Promise<void> => {
  const others = [...processes.values()].filter((proc) => proc.endedAt === null && proc.folder.path === folder && proc.sessionId !== keep);
  const busy = others.find((proc) => proc.liveness === "panel_running" || proc.backgroundTasks.length > 0);
  if (busy !== undefined) {
    fail(409, `session ${busy.sessionId} in ${folder} ${busy.liveness === "panel_running" ? "is working" : `still runs ${busy.backgroundTasks.length} background task(s)`}; wait for it or stop it first`);
  }
  await Promise.all(others.map(async (proc) => {
    const closed = once(proc.child, "close", {signal: AbortSignal.timeout(CLOSE_TIMEOUT_MS)});
    stopSession(proc.sessionId);
    await closed.catch((error: Error) => fail(409, `session ${proc.sessionId} in ${folder} did not close in ${CLOSE_TIMEOUT_MS} ms: ${error.message}`));
  }));
};

const START_TIMEOUT_MS = 120_000;

/** Settles once a session just started runs its first turn; rejects with why it did not (an unknown agent, no sandbox). */
export const sessionStarted = (sessionId: string): Promise<void> => new Promise((resolve, reject) => {
  const proc = processes.get(sessionId);
  if (proc === undefined || proc.started || proc.endedAt !== null) {
    return proc?.started === true ? resolve() : reject(new Error(`session ${sessionId} is not running: ${proc?.exitInfo ?? "the panel never started it"}`));
  }
  const timer = setTimeout(() => {
    // Left running, it would hold the worktree against the next try.
    proc.child.kill("SIGTERM");
    reject(new Error(`session ${sessionId} did not start in ${START_TIMEOUT_MS} ms`));
  }, START_TIMEOUT_MS);
  proc.startWaiters.push({
    resolve: () => { clearTimeout(timer); resolve(); },
    reject: (error) => { clearTimeout(timer); reject(error); },
  });
});

/** The panel's view of one of its sessions, or null when the panel never started it. */
export const panelState = (sessionId: string): SessionState | null => {
  const proc = processes.get(sessionId);
  return proc === undefined ? null : stateOf(proc);
};

/** The shells and Monitors a session running in the panel left in the background; null when it is not running here. */
export const panelTasks = (sessionId: string): BackgroundTask[] | null => {
  const proc = running(sessionId);
  return proc === null ? null : panelBackground(proc.backgroundTasks, proc.monitors);
};

/** The folder the panel started a session in, or null when the panel never started it. */
export const panelFolder = (sessionId: string): SessionFolder | null => processes.get(sessionId)?.folder ?? null;

/** How a panel session's last turn ended; "running" while one runs, null when this panel never started it. */
export const panelTurn = (sessionId: string): TurnResult | "running" | null => {
  const proc = processes.get(sessionId);
  return proc === undefined ? null : proc.turn ?? "running";
};

/** What the panel started a session with (its account, model, agent, permission mode, effort); null when it never did. */
export const panelSettings = (sessionId: string): SessionSettings | null => processes.get(sessionId)?.settings ?? null;

/** When the panel's process for a session ended; null while it runs or when the panel never started it. */
export const panelEndedAt = (sessionId: string): number | null => processes.get(sessionId)?.endedAt ?? null;

/** Whether a session of the panel works in `folder` right now (an idle one does not count). */
export const panelRunsIn = (folder: string): boolean =>
  [...processes.values()].some((proc) => proc.endedAt === null && proc.folder.path === folder && proc.liveness === "panel_running");

export const livePanelSessions = (): SessionState[] =>
  [...processes.values()].filter((proc) => proc.endedAt === null).map(stateOf);
