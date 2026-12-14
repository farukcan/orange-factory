import {spawn} from "node:child_process";
import {randomUUID} from "node:crypto";
import {claudeEnv} from "../claude/config.js";
import type {SessionState, StartSessionRequest} from "../../shared/sessions.js";
import {PERMISSION_BRIDGE, ROOT} from "../config.js";
import {fail} from "../http.js";
import type {ControlRequest} from "./control-answer.js";
import {askProcess} from "./panel-control.js";
import {setLiveness, stateOf, watchProcess, type PanelProcess} from "./panel-process.js";
import {notePanelSession} from "./source.js";

/**
 * Headless Claude Code sessions started from the panel: `claude -p` with stream-json in and out,
 * kept alive between turns so the panel can send follow-up messages. The transcript is the
 * timeline's source; stdout only tells the panel when a turn starts and ends (panel-process.ts).
 * Each runs on one Claude account (config dir): the one picked for a new session, or the one a
 * resumed session's transcript is in. What the start dialog's permission mode still asks goes to
 * the panel as a card through the MCP bridge. These processes are children of the panel: stopping
 * the panel stops them, and `claude --resume <id>` (on the same account) continues any of them later.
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
  setLiveness(proc, "panel_running");
};

/**
 * `configDir`: the account to run on — the request's for a new session, the transcript's for a
 * resumed one. `panelUrl`: where the permission bridge files its requests.
 */
export const startSession = (request: StartSessionRequest, configDir: string, panelUrl: string): string => {
  const sessionId = request.resumeId ?? randomUUID();
  if (running(sessionId) !== null) {
    throw new Error(`session ${sessionId} is already running in the panel; send it a message instead`);
  }
  // Noted before the spawn: a failed write must not leave an unlisted process behind.
  notePanelSession(sessionId);
  const child = spawn("claude", argsFor(sessionId, request, panelUrl), {
    cwd: ROOT,
    env: claudeEnv(configDir, {...process.env, MCP_TOOL_TIMEOUT: "86400000"}),
  });
  const proc: PanelProcess = {sessionId, configDir, child, liveness: "panel_running", endedAt: null,
    exitInfo: null, stderrTail: [], waiters: new Map()};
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
  proc.child.kill("SIGTERM");
};

/** The panel's view of one of its sessions, or null when the panel never started it. */
export const panelState = (sessionId: string): SessionState | null => {
  const proc = processes.get(sessionId);
  return proc === undefined ? null : stateOf(proc);
};

/** When the panel's process for a session ended; null while it runs or when the panel never started it. */
export const panelEndedAt = (sessionId: string): number | null => processes.get(sessionId)?.endedAt ?? null;

export const livePanelSessions = (): SessionState[] =>
  [...processes.values()].filter((proc) => proc.endedAt === null).map(stateOf);
