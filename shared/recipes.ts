/** The recipes of the project's justfile, as the Commands page lists them (SPEC-006). */

export type RecipeParameter = {name: string; kind: "singular" | "plus" | "star"};

export type Recipe = {name: string; doc: string | null; groups: string[]; parameters: RecipeParameter[]; confirm: boolean};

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

/** A run's status and the output since the last message; `offset`: where `text` starts in all the run has printed. */
export type RecipeRunMessage = RecipeRunStatus & {offset: number; text: string};

export type RecipeRequest = {name: string};
