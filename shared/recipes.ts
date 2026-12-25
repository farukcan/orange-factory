/** The recipes of the project's justfile, as the Commands page lists them (SPEC-006). */

/** A value written in the justfile; `computed`: an expression only `just` can work out, and only when it runs. */
export type JustValue = {kind: "none"} | {kind: "text"; text: string} | {kind: "computed"};

/** `flag`: given as an option (`[arg(long)]`), not by its place. */
export type RecipeParameter = {name: string; kind: "singular" | "plus" | "star"; default: JustValue; flag: boolean};

/** A `[confirm]` that running a recipe meets; `recipe`: whose it is, the recipe's own or that of one it depends on. */
export type RecipeQuestion = {recipe: string; question: JustValue};

export type Recipe = {name: string; doc: string | null; groups: string[]; parameters: RecipeParameter[]; confirm: RecipeQuestion[]};

/** `no_just`: there is a justfile but the `just` program is not installed. `broken`: `just` refused the file, in its own words. */
export type RecipeList =
  | {state: "listed"; recipes: Recipe[]}
  | {state: "no_justfile"}
  | {state: "no_just"}
  | {state: "broken"; error: string};

/** How much of a run's output is kept: its end. */
export const OUTPUT_CHARS = 200_000;

/** `stopping`: told to end, not gone yet. `exit`: the exit code, or the signal that ended it; null until it ended. */
export type RecipeRunStatus = {name: string; startedAt: number; state: "running" | "stopping" | "ended"; exit: number | string | null};

/**
 * A run's status and the output since the last message; `offset`: where `text` starts in all the run has printed.
 * `cleared`: the run is forgotten, take it off the page.
 */
export type RecipeRunMessage = (RecipeRunStatus & {offset: number; text: string}) | {name: string; cleared: true};

export type RecipeRequest = {name: string};

/** `values`: the text of each parameter's field by name (recipe-arguments.ts); `confirmed`: the questions that were shown and approved. */
export type RecipeRunRequest = RecipeRequest & {values: Record<string, string>; confirmed: RecipeQuestion[]};
