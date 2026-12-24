import {z} from "zod";
import {claudeConfigDirs} from "../claude/config.js";
import {EFFORTS, MODELS, PERMISSION_MODES, type StartSessionRequest} from "../../shared/sessions.js";
import {fail, requireSessionId} from "../http.js";
import {AGENT_NAME, listAgents} from "../claude/agents.js";
import {ROOT} from "../config.js";
import {reviewWhenOver} from "../work/auto-review.js";
import {startNext} from "../work/auto-start.js";
import {worktreeArgs} from "../work/session-args.js";
import {MAIN_FOLDER, type SessionFolder} from "../work/worktrees.js";
import {locateSession, sessionLiveness} from "./liveness.js";
import {startSession} from "./manager.js";
import {copyTranscript} from "./transcript.js";

/**
 * A request to start or resume a session, checked before anything is done: the Claude account it
 * runs on (the one picked for a new session; a resumed one's own, or the one it moves to), the
 * folder it runs in and, for a move, the transcript to copy there. The copy happens only once every other check has passed.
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

/**
 * `cardId`: the card the session works on, moved to review when its turn ends; null for none.
 * shortcut: one started from a card in the main folder loses it when resumed (nothing records it); "İncelemeye al" stays.
 */
export type StartPlan = {configDir: string; folder: SessionFolder; cardId: string | null; move: {sessionId: string; from: string} | null};

/** The panel only runs sessions in the project and in the worktrees it opened (SPEC-003). */
const requireWritable = ({path, worktree}: SessionFolder): void => {
  if (worktree !== null && worktree.cardId === null) {
    fail(409, `the session ran in ${path}, a worktree the panel did not open: it is read-only here, resume it in a terminal`);
  }
  if (worktree !== null && !worktree.present) {
    fail(409, `the session's worktree ${path} is gone: it is read-only now`);
  }
};

const knownConfigDir = (configDir: string): string => {
  const known = claudeConfigDirs();
  return known.includes(configDir) ? configDir : fail(400, `unknown Claude config dir ${configDir}; known: ${known.join(", ")}`);
};

const hasAgent = async (folder: string, agent: string): Promise<boolean> => (await listAgents(folder)).some(({name}) => name === agent);

/** Claude Code runs without the agent, and says nothing, when its file is missing: one not committed yet is not in a worktree. */
export const requireAgent = async (agent: string | null, {path, worktree}: SessionFolder): Promise<void> => {
  if (agent !== null && worktree !== null && !(await hasAgent(path, agent)) && await hasAgent(ROOT, agent)) {
    fail(409, `the agent ${agent} is not in ${path}: commit its file in .claude/agents/ there, or start in the main folder`);
  }
};

export const planStart = async (request: StartSessionRequest): Promise<StartPlan> => {
  if (request.resumeId === null) {
    return {configDir: knownConfigDir(request.configDir ?? fail(400, "a new session needs a configDir")), folder: MAIN_FOLDER, cardId: null, move: null};
  }
  const resumeId = requireSessionId(request.resumeId);
  const liveness = await sessionLiveness(resumeId);
  // Never two processes on one transcript, whatever the user confirms.
  if (liveness === "terminal_active") {
    fail(409, `session ${resumeId} is open in a terminal; continue it there or close it first`);
  }
  const own = await locateSession(resumeId);
  requireWritable(own.folder);
  const cardId = own.folder.worktree?.cardId ?? null;
  if (request.configDir === null || request.configDir === own.configDir) {
    return {configDir: own.configDir, folder: own.folder, cardId, move: null};
  }
  if (liveness !== "inactive") {
    return fail(409, `session ${resumeId} is running in the panel on ${own.configDir}; stop it before moving it to ${request.configDir}`);
  }
  return {configDir: knownConfigDir(request.configDir), folder: own.folder, cardId, move: {sessionId: resumeId, from: own.transcriptPath}};
};

/** Copies a moved session to its new account, then starts it there; the session id is returned. */
export const startPlanned = async (request: StartSessionRequest, plan: StartPlan, panelUrl: string): Promise<string> => {
  await requireAgent(request.agent, plan.folder);
  if (plan.move !== null) {
    await copyTranscript(plan.move.sessionId, plan.move.from, plan.configDir, plan.folder.path);
  }
  const args = plan.folder.worktree === null ? [] : await worktreeArgs(plan.folder.worktree);
  const {configDir, folder, cardId} = plan;
  return startSession(request, {configDir, folder, args, onTurnDone: (sessionId) => {
    if (cardId !== null) {
      // Neither rejects: nobody waits for them, each says what went wrong itself.
      void reviewWhenOver(sessionId, cardId).then(() => startNext(sessionId, cardId, panelUrl));
    }
  }}, panelUrl);
};
