import type {ContextReport, ContextSource} from "../../shared/context.js";
import {contextUsageSchema} from "./context-schema.js";
import {CONTEXT_REQUEST, sessionProbe, subagentProbe} from "./context-probes.js";
import type {SessionLocation} from "./liveness.js";
import {askPanelSession, panelState} from "./manager.js";

/**
 * Context window breakdowns (`/context`) for the panel's analysis modal: a session's main
 * conversation, or one of its subagents. A session the panel runs answers on its own stdin; the
 * rest are measured by the probes in context-probes.ts. A failed ask is retried once; a request
 * while the same target is being measured shares that measurement instead of starting another.
 */

const ATTEMPTS = 2;

const inFlight = new Map<string, Promise<ContextReport>>();

const isRunningInPanel = (sessionId: string): boolean => {
  const state = panelState(sessionId);
  return state !== null && state.liveness !== "inactive";
};

const askWithRetries = async (target: string, ask: () => Promise<unknown>): Promise<unknown> => {
  let lastError = new Error(`get_context_usage of ${target} was never attempted`);
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      return await ask();
    } catch (error) {
      lastError = error as Error;
      console.warn("context usage ask failed", {target, attempt, of: ATTEMPTS, error: lastError.message});
    }
  }
  throw lastError;
};

const measure = async (target: string, source: ContextSource, ask: () => Promise<unknown>): Promise<ContextReport> => {
  const payload = await askWithRetries(target, ask);
  const usage = contextUsageSchema.safeParse(payload);
  if (!usage.success) {
    throw new Error(`get_context_usage of ${target}: unexpected answer shape (${usage.error.message}): ${JSON.stringify(payload).slice(0, 600)}`);
  }
  return {source, checkedAt: new Date().toISOString(), usage: usage.data};
};

const shared = (target: string, report: () => Promise<ContextReport>): Promise<ContextReport> => {
  const running = inFlight.get(target);
  if (running !== undefined) {
    return running;
  }
  const next = report().finally(() => inFlight.delete(target));
  inFlight.set(target, next);
  return next;
};

/** The session's main conversation: live when the panel runs it, otherwise resumed read-only. */
export const sessionContext = (sessionId: string, location: SessionLocation): Promise<ContextReport> =>
  shared(`session ${sessionId}`, async () => (isRunningInPanel(sessionId)
    ? measure(`session ${sessionId}`, "live", () => askPanelSession(sessionId, CONTEXT_REQUEST))
    : measure(`session ${sessionId}`, "transcript", await sessionProbe(sessionId, location))));

/** One of the session's subagents, always from its transcript. */
export const subagentContext = (sessionId: string, agentId: string, location: SessionLocation): Promise<ContextReport> => {
  const target = `subagent ${agentId} of session ${sessionId}`;
  return shared(target, async () => measure(target, "subagent", await subagentProbe(agentId, location)));
};
