import {statOrNull} from "../fs-utils.js";
import {fail} from "../http.js";
import type {ControlRequest} from "./control-answer.js";
import {probeControl} from "./control-probe.js";
import {lastSessionReply, lastSubagentReply} from "./last-reply.js";
import type {SessionLocation} from "./liveness.js";
import {META_SUFFIX, readMeta} from "./subagent-summary.js";
import {requireSubagent} from "./subagents.js";
import {withSubagentAsSession} from "./subagent-copy.js";

/**
 * Context breakdowns the panel cannot ask a running process for, measured by a short-lived
 * `claude` on the session's account that resumes a transcript read-only: with the last reply's
 * model, so the window is that model's, and with hooks off, so the user's SessionStart hooks do
 * not fire on every look. Each probe is refused before any process starts when there is nothing
 * to measure, and returned as the ask to run (and retry).
 */

// 'full' counts each category with the token-count API (about a second); 'summary' only estimates.
export const CONTEXT_REQUEST: ControlRequest = {subtype: "get_context_usage", detail: "full"};
const NO_HOOKS = JSON.stringify({disableAllHooks: true});

type Ask = () => Promise<unknown>;

// Before its first reply a transcript has no model of its own; the CLI's default is what a resume runs.
const modelArgs = (model: string | null): string[] => (model === null ? [] : ["--model", model]);

/** The session's own folder, where its resumed copy must start; a worktree that is gone has none. */
const cwdOf = ({folder}: SessionLocation): string => (folder.worktree?.present === false
  ? fail(409, `the session's worktree ${folder.path} is gone: its context cannot be measured`) : folder.path);

/** A session the panel does not run: its own transcript, resumed by id. */
export const sessionProbe = async (sessionId: string, location: SessionLocation): Promise<Ask> => {
  const cwd = cwdOf(location);
  if (await statOrNull(location.transcriptPath) === null) {
    fail(409, `session ${sessionId} has no transcript yet (${location.transcriptPath}): nothing to measure`);
  }
  const reply = await lastSessionReply(location.transcriptPath);
  const args = ["--resume", sessionId, "--settings", NO_HOOKS, ...modelArgs(reply?.message.model ?? null)];
  return () => probeControl(location.configDir, cwd, args, CONTEXT_REQUEST);
};

/**
 * A subagent, whether its session runs in the panel or not (a running process answers only for its
 * main conversation): its transcript copied as a session, run as its own agent type (`--agent`),
 * so the system prompt and tools are that agent's. The total comes from its last reply's usage.
 */
export const subagentProbe = async (agentId: string, location: SessionLocation): Promise<Ask> => {
  const cwd = cwdOf(location);
  const file = await requireSubagent(location.transcriptPath, agentId);
  if (await statOrNull(file) === null) {
    fail(409, `subagent ${agentId} has no transcript yet (${file}): nothing to measure`);
  }
  const meta = await readMeta(file.replace(/\.jsonl$/, META_SUFFIX));
  const reply = await lastSubagentReply(file);
  const args = ["--settings", NO_HOOKS, "--agent", meta.agentType, ...modelArgs(reply?.message.model ?? null)];
  return () => withSubagentAsSession(file, location.configDir, cwd,
    (copyId) => probeControl(location.configDir, cwd, ["--resume", copyId, ...args], CONTEXT_REQUEST));
};
