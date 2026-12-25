import {Hono, type Context} from "hono";
import {z} from "zod";
import {PLACES, type SendBackRequest, type StartWorkRequest} from "../../shared/work.js";
import {fail, parseBody, requireSessionId} from "../http.js";
import {settingsSchema} from "../sessions/start-request.js";
import {systemOpen} from "../system-open.js";
import {closeInfo} from "../work/close-info.js";
import {discardWork} from "../work/discard.js";
import {workInfo} from "../work/info.js";
import {mergeWork} from "../work/merge.js";
import {CARD_ID} from "../work/paths.js";
import {workPatch, workReview, type PatchQuery} from "../work/review.js";
import {sendBack} from "../work/send-back.js";
import {startDefault} from "../work/start-default.js";
import {reviewWork, startWork} from "../work/start.js";

/** Work on a card (SPEC-003): its worktree, starting a session from it, handing it to review, its diff, sending it back, merging and discarding it. */

const startSchema: z.ZodType<StartWorkRequest> = z.object({
  place: z.enum(PLACES), move: z.union([z.literal("start"), z.object({to: z.string()})]).nullable(), prompt: z.string().trim().min(1), session: settingsSchema,
});

const startDefaultSchema = z.object({account: z.string().min(1).nullable(), caller: z.string().transform(requireSessionId).nullable()});

const sendBackSchema: z.ZodType<SendBackRequest> = z.object({
  target: z.string().transform(requireSessionId).nullable(), message: z.string().trim().min(1), session: settingsSchema,
});

const mergeSchema = z.object({message: z.string().trim().min(1)});

const TREE = /^[0-9a-f]{40,64}$/;

const patchQuery = (c: Context): PatchQuery => {
  const {from = "", tree = "", path = ""} = c.req.query();
  return TREE.test(from) && TREE.test(tree) && path !== "" ? {from, tree, path}
    : fail(400, "a patch needs from and tree (full ids from the review's list) and a path");
};

/** The id names a folder and a branch, so nothing but a card id passes. */
const cardIdOf = (c: Context): string => {
  const cardId = c.req.param("cardId") ?? "";
  return CARD_ID.test(cardId) ? cardId : fail(400, `not a card id: ${cardId}`);
};

export const workRoutes = (panelUrl: string): Hono => new Hono()
  .get("/api/work/:cardId", async (c) => c.json(await workInfo(cardIdOf(c))))
  .post("/api/work/:cardId/start", async (c) => c.json(await startWork(cardIdOf(c), await parseBody(c, startSchema), null, panelUrl)))
  // `orange-factory work start`: the panel picks what the dialog would.
  .post("/api/work/:cardId/start-default", async (c) => {
    const {account, caller} = await parseBody(c, startDefaultSchema);
    return c.json(await startDefault(cardIdOf(c), account, caller, panelUrl));
  })
  .post("/api/work/:cardId/review", async (c) => c.json(await reviewWork(cardIdOf(c))))
  .get("/api/work/:cardId/changes", async (c) => c.json(await workReview(cardIdOf(c))))
  .get("/api/work/:cardId/patch", async (c) => c.json(await workPatch(cardIdOf(c), patchQuery(c))))
  .post("/api/work/:cardId/send-back", async (c) => c.json(await sendBack(cardIdOf(c), await parseBody(c, sendBackSchema), panelUrl)))
  .get("/api/work/:cardId/close", async (c) => c.json(await closeInfo(cardIdOf(c))))
  .post("/api/work/:cardId/merge", async (c) => c.json(await mergeWork(cardIdOf(c), (await parseBody(c, mergeSchema)).message)))
  .post("/api/work/:cardId/discard", async (c) => c.json(await discardWork(cardIdOf(c))))
  .post("/api/work/:cardId/open", async (c) => {
    const {path, open} = await workInfo(cardIdOf(c));
    if (!open) {
      fail(404, `${path} does not exist`);
    }
    systemOpen(path);
    return c.json({opened: path});
  });
