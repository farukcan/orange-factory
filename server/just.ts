import {execFile} from "node:child_process";
import {readdir} from "node:fs/promises";
import path from "node:path";
import {promisify} from "node:util";
import {z} from "zod";
import type {Recipe, RecipeList} from "../shared/recipes.js";

/** The project's justfile, read by `just` itself: its JSON dump runs nothing in the file (SPEC-006). */

const run = promisify(execFile);
const TIMEOUT_MS = 15_000;
const MAX_BYTES = 4 * 1024 * 1024;

// Only what the panel uses: other fields differ between `just` versions.
const dumpSchema = z.object({
  recipes: z.record(z.string(), z.object({
    name: z.string(),
    doc: z.string().nullable(),
    private: z.boolean(),
    // "private", {"group": "dev"}, {"confirm": null}, …
    attributes: z.array(z.union([z.string(), z.record(z.string(), z.unknown())])),
    parameters: z.array(z.object({name: z.string(), kind: z.enum(["singular", "plus", "star"])})),
  })),
});

/** The recipes of a dump without the private ones; a module's recipes are in its own part of the dump and stay out. */
export const parseDump = (json: string): Recipe[] =>
  Object.values(dumpSchema.parse(JSON.parse(json)).recipes)
    .filter((recipe) => !recipe.private)
    .map(({name, doc, attributes, parameters}) => ({
      name, doc, parameters,
      groups: attributes.flatMap((attribute) => (typeof attribute === "object" && typeof attribute.group === "string" ? [attribute.group] : [])),
    }));

export const readRecipes = async (root: string): Promise<RecipeList> => {
  // The names `just` looks for, in any case. Looked up here because `just` would go on to the parent folders.
  const files = (await readdir(root)).filter((name) => /^\.?justfile$/i.test(name));
  if (files.length === 0) {
    return {state: "no_justfile"};
  }
  if (files.length > 1) {
    return {state: "broken", error: `error: multiple candidate justfiles found: ${files.join(", ")}`}; // `just` refuses this too
  }
  const args = ["--color", "never", "--justfile", path.join(root, files[0]), "--dump", "--dump-format", "json"];
  try {
    return {state: "listed", recipes: parseDump((await run("just", args, {cwd: root, timeout: TIMEOUT_MS, maxBuffer: MAX_BYTES})).stdout)};
  } catch (error) {
    // execFile puts the exit status in `code` (a number), a spawn failure's errno name there too.
    const {code, stderr} = error as {code?: unknown; stderr?: string};
    if (code === "ENOENT") {
      return {state: "no_just"};
    }
    if (typeof code === "number") {
      return {state: "broken", error: stderr?.trim() || `just exited with ${code}`};
    }
    throw new Error(`just ${args.join(" ")} failed: ${(error as Error).message}`, {cause: error});
  }
};
