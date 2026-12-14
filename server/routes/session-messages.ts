import {Hono} from "hono";
import {z} from "zod";
import {cancelMessage, MessageGoneError, PANEL_TAG} from "../hooks/inbox.mjs";
import {ROOT} from "../config.js";
import {fail, parseBody, requireSessionId} from "../http.js";
import {deliverMessage} from "../sessions/deliver.js";
import {locateSession} from "../sessions/liveness.js";
import {imageResponse} from "./transcript-io.js";

/** Talking to a session (send, or take back a message still queued) and the pictures in its transcript. */

const messageSchema = z.object({
  text: z.string().trim().min(1).refine((text) => !text.includes(`</${PANEL_TAG}>`), `cannot contain </${PANEL_TAG}>`),
});

const MESSAGE_ID = /^\d{15}-[0-9a-f]{8}$/;

export const sessionMessageRoutes = new Hono()
  .post("/api/sessions/:id/messages", async (c) => {
    const {text} = await parseBody(c, messageSchema);
    return c.json(await deliverMessage(requireSessionId(c.req.param("id")), text));
  })
  .post("/api/sessions/:id/queue/:messageId/cancel", (c) => {
    const sessionId = requireSessionId(c.req.param("id"));
    const messageId = c.req.param("messageId");
    if (!MESSAGE_ID.test(messageId)) {
      fail(400, `not a queued message id: ${messageId}`);
    }
    try {
      cancelMessage(ROOT, sessionId, messageId);
    } catch (error) {
      if (error instanceof MessageGoneError) {
        fail(409, error.message);
      }
      throw error;
    }
    return c.json({cancelled: true});
  })
  .get("/api/sessions/:id/images/:offset/:index", async (c) =>
    imageResponse(c, (await locateSession(requireSessionId(c.req.param("id")))).transcriptPath));
