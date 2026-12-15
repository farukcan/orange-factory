import {Hono} from "hono";
import {requireSessionId} from "../http.js";
import {sessionContext, subagentContext} from "../sessions/context-usage.js";
import {locateSession} from "../sessions/liveness.js";
import {sessionStatus} from "../sessions/status.js";
import {requireSubagent} from "../sessions/subagents.js";
import {tailSubagent} from "../transcripts/tail.js";
import {imageResponse, tailResponse, windowResponse} from "./transcript-io.js";

/**
 * A session's status line (folder, branch, model, context, mode, subagents), the context window
 * breakdown of the session or of one of its subagents, and its subagents' timelines (live, or a window).
 */

export const sessionStatusRoutes = new Hono()
  .get("/api/sessions/:id/status", async (c) => {
    const sessionId = requireSessionId(c.req.param("id"));
    return c.json(await sessionStatus(sessionId, await locateSession(sessionId)));
  })
  .get("/api/sessions/:id/context", async (c) => {
    const sessionId = requireSessionId(c.req.param("id"));
    return c.json(await sessionContext(sessionId, await locateSession(sessionId)));
  })
  .get("/api/sessions/:id/subagents/:agentId/context", async (c) => {
    const sessionId = requireSessionId(c.req.param("id"));
    return c.json(await subagentContext(sessionId, c.req.param("agentId"), await locateSession(sessionId)));
  })
  .get("/api/sessions/:id/subagents/:agentId/stream", async (c) => {
    const sessionId = requireSessionId(c.req.param("id"));
    const agentId = c.req.param("agentId");
    const file = await requireSubagent((await locateSession(sessionId)).transcriptPath, agentId);
    return tailResponse(c, {sessionId, agentId, transcriptPath: file},
      (send, signal) => tailSubagent(file, `/api/sessions/${sessionId}/subagents/${agentId}`, send, signal));
  })
  .get("/api/sessions/:id/subagents/:agentId/window", async (c) => {
    const sessionId = requireSessionId(c.req.param("id"));
    const agentId = c.req.param("agentId");
    return windowResponse(c, async () => requireSubagent((await locateSession(sessionId)).transcriptPath, agentId),
      `/api/sessions/${sessionId}/subagents/${agentId}`);
  })
  .get("/api/sessions/:id/subagents/:agentId/images/:offset/:index", async (c) => {
    const sessionId = requireSessionId(c.req.param("id"));
    return imageResponse(c, await requireSubagent((await locateSession(sessionId)).transcriptPath, c.req.param("agentId")));
  });
