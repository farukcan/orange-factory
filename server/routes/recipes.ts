import {Hono} from "hono";
import {streamSSE} from "hono/streaming";
import {z} from "zod";
import type {RecipeRequest} from "../../shared/recipes.js";
import {ROOT} from "../config.js";
import {parseBody} from "../http.js";
import {readRecipes, runRecipe} from "../just.js";
import {stopRun, streamRuns} from "../recipe-runs.js";

/** The Commands page: the justfile's recipes, starting and stopping one, and the live output of all runs. */

const recipeSchema: z.ZodType<RecipeRequest> = z.object({name: z.string().min(1).max(500)});

export const recipeRoutes = new Hono()
  .get("/api/recipes", async (c) => c.json(await readRecipes(ROOT)))
  // One stream for all runs: a browser allows few connections per server.
  .get("/api/recipes/runs", (c) => streamSSE(c, async (stream) => {
    const aborted = new AbortController();
    stream.onAbort(() => aborted.abort());
    await streamRuns((message) => stream.writeSSE({data: JSON.stringify(message)}), aborted.signal);
  }))
  .post("/api/recipes/run", async (c) => {
    await runRecipe(ROOT, (await parseBody(c, recipeSchema)).name);
    return c.json({ok: true});
  })
  .post("/api/recipes/stop", async (c) => {
    stopRun((await parseBody(c, recipeSchema)).name);
    return c.json({ok: true});
  });
