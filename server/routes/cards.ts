import {Hono} from "hono";
import {z} from "zod";
import type {NewCardRequest, RenameCardRequest} from "../../shared/cards.js";
import {loadCardIndex} from "../cards/load.js";
import {createCard, renameCard} from "../cards/write.js";
import {parseBody} from "../http.js";

/** Card classes and cards: the whole index (the panel derives views from it), new cards, slug renames. */

const newSchema: z.ZodType<NewCardRequest> = z.object({classPath: z.string().min(1), title: z.string().trim().min(1)});

const renameSchema: z.ZodType<RenameCardRequest> = z.object({path: z.string().min(1), baseVersion: z.string().min(1)});

export const cardRoutes = new Hono()
  .get("/api/cards", async (c) => c.json(await loadCardIndex()))
  .post("/api/cards/new", async (c) => c.json(await createCard(await parseBody(c, newSchema))))
  .post("/api/cards/rename", async (c) => {
    const outcome = await renameCard(await parseBody(c, renameSchema));
    return "conflict" in outcome ? c.json(outcome.conflict, 409) : c.json(outcome.renamed);
  });
