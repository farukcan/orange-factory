import {Hono} from "hono";
import {streamSSE} from "hono/streaming";
import {z} from "zod";
import type {RecipeRequest, RecipeRunRequest} from "../../shared/recipes.js";
import {ROOT} from "../config.js";
import {parseBody} from "../http.js";
import {readRecipes, runRecipe} from "../just.js";
import {clearRun, stopRun, streamRuns} from "../recipe-runs.js";

/** The Commands page: the justfile's recipes, starting, stopping and clearing one, and the live output of all runs. */

const name = z.string().min(1).max(500);
const recipeSchema: z.ZodType<RecipeRequest> = z.object({name});
// The system takes no NUL in an argument, and a limited length.
const value = z.string().max(100_000).refine((text) => !text.includes("\0"), "has a NUL character");
const question = z.object({
  recipe: z.string(),
  question: z.discriminatedUnion("kind", [
    z.object({kind: z.literal("none")}), z.object({kind: z.literal("text"), text: z.string()}), z.object({kind: z.literal("computed")})]),
});
const runSchema: z.ZodType<RecipeRunRequest> = z.object({name, values: z.record(z.string(), value), confirmed: z.array(question)});

export const recipeRoutes = new Hono()
  .get("/api/recipes", async (c) => c.json(await readRecipes(ROOT)))
  // One stream for all runs: a browser allows few connections per server.
  .get("/api/recipes/runs", (c) => streamSSE(c, async (stream) => {
    const aborted = new AbortController();
    stream.onAbort(() => aborted.abort());
    await streamRuns((message) => stream.writeSSE({data: JSON.stringify(message)}), aborted.signal);
  }))
  .post("/api/recipes/run", async (c) => {
    await runRecipe(ROOT, await parseBody(c, runSchema));
    return c.json({ok: true});
  })
  .post("/api/recipes/stop", async (c) => {
    stopRun((await parseBody(c, recipeSchema)).name);
    return c.json({ok: true});
  })
  .post("/api/recipes/clear", async (c) => {
    clearRun((await parseBody(c, recipeSchema)).name);
    return c.json({ok: true});
  });
