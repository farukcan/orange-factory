import os from "node:os";
import {z} from "zod";
import type {SessionStatus} from "../../shared/sessions.js";
import {statOrNull} from "../fs-utils.js";
import {findLastLine} from "../transcripts/read.js";
import {terminalBackground} from "./background.js";
import {contextTokens, lastSessionReply, parseOrThrow} from "./last-reply.js";
import type {SessionLocation} from "./liveness.js";
import {panelState, panelTasks} from "./manager.js";
import {listSubagents} from "./subagents.js";

/**
 * What a session's status line shows, read from the end of its transcript: the working folder,
 * branch, model and context size of its last reply, its permission mode, its subagents, and
 * the shells and Monitors it runs in the background.
 */

// Interactive sessions write a "permission-mode" line on each change; print (-p) sessions only carry
// the field on their user lines. Only a top-level field counts, not one nested in a tool's input.
const modeSchema = z.object({permissionMode: z.string()});
const MODE_FIELD = '"permissionMode":"';
const carriesMode = (line: string): boolean => line.includes(MODE_FIELD) && modeSchema.safeParse(JSON.parse(line)).success;

const tildePath = (dir: string): string => (dir.startsWith(os.homedir()) ? `~${dir.slice(os.homedir().length)}` : dir);

export const sessionStatus = async (sessionId: string, location: SessionLocation): Promise<SessionStatus> => {
  const file = location.transcriptPath;
  // A panel session that has not written its transcript yet has nothing to show.
  if (await statOrNull(file) === null) {
    return {cwd: null, gitBranch: null, model: null, contextTokens: null, permissionMode: null, subagents: [], background: []};
  }
  const [reply, modeLine, subagents, background] = await Promise.all([
    lastSessionReply(file),
    findLastLine(file, carriesMode),
    listSubagents(file, panelState(sessionId)?.liveness === "inactive"),
    panelTasks(sessionId) ?? terminalBackground(file, location.configDir, sessionId),
  ]);
  return {
    cwd: reply?.cwd === undefined ? null : tildePath(reply.cwd),
    gitBranch: reply?.gitBranch ?? null,
    model: reply?.message.model ?? null,
    contextTokens: reply === null ? null : contextTokens(reply),
    permissionMode: modeLine === null ? null : parseOrThrow(modeSchema, modeLine, file).permissionMode,
    subagents,
    background,
  };
};
