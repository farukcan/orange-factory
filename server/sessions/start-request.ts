import {z} from "zod";
import {claudeConfigDirs} from "../claude/config.js";
import {EFFORTS, MODELS, PERMISSION_MODES, type StartSessionRequest} from "../../shared/sessions.js";
import {fail, requireSessionId} from "../http.js";
import {AGENT_NAME} from "../claude/agents.js";
import {locateSession, sessionLiveness} from "./liveness.js";
import {startSession} from "./manager.js";
import {copyTranscript} from "./transcript.js";

/**
 * A request to start or resume a session, checked before anything is done: the Claude account it
 * runs on (the one picked for a new session; a resumed one's own, or the one it moves to) and, for
 * a move, the transcript to copy there. The copy happens only once every other check has passed.
 */

/** What every panel start takes besides its prompt (meetings start with these too). */
export const settingsSchema = z.object({
  configDir: z.string().nullable(),
  model: z.enum(MODELS),
  agent: z.string().regex(AGENT_NAME).nullable(),
  permissionMode: z.enum(PERMISSION_MODES),
  effort: z.enum(EFFORTS).nullable(),
});

export const startSchema: z.ZodType<StartSessionRequest> = settingsSchema.extend({
  prompt: z.string().min(1),
  resumeId: z.string().nullable(),
}).refine((request) => request.configDir !== null || request.resumeId !== null,
  "a new session needs a configDir (its Claude account); only a resumed one (resumeId) may leave it null");

export type StartPlan = {configDir: string; move: {sessionId: string; from: string} | null};

const knownConfigDir = (configDir: string): string => {
  const known = claudeConfigDirs();
  return known.includes(configDir) ? configDir : fail(400, `unknown Claude config dir ${configDir}; known: ${known.join(", ")}`);
};

export const planStart = async (request: StartSessionRequest): Promise<StartPlan> => {
  if (request.resumeId === null) {
    return {configDir: knownConfigDir(request.configDir ?? fail(400, "a new session needs a configDir")), move: null};
  }
  const resumeId = requireSessionId(request.resumeId);
  const liveness = await sessionLiveness(resumeId);
  // Never two processes on one transcript, whatever the user confirms.
  if (liveness === "terminal_active") {
    fail(409, `session ${resumeId} is open in a terminal; continue it there or close it first`);
  }
  const own = await locateSession(resumeId);
  if (request.configDir === null || request.configDir === own.configDir) {
    return {configDir: own.configDir, move: null};
  }
  if (liveness !== "inactive") {
    fail(409, `session ${resumeId} is running in the panel on ${own.configDir}; stop it before moving it to ${request.configDir}`);
  }
  return {configDir: knownConfigDir(request.configDir), move: {sessionId: resumeId, from: own.transcriptPath}};
};

/** Copies a moved session to its new account, then starts it there; the session id is returned. */
export const startPlanned = async (request: StartSessionRequest, plan: StartPlan, panelUrl: string): Promise<string> => {
  if (plan.move !== null) {
    await copyTranscript(plan.move.sessionId, plan.move.from, plan.configDir);
  }
  return startSession(request, plan.configDir, panelUrl);
};
