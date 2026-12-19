import {Hono} from "hono";
import {z} from "zod";
import {MESSAGE_SEARCH_MIN} from "../../shared/search.js";
import {listAgents} from "../claude/agents.js";
import {claudeConfigDirs} from "../claude/config.js";
import {ROOT} from "../config.js";
import {hooksStatus, installHooks} from "../hooks/install.js";
import {fail, parseBody, requireSessionId} from "../http.js";
import {accountsUsage} from "../sessions/account-usage.js";
import {locateSession} from "../sessions/liveness.js";
import {stopSession} from "../sessions/manager.js";
import {createPermission, decidePermission, permissionDecision, pendingPermissions} from "../sessions/permissions.js";
import {searchSessions} from "../sessions/search.js";
import {planStart, startPlanned, startSchema} from "../sessions/start-request.js";
import {allSessions} from "../sessions/summary.js";
import {tailSession} from "../transcripts/tail.js";
import {renameSession} from "../transcripts/title.js";
import {tailResponse, windowResponse} from "./transcript-io.js";

/**
 * Claude Code sessions: the accounts they can run on (and those accounts' plan limits), list,
 * search, start/resume, rename, live stream (and a window of it), stop, permission cards and the inbox hooks (messages:
 * session-messages.ts; status line and subagents: session-status.ts). `panelUrl` is where the
 * permission bridge inside a panel session reaches this server.
 */

const decisionSchema = z.discriminatedUnion("behavior", [
  z.object({behavior: z.literal("allow")}),
  z.object({behavior: z.literal("deny"), message: z.string().min(1)}),
  z.object({behavior: z.literal("answer"), answers: z.record(z.string(), z.string().min(1)).refine((answers) => Object.keys(answers).length > 0, "no answers")}),
]);

const renameSchema = z.object({title: z.string().trim().min(1).max(200)});

const requireQuery = (value: string | undefined): string => {
  const query = (value ?? "").trim();
  if (query.length < MESSAGE_SEARCH_MIN || query.length > 200) {
    fail(400, `a session search needs ${MESSAGE_SEARCH_MIN} to 200 characters, got ${query.length}`);
  }
  return query;
};

export const sessionRoutes = (panelUrl: string): Hono => new Hono()
  .get("/api/claude-configs", (c) => c.json(claudeConfigDirs()))
  .get("/api/claude-configs/usage", async (c) => c.json(await accountsUsage()))
  .get("/api/agents", async (c) => c.json(await listAgents(ROOT)))
  .get("/api/sessions", async (c) => c.json(await allSessions()))
  .get("/api/sessions/search", async (c) => c.json(await searchSessions(requireQuery(c.req.query("q")))))
  .post("/api/sessions", async (c) => {
    const request = await parseBody(c, startSchema);
    return c.json({sessionId: await startPlanned(request, await planStart(request), panelUrl)});
  })
  .get("/api/sessions/:id/stream", async (c) => {
    const sessionId = requireSessionId(c.req.param("id"));
    const location = await locateSession(sessionId);
    return tailResponse(c, {sessionId, transcriptPath: location.transcriptPath},
      (send, signal) => tailSession(sessionId, location, send, signal));
  })
  .get("/api/sessions/:id/window", async (c) => {
    const sessionId = requireSessionId(c.req.param("id"));
    return windowResponse(c, async () => (await locateSession(sessionId)).transcriptPath, `/api/sessions/${sessionId}`);
  })
  .post("/api/sessions/:id/stop", (c) => {
    stopSession(requireSessionId(c.req.param("id")));
    return c.json({stopping: true});
  })
  .post("/api/sessions/:id/rename", async (c) => {
    const {title} = await parseBody(c, renameSchema);
    const sessionId = requireSessionId(c.req.param("id"));
    await renameSession((await locateSession(sessionId)).transcriptPath, sessionId, title);
    return c.json({renamed: true});
  })
  .get("/api/permissions", (c) => c.json(pendingPermissions()))
  .post("/api/permissions/:id", async (c) => {
    decidePermission(c.req.param("id"), await parseBody(c, decisionSchema));
    return c.json({decided: true});
  })
  // Called by permission-bridge.ts inside a panel session, not by the browser.
  .post("/api/bridge/permissions", async (c) => {
    const body = await parseBody(c, z.object({sessionId: z.string(), toolName: z.string(), input: z.unknown()}));
    return c.json({id: createPermission(requireSessionId(body.sessionId), body.toolName, body.input).id});
  })
  .get("/api/bridge/permissions/:id", (c) => {
    const decision = permissionDecision(c.req.param("id"));
    return decision === undefined ? fail(404, "unknown permission request") : c.json({decision});
  })
  .get("/api/hooks", async (c) => c.json({status: await hooksStatus()}))
  .post("/api/hooks/install", async (c) => {
    await installHooks();
    return c.json({status: await hooksStatus()});
  });
