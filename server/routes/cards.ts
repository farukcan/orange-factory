import {Hono} from "hono";
import {z} from "zod";
import type {NewCardRequest, RenameCardRequest} from "../../shared/cards.js";
import type {Flow, SaveFlowRequest} from "../../shared/flow.js";
import {saveFlow} from "../cards/flow.js";
import {loadCardIndex} from "../cards/load.js";
import {createCard, renameCard} from "../cards/write.js";
import {parseBody} from "../http.js";

/** Card classes and cards: the whole index (the panel derives views from it), new cards, slug renames, a class's flow. */

const newSchema: z.ZodType<NewCardRequest> = z.object({
  classPath: z.string().min(1), title: z.string().trim().min(1), fields: z.record(z.string(), z.unknown()), body: z.string(),
});

const renameSchema: z.ZodType<RenameCardRequest> = z.object({path: z.string().min(1), baseVersion: z.string().min(1)});

const moves = z.record(z.string(), z.string()).nullable();

// A default outside the enum would compile (ajv is not strict) and every new card would fail its own schema.
const flowSchema: z.ZodType<Flow> = z.object({
  field: z.string().min(1),
  stages: z.array(z.string().min(1)).min(1).refine((stages) => new Set(stages).size === stages.length, "a stage appears twice"),
  initial: z.string().nullable(),
  work: z.object({
    field: z.string().min(1), start: moves, review: moves, send_back: moves, merge: moves, discard: moves, by_agent: moves,
    agents: moves, auto: z.array(z.string()).nullable(),
  }),
}).refine((flow) => flow.initial === null || flow.stages.includes(flow.initial), "initial must be one of the stages");

const flowRequestSchema: z.ZodType<SaveFlowRequest> = z.object({classPath: z.string().min(1), base: flowSchema, flow: flowSchema});

export const cardRoutes = new Hono()
  .get("/api/cards", async (c) => c.json(await loadCardIndex()))
  .post("/api/cards/new", async (c) => c.json(await createCard(await parseBody(c, newSchema))))
  .post("/api/cards/rename", async (c) => {
    const outcome = await renameCard(await parseBody(c, renameSchema));
    return "conflict" in outcome ? c.json(outcome.conflict, 409) : c.json(outcome.renamed);
  })
  .post("/api/cards/flow", async (c) => {
    await saveFlow(await parseBody(c, flowRequestSchema));
    return c.json({ok: true});
  });
