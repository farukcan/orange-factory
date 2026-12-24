import {execFile} from "node:child_process";
import {readdir} from "node:fs/promises";
import path from "node:path";
import {promisify} from "node:util";
import {z} from "zod";
import type {Recipe, RecipeList} from "../shared/recipes.js";
import {fail} from "./http.js";
import {launch} from "./recipe-runs.js";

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
      // `[confirm]` and `[confirm("question")]` both come as an object.
      confirm: attributes.some((attribute) => typeof attribute === "object" && "confirm" in attribute),
      groups: attributes.flatMap((attribute) => (typeof attribute === "object" && typeof attribute.group === "string" ? [attribute.group] : [])),
    }));

/** The names `just` looks for, in any case. Looked up here because `just` would go on to the parent folders. */
const justfilesIn = async (root: string): Promise<string[]> => (await readdir(root)).filter((name) => /^\.?justfile$/i.test(name));

const baseArgs = (root: string, file: string): string[] => ["--color", "never", "--justfile", path.join(root, file)];

export const readRecipes = async (root: string): Promise<RecipeList> => {
  const files = await justfilesIn(root);
  if (files.length === 0) {
    return {state: "no_justfile"};
  }
  if (files.length > 1) {
    return {state: "broken", error: `error: multiple candidate justfiles found: ${files.join(", ")}`}; // `just` refuses this too
  }
  const args = [...baseArgs(root, files[0]), "--dump", "--dump-format", "json"];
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

/** Starts a recipe the justfile has right now; only its name comes from the page. */
export const runRecipe = async (root: string, name: string): Promise<void> => {
  const list = await readRecipes(root);
  const recipe = list.state === "listed" ? list.recipes.find((candidate) => candidate.name === name) : undefined;
  if (recipe === undefined) {
    return fail(404, `no recipe "${name}" in the project's justfile`);
  }
  if (recipe.parameters.length > 0 || recipe.confirm) {
    fail(422, `recipe "${name}" ${recipe.confirm ? "asks for confirmation" : "takes parameters"}; the panel cannot run it yet`);
  }
  const [file] = await justfilesIn(root);
  launch(name, "just", [...baseArgs(root, file), name], root);
};
