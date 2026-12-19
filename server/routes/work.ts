import {Hono, type Context} from "hono";
import {z} from "zod";
import {PLACES, type StartWorkRequest} from "../../shared/work.js";
import {fail, parseBody} from "../http.js";
import {settingsSchema} from "../sessions/start-request.js";
import {systemOpen} from "../system-open.js";
import {workInfo} from "../work/info.js";
import {CARD_ID} from "../work/paths.js";
import {reviewWork, startWork} from "../work/start.js";

/** Work on a card (SPEC-003): its worktree, starting a session from it, and handing it to review. */

const startSchema: z.ZodType<StartWorkRequest> = z.object({
  place: z.enum(PLACES), moveCard: z.boolean(), prompt: z.string().trim().min(1), session: settingsSchema,
});

/** The id names a folder and a branch, so nothing but a card id passes. */
const cardIdOf = (c: Context): string => {
  const cardId = c.req.param("cardId") ?? "";
  return CARD_ID.test(cardId) ? cardId : fail(400, `not a card id: ${cardId}`);
};

export const workRoutes = (panelUrl: string): Hono => new Hono()
  .get("/api/work/:cardId", async (c) => c.json(await workInfo(cardIdOf(c))))
  .post("/api/work/:cardId/start", async (c) => c.json(await startWork(cardIdOf(c), await parseBody(c, startSchema), panelUrl)))
  .post("/api/work/:cardId/review", async (c) => c.json(await reviewWork(cardIdOf(c))))
  .post("/api/work/:cardId/open", async (c) => {
    const {path, open} = await workInfo(cardIdOf(c));
    if (!open) {
      fail(404, `${path} does not exist`);
    }
    systemOpen(path);
    return c.json({opened: path});
  });
