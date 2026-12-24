import {execFile} from "node:child_process";
import {readdir} from "node:fs/promises";
import path from "node:path";
import {isDeepStrictEqual, promisify} from "node:util";
import {recipeArguments, type RecipeArguments} from "../shared/recipe-arguments.js";
import type {RecipeList, RecipeRunRequest} from "../shared/recipes.js";
import {fail} from "./http.js";
import {parseDump} from "./just-dump.js";
import {launch} from "./recipe-runs.js";

/** The project's justfile, read by `just` itself: its JSON dump runs nothing in the file (SPEC-006). */

const run = promisify(execFile);
const TIMEOUT_MS = 15_000;
const MAX_BYTES = 4 * 1024 * 1024;

const PROBLEMS: Record<Extract<RecipeArguments, {ok: false}>["problem"], string> = {
  missing: "no value for the required parameter",
  gap: "a parameter is given after the empty",
  unknown: "there is no parameter",
};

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

/** Starts a recipe the justfile has right now; its name, the parameters' values and the approvals come from the page. */
export const runRecipe = async (root: string, {name, values, confirmed}: RecipeRunRequest): Promise<void> => {
  const list = await readRecipes(root);
  const recipe = list.state === "listed" ? list.recipes.find((candidate) => candidate.name === name) : undefined;
  if (recipe === undefined) {
    return fail(404, `no recipe "${name}" in the project's justfile`);
  }
  const flag = recipe.parameters.find((parameter) => parameter.flag);
  if (flag !== undefined) {
    return fail(422, `recipe "${name}" takes "${flag.name}" as an option; the panel cannot run it`);
  }
  // The question too, not only whose it is: a page that is behind the justfile showed another one.
  const asked = recipe.confirm.filter((question) => !confirmed.some((shown) => isDeepStrictEqual(shown, question)));
  if (asked.length > 0) {
    return fail(422, `recipe "${name}" needs a confirmation for: ${asked.map((question) => question.recipe).join(", ")}`);
  }
  const result = recipeArguments(recipe.parameters, values);
  if (!result.ok) {
    return fail(422, `recipe "${name}": ${PROBLEMS[result.problem]} "${result.parameter}"`);
  }
  const [file] = await justfilesIn(root);
  const yes = recipe.confirm.length > 0 ? ["--yes"] : [];
  // After `--` nothing is an option of `just` itself.
  launch(name, "just", [...baseArgs(root, file), ...yes, "--", name, ...result.args], root);
};
