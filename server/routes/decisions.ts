import {Hono} from "hono";
import {z} from "zod";
import {LANGUAGES} from "../../shared/catalog.js";
import type {ContestRequest, DecideRequest, InstallDecisionsRequest, StartMeetingRequest} from "../../shared/decisions.js";
import {AGENT_NAME} from "../claude/agents.js";
import {pathArg} from "../commands/pathArg.js";
import {contestMeetingDecision, decideHuman} from "../decisions/decide.js";
import {installDecisions} from "../decisions/install.js";
import {startMeeting} from "../decisions/meeting.js";
import {parseBody} from "../http.js";
import {settingsSchema} from "../sessions/start-request.js";

/**
 * Decision and meeting classes (docs/spec.md §5): installing them, deciding a human decision,
 * contesting a meeting's, starting a meeting. `panelUrl`: where a moderator's permission bridge files its requests.
 */

const installSchema: z.ZodType<InstallDecisionsRequest> = z.object({folder: z.string().trim().min(1), language: z.enum(LANGUAGES)});
const CARD_ID = /^[A-Z][A-Z0-9]*-\d+$/;
const decideSchema: z.ZodType<DecideRequest> = z.object({id: z.string().regex(CARD_ID), decision: z.string().trim().min(1), note: z.string().trim()});
const contestSchema: z.ZodType<ContestRequest> = z.object({id: z.string().regex(CARD_ID), note: z.string().trim().min(1)});
const meetingSchema: z.ZodType<StartMeetingRequest> = z.object({
  classPath: z.string().min(1),
  title: z.string().trim().min(1),
  agenda: z.string().trim().min(1),
  participants: z.array(z.string().regex(AGENT_NAME)).min(1),
  maxRounds: z.number().int().min(1).max(10),
  session: settingsSchema,
});

export const decisionRoutes = (panelUrl: string): Hono => new Hono()
  .post("/api/decisions/install", async (c) => {
    const request = await parseBody(c, installSchema);
    return c.json(await installDecisions(pathArg(request.folder), request.language));
  })
  .post("/api/decisions/decide", async (c) => c.json(await decideHuman(await parseBody(c, decideSchema))))
  .post("/api/decisions/contest", async (c) => c.json(await contestMeetingDecision(await parseBody(c, contestSchema))))
  .post("/api/meetings", async (c) => c.json(await startMeeting(await parseBody(c, meetingSchema), panelUrl)));
