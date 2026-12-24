/** The recipes of the project's justfile, as the Commands page lists them (SPEC-006). */

export type RecipeParameter = {name: string; kind: "singular" | "plus" | "star"};

export type Recipe = {name: string; doc: string | null; groups: string[]; parameters: RecipeParameter[]};

/** `no_just`: there is a justfile but the `just` program is not installed. `broken`: `just` refused the file, in its own words. */
export type RecipeList =
  | {state: "listed"; recipes: Recipe[]}
  | {state: "no_justfile"}
  | {state: "no_just"}
  | {state: "broken"; error: string};
